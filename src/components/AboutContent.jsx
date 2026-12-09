import { FaFacebookF, FaGithub } from "react-icons/fa";
import { FiCode, FiMail, FiMonitor, FiSmartphone } from "react-icons/fi";
import { SiGooglegemini, SiOpenai } from "react-icons/si";
import profileImage from "../assets/profile.png";
import CursorTour from "./CursorTour";

const AboutContent = () => {
  return (
    <>
      <div className="entrance">
        <p className="micro-label mb-5">About</p>
        <h1 className="pixel-title text-balance text-[clamp(2.5rem,5.5vw,3.75rem)]">
          Joshua Grijaldo
        </h1>
        <p className="mt-6 max-w-xl text-pretty text-lg/loose text-[var(--gray-600)] md:text-xl/loose">
          I&apos;m a <strong className="about-pill"><FiCode aria-hidden="true" />software developer</strong>.
          I build modern{" "}
          <strong className="about-pill"><FiMonitor aria-hidden="true" />web</strong>{" & "}
          <strong className="about-pill"><FiSmartphone aria-hidden="true" />mobile apps</strong>,
          and these days I&apos;m focused on{" "}
          <strong className="about-pill">
            <SiOpenai title="OpenAI" aria-hidden="true" />
            <SiGooglegemini title="Google Gemini" aria-hidden="true" />
            generative AI<span className="sr-only"> with OpenAI and Google Gemini</span>
          </strong>.
        </p>

        <div className="mt-8 flex flex-wrap gap-3 font-['Geist_Mono',ui-monospace,monospace] text-xs uppercase tracking-[0.1em]">
          <a
            href="#projects"
            className="rounded-md bg-[var(--ink)] px-4 py-2 text-[var(--background)] transition hover:opacity-80"
          >
            View projects
          </a>
          <a
            href="/resume.pdf"
            download="resume-grijaldo-joshua.pdf"
            className="rounded-md border border-[var(--gray-300)] px-4 py-2 transition hover:border-[var(--ink)]"
          >
            Resume
          </a>
          <CursorTour />
        </div>

        <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 font-['Geist_Mono',ui-monospace,monospace] text-xs text-[var(--gray-500)]">
          <a className="inline-flex items-center gap-2 underline" href="https://github.com/joshcolored" data-tour-link="github">
            <FaGithub aria-hidden="true" />
            GitHub
          </a>
          <a className="inline-flex items-center gap-2 underline" href="https://www.facebook.com/hekiahhhh" data-tour-link="facebook">
            <FaFacebookF aria-hidden="true" />
            Facebook
          </a>
          <a className="inline-flex items-center gap-2 underline" href="mailto:grijaldo.joshua29@gmail.com" data-tour-link="email">
            <FiMail aria-hidden="true" />
            Email
          </a>
        </div>
      </div>

      <div className="profile-frame entrance rounded-2xl" style={{ animationDelay: "120ms" }}>
        <img
          src={profileImage}
          alt="Joshua C. Grijaldo"
          className="h-full w-full object-cover grayscale"
        />
        <div className="profile-halftone" />
      </div>
    </>
  );
};

export default AboutContent;
