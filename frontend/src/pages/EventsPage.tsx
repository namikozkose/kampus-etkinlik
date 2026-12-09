import { useEffect, useState } from "react";
import { CATEGORIES, type CampusEvent, type Category } from "../types/campus-event";
import { getEvents } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";
import { ErrorMessage, Loading } from "../components/common/Status";

// Arama ve kategori API'ye parametre olarak gider; süzmeyi backend yapar
function EventsPage() {
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Arama ya da kategori değişince getEvents yeniden çağrılır
  useEffect(() => {
    let current = true; // eski isteğin geç gelen yanıtı yenisini ezmesin
    setLoading(true);
    setError("");
    getEvents({ search: searchText, category })
      .then((list) => current && setEvents(list))
      .catch((err) => current && setError(getErrorMessage(err)))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [searchText, category]);

  const filtering = searchText.trim() !== "" || category !== "";

  return (
    <section>
      <h2 className="bolum-baslik">Etkinlikler</h2>
      <EventFilter
        searchText={searchText}
        category={category}
        categories={CATEGORIES}
        onSearchChange={setSearchText}
        onCategoryChange={setCategory}
      />
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <>
          {events.length > 0 && <p className="sonuc">{events.length} etkinlik listeleniyor.</p>}
          <EventList
            events={events}
            emptyText={filtering ? "Aramanıza uygun etkinlik bulunamadı." : "Henüz etkinlik yok."}
            className="kartlar kartlar--uc"
          />
        </>
      )}
    </section>
  );
}

export default EventsPage;
