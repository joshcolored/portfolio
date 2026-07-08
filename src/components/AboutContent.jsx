import profileImage from "../assets/profile.png";

const AboutContent = () => {
  return (
    <div className="section-shell">
      <div className="grid items-center gap-10 md:grid-cols-[0.95fr_1.2fr]">
        <div className="profile-frame entrance">
          <img
            src={profileImage}
            alt="Joshua C. Grijaldo"
            className="h-full w-full object-cover grayscale"
          />
          <div className="profile-halftone" />
        </div>

        <div className="entrance" style={{ animationDelay: "120ms" }}>
          <h2 className="pixel-title text-5xl md:text-6xl">Joshua Grijaldo</h2>
          <div className="mt-7 space-y-5 text-base leading-7 text-[var(--gray-600)] md:text-lg">
            <p>
              I am a Software Engineer specializing in full-stack web
              development, cloud infrastructure, and DevOps practices. I build
              and deploy scalable web applications from scratch, focused on
              performance, reliability, and real-world usability.
            </p>
            <p>
              My experience covers the full development lifecycle, from
              designing user interfaces and backend systems to deploying and
              maintaining applications in cloud environments.
            </p>
            <p>
              Right now I work with React, Laravel, REST APIs, Firebase, Linux
              servers, Cloudflare, GitHub workflows, and SEO tooling to build
              efficient systems that are easy to operate.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 font-['Geist_Mono',ui-monospace,monospace] text-xs text-[var(--gray-500)]">
            <a className="underline" href="https://www.github.com/joshcolored">
              github -&gt;
            </a>
            <a className="underline" href="https://www.facebook.com/hekiahhhh">
              facebook -&gt;
            </a>
            <a className="underline" href="mailto:grijaldo.joshua29@gmail.com">
              email
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutContent;
