import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { apiFetch } from "../services/api";
import { getErrorMessage } from "../utils/getErrorMessage";

type ResetResponse = { message: string };

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = useMemo(() => params.get("token") || "", [params]);

  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOk(null);

    if (!token) {
      setError("Falta el token. Abre el enlace correcto de restablecimiento.");
      return;
    }

    if (!newPassword || !confirm) {
      setError("Completa ambos campos.");
      return;
    }

    if (newPassword.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (newPassword !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    try {
      setCargando(true);

      const data = await apiFetch<ResetResponse>("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, newPassword }),
      });

      setOk(data.message || "Contraseña actualizada correctamente.");
      setNewPassword("");
      setConfirm("");
    } catch (err: unknown) {
      setError(getErrorMessage(err, "No se pudo restablecer la contraseña."));
    } finally {
      setCargando(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-card">
        <h1 className="auth-title">Restablecer contraseña</h1>

        <form onSubmit={onSubmit}>
          <label className="auth-label">Nueva contraseña</label>
          <input
            className="auth-input"
            type="password"
            placeholder="••••••••"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          <label className="auth-label">Confirmar contraseña</label>
          <input
            className="auth-input"
            type="password"
            placeholder="••••••••"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />

          {error && (
            <p style={{ marginTop: 10, color: "rgba(255,120,120,0.95)", fontSize: 12 }}>{error}</p>
          )}

          {ok && (
            <p style={{ marginTop: 10, color: "rgba(120,255,170,0.85)", fontSize: 12 }}>{ok}</p>
          )}

          <button className="auth-button" disabled={cargando} type="submit">
            {cargando ? "Guardando..." : "Cambiar contraseña"}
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
