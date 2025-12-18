import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { apiFetch } from "../services/api";
import { getErrorMessage } from "../utils/getErrorMessage";
import type { Usuario } from "../context/authTypes";

type RegisterResponse = {
  message: string;
  user: Usuario;
};

export default function RegisterPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name || !email || !password) {
      setError("Todos los campos son obligatorios.");
      return;
    }

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    try {
      setCargando(true);

      await apiFetch<RegisterResponse>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });

      // Registro exitoso → vamos a login
      navigate("/login");
    } catch (err: unknown) {
      setError(getErrorMessage(err, "No se pudo crear la cuenta."));
    } finally {
      setCargando(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-card">
        <h1 className="auth-title">Crear cuenta</h1>

        <form onSubmit={onSubmit}>
          <label className="auth-label">Nombre</label>
          <input
            className="auth-input"
            placeholder="Tu nombre"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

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
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />

          {error && (
            <p style={{ marginTop: 10, color: "rgba(255,120,120,0.95)", fontSize: 12 }}>{error}</p>
          )}

          <button className="auth-button" disabled={cargando} type="submit">
            {cargando ? "Creando cuenta..." : "Crear cuenta"}
          </button>
        </form>

        <p className="auth-footer" style={{ marginTop: 10 }}>
          ¿Ya tienes cuenta?{" "}
          <Link className="auth-link" to="/login">
            Iniciar sesión
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
