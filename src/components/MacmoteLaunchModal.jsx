import { useLayoutEffect, useRef } from "react";
import PropTypes from "prop-types";
import { FaApple, FaWindows } from "react-icons/fa";
import { FiArrowUpRight, FiGlobe, FiX } from "react-icons/fi";
import "./macmote-launch.css";

const APP_STORE = "https://apps.apple.com/ph/app/macmote/id6847933222";
const WEBSITE = "https://macmote.krzene.site";
const WINDOWS_HOST = "https://download.krzene.site/Macmote-Setup.exe";
const colors = ["#2563eb", "#60a5fa", "#f5b942", "#94a3b8"];

const confetti = Array.from({ length: 28 }, (_, i) => ({
  "--x": `${(i * 37 + 7) % 100}%`,
  "--drift": `${((i * 23) % 69) - 34}px`,
  "--duration": `${4.4 + ((i * 7) % 13) / 5}s`,
  "--delay": `-${(i * 11 % 37) / 6}s`,
  "--turn": `${(i % 2 === 0 ? 1 : -1) * (300 + (i % 5) * 90)}deg`,
  "--piece": colors[i % colors.length],
  "--size": `${5 + i % 5}px`,
}));

const MacmoteLaunchModal = ({ onVisibilityChange }) => {
  const dialogRef = useRef(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const show = () => {
      if (!dialog.open) dialog.showModal();
      onVisibilityChange(true);
    };
    show();
    // Reopen on a fresh visit, including a restored browser-history entry.
    const onPageShow = (event) => {
      if (event.persisted) show();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [onVisibilityChange]);

  const dismiss = () => dialogRef.current.close();

  return (
    <dialog
      ref={dialogRef}
      className="macmote-launch"
      aria-labelledby="macmote-launch-title"
      aria-describedby="macmote-launch-description"
      onClose={() => onVisibilityChange(false)}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
    >
      <div className="macmote-launch-inner">
        <header className="macmote-launch-header">
          <div className="flex min-w-0 items-center gap-3">
            <img src="/macmote-mark.png" alt="" className="size-11 shrink-0 rounded-xl border border-[var(--gray-200)] bg-white object-cover" />
            <div className="min-w-0">
              <p className="micro-label text-[0.6rem]">Newly launched app on App Store</p>
              <p className="mt-1 font-['Geist_Mono',ui-monospace,monospace] text-sm font-semibold tracking-tight">Macmote.</p>
            </div>
          </div>
          <button type="button" className="macmote-launch-close" onClick={dismiss} aria-label="Dismiss Macmote announcement">
            <FiX aria-hidden="true" />
          </button>
        </header>

        <div className="macmote-launch-celebration">
          <div className="macmote-confetti" aria-hidden="true">
            {confetti.map((piece, index) => (
              <span key={index} style={piece} />
            ))}
          </div>
          <div className="macmote-launch-rank">
            <span className="mono-pill">Launch milestone · Dec 22, 2026</span>
            <div className="macmote-launch-number" aria-label="Number 17">
              <span>#</span>17
            </div>
            <h2 id="macmote-launch-title" className="macmote-launch-title">Top Paid Apps in Utilities</h2>
            <p className="micro-label mt-2">App Store</p>
          </div>
        </div>

        <div className="macmote-launch-body">
          <p className="font-['Geist_Mono',ui-monospace,monospace] text-lg font-semibold tracking-tight">Your desktop. Within reach.</p>
          <p id="macmote-launch-description" className="mt-2 text-sm leading-6 text-[var(--gray-500)]">
            Macmote reached #17 just one day after launch. Version 1.1 adds Windows 11 (x64) support. Get the direct Windows Host installer while Microsoft Store certification is pending. Requires Macmote 1.1.0 on iPhone or iPad.
          </p>
          <div className="macmote-launch-actions">
            <a href={APP_STORE} target="_blank" rel="noreferrer" className="macmote-launch-link macmote-launch-primary" aria-label="Download Macmote on the App Store">
              <FaApple className="text-xl" aria-hidden="true" />
              <span className="text-left leading-tight">
                <span className="block text-[0.6rem] font-normal">Download on the</span>
                <span className="block font-semibold">App Store</span>
              </span>
            </a>
            <a href={WEBSITE} target="_blank" rel="noreferrer" className="macmote-launch-link" aria-label="Visit Macmote website">
              <FiGlobe aria-hidden="true" />
              Visit website
              <FiArrowUpRight aria-hidden="true" />
            </a>
            <a href={WINDOWS_HOST} target="_blank" rel="noreferrer" className="macmote-launch-link col-span-2" aria-label="Download Macmote Host for Windows 11 (EXE)">
              <FaWindows className="text-lg" aria-hidden="true" />
              Download Windows Host (EXE)
            </a>
          </div>
          <button type="button" className="macmote-launch-dismiss" onClick={dismiss}>Dismiss</button>
        </div>
      </div>
    </dialog>
  );
};

MacmoteLaunchModal.propTypes = {
  onVisibilityChange: PropTypes.func.isRequired,
};

export default MacmoteLaunchModal;
