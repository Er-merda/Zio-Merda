import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import documentsRouter from "./documents.js";
import expensesRouter from "./expenses.js";
import calculatorRouter from "./calculator.js";
import userProfileRouter from "./user-profile.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/documents", documentsRouter);
router.use("/expenses", expensesRouter);
router.use("/calculator", calculatorRouter);
router.use("/user-profile", userProfileRouter);

export default router;
