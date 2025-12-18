import { useEffect, useState } from "react";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/useAuth";
import type { Usuario } from "../context/authTypes";
import { apiFetch } from "../services/api";
import { getErrorMessage } from "../utils/getErrorMessage";

type AdminUsersResponse = {
  users: Usuario[];
};
type DeleteUserResponse = { message: string };

type Role = "USER" | "ADMIN";

type UpdateRoleResponse = {
  message: string;
  user: Usuario;
};

export default function AdminUsersPage() {
  const { token, usuario: currentUser } = useAuth();
  const [deleting, setDeleting] = useState<Record<number, boolean>>({});
  const [users, setUsers] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  // rol editable por usuario
  const [draftRole, setDraftRole] = useState<Record<number, Role>>({});
  const [saving, setSaving] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const load = async () => {
      try {
        setError(null);
        setOk(null);
        setCargando(true);

        const data = await apiFetch<AdminUsersResponse>("/api/admin/users", {
          method: "GET",
          token,
        });

        setUsers(data.users);

        // inicializar el draft con los roles actuales
        const map: Record<number, Role> = {};
        data.users.forEach((u) => (map[u.id] = u.role));
        setDraftRole(map);
      } catch (err: unknown) {
        setError(getErrorMessage(err, "No se pudieron cargar los usuarios."));
      } finally {
        setCargando(false);
      }
    };

    if (token) load();
  }, [token]);

  const onSave = async (u: Usuario) => {
    try {
      setError(null);
      setOk(null);

      const role = draftRole[u.id];
      if (!role) return;

      // ✅ opcional pro: evitar que el admin se quite a sí mismo
      if (currentUser?.id === u.id && role !== "ADMIN") {
        setError("No puedes quitarte tu propio rol de ADMIN.");
        return;
      }

      setSaving((prev) => ({ ...prev, [u.id]: true }));

      const res = await apiFetch<UpdateRoleResponse>(`/api/admin/users/${u.id}/role`, {
        method: "PUT",
        token,
        body: JSON.stringify({ role }),
      });

      // actualizar la fila en la tabla
      setUsers((prev) => prev.map((x) => (x.id === u.id ? res.user : x)));

      // mantener draftRole sincronizado
      setDraftRole((prev) => ({ ...prev, [u.id]: res.user.role }));

      setOk(res.message || "Rol actualizado correctamente.");
    } catch (err: unknown) {
      setError(getErrorMessage(err, "No se pudo actualizar el rol."));
    } finally {
      setSaving((prev) => ({ ...prev, [u.id]: false }));
    }
  };
  const onDelete = async (u: Usuario) => {
    const ok = confirm(`¿Eliminar a "${u.name}" (${u.email})?`);
    if (!ok) return;

    // evitar eliminarse a sí mismo desde UI también
    if (currentUser?.id === u.id) {
      setError("No puedes eliminar tu propio usuario.");
      return;
    }

    try {
      setError(null);
      setOk(null);
      setDeleting((p) => ({ ...p, [u.id]: true }));

      const res = await apiFetch<DeleteUserResponse>(`/api/admin/users/${u.id}`, {
        method: "DELETE",
        token,
      });

      // quitarlo de la tabla
      setUsers((prev) => prev.filter((x) => x.id !== u.id));
      setOk(res.message || "Usuario eliminado correctamente.");
    } catch (err: unknown) {
      setError(getErrorMessage(err, "No se pudo eliminar el usuario."));
    } finally {
      setDeleting((p) => ({ ...p, [u.id]: false }));
    }
  };

  const hasChanges = (u: Usuario) => (draftRole[u.id] || u.role) !== u.role;

  return (
    <AuthLayout>
      <div className="auth-card" style={{ width: "min(720px, 92vw)" }}>
        <h1 className="auth-title">Administración de usuarios</h1>

        {cargando && (
          <p style={{ textAlign: "center", color: "rgba(255,255,255,0.6)" }}>Cargando...</p>
        )}

        {error && (
          <p style={{ textAlign: "center", color: "rgba(255,120,120,0.95)", fontSize: 12 }}>
            {error}
          </p>
        )}

        {ok && (
          <p style={{ textAlign: "center", color: "rgba(120,255,170,0.85)", fontSize: 12 }}>{ok}</p>
        )}

        {!cargando && !error && (
          <>
            {/* ===== DESKTOP TABLE ===== */}
            <div className="users-table-wrapper">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Email</th>
                    <th>Rol</th>
                    <th>Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>
                        <select
                          value={draftRole[u.id] || u.role}
                          onChange={(e) =>
                            setDraftRole((prev) => ({
                              ...prev,
                              [u.id]: e.target.value as Role,
                            }))
                          }
                          className="role-select"
                        >
                          <option value="USER">USER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>

                      <td>
                        <div className="actions">
                          <button
                            className="auth-button"
                            onClick={() => onSave(u)}
                            disabled={saving[u.id] || !hasChanges(u)}
                          >
                            {saving[u.id] ? "Guardando..." : "Guardar"}
                          </button>

                          <button
                            className="auth-button danger"
                            onClick={() => onDelete(u)}
                            disabled={deleting[u.id]}
                          >
                            {deleting[u.id] ? "Eliminando..." : "Eliminar"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ===== MOBILE CARDS ===== */}
            <div className="users-cards">
              {users.map((u) => (
                <div key={u.id} className="user-card">
                  <div>
                    <strong>Nombre</strong>
                    <p>{u.name}</p>
                  </div>

                  <div>
                    <strong>Email</strong>
                    <p>{u.email}</p>
                  </div>

                  <div>
                    <strong>Rol</strong>
                    <select
                      value={draftRole[u.id] || u.role}
                      onChange={(e) =>
                        setDraftRole((prev) => ({
                          ...prev,
                          [u.id]: e.target.value as Role,
                        }))
                      }
                      className="role-select"
                    >
                      <option value="USER">USER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </div>

                  <div className="actions">
                    <button
                      className="auth-button"
                      onClick={() => onSave(u)}
                      disabled={saving[u.id] || !hasChanges(u)}
                    >
                      Guardar
                    </button>

                    <button
                      className="auth-button danger"
                      onClick={() => onDelete(u)}
                      disabled={deleting[u.id]}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
