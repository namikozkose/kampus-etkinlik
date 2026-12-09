import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { getEventById } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import EventDetail from "../components/events/EventDetail";
import { ErrorMessage, Loading } from "../components/common/Status";

// Detay listeden bulunmaz: sayfa kendi verisini id ile API'den ister
function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    getEventById(id ?? "")
      .then((found) => current && setEvent(found))
      // Etkinlik yoksa backend 404 döner → "Kayıt bulunamadı."
      .catch((err) => current && setError(getErrorMessage(err)))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [id]);

  if (loading) return <Loading />;
  if (error || !event) return <ErrorMessage message={error || "Kayıt bulunamadı."} />;

  return (
    <>
      <h2 className="bolum-baslik">{event.title}</h2>
      {/* "Bu etkinliği güncelle" yalnızca sahibine görünür */}
      <EventDetail event={event} canEdit={user !== null && user._id === event.owner} />
    </>
  );
}

export default EventDetailPage;
