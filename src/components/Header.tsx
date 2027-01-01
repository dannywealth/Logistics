"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { nav } from "@/content/site";
import { Logo } from "./Logo";
import { ThemeSwitch } from "./ThemeSwitch";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const wide = window.matchMedia("(min-width: 1100px)");
    const onWide = () => wide.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      document.body.style.overflow = "";
    };
  }, [open]);

  const links = nav.map((item) => (
    <li key={item.href}>
      <Link href={item.href} onClick={close} aria-current={pathname === item.href ? "page" : undefined}>
        {item.label}
      </Link>
    </li>
  ));

  return (
    <header className="header" data-open={open}>
      <div className="header-bar">
        <Link href="/" className="header-logo" onClick={close} aria-label="Home">
          <Logo />
        </Link>
        <nav className="header-nav" aria-label="Main">
          <ul>{links}</ul>
        </nav>
        <div className="header-actions">
          <ThemeSwitch />
          <Link href="/login" className="header-login">
            Login
          </Link>
          <Link href="/#book" className="btn btn-primary btn-small" onClick={close}>
            Get a Quote
          </Link>
          <button
            ref={toggle}
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <nav id="mobile-menu" className="mobile-menu" aria-label="Mobile" hidden={!open}>
        <ul>
          {links}
          <li>
            <Link href="/login" onClick={close}>
              Login
            </Link>
          </li>
        </ul>
        <ThemeSwitch label />
        <Link href="/#book" className="btn btn-primary" onClick={close}>
          Book a delivery
        </Link>
      </nav>
    </header>
  );
}
