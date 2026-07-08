import { useState } from "react";
import PropTypes from "prop-types";
import { AnimatePresence, motion } from "framer-motion";
import { FaBoxOpen, FaQrcode } from "react-icons/fa";
import { FiDollarSign } from "react-icons/fi";
import { GiGearHammer } from "react-icons/gi";
import { MdLocalShipping } from "react-icons/md";
import bg1 from "../assets/valfcibg.png";
import myqrbg from "../assets/myqrbg.png";
import kabayanbg from "../assets/kabayanbg.png";
import combg from "../assets/comcont.png";
import kcmli from "../assets/kcmli.png";
import { useWindowSize } from "./useWindowSize";

const VerticalAccordion = () => {
  const [open, setOpen] = useState(items[0].id);

  return (
    <div className="section-shell">
      <Header />
      <div className="minimal-card flex h-fit w-full flex-col overflow-hidden p-2 lg:h-[470px] lg:flex-row">
        {items.map((item) => (
          <Panel
            key={item.id}
            open={open}
            setOpen={setOpen}
            id={item.id}
            Icon={item.Icon}
            title={item.title}
            imgSrc={item.imgSrc}
            description={item.description}
            meta={item.meta}
          />
        ))}
      </div>
    </div>
  );
};

const Header = () => {
  return (
    <div className="mb-10">
      <div className="mb-4 flex justify-end">
        <a
          href="https://www.github.com/joshcolored"
          className="micro-label underline"
        >
          View more on Github -&gt;
        </a>
      </div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="micro-label">04 - projects</p>
          <h2 className="pixel-title mt-3 text-5xl">projects</h2>
        </div>
        <span className="hidden h-px flex-1 bg-[var(--gray-200)] md:block" />
      </div>
    </div>
  );
};

const Panel = ({ open, setOpen, id, Icon, title, imgSrc, description, meta }) => {
  const { width } = useWindowSize();
  const isOpen = open === id;

  return (
    <>
      <button
        className="group relative flex items-center justify-between gap-4 border-b border-[var(--gray-200)] bg-[var(--background)] p-4 text-left transition hover:bg-[var(--gray-50)] lg:flex-col lg:border-b-0 lg:border-r"
        onClick={() => setOpen(id)}
        aria-expanded={isOpen}
      >
        <span
          style={{ writingMode: "vertical-lr" }}
          className="micro-label hidden rotate-180 lg:block"
        >
          {title}
        </span>
        <span className="micro-label block lg:hidden">{title}</span>
        <span className="grid h-9 w-9 place-items-center rounded-md border border-[var(--gray-200)] bg-[var(--gray-50)] text-[var(--gray-500)] transition group-hover:border-[var(--ink)] group-hover:text-[var(--ink)]">
          <Icon />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.article
            key={`panel-${id}`}
            variants={width && width > 1024 ? panelVariants : panelVariantsSm}
            initial="closed"
            animate="open"
            exit="closed"
            className="relative h-full overflow-hidden bg-[var(--gray-50)]"
          >
            <div
              className="absolute inset-0 grayscale transition duration-500 hover:grayscale-0"
              style={{
                backgroundImage: `url(${imgSrc})`,
                backgroundPosition: "center",
                backgroundSize: "cover",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
            <motion.div
              variants={descriptionVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className="absolute inset-x-0 bottom-0 p-5 text-white"
            >
              <p className="mb-2 font-['Geist_Mono',ui-monospace,monospace] text-[10px] uppercase tracking-[0.12em] text-white/70">
                {meta}
              </p>
              <h3 className="mb-3 text-2xl font-semibold tracking-[-0.02em]">
                {title}
              </h3>
              <p className="max-w-2xl leading-7 text-white/85">{description}</p>
            </motion.div>
          </motion.article>
        )}
      </AnimatePresence>
    </>
  );
};

Panel.propTypes = {
  open: PropTypes.number.isRequired,
  setOpen: PropTypes.func.isRequired,
  id: PropTypes.number.isRequired,
  Icon: PropTypes.elementType.isRequired,
  title: PropTypes.string.isRequired,
  imgSrc: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  meta: PropTypes.string.isRequired,
};

export default VerticalAccordion;

const panelVariants = {
  open: { width: "100%", height: "100%" },
  closed: { width: "0%", height: "100%" },
};

const panelVariantsSm = {
  open: { width: "100%", height: "260px" },
  closed: { width: "100%", height: "0px" },
};

const descriptionVariants = {
  open: {
    opacity: 1,
    y: "0%",
    transition: { delay: 0.12, duration: 0.35 },
  },
  closed: { opacity: 0, y: "18%" },
};

const items = [
  {
    id: 1,
    title: "VALFCI",
    meta: "financial consultancy",
    Icon: FiDollarSign,
    imgSrc: bg1,
    description:
      "A financial services website presenting planning, investment management, tax optimization, and estate support in a polished client-facing flow.",
  },
  {
    id: 2,
    title: "MyQR",
    meta: "identity system",
    Icon: FaQrcode,
    imgSrc: myqrbg,
    description:
      "A QR ID system built to store, verify, and share identification details with a lighter operational footprint.",
  },
  {
    id: 3,
    title: "Kabayan Cargo",
    meta: "logistics",
    Icon: MdLocalShipping,
    imgSrc: kabayanbg,
    description:
      "A logistics site designed around a clear international moving story and service information for customers.",
  },
  {
    id: 4,
    title: "KCM Luxe",
    meta: "interiors",
    Icon: FaBoxOpen,
    imgSrc: kcmli,
    description:
      "A service experience for furniture, installation, warehousing, transportation, and furnishing work.",
  },
  {
    id: 5,
    title: "Coming Soon",
    meta: "in progress",
    Icon: GiGearHammer,
    imgSrc: combg,
    description:
      "A reserved slot for the next build, kept intentionally quiet until the work is ready to show.",
  },
];
