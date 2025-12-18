import { NavLink } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function Navbar() {
  const { usuario, cerrarSesion } = useAuth();

  if (!usuario) return null;

  return (
    <nav className="navbar">
      <NavLink
        to="/profile"
        className={({ isActive }) => (isActive ? "navbar-link active" : "navbar-link")}
      >
        Perfil
      </NavLink>

      {usuario.role === "ADMIN" && (
        <NavLink
          to="/admin/users"
          className={({ isActive }) => (isActive ? "navbar-link active" : "navbar-link")}
        >
          Admin
        </NavLink>
      )}

      <button className="navbar-button" onClick={cerrarSesion} type="button">
        Cerrar sesión
      </button>
    </nav>
  );
}
