import axios from "axios";

export const TOKEN_KEY = "token";

// Bütün istekler bu tek istemciden geçer; adres yalnızca .env'den gelir
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// Her istekten hemen önce: token varsa "Authorization: Bearer <token>" ekle
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Yakalanan hatayı kullanıcıya gösterilecek tek bir cümleye çevirir
export function getErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error) || !error.response) {
    return "Sunucuya ulaşılamadı."; // yanıt hiç yok
  }
  switch (error.response.status) {
    case 401:
      return "Giriş yapmalısınız.";
    case 403:
      return "Bu etkinlik size ait değil.";
    case 404:
      return "Kayıt bulunamadı.";
    default: {
      const message = error.response.data?.error?.message;
      return typeof message === "string" ? message : "Bir hata oluştu.";
    }
  }
}

// catch içinde durum koduna ulaşmak için (yanıt yoksa undefined)
export function getErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}
