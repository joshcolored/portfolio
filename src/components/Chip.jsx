import PropTypes from "prop-types";

const Chip = ({ text, selected, onClick, showArrow = true }) => {
  return (
    <div className="flex items-center gap-2">
      {showArrow && (
        <span
          className={`micro-label w-3 shrink-0 text-center transition ${
            selected ? "text-[var(--ink)]" : "text-transparent"
          }`}
          aria-hidden="true"
        >
          &gt;
        </span>
      )}
      <button
        onClick={onClick}
        className={`micro-label w-full rounded-md px-3 py-2 text-left transition ${
          selected
            ? "bg-[var(--ink)] text-[var(--background)]"
            : "text-[var(--gray-500)] hover:bg-[var(--gray-50)] hover:text-[var(--ink)]"
        }`}
      >
        {text}
      </button>
    </div>
  );
};

Chip.propTypes = {
  text: PropTypes.string.isRequired,
  selected: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
  showArrow: PropTypes.bool,
};

export default Chip;
