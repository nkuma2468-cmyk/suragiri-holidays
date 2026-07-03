import { Router } from "express";
import { db } from "@workspace/db";
import { vehiclesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { EstimateFareBody } from "@workspace/api-zod";

const router = Router();

const INCLUDED_KM_PER_DAY = 250;

function daysBetween(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  const diff = Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff);
}

router.post("/", async (req, res) => {
  try {
    const body = EstimateFareBody.parse(req.body);
    const [vehicle] = await db
      .select()
      .from(vehiclesTable)
      .where(eq(vehiclesTable.id, body.vehicleId));

    if (!vehicle) {
      res.status(404).json({ error: "Vehicle not found" });
      return;
    }

    const pricePerKm = Number(vehicle.pricePerKm);
    const basePrice = Number(vehicle.basePrice);
    const km = body.estimatedKm;
    const days = daysBetween(body.pickupDate, body.returnDate);

    const baseAmount = basePrice * days;
    // 250 km/day included only for AC vehicles; non-AC charges per km from km 1
    const includedKm = vehicle.ac ? INCLUDED_KM_PER_DAY * days : 0;
    const extraKm = Math.max(0, km - includedKm);
    const distanceCharge = extraKm * pricePerKm;
    const totalAmount = baseAmount + distanceCharge;

    res.json({
      vehicleId: body.vehicleId,
      baseAmount: Math.round(baseAmount),
      distanceCharge: Math.round(distanceCharge),
      peakSurcharge: 0,
      totalAmount: Math.round(totalAmount),
      breakdown: {
        days,
        km,
        includedKm,
        extraKm,
        pricePerKm,
        isPeakSeason: false,
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to estimate fare");
    res.status(400).json({ error: "Failed to estimate fare" });
  }
});

export default router;
