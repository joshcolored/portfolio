import PropTypes from "prop-types";
import { useEffect, useRef, useState } from "react";
import { FiMessageSquare, FiX } from "react-icons/fi";

const CHAT_NAME_KEY = "portfolio-community-chat-name";
const CHAT_FALLBACK_KEY = "portfolio-community-chat-fallback";
const CHAT_REFRESH_MS = 3000;
const chatAvatarPool = [
  { name: "Cat", src: "/live-viewer-avatars/cat.png" },
  { name: "Dog", src: "/live-viewer-avatars/dog.png" },
  { name: "Rabbit", src: "/live-viewer-avatars/rabbit.png" },
  { name: "Fox", src: "/live-viewer-avatars/fox.png" },
  { name: "Owl", src: "/live-viewer-avatars/owl.png" },
  { name: "Raccoon", src: "/live-viewer-avatars/raccoon.png" },
  { name: "Mouse", src: "/live-viewer-avatars/mouse.png" },
  { name: "Bear", src: "/live-viewer-avatars/bear.png" },
  { name: "Chick", src: "/live-viewer-avatars/chick.png" },
  { name: "Penguin", src: "/live-viewer-avatars/penguin.png" },
  { name: "Frog", src: "/live-viewer-avatars/frog.png" },
  { name: "Swan", src: "/live-viewer-avatars/swan.png" },
];

const getMessageAvatar = (message) => {
  const key = `${message.name || ""}-${message.id || ""}`;
  const hash = key.split("").reduce((total, character) => {
    return total + character.charCodeAt(0);
  }, 0);

  return chatAvatarPool[hash % chatAvatarPool.length];
};

const formatTimeAgo = (value) => {
  const timestamp = new Date(value).getTime();
  const diffMinutes = Math.max(Math.floor((Date.now() - timestamp) / 60000), 0);

  if (diffMinutes < 1) return "now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  return `${Math.floor(diffHours / 24)}d ago`;
};

const readFallbackMessages = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(CHAT_FALLBACK_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeFallbackMessages = (messages) => {
  localStorage.setItem(CHAT_FALLBACK_KEY, JSON.stringify(messages));
};

const CommunityChat = ({ open, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [name, setName] = useState("");
  const [draftName, setDraftName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const dialogRef = useRef(null);
  const messageInputRef = useRef(null);
  const messagesRef = useRef(null);
  const latestMessageId = messages[messages.length - 1]?.id;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const storedName = localStorage.getItem(CHAT_NAME_KEY) || "";
    setName(storedName);
    setDraftName(storedName);
    setError("");
    setMessage("");
    loadMessages();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const interval = window.setInterval(loadMessages, CHAT_REFRESH_MS);

    return () => window.clearInterval(interval);
  }, [open]);

  useEffect(() => {
    if (open && messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [latestMessageId, open]);

  const loadMessages = async () => {
    try {
      const response = await fetch("/api/community-chat");
      if (!response.ok) throw new Error("Unable to load community chat.");
      const data = await response.json();
      setMessages(data.messages || []);
    } catch (fetchError) {
      const fallbackMessages = readFallbackMessages();
      setMessages(fallbackMessages);
      setError(
        fallbackMessages.length
          ? ""
          : `${fetchError.message} Local fallback is ready.`
      );
    }
  };

  const handleNameSubmit = (event) => {
    event.preventDefault();
    const nextName = draftName.trim();

    if (!nextName) {
      setError("Please enter your name first.");
      return;
    }

    localStorage.setItem(CHAT_NAME_KEY, nextName);
    setName(nextName);
    setError("");
    window.setTimeout(() => messageInputRef.current?.focus(), 50);
  };

  const handleMessageSubmit = async (event) => {
    event.preventDefault();
    const nextMessage = message.trim();

    if (!nextMessage) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/community-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, message: nextMessage }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Unable to save message.");
      }

      const data = await response.json();
      setMessages(data.messages || []);
      setMessage("");
    } catch (fetchError) {
      const fallbackMessage = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        name,
        message: nextMessage,
        createdAt: new Date().toISOString(),
      };
      const fallbackMessages = [...readFallbackMessages(), fallbackMessage];
      writeFallbackMessages(fallbackMessages);
      setMessages(fallbackMessages);
      setMessage("");
      setError(`${fetchError.message} Saved locally on this device.`);
    } finally {
      setLoading(false);
      messageInputRef.current?.focus();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="community-chat-title"
      className="community-chat fixed inset-0 m-auto max-h-none w-[calc(100%-1.5rem)] max-w-xl overflow-hidden rounded-2xl border border-[var(--gray-200)] bg-[var(--background)] p-0 text-[var(--ink)] shadow-[0_24px_72px_rgb(0_0_0_/_30%)] backdrop:bg-black/60 backdrop:backdrop-blur-[3px]"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[calc(100dvh-1.5rem-2px)] flex-col">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--gray-200)] px-4 py-4 sm:px-6">
          <div>
            <h2 id="community-chat-title" className="pixel-title text-2xl sm:text-3xl">
              Community chat
            </h2>
            <p className="micro-label mt-2 flex items-center gap-2">
              <FiMessageSquare aria-hidden="true" />
              {messages.length} {messages.length === 1 ? "message" : "messages"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-[var(--gray-200)] text-[var(--gray-600)] transition hover:bg-[var(--gray-100)] hover:text-[var(--ink)]"
            aria-label="Close community chat"
          >
            <FiX aria-hidden="true" />
          </button>
        </header>

        <div
          ref={messagesRef}
          role="region"
          aria-label="Messages"
          tabIndex={0}
          className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6"
        >
          {messages.length === 0 && (
            <p className="text-sm text-[var(--gray-500)]">
              No messages yet. Start the thread.
            </p>
          )}

          {messages.map((item) => {
            const avatar = getMessageAvatar(item);

            return (
              <article className="flex items-end gap-3" key={item.id}>
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border border-[var(--gray-300)] bg-white"
                  title={avatar.name}
                >
                  <img
                    src={avatar.src}
                    alt=""
                    className="h-full w-full rounded-full object-contain [image-rendering:pixelated]"
                    draggable="false"
                  />
                </span>
                <div className="min-w-0">
                  <p className="break-words font-['Geist_Mono',ui-monospace,monospace] text-xs text-[var(--gray-500)]">
                    {item.name} · Visitor, PH · {formatTimeAgo(item.createdAt)}
                  </p>
                  <p className="mt-1 w-fit break-words rounded-2xl rounded-bl-sm bg-[var(--gray-100)] px-4 py-2 text-sm leading-6">
                    {item.message}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="shrink-0 border-t border-[var(--gray-200)] px-4 py-4 sm:px-6">
          {!name ? (
            <form onSubmit={handleNameSubmit}>
              <label htmlFor="community-chat-name" className="text-sm text-[var(--gray-600)]">
                What&apos;s your name?
              </label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  id="community-chat-name"
                  value={draftName}
                  onChange={(event) => setDraftName(event.target.value)}
                  className="chat-input"
                  placeholder="Your name"
                  maxLength={40}
                />
                <button className="chat-submit" type="submit">Next</button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleMessageSubmit}>
              <p className="break-words text-sm text-[var(--gray-600)]">
                Chatting as <strong>{name}</strong>
              </p>
              <div className="mt-2 flex items-center gap-2">
                <input
                  ref={messageInputRef}
                  aria-label="Message"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  className="chat-input"
                  placeholder="Say something…"
                  maxLength={240}
                />
                <button className="chat-submit" type="submit" disabled={loading}>
                  {loading ? "Saving…" : "Send"}
                </button>
              </div>
            </form>
          )}

          {error && (
            <p className="mt-3 text-xs text-red-700 dark:text-red-300" role="alert">
              {error}
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
};

CommunityChat.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default CommunityChat;
