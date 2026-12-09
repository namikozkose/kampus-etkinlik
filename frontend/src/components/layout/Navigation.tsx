import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// Menü oturuma göre değişir: useAuth ile user'a bakar
function Navigation() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout(); // token silinir, user null olur
    navigate("/");
  }

  return (
    <nav>
      <NavLink to="/" end>
        Ana Sayfa
      </NavLink>
      <NavLink to="/events">Etkinlikler</NavLink>
      {/* Token kontrolü bitmeden giriş/çıkış bağlantılarını gösterme */}
      {!loading &&
        (user ? (
          <>
            <NavLink to="/admin">Yönetim</NavLink>
            <span className="menu-kullanici">
              <span className="menu-ad">{user.name}</span>
              <button type="button" className="buton menu-cikis" onClick={handleLogout}>
                Çıkış
              </button>
            </span>
          </>
        ) : (
          <>
            <NavLink to="/login">Giriş</NavLink>
            <NavLink to="/register">Kayıt</NavLink>
          </>
        ))}
    </nav>
  );
}

export default Navigation;
