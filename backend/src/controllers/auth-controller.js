import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { User } from "../models/user-model.js";

// Kullanıcı yok ve parola yanlış: aynı kod, aynı mesaj
function invalidLogin(res) {
  return res.status(401)
    .json({ error: { message: "Invalid email or password" } });
}

// POST /auth/register
export async function register(req, res, next) {
  try {
    // 1. Body'den name, email, password
    const { name, email, password } = req.body ?? {};
    // 2. Biri eksikse 400
    if (!name || !email || !password || typeof name !== "string"
      || typeof email !== "string" || typeof password !== "string") {
      return res.status(400)
        .json({ error: { message: "name, email and password are required" } });
    }
    // 3. Parola 6 karakterden kısaysa 400
    if (password.length < 6) {
      return res.status(400)
        .json({ error: { message: "Password must be at least 6 characters" } });
    }
    // 4. Bu e-postayla kullanıcı varsa 409
    const existing = await User.findOne({ email: email.trim().toLowerCase() });
    if (existing) {
      return res.status(409)
        .json({ error: { message: "Email is already registered" } });
    }
    // 5. Parolayı hash'le (await: yoksa Promise yazılır)
    const passwordHash = await bcrypt.hash(password, 10);
    // 6. User'ı name, email, passwordHash ile oluştur
    const user = await User.create({ name, email, passwordHash });
    // 7. 201; passwordHash toJSON'da silinir
    res.status(201).json(user);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: { message: err.message } });
    }
    if (err.code === 11000) { // aynı anda gelen iki kayıt: unique index
      return res.status(409)
        .json({ error: { message: "Email is already registered" } });
    }
    next(err);
  }
}

// POST /auth/login
export async function login(req, res, next) {
  try {
    // 1. Body'den email ve password
    const { email, password } = req.body ?? {};
    if (!email || !password || typeof email !== "string"
      || typeof password !== "string") {
      return res.status(400)
        .json({ error: { message: "email and password are required" } });
    }
    // 2. E-postayla kullanıcıyı bul
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    // 3. Kullanıcı yoksa 401
    if (!user) return invalidLogin(res);
    // 4. Parolayı hash'le karşılaştır (=== değil, compare)
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return invalidLogin(res);
    // 5. Token: payload'da sadece _id (sub), secret .env'den
    const token = jwt.sign(
      { sub: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN },
    );
    // 6. 200 { token, user }
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// GET /auth/me — auth middleware'inden sonra çalışır, req.user.id dolu
export async function me(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.user.id)) {
      return res.status(401).json({ error: { message: "User not found" } });
    }
    const user = await User.findById(req.user.id);
    // Kullanıcı silinmiş olabilir
    if (!user) {
      return res.status(401).json({ error: { message: "User not found" } });
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
}
