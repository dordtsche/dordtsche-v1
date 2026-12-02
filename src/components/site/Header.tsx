import { Link } from "@tanstack/react-router";
import { ChevronDown, Facebook, Linkedin, Mail, Menu, Phone, Twitter, X } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { company, services } from "@/lib/site-data";

const nav = [
  { to: "/", label: "Home", hasDropdown: false },
  { to: "/about", label: "About", hasDropdown: false },
  { to: "/services", label: "Services", hasDropdown: true },
  { to: "/contact", label: "Contact", hasDropdown: false },
] as const;

const HOVER_OPEN_DELAY = 80;
const HOVER_CLOSE_DELAY = 200;

/**
 * Desktop services navigation. The label links to the services page, while the
 * panel opens on hover or, for touch and keyboard users, via the arrow button.
 */
function ServicesDropdown() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const hovering = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Any immediate change cancels a pending hover change.
  const setNow = (next: boolean) => {
    clearTimeout(timer.current);
    setOpen(next);
  };

  const onHover = (e: PointerEvent, inside: boolean) => {
    if (e.pointerType === "touch") return;
    hovering.current = inside;
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => setOpen(inside),
      inside ? HOVER_OPEN_DELAY : HOVER_CLOSE_DELAY,
    );
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onEscape = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (panelRef.current?.contains(document.activeElement)) toggleRef.current?.focus();
      clearTimeout(timer.current);
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  const onArrowKeys = (e: KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const links = Array.from(panelRef.current?.querySelectorAll("a") ?? []);
    const index = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (index === -1 && e.key === "ArrowUp") return;
    e.preventDefault();
    setNow(true);
    const next = e.key === "ArrowDown" ? Math.min(index + 1, links.length - 1) : index - 1;
    // Wait a frame so the panel is visible, and therefore focusable.
    requestAnimationFrame(() => (next < 0 ? toggleRef.current : links[next])?.focus());
  };

  const linkClass =
    "block px-4 py-3 transition-colors hover:bg-muted hover:text-primary focus-visible:bg-muted focus-visible:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary";

  return (
    <div
      ref={rootRef}
      className="relative flex items-center"
      onPointerEnter={(e) => onHover(e, true)}
      onPointerLeave={(e) => onHover(e, false)}
      onKeyDown={onArrowKeys}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setNow(false);
      }}
    >
      <Link
        to="/services"
        activeProps={{ className: "text-primary" }}
        onClick={() => setNow(false)}
        className={`py-3 font-display text-sm font-semibold uppercase tracking-[0.14em] transition-colors hover:text-primary ${open ? "text-primary" : ""}`}
      >
        Services
      </Link>
      <button
        ref={toggleRef}
        type="button"
        aria-label="Services submenu"
        aria-expanded={open}
        aria-controls="services-dropdown"
        onClick={(e) => {
          // A mouse click must not close the panel that hovering just opened.
          const isMouseOver = e.detail > 0 && hovering.current;
          setNow(isMouseOver || !open);
        }}
        className={`-mr-2 flex h-11 w-8 cursor-pointer items-center justify-center transition-colors hover:text-primary ${open ? "text-primary" : ""}`}
      >
        <ChevronDown
          className={`size-4 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {/* Top padding bridges the gap, so the pointer never leaves the menu on its way down. */}
      <div
        ref={panelRef}
        id="services-dropdown"
        className={`absolute -left-4 top-full z-50 w-72 pt-2 transition-[opacity,translate,visibility] duration-200 ease-out motion-reduce:transition-none ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
        }`}
      >
        <div className="overflow-hidden rounded-lg border border-border bg-background shadow-lg">
          <Link
            to="/services"
            activeOptions={{ exact: true }}
            activeProps={{ className: "text-primary" }}
            onClick={() => setNow(false)}
            className={`${linkClass} border-b border-border font-display text-sm font-semibold uppercase tracking-[0.12em]`}
          >
            All Services
          </Link>
          {services.map((s) => (
            <Link
              key={s.slug}
              to="/services/$slug"
              params={{ slug: s.slug }}
              activeProps={{ className: "bg-muted text-primary" }}
              onClick={() => setNow(false)}
              className={`${linkClass} text-sm`}
            >
              {s.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);

  const closeAll = () => {
    setOpen(false);
    setMobileServicesOpen(false);
  };

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);


  return (
    <header>
      <div className="bg-navy text-navy-foreground">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-5 py-2.5 text-xs">
          <p className="opacity-80">
            Refined petroleum supply on <span className="text-primary">FOB terms worldwide</span>
          </p>
          <div className="flex items-center gap-4 opacity-80">
            <div className="hidden items-center gap-4 border-r border-navy-foreground/25 pr-4 md:flex">
              {company.phones.map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone.replace(/\s/g, "")}`}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-primary"
                >
                  <Phone className="size-3.5 text-primary" aria-hidden /> {phone}
                </a>
              ))}
            </div>
            <span className="hidden sm:inline md:hidden lg:inline">KvK {company.kvk}</span>
            <Facebook className="size-3.5" aria-hidden />
            <Twitter className="size-3.5" aria-hidden />
            <Linkedin className="size-3.5" aria-hidden />
          </div>
        </div>
      </div>

      <div className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="B.V Dordtsche Petroleum Maatschappij logo"
              width={220}
              height={124}
              className="h-12 w-auto sm:h-14"
            />
          </Link>

          <nav className="hidden items-center gap-8 lg:flex">
            {nav.map((item) =>
              item.hasDropdown ? (
                <ServicesDropdown key={item.to} />
              ) : (
                <Link
                  key={item.to}
                  to={item.to}
                  activeOptions={{ exact: item.to === "/" }}
                  activeProps={{ className: "text-primary" }}
                  className="font-display text-sm font-semibold uppercase tracking-[0.14em] transition-colors hover:text-primary"
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          <div className="hidden items-center gap-3 xl:flex">
            <span className="flex size-11 items-center justify-center bg-primary text-primary-foreground">
              <Mail className="size-5" aria-hidden />
            </span>
            <span className="leading-tight">
              <span className="block font-display text-sm font-bold uppercase">Enquiries</span>
              <a
                href={`mailto:${company.email}`}
                className="text-xs text-muted-foreground hover:text-primary"
              >
                {company.email}
              </a>
            </span>
          </div>

          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setOpen((v) => !v)}
            className="flex size-11 items-center justify-center rounded-xl bg-navy text-navy-foreground transition-colors hover:bg-primary hover:text-primary-foreground lg:hidden"
          >
            <Menu className="size-5" />
          </button>
        </div>

      </div>

      {/* Mobile slide-in drawer */}
      <div
        className={`fixed inset-0 z-[60] lg:hidden ${open ? "pointer-events-auto" : "pointer-events-none"}`}
        aria-hidden={!open}
      >
        <button
          type="button"
          tabIndex={open ? 0 : -1}
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-navy-deep/70 backdrop-blur-sm transition-opacity duration-300 ${
            open ? "opacity-100" : "opacity-0"
          }`}
        />

        <nav
          className={`absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col overflow-y-auto rounded-r-2xl bg-navy text-navy-foreground shadow-2xl transition-transform duration-300 ease-out ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between px-6 py-5">
            <span className="font-display text-xs uppercase tracking-[0.24em] text-primary">
              Menu
            </span>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="flex size-10 items-center justify-center rounded-full bg-navy-deep text-navy-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-6 text-center">
            {nav.map((item, i) =>
              item.hasDropdown ? (
                <div
                  key={item.to}
                  className="w-full transition-all duration-500"
                  style={{
                    transitionDelay: open ? `${120 + i * 70}ms` : "0ms",
                    opacity: open ? 1 : 0,
                    transform: open ? "translateY(0)" : "translateY(12px)",
                  }}
                >
                  <button
                    type="button"
                    aria-label="Toggle services submenu"
                    aria-expanded={mobileServicesOpen}
                    onClick={() => setMobileServicesOpen((v) => !v)}
                    className="mx-auto flex items-center justify-center gap-2 rounded-full px-6 py-3 font-display text-3xl font-bold uppercase tracking-wide transition-colors hover:text-primary"
                  >
                    {item.label}
                    <ChevronDown
                      className={`size-6 transition-transform duration-300 ${mobileServicesOpen ? "rotate-180" : ""}`}
                      aria-hidden
                    />
                  </button>

                  <div
                    className={`grid overflow-hidden transition-all duration-300 ease-out ${
                      mobileServicesOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="min-h-0">
                      <div className="mt-2 flex flex-col items-center gap-1 rounded-2xl bg-navy-deep/70 py-4">
                        <Link
                          to="/services"
                          onClick={closeAll}
                          className="rounded-full px-4 py-2 font-display text-base font-semibold uppercase tracking-[0.12em] text-primary"
                        >
                          All Services
                        </Link>
                        {services.map((s) => (
                          <Link
                            key={s.slug}
                            to="/services/$slug"
                            params={{ slug: s.slug }}
                            onClick={closeAll}
                            className="rounded-full px-4 py-2 text-base opacity-80 transition-colors hover:text-primary hover:opacity-100"
                          >
                            {s.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={closeAll}
                  activeOptions={{ exact: item.to === "/" }}
                  activeProps={{ className: "text-primary" }}
                  className="rounded-full px-6 py-3 font-display text-3xl font-bold uppercase tracking-wide transition-colors hover:text-primary"
                  style={{
                    transitionDelay: open ? `${120 + i * 70}ms` : "0ms",
                    opacity: open ? 1 : 0,
                    transform: open ? "translateY(0)" : "translateY(12px)",
                    transitionProperty: "opacity, transform, color",
                    transitionDuration: "500ms",
                  }}
                >
                  {item.label}
                </Link>
              )
            )}
          </div>

          <div className="border-t border-navy-foreground/15 px-6 py-6 text-center">
            <a
              href={`mailto:${company.email}`}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
            >
              <Mail className="size-4" aria-hidden /> {company.email}
            </a>
            <div className="mt-3 flex flex-col items-center">
              {company.phones.map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone.replace(/\s/g, "")}`}
                  className="inline-flex min-h-11 items-center gap-2 px-4 text-sm transition-colors hover:text-primary"
                >
                  <Phone className="size-4" aria-hidden /> {phone}
                </a>
              ))}
            </div>
            <p className="mt-4 text-xs opacity-60">KvK {company.kvk}</p>
          </div>
        </nav>
      </div>
    </header>
  );
}
