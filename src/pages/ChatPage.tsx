import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { io, Socket } from "socket.io-client";
import { ArrowLeft, BookOpen, Send } from "lucide-react";
import { useTranslation } from "../i18n/LanguageContext";
import {
  appendRealtimeMessage,
  fetchChatMessagesThunk,
  fetchMyChatsThunk,
  sendMessageHttpThunk,
  setActiveChat,
} from "../redux/slices/chatSlice";
import { useAppDispatch, useAppSelector } from "../redux/store";
import { bookApiService } from "../services/api.services";
import { IBook, IChat, IMessage } from "../types";

export const ChatPage: React.FC = () => {
  const { t, translateCondition, translateCity } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const { chats, activeChat, messages } = useAppSelector((state) => state.chats);

  const [text, setText] = useState("");
  const [myBooks, setMyBooks] = useState<IBook[]>([]);
  const [selectedOfferedBook, setSelectedOfferedBook] = useState<string>("");
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/auth");
      return;
    }
    dispatch(fetchMyChatsThunk());
    if (user?._id) {
      bookApiService.getAll({ limit: 50 }).then((res) => {
        setMyBooks(res.data.filter((b) => b.owner?._id === user._id));
      });
    }
  }, [dispatch, isAuthenticated, navigate, user?._id]);

  useEffect(() => {
    const token = localStorage.getItem("bookEmpire_accessToken");
    if (!token) return;

    const socketUrl =
      import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";
    const socket = io(socketUrl, {
      auth: { token },
    });
    socketRef.current = socket;

    socket.on("new_message", (msg: IMessage) => {
      dispatch(appendRealtimeMessage(msg));
    });

    return () => {
      socket.disconnect();
    };
  }, [dispatch]);

  useEffect(() => {
    if (activeChat) {
      dispatch(fetchChatMessagesThunk(activeChat._id));
      socketRef.current?.emit("join_chat", activeChat._id);
    } else if (chats.length > 0) {
      dispatch(setActiveChat(chats[0]));
    }
  }, [activeChat, chats, dispatch]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChat || !text.trim()) return;

    if (socketRef.current?.connected) {
      socketRef.current.emit("send_message", {
        chatId: activeChat._id,
        text: text.trim(),
        offeredBook: selectedOfferedBook || undefined,
      });
    } else {
      await dispatch(
        sendMessageHttpThunk({
          chatId: activeChat._id,
          text: text.trim(),
          offeredBook: selectedOfferedBook || undefined,
        })
      );
    }

    setText("");
    setSelectedOfferedBook("");
  };

  const getPartner = (chat: IChat) => {
    return (
      chat.participants.find((p) => p._id !== user?._id) || chat.participants[0]
    );
  };

  return (
    <div className="main-container">
      <button
        className="back-circle-btn"
        title={t.common.back}
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={18} />
      </button>

      <div className="breadcrumbs">
        <Link to="/">{t.common.home}</Link> /{" "}
        <span className="current">{t.chat.breadcrumb}</span>
      </div>

      <div className="chat-layout">
        <aside className="chat-sidebar">
          <div
            style={{
              padding: "16px 18px",
              fontWeight: 700,
              borderBottom: "1px solid #e6e2da",
            }}
          >
            {t.chat.yourConversations} ({chats.length})
          </div>

          {chats.length === 0 ? (
            <div style={{ padding: 24, fontSize: 13.5, color: "#6e6a64" }}>
              {t.chat.emptyChats}
            </div>
          ) : (
            chats.map((chat) => {
              const partner = getPartner(chat);
              const isSelected = activeChat?._id === chat._id;
              return (
                <div
                  key={chat._id}
                  className={`chat-room-item ${isSelected ? "active" : ""}`}
                  onClick={() => dispatch(setActiveChat(chat))}
                >
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: "50%",
                      background: "#c58a04",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {partner?.name?.[0]?.toUpperCase() || "U"}
                  </div>
                  <div style={{ overflow: "hidden" }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>
                      {partner?.name || t.chat.defaultUser}
                    </div>
                    {chat.book && (
                      <div
                        style={{
                          fontSize: 11.5,
                          color: "#724108",
                          fontWeight: 600,
                        }}
                      >
                        📚 {chat.book.title}
                      </div>
                    )}
                    <div
                      style={{
                        fontSize: 12,
                        color: "#6e6a64",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {chat.lastMessage || t.chat.startDialogHint}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </aside>

        <div className="chat-window">
          {activeChat ? (
            <>
              <div className="chat-window-header">
                <div>
                  <strong style={{ fontSize: 16 }}>
                    {getPartner(activeChat)?.name}
                  </strong>{" "}
                  <span style={{ fontSize: 13, color: "#6e6a64" }}>
                    ({translateCity(getPartner(activeChat)?.city)})
                  </span>
                  {activeChat.book && (
                    <div style={{ fontSize: 12.5, color: "#724108" }}>
                      {t.chat.discussingBook}{" "}
                      <Link
                        to={`/books/${activeChat.book._id}`}
                        style={{ fontWeight: 700, textDecoration: "underline" }}
                      >
                        {activeChat.book.title}
                      </Link>
                    </div>
                  )}
                </div>

                {myBooks.length > 0 && (
                  <select
                    className="form-control"
                    style={{ maxWidth: 260, fontSize: 12.5 }}
                    value={selectedOfferedBook}
                    onChange={(e) => setSelectedOfferedBook(e.target.value)}
                  >
                    <option value="">{t.chat.offerBookPlaceholder}</option>
                    {myBooks.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.title} ({translateCondition(b.condition)})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="chat-messages-area">
                {messages.length === 0 ? (
                  <p
                    style={{
                      textAlign: "center",
                      color: "#6e6a64",
                      marginTop: 40,
                    }}
                  >
                    {t.chat.noMessagesYet}
                  </p>
                ) : (
                  messages.map((msg) => {
                    const isMine = msg.sender?._id === user?._id;
                    return (
                      <div
                        key={msg._id}
                        className={`message-bubble ${isMine ? "mine" : "theirs"}`}
                      >
                        {msg.offeredBook && (
                          <div
                            style={{
                              background: "rgba(255,255,255,0.9)",
                              color: "#1b1814",
                              padding: 8,
                              borderRadius: 6,
                              marginBottom: 6,
                              fontSize: 12,
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                            }}
                          >
                            <BookOpen size={16} color="#724108" />
                            <div>
                              <strong>{t.chat.exchangeOfferBadge}</strong>{" "}
                              {msg.offeredBook.title} (
                              {translateCondition(msg.offeredBook.condition)})
                            </div>
                          </div>
                        )}
                        <div>{msg.text}</div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form className="chat-input-bar" onSubmit={handleSend}>
                <input
                  type="text"
                  className="form-control"
                  placeholder={t.chat.messagePlaceholder}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
                <button type="submit" className="btn-gold">
                  <Send size={17} /> {t.chat.sendBtn}
                </button>
              </form>
            </>
          ) : (
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#6e6a64",
                padding: 24,
                textAlign: "center",
              }}
            >
              {t.chat.selectChatHint}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
