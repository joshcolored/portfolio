const experience = [
  {
    org: "Panasiatic Solutions",
    meta: "Bacolod, Western Visayas, Philippines - On-site",
    initials: "PS",
    roles: [
      {
        title: "Software Engineer",
        type: "Full-time",
        dates: "Feb 2025 - Dec 2026",
        body:
          "Designing and developing full-stack web applications from scratch using React, Laravel, and REST APIs, with a focus on performance, scalability, and clean architecture.",
        tags: ["Software Development", "Full-Stack Development", "+9 skills"],
      },
      {
        title: "Junior Programmer",
        type: "Full-time",
        dates: "Jun 2023 - Feb 2025",
        body:
          "Maintained and enhanced company web applications, improving performance, user experience, SEO visibility, and long-term maintainability.",
        tags: ["Front-End Development", "SEO", "+3 skills"],
      },
      {
        title: "Desktop Support Engineer",
        type: "Internship",
        dates: "Mar 2023 - Jun 2023",
        body:
          "Supported hardware installation, troubleshooting, networking, and day-to-day technical operations for internal users.",
        tags: ["Computer Hardware", "Troubleshooting", "+1 skill"],
      },
    ],
  },
  {
    org: "STI West Negros University",
    meta: "Bacolod, Western Visayas, Philippines",
    initials: "ST",
    roles: [
      {
        title: "Technical Specialist",
        type: "Internship",
        dates: "Feb 2023 - Apr 2023",
        body:
          "Worked on technical support, network troubleshooting, and hardware maintenance while completing an IT internship.",
        tags: ["Networking", "Hardware Troubleshooting", "+12 skills"],
      },
    ],
  },
  {
    org: "Jegabytes Computer Solutions",
    meta: "Bacolod, Western Visayas, Philippines - On-site",
    initials: "JC",
    roles: [
      {
        title: "Desktop Technician",
        type: "Part-time",
        dates: "Feb 2019 - Apr 2019",
        body:
          "Handled desktop support, computer hardware servicing, troubleshooting, and customer-facing technical work.",
        tags: ["Computer Hardware", "Computer Repair", "+2 skills"],
      },
    ],
  },
];

const education = [
  {
    school: "STI West Negros University",
    degree: "Bachelor of Science in Information Technology",
    dates: "2019 - 2023",
    tags: ["Front-End Development", "Web Design"],
  },
];

const Experience = () => {
  return (
    <div className="section-shell max-w-[48rem]">
      <div className="mb-10">
        <p className="micro-label mb-5">02 - experience</p>
        <h2 className="pixel-title text-4xl">experience</h2>
        <p className="mt-7 max-w-2xl text-sm leading-7 text-[var(--gray-600)]">
          Professional work across software engineering, web development,
          infrastructure support, and production application maintenance.
        </p>
      </div>

      <div className="space-y-10">
        {experience.map((item) => (
          <article className="timeline-item" key={item.org}>
            <div className="timeline-badge">{item.initials}</div>
            <div>
              <h3 className="font-semibold">{item.org}</h3>
              <p className="micro-label mt-1">{item.meta}</p>
              <div className="mt-5 space-y-8">
                {item.roles.map((role) => (
                  <section key={`${item.org}-${role.title}`}>
                    <h4 className="font-semibold">{role.title}</h4>
                    <p className="mt-1 text-sm text-[var(--gray-600)]">
                      {role.type} / {role.dates}
                    </p>
                    <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--gray-600)]">
                      {role.body}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {role.tags.map((tag) => (
                        <span className="mono-pill" key={tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-14 border-t border-[var(--gray-200)] pt-10">
        <h3 className="pixel-title text-3xl">education</h3>
        <div className="mt-7 space-y-6">
          {education.map((item) => (
            <article className="timeline-item" key={item.school}>
              <div className="timeline-badge">ED</div>
              <div>
                <h4 className="font-semibold">{item.school}</h4>
                <p className="mt-1 text-sm text-[var(--gray-600)]">
                  {item.degree}
                </p>
                <p className="micro-label mt-2">{item.dates}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span className="mono-pill" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Experience;
