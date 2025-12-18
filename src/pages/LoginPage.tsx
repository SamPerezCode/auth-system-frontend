import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { apiFetch } from "../services/api";
import { useAuth } from "../context/useAuth";
import { getErrorMessage } from "../utils/getErrorMessage";
import type { Usuario } from "../context/authTypes";

type LoginResponse = {
  message: string;
  token: string;
  user: Usuario;
};

export default function LoginPage() {
  const navigate = useNavigate();
  const { setToken, setUsuario } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError("Por favor, completa email y contraseña.");
      return;
    }

    try {
      setCargando(true);

      const data = await apiFetch<LoginResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      setToken(data.token);
      setUsuario(data.user);

      if (data.user.role === "ADMIN") {
        navigate("/admin/users");
      } else {
        navigate("/profile");
      }
    } catch (err: unknown) {
      setError(getErrorMessage(err, "No se pudo iniciar sesión."));
    } finally {
      setCargando(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-card">
        <h1 className="auth-title">Iniciar sesión</h1>

        <form onSubmit={onSubmit}>
          <label className="auth-label">Email</label>
          <input
            className="auth-input"
            placeholder="tuemail@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />

          <label className="auth-label">Contraseña</label>
          <input
            className="auth-input"
            placeholder="••••••••"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />

          {error && (
            <p style={{ margin: "10px 0 0", color: "rgba(255,120,120,0.95)", fontSize: 12 }}>
              {error}
            </p>
          )}

          <button className="auth-button" disabled={cargando} type="submit">
            {cargando ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <p className="auth-footer" style={{ marginTop: 10 }}>
          ¿No tienes cuenta?{" "}
          <Link className="auth-link" to="/register">
            Crear cuenta
          </Link>
        </p>

        <p className="auth-footer" style={{ marginTop: 6 }}>
          <Link className="auth-link" to="/forgot-password">
            ¿Olvidaste tu contraseña?
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
