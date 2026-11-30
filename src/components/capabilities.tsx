import { capabilities } from "@/content/capabilities";
import { Eyebrow } from "./eyebrow";
import { ResponsiveImage } from "./responsive-image";

const placed = {
  ai: "node-ai",
  sensors: "node-sensors",
  recognition: "node-recognition",
  alerts: "node-alerts",
} as const;

export function Capabilities() {
  return (
    <section className="band caps" aria-labelledby="capabilities-title">
      <div className="wrap center">
        <Eyebrow label={capabilities.eyebrow} center />
        <h2 id="capabilities-title">
          {capabilities.headline[0]}
          <br />
          <span className="quiet">{capabilities.headline[1]}</span>
        </h2>
        <div className="net-slot">
          <div className="net">
            <svg viewBox="0 0 1168 760" width="100%" height="100%" fill="none" aria-hidden="true">
              <g stroke="rgba(237,237,235,.16)" strokeWidth="1">
                <path d="M584 380 L150 150" />
                <path d="M584 380 L1018 150" />
                <path d="M584 380 L150 610" />
                <path d="M584 380 L1018 610" />
                <path d="M150 150 L1018 150" strokeDasharray="2 6" />
                <path d="M150 610 L1018 610" strokeDasharray="2 6" />
                <path d="M150 150 L150 610" strokeDasharray="2 6" />
                <path d="M1018 150 L1018 610" strokeDasharray="2 6" />
                <path d="M584 380 L584 70" />
                <path d="M584 380 L584 700" />
                <path d="M584 380 L330 380" />
                <path d="M584 380 L838 380" />
                <path d="M150 150 L330 380 L150 610" />
                <path d="M1018 150 L838 380 L1018 610" />
                <path d="M584 70 L150 150" />
                <path d="M584 70 L1018 150" />
                <path d="M584 700 L150 610" />
                <path d="M584 700 L1018 610" />
              </g>
              <g stroke="#EDEDEB" strokeOpacity=".55" strokeWidth="1.2">
                <path d="M584 380 L1018 610" />
                <path d="M1018 150 L1018 610" strokeDasharray="2 6" />
              </g>
              <g fill="#6E6E73">
                <circle cx="584" cy="70" r="3" />
                <circle cx="584" cy="700" r="3" />
                <circle cx="330" cy="380" r="3" />
                <circle cx="838" cy="380" r="3" />
              </g>
            </svg>
            <div className="core">
              <ResponsiveImage
                base="/assets/capabilities/core"
                alt="Stillward One"
                width={600}
                height={600}
              />
            </div>
            {capabilities.pillars.map((pillar) => (
              <article className={`node ${placed[pillar.id]}`} key={pillar.id}>
                <div className="k">
                  <b className={"status" in pillar && pillar.status ? "is-status" : undefined} />
                  <span className="mono">{pillar.label}</span>
                </div>
                <h3>{pillar.title}</h3>
                <p>{pillar.body}</p>
              </article>
            ))}
            {capabilities.minors.map((minor) => (
              <div className={`minor minor-${minor.id}`} key={minor.id}>
                <b />
                {minor.label}
              </div>
            ))}
          </div>
        </div>
        <div className="net-list">
          {capabilities.pillars.slice(0, 2).map((pillar) => (
            <Pillar key={pillar.id} pillar={pillar} />
          ))}
          <div className="core core-list">
            <ResponsiveImage
              base="/assets/capabilities/core"
              alt="Stillward One"
              width={600}
              height={600}
            />
          </div>
          <ul className="minor-row">
            {capabilities.minors.map((minor) => (
              <li key={minor.id}>{minor.label}</li>
            ))}
          </ul>
          {capabilities.pillars.slice(2).map((pillar) => (
            <Pillar key={pillar.id} pillar={pillar} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Pillar({ pillar }: { pillar: (typeof capabilities.pillars)[number] }) {
  return (
    <article className="list-node">
      <div className="k">
        <b className={"status" in pillar && pillar.status ? "is-status" : undefined} />
        <span className="mono">{pillar.label}</span>
      </div>
      <h3>{pillar.title}</h3>
      <p>{pillar.body}</p>
    </article>
  );
}
