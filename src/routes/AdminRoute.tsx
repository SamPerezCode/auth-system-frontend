import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function AdminRoute({ children }: { children: React.ReactNode }) {
  const { token, usuario } = useAuth();
  // console.log("USUARIO EN ADMIN ROUTE:", usuario);

  if (!token) return <Navigate to="/login" replace />;

  // Si no hemos cargado usuario aún, podrías mostrar algo, pero por ahora:
  if (!usuario) {
    return (
      <div style={{ color: "rgba(255,255,255,0.7)", textAlign: "center", marginTop: 40 }}>
        Cargando...
      </div>
    );
  }

  if (usuario.role !== "ADMIN") return <Navigate to="/profile" replace />;

  return <>{children}</>;
}
