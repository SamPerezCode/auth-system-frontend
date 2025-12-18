import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/useAuth";
import { apiFetch } from "../services/api";
import { getErrorMessage } from "../utils/getErrorMessage";
import type { Usuario } from "../context/authTypes";

type ProfileResponse = {
  user: Usuario;
};

export default function ProfilePage() {
  // const navigate = useNavigate();
  const { token, usuario, setUsuario, cerrarSesion } = useAuth();

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setError(null);
        setCargando(true);

        const data = await apiFetch<ProfileResponse>("/api/profile", {
          method: "GET",
          token,
        });

        setUsuario(data.user);
      } catch (err: unknown) {
        setError(getErrorMessage(err, "No se pudo cargar el perfil."));

        // Si fue un error de auth, forzamos logout
        const msg = getErrorMessage(err);
        if (
          msg.toLowerCase().includes("no autorizado") ||
          msg.includes("401") ||
          msg.includes("403")
        ) {
          cerrarSesion();
        }
      } finally {
        setCargando(false);
      }
    };

    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthLayout>
      <div className="auth-card">
        <h1 className="auth-title">Perfil</h1>

        {cargando && (
          <p style={{ textAlign: "center", color: "rgba(255,255,255,0.6)" }}>Cargando...</p>
        )}

        {error && (
          <p style={{ textAlign: "center", color: "rgba(255,120,120,0.95)", fontSize: 12 }}>
            {error}
          </p>
        )}

        {!cargando && !error && (
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 12 }}>
              Nombre
              <div style={{ color: "rgba(255,255,255,0.92)", fontSize: 14, marginTop: 3 }}>
                {usuario?.name}
              </div>
            </div>

            <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 12 }}>
              Email
              <div style={{ color: "rgba(255,255,255,0.92)", fontSize: 14, marginTop: 3 }}>
                {usuario?.email}
              </div>
            </div>

            <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 12 }}>
              Rol
              <div style={{ color: "rgba(255,255,255,0.92)", fontSize: 14, marginTop: 3 }}>
                {usuario?.role}
              </div>
            </div>

            <button className="auth-button" onClick={cerrarSesion} style={{ marginTop: 6 }}>
              Cerrar sesión
            </button>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}
