import { home } from "@/content/home";
import { Eyebrow } from "./eyebrow";
import { ResponsiveImage } from "./responsive-image";

export function Night() {
  return (
    <section className="band night" id="night">
      <div className="wrap">
        <Eyebrow label={home.night.eyebrow} />
        <h2>{home.night.title}</h2>
        <div className="steps">
          {home.night.steps.map((step) => (
            <article className="step" key={step.id}>
              <div className="step-frame">
                <ResponsiveImage
                  base={`/assets/night/${step.id}`}
                  alt=""
                  width={1220}
                  height={1525}
                />
              </div>
              <div className="n mono">{step.kicker}</div>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
