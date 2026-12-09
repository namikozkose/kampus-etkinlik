# Kampüs Etkinlikleri — Frontend (Sprint 11)

Namık Özköse · 2416501021

Vite + TypeScript + React arayüzü. Sahte veri yok: etkinlikler, kayıt, giriş, ekleme, düzenleme ve silme kendi backend'imizle (`../backend`) **Axios** üzerinden konuşur.

## Çalıştırma

İki terminal gerekir; ikisi de açık olmalı.

```bash
# 1. terminal: backend (http://localhost:3000)
cd backend
npm install
copy .env.example .env   # MONGODB_URI, JWT_SECRET, CORS_ORIGIN'i doldurun
npm run seed
npm run dev

# 2. terminal: frontend (http://localhost:5173)
cd frontend
npm install
copy .env.example .env   # VITE_API_BASE_URL
npm run dev
```

## Ortam değişkenleri

| Dosya | Değişken | Örnek | Açıklama |
| --- | --- | --- | --- |
| `frontend/.env` | `VITE_API_BASE_URL` | `http://localhost:3000` | API adresi. Kodda sabit adres yok, yalnızca buradan okunur (`import.meta.env.VITE_API_BASE_URL`). Değiştirince Vite'ı yeniden başlatın. |
| `backend/.env` | `CORS_ORIGIN` | `http://localhost:5173` | Backend yalnızca bu adresten gelen tarayıcı isteklerine izin verir. Sonunda `/` olmaz. |

`.env` dosyaları repoya girmez; `.env.example` dosyaları anahtarları gösterir.

## Sayfalar

Adresler vizedeki gibi:

| Adres | Sayfa | Not |
| --- | --- | --- |
| `/` | HomePage | Yaklaşan etkinlikler `GET /events/upcoming`'ten |
| `/events` | EventsPage | Arama ve kategori `GET /events?search=&category=` parametresi olarak gider; süzmeyi backend yapar |
| `/events/:id` | EventDetailPage | `GET /events/:id` isteğini kendisi atar; "Bu etkinliği güncelle" yalnızca sahibine |
| `/login` | LoginPage | Başarılıysa `/admin`; 401 → "E-posta ya da şifre hatalı." |
| `/register` | RegisterPage | Kayıt, sonra otomatik giriş; 409 → "Bu e-posta zaten kayıtlı." |
| `/forgot-password` | ForgotPasswordPage | Sadece arayüz |
| `/admin` | AdminPage 🔒 | Düzenle ve Sil yalnızca kendi etkinliklerinde; diğerlerinde "Başkasına ait" |
| `/admin/new` | AddEventPage 🔒 | Giriş yoksa `/login`'e yönlendirir |
| `/admin/:id/edit` | EditEventPage 🔒 | Sahibi değilse form yerine "Bu etkinlik size ait değil." |
| `*` | NotFoundPage | |

🔒 = `ProtectedRoute` ile sarılı: token kontrolü bitene kadar "Yükleniyor…", kullanıcı yoksa giriş sayfası.

## Durumlar

Veri gösteren her sayfada: bekleme → **"Yükleniyor…"**, liste boş → **"Henüz etkinlik yok."** (aramada "Aramanıza uygun etkinlik bulunamadı."), API'ye ulaşılamazsa → `role="alert"` kutusunda hata mesajı, olmayan etkinlik → **"Kayıt bulunamadı."**

Formlar istek sürerken düğmeyi kilitler ("Giriş yapılıyor…", "Gönderiliyor…"); çift tıklama tek kayıt oluşturur. Hata olursa mesaj formun üstünde görünür, yazılanlar silinmez.

## Oturum

Giriş yapınca token `localStorage`'a yazılır, kullanıcı `AuthContext`'e. Sayfa yenilenince token varsa `GET /auth/me` ile kullanıcı geri yüklenir (401 dönerse token silinir). Menüde kullanıcının adı ve **Çıkış** düğmesi görünür; Çıkış token'ı siler.

## Dosyalar

| Dosya | Görevi |
| --- | --- |
| `src/api/client.ts` | Tek ortak Axios istemcisi (`baseURL` .env'den), token'ı `Authorization: Bearer` olarak ekleyen request interceptor, hata mesajı yardımcısı |
| `src/api/event-service.ts` | `getEvents`, `getUpcomingEvents`, `getEventById`, `createEvent`, `updateEvent`, `deleteEvent` |
| `src/api/auth-service.ts` | `register`, `login`, `getCurrentUser` |
| `src/context/AuthContext.tsx` | `user`, `loading`, `login`, `logout`; `useAuth()` |
| `src/context/EventsContext.tsx` | API'den gelen liste, `loading`, `error`; `addEvent`, `updateEvent`, `deleteEvent` önce API'ye gider, sonra state'i backend'in yanıtıyla günceller |
| `src/components/auth/ProtectedRoute.tsx` | Giriş isteyen sayfaları sarar |
| `src/components/common/Status.tsx` | "Yükleniyor…" ve hata kutusu |
| `src/components/layout/Navigation.tsx` | Oturuma göre değişen menü, Çıkış |
| `src/components/forms/EventForm.tsx` | Etkinlik formu; alan id'leri: `title`, `category`, `date`, `time`, `location`, `capacity`, `description` |
| `src/types/campus-event.ts` | `CampusEvent` (`_id`, `owner`, tarih `GG-AA-YYYY`), `EventPayload`, form tipleri |
| `src/types/user.ts` | `User`: `_id`, `name`, `email` |
| `src/utils/format-date.ts` | `apiDateToInput` ("15-10-2026" → "2026-10-15"), `inputDateToApi` (tersi), `formatDate` ("15 Ekim 2026") |
| `src/utils/validate-event.ts` | Etkinlik formunun kuralları |
