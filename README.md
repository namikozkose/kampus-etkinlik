https://namikozkose-frontend.vercel.app

# Kampüs Etkinlikleri

Bu proje, kampüsteki etkinliklerin (seminerler, atölyeler, söyleşiler) tek bir platform üzerinden takip edilmesini sağlayan bir web uygulamasıdır. İlk 3 sprint Vanilla JS ile, Sprint 4'ten itibaren Vite + TypeScript + React ile geliştirilmiştir.

## 🚀 Sprint 1: Temeller
- Temel HTML iskeletinin kurulması.
- Semantik (anlamsal) etiketlerin kullanılması.
- Basit CSS stilleri ile sayfanın ana şablonunun oluşturulması.

## 🎨 Sprint 2: Tasarım ve Düzen
- Sayfaların statik tasarımı (CSS Grid ve Flexbox kullanımı).
- Etkinlik kartlarının HTML üzerinde statik olarak kodlanması.
- Ekleme ve Güncelleme sayfalarındaki form arayüzlerinin oluşturulması.
- Tasarımın tüm sayfalarda tutarlı, erişilebilir ve mobil uyumlu hale getirilmesi.

## ⚙️ Sprint 3: JavaScript & DOM Manipülasyonu
- Verilerin statik HTML'den çıkarılıp tek bir `data.js` dosyası üzerinden modüllerle yönetilmesi.
- `event-list.js` ile etkinliklerin dinamik olarak sayfaya yazdırılması (Ana sayfada yaklaşan 2 etkinlik, liste sayfasında tamamı).
- Etkinlikler sayfasında "arama" ve "kategori" filtrelerinin anlık (real-time) olarak çalışır hale getirilmesi.
- URL'den `?id=` parametresi okunarak `event-detail.js` ile doğru etkinliğin detay sayfasının dinamik oluşturulması. Geçersiz ID'lerde hata gösterimi.
- Formlarda (`event-form.js`) JavaScript ile gelişmiş doğrulama (validation) işlemleri. (Ad, kategori, tarih, saat, kontenjan ve açıklama kontrolleri, `FormData` kullanımı ve verilerin JSON formatında üretilmesi).

## ⚛️ Sprint 4: Vite, TypeScript ve React
- `frontend/` klasöründe Vite React-TS projesi kuruldu; Sprint 3 CSS'i `src/App.css`'e taşındı.
- `types/campus-event.ts` ile `Category` (union type) ve `CampusEvent` tipleri tanımlandı.
- Veri `data/events.ts` dosyasına `CampusEvent[]` tipiyle taşındı.
- `utils/filter-events.ts` içinde saf fonksiyonlar: `searchEvents`, `filterByCategory`, `findEventById`.
- 5 sayfa tek `App.tsx` içinde; sayfa geçişi, arama ve kategori `useState` ile, sekme başlığı `useEffect` ile.
- Dosyaların açıklamaları: [frontend/README.md](frontend/README.md)

## 🧭 Sprint 6 + Vize: Router, Context ve Yönetim
- `react-router-dom` ile 10 adres, 10 sayfa (`src/pages/`). `App.tsx` sadece Header, Navigation, Routes ve Footer; state yok.
- Menü `NavLink`, sayfa içi bağlantılar `Link`, kayıttan sonra yönlendirme `useNavigate`.
- `context/EventsContext.tsx`: etkinlik listesi ve `addEvent`, `updateEvent`, `deleteEvent` tek yerde; sayfalar `useEvents()` ile alır.
- `EventForm` controlled form; kurallar `utils/validate-event.ts` içinde saf fonksiyon.
- Yönetim sayfası: tablo, Düzenle, Sil (onaylı), Yeni etkinlik. Telefonda tablo karta dönüşür.
- Giriş, Kayıt ve Şifremi Unuttum sayfaları: sadece arayüz ve doğrulama, bilgiler hiçbir yere gönderilmez.

### Canlı adres
https://namikozkose-frontend.vercel.app

### Kurulum
```bash
cd frontend
npm install
npm run dev
```

### Route listesi
| Adres | Sayfa |
| --- | --- |
| `/` | HomePage |
| `/events` | EventsPage |
| `/events/:id` | EventDetailPage |
| `/login` | LoginPage |
| `/register` | RegisterPage |
| `/forgot-password` | ForgotPasswordPage |
| `/admin` | AdminPage |
| `/admin/new` | AddEventPage |
| `/admin/:id/edit` | EditEventPage |
| `*` | NotFoundPage |

## 🖥️ Sprint 7: Express ile REST API
- Repo kökünde `frontend/` yanına ayrı `backend/` uygulaması: Node + Express, `localhost:3000`.
- `GET /health`, `GET /events`, `GET /events/:id`, `POST /events`; veriler şimdilik bellekte.
- Port `.env`'den okunur; route ve controller ayrı dosyalarda.
- Çalıştırma, PORT ve REST sözleşmesi: [backend/README.md](backend/README.md)

## 🍃 Sprint 8: MongoDB ve Mongoose (kalıcı veri)
- Adresler aynı kaldı, verinin yeri değişti: controller'lar dizi yerine `Event.find` / `findById` / `create` kullanıyor, kayıtlar MongoDB Atlas'ta (`kampus` veritabanı, `events` collection).
- `src/config/database.js`: bağlantı adresi sadece `.env`'deki `MONGODB_URI`'den gelir; önce veritabanı, sonra sunucu.
- `src/models/event-model.js`: schema kuralları (required, trim, minlength/maxlength, enum, min/default, timestamps).
- `npm run seed`: önce sil, sonra ekle; her çalıştırmada 6 kayıt.
- Geçersiz/olmayan id 404, eksik veri 400; beklenmeyen hata sunucuyu durdurmaz.
- Ayrıntılar: [backend/README.md](backend/README.md)

## ✏️ Sprint 9: Tam CRUD ve sorgular
- `PATCH /events/:id`: sadece gönderilen alanlar değişir; boş body, korunan alan (`_id`, `createdAt`…), geçersiz kategori ya da tarih 400, olmayan id 404.
- `DELETE /events/:id`: 204, gövde yok; ikinci silme 404.
- `GET /events?search=&category=`: başlıkta büyük/küçük harf duyarsız arama (`$regex`) ve kategori filtresi.
- `GET /events/upcoming`: bugün ve sonrası, en yakın önce (`$gte`); route `/:id`'den önce.
- Tarih API'de her yerde `GG-AA-YYYY`, veritabanında `Date` (`src/utils/date.js`); seed'de 2 geçmiş tarihli etkinlik.
- Collection Runner: 18 istek, 45 test, hepsi yeşil. Ayrıntılar: [backend/README.md](backend/README.md)

## 🔐 Sprint 10: Kayıt, giriş ve JWT
- `POST /auth/register` (201; eksik alan ya da kısa parola 400, aynı e-posta 409), `POST /auth/login` (`{ token, user }`), `GET /auth/me`.
- Parola `bcryptjs` ile hash'lenir (`passwordHash`), hiçbir yanıtta görünmez. Yanlış parola ve olmayan e-posta aynı mesajla 401.
- `src/middleware/auth.js`: `Authorization: Bearer <token>` başlığını `jwt.verify` ile doğrular; yok, bozuk, Bearer'sız, başka secret ya da süresi dolmuş token 401.
- Etkinlik POST, PATCH, DELETE token ister; `owner` token'dan gelir. Başkasının etkinliği 403, kendininki 200 / 204. GET'ler serbest.
- `JWT_SECRET` ve `JWT_EXPIRES_IN` sadece `.env`'de; secret yoksa sunucu açılmaz. Seed, hash'li parolalı bir seed kullanıcısı oluşturur.
- Ayrıntılar: [backend/README.md](backend/README.md)

## 🔗 Sprint 11: Frontend ile backend'i bağlama
- Sahte veri silindi (`src/data`); bütün istekler tek ortak **Axios** istemcisinden (`frontend/src/api/client.ts`) geçer, adres yalnızca `VITE_API_BASE_URL`'den gelir.
- Liste, detay ve yaklaşanlar API'den; arama ve kategori `/events?search=&category=` parametresi olarak gider. Her sayfada "Yükleniyor…", "Henüz etkinlik yok." ve hata mesajı var.
- Kayıt ve giriş formları gerçek; token `localStorage`'da, yenileyince `/auth/me` ile oturum geri gelir. Menüde ad ve Çıkış.
- Ekleme, düzenleme ve silme API'ye gider, liste yenilemeden güncellenir; Düzenle ve Sil yalnızca etkinliğin sahibine görünür. Yönetim sayfaları giriş ister.
- Backend'de CORS yalnızca `CORS_ORIGIN` adresine izin verir.
- Ayrıntılar: [frontend/README.md](frontend/README.md)

---
**Geliştirici:** Namık Özköse · 2416501021

