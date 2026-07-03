import { Router, type IRouter } from "express";
import { z } from "zod";
import { prisma } from "../db";

const router: IRouter = Router();

function compareVersions(a: string, b: string): number {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

router.get("/update", async (req, res, next) => {
  try {
    const { version, platform } = z
      .object({
        version: z.string().default("0.0.0"),
        platform: z.enum(["ios", "android", "web"]).default("android"),
      })
      .parse({
        version: req.query.version,
        platform: req.query.platform,
      });

    const config = await prisma.appUpdate.findFirst({
      where: { isActive: true },
      orderBy: { updatedAt: "desc" },
    });

    if (!config) {
      return res.json({
        updateRequired: false,
        forceUpdate: false,
        cancellable: true,
        currentVersion: version,
        latestVersion: version,
        minVersion: version,
      });
    }

    const belowMin = compareVersions(version, config.minVersion) < 0;
    const belowLatest = compareVersions(version, config.latestVersion) < 0;

    res.json({
      updateRequired: belowMin || belowLatest,
      forceUpdate: belowMin || config.forceUpdate,
      cancellable: config.cancellable && !belowMin,
      currentVersion: version,
      latestVersion: config.latestVersion,
      minVersion: config.minVersion,
      releaseNotes: config.releaseNotes,
      storeUrl:
        platform === "ios"
          ? config.iosStoreUrl
          : platform === "android"
            ? config.androidStoreUrl
            : null,
    });
  } catch (err) {
    next(err);
  }
});

router.post("/update", async (req, res, next) => {
  try {
    const data = z
      .object({
        minVersion: z.string(),
        latestVersion: z.string(),
        forceUpdate: z.boolean().default(false),
        cancellable: z.boolean().default(true),
        releaseNotes: z.string().optional(),
        androidStoreUrl: z.string().optional(),
        iosStoreUrl: z.string().optional(),
        isActive: z.boolean().default(true),
      })
      .parse(req.body);

    await prisma.appUpdate.updateMany({ data: { isActive: false } });
    const config = await prisma.appUpdate.create({ data });
    res.json(config);
  } catch (err) {
    next(err);
  }
});

export default router;
