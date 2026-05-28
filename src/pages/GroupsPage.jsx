import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../services/socialApi.js";

export default function GroupsPage() {
  const { session } = useAuth();

  const [groups, setGroups] = useState([]);
  const [friends, setFriends] = useState([]);
  const [nomGrupo, setNomGrupo] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setError("");
    setLoading(true);

    try {
      const [groupsResponse, friendsResponse] = await Promise.all([
        api.getGroups(session.consecUser),
        api.getFriends(session.consecUser),
      ]);

      setGroups(groupsResponse || []);
      setFriends(friendsResponse || []);
    } catch (err) {
      setError(err.message || "No se pudieron cargar los grupos.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [session.consecUser]);

  const selectedSet = useMemo(() => new Set(selectedUsers), [selectedUsers]);

  function toggleUser(userId) {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!nomGrupo.trim()) return;

    const usuarios = Array.from(
      new Set([session.consecUser, ...selectedUsers]),
    );

    try {
      await api.createGroup({
        consecUser: session.consecUser,
        nomGrupo: nomGrupo.trim(),
        usuarios,
      });

      setNomGrupo("");
      setSelectedUsers([]);

      await loadData();
    } catch (err) {
      setError(err.message || "No se pudo crear el grupo.");
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">Social</p>
          <h2>Grupos</h2>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <form className="card group-form" onSubmit={handleSubmit}>
        <label>
          Nombre del grupo
          <input
            value={nomGrupo}
            onChange={(event) => setNomGrupo(event.target.value)}
            maxLength={30}
            required
          />
        </label>

        <div>
          <p className="label-title">Integrantes</p>

          <div className="checkbox-list">
            {friends.length === 0 ? (
              <p className="muted">Agrega amigos antes de crear grupos.</p>
            ) : (
              friends.map((friend) => (
                <label className="checkbox-row" key={friend.consecUser}>
                  <input
                    type="checkbox"
                    checked={selectedSet.has(friend.consecUser)}
                    onChange={() => toggleUser(friend.consecUser)}
                  />
                  {friend.nombre} {friend.apellido}
                </label>
              ))
            )}
          </div>
        </div>

        <button type="submit">Crear grupo</button>
      </form>

      {loading ? (
        <p className="muted">Cargando...</p>
      ) : groups.length === 0 ? (
        <div className="card empty-state">Todavía no perteneces a grupos.</div>
      ) : (
        <div className="cards-grid">
          {groups.map((group) => (
            <article className="card user-card" key={group.codGrupo}>
              <div className="avatar">{group.nomGrupo?.[0]}</div>

              <div>
                <h3>{group.nomGrupo}</h3>
                <p className="muted">Código grupo: {group.codGrupo}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
