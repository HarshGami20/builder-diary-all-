import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.appUpdate.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      minVersion: "1.0.0",
      latestVersion: "1.0.0",
      forceUpdate: false,
      cancellable: true,
      releaseNotes: "Initial release",
      androidStoreUrl: "https://play.google.com/store",
      iosStoreUrl: "https://apps.apple.com",
      isActive: true,
    },
  });
  console.log("Seed complete");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
