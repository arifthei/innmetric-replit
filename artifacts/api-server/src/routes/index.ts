import express, { Router, type IRouter } from "express";
import fujairahRouter from "./fujairah";
import healthRouter from "./health";
import programmeDemoRouter from "./programme-demo";

const router: IRouter = Router();

router.use("/fujairah", fujairahRouter);
router.use(express.json());
router.use(express.urlencoded({ extended: true }));
router.use(healthRouter);
router.use(programmeDemoRouter);

export default router;
