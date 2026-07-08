import { useEffect,  useState } from "react";
import { motion } from "framer-motion";
import bgImage1 from "../assets/programming.png";
import bgImage2 from "../assets/apache.png";
import bgImage3 from "../assets/code.png";
import bgImage4 from "../assets/coding-language.png";
import bgImage5 from "../assets/github.png";
import bgImage6 from "../assets/html.png";
import bgImage7 from "../assets/ionic.png";
import bgImage8 from "../assets/linux.png";
import bgImage9 from "../assets/typescript.png";
import bgImage10 from "../assets/visualstudio.png";
import bgImage11 from "../assets/cakephp.png";
import bgImage12 from "../assets/java-script.png";
import bgImage13 from "../assets/webpack.png";
import bgImage14 from "../assets/yarn.png";
import bgImage15 from "../assets/ssh.png";
import bgImage16 from "../assets/physics.png";

const squareData = [
    {
        id: 1,
    
        src: bgImage1,
      },
    
      {
        id: 2,
    
        src: bgImage2,
      },
    
      {
        id: 3,
    
        src: bgImage3,
      },
    
      {
        id: 4,
    
        src: bgImage4,
      },
    
      {
        id: 5,
    
        src: bgImage5,
      },
    
      {
        id: 6,
    
        src: bgImage6,
      },
    
      {
        id: 7,
    
        src: bgImage7,
      },
    
      {
        id: 8,
    
        src: bgImage8,
      },
    
      {
        id: 9,
    
        src: bgImage9,
      },
    
      {
        id: 10,
    
        src: bgImage10,
      },
    
      {
        id: 11,
    
        src: bgImage11,
      },
    
      {
        id: 12,
    
        src: bgImage12,
      },
    
      {
        id: 13,
    
        src: bgImage13,
      },
    
      {
        id: 14,
    
        src: bgImage14,
      },
    
      {
        id: 15,
    
        src: bgImage15,
      },
    
      {
        id: 16,
    
        src: bgImage16,
      },
];

const ShuffleGrid = () => {
  const [shuffledSquares, setShuffledSquares] = useState(squareData);

  useEffect(() => {
    const interval = setInterval(() => {
      setShuffledSquares((prevSquares) => {
        const shuffled = [...prevSquares];
        const index1 = Math.floor(Math.random() * shuffled.length);
        let index2 = Math.floor(Math.random() * shuffled.length);
        while (index1 === index2) {
          index2 = Math.floor(Math.random() * shuffled.length);
        }
        [shuffled[index1], shuffled[index2]] = [
          shuffled[index2],
          shuffled[index1],
        ];
        return shuffled;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="minimal-card relative grid h-[300px] grid-cols-4 grid-rows-4 gap-px overflow-hidden p-2 md:h-[450px]">
      {shuffledSquares.map((square) => (
        <motion.div
          key={square.id}
          layout
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="grid h-full w-full place-items-center rounded-[10px] border border-[var(--gray-200)] bg-[var(--gray-50)] transition duration-500"
        >
          <img
            src={square.src}
            alt=""
            aria-hidden="true"
            className="tech-icon-image h-3/5 w-3/5 object-contain"
          />
        </motion.div>
      ))}
      <div className="halftone pointer-events-none absolute -bottom-16 left-1/2 h-48 w-64 -translate-x-1/2 opacity-50" />
    </div>
  );
};

export default ShuffleGrid;
