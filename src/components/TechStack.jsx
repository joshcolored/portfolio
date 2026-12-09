import {
  FiActivity,
  FiGitPullRequest,
  FiGlobe,
  FiLayers,
  FiLink2,
  FiMessageSquare,
  FiRefreshCw,
  FiSearch,
  FiShield,
  FiUploadCloud,
  FiZap,
} from "react-icons/fi";
import {
  SiAmazonaws,
  SiCloudflare,
  SiCss3,
  SiDocker,
  SiFirebase,
  SiGit,
  SiGithub,
  SiGithubactions,
  SiGoogleads,
  SiGooglecloud,
  SiGooglesearchconsole,
  SiHtml5,
  SiJavascript,
  SiLaravel,
  SiLinux,
  SiMongodb,
  SiMysql,
  SiNodedotjs,
  SiOpenai,
  SiPhp,
  SiReact,
  SiRender,
  SiSass,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
  SiVisualstudiocode,
  SiVite,
} from "react-icons/si";
import codexIcon from "../assets/codex-icon.svg";
import stapeIcon from "../assets/stape-icon.svg";

const stackGroups = [
  {
    title: "frontend",
    items: [
      ["JavaScript", SiJavascript],
      ["TypeScript", SiTypescript],
      ["React", SiReact],
      ["Vite", SiVite],
      ["Tailwind CSS", SiTailwindcss],
      ["SCSS", SiSass],
      ["HTML", SiHtml5],
      ["CSS", SiCss3],
      ["SEO", FiSearch],
    ],
  },
  {
    title: "backend",
    items: [
      ["PHP", SiPhp],
      ["Laravel", SiLaravel],
      ["Node.js", SiNodedotjs],
      ["REST APIs", FiLink2],
      ["Firebase", SiFirebase],
      ["MySQL", SiMysql],
      ["MongoDB", SiMongodb],
      ["Authentication", FiShield],
    ],
  },
  {
    title: "cloud & infrastructure",
    items: [
      ["AWS", SiAmazonaws],
      ["Google Cloud", SiGooglecloud],
      ["Vercel", SiVercel],
      ["Render", SiRender],
      ["Cloudflare", SiCloudflare],
      ["Linux Servers", SiLinux],
      ["DNS", FiGlobe],
      ["Caching", FiLayers],
    ],
  },
  {
    title: "devops & workflow",
    items: [
      ["Git", SiGit],
      ["GitHub", SiGithub],
      ["GitHub Actions", SiGithubactions],
      ["Docker", SiDocker],
      ["CI/CD", FiRefreshCw],
      ["Code Reviews", FiGitPullRequest],
      ["Deployment", FiUploadCloud],
      ["Monitoring", FiActivity],
    ],
  },
  {
    title: "ai & tools",
    items: [
      ["OpenAI", SiOpenai],
      ["Codex", codexIcon],
      ["Prompting", FiMessageSquare],
      ["Automation", FiZap],
      ["Google Ads", SiGoogleads],
      ["Search Console", SiGooglesearchconsole],
      ["Stape", stapeIcon],
      ["VS Code", SiVisualstudiocode],
    ],
  },
];

const TechStack = () => {
  return (
    <div className="section-shell max-w-[48rem]">
      <p className="micro-label mb-5">03 - tech stack</p>
      <h2 className="pixel-title text-4xl">tech stack</h2>
      <p className="mt-9 max-w-2xl text-lg leading-8 text-[var(--gray-600)]">
        The tools, frameworks, and platforms I reach for across front end, back
        end, infrastructure, performance, and AI-assisted development.
      </p>

      <div className="mt-12 space-y-10">
        {stackGroups.map((group) => (
          <section key={group.title}>
            <p className="micro-label mb-5">{group.title}</p>
            <div className="flex flex-wrap gap-2">
              {group.items.map(([label, Icon]) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 rounded-md border border-[var(--gray-300)] px-3 py-2 font-['Geist_Mono',ui-monospace,monospace] text-sm text-[var(--gray-600)]"
                >
                  {typeof Icon === "string" ? (
                    <img src={Icon} alt="" className="size-4 shrink-0 brightness-0 opacity-80 dark:invert" />
                  ) : (
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                  )}
                  {label}
                </span>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export default TechStack;
