import { AppSection } from "@/components/app-section";
import { Capabilities } from "@/components/capabilities";
import { Closing } from "@/components/closing";
import { Hero } from "@/components/hero";
import { Post } from "@/components/post";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main id="content">
        <Hero />
        <Capabilities />
        <AppSection />
        <Post />
        <Closing />
      </main>
      <SiteFooter />
    </>
  );
}
