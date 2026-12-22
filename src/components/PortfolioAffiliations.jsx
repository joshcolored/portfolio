import { FiArrowLeft, FiArrowUpRight } from "react-icons/fi";
import appBuildersLogo from "../assets/app-builders-ph-logo.png";
import peaceLogo from "../assets/yes-for-peace-logo.png";
import productHuntLogo from "../assets/product-hunt-logo.svg";

const affiliations = [
  {
    name: "YES for PEACE",
    logo: peaceLogo,
    logoStyle: "peace",
    role: "Chief Web Officer (CWO)",
    description: "A nonprofit that brings Filipino communities together to promote peace and civic participation.",
    href: "https://yesforpeace.org/executive-officers",
    linkLabel: "Executive officers",
  },
  {
    name: "App Builders PH",
    logo: appBuildersLogo,
    role: "Maker",
    description: "A community directory for apps built by Filipino developers. My maker profile features Pasakay.",
    href: "https://www.appbuildersph.com/makers/joshcolored",
    linkLabel: "Maker profile",
  },
  {
    name: "Product Hunt",
    logo: productHuntLogo,
    role: "Maker",
    description: "A community for discovering and launching new products. I launched Macmote on Product Hunt as its maker.",
    href: "https://www.producthunt.com/@krzene",
    linkLabel: "Maker profile",
  },
];

export const AffiliationsSummary = () => (
  <section id="affiliations" className="section-rule">
    <div className="section-shell">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h2 className="pixel-title text-2xl">Affiliations</h2>
        <a className="section-link" href="/affiliations">
          All affiliations <FiArrowUpRight aria-hidden="true" />
        </a>
      </div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {affiliations.map(({ name, logo, logoStyle, role, href }) => (
          <li key={name}>
            <a className="affiliation-preview" href={href}>
              <span className="affiliation-mark" data-logo={logoStyle}>
                <img src={logo} alt="" loading="lazy" />
              </span>
              <span>
                <span className="block font-semibold">{name}</span>
                <span className="micro-label mt-1 block">{role}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export const AffiliationsPage = () => (
  <div className="section-shell">
    <a className="section-link" href="/#affiliations">
      <FiArrowLeft aria-hidden="true" /> Back to portfolio
    </a>
    <h1 className="pixel-title mt-6 text-4xl sm:text-5xl">Affiliations</h1>
    <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--gray-600)]">
      Affiliations, organizations, and communities I&apos;m part of — and the ones I&apos;ve helped build.
    </p>
    <ul className="mt-9 space-y-4">
      {affiliations.map(({ name, logo, logoStyle, role, description, href, linkLabel }) => (
        <li className="affiliation-card" key={name}>
          <span className="affiliation-mark" data-logo={logoStyle}>
            <img src={logo} alt="" loading="lazy" />
          </span>
          <div>
            <p className="micro-label">{role}</p>
            <h2 className="mt-2 text-xl font-semibold">{name}</h2>
            <p className="mt-2 max-w-xl leading-7 text-[var(--gray-600)]">{description}</p>
            <a className="section-link mt-4" href={href}>
              {linkLabel} <FiArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </li>
      ))}
    </ul>
  </div>
);
