import { useState } from "react";
import { Link } from "react-router-dom";
import { useEvents } from "../context/EventsContext";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/client";
import { formatDate } from "../utils/format-date";
import { ErrorMessage, Loading } from "../components/common/Status";

function AdminPage() {
  const { events, loading, error, deleteEvent } = useEvents();
  const { user } = useAuth();
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`"${title}" silinsin mi?`)) return; // 1. onay
    setDeleteError("");
    setDeletingId(id);
    try {
      await deleteEvent(id); // 2. önce API, 3. sonra state (context'te)
    } catch (err) {
      // 403 → "Bu etkinlik size ait değil."
      setDeleteError(getErrorMessage(err));
    } finally {
      setDeletingId("");
    }
  }

  return (
    <section>
      <h2 className="bolum-baslik">Etkinlik Yönetimi</h2>
      <Link className="buton-link" to="/admin/new">
        + Yeni etkinlik
      </Link>

      {deleteError && <ErrorMessage message={deleteError} />}

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : events.length === 0 ? (
        <p className="sonuc">Henüz etkinlik yok.</p>
      ) : (
        <table className="tablo">
          <thead>
            <tr>
              <th>Etkinlik</th>
              <th>Tarih</th>
              <th>Kategori</th>
              <th>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event._id}>
                <td data-baslik="Etkinlik">{event.title}</td>
                <td data-baslik="Tarih">{formatDate(event.date)}</td>
                <td data-baslik="Kategori">{event.category}</td>
                <td className="islemler">
                  {/* Düzenle ve Sil yalnızca etkinliğin sahibine */}
                  {user !== null && event.owner === user._id ? (
                    <>
                      <Link className="buton-link" to={`/admin/${event._id}/edit`}>
                        Düzenle
                      </Link>
                      <button
                        type="button"
                        className="buton buton-sil"
                        disabled={deletingId === event._id}
                        onClick={() => handleDelete(event._id, event.title)}
                      >
                        {deletingId === event._id ? "Siliniyor…" : "Sil"}
                      </button>
                    </>
                  ) : (
                    <span className="baskasina-ait">Başkasına ait</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default AdminPage;
