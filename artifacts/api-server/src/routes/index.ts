import { Router, type IRouter } from "express";
import healthRouter from "./health";
import startupsRouter from "./startups";
import useCasesRouter from "./use-cases";

const router: IRouter = Router();

router.use(healthRouter);
router.use(startupsRouter);
router.use(useCasesRouter);

export default router;
