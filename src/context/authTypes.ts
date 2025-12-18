export type Rol = "USER" | "ADMIN";

export type Usuario = {
  id: number;
  name: string;
  email: string;
  role: Rol;
};
