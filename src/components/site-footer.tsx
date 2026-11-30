import { contactHref } from "@/config/site";
import { home } from "@/content/home";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer>
      <div className="wrap footer-row">
        <a href="#content" className="wordmark footer-mark" aria-label="Stillward">
          <Logo />
        </a>
        <span>{home.footer.rights}</span>
        <span className="footer-note">{home.footer.concept}</span>
        <div className="footer-links">
          <a href="#privacy">{home.footer.privacy}</a>
          <a href={contactHref("Stillward terms")}>{home.footer.terms}</a>
          <a href={contactHref("Stillward")}>{home.footer.contact}</a>
        </div>
      </div>
    </footer>
  );
}
