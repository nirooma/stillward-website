import { AppSection } from "@/components/app-section";
import { Capabilities } from "@/components/capabilities";
import { Closing } from "@/components/closing";
import { Hero } from "@/components/hero";
import { Night } from "@/components/night";
import { Post } from "@/components/post";
import { Privacy } from "@/components/privacy";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Turn } from "@/components/turn";

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main id="content">
        <Hero />
        <Turn />
        <Night />
        <Capabilities />
        <AppSection />
        <Post />
        <Privacy />
        <Closing />
      </main>
      <SiteFooter />
    </>
  );
}
