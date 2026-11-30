import { home } from "@/content/home";
import { Eyebrow } from "./eyebrow";
import { ResponsiveImage } from "./responsive-image";

export function AppSection() {
  return (
    <section className="band app" id="app">
      <div className="wrap center">
        <Eyebrow label={home.app.eyebrow} center />
        <h2>{home.app.title}</h2>
        <p className="lede">{home.app.lede}</p>
        <div className="phones">
          {home.app.screens.map((screen) => (
            <div className={screen.id === "on-guard" ? "phone-col is-mid" : "phone-col"} key={screen.id}>
              <div className={screen.id === "on-guard" ? "phone mid" : "phone"}>
                <ResponsiveImage
                  base={`/assets/app/${screen.id}`}
                  alt={screen.alt}
                  width={1206}
                  height={2622}
                />
              </div>
              <div className="pl mono">{screen.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
