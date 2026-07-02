import { Router } from "express";
import { db } from "@workspace/db";
import { vehiclesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  ListVehiclesQueryParams,
  CreateVehicleBody,
  UpdateVehicleBody,
  GetVehicleParams,
  UpdateVehicleParams,
  DeleteVehicleParams,
} from "@workspace/api-zod";

const router = Router();

function serializeVehicle(v: typeof vehiclesTable.$inferSelect) {
  return {
    id: v.id,
    name: v.name,
    type: v.type,
    capacity: v.capacity,
    ac: v.ac,
    pricePerKm: Number(v.pricePerKm),
    basePrice: Number(v.basePrice),
    status: v.status,
    photos: v.photos ?? [],
    description: v.description ?? null,
    features: v.features ?? [],
    registrationNumber: v.registrationNumber ?? null,
    year: v.year ?? null,
  };
}

router.get("/", async (req, res) => {
  try {
    const params = ListVehiclesQueryParams.safeParse(req.query);
    const all = await db.select().from(vehiclesTable);
    let vehicles = all;

    if (params.success && params.data.type) {
      vehicles = vehicles.filter((v) => v.type === params.data.type);
    }
    if (params.success && params.data.ac !== undefined) {
      const acBool = params.data.ac === "true";
      vehicles = vehicles.filter((v) => v.ac === acBool);
    }
    if (params.success && params.data.capacity) {
      const cap = Number(params.data.capacity);
      vehicles = vehicles.filter((v) => v.capacity >= cap);
    }
    if (params.success && params.data.available !== undefined) {
      if (params.data.available === "true") {
        vehicles = vehicles.filter((v) => v.status === "available");
      }
    }

    res.json(vehicles.map(serializeVehicle));
  } catch (err) {
    req.log.error({ err }, "Failed to list vehicles");
    res.status(500).json({ error: "Failed to list vehicles" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = CreateVehicleBody.parse(req.body);
    const [vehicle] = await db
      .insert(vehiclesTable)
      .values({
        name: body.name,
        type: body.type ?? "tempo_traveller",
        capacity: body.capacity,
        ac: body.ac,
        pricePerKm: String(body.pricePerKm),
        basePrice: String(body.basePrice),
        status: body.status ?? "available",
        photos: body.photos ?? [],
        description: body.description,
        features: body.features ?? [],
        registrationNumber: body.registrationNumber,
        year: body.year,
      })
      .returning();
    res.status(201).json(serializeVehicle(vehicle));
  } catch (err) {
    req.log.error({ err }, "Failed to create vehicle");
    res.status(400).json({ error: "Failed to create vehicle" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = GetVehicleParams.parse({ id: Number(req.params.id) });
    const [vehicle] = await db
      .select()
      .from(vehiclesTable)
      .where(eq(vehiclesTable.id, id));
    if (!vehicle) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(serializeVehicle(vehicle));
  } catch (err) {
    req.log.error({ err }, "Failed to get vehicle");
    res.status(500).json({ error: "Failed to get vehicle" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { id } = UpdateVehicleParams.parse({ id: Number(req.params.id) });
    const body = UpdateVehicleBody.parse(req.body);
    const updateData: Record<string, unknown> = {};
    if (body.name !== undefined) updateData.name = body.name;
    if (body.type !== undefined) updateData.type = body.type;
    if (body.capacity !== undefined) updateData.capacity = body.capacity;
    if (body.ac !== undefined) updateData.ac = body.ac;
    if (body.pricePerKm !== undefined) updateData.pricePerKm = String(body.pricePerKm);
    if (body.basePrice !== undefined) updateData.basePrice = String(body.basePrice);
    if (body.status !== undefined) updateData.status = body.status;
    if (body.photos !== undefined) updateData.photos = body.photos;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.features !== undefined) updateData.features = body.features;
    if (body.registrationNumber !== undefined) updateData.registrationNumber = body.registrationNumber;
    if (body.year !== undefined) updateData.year = body.year;

    const [vehicle] = await db
      .update(vehiclesTable)
      .set(updateData)
      .where(eq(vehiclesTable.id, id))
      .returning();
    if (!vehicle) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(serializeVehicle(vehicle));
  } catch (err) {
    req.log.error({ err }, "Failed to update vehicle");
    res.status(400).json({ error: "Failed to update vehicle" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = DeleteVehicleParams.parse({ id: Number(req.params.id) });
    await db.delete(vehiclesTable).where(eq(vehiclesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete vehicle");
    res.status(500).json({ error: "Failed to delete vehicle" });
  }
});

export default router;
