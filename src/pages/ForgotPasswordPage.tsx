import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { getErrorMessage } from "../utils/getErrorMessage";
import { apiFetch } from "../services/api";

type ForgotResponse = {
  message: string;
};

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOk(null);

    try {
      setCargando(true);

      const data = await apiFetch<ForgotResponse>("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });

      // Mensaje del backend (idealmente neutro)
      setOk(
        data.message || "Si el correo existe, te enviamos un enlace para restablecer tu contraseña."
      );
    } catch (err: unknown) {
      setError(getErrorMessage(err, "No se pudo procesar la solicitud."));
    } finally {
      setCargando(false);
    }
  };

  const disabled = cargando || Boolean(ok);

  return (
    <AuthLayout>
      <div className="auth-card">
        <h1 className="auth-title">Recuperar contraseña</h1>

        <form onSubmit={onSubmit}>
          <label className="auth-label">Email</label>
          <input
            className="auth-input"
            placeholder="tuemail@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            disabled={disabled}
          />

          {error && (
            <p style={{ marginTop: 10, color: "rgba(255,120,120,0.95)", fontSize: 12 }}>{error}</p>
          )}

          {ok && (
            <p style={{ marginTop: 10, color: "rgba(120,255,170,0.85)", fontSize: 12 }}>{ok}</p>
          )}

          <button className="auth-button" disabled={disabled} type="submit">
            {cargando ? "Enviando..." : ok ? "Revisa tu correo" : "Enviar instrucciones"}
          </button>
        </form>

        <p className="auth-footer" style={{ marginTop: 12 }}>
          <Link className="auth-link" to="/login">
            Volver a iniciar sesión
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
