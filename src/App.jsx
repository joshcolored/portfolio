import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import PropTypes from "prop-types";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import AboutContent from "./components/AboutContent";
import Chip from "./components/Chip";
import CommunityChat from "./components/CommunityChat";
import Experience from "./components/Experience";
import GithubContributions from "./components/GithubContributions";
import { AffiliationsPage, AffiliationsSummary } from "./components/PortfolioAffiliations";
import TechStack from "./components/TechStack";
import TypingTest from "./components/TypingTest";
import VerticalAccordion from "./components/VerticalAccordion";
import useInterfaceSounds from "./useInterfaceSounds";
import {
  FiArrowUp,
  FiBriefcase,
  FiFolder,
  FiLayers,
  FiMail,
  FiMessageSquare,
  FiMonitor,
  FiMoon,
  FiMoreHorizontal,
  FiSun,
  FiUser,
  FiUsers,
  FiVolume2,
  FiVolumeX,
} from "react-icons/fi";
import { MdKeyboard } from "react-icons/md";

const tabs = [
  { id: "about", text: "About", icon: FiUser },
  { id: "experience", text: "Experience", icon: FiBriefcase },
  { id: "tech-stack", text: "Tech Stack", icon: FiLayers },
  { id: "projects", text: "Projects", icon: FiFolder },
  { id: "affiliations", text: "Affiliations", icon: FiUsers },
];
const VIEWER_ID_KEY = "portfolio-viewer-id";
const VIEWER_AVATAR_KEY = "portfolio-viewer-sprite-avatar";
const VIEWER_HEARTBEAT_MS = 10000;
const avatarPool = [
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

const getInitialTheme = () => {
  if (typeof window === "undefined") return "system";
  return localStorage.getItem("theme-choice") || "system";
};

const App = () => {
  const isAffiliationsPage = /^\/affiliations\/?$/.test(window.location.pathname);
  const sectionBase = isAffiliationsPage ? "/" : "";
  const [selected, setSelected] = useState(isAffiliationsPage ? "affiliations" : tabs[0].id);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);
  const [chatOpen, setChatOpen] = useState(false);
  const [typingOpen, setTypingOpen] = useState(false);
  const [viewerCount, setViewerCount] = useState(1);
  const [viewerAvatarIndex, setViewerAvatarIndex] = useState(0);
  const { soundsEnabled, toggleSounds } = useInterfaceSounds();

  const themeRevealRef = useRef(null);
  const mastheadLinkRef = useRef(null);
  const scrollSliderRef = useRef(null);
  const aboutRef = useRef(null);
  const experienceRef = useRef(null);
  const techRef = useRef(null);
  const projectRef = useRef(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const applyTheme = () => {
      const shouldUseDark = theme === "dark" || (theme === "system" && media.matches);
      root.classList.toggle("dark", shouldUseDark);
    };

    localStorage.setItem("theme-choice", theme);
    applyTheme();
    media.addEventListener("change", applyTheme);

    return () => {
      media.removeEventListener("change", applyTheme);
    };
  }, [theme]);

  useEffect(() => {
    const existingViewerId = localStorage.getItem(VIEWER_ID_KEY);
    const existingAvatarIndex = Number(localStorage.getItem(VIEWER_AVATAR_KEY));
    const avatarIndex = Number.isInteger(existingAvatarIndex)
      ? existingAvatarIndex
      : Math.floor(Math.random() * avatarPool.length);

    localStorage.setItem(VIEWER_AVATAR_KEY, String(avatarIndex));
    setViewerAvatarIndex(avatarIndex);

    const viewerId =
      existingViewerId ||
      (typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`);

    localStorage.setItem(VIEWER_ID_KEY, viewerId);

    const updateLiveViewers = async () => {
      try {
        const response = await fetch("/api/live-viewers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ viewerId }),
        });

        if (!response.ok) return;

        const data = await response.json();
        setViewerCount(Math.max(Number(data.count) || 1, 1));
      } catch {
        setViewerCount(1);
      }
    };

    updateLiveViewers();
    const heartbeat = window.setInterval(updateLiveViewers, VIEWER_HEARTBEAT_MS);

    const handleVisibilityChange = () => {
      if (!document.hidden) updateLiveViewers();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(heartbeat);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      fetch("/api/live-viewers", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ viewerId }),
        keepalive: true,
      }).catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (chatOpen) return;

    const handleShortcut = (event) => {
      if (event.altKey && event.key.toLowerCase() === "j") {
        event.preventDefault();
        setTypingOpen(true);
      }
    };

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [chatOpen]);

  useEffect(() => {
    if (isAffiliationsPage) {
      document.title = "Affiliations | Joshua Grijaldo";
    }

    const sections = isAffiliationsPage
      ? []
      : tabs.map(({ id }) => ({ id, element: document.getElementById(id) }));

    const updateScrollState = () => {
      const scrollTop = window.scrollY;
      const scrollEnd = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const slider = scrollSliderRef.current;

      if (slider) {
        slider.max = String(scrollEnd);
        slider.value = String(scrollTop);
        slider.hidden = scrollEnd === 0;
      }

      setShowBackToTop(scrollTop > 160);
      if (isAffiliationsPage) return;

      if (scrollEnd > 0 && scrollTop >= scrollEnd - 2) {
        setSelected(tabs[tabs.length - 1].id);
        return;
      }

      const marker = window.innerHeight * 0.35;
      const currentId = sections.reduce((current, { id, element }) => {
        const top = element?.getBoundingClientRect().top ?? Infinity;

        return top <= marker ? id : current;
      }, tabs[0].id);

      setSelected(currentId);
    };

    const initialAnchor = document.getElementById(window.location.hash.slice(1));
    if (window.scrollY === 0) initialAnchor?.scrollIntoView({ behavior: "instant" });
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    const layoutObserver = new ResizeObserver(updateScrollState);
    layoutObserver.observe(document.body);

    return () => {
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
      layoutObserver.disconnect();
    };
  }, [isAffiliationsPage]);

  const handleBackToTop = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    if (event.detail === 0) mastheadLinkRef.current?.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });

    if (window.location.hash !== "#home") {
      window.history.pushState(window.history.state, "", "#home");
    }
  };

  const selectTheme = (nextTheme, event) => {
    const root = document.documentElement;
    const systemIsDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const shouldUseDark = nextTheme === "dark" || (nextTheme === "system" && systemIsDark);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    themeRevealRef.current?.skipTransition();
    themeRevealRef.current = null;

    const updateTheme = () => {
      root.classList.toggle("dark", shouldUseDark);
      flushSync(() => setTheme(nextTheme));
    };

    const clearReveal = () => {
      root.classList.remove("theme-reveal");
      delete root.dataset.themeReveal;
      root.style.removeProperty("--theme-reveal-start");
      root.style.removeProperty("--theme-reveal-end");
    };

    if (!document.startViewTransition || reduceMotion || shouldUseDark === root.classList.contains("dark")) {
      clearReveal();
      updateTheme();
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const edges = [y, innerWidth - x, innerHeight - y, x];
    const halfSide = Math.ceil(Math.max(...edges));
    root.style.setProperty("--theme-reveal-start", `inset(${edges.map((edge) => `${edge}px`).join(" ")})`);
    root.style.setProperty("--theme-reveal-end", `inset(${edges.map((edge) => `${edge - halfSide}px`).join(" ")})`);
    root.dataset.themeReveal = shouldUseDark ? "dark" : "light";
    root.classList.add("theme-reveal");

    const reveal = document.startViewTransition(() => {
      if (themeRevealRef.current === reveal) updateTheme();
    });
    themeRevealRef.current = reveal;

    reveal.ready.catch(() => {});
    const finishReveal = () => {
      if (themeRevealRef.current !== reveal) return;

      clearReveal();
      themeRevealRef.current = null;
    };
    reveal.finished.then(finishReveal, finishReveal);
  };

  return (
    <div id="home" className="portfolio-page min-h-screen bg-[var(--background)] text-[var(--ink)]">
      <header className="site-masthead">
        <a ref={mastheadLinkRef} href={`${sectionBase}#home`} className="pixel-title text-2xl no-underline">
          Joshua Grijaldo
        </a>
        <div className="masthead-meta">
          <p className="micro-label whitespace-nowrap">Software Developer</p>
          <div className="masthead-viewers">
            <ViewerAvatars viewerAvatarIndex={viewerAvatarIndex} viewerCount={viewerCount} />
            <ViewerCountText viewerCount={viewerCount} />
          </div>
        </div>
      </header>

      <div className="portfolio-dock">
        <nav className="dock-nav" aria-label="Portfolio sections">
          {tabs.map(({ id, text, icon: Icon }) => {
            const href = isAffiliationsPage && id === "affiliations"
              ? "/affiliations"
              : `${sectionBase}#${id}`;

            return (
              <Chip key={id} href={href} selected={selected === id} text={text}>
                <Icon aria-hidden="true" />
              </Chip>
            );
          })}
        </nav>
        <DockUtilities
          onChatOpen={() => setChatOpen(true)}
          onSoundToggle={toggleSounds}
          onThemeSelect={selectTheme}
          onTypingOpen={() => setTypingOpen(true)}
          soundsEnabled={soundsEnabled}
          theme={theme}
        />
      </div>

      <main className="portfolio-main overflow-hidden">
        {isAffiliationsPage ? <AffiliationsPage /> : (
          <>
            <ParallaxSection
              id="about"
              sectionRef={aboutRef}
              className="section-shell portfolio-hero"
              contentClassName="grid items-center gap-10 md:grid-cols-[1.15fr_0.85fr]"
            >
              <AboutContent />
            </ParallaxSection>

            <ParallaxSection id="experience" sectionRef={experienceRef} className="section-rule">
              <Experience />
            </ParallaxSection>

            <ParallaxSection id="tech-stack" sectionRef={techRef} className="section-rule">
              <TechStack />
            </ParallaxSection>

            <ParallaxSection id="projects" sectionRef={projectRef} className="section-rule">
              <VerticalAccordion />
            </ParallaxSection>

            <AffiliationsSummary />
            <GithubContributions />
          </>
        )}
      </main>

      <input
        ref={scrollSliderRef}
        className="page-scroll-slider"
        type="range"
        min={0}
        step="any"
        defaultValue={0}
        hidden
        aria-label="Scroll page"
        aria-orientation="vertical"
        onInput={(event) => window.scrollTo({ top: event.currentTarget.valueAsNumber, behavior: "instant" })}
      />
      {showBackToTop && (
        <a href="#home" className="back-to-top" onClick={handleBackToTop} aria-label="Back to top" title="Back to top">
          <FiArrowUp aria-hidden="true" />
        </a>
      )}
      <CommunityChat open={chatOpen} onClose={() => setChatOpen(false)} />
      <TypingTest open={typingOpen} onClose={() => setTypingOpen(false)} />
    </div>
  );
};

const themeOptions = [
  { id: "system", icon: FiMonitor, label: "System" },
  { id: "light", icon: FiSun, label: "Light" },
  { id: "dark", icon: FiMoon, label: "Dark" },
];

const ParallaxSection = ({
  children,
  className = "",
  contentClassName = "",
  id,
  sectionRef,
  strength = 34,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [strength, -strength]);

  return (
    <section id={id} ref={sectionRef} className={className}>
      <motion.div
        className={`will-change-transform ${contentClassName}`}
        style={shouldReduceMotion ? undefined : { y }}
      >
        {children}
      </motion.div>
    </section>
  );
};

const ViewerAvatars = ({ viewerAvatarIndex, viewerCount }) => {
  const visibleAvatars = Array.from(
    { length: Math.min(viewerCount, 3) },
    (_, index) => avatarPool[(viewerAvatarIndex + index) % avatarPool.length]
  );

  return (
    <div className="flex shrink-0 items-center gap-1">
      {visibleAvatars.map((avatar, index) => (
        <span
          className={`size-6 place-items-center overflow-hidden rounded-full border border-[var(--gray-300)] bg-white ${
            index > 0 ? "hidden -ml-2 sm:grid" : "grid"
          }`}
          key={`${avatar.name}-${index}`}
          title={avatar.name}
        >
          <img
            src={avatar.src}
            alt=""
            className="h-full w-full rounded-full object-contain [image-rendering:pixelated]"
            draggable="false"
          />
        </span>
      ))}
      {viewerCount > 3 && (
        <span className="-ml-1 hidden rounded-full border border-[var(--gray-300)] bg-[var(--gray-50)] px-1.5 py-0.5 font-['Geist_Mono',ui-monospace,monospace] text-[10px] text-[var(--gray-500)] sm:inline-flex">
          +{viewerCount - 3}
        </span>
      )}
    </div>
  );
};

const ViewerCountText = ({ viewerCount }) => {
  return (
    <p className="text-balance text-[11px] leading-tight text-[var(--gray-500)] sm:text-xs" role="status">
      <span className="font-medium text-[var(--ink)]">{viewerCount}</span>{" "}
      {viewerCount === 1 ? "person viewing now" : "people viewing now"}
    </p>
  );
};

const ThemeSelector = ({ onThemeSelect, theme }) => {
  return (
    <div
      className="inline-flex rounded-full border border-[var(--dock-border)] bg-[var(--dock-hover)] p-1"
      aria-label="Theme selector"
      role="group"
    >
      {themeOptions.map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          onClick={(event) => onThemeSelect(id, event)}
          className={`grid h-7 w-7 place-items-center rounded-full transition ${
            theme === id
              ? "bg-[var(--dock-active)] text-[var(--dock-surface)]"
              : "text-[var(--dock-text)] hover:text-[var(--dock-active)]"
          }`}
          aria-label={label}
          aria-pressed={theme === id}
          title={label}
        >
          <Icon />
        </button>
      ))}
    </div>
  );
};

const DockUtilities = ({
  onChatOpen,
  onSoundToggle,
  onThemeSelect,
  onTypingOpen,
  soundsEnabled,
  theme,
}) => {
  const [menuState, setMenuState] = useState(null);
  const open = menuState !== null;
  const utilitiesRef = useRef(null);
  const triggerRef = useRef(null);
  const hoverClose = useRef(null);

  useEffect(() => {
    if (!open) return;

    const closeOnOutsidePress = (event) => {
      if (!utilitiesRef.current?.contains(event.target)) setMenuState(null);
    };

    const closeOnEscape = (event) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;

      event.preventDefault();
      setMenuState(null);
      triggerRef.current?.focus();
    };

    document.addEventListener("pointerdown", closeOnOutsidePress);
    document.addEventListener("focusin", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      window.clearTimeout(hoverClose.current);
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      document.removeEventListener("focusin", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const handlePointerEnter = (event) => {
    if (event.pointerType !== "mouse") return;

    window.clearTimeout(hoverClose.current);
    setMenuState((current) => current ?? "hover");
  };

  const handlePointerLeave = (event) => {
    if (event.pointerType !== "mouse" || menuState !== "hover") return;

    hoverClose.current = window.setTimeout(() => {
      const focused = document.activeElement;
      if (focused !== triggerRef.current && utilitiesRef.current?.contains(focused)) return;

      setMenuState((current) => current === "hover" ? null : current);
    }, 180);
  };

  const openTool = (onOpen) => {
    setMenuState(null);
    triggerRef.current?.focus();
    onOpen();
  };

  return (
    <div
      className="dock-utilities"
      ref={utilitiesRef}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <button
        ref={triggerRef}
        type="button"
        className="dock-item dock-more"
        onClick={() => setMenuState((current) => current === "pinned" ? null : "pinned")}
        aria-controls="dock-tools"
        aria-expanded={open}
      >
        <FiMoreHorizontal aria-hidden="true" />
        <span>More</span>
      </button>
      <div className="dock-panel" id="dock-tools" hidden={!open}>
        <div className="py-2">
          <button type="button" className="dock-tool" onClick={() => openTool(onChatOpen)}>
            <FiMessageSquare aria-hidden="true" />
            <span>Community chat</span>
          </button>
          <button type="button" className="dock-tool" onClick={() => openTool(onTypingOpen)} aria-keyshortcuts="Alt+J">
            <MdKeyboard aria-hidden="true" />
            <span>Typing test</span>
            <kbd className="ml-auto text-[11px] text-[var(--dock-text)]" aria-hidden="true">Alt + J</kbd>
          </button>
          <a className="dock-tool" href="mailto:grijaldo.joshua29@gmail.com">
            <FiMail aria-hidden="true" />
            <span>Contact</span>
          </a>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-[var(--dock-border)] px-3 pb-1 pt-3">
          <span className="micro-label text-[var(--dock-text)]">Appearance</span>
          <div className="flex items-center gap-2">
            <ThemeSelector onThemeSelect={onThemeSelect} theme={theme} />
            <button
              type="button"
              onClick={onSoundToggle}
              className="grid h-9 w-9 place-items-center rounded-full border border-[var(--dock-border)] text-[var(--dock-text)] transition hover:bg-[var(--dock-hover)] hover:text-[var(--dock-active)]"
              aria-label="Interface sounds"
              aria-pressed={soundsEnabled}
              title={soundsEnabled ? "Mute interface sounds" : "Unmute interface sounds"}
            >
              {soundsEnabled ? <FiVolume2 aria-hidden="true" /> : <FiVolumeX aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

ViewerAvatars.propTypes = {
  viewerAvatarIndex: PropTypes.number.isRequired,
  viewerCount: PropTypes.number.isRequired,
};

ViewerCountText.propTypes = {
  viewerCount: PropTypes.number.isRequired,
};

ThemeSelector.propTypes = {
  onThemeSelect: PropTypes.func.isRequired,
  theme: PropTypes.string.isRequired,
};

ParallaxSection.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  contentClassName: PropTypes.string,
  id: PropTypes.string.isRequired,
  sectionRef: PropTypes.shape({
    current: PropTypes.any,
  }).isRequired,
  strength: PropTypes.number,
};

DockUtilities.propTypes = {
  onChatOpen: PropTypes.func.isRequired,
  onSoundToggle: PropTypes.func.isRequired,
  onThemeSelect: PropTypes.func.isRequired,
  onTypingOpen: PropTypes.func.isRequired,
  soundsEnabled: PropTypes.bool.isRequired,
  theme: PropTypes.string.isRequired,
};

export default App;
