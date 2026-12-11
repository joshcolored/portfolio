import { useCallback, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { FiChevronUp } from "react-icons/fi";

export default function DockDisclosure({
  active,
  activeMenu,
  children,
  className,
  icon: Icon,
  id,
  label,
  setActiveMenu,
  showChevron = false,
}) {
  const mode = activeMenu?.id === id ? activeMenu.mode : null;
  const open = mode !== null;
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const hoverClose = useRef(null);

  const dismiss = useCallback((restoreFocus = false) => {
    setActiveMenu((current) => current?.id === id ? null : current);
    if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
  }, [id, setActiveMenu]);

  useEffect(() => {
    if (!open) return;

    const closeOnOutside = (event) => {
      if (!wrapperRef.current?.contains(event.target)) dismiss();
    };

    const closeOnEscape = (event) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;

      event.preventDefault();
      dismiss(true);
    };

    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("focusin", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      window.clearTimeout(hoverClose.current);
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("focusin", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [dismiss, open]);

  const handlePointerEnter = (event) => {
    if (event.pointerType !== "mouse") return;

    window.clearTimeout(hoverClose.current);
    setActiveMenu((current) => current?.mode === "pinned" ? current : { id, mode: "hover" });
  };

  const handlePointerLeave = (event) => {
    if (event.pointerType !== "mouse" || mode !== "hover") return;

    hoverClose.current = window.setTimeout(() => {
      const focused = document.activeElement;
      if (focused !== triggerRef.current && wrapperRef.current?.contains(focused)) return;

      setActiveMenu((current) => current?.id === id && current.mode === "hover" ? null : current);
    }, 180);
  };

  return (
    <div
      className={className}
      ref={wrapperRef}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <button
        ref={triggerRef}
        type="button"
        className="dock-item dock-trigger"
        aria-controls={id}
        aria-expanded={open}
        data-active={active ? "" : undefined}
        onClick={() => setActiveMenu((current) => (
          current?.id === id && current.mode === "pinned" ? null : { id, mode: "pinned" }
        ))}
      >
        <Icon aria-hidden="true" />
        <span className="dock-trigger-label">
          {label}
          {showChevron && <FiChevronUp className="dock-chevron" aria-hidden="true" />}
        </span>
      </button>
      <div className="dock-panel" id={id} hidden={!open}>
        {children(dismiss)}
      </div>
    </div>
  );
}

DockDisclosure.propTypes = {
  active: PropTypes.bool,
  activeMenu: PropTypes.shape({
    id: PropTypes.string.isRequired,
    mode: PropTypes.oneOf(["hover", "pinned"]).isRequired,
  }),
  children: PropTypes.func.isRequired,
  className: PropTypes.string.isRequired,
  icon: PropTypes.elementType.isRequired,
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  setActiveMenu: PropTypes.func.isRequired,
  showChevron: PropTypes.bool,
};
