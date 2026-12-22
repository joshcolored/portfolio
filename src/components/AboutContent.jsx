import { lazy, Suspense } from "react";
import PropTypes from "prop-types";
import { FaFacebookF, FaGithub } from "react-icons/fa";
import { FiCode, FiMail, FiMonitor, FiSmartphone } from "react-icons/fi";
import { SiGooglegemini, SiOpenai } from "react-icons/si";
import profileImage from "../assets/profile.png";
import CursorTour from "./CursorTour";
import PhotoViewer from "./PhotoViewer";

const PixelHop = lazy(() => import("./pixel-hop/PixelHop"));

const AboutContent = ({ deferAutoTour = false, avatar, playNotes }) => {
  return (
    <>
      <div className="about-copy entrance">
        <div className="about-heading">
          <PhotoViewer
            className="about-portrait"
            src={profileImage}
            width={1018}
            height={933}
            title="Joshua C. Grijaldo"
            alt="Joshua C. Grijaldo in a black suit and bow tie"
            label="Enlarge Joshua Grijaldo’s photo"
          />
          <div>
            <p className="micro-label">About</p>
            <h1 className="pixel-title">Joshua Grijaldo</h1>
          </div>
        </div>
        <p className="about-intro">
          <span>
            I&apos;m a <strong className="about-pill"><FiCode aria-hidden="true" />software developer</strong>.
          </span>{" "}
          <span>
            I build <span className="about-modern">modern </span>
            <strong className="about-pill"><FiMonitor aria-hidden="true" />web</strong>{" & "}
            <strong className="about-pill"><FiSmartphone aria-hidden="true" />mobile apps</strong>
          </span>{" "}
          <span>
            with a focus on{" "}
            <strong className="about-pill">
              <SiOpenai title="OpenAI" aria-hidden="true" />
              <SiGooglegemini title="Google Gemini" aria-hidden="true" />
              generative AI<span className="sr-only"> with OpenAI and Google Gemini</span>
            </strong>.
          </span>
        </p>

        <div className="about-actions">
          <a
            href="#projects"
            className="rounded-md bg-[var(--ink)] px-4 py-2 text-[var(--background)] transition hover:opacity-80"
          >
            View projects
          </a>
          <a
            href="/resume2.pdf"
            download
            className="rounded-md border border-[var(--gray-300)] px-4 py-2 transition hover:border-[var(--ink)]"
          >
            Resume
          </a>
          <CursorTour deferAutoStart={deferAutoTour} />
        </div>

        <div className="mt-[1.125rem] flex flex-wrap gap-x-5 gap-y-3 font-['Geist_Mono',ui-monospace,monospace] text-xs text-[var(--gray-500)] sm:mt-6">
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

      <Suspense fallback={<div className="aspect-square w-full max-w-[31rem] justify-self-center rounded-2xl bg-[var(--gray-50)]" />}>
        <PixelHop avatar={avatar} playNotes={playNotes} />
      </Suspense>
    </>
  );
};

AboutContent.propTypes = {
  deferAutoTour: PropTypes.bool,
  avatar: PropTypes.string.isRequired,
  playNotes: PropTypes.func.isRequired,
};

export default AboutContent;
