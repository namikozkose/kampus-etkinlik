// API → kutu: "15-10-2026" → "2026-10-15" (input type="date" bu biçimi ister)
export function apiDateToInput(apiDate: string): string {
  const [gun, ay, yil] = apiDate.split("-");
  if (!gun || !ay || !yil) return "";
  return [yil, ay, gun].join("-");
}

// Kutu → API: "2026-10-15" → "15-10-2026" (backend bu biçimi bekler)
export function inputDateToApi(inputDate: string): string {
  const [yil, ay, gun] = inputDate.split("-");
  if (!gun || !ay || !yil) return "";
  return [gun, ay, yil].join("-");
}

// Ekranda gösterim: "15-10-2026" → "15 Ekim 2026"
export function formatDate(apiDate: string): string {
  const iso = apiDateToInput(apiDate);
  if (!iso) return apiDate;
  return new Date(`${iso}T00:00`).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
