import { useCallback, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useReducedMotion } from "framer-motion";
import { FiArrowLeft, FiArrowRight, FiArrowUp, FiPause, FiRotateCcw } from "react-icons/fi";
import { HEIGHT, WIDTH, STEP, gems, newGame, step } from "./game";
import { createRenderer } from "./draw";
import "./pixel-hop.css";

const actions = { ready: "Play game", paused: "Resume", lost: "Try again", won: "Play again" };
const keys = {
  ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1,
  ArrowUp: "jump", KeyW: "jump", Space: "jump",
};

export default function PixelHop({ avatar, playNotes }) {
  const screen = useRef(null);
  const canvas = useRef(null);
  const draw = useRef(null);
  const game = useRef(null);
  if (!game.current) game.current = newGame();
  const held = useRef(new Map());
  const [phase, setPhase] = useState("ready");
  const [score, setScore] = useState("");
  const reduced = useReducedMotion();

  const changePhase = useCallback((next) => {
    held.current.clear();
    game.current.phase = next;
    setPhase(next);
  }, []);

  const pause = useCallback(() => {
    if (game.current.phase === "playing") changePhase("paused");
  }, [changePhase]);

  useEffect(() => {
    const root = document.documentElement;
    const refresh = () => {
      draw.current = createRenderer(canvas.current, avatar, root.dataset.theme);
      draw.current(game.current, game.current.time);
    };
    const themeChange = new MutationObserver(refresh);
    refresh();
    themeChange.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => themeChange.disconnect();
  }, [avatar]);

  useEffect(() => {
    if (phase !== "playing" && (phase !== "ready" || reduced)) {
      draw.current(game.current, game.current.time);
      return;
    }
    const panel = screen.current.closest(".pixel-hop");
    const fitGame = () => {
      const { top, bottom, height } = panel.getBoundingClientRect();
      const dockTop = document.querySelector(".portfolio-dock")?.getBoundingClientRect().top ?? window.innerHeight;
      if (top < 0 || bottom > dockTop) {
        window.scrollBy({ top: top - (dockTop - height) / 2, behavior: "instant" });
      }
    };
    const panelSize = new ResizeObserver(fitGame);
    if (phase === "playing") panelSize.observe(panel);
    let frame;
    let last = 0;
    let elapsed = 0;
    let visible = false;

    const tick = (now) => {
      const state = game.current;
      if (state.phase !== phase) return;
      frame = requestAnimationFrame(tick);
      if (phase === "ready" && now - last < 80 && last) return;
      if (phase === "playing") {
        elapsed += last ? Math.min((now - last) / 1000, 0.06) : 0;
        const direction = Array.from(held.current.values()).at(-1) ?? 0;
        const lives = state.lives;
        const count = state.collected.size;
        while (elapsed >= STEP && state.phase === "playing") {
          step(state, direction);
          elapsed -= STEP;
        }
        if (state.phase === "won") playNotes(523, 659, 784, 1047);
        else if (lives !== state.lives) playNotes(330, 247, 165);
        else if (count !== state.collected.size) playNotes(784, 1047);
        if (lives !== state.lives || count !== state.collected.size || state.phase !== "playing") {
          setScore(`${state.collected.size} of ${gems.length} gems, ${state.lives} ${state.lives === 1 ? "life" : "lives"} left.`);
        }
        if (state.phase !== "playing") changePhase(state.phase);
      }
      last = now;
      draw.current(state, phase === "ready" ? now / 1000 : state.time);
    };

    const onVisibility = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (!visible || document.hidden) pause();
      else frame = requestAnimationFrame(tick);
    };
    const inView = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible && panel.contains(document.activeElement)) document.activeElement.blur();
      onVisibility();
    });
    inView.observe(canvas.current);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      inView.disconnect();
      panelSize.disconnect();
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [changePhase, pause, reduced, phase, playNotes]);

  const play = (reset = false) => {
    screen.current.focus({ preventScroll: true });
    if (reset || ["won", "lost"].includes(game.current.phase)) {
      game.current = newGame();
      setScore("");
    }
    if (game.current.phase !== "playing") changePhase("playing");
  };

  const press = (id, action) => {
    play();
    if (action === "jump") game.current.jumpBuffer = 0.14;
    else held.current.set(id, action);
  };

  const onKeyDown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.code === "Escape" || event.code === "KeyP") {
      if (!event.repeat) {
        if (phase === "paused") play();
        else pause();
      }
      return;
    }
    const action = keys[event.code];
    if (!action || (event.code === "Space" && event.target !== screen.current)) return;
    event.preventDefault();
    if (!event.repeat) press(event.code, action);
  };

  const control = (action) => ({
    type: "button",
    onPointerDown: (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      press(event.pointerId, action);
    },
    onLostPointerCapture: (event) => held.current.delete(event.pointerId),
    onContextMenu: (event) => event.preventDefault(),
    onClick: (event) => {
      if (event.detail !== 0) return;
      press("tap", action);
      window.setTimeout(() => held.current.delete("tap"), 160);
    },
  });

  return (
    <div
      className="pixel-hop entrance"
      role="group"
      aria-label="Pixel Hop"
      onKeyDown={onKeyDown}
      onKeyUp={(event) => held.current.delete(event.code)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) pause();
      }}
    >
      <p className="sr-only" id="hop-guide">
        Collect gems and reach the flag. Move with the left and right arrows or A and D.
        Jump with Space, Up or W. Press P or Escape to pause or resume.
      </p>
      <div className="hop-display">
        <button
          className="hop-screen"
          type="button"
          ref={screen}
          aria-label={`${actions[phase] ?? "Jump"} as ${avatar}`}
          aria-describedby="hop-guide"
          onClick={() => phase === "playing" ? press("screen", "jump") : play()}
        >
          <canvas ref={canvas} width={WIDTH} height={HEIGHT} aria-hidden="true" />
          {actions[phase] && (
            <span className="hop-play">
              <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true">
                <path fill="currentColor" d="M0 0h2v1h2v1h2v2h2v1h2v2H8v1H6v2H4v1H2v1H0z" />
              </svg>
              {actions[phase]}
            </span>
          )}
          {phase === "playing" && <span className="hop-guide">Collect gems and reach the flag</span>}
        </button>
        {phase === "playing" && (
          <button type="button" className="hop-option" aria-label="Pause game" onClick={() => {
            pause();
            screen.current.focus({ preventScroll: true });
          }}>
            <FiPause aria-hidden="true" fill="currentColor" />
          </button>
        )}
        {phase === "paused" && (
          <button type="button" className="hop-option" aria-label="Restart game" onClick={() => play(true)}>
            <FiRotateCcw aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="hop-controls">
        <div>
          <button {...control(-1)} aria-label="Move left"><FiArrowLeft /></button>
          <button {...control(1)} aria-label="Move right"><FiArrowRight /></button>
          <span>Move</span>
        </div>
        <div>
          <button {...control("jump")} className="hop-jump" aria-label="Jump">
            <span>Space</span><FiArrowUp /><strong>Jump</strong>
          </button>
          <span>Jump</span>
        </div>
      </div>
      <span className="sr-only" role="status">
        {phase === "won" && "You win! "}{phase === "lost" && "Game over. "}
        {phase === "paused" && "Paused. "}{score}
      </span>
    </div>
  );
}

PixelHop.propTypes = {
  avatar: PropTypes.string.isRequired,
  playNotes: PropTypes.func.isRequired,
};
