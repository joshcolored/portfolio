import PropTypes from "prop-types";
import { AnimatePresence, motion } from "framer-motion";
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
  const nameInputRef = useRef(null);
  const messageInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const storedName = localStorage.getItem(CHAT_NAME_KEY) || "";
    setName(storedName);
    setDraftName(storedName);
    setError("");
    setMessage("");
    loadMessages();

    window.setTimeout(() => {
      if (storedName) {
        messageInputRef.current?.focus();
      } else {
        nameInputRef.current?.focus();
      }
    }, 50);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const interval = window.setInterval(loadMessages, CHAT_REFRESH_MS);

    return () => window.clearInterval(interval);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    messagesEndRef.current?.scrollIntoView({ block: "end" });
  }, [messages, open]);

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
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[3px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            aria-label="Close community chat"
            className="absolute inset-0 cursor-default"
            onClick={onClose}
          />

          <motion.section
            className="absolute bottom-0 left-0 top-0 w-full max-w-xl border-r border-white/10 bg-[#111114]/95 px-5 py-8 text-white shadow-[40px_0_120px_-60px_rgb(0_0_0_/_90%)] lg:left-56 lg:px-8"
            initial={{ opacity: 0, x: -34 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          >
        <div className="mb-7 flex items-center justify-between">
          <div>
            <p className="micro-label text-white/45">
              <FiMessageSquare className="mr-2 inline" />
              {messages.length} messages
            </p>
            <h2 className="pixel-title mt-2 text-4xl">community chat</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-md border border-white/10 p-2 text-white/60 transition hover:border-white/40 hover:text-white"
            aria-label="Close"
          >
            <FiX />
          </button>
        </div>

        <div className="max-h-[58vh] space-y-4 overflow-y-auto pr-2">
          {messages.length === 0 && (
            <p className="font-['Geist_Mono',ui-monospace,monospace] text-sm text-white/45">
              No messages yet. Start the thread.
            </p>
          )}

          {messages.map((item, index) => (
            <article className="flex gap-3" key={item.id}>
              <span
                className="mt-5 grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border border-white/20 bg-white shadow-sm"
                title={getMessageAvatar(item).name}
              >
                <img
                  src={getMessageAvatar(item).src}
                  alt=""
                  className="h-full w-full rounded-full object-contain [image-rendering:pixelated]"
                  draggable="false"
                />
              </span>
              <div>
                <p className="font-['Geist_Mono',ui-monospace,monospace] text-xs text-white/45">
                  {item.name} · Visitor, PH · {formatTimeAgo(item.createdAt)}
                </p>
                <p
                  className={`mt-1 rounded-2xl bg-white/10 px-4 py-2 text-sm leading-6 text-white ${
                    index % 2 === 0 ? "rounded-tl-sm" : "rounded-bl-sm"
                  }`}
                >
                  {item.message}
                </p>
              </div>
            </article>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="mt-7 border-t border-white/10 pt-6">
          {!name ? (
            <form onSubmit={handleNameSubmit}>
              <p className="font-['Geist_Mono',ui-monospace,monospace] text-sm text-white/80">
                what&apos;s your name?
              </p>
              <div className="mt-4 flex items-center gap-4">
                <input
                  ref={nameInputRef}
                  value={draftName}
                  onChange={(event) => setDraftName(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent font-['Geist_Mono',ui-monospace,monospace] text-lg text-white outline-none placeholder:text-white/35"
                  placeholder="your name"
                  maxLength={40}
                />
                <button className="micro-label text-white/75 hover:text-white">
                  next -&gt;
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleMessageSubmit}>
              <p className="font-['Geist_Mono',ui-monospace,monospace] text-sm text-white/80">
                chatting as <strong>{name}</strong>
              </p>
              <div className="mt-4 flex items-center gap-4">
                <input
                  ref={messageInputRef}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent font-['Geist_Mono',ui-monospace,monospace] text-lg text-white outline-none placeholder:text-white/35"
                  placeholder="say something..."
                  maxLength={240}
                />
                <button
                  disabled={loading}
                  className="micro-label text-white/75 hover:text-white disabled:opacity-40"
                >
                  {loading ? "saving..." : "send ->"}
                </button>
              </div>
            </form>
          )}

          {error && (
            <p className="mt-4 font-['Geist_Mono',ui-monospace,monospace] text-xs text-red-300">
              {error}
            </p>
          )}
        </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

CommunityChat.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default CommunityChat;
