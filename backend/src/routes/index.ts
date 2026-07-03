import { Router, type IRouter } from "express";
import appRouter from "./app";
import authRouter from "./auth";
import healthRouter from "./health";
import shareRouter from "./share";
import syncRouter from "./sync";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/sync", syncRouter);
router.use("/share", shareRouter);
router.use("/app", appRouter);

export default router;
