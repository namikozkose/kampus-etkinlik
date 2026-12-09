import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth-routes.js";
import eventRoutes from "./routes/event-routes.js";

const app = express();
// Yalnızca kendi frontend adresimize izin ver (.env → CORS_ORIGIN).
// Tanımlı değilse hiçbir siteye izin verilmez.
app.use(cors({ origin: process.env.CORS_ORIGIN || false }));
app.use(express.json()); // body → req.body

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString(),
    student: "2416501021",
  });
});

app.use("/auth", authRoutes);
app.use("/events", eventRoutes);

app.use((req, res) => { // eşleşme yoksa
  res.status(404).json({ error: { message: "Route not found" } });
});

app.use((err, req, res, next) => { // hata yakalayıcı
  console.error(err.message);
  res.status(500).json({ error: { message: "Server error" } });
});

export default app;
