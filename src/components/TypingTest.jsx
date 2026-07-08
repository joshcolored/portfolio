import PropTypes from "prop-types";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";

const promptText =
  "as that such some keep school into get must with feel out that should like more a some order up home those about might back form";

const keys = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const promptWords = promptText.split(" ");

const TypingTest = ({ open, onClose }) => {
  const [value, setValue] = useState("");
  const [startedAt, setStartedAt] = useState(null);
  const [finishedAt, setFinishedAt] = useState(null);
  const [now, setNow] = useState(Date.now());
  const panelRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setValue("");
    setStartedAt(null);
    setFinishedAt(null);
    setNow(Date.now());
    window.setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!startedAt || finishedAt) return;

    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 250);

    return () => window.clearInterval(interval);
  }, [startedAt, finishedAt]);

  const stats = useMemo(() => {
    const endTime = finishedAt || now;
    const elapsed = startedAt ? Math.max((endTime - startedAt) / 1000, 1) : 1;
    const correct = value
      .split("")
      .filter((letter, index) => letter === promptText[index]).length;
    const wpm = Math.round(correct / 5 / (elapsed / 60));
    const accuracy = value.length ? Math.round((correct / value.length) * 100) : 100;

    return {
      accuracy,
      remaining: Math.max(promptText.length - value.length, 0),
      wpm,
    };
  }, [value, startedAt, finishedAt, now]);

  const currentCharacter = promptText[value.length] || "";
  const activeKey = currentCharacter === " " ? "space" : currentCharacter.toLowerCase();

  const restart = () => {
    setValue("");
    setStartedAt(null);
    setFinishedAt(null);
    setNow(Date.now());
    inputRef.current?.focus();
  };

  const handleInputChange = (event) => {
    const nextValue = event.target.value.slice(0, promptText.length);

    if (!startedAt && nextValue.length > 0) {
      setStartedAt(Date.now());
    }

    if (nextValue.length === promptText.length && !finishedAt) {
      setFinishedAt(Date.now());
    }

    if (nextValue.length < promptText.length && finishedAt) {
      setFinishedAt(null);
    }

    setValue(nextValue);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[rgb(0_0_0_/_58%)] p-3 backdrop-blur-[3px] sm:px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            aria-label="Close typing test"
            className="absolute inset-0 cursor-default"
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            onClick={() => inputRef.current?.focus()}
            className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-black/45 px-3 py-5 text-center shadow-[0_40px_120px_-30px_rgb(0_0_0_/_80%)] outline-none sm:px-5 sm:py-8 md:px-10"
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          >
        <div className="mb-7 flex justify-center gap-6 sm:mb-10 sm:gap-10">
          <Stat label="wpm" value={stats.wpm} />
          <Stat label="accuracy" value={`${stats.accuracy}%`} />
          <Stat label="left" value={stats.remaining} />
        </div>

        <div
          aria-label={promptText}
          className="mx-auto flex max-w-2xl flex-wrap justify-center gap-x-2 gap-y-1 font-['Geist_Mono',ui-monospace,monospace] text-lg leading-8 tracking-[-0.03em] text-white sm:gap-x-3 sm:gap-y-2 sm:text-2xl sm:leading-9 md:text-3xl"
        >
          {promptWords.map((word, wordIndex) => {
            const startIndex =
              promptWords.slice(0, wordIndex).join(" ").length +
              (wordIndex === 0 ? 0 : 1);

            return (
              <span className="whitespace-nowrap" key={`${word}-${wordIndex}`}>
                {word.split("").map((character, characterIndex) => {
                  const index = startIndex + characterIndex;
                  const typedCharacter = value[index];
                  const isCurrent = index === value.length;
                  const isTyped = typedCharacter !== undefined;
                  const isCorrect = typedCharacter === character;

                  return (
                    <span
                      key={`${character}-${index}`}
                      className={
                        isCurrent
                          ? "rounded bg-white px-0.5 text-black"
                          : isTyped && !isCorrect
                            ? "text-red-300 underline decoration-red-300/80 underline-offset-4"
                            : isTyped
                              ? "text-white"
                              : "text-white/55"
                      }
                    >
                      {character}
                    </span>
                  );
                })}
                {wordIndex < promptWords.length - 1 && (
                  <span
                    className={
                      startIndex + word.length === value.length
                        ? "rounded bg-white px-1 text-black"
                        : value[startIndex + word.length] !== undefined &&
                            value[startIndex + word.length] !== " "
                          ? "text-red-300 underline decoration-red-300/80 underline-offset-4"
                          : value[startIndex + word.length] !== undefined
                            ? "text-white"
                            : "text-white/55"
                    }
                  >
                    {" "}
                  </span>
                )}
              </span>
            );
          })}
        </div>

        <label className="sr-only" htmlFor="typing-test-input">
          Type the displayed prompt
        </label>
        <input
          ref={inputRef}
          id="typing-test-input"
          value={value}
          onChange={handleInputChange}
          onKeyDown={(event) => {
            if (event.key === "Tab") {
              event.preventDefault();
              restart();
            }
          }}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck="false"
          className="mt-6 w-full rounded-md border border-white/20 bg-white/10 px-3 py-3 font-['Geist_Mono',ui-monospace,monospace] text-sm text-white caret-white outline-none transition placeholder:text-white/35 focus:border-white/50 focus:bg-white/15 sm:mt-7 sm:px-4"
          placeholder="Start typing the text above..."
        />

        {finishedAt && (
          <p className="mt-3 font-['Geist_Mono',ui-monospace,monospace] text-xs uppercase tracking-[0.1em] text-white/70">
            Finished. Press tab to restart.
          </p>
        )}

        <div className="mt-7 space-y-1.5 sm:mt-10 sm:space-y-2">
          {keys.map((row) => (
            <div className="flex justify-center gap-1 sm:gap-2" key={row}>
              {row.split("").map((key) => (
                <span
                  className={`grid h-7 w-7 place-items-center rounded-md border font-['Geist_Mono',ui-monospace,monospace] text-[10px] text-white shadow-[0_4px_0_rgb(255_255_255_/_10%)] sm:h-10 sm:w-10 sm:text-xs sm:shadow-[0_5px_0_rgb(255_255_255_/_10%)] ${
                    activeKey === key
                      ? "border-white/60 bg-white/30"
                      : "border-white/20 bg-white/15"
                  }`}
                  key={key}
                >
                  {key}
                </span>
              ))}
            </div>
          ))}
          <div className="flex justify-center">
            <span
              className={`grid h-8 w-56 max-w-full place-items-center rounded-md border font-['Geist_Mono',ui-monospace,monospace] text-[10px] uppercase text-white shadow-[0_4px_0_rgb(255_255_255_/_10%)] sm:h-10 sm:w-72 sm:text-xs sm:shadow-[0_5px_0_rgb(255_255_255_/_10%)] ${
                activeKey === "space"
                  ? "border-white/60 bg-white/30"
                  : "border-white/20 bg-white/15"
              }`}
            >
              space
            </span>
          </div>
          <p className="pt-4 font-['Geist_Mono',ui-monospace,monospace] text-[10px] text-white/75 sm:text-xs">
            type in the input / tab to restart / esc to close
          </p>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const Stat = ({ label, value }) => (
  <div>
    <p className="font-['Geist_Mono',ui-monospace,monospace] text-3xl font-semibold text-white">
      {value}
    </p>
    <p className="micro-label mt-1 text-white/45">{label}</p>
  </div>
);

TypingTest.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

Stat.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
};

export default TypingTest;
