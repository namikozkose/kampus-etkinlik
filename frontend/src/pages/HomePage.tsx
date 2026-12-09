import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { getUpcomingEvents } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import EventList from "../components/events/EventList";
import { ErrorMessage, Loading } from "../components/common/Status";

// Yaklaşan etkinlikler /events/upcoming'ten gelir (bugün ve sonrası, en yakın önce)
function HomePage() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getUpcomingEvents()
      .then((list) => setEvents(list))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <h2 className="bolum-baslik">Yaklaşan 2 Etkinlik</h2>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <EventList events={events.slice(0, 2)} emptyText="Henüz etkinlik yok." />
      )}
      <Link className="buton-link" to="/events">
        Tüm etkinlikleri gör
      </Link>
    </section>
  );
}

export default HomePage;
