import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  // unique: aynı e-postayla iki kayıt olmasın; lowercase + trim:
  // "Ayse@X.com " ile "ayse@x.com" aynı sayılsın
  email: { type: String, required: true, unique: true,
    lowercase: true, trim: true },
  // Düz parola hiçbir zaman yazılmaz, sadece bcrypt hash'i
  passwordHash: { type: String, required: true },
}, {
  timestamps: true, // createdAt, updatedAt
  toJSON: {
    // res.json sırasında hash ve __v yanıta sızmasın
    transform: (doc, ret) => {
      delete ret.passwordHash;
      delete ret.__v;
      return ret;
    },
  },
});

// Model adı "User" → collection adı otomatik "users"
export const User = mongoose.model("User", userSchema);
