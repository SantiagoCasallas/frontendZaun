import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../services/socialApi.js";

const DEFAULT_TIPO_CONTENIDO =
  import.meta.env.VITE_DEFAULT_TIPO_CONTENIDO || "1";

const DEFAULT_TIPO_ARCHIVO = import.meta.env.VITE_DEFAULT_TIPO_ARCHIVO || null;

function getMessageText(message) {
  return message?.contenidos?.[0]?.localizaContenido || "";
}

function getSender(message) {
  return message.remitente || message.consecUser || message.id?.consecUser;
}

export default function ChatPage() {
  const { friendId } = useParams();
  const { session } = useAuth();

  const [friend, setFriend] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const bottomRef = useRef(null);

  async function loadConversation() {
    setError("");
    setLoading(true);

    try {
      const [friendsResponse, conversationResponse] = await Promise.all([
        api.getFriends(session.consecUser),
        api.getConversation({
          user1: session.consecUser,
          user2: friendId,
        }),
      ]);

      setFriend(
        (friendsResponse || []).find((item) => item.consecUser === friendId) ||
          null,
      );

      setMessages(conversationResponse || []);
    } catch (err) {
      setError(err.message || "No se pudo cargar la conversación.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadConversation();
  }, [friendId, session.consecUser]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const title = useMemo(() => {
    if (!friend) return `Chat con ${friendId}`;
    return `${friend.nombre} ${friend.apellido}`;
  }, [friend, friendId]);

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmed = text.trim();

    if (!trimmed) return;

    const payload = {
      consecUser: session.consecUser,
      usuConsecUser: friendId,
      codGrupo: null,
      idTipoContenido: DEFAULT_TIPO_CONTENIDO,
      idTipoArchivo: DEFAULT_TIPO_ARCHIVO || null,
      localizaContenido: trimmed,
    };

    try {
      await api.sendMessage(payload);
      setText("");
      await loadConversation();
    } catch (err) {
      setError(
        err.message ||
          "No se pudo enviar el mensaje. Revisa los códigos de contenido.",
      );
    }
  }

  return (
    <section className="chat-page">
      <div className="page-header">
        <div>
          <Link to="/" className="text-button">
            ← Volver
          </Link>

          <h2>{title}</h2>
          <p className="muted">ID destino: {friendId}</p>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="card chat-box">
        {loading ? (
          <p className="muted">Cargando conversación...</p>
        ) : messages.length === 0 ? (
          <p className="muted">No hay mensajes todavía.</p>
        ) : (
          messages.map((message) => {
            const isMine = getSender(message) === session.consecUser;

            return (
              <div
                className={`message ${isMine ? "mine" : "theirs"}`}
                key={`${getSender(message)}-${message.consMensaje}`}
              >
                <p>{getMessageText(message)}</p>

                <span>
                  {message.fechaRegMen
                    ? new Date(message.fechaRegMen).toLocaleDateString()
                    : ""}
                </span>
              </div>
            );
          })
        )}

        <div ref={bottomRef} />
      </div>

      <form className="message-form" onSubmit={handleSubmit}>
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Escribe un mensaje..."
        />

        <button type="submit">Enviar</button>
      </form>
    </section>
  );
}
