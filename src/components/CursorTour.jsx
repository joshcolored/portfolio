import PropTypes from "prop-types";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { animate, motion, useReducedMotion } from "framer-motion";
import { FiMousePointer, FiRotateCcw, FiX } from "react-icons/fi";

const stops = [
  { target: "#about h1", message: "Hi, I’m Joshua. Here’s a quick tour of my portfolio." },
  { target: '[data-tour-link="github"]', message: "Browse my repositories and contributions on GitHub." },
  { target: '[data-tour-link="facebook"]', message: "You can also connect with me on Facebook." },
  { target: '[data-tour-link="email"]', message: "Use the Email link to get in touch about a project or collaboration." },
  { target: "#experience h2", message: "Here’s my experience in software development and IT support." },
  { target: "#tech-stack h2", message: "These are the tools I use to build and deploy web and mobile apps." },
  { target: "#projects h2", message: "Explore projects I’ve built, including Krzene and PaSakay." },
  { target: "#affiliations h2", message: "I’m Chief Web Officer at YES for PEACE and a maker on App Builders PH." },
  { target: "#github h2", message: "This is my GitHub contribution history. Follow the link to explore my repositories." },
  { target: '[aria-controls="dock-tools"]', fixed: true, message: "That’s the tour. Open More to chat, take the typing test, or get in touch." },
];

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const guidePoint = (target) => {
  const rect = target.getBoundingClientRect();
  const width = Math.min(248, window.innerWidth - 24);
  const dockTop = document.querySelector(".portfolio-dock")?.getBoundingClientRect().top ?? window.innerHeight;
  const controlsTop = document.querySelector(".cursor-tour-controls")?.getBoundingClientRect().top ?? dockTop;
  const bottomLimit = Math.min(dockTop, controlsTop);
  const x = clamp(rect.left + 10, 12, window.innerWidth - 24);
  const y = clamp(rect.bottom - 4, 12, window.innerHeight - 24);
  const left = clamp(x + 16, 12, window.innerWidth - width - 12);
  const above = y > 116 && y + 104 > bottomLimit;
  const verticalOffset = above ? -Math.max(6, y - bottomLimit + 8) : 14;

  return { x, y, width, offset: left - x, verticalOffset, above };
};

const CursorTour = ({ deferAutoStart = false }) => {
  const reduceMotion = useReducedMotion();
  const launchRef = useRef(null);
  const controlRef = useRef(null);
  const targetRef = useRef(null);
  const keyboardStart = useRef(false);
  const hasStarted = useRef(false);
  const [step, setStep] = useState(-1);
  const [point, setPoint] = useState(null);
  const [note, setNote] = useState(null);
  const [showReplay, setShowReplay] = useState(false);
  const active = step >= 0;
  const currentNote = note?.step === step ? note.text : null;

  const startTour = (from, withKeyboard = false) => {
    hasStarted.current = true;
    keyboardStart.current = withKeyboard;
    targetRef.current = null;
    setPoint(guidePoint(from));
    setNote(null);
    setShowReplay(false);
    setStep(0);
  };

  const startOnClick = (event) => startTour(event.currentTarget, event.detail === 0);

  useEffect(() => {
    const { hash } = window.location;
    if (!deferAutoStart && (!hash || hash === "#home") && !hasStarted.current && launchRef.current) {
      startTour(launchRef.current);
    }
  }, [deferAutoStart]);

  const endTour = (completed = false) => {
    const target = targetRef.current;
    if (!completed && document.activeElement === controlRef.current && target instanceof HTMLElement) {
      if (!target.hasAttribute("tabindex") && target.tabIndex < 0) {
        target.setAttribute("tabindex", "-1");
        target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
      }
      target.focus({ preventScroll: true });
    }

    setStep(-1);
    setShowReplay(completed);
  };

  useEffect(() => {
    if (!active) return;

    if (keyboardStart.current) controlRef.current?.focus({ preventScroll: true });

    const stop = () => endTour();
    const stopOnPointer = (event) => {
      const target = event.target;
      if (!(target instanceof Element) || controlRef.current?.contains(target)) return;

      if (target.closest("a[href], button, input, select, textarea, summary")) stop();
    };
    const stopOnFocus = (event) => {
      if (event.target instanceof Element && event.target.closest(".pixel-hop, .photo-viewer")) stop();
    };
    const stopOnKeyboard = (event) => {
      if (event.key !== "Escape" || document.querySelector(".macmote-launch[open]")) return;

      const dock = event.target instanceof Element && event.target.closest(".portfolio-dock");
      if (!dock?.querySelector(".dock-panel:not([hidden])")) event.preventDefault();
      stop();
    };

    document.addEventListener("pointerdown", stopOnPointer);
    document.addEventListener("focusin", stopOnFocus);
    document.addEventListener("keydown", stopOnKeyboard, true);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });

    return () => {
      document.removeEventListener("pointerdown", stopOnPointer);
      document.removeEventListener("focusin", stopOnFocus);
      document.removeEventListener("keydown", stopOnKeyboard, true);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
    };
  }, [active]);

  useEffect(() => {
    if (step < 0) return;

    const stop = stops[step];
    const target = document.querySelector(stop.target);
    if (!target) {
      endTour();
      return;
    }

    targetRef.current = target;
    let scroll;
    let arrivalTimer;
    let nextTimer;
    let typingFrame;

    const placeGuide = () => setPoint(guidePoint(target));

    const speak = () => {
      const duration = reduceMotion ? 0 : stop.message.length * 18;
      if (duration === 0) {
        setNote({ step, text: stop.message });
      } else {
        const start = performance.now();
        const type = (now) => {
          const progress = Math.min(1, (now - start) / duration);
          setNote({ step, text: stop.message.slice(0, Math.ceil(progress * stop.message.length)) });
          if (progress < 1) typingFrame = window.requestAnimationFrame(type);
        };
        typingFrame = window.requestAnimationFrame(type);
      }

      nextTimer = window.setTimeout(() => {
        if (step === stops.length - 1) endTour(true);
        else setStep(step + 1);
      }, duration + 2300);
    };

    const arrive = () => {
      placeGuide();
      arrivalTimer = window.setTimeout(speak, reduceMotion ? 0 : 460);
    };

    const rect = target.getBoundingClientRect();
    const visible = rect.top >= 40 && rect.bottom <= window.innerHeight * 0.6;
    const scrollEnd = document.documentElement.scrollHeight - window.innerHeight;
    const destination = stop.fixed || visible ? window.scrollY : clamp(
      window.scrollY + rect.top - Math.min(116, window.innerHeight * 0.2),
      0,
      Math.max(0, scrollEnd),
    );

    if (reduceMotion || Math.abs(destination - window.scrollY) < 2) {
      window.scrollTo({ top: destination, behavior: "instant" });
      arrive();
    } else {
      scroll = animate(window.scrollY, destination, {
        duration: 0.8,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (top) => window.scrollTo({ top, behavior: "instant" }),
        onComplete: arrive,
      });
    }

    window.addEventListener("resize", placeGuide);
    return () => {
      scroll?.stop();
      window.clearTimeout(arrivalTimer);
      window.clearTimeout(nextTimer);
      window.cancelAnimationFrame(typingFrame);
      window.removeEventListener("resize", placeGuide);
    };
  }, [step, reduceMotion]);

  return (
    <>
      <button
        ref={launchRef}
        type="button"
        className="inline-flex items-center gap-2 rounded-md border border-[var(--gray-300)] px-4 py-2 transition hover:border-[var(--ink)] disabled:opacity-60"
        onClick={startOnClick}
        disabled={active}
      >
        <FiMousePointer aria-hidden="true" /> Cursor tour
      </button>

      {(active || showReplay) && createPortal(
        <>
          <p className="sr-only" role="status">
            {active ? currentNote && stops[step].message : "Cursor tour complete."}
          </p>
          {active && point && (
            <motion.div
              className="cursor-tour-guide"
              aria-hidden="true"
              initial={false}
              animate={{ x: point.x, y: point.y }}
              transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <FiMousePointer />
              <div
                className="cursor-tour-note"
                data-above={point.above}
                style={{ left: point.offset, top: point.verticalOffset, maxWidth: point.width }}
              >
                <span>Joshua</span>
                {currentNote && <p>{currentNote}</p>}
              </div>
            </motion.div>
          )}
          <div className="cursor-tour-controls">
            <button ref={controlRef} type="button" onClick={active ? () => endTour() : startOnClick}>
              {active ? <FiX aria-hidden="true" /> : <FiRotateCcw aria-hidden="true" />}
              {active ? "End tour" : "Replay tour"}
            </button>
            {showReplay && (
              <button type="button" onClick={() => setShowReplay(false)} aria-label="Dismiss tour replay">
                <FiX aria-hidden="true" />
              </button>
            )}
          </div>
        </>, document.body,
      )}
    </>
  );
};

CursorTour.propTypes = { deferAutoStart: PropTypes.bool };

export default CursorTour;
