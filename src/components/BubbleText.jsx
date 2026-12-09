import styles from "../bubble.module.css";

const BubbleText = () => {
  return (
    <h1 className="pixel-title cursor-default text-[clamp(2rem,13vw,3.75rem)] sm:text-7xl md:text-6xl">
      {"joshcolored".split("").map((child, idx) => (
        <span className={styles.hoverText} key={`${child}-${idx}`}>
          {child}
        </span>
      ))}
    </h1>
  );
};

export default BubbleText;
