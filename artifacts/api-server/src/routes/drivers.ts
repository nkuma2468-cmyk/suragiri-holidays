import { Router } from "express";
import { db } from "@workspace/db";
import { driversTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateDriverBody,
  UpdateDriverBody,
  UpdateDriverParams,
} from "@workspace/api-zod";

const router = Router();

function serializeDriver(d: typeof driversTable.$inferSelect) {
  return {
    id: d.id,
    name: d.name,
    phone: d.phone,
    licenseNumber: d.licenseNumber,
    status: d.status,
    photo: d.photo ?? null,
    experience: d.experience ?? null,
    rating: d.rating ? Number(d.rating) : null,
  };
}

router.get("/", async (req, res) => {
  try {
    const drivers = await db.select().from(driversTable);
    res.json(drivers.map(serializeDriver));
  } catch (err) {
    req.log.error({ err }, "Failed to list drivers");
    res.status(500).json({ error: "Failed to list drivers" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = CreateDriverBody.parse(req.body);
    const [driver] = await db
      .insert(driversTable)
      .values({
        name: body.name,
        phone: body.phone,
        licenseNumber: body.licenseNumber,
        status: body.status ?? "available",
        photo: body.photo,
        experience: body.experience,
      })
      .returning();
    res.status(201).json(serializeDriver(driver));
  } catch (err) {
    req.log.error({ err }, "Failed to create driver");
    res.status(400).json({ error: "Failed to create driver" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { id } = UpdateDriverParams.parse({ id: Number(req.params.id) });
    const body = UpdateDriverBody.parse(req.body);
    const updateData: Record<string, unknown> = {};
    if (body.name !== undefined) updateData.name = body.name;
    if (body.phone !== undefined) updateData.phone = body.phone;
    if (body.licenseNumber !== undefined) updateData.licenseNumber = body.licenseNumber;
    if (body.status !== undefined) updateData.status = body.status;
    if (body.photo !== undefined) updateData.photo = body.photo;
    if (body.experience !== undefined) updateData.experience = body.experience;

    const [driver] = await db
      .update(driversTable)
      .set(updateData)
      .where(eq(driversTable.id, id))
      .returning();
    if (!driver) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(serializeDriver(driver));
  } catch (err) {
    req.log.error({ err }, "Failed to update driver");
    res.status(400).json({ error: "Failed to update driver" });
  }
});

export default router;
