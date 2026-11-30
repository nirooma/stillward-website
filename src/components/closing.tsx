import { CONTACT_EMAIL, contactHref } from "@/config/site";
import { home } from "@/content/home";
import { Eyebrow } from "./eyebrow";
import { ResponsiveImage } from "./responsive-image";

export function Closing() {
  const href = contactHref();
  return (
    <section className="cta center" id="waitlist">
      <ResponsiveImage
        pictureClassName="cta-bg"
        base="/assets/closing/pool"
        alt={home.closing.imageAlt}
        width={1280}
        height={720}
      />
      <div className="wrap">
        <Eyebrow label={home.closing.eyebrow} center />
        <h2>{home.closing.title}</h2>
        <div className="form">
          <a className="in" href={href}>
            {CONTACT_EMAIL}
          </a>
          <a className="btn btn-p" href={href}>
            {home.cta}
          </a>
        </div>
        <p className="concept mono">{home.closing.note}</p>
      </div>
    </section>
  );
}
