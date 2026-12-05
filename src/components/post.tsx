import { home } from "@/content/home";
import { Eyebrow } from "./eyebrow";
import { ResponsiveImage } from "./responsive-image";

export function Post() {
  return (
    <section className="post" id="post">
      <div className="full">
        <ResponsiveImage
          pictureClassName="post-shot"
          base="/assets/post/dawn"
          alt={home.post.imageAlt}
          width={1280}
          height={720}
        />
        <div className="post-copy">
          <div className="wrap">
            <div className="post-card">
              <Eyebrow label={home.post.eyebrow} />
              <h2>{home.post.title}</h2>
              <p className="lede">{home.post.body}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
