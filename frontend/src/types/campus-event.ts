export type Category = "Seminer" | "Atölye" | "Söyleşi" | "Yarışma";

export const CATEGORIES: Category[] = ["Seminer", "Atölye", "Söyleşi", "Yarışma"];

// API'den gelen etkinlik: kimlik _id, tarih "GG-AA-YYYY"
export interface CampusEvent {
  _id: string;
  title: string;
  category: Category;
  capacity: number;
  date: string;
  time: string;
  location: string;
  description: string;
  owner: string; // etkinliği oluşturan kullanıcının _id'si
  createdAt?: string;
  updatedAt?: string;
  image?: string;
}

// API'ye gönderilen gövde: _id ve owner yok (owner'ı backend token'dan belirler)
export interface EventPayload {
  title: string;
  category: Category;
  date: string; // "GG-AA-YYYY"
  time: string;
  location: string;
  capacity: number;
  description: string;
}

// Formdaki değerler: input hep metin verir; tarih kutusu "YYYY-AA-GG" ister
export interface EventFormData {
  title: string;
  category: Category | "";
  date: string;
  time: string;
  location: string;
  capacity: string;
  description: string;
}

// Her alana en fazla bir hata mesajı
export type EventFormErrors = Partial<Record<keyof EventFormData, string>>;
