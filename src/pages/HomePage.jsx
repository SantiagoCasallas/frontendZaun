import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../services/socialApi.js";

const DEFAULT_TIPO_CONTENIDO =
  import.meta.env.VITE_DEFAULT_TIPO_CONTENIDO || "1";

const DEFAULT_TIPO_ARCHIVO = import.meta.env.VITE_DEFAULT_TIPO_ARCHIVO || null;

function getInitials(nombre = "", apellido = "") {
  const first = nombre?.[0] || "";
  const second = apellido?.[0] || "";
  return `${first}${second}`.toUpperCase() || "?";
}

function getMessageText(message) {
  return (
    message?.contenidos?.[0]?.localizaContenido ||
    message?.localizaContenido ||
    message?.contenido ||
    message?.texto ||
    ""
  );
}

function getSender(message) {
  return (
    message?.remitente ||
    message?.consecUser ||
    message?.id?.consecUser ||
    message?.usuarioEnvia ||
    ""
  );
}

function getMessageKey(message, index) {
  const sender = getSender(message) || "unknown";
  const consMensaje =
    message?.consMensaje ||
    message?.consMesaje ||
    message?.id?.consMensaje ||
    message?.id?.consMesaje ||
    index;

  return `${sender}-${consMensaje}-${index}`;
}

function Avatar({ type = "default", children, big = false }) {
  const colorClass =
    type === "friend"
      ? "bg-[#d9fdd3] text-[#008069]"
      : type === "group"
        ? "bg-blue-100 text-blue-700"
        : type === "self"
          ? "bg-[#00a884] text-white"
          : "bg-[#dfe5e7] text-[#111b21]";

  return (
    <div
      className={[
        "grid shrink-0 place-items-center rounded-full font-black uppercase",
        big ? "h-13 w-13 text-base" : "h-11.5 w-11.5 text-sm",
        colorClass,
      ].join(" ")}
    >
      {children}
    </div>
  );
}

export default function HomePage() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("chats");
  const [searchTerm, setSearchTerm] = useState("");

  const [users, setUsers] = useState([]);
  const [friends, setFriends] = useState([]);
  const [groups, setGroups] = useState([]);

  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");

  const [selectedUserToAdd, setSelectedUserToAdd] = useState("");

  const [loadingMain, setLoadingMain] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);

  async function loadMainData() {
    setError("");
    setLoadingMain(true);

    try {
      const [usersResponse, friendsResponse, groupsResponse] =
        await Promise.all([
          api.getUsers(),
          api.getFriends(session.consecUser),
          api.getGroups(session.consecUser),
        ]);

      setUsers(usersResponse || []);
      setFriends(friendsResponse || []);
      setGroups(groupsResponse || []);
    } catch (err) {
      setError(err.message || "No se pudo cargar la información principal.");
    } finally {
      setLoadingMain(false);
    }
  }

  useEffect(() => {
    if (session?.consecUser) {
      loadMainData();
    }
  }, [session?.consecUser]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const chatItems = useMemo(() => {
    const friendChats = friends.map((friend) => ({
      type: "friend",
      id: friend.consecUser,
      title: `${friend.nombre} ${friend.apellido}`,
      subtitle: friend.email || `@${friend.username}`,
      contact: friend.email || friend.celular || `@${friend.username}`,
      avatar: getInitials(friend.nombre, friend.apellido),
      raw: friend,
    }));

    const groupChats = groups.map((group) => ({
      type: "group",
      id: String(group.codGrupo),
      title: group.nomGrupo,
      subtitle: `Grupo · Código ${group.codGrupo}`,
      contact: `Grupo · Código ${group.codGrupo}`,
      avatar: group.nomGrupo?.[0]?.toUpperCase() || "G",
      raw: group,
    }));

    return [...friendChats, ...groupChats];
  }, [friends, groups]);

  const filteredChatItems = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return chatItems;

    return chatItems.filter((chat) => {
      return (
        chat.title?.toLowerCase().includes(query) ||
        chat.subtitle?.toLowerCase().includes(query) ||
        chat.contact?.toLowerCase().includes(query)
      );
    });
  }, [chatItems, searchTerm]);

  const friendIds = useMemo(() => {
    return new Set(friends.map((friend) => friend.consecUser));
  }, [friends]);

  const possibleFriends = useMemo(() => {
    return users.filter((user) => {
      return (
        user.consecUser !== session.consecUser &&
        !friendIds.has(user.consecUser)
      );
    });
  }, [users, friendIds, session.consecUser]);

  async function openChat(chat) {
    setSelectedChat(chat);
    setMessageText("");
    setError("");

    if (chat.type === "group") {
      setMessages([]);
      return;
    }

    setLoadingChat(true);

    try {
      const conversation = await api.getConversation({
        user1: session.consecUser,
        user2: chat.id,
      });

      setMessages(conversation || []);
    } catch (err) {
      setError(err.message || "No se pudo cargar la conversación.");
    } finally {
      setLoadingChat(false);
    }
  }

  async function handleSendMessage(event) {
    event.preventDefault();

    const trimmed = messageText.trim();

    if (!trimmed || !selectedChat) return;

    if (selectedChat.type === "group") {
      setError(
        "El chat grupal todavía no está disponible porque falta el endpoint de mensajes por grupo en el backend.",
      );
      return;
    }

    const payload = {
      consecUser: session.consecUser,
      usuConsecUser: selectedChat.id,
      codGrupo: null,
      idTipoContenido: DEFAULT_TIPO_CONTENIDO,
      idTipoArchivo: DEFAULT_TIPO_ARCHIVO || null,
      localizaContenido: trimmed,
    };

    try {
      await api.sendMessage(payload);
      setMessageText("");
      await openChat(selectedChat);
    } catch (err) {
      setError(err.message || "No se pudo enviar el mensaje.");
    }
  }

  async function handleAddFriend(event) {
    event.preventDefault();

    if (!selectedUserToAdd) return;

    setError("");

    try {
      await api.addFriend({
        consecUser: session.consecUser,
        consecUser2: selectedUserToAdd,
      });

      setSelectedUserToAdd("");
      await loadMainData();
      setActiveTab("chats");
    } catch (err) {
      setError(err.message || "No se pudo agregar el amigo.");
    }
  }

  async function handleRemoveFriend(friendId) {
    setError("");

    try {
      await api.removeFriend({
        consecUser: session.consecUser,
        consecUser2: friendId,
      });

      if (selectedChat?.type === "friend" && selectedChat.id === friendId) {
        setSelectedChat(null);
        setMessages([]);
      }

      await loadMainData();
    } catch (err) {
      setError(
        err.message ||
          "No se pudo eliminar el amigo. Revisa que exista el endpoint DELETE en el backend.",
      );
    }
  }

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  function renderChatsSidebar() {
    return (
      <>
        <div className="mx-3 mb-3 flex shrink-0 items-center gap-3 rounded-xl bg-[#f0f2f5] px-4 py-3">
          <span className="text-sm">🔎</span>
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Buscar o empezar un chat"
            className="w-full bg-transparent text-sm text-[#111b21] outline-none placeholder:text-[#667781]"
          />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {loadingMain ? (
            <p className="p-5 text-center text-sm text-[#667781]">
              Cargando chats...
            </p>
          ) : filteredChatItems.length === 0 ? (
            <p className="p-5 text-center text-sm text-[#667781]">
              No hay chats para mostrar.
            </p>
          ) : (
            filteredChatItems.map((chat) => {
              const isActive =
                selectedChat?.type === chat.type &&
                selectedChat?.id === chat.id;

              return (
                <button
                  key={`${chat.type}-${chat.id}`}
                  type="button"
                  className={[
                    "grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-b border-[#f0f2f5] px-4 py-3 text-left transition hover:bg-[#f0f2f5]",
                    isActive ? "bg-[#f0f2f5]" : "bg-white",
                  ].join(" ")}
                  onClick={() => openChat(chat)}
                >
                  <Avatar type={chat.type}>{chat.avatar}</Avatar>

                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="truncate text-base font-semibold text-[#111b21]">
                        {chat.title}
                      </h3>

                      <span className="shrink-0 text-[11px] text-[#8696a0]">
                        {chat.type === "group" ? "Grupo" : "Contacto"}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-sm text-[#667781]">
                      {chat.subtitle}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </>
    );
  }

  function renderFriendsSidebar() {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <form
          className="grid shrink-0 gap-3 border-y border-[#f0f2f5] bg-white p-4"
          onSubmit={handleAddFriend}
        >
          <label className="grid gap-2 text-sm font-bold text-[#111b21]">
            Añadir amigo
            <select
              value={selectedUserToAdd}
              onChange={(event) => setSelectedUserToAdd(event.target.value)}
              className="w-full rounded-xl border border-[#d5dadd] bg-[#f7f8fa] px-3 py-3 text-sm outline-none"
            >
              <option value="">Selecciona un usuario</option>

              {possibleFriends.map((user) => (
                <option key={user.consecUser} value={user.consecUser}>
                  {user.nombre} {user.apellido} · @{user.username}
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            disabled={!selectedUserToAdd}
            className="rounded-xl bg-[#00a884] px-4 py-3 text-sm font-black text-white transition hover:bg-[#008f72] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Añadir
          </button>
        </form>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {friends.length === 0 ? (
            <p className="p-5 text-center text-sm text-[#667781]">
              Todavía no tienes amigos.
            </p>
          ) : (
            friends.map((friend) => (
              <article
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-[#f0f2f5] px-4 py-3 transition hover:bg-[#f7f8fa]"
                key={friend.consecUser}
              >
                <button
                  type="button"
                  className="flex min-w-0 items-center gap-3 bg-transparent p-0 text-left"
                  onClick={() =>
                    openChat({
                      type: "friend",
                      id: friend.consecUser,
                      title: `${friend.nombre} ${friend.apellido}`,
                      subtitle: friend.email || `@${friend.username}`,
                      contact: friend.email || friend.celular,
                      avatar: getInitials(friend.nombre, friend.apellido),
                      raw: friend,
                    })
                  }
                >
                  <Avatar type="friend">
                    {getInitials(friend.nombre, friend.apellido)}
                  </Avatar>

                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-[#111b21]">
                      {friend.nombre} {friend.apellido}
                    </h3>
                    <p className="mt-1 truncate text-sm text-[#667781]">
                      {friend.email || `@${friend.username}`}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  className="grid h-9 w-9 place-items-center rounded-full bg-red-100 font-black text-red-600 transition hover:bg-red-200"
                  onClick={() => handleRemoveFriend(friend.consecUser)}
                  title="Eliminar amigo"
                >
                  ✕
                </button>
              </article>
            ))
          )}
        </div>
      </div>
    );
  }

  function renderEmptyChat() {
    return (
      <div className="relative z-10 grid h-full place-content-center px-8 text-center text-[#54656f]">
        <div className="mx-auto mb-5 grid h-24 w-24 place-items-center rounded-full bg-[#d9fdd3] text-4xl">
          💬
        </div>
        <h2 className="mb-2 text-2xl font-semibold text-[#41525d]">{":)"}</h2>
        <p className="mx-auto max-w-md text-sm">
          Selecciona un chat o un amigo desde la barra lateral para empezar a
          conversar.
        </p>
      </div>
    );
  }

  function renderChatContent() {
    if (!selectedChat) return renderEmptyChat();

    return (
      <>
        <header className="relative z-10 flex h-[72px] shrink-0 items-center gap-4 border-b border-[#d9dee2] bg-[#f0f2f5] px-5 py-3">
          <Avatar type={selectedChat.type} big>
            {selectedChat.avatar}
          </Avatar>

          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-[#111b21]">
              {selectedChat.title}
            </h2>
            <p className="mt-0.5 truncate text-sm text-[#667781]">
              {selectedChat.type === "group"
                ? selectedChat.contact
                : selectedChat.raw?.email ||
                  selectedChat.raw?.celular ||
                  selectedChat.subtitle}
            </p>
          </div>
        </header>

        {error && (
          <div className="relative z-10 mx-4 mt-3 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800">
            {error}
          </div>
        )}

        <section className="relative z-10 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-[7%] py-5">
          {selectedChat.type === "group" ? (
            <div className="grid min-h-64 place-content-center px-8 text-center text-[#54656f]">
              <h3 className="mb-2 text-lg font-semibold text-[#41525d]">
                Chat grupal pendiente
              </h3>
              <p className="mx-auto max-w-md text-sm">
                El grupo ya aparece en la lista, pero falta conectar un endpoint
                del backend para leer y enviar mensajes por grupo.
              </p>
            </div>
          ) : loadingChat ? (
            <p className="text-center text-sm text-[#667781]">
              Cargando conversación...
            </p>
          ) : messages.length === 0 ? (
            <div className="grid min-h-64 place-content-center px-8 text-center text-[#54656f]">
              <h3 className="mb-2 text-lg font-semibold text-[#41525d]">
                No hay mensajes todavía
              </h3>
              <p className="mx-auto max-w-md text-sm">
                Escribe el primer mensaje para iniciar la conversación.
              </p>
            </div>
          ) : (
            messages.map((message, index) => {
              const isMine = getSender(message) === session.consecUser;

              return (
                <div
                  className={[
                    "max-w-[68%] rounded-xl px-3 py-2 shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]",
                    isMine
                      ? "self-end rounded-tr bg-[#d9fdd3]"
                      : "self-start rounded-tl bg-white",
                  ].join(" ")}
                  key={getMessageKey(message, index)}
                >
                  <p className="whitespace-pre-wrap break-words text-sm text-[#111b21]">
                    {getMessageText(message)}
                  </p>

                  <span className="mt-1 block text-right text-[11px] text-[#667781]">
                    {message.fechaRegMen
                      ? new Date(message.fechaRegMen).toLocaleDateString()
                      : ""}
                  </span>
                </div>
              );
            })
          )}

          <div ref={bottomRef} />
        </section>

        <form
          className="relative z-10 grid shrink-0 grid-cols-[minmax(0,1fr)_auto] gap-3 border-t border-[#d9dee2] bg-[#f0f2f5] px-4 py-3"
          onSubmit={handleSendMessage}
        >
          <input
            value={messageText}
            onChange={(event) => setMessageText(event.target.value)}
            placeholder={
              selectedChat.type === "group"
                ? "Chat grupal pendiente de backend..."
                : "Escribe un mensaje"
            }
            disabled={selectedChat.type === "group"}
            className="w-full rounded-full border-0 bg-white px-5 py-3 text-sm text-[#111b21] outline-none placeholder:text-[#667781] disabled:cursor-not-allowed disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={selectedChat.type === "group"}
            className="grid h-12 w-12 place-items-center rounded-full bg-[#00a884] text-lg font-black text-white transition hover:bg-[#008f72] disabled:cursor-not-allowed disabled:opacity-50"
          >
            ➤
          </button>
        </form>
      </>
    );
  }
  return (
    <div className="grid h-screen w-screen grid-cols-7 gap-5 overflow-hidden bg-[linear-gradient(180deg,#00a884_0_128px,#d9dbd5_128px_100%)] p-5 max-[900px]:grid-cols-1 max-[900px]:grid-rows-[46vh_54vh] max-[900px]:gap-0 max-[900px]:p-0">
      <div className="col-span-2 min-h-0 min-w-0 max-[900px]:col-span-1 border-8 border-[#d9dbd5] rounded-2xl shadow-2xl max-[900px]:rounded-none">
        <aside className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border-r border-[#d9dee2] bg-white shadow-2xl max-[900px]:rounded-none">
          <header className="flex h-[72px] shrink-0 items-center justify-between gap-3 border-b border-[#e4e7ea] bg-[#f0f2f5] px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar type="self">
                {getInitials(session.nombre, session.apellido)}
              </Avatar>

              <div className="min-w-0">
                <h2 className="truncate text-base font-semibold text-[#111b21]">
                  {session.nombre} {session.apellido}
                </h2>
                <p className="truncate text-sm text-[#667781]">
                  @{session.username}
                </p>
              </div>
            </div>

            <button
              type="button"
              className="shrink-0 rounded-full bg-[#dfe5e7] px-4 py-2 text-sm font-black text-[#111b21] transition hover:bg-[#cfd6d9]"
              onClick={handleLogout}
            >
              Salir
            </button>
          </header>

          <div className="grid shrink-0 grid-cols-2 gap-2 bg-white p-3">
            <button
              type="button"
              className={[
                "rounded-full px-4 py-3 text-sm font-black transition",
                activeTab === "chats"
                  ? "bg-[#d9fdd3] text-[#008069]"
                  : "bg-[#f0f2f5] text-[#54656f] hover:bg-[#e7eaed]",
              ].join(" ")}
              onClick={() => setActiveTab("chats")}
            >
              Chats
            </button>

            <button
              type="button"
              className={[
                "rounded-full px-4 py-3 text-sm font-black transition",
                activeTab === "friends"
                  ? "bg-[#d9fdd3] text-[#008069]"
                  : "bg-[#f0f2f5] text-[#54656f] hover:bg-[#e7eaed]",
              ].join(" ")}
              onClick={() => setActiveTab("friends")}
            >
              Amigos
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col">
            {activeTab === "chats"
              ? renderChatsSidebar()
              : renderFriendsSidebar()}
          </div>
        </aside>
      </div>

      <div className="col-span-5 min-h-0 min-w-0 max-[900px]:col-span-1">
        <main className="relative flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl bg-[#efeae2] shadow-2xl before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_22px_22px,rgba(0,0,0,0.055)_2px,transparent_3px),radial-gradient(circle_at_82px_82px,rgba(0,0,0,0.045)_2px,transparent_3px)] before:bg-[length:120px_120px] before:opacity-30 max-[900px]:rounded-none">
          {renderChatContent()}
        </main>
      </div>
    </div>
  );
}
