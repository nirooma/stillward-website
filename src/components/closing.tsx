import { contactHref } from "@/config/site";
import { home } from "@/content/home";
import { Eyebrow } from "./eyebrow";
import { ResponsiveImage } from "./responsive-image";

export function Closing() {
  return (
    <section className="cta center" id="contact">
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
        <a className="btn btn-p cta-action" href={contactHref()}>
          {home.cta}
        </a>
      </div>
    </section>
  );
}
