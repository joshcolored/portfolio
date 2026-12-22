import { FiArrowLeft } from "react-icons/fi";
import PhotoViewer from "./PhotoViewer";
import risingStarPhoto from "../assets/rising-star-award.jpg";
import sapPhoto from "../assets/sap-business-one-certificate.png";
import "./certifications.css";

const certificates = [
  {
    title: "Rising Star Award",
    issuer: "Panasiatic Solutions",
    date: "2026-12-05",
    dateLabel: "Dec 5, 2026",
    description: "Recognized for outstanding growth, progress, and commitment to excellence at Panasiatic Solutions.",
    photo: risingStarPhoto,
    width: 2701,
    height: 2095,
  },
  {
    title: "SAP Business One",
    issuer: "FIT Academy · STI College",
    date: "2022-06-06",
    dateLabel: "Jun 6, 2022",
    description: "Completed advanced SAP Business One training focused on implementation and support.",
    photo: sapPhoto,
    width: 2200,
    height: 1700,
  },
];

export default function CertificationsPage() {
  return (
    <div className="certifications-page section-shell">
      <a className="section-link" href="/#home">
        <FiArrowLeft aria-hidden="true" /> Back to portfolio
      </a>
      <h1 className="pixel-title mt-6 text-4xl sm:text-5xl">Certifications</h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--gray-600)]">
        Certificates from my technical training and professional work.
      </p>

      <ul className="mt-9 grid gap-5 sm:grid-cols-2">
        {certificates.map((entry) => (
          <li className="certificate-card" key={entry.title}>
            <PhotoViewer
              className="certificate-thumbnail"
              src={entry.photo}
              width={entry.width}
              height={entry.height}
              title={entry.title}
              alt={`${entry.title} certificate presented to Joshua Grijaldo`}
              label={`View ${entry.title} certificate`}
              closeLabel="Close certificate"
            />
            <div className="certificate-details">
              <h2 className="text-xl font-semibold">{entry.title}</h2>
              <p className="certificate-meta">
                <span>{entry.issuer}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={entry.date}>{entry.dateLabel}</time>
              </p>
              <p className="mt-3 leading-6 text-[var(--gray-600)]">{entry.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
