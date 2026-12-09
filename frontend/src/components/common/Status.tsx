// Veri bekleyen her sayfanın ortak durum yazıları

export function Loading() {
  return (
    <p className="sonuc" role="status">
      Yükleniyor…
    </p>
  );
}

export function ErrorMessage({ message }: { message: string }) {
  return (
    <p className="hata-kutu" role="alert">
      {message}
    </p>
  );
}
