import PropTypes from "prop-types";

const Chip = ({ children, href, selected, text }) => {
  return (
    <a className="dock-item" href={href} aria-current={selected ? "location" : undefined}>
      {children}
      <span>{text}</span>
    </a>
  );
};

Chip.propTypes = {
  children: PropTypes.node.isRequired,
  href: PropTypes.string.isRequired,
  selected: PropTypes.bool.isRequired,
  text: PropTypes.string.isRequired,
};

export default Chip;
