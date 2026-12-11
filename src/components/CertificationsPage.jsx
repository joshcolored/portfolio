import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FiArrowLeft, FiMaximize2, FiX } from "react-icons/fi";
import risingStarPhoto from "../assets/rising-star-award.jpg";
import sapPhoto from "../assets/sap-business-one-certificate.png";
import "./certifications.css";

const certificates = [
  {
    title: "Rising Star Award",
    issuer: "Panasiatic Solutions",
    date: "2026-12-05",
    dateLabel: "Dec 5, 2026",
    description: "Recognized for outstanding growth, progress, and commitment to excellence at Panasiatic Solutions.",
    photo: risingStarPhoto,
    width: 2701,
    height: 2095,
  },
  {
    title: "SAP Business One",
    issuer: "FIT Academy · STI College",
    date: "2022-06-06",
    dateLabel: "Jun 6, 2022",
    description: "Completed advanced SAP Business One training focused on implementation and support.",
    photo: sapPhoto,
    width: 2200,
    height: 1700,
  },
];

const interpolate = (from, to, progress) => from + (to - from) * progress;

function drawGenieFrame(context, image, thumbnail, expanded, progress, pixelRatio) {
  const strips = 56;
  const imageStripHeight = image.naturalHeight / strips;
  const thumbnailCenterX = thumbnail.left + thumbnail.width / 2;
  const expandedCenterX = expanded.left + expanded.width / 2;
  const thumbIsBelow = thumbnail.top + thumbnail.height / 2 > expanded.top + expanded.height / 2;
  const pinch = Math.sin(Math.PI * progress) * 0.28;
  const top = interpolate(thumbnail.top, expanded.top, progress);
  const stripHeight = interpolate(thumbnail.height, expanded.height, progress) / strips;

  for (let index = 0; index < strips; index += 1) {
    const row = (index + 0.5) / strips;
    const proximityToThumbnail = thumbIsBelow ? row : 1 - row;
    // The edge nearest the thumbnail follows the far edge, pinching the image during travel.
    const spread = progress - pinch * proximityToThumbnail ** 2;
    const width = interpolate(thumbnail.width, expanded.width, spread);
    const left = interpolate(thumbnailCenterX, expandedCenterX, spread) - width / 2;
    const y = Math.round((top + stripHeight * index) * pixelRatio) / pixelRatio;
    const bottom = Math.round((top + stripHeight * (index + 1)) * pixelRatio) / pixelRatio;

    context.drawImage(
      image, 0, imageStripHeight * index, image.naturalWidth, imageStripHeight,
      left, y, width, bottom - y
    );
  }
}

export default function CertificationsPage() {
  const [certificate, setCertificate] = useState(null);
  const dialogRef = useRef(null);
  const photoRef = useRef(null);
  const canvasRef = useRef(null);
  const thumbnailRef = useRef(null);
  const animationFrame = useRef(0);
  const animationProgress = useRef(0);

  useEffect(() => () => cancelAnimationFrame(animationFrame.current), []);

  const animateViewer = (destination, onComplete) => {
    const dialog = dialogRef.current;
    const canvas = canvasRef.current;
    const thumbnail = thumbnailRef.current;
    const initialProgress = animationProgress.current;
    cancelAnimationFrame(animationFrame.current);

    const setProgress = (progress) => {
      animationProgress.current = progress;
      dialog.style.setProperty("--certificate-viewer-progress", progress);
    };

    const finish = () => {
      setProgress(destination);
      delete dialog.dataset.animating;
      canvas.width = 0;
      onComplete?.();
    };

    if (initialProgress === destination || !thumbnail.naturalWidth ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }

    const context = canvas.getContext("2d");
    if (!context) {
      finish();
      return;
    }

    const from = thumbnail.getBoundingClientRect();
    const to = photoRef.current.getBoundingClientRect();
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    dialog.dataset.animating = "";

    const duration = Math.max(140, 520 * Math.abs(destination - initialProgress));
    const startedAt = performance.now();

    const render = (now) => {
      const elapsed = Math.max(0, Math.min(1, (now - startedAt) / duration));
      if (elapsed === 1 || width !== canvas.clientWidth || height !== canvas.clientHeight) {
        finish();
        return;
      }

      const eased = elapsed * elapsed * (3 - 2 * elapsed);
      const progress = interpolate(initialProgress, destination, eased);
      setProgress(progress);
      context.clearRect(0, 0, width, height);
      drawGenieFrame(context, thumbnail, from, to, progress, pixelRatio);
      animationFrame.current = requestAnimationFrame(render);
    };

    render(startedAt);
  };

  const openViewer = (entry, event) => {
    const dialog = dialogRef.current;
    if (dialog.open) return;

    thumbnailRef.current = event.currentTarget.querySelector("img");
    flushSync(() => setCertificate(entry));
    dialog.showModal();
    animateViewer(1);
  };

  const closeViewer = () => {
    const dialog = dialogRef.current;
    if (!dialog.open || dialog.dataset.closing !== undefined) return;

    dialog.dataset.closing = "";
    animateViewer(0, () => {
      dialog.close();
      delete dialog.dataset.closing;
      thumbnailRef.current.closest("button")?.focus({ preventScroll: true });
      setCertificate(null);
    });
  };

  return (
    <div className="certifications-page section-shell">
      <a className="section-link" href="/#home">
        <FiArrowLeft aria-hidden="true" /> Back to portfolio
      </a>
      <h1 className="pixel-title mt-6 text-4xl sm:text-5xl">Certifications</h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--gray-600)]">
        Certificates from my technical training and professional work.
      </p>

      <ul className="mt-9 grid gap-5 sm:grid-cols-2">
        {certificates.map((entry) => (
          <li className="certificate-card" key={entry.title}>
            <button
              type="button"
              className="certificate-thumbnail"
              aria-haspopup="dialog"
              aria-label={`View ${entry.title} certificate`}
              onClick={(event) => openViewer(entry, event)}
            >
              <img src={entry.photo} width={entry.width} height={entry.height} alt="" />
              <span className="certificate-expand" aria-hidden="true">
                <FiMaximize2 />
              </span>
            </button>
            <div className="certificate-details">
              <h2 className="text-xl font-semibold">{entry.title}</h2>
              <p className="certificate-meta">
                <span>{entry.issuer}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={entry.date}>{entry.dateLabel}</time>
              </p>
              <p className="mt-3 leading-6 text-[var(--gray-600)]">{entry.description}</p>
            </div>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className="certificate-viewer"
        aria-labelledby="certificate-viewer-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeViewer();
        }}
        onCancel={(event) => {
          event.preventDefault();
          closeViewer();
        }}
        onKeyDown={(event) => event.stopPropagation()}
      >
        {certificate && (
          <figure className="certificate-viewer-content" style={{ "--certificate-aspect": certificate.width / certificate.height }}>
            <figcaption className="certificate-viewer-caption">
              <h2 id="certificate-viewer-title" className="font-semibold">{certificate.title}</h2>
              <button type="button" className="certificate-close" aria-label="Close certificate" onClick={closeViewer}>
                <FiX aria-hidden="true" />
              </button>
            </figcaption>
            <img
              ref={photoRef}
              className="certificate-full-image"
              src={certificate.photo}
              width={certificate.width}
              height={certificate.height}
              alt={`${certificate.title} certificate presented to Joshua Grijaldo`}
            />
          </figure>
        )}
        <canvas ref={canvasRef} className="certificate-genie" aria-hidden="true" />
      </dialog>
    </div>
  );
}
