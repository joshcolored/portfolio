const stackGroups = [
  {
    title: "frontend",
    items: [
      "JavaScript",
      "TypeScript",
      "React",
      "Vite",
      "Tailwind CSS",
      "SCSS",
      "HTML",
      "CSS",
      "SEO",
    ],
  },
  {
    title: "backend",
    items: [
      "PHP",
      "Laravel",
      "Node.js",
      "REST APIs",
      "Firebase",
      "MySQL",
      "MongoDB",
      "Authentication",
    ],
  },
  {
    title: "cloud & infrastructure",
    items: [
      "AWS",
      "Google Cloud",
      "Vercel",
      "Render",
      "Cloudflare",
      "Linux Servers",
      "DNS",
      "Caching",
    ],
  },
  {
    title: "devops & workflow",
    items: [
      "Git",
      "GitHub",
      "GitHub Actions",
      "Docker",
      "CI/CD",
      "Code Reviews",
      "Deployment",
      "Monitoring",
    ],
  },
  {
    title: "ai & tools",
    items: [
      "OpenAI",
      "Codex",
      "Prompting",
      "Automation",
      "Google Ads",
      "Search Console",
      "Stape",
      "VS Code",
    ],
  },
];

const TechStack = () => {
  return (
    <div className="section-shell max-w-[48rem]">
      <p className="micro-label mb-5">02 - tech stack</p>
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
              {group.items.map((item) => (
                <span
                  key={item}
                  className="rounded-md border border-[var(--gray-300)] px-3 py-2 font-['Geist_Mono',ui-monospace,monospace] text-sm text-[var(--gray-600)]"
                >
                  {item}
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
