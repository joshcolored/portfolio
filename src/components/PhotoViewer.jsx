import { useEffect, useId, useRef } from "react";
import PropTypes from "prop-types";
import { FiMaximize2, FiX } from "react-icons/fi";
import "./photo-viewer.css";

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

export default function PhotoViewer({ className, src, width, height, title, alt, label, closeLabel = "Close photo" }) {
  const titleId = useId();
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
      dialog.style.setProperty("--photo-viewer-progress", progress);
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

  const openViewer = () => {
    const dialog = dialogRef.current;
    if (dialog.open) return;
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
    });
  };

  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" aria-label={label} onClick={openViewer}>
        <img ref={thumbnailRef} src={src} width={width} height={height} alt="" />
        <span className="photo-expand" aria-hidden="true"><FiMaximize2 /></span>
      </button>
      <dialog
        ref={dialogRef}
        className="photo-viewer"
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeViewer();
        }}
        onCancel={(event) => {
          event.preventDefault();
          closeViewer();
        }}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <figure className="photo-viewer-content" style={{ "--photo-aspect": width / height }}>
          <figcaption className="photo-viewer-caption">
            <h2 id={titleId} className="font-semibold">{title}</h2>
            <button type="button" className="photo-close" aria-label={closeLabel} onClick={closeViewer}>
              <FiX aria-hidden="true" />
            </button>
          </figcaption>
          <img ref={photoRef} className="photo-full-image" src={src} width={width} height={height} alt={alt} />
        </figure>
        <canvas ref={canvasRef} className="photo-genie" aria-hidden="true" />
      </dialog>
    </>
  );
}

PhotoViewer.propTypes = {
  className: PropTypes.string.isRequired,
  src: PropTypes.string.isRequired,
  width: PropTypes.number.isRequired,
  height: PropTypes.number.isRequired,
  title: PropTypes.string.isRequired,
  alt: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  closeLabel: PropTypes.string,
};
