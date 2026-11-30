import { AppSection } from "@/components/app-section";
import { Capabilities } from "@/components/capabilities";
import { Closing } from "@/components/closing";
import { Hero } from "@/components/hero";
import { Night } from "@/components/night";
import { Post } from "@/components/post";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main id="content">
        <Hero />
        <Night />
        <Capabilities />
        <AppSection />
        <Post />
        <Closing />
      </main>
      <SiteFooter />
    </>
  );
}
