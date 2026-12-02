import jwt from "jsonwebtoken";

function unauthorized(res) {
  return res.status(401)
    .json({ error: { message: "Authentication required" } });
}

// Korumalı rotalardan önce çalışır: "Bu isteği gönderen kim?"
export function auth(req, res, next) {
  // 1. Authorization başlığını oku
  const header = req.headers.authorization;
  // 2. "Bearer " ile başlamıyorsa (ya da hiç yoksa) 401
  if (!header || !header.startsWith("Bearer ")) return unauthorized(res);
  // 3. "Bearer " kısmını at, token'ı al
  const token = header.slice("Bearer ".length);
  try {
    // 4. decode değil verify: imza, secret ve süre kontrol edilir
    const payload = jwt.verify(token, process.env.JWT_SECRET,
      { algorithms: ["HS256"] });
    if (!payload.sub) return unauthorized(res);
    // 6. Token sahibini kaydet
    req.user = { id: payload.sub };
  } catch {
    // 5. Bozuk, sahte (başka secret) ya da süresi dolmuş → 401
    return unauthorized(res);
  }
  // 7. Controller'a geç
  next();
}
