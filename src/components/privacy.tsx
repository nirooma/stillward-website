import { home } from "@/content/home";
import { Eyebrow } from "./eyebrow";

const icons = [
  <svg key="camera" width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="#EDEDEB" strokeWidth="1.4" aria-hidden="true">
    <rect x="4" y="8" width="20" height="14" rx="3" />
    <circle cx="14" cy="15" r="3.5" />
    <path d="M4 4 L24 26" />
  </svg>,
  <svg key="people" width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="#EDEDEB" strokeWidth="1.4" aria-hidden="true">
    <circle cx="10" cy="10" r="4" />
    <circle cx="19" cy="12" r="3" />
    <path d="M3 23c1-4 4-6 7-6s6 2 7 6M15 22c.7-2.6 2.3-4 4-4s3.3 1.4 4 4" />
  </svg>,
  <svg key="phone" width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="#EDEDEB" strokeWidth="1.4" aria-hidden="true">
    <rect x="8" y="3" width="12" height="22" rx="3" />
    <path d="M12 21h4" />
  </svg>,
];

export function Privacy() {
  return (
    <section className="band privacy" id="privacy">
      <div className="wrap">
        <Eyebrow label={home.privacy.eyebrow} />
        <h2>{home.privacy.title}</h2>
        <div className="trust">
          {home.privacy.facts.map((fact, index) => (
            <article key={fact.title}>
              {icons[index]}
              <h3>{fact.title}</h3>
              <p>{fact.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
