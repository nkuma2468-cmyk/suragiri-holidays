import { Router } from "express";
import { db } from "@workspace/db";
import { vehiclesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { EstimateFareBody } from "@workspace/api-zod";

const router = Router();

function isPeakSeason(date: Date): boolean {
  const month = date.getMonth() + 1;
  const day = date.getDay();
  const isPeakMonth = [1, 4, 5, 6, 10, 12].includes(month);
  const isWeekend = day === 0 || day === 6;
  return isPeakMonth || isWeekend;
}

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
    const peak = isPeakSeason(new Date(body.pickupDate));
    const distanceCharge = pricePerKm * km;
    const baseAmount = basePrice * days;
    const peakSurcharge = peak ? (distanceCharge + baseAmount) * 0.1 : 0;
    const totalAmount = baseAmount + distanceCharge + peakSurcharge;

    res.json({
      vehicleId: body.vehicleId,
      baseAmount: Math.round(baseAmount * 100) / 100,
      distanceCharge: Math.round(distanceCharge * 100) / 100,
      peakSurcharge: Math.round(peakSurcharge * 100) / 100,
      totalAmount: Math.round(totalAmount * 100) / 100,
      breakdown: {
        days,
        km,
        pricePerKm,
        isPeakSeason: peak,
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to estimate fare");
    res.status(400).json({ error: "Failed to estimate fare" });
  }
});

export default router;
