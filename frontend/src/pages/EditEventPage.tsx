import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { getEventById } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { useEvents } from "../context/EventsContext";
import { useAuth } from "../context/AuthContext";
import { apiDateToInput } from "../utils/format-date";
import EventForm from "../components/forms/EventForm";
import { ErrorMessage, Loading } from "../components/common/Status";

function EditEventPage() {
  const { id } = useParams();
  const { updateEvent } = useEvents();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Adres elle de açılabilir: etkinliği kendisi ister
  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    getEventById(id ?? "")
      .then((found) => current && setEvent(found))
      .catch((err) => current && setError(getErrorMessage(err)))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [id]);

  if (loading) return <Loading />;
  if (error || !event) return <ErrorMessage message={error || "Kayıt bulunamadı."} />;
  // Sahibi değilse form yerine mesaj
  if (!user || event.owner !== user._id) {
    return <ErrorMessage message="Bu etkinlik size ait değil." />;
  }

  return (
    <section>
      <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
      <EventForm
        key={event._id}
        // Kontenjan sayı → metin, tarih "GG-AA-YYYY" → kutunun "YYYY-AA-GG" biçimi
        initialData={{
          title: event.title,
          category: event.category,
          date: apiDateToInput(event.date),
          time: event.time,
          location: event.location,
          capacity: String(event.capacity),
          description: event.description,
        }}
        submitText="Güncelle"
        onSubmit={async (data) => {
          await updateEvent(event._id, data); // state'te eskiyi backend'in yanıtıyla değiştirir
          navigate("/admin");
        }}
      />
    </section>
  );
}

export default EditEventPage;
