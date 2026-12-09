import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { CATEGORIES, type EventFormData, type EventFormErrors } from "../../types/campus-event";
import { validateEvent } from "../../utils/validate-event";
import { getErrorMessage } from "../../api/client";
import { ErrorMessage } from "../common/Status";

const categories = CATEGORIES;

interface EventFormProps {
  initialData: EventFormData;
  submitText: string;
  onSubmit: (data: EventFormData) => Promise<void>;
}

// Form kaydetmeyi bilmez; geçerli veriyi sayfaya verir ve sonucu bekler
function EventForm({ initialData, submitText, onSubmit }: EventFormProps) {
  const [data, setData] = useState<EventFormData>(initialData);
  const [errors, setErrors] = useState<EventFormErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // State bir sonraki çizime kadar güncellenmez; çift tıklamayı ref anında yakalar
  const sendingRef = useRef(false);

  // Tek handleChange bütün alanlara yeter: name'e bakar
  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) {
    setData({ ...data, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sendingRef.current) return; // istek sürüyor: ikinci gönderim yok
    const found = validateEvent(data);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    sendingRef.current = true;
    setSubmitting(true);
    setServerError("");
    try {
      await onSubmit(data); // başarılıysa sayfa yönlendirir
    } catch (err) {
      // 400, 401, 403…: mesaj formun üstünde, yazılanlar silinmez
      setServerError(getErrorMessage(err));
      sendingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <form className="form" noValidate onSubmit={handleSubmit}>
      {serverError && <ErrorMessage message={serverError} />}
      <div>
        <label htmlFor="title">Etkinlik Adı</label>
        <input
          id="title"
          name="title"
          type="text"
          maxLength={80}
          placeholder="Örn. Kariyer Günleri 2026"
          value={data.title}
          onChange={handleChange}
          aria-invalid={errors.title ? true : undefined}
        />
        <span className="hata-metni">{errors.title}</span>
      </div>
      <div>
        <label htmlFor="category">Kategori</label>
        <select
          id="category"
          name="category"
          value={data.category}
          onChange={handleChange}
          aria-invalid={errors.category ? true : undefined}
        >
          <option value="">Seçiniz</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <span className="hata-metni">{errors.category}</span>
      </div>
      <div>
        <label htmlFor="date">Tarih</label>
        <input
          id="date"
          name="date"
          type="date"
          value={data.date}
          onChange={handleChange}
          aria-invalid={errors.date ? true : undefined}
        />
        <span className="hata-metni">{errors.date}</span>
      </div>
      <div>
        <label htmlFor="time">Saat</label>
        <input
          id="time"
          name="time"
          type="time"
          value={data.time}
          onChange={handleChange}
          aria-invalid={errors.time ? true : undefined}
        />
        <span className="hata-metni">{errors.time}</span>
      </div>
      <div>
        <label htmlFor="location">Yer</label>
        <input
          id="location"
          name="location"
          type="text"
          placeholder="Örn. A Blok Konferans Salonu"
          value={data.location}
          onChange={handleChange}
          aria-invalid={errors.location ? true : undefined}
        />
        <span className="hata-metni">{errors.location}</span>
      </div>
      <div>
        <label htmlFor="capacity">Kontenjan</label>
        <input
          id="capacity"
          name="capacity"
          type="number"
          value={data.capacity}
          onChange={handleChange}
          aria-invalid={errors.capacity ? true : undefined}
        />
        <span className="hata-metni">{errors.capacity}</span>
      </div>
      <div>
        <label htmlFor="description">Açıklama</label>
        <textarea
          id="description"
          name="description"
          rows={5}
          value={data.description}
          onChange={handleChange}
          aria-invalid={errors.description ? true : undefined}
        />
        <span className="hata-metni">{errors.description}</span>
      </div>
      <button type="submit" disabled={submitting}>
        {submitting ? "Gönderiliyor…" : submitText}
      </button>
    </form>
  );
}

export default EventForm;
