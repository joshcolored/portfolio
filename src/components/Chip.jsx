import PropTypes from "prop-types";

const Chip = ({ children, current, href, shortText, text }) => {
  return (
    <a className="dock-item" href={href} aria-current={current} aria-label={shortText ? text : undefined}>
      {children}
      <span className={shortText ? "dock-label-full" : undefined}>{text}</span>
      {shortText && <span className="dock-label-short" aria-hidden="true">{shortText}</span>}
    </a>
  );
};

Chip.propTypes = {
  children: PropTypes.node.isRequired,
  current: PropTypes.oneOf(["page", "location"]),
  href: PropTypes.string.isRequired,
  shortText: PropTypes.string,
  text: PropTypes.string.isRequired,
};

export default Chip;
