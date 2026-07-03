import { Router, type IRouter } from "express";
import healthRouter from "./health";
import vehiclesRouter from "./vehicles";
import bookingsRouter from "./bookings";
import driversRouter from "./drivers";
import pricingRouter from "./pricing";
import analyticsRouter from "./analytics";
import availabilityRouter from "./availability";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/vehicles/availability", availabilityRouter);
router.use("/vehicles", vehiclesRouter);
router.use("/bookings", bookingsRouter);
router.use("/drivers", driversRouter);
router.use("/fare-estimate", pricingRouter);
router.use("/analytics", analyticsRouter);

export default router;
