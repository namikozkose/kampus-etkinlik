# Kampüs Etkinlikleri — Backend (Sprint 11)

Namık Özköse · 2416501021

Node + Express + Mongoose ile etkinlikleri yöneten REST API: listeleme, arama, yaklaşanlar, ekleme, güncelleme (PATCH) ve silme (DELETE). Kullanıcılar kaydolur ve giriş yapıp JWT alır; etkinliği yalnızca sahibi değiştirebilir. Etkinlikler **MongoDB**'de duruyor: sunucu kapanıp açılınca kayıtlar kaybolmaz. Geliştirmede veritabanı MongoDB Atlas üzerindeki `kampus` veritabanı, `events` collection'ı.

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env   # Windows: copy .env.example .env
                       # .env içindeki MONGODB_URI'yi kendi veritabanı adresinle değiştir
npm run seed           # events collection'ını 6 örnek etkinlikle doldurur
npm run dev            # http://localhost:3000
```

| Komut | Ne yapar |
| --- | --- |
| `npm run dev` | `node --watch src/server.js`: dosya değişince sunucuyu yeniden başlatır |
| `npm start` | `node src/server.js` |
| `npm run seed` | Önce `events`'i boşaltır (`deleteMany`), sonra 6 etkinlik ekler; kaç kez çalışırsa çalışsın 6 kayıt kalır. 2 etkinlik geçmiş tarihli. |

## Ortam değişkenleri

| Değişken | Örnek | Açıklama |
| --- | --- | --- |
| `PORT` | `3000` | Sunucunun dinlediği port. Yoksa 3000. |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/kampus` | Veritabanı adresi, sonunda veritabanı adı (`/kampus`). Zorunlu: yoksa sunucu "MONGODB_URI tanımlı değil" diyerek başlamaz. |
| `JWT_SECRET` | uzun rastgele değer | Token'ları imzalayan gizli anahtar. Zorunlu: yoksa sunucu "JWT_SECRET tanımlı değil" diyerek başlamaz. Üretmek için: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CORS_ORIGIN` | `http://localhost:5173` | Tarayıcıdan yalnızca bu adresteki frontend'in isteklerine izin verilir (sonunda `/` olmaz). Tanımlı değilse hiçbir siteye izin verilmez. |
| `JWT_EXPIRES_IN` | `1h` | Token'ın geçerlilik süresi. Süresi dolan token 401 alır. |

`.env` GitHub'a gönderilmez (`.gitignore`). Gerçek Atlas adresi, şifre ve `JWT_SECRET` sadece `.env` dosyasında durur; kodda yedek secret yok, `.env.example`'da yer tutucu var.

## REST sözleşmesi

| Method | Endpoint | Amaç | Başarılı | Hata | Durum |
| --- | --- | --- | --- | --- | --- |
| GET | `/health` | Sunucu ayakta mı | 200 | — | çalışıyor |
| GET | `/events` | Listeyi tarihe göre getir; `?search=` başlıkta arar (büyük/küçük harf fark etmez), `?category=` filtreler, ikisi birlikte de olur | 200 | — | çalışıyor |
| GET | `/events/upcoming` | Bugün ve sonrası, tarihe göre sıralı (en yakın önce) | 200 | — | çalışıyor |
| GET | `/events/:id` | Tek etkinlik (`:id` = MongoDB `_id`) | 200 | 404 | çalışıyor |
| POST | `/events` | Yeni etkinlik 🔒 (`owner` token'dan gelir) | 201 | 400, 401 | çalışıyor |
| PATCH | `/events/:id` | Sadece gönderilen alanları günceller 🔒 sadece sahibi | 200 | 400, 401, 403, 404 | çalışıyor |
| DELETE | `/events/:id` | Sil 🔒 sadece sahibi | 204 (gövde yok) | 401, 403, 404 | çalışıyor |
| POST | `/auth/register` | Kayıt: `{ name, email, password }` → `{ _id, name, email }` | 201 | 400, 409 | çalışıyor |
| POST | `/auth/login` | Giriş: `{ email, password }` → `{ token, user }` | 200 | 400, 401 | çalışıyor |
| GET | `/auth/me` | Token sahibini döndürür 🔒 | 200 | 401 | çalışıyor |

🔒 = `Authorization: Bearer <token>` başlığı gerekir. GET'ler (etkinlik okuma) token istemez.

- Sprint 7'deki `event-2` gibi id'ler yok; her kaydın kimliği MongoDB'nin verdiği `_id` (ör. `6af57a006f13ad018f7b7a55`). Kayıtlarda `createdAt` ve `updatedAt` de var.
- Biçimi geçersiz id (`/events/yok`) ve bulunmayan id her yerde **404** döner (500 değil).
- **Tarih her yerde `"GG-AA-YYYY"`** (ör. `"15-10-2026"`). Veritabanında gerçek `Date` olarak durur, böylece sıralama ve `/upcoming` doğru çalışır. `"2026-12-20"` ya da `"31-02-2026"` gibi tarih 400 döner.
- PATCH: boş body 400 (`Body is empty`); `_id`, `createdAt`, `updatedAt`, `__v`, `owner` değiştirilemez (400); schema kuralları güncellemede de çalışır (`runValidators`).
- **Kayıt:** alanlardan biri eksikse 400, parola 6 karakterden kısaysa 400, aynı e-posta (büyük/küçük harf fark etmez) 409. Parola veritabanına bcrypt hash'i (`passwordHash`) olarak yazılır; hiçbir yanıtta `passwordHash` yok.
- **Giriş:** kullanıcı yok ve parola yanlış ikisi de aynı mesajla 401 (`Invalid email or password`). Token'ın payload'ında sadece `sub` (kullanıcının `_id`'si) var.
- **401 / 403:** token yok, `Bearer ` öneki yok, bozuk, başka secret'la imzalanmış ya da süresi dolmuşsa 401. Token geçerli ama etkinlik başkasınınsa 403. Etkinlik yoksa önce 404.
- Doğrulamayı schema yapar, controller `ValidationError`'ı **400**'e çevirir. Beklenmeyen hata 500 `"Server error"` döner, sunucu çökmez.

**Status code'lar:** 200 tamam · 201 oluşturuldu · 204 içerik yok (silindi) · 400 eksik/yanlış veri · 401 kimlik yok · 403 yetki yok · 404 bulunamadı · 409 çakışma (aynı e-posta) · 500 sunucu hatası

Bütün hatalar aynı biçimde döner:

```json
{ "error": { "message": "Event not found" } }
```

## Schema kuralları (`src/models/event-model.js`)

| Alan | Kural |
| --- | --- |
| `title` | zorunlu, `trim`, 3–100 karakter |
| `category` | zorunlu, sadece `Seminer`, `Atölye`, `Söyleşi`, `Yarışma` |
| `capacity` | sayı, en az 0, varsayılan 0 |
| `date` | zorunlu, `Date`; API'de `GG-AA-YYYY` (`set: parseDate`, `get: formatDate`) |
| `time`, `location` | varsayılan `""` (`location` trim) |
| `description` | `trim`, en fazla 500 karakter, varsayılan `""` |
| `owner` | zorunlu, `ObjectId` (ref `User`); değeri token'daki kullanıcı |
| `createdAt`, `updatedAt` | `timestamps: true` ile otomatik |

User (`src/models/user-model.js`): `name` zorunlu; `email` zorunlu, `unique`, `lowercase`, `trim`; `passwordHash` zorunlu; `timestamps`. `toJSON` dönüşümü `passwordHash` ve `__v`'yi siler.

## Dosyalar

| Dosya | İşi |
| --- | --- |
| `src/config/database.js` | `connectDatabase()`: `MONGODB_URI` ile bağlanır, sadece host ve veritabanı adını yazar |
| `src/models/event-model.js` | Etkinlik schema'sı ve `Event` modeli (collection: `events`), `owner` alanı |
| `src/models/user-model.js` | Kullanıcı schema'sı ve `User` modeli (collection: `users`) |
| `src/middleware/auth.js` | `Authorization: Bearer` token'ını `jwt.verify` ile doğrular, `req.user = { id }` |
| `src/controllers/auth-controller.js` | `register`, `login`, `me` |
| `src/routes/auth-routes.js` | `/auth/register`, `/auth/login`, `/auth/me` |
| `src/utils/date.js` | `parseDate` ("15-10-2026" → Date), `formatDate` (Date → "15-10-2026"), `todayStart` (`/upcoming` için) |
| `src/data/seed-events.js` | 6 örnek etkinlik (id yok, 2'si geçmiş tarihli) |
| `src/seed.js` | `npm run seed`: etkinlikleri ve kullanıcıları siler, hash'li parolalı bir seed kullanıcısı oluşturur, 6 etkinliği onun adına ekler |
| `src/app.js` | Express uygulaması, `cors({ origin: CORS_ORIGIN })`, middleware, route'lar, 404 ve hata middleware'i |
| `src/server.js` | `.env`'i okur, `JWT_SECRET` yoksa durur, önce veritabanına bağlanır, sonra portu dinler |
| `src/routes/event-routes.js` | Hangi adres hangi fonksiyona gider; `/upcoming`, `/:id`'den önce; POST, PATCH, DELETE önce `auth` |
| `src/controllers/event-controller.js` | `find`, `findById`, `create`, `findByIdAndUpdate`, `deleteOne` ile isteği işler; güncelle/sil öncesi sahiplik kontrolü |
| `requests/kampus-api.json` | Sprint 10 Postman collection'ı: 17 istek, 29 test (A/B kullanıcı senaryosu) |
| `requests/run-results.json` | Sprint 9 Collection Runner sonucu |

## Postman

`requests/kampus-api.json` dosyasını Postman'e **Import** et. Önce `npm run seed`, sonra `npm run dev`. Collection'a sağ tık › **Run collection** › **Run**: 17 istek, 29 test.

Senaryo (slayt 14): A ve B kaydolur ve giriş yapar; **Giriş** isteklerinin Tests sekmesi token'ı `tokenA` / `tokenB` collection değişkenine kaydeder, diğer istekler Authorization › **Bearer Token** ile o değişkeni kullanır. A bir etkinlik oluşturur (body'deki sahte `owner` yok sayılır), B onu PATCH ve DELETE edemez (403), A PATCH (200) ve DELETE (204) yapar, bozuk token'la `/auth/me` 401 alır. E-postalar her çalıştırmada değiştiği için istediğin kadar tekrar Run.

```bash
newman run requests/kampus-api.json
```
