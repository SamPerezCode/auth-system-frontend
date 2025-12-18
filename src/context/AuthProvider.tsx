import { useState } from "react";
import type { Usuario } from "./authTypes";
import { AuthContext } from "./AuthContext";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(() => {
    return localStorage.getItem("token");
  });

  const [usuario, setUsuarioState] = useState<Usuario | null>(() => {
    const raw = localStorage.getItem("usuario");
    return raw ? (JSON.parse(raw) as Usuario) : null;
  });

  const setToken = (value: string | null) => {
    setTokenState(value);
    if (value) localStorage.setItem("token", value);
    else localStorage.removeItem("token");
  };

  const setUsuario = (value: Usuario | null) => {
    setUsuarioState(value);
    if (value) localStorage.setItem("usuario", JSON.stringify(value));
    else localStorage.removeItem("usuario");
  };

  const cerrarSesion = () => {
    setToken(null);
    setUsuario(null);
  };

  const value = { token, usuario, setToken, setUsuario, cerrarSesion };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
