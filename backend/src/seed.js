import "dotenv/config";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

await connectDatabase();

// 1. Etkinlikleri ve kullanıcıları temizle (yoksa ikinci çalıştırmada
//    seed kullanıcısının e-postası unique hatası verir)
await Event.deleteMany({});
await User.deleteMany({});

// 2. Seed kullanıcısı: parolası rastgele, veritabanında sadece hash'i durur
const passwordHash = await bcrypt.hash(randomBytes(24).toString("hex"), 10);
const seedUser = await User.create({
  name: "Seed Kullanıcısı",
  email: "seed@kampus.local",
  passwordHash,
});

// 3-4. Bütün örnek etkinliklerin sahibi seed kullanıcısı
const created = await Event.insertMany(
  seedEvents.map((e) => ({ ...e, owner: seedUser._id })),
);
console.log(`${created.length} etkinlik eklendi`);
await mongoose.disconnect();
