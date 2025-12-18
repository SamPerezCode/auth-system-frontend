import { createContext } from "react";
import type { Usuario } from "./authTypes";

export type AuthState = {
  token: string | null;
  usuario: Usuario | null;
  setToken: (token: string | null) => void;
  setUsuario: (usuario: Usuario | null) => void;
  cerrarSesion: () => void;
};

export const AuthContext = createContext<AuthState | undefined>(undefined);
