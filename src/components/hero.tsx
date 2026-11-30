import { contactHref } from "@/config/site";
import { home } from "@/content/home";
import { ResponsiveImage } from "./responsive-image";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <ResponsiveImage
        pictureClassName="hero-shot"
        base="/assets/hero/front"
        alt={home.hero.imageAlt}
        width={1920}
        height={1080}
        priority
      />
      <div className="hero-copy">
        <p className="readout mono">
          <i aria-hidden="true" />
          <span className="dot" aria-hidden="true" />
          <span>{home.hero.status}</span>
          <i aria-hidden="true" />
        </p>
        <h1 id="hero-title">{home.hero.title}</h1>
        <p className="support">
          Stillward One watches over your space at night,
          <br /> and tells your phone only what matters.
        </p>
        <div className="ctas">
          <a className="btn btn-p" href={contactHref()}>
            {home.cta}
          </a>
          <a className="btn btn-g" href="#night">
            {home.hero.secondary}
          </a>
        </div>
      </div>
    </section>
  );
}
