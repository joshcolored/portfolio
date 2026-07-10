import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import AboutContent from "./components/AboutContent";
import BubbleText from "./components/BubbleText";
import Chip from "./components/Chip";
import CommunityChat from "./components/CommunityChat";
import Experience from "./components/Experience";
import ShuffleGrid from "./components/ShuffleGrid";
import TechStack from "./components/TechStack";
import TypingTest from "./components/TypingTest";
import VerticalAccordion from "./components/VerticalAccordion";
import {
  FiMail,
  FiMessageSquare,
  FiMonitor,
  FiMoon,
  FiSun,
  FiUsers,
} from "react-icons/fi";
import { MdKeyboard } from "react-icons/md";

const tabs = ["Home", "About", "Tech Stack", "Experience", "Projects"];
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
  const [selected, setSelected] = useState(tabs[0]);
  const [theme, setTheme] = useState(getInitialTheme);
  const [chatOpen, setChatOpen] = useState(false);
  const [themeTransition, setThemeTransition] = useState(null);
  const [typingOpen, setTypingOpen] = useState(false);
  const [mobileViewerOpen, setMobileViewerOpen] = useState(false);
  const [viewerCount, setViewerCount] = useState(1);
  const [viewerAvatarIndex, setViewerAvatarIndex] = useState(0);

  const homeRef = useRef(null);
  const aboutRef = useRef(null);
  const techRef = useRef(null);
  const experienceRef = useRef(null);
  const projectRef = useRef(null);

  useEffect(() => {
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
    if (!themeTransition) return;

    const transitionTimer = window.setTimeout(() => {
      setThemeTransition(null);
    }, 720);

    return () => window.clearTimeout(transitionTimer);
  }, [themeTransition]);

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
    const handleShortcut = (event) => {
      if (event.altKey && event.key.toLowerCase() === "j") {
        event.preventDefault();
        setTypingOpen(true);
      }
    };

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    const sectionRefs = [
      { tab: "Home", ref: homeRef },
      { tab: "About", ref: aboutRef },
      { tab: "Tech Stack", ref: techRef },
      { tab: "Experience", ref: experienceRef },
      { tab: "Projects", ref: projectRef },
    ];

    const updateSelectedSection = () => {
      const marker = window.innerHeight * 0.35;
      const currentSection = sectionRefs.reduce((current, section) => {
        const top = section.ref.current?.getBoundingClientRect().top ?? Infinity;

        return top <= marker ? section : current;
      }, sectionRefs[0]);

      setSelected(currentSection.tab);
    };

    updateSelectedSection();
    window.addEventListener("scroll", updateSelectedSection, { passive: true });
    window.addEventListener("resize", updateSelectedSection);

    return () => {
      window.removeEventListener("scroll", updateSelectedSection);
      window.removeEventListener("resize", updateSelectedSection);
    };
  }, []);

  const scrollToSection = (ref) => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleTabClick = (tab) => {
    setSelected(tab);
    const refs = {
      Home: homeRef,
      About: aboutRef,
      "Tech Stack": techRef,
      Experience: experienceRef,
      Projects: projectRef,
    };
    scrollToSection(refs[tab]);
  };

  const animateThemeSwitch = (nextTheme, origin) => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const shouldUseDark =
      nextTheme === "dark" || (nextTheme === "system" && media.matches);

    setThemeTransition({
      color: shouldUseDark ? "#0c0c0f" : "#ffffff",
      id: Date.now(),
      x: origin?.x ?? window.innerWidth / 2,
      y: origin?.y ?? window.innerHeight / 2,
    });
    setTheme(nextTheme);
  };

  const selectTheme = (nextTheme, event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    animateThemeSwitch(nextTheme, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  const downloadResume = () => {
    const anchorElement = document.createElement("a");
    anchorElement.href = "/resume.pdf";
    anchorElement.download = "resume-grijaldo-joshua.pdf";
    document.body.appendChild(anchorElement);
    anchorElement.click();
    document.body.removeChild(anchorElement);
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--ink)]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col border-r border-[var(--gray-200)] bg-[color-mix(in_srgb,var(--background)_92%,transparent)] px-5 py-7 backdrop-blur lg:flex">
        <div>
          <a href="#home" className="pixel-title block text-3xl no-underline">
            joshcolored
          </a>
          <p className="micro-label mt-3">web developer</p>

          <nav className="mt-12 space-y-2 border-y border-[var(--gray-200)] py-6">
            {tabs.map((tab) => (
              <Chip
                key={tab}
                onClick={() => handleTabClick(tab)}
                selected={selected === tab}
                text={tab}
              />
            ))}
          </nav>
        </div>

        <SidebarUtilities
          onChatOpen={() => setChatOpen(true)}
          onThemeSelect={selectTheme}
          onTypingOpen={() => setTypingOpen(true)}
          theme={theme}
          viewerAvatarIndex={viewerAvatarIndex}
          viewerCount={viewerCount}
        />
      </aside>

      <header className="sticky top-0 z-40 border-b border-[var(--gray-200)] bg-[color-mix(in_srgb,var(--background)_90%,transparent)] px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <a href="#home" className="pixel-title text-2xl no-underline">
            joshcolored
          </a>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMobileViewerOpen((isOpen) => !isOpen)}
              className={`rounded-md border border-[var(--gray-200)] p-2 transition ${
                mobileViewerOpen
                  ? "bg-[var(--ink)] text-[var(--background)]"
                  : "text-[var(--gray-500)] hover:text-[var(--ink)]"
              }`}
              aria-expanded={mobileViewerOpen}
              aria-label="Show live viewers"
            >
              <FiUsers />
            </button>
            <button
              onClick={() => setChatOpen(true)}
              className="rounded-md border border-[var(--gray-200)] p-2 text-[var(--gray-500)] transition hover:text-[var(--ink)]"
              aria-label="Open community chat"
            >
              <FiMessageSquare />
            </button>
            <button
              onClick={() => setTypingOpen(true)}
              className="rounded-md border border-[var(--gray-200)] p-2 text-[var(--gray-500)] transition hover:text-[var(--ink)]"
              aria-label="Open typing test"
            >
              <MdKeyboard />
            </button>
            <ThemeSelector onThemeSelect={selectTheme} theme={theme} />
          </div>
        </div>
        <AnimatePresence initial={false}>
          {mobileViewerOpen && (
            <MobileViewerPanel
              onChatOpen={() => setChatOpen(true)}
              viewerAvatarIndex={viewerAvatarIndex}
              viewerCount={viewerCount}
            />
          )}
        </AnimatePresence>
        <nav className="mx-auto mt-3 flex max-w-4xl gap-2 overflow-x-auto">
          {tabs.map((tab) => (
            <Chip
              key={tab}
              onClick={() => handleTabClick(tab)}
              selected={selected === tab}
              showArrow={false}
              text={tab}
            />
          ))}
        </nav>
      </header>

      <main className="overflow-hidden lg:pl-56">
        <ParallaxSection
          id="home"
          sectionRef={homeRef}
          className="section-shell min-h-screen pt-12"
          contentClassName="grid min-h-[calc(100vh-7rem)] items-center gap-10 md:grid-cols-[1fr_0.85fr]"
          strength={46}
        >
          <div className="entrance">
            <p className="micro-label mb-5">00 - available for work</p>
            <BubbleText />
            <p className="mt-6 max-w-2xl text-base leading-7 text-[var(--gray-600)] md:text-lg">
              I am Joshua C. Grijaldo, a web developer shaping clear, useful
              interfaces with React, Tailwind CSS, and a patient eye for the
              details that make software feel calm.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={() => handleTabClick("Projects")}
                className="rounded-md bg-[var(--ink)] px-4 py-2 font-['Geist_Mono',ui-monospace,monospace] text-xs uppercase tracking-[0.1em] text-[var(--background)] transition hover:opacity-80"
              >
                View projects
              </button>
              <button
                onClick={downloadResume}
                className="rounded-md border border-[var(--gray-300)] px-4 py-2 font-['Geist_Mono',ui-monospace,monospace] text-xs uppercase tracking-[0.1em] text-[var(--ink)] transition hover:border-[var(--ink)]"
              >
                Resume
              </button>
            </div>
          </div>

          <div className="entrance relative" style={{ animationDelay: "120ms" }}>
            <div className="halftone absolute -right-6 -top-8 h-44 w-44" />
            <ShuffleGrid />
          </div>
        </ParallaxSection>

        <ParallaxSection id="about" sectionRef={aboutRef} className="section-rule">
          <AboutContent />
        </ParallaxSection>

        <ParallaxSection id="tech-stack" sectionRef={techRef} className="section-rule">
          <TechStack />
        </ParallaxSection>

        <ParallaxSection id="experience" sectionRef={experienceRef} className="section-rule">
          <Experience />
        </ParallaxSection>

        <ParallaxSection id="projects" sectionRef={projectRef} className="section-rule">
          <VerticalAccordion />
        </ParallaxSection>
      </main>

      <AnimatePresence>
        {themeTransition && (
          <motion.div
            key={themeTransition.id}
            className="pointer-events-none fixed inset-0 z-[45]"
            style={{ backgroundColor: themeTransition.color }}
            initial={{
              clipPath: `circle(0% at ${themeTransition.x}px ${themeTransition.y}px)`,
              opacity: 0.92,
            }}
            animate={{
              clipPath: `circle(150% at ${themeTransition.x}px ${themeTransition.y}px)`,
              opacity: 0,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
          />
        )}
      </AnimatePresence>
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
    <div className="flex items-center gap-1.5">
      {visibleAvatars.map((avatar, index) => (
        <span
          className={`grid h-8 w-8 place-items-center overflow-hidden rounded-full border border-[var(--gray-300)] bg-white shadow-sm ${
            index > 0 ? "-ml-3" : ""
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
        <span className="-ml-2 rounded-full border border-[var(--gray-300)] bg-[var(--gray-50)] px-2 py-1 font-['Geist_Mono',ui-monospace,monospace] text-[10px] text-[var(--gray-500)]">
          +{viewerCount - 3}
        </span>
      )}
    </div>
  );
};

const ViewerCountText = ({ viewerCount }) => {
  return (
    <p className="text-sm">
      {viewerCount}{" "}
      <span className="text-[var(--gray-500)]">
        {viewerCount === 1 ? "person viewing now" : "people viewing now"}
      </span>
    </p>
  );
};

const ThemeSelector = ({ onThemeSelect, theme }) => {
  return (
    <div
      className="inline-flex rounded-full border border-[var(--gray-200)] bg-[var(--gray-50)] p-1"
      aria-label="Theme selector"
      role="group"
    >
      {themeOptions.map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          onClick={(event) => onThemeSelect(id, event)}
          className={`grid h-7 w-7 place-items-center rounded-full transition ${
            theme === id
              ? "bg-[var(--ink)] text-[var(--background)]"
              : "text-[var(--gray-500)] hover:text-[var(--ink)]"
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

const ContactBlock = () => {
  return (
    <div className="space-y-3 text-sm leading-6 text-[var(--gray-500)]">
      <p>For work, collabs & everything else, reach me at</p>
      <a
        href="mailto:grijaldo.joshua29@gmail.com"
        className="flex items-center gap-2 break-all font-['Geist_Mono',ui-monospace,monospace] text-xs underline"
      >
        <FiMail />
        grijaldo.joshua29@gmail.com
      </a>
    </div>
  );
};

const MobileViewerPanel = ({ onChatOpen, viewerAvatarIndex, viewerCount }) => {
  return (
    <motion.div
      className="mx-auto mt-3 max-w-4xl overflow-hidden rounded-xl border border-[var(--gray-200)] bg-[color-mix(in_srgb,var(--background)_96%,transparent)] shadow-[var(--shadow)]"
      initial={{ height: 0, opacity: 0, y: -8 }}
      animate={{ height: "auto", opacity: 1, y: 0 }}
      exit={{ height: 0, opacity: 0, y: -8 }}
      transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="space-y-4 p-4">
        <div>
          <div className="mb-2">
            <ViewerAvatars
              viewerAvatarIndex={viewerAvatarIndex}
              viewerCount={viewerCount}
            />
          </div>
          <ViewerCountText viewerCount={viewerCount} />
          <button
            onClick={onChatOpen}
            className="micro-label mt-4 flex items-center gap-2 no-underline hover:text-[var(--ink)]"
          >
            <FiMessageSquare />
            community chat
          </button>
        </div>

        <div className="border-t border-[var(--gray-200)] pt-4">
          <ContactBlock />
        </div>
      </div>
    </motion.div>
  );
};

const SidebarUtilities = ({
  onChatOpen,
  onThemeSelect,
  onTypingOpen,
  theme,
  viewerAvatarIndex,
  viewerCount,
}) => {
  return (
  <div className="mt-auto space-y-5 border-t border-[var(--gray-200)] pt-6">
    <div className="space-y-2">
      <button
        onClick={onTypingOpen}
        className="micro-label flex w-full items-center justify-between rounded-md py-1 text-left hover:text-[var(--ink)]"
      >
        <span>Typing test</span>
        <span className="rounded border border-[var(--gray-200)] px-1.5 py-0.5">
          Alt + J
        </span>
      </button>
    </div>

    <div className="border-y border-[var(--gray-200)] py-5">
      <div className="mb-2">
        <ViewerAvatars
          viewerAvatarIndex={viewerAvatarIndex}
          viewerCount={viewerCount}
        />
      </div>
      <ViewerCountText viewerCount={viewerCount} />
      <button
        onClick={onChatOpen}
        className="micro-label mt-4 flex items-center gap-2 no-underline hover:text-[var(--ink)]"
      >
        <FiMessageSquare />
        community chat
      </button>
    </div>

    <ThemeSelector onThemeSelect={onThemeSelect} theme={theme} />

    <ContactBlock />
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

MobileViewerPanel.propTypes = {
  onChatOpen: PropTypes.func.isRequired,
  viewerAvatarIndex: PropTypes.number.isRequired,
  viewerCount: PropTypes.number.isRequired,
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

SidebarUtilities.propTypes = {
  onChatOpen: PropTypes.func.isRequired,
  onThemeSelect: PropTypes.func.isRequired,
  onTypingOpen: PropTypes.func.isRequired,
  theme: PropTypes.string.isRequired,
  viewerAvatarIndex: PropTypes.number.isRequired,
  viewerCount: PropTypes.number.isRequired,
};

export default App;
