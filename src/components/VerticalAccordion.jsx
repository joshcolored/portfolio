import PropTypes from "prop-types";
import { FaApple, FaGooglePlay, FaWindows } from "react-icons/fa";
import { FiArrowUpRight, FiGlobe } from "react-icons/fi";

const VerticalAccordion = () => {
  return (
    <section className="section-shell">
      <header className="mb-10">
        <div className="mb-4 flex justify-end">
          <a
            href="https://www.github.com/joshcolored"
            className="micro-label underline"
            target="_blank"
            rel="noreferrer"
          >
            View more on Github -&gt;
          </a>
        </div>

        <p className="micro-label mb-5">04 - projects</p>
        <h2 className="pixel-title text-4xl sm:text-5xl">projects</h2>
        <p className="mt-7 max-w-xl text-sm leading-6 text-[var(--gray-500)]">
          Products and platforms I have designed and shipped - spanning
          developer education, generative AI, and consumer apps.
        </p>
      </header>

      <div className="space-y-4">
        {featuredProjects.map((project) => (
          <FeaturedProjectCard key={project.title} project={project} />
        ))}
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border border-[var(--gray-200)] bg-[var(--background)]">
        {projectRows.map((project) => (
          <ProjectRow key={project.title} project={project} />
        ))}
      </div>
    </section>
  );
};

const FeaturedProjectCard = ({ project }) => {
  return (
    <article className="minimal-card overflow-hidden p-5 sm:p-6">
      <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-start">
        <div
          className={`grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-[var(--gray-200)] font-['Geist_Mono',ui-monospace,monospace] text-xl font-bold ${project.logoClass}`}
        >
          {isImageLogo(project.logo) ? (
            <img
              src={project.logo}
              alt={`${project.title} logo`}
              className="h-full w-full object-cover"
            />
          ) : (
            project.logo
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="grid grid-cols-[18px_1fr_18px] items-center gap-2 rounded-full bg-[var(--ink)] px-3 py-1 font-['Geist_Mono',ui-monospace,monospace] text-[0.58rem] uppercase tracking-[0.12em] text-[var(--background)]">
              <LaurelIcon />
              <span className="text-center pt-1">{project.eyebrow}</span>
              <LaurelIcon className="-scale-x-100" />
            </span>
            {project.storeSummary && (
              <span className="mono-pill">{project.storeSummary}</span>
            )}
          </div>

          <h3 className="font-['Geist_Mono',ui-monospace,monospace] text-xl tracking-[-0.04em] text-[var(--ink)]">
            {project.title}
          </h3>
          <p className="mt-2 max-w-lg text-sm leading-6 text-[var(--gray-500)]">
            {project.description}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {project.stores.map((store) => (
              <StoreBadge key={store.type} store={store} />
            ))}
          </div>
        </div>
      </div>

      {project.featuredIn.length > 0 && (
        <div className="relative z-10 mt-7 flex flex-wrap items-center gap-2 border-t border-[var(--gray-200)] pt-4">
          <span className="micro-label text-[0.55rem]">tech stack used</span>
          {project.featuredIn.map((item) => (
            <span key={item} className="mono-pill">
              {item}
            </span>
          ))}
        </div>
      )}
    </article>
  );
};

const StoreBadge = ({ store }) => {
  if (store.type === "product-hunt") {
    return (
      <a
        href={store.href}
        className="inline-flex h-11 max-w-full items-center rounded-[8px] transition hover:-translate-y-0.5 hover:opacity-85"
        target="_blank"
        rel="noreferrer"
        aria-label={store.ariaLabel ?? "View on Product Hunt"}
      >
        <img
          src="/product-hunt-macmote.svg"
          alt="Find us on Product Hunt"
          width="205"
          height="54"
          className="h-11 w-auto max-w-full object-contain"
        />
      </a>
    );
  }

  if (store.type === "website") {
    return (
      <a
        href={store.href}
        className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[var(--ink)] bg-[var(--ink)] px-3 py-2 text-[var(--background)] transition hover:-translate-y-0.5 hover:opacity-85"
        target="_blank"
        rel="noreferrer"
        aria-label="Visit Krzene website"
      >
        <FiGlobe className="text-lg" aria-hidden="true" />
        <span className="font-['Geist_Mono',ui-monospace,monospace] text-xs font-semibold">
          Visit website
        </span>
      </a>
    );
  }

  if (store.type === "testflight" || store.type === "macos-host" || store.type === "windows-host") {
    const isMacHost = store.type === "macos-host";
    const isWindowsHost = store.type === "windows-host";
    const Icon = isWindowsHost ? FaWindows : FaApple;
    return (
      <a
        href={store.href}
        className="inline-flex min-w-[116px] items-center gap-2 rounded-md border border-[var(--ink)] bg-[var(--ink)] px-3 py-2 text-[var(--background)] transition hover:-translate-y-0.5 hover:opacity-85"
        target="_blank"
        rel="noreferrer"
        aria-label={store.ariaLabel ?? "Join the beta on TestFlight"}
      >
        <Icon className="text-lg" aria-hidden="true" />
        <span className="leading-none">
          <span className="block font-['Geist_Mono',ui-monospace,monospace] text-[0.48rem] uppercase tracking-[0.08em] opacity-75">
            {isWindowsHost ? "Download for Windows" : isMacHost ? "Download for Mac" : "Join the beta"}
          </span>
          <span className="block text-xs font-semibold">
            {isWindowsHost ? "Windows Host (EXE)" : isMacHost ? "macOS Host" : "TestFlight"}
          </span>
        </span>
      </a>
    );
  }

  const isApple = store.type === "app-store";
  const Icon = isApple ? FaApple : FaGooglePlay;
  const content = (
    <>
      <Icon className="text-lg" aria-hidden="true" />
      <span className="leading-none">
        <span className="block font-['Geist_Mono',ui-monospace,monospace] text-[0.48rem] uppercase tracking-[0.08em] opacity-75">
          {isApple ? "Download on the" : "Get it on"}
        </span>
        <span className="block text-xs font-semibold">
          {isApple ? "App Store" : "Google Play"}
        </span>
      </span>
    </>
  );

  const className =
    "inline-flex min-w-[116px] items-center gap-2 rounded-md border border-[var(--ink)] bg-[var(--ink)] px-3 py-2 text-[var(--background)] transition hover:-translate-y-0.5 hover:opacity-85";

  if (store.href) {
    return (
      <a
        href={store.href}
        className={className}
        target="_blank"
        rel="noreferrer"
        aria-label={store.ariaLabel ?? `Open ${isApple ? "App Store" : "Google Play"} listing`}
      >
        {content}
      </a>
    );
  }

  return (
    <span className={className} aria-disabled="true">
      {content}
    </span>
  );
};

const ProjectRow = ({ project }) => {
  return (
    <a
      href={project.link}
      target="_blank"
      rel="noreferrer"
      className="group grid grid-cols-1 gap-4 border-t border-[var(--gray-200)] p-5 first:border-t-0 sm:grid-cols-[11rem_1fr_auto] sm:items-center sm:p-6"
    >
      <h3 className="font-['Geist_Mono',ui-monospace,monospace] text-sm tracking-[-0.04em] text-[var(--ink)]">
        {project.title}
      </h3>
      <div>
        <p className="micro-label mb-2 text-[0.55rem]">{project.category}</p>
        <p className="max-w-md text-sm leading-6 text-[var(--gray-500)]">
          {project.description}
        </p>
      </div>
      <span className="grid h-7 w-7 place-items-center rounded-full border border-transparent text-[var(--gray-400)] transition group-hover:border-[var(--gray-200)] group-hover:text-[var(--ink)]">
        <FiArrowUpRight aria-hidden="true" />
      </span>
    </a>
  );
};

const LaurelIcon = ({ className = "" }) => {
  return (
    <svg
      viewBox="0 0 13 22"
      fill="currentColor"
      aria-hidden="true"
      className={`h-[18px] w-auto shrink-0 ${className}`}
    >
      <path
        d="M0 -4C2.1 -2.6 2.1 2.6 0 4C-2.1 2.6 -2.1 -2.6 0 -4Z"
        transform="translate(8 5) rotate(46)"
      />
      <path
        d="M0 -4.3C2.3 -2.8 2.3 2.8 0 4.3C-2.3 2.8 -2.3 -2.8 0 -4.3Z"
        transform="translate(4.6 11) rotate(14)"
      />
      <path
        d="M0 -4C2.1 -2.6 2.1 2.6 0 4C-2.1 2.6 -2.1 -2.6 0 -4Z"
        transform="translate(8 17) rotate(-30)"
      />
    </svg>
  );
};

FeaturedProjectCard.propTypes = {
  project: PropTypes.shape({
    title: PropTypes.string.isRequired,
    eyebrow: PropTypes.string.isRequired,
    storeSummary: PropTypes.string,
    description: PropTypes.string.isRequired,
    logo: PropTypes.string.isRequired,
    logoClass: PropTypes.string.isRequired,
    stores: PropTypes.arrayOf(
      PropTypes.shape({
        type: PropTypes.string.isRequired,
        href: PropTypes.string,
        ariaLabel: PropTypes.string,
      }),
    ).isRequired,
    featuredIn: PropTypes.arrayOf(PropTypes.string).isRequired,
  }).isRequired,
};

StoreBadge.propTypes = {
  store: PropTypes.shape({
    type: PropTypes.string.isRequired,
    href: PropTypes.string,
    ariaLabel: PropTypes.string,
  }).isRequired,
};

ProjectRow.propTypes = {
  project: PropTypes.shape({
    title: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    link: PropTypes.string.isRequired,
  }).isRequired,
};

LaurelIcon.propTypes = {
  className: PropTypes.string,
};

export default VerticalAccordion;

const isImageLogo = (logo) => {
  return /\.(avif|gif|jpe?g|png|svg|webp)$/i.test(logo);
};

const featuredProjects = [
  {
    title: "Macmote",
    eyebrow: "Remote desktop",
    description:
      "Control your desktop from an iPhone or iPad over local Wi-Fi or Tailscale. Version 1.1 adds Windows 11 (x64) support alongside macOS. The direct Windows Host installer requires Macmote 1.1.0 on iPhone or iPad; Microsoft Store certification is pending.",
    logo: "/macmote-mark.png",
    logoClass: "bg-white",
    stores: [
      {
        type: "app-store",
        href: "https://apps.apple.com/ph/app/macmote/id6847933222",
        ariaLabel: "Download Macmote on the App Store",
      },
      {
        type: "macos-host",
        href: "https://download.krzene.site/Macmote.dmg",
        ariaLabel: "Download Macmote Host for macOS",
      },
      {
        type: "windows-host",
        href: "https://download.krzene.site/Macmote-Setup.exe",
        ariaLabel: "Download Macmote Host for Windows 11 (EXE)",
      },
      {
        type: "product-hunt",
        href: "https://www.producthunt.com/products/macmote?launch=macmote",
        ariaLabel: "View Macmote on Product Hunt",
      },
    ],
    featuredIn: ["Swift", "SwiftUI", "ScreenCaptureKit", "VideoToolbox", "Network.framework", "Tailscale"],
  },
  {
    title: "Krzene : Cinematic Streaming",
    eyebrow: "Streaming platform",
    description:
      "Krzene is a cinematic streaming interface built with Next.js. It combines a TMDB-powered catalog, CineSrc playback, Google authentication, multiple viewer profiles, and separate cloud-synced libraries for every profile.",
    logo: "/krzene-logo.png",
    logoClass: "bg-[#ed1428] text-white",
    stores: [
      {
        type: "website",
        href: "https://krzene.site",
      },
      {
        type: "testflight",
        href: "https://testflight.apple.com/join/ZWXbXR8M",
      },
    ],
    featuredIn: ["Next.js", "React", "TMDB", "CineSrc", "Supabase"],
  },
  {
    title: "PaSakay : Mobility & Delivery",
    eyebrow: "Travel app",
    storeSummary: "🏆",
    description:
      "PaSakay is a modern mobility and delivery platform that helps users book rides, send packages, and connect with trusted drivers in just a few taps.",
    logo: "/logo.png",
    logoClass: "bg-emerald-200 text-emerald-950",
    stores: [
      {
        type: "app-store",
        href: "https://apps.apple.com/ph/app/pasakay-mobility-delivery/id6769614000",
      },
      {
        type: "google-play",
        href: "https://play.google.com/store/apps/details?id=com.pasakay.app&hl=en",
      },
    ],
    featuredIn: ["Flutter", "Dart", "Firebase", "Firestore", "NextJS"],
  },
  {
    title: "Vector - GPS Speedometer Tracker",
    eyebrow: "Fitness & Travel app",
    description:
      "A speed tracking app using speedometer integrated with GPS on iPhone and Apple Watch",
    logo: "/AppIconConcept.svg",
    logoClass: "bg-[var(--ink)] text-[var(--background)]",
    stores: [
      {
        type: "app-store",
        href: "#",
      },
    ],
    featuredIn: ["Swift"],
  }
];

const projectRows = [
  {
    title: "PaSakay Landing Page",
    category: "Landing Page",
    description:
      "A landing page for PaSakay, a modern mobility and delivery platform that helps users book rides, send packages, and connect with trusted drivers in just a few taps.",
    link: "https://www.pasakay.cc.cd",
  },
  {
    title: "Memory Shots",
    category: "Web App",
    description: "A QR event photo sharing app for weddings, christenings, birthdays, corporate events, anniversaries, and private celebrations.",
    link: "https://memoryshots.vercel.app",
  },
  {
    title: "Nomads Coffee Shop",
    category: "Landing Page",
    description: "NOMADS is a modern, cinematic coffee shop landing page concept for Hinigaran, Negros Occidental.",
    link: "https://nomads-hinigaran.vercel.app/",
  },
  {
    title: "Calea Pastries & Coffee",
    category: "Landing Page",
    description: "Calea is a Pastries & Coffee shop built with a modern design and love.",
    link: "https://calea-bacolod.vercel.app/",
  },
  {
    title: "Lee Coste Realty",
    category: "Landing Page",
    description: "Rooted in the heritage of Bacolod City, LeeCoste Corp represents the evolution of architectural excellence and uncompromising integrity in every square meter we develop.",
    link: "https://leecoste-web.vercel.app/",
  },
  {
    title: "All-Send",
    category: "Web App",
    description: "All-Send is a platform that use for sharing your file across any devices.",
    link: "https://all-send.vercel.app/",
  },

];
