"use client";

import { useEffect, useState } from "react";
import { contactHref } from "@/config/site";
import { home } from "@/content/home";
import { Logo } from "./logo";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={scrolled ? "site-nav is-scrolled" : "site-nav"}>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <div className="wrap nav-row">
        <a href="#content" className="wordmark" aria-label="Stillward">
          <Logo />
        </a>
        <nav aria-label="Page">
          <ul>
            {home.nav.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <a className="btn btn-p nav-cta" href={contactHref()}>
          {home.cta}
        </a>
      </div>
    </header>
  );
}
