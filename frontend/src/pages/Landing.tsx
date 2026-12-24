import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Menu,
  X,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import Footer from "../components/layout/Footer";
import { fadeUp, stagger, inView } from "../lib/motion";
import { navLinks, stats } from "../components/landing/content";
import { OutcomesSection } from "../components/landing/OutcomesSection";
import { StepsSection } from "../components/landing/StepsSection";
import { FeaturesSection } from "../components/landing/FeaturesSection";
import { HeroSection } from "../components/landing/HeroSection";

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground scroll-smooth">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:text-small focus:font-semibold focus:shadow-elevated"
      >
        Skip to content
      </a>

      {/* ---------------------------------------------------------------- nav */}
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
          <Link to="/" className="group flex items-center gap-3" aria-label="AcadIQ home">
            <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-[#F4F5EE] p-1 shadow-sm transition-transform duration-200 ease-out group-hover:scale-105">
              <img src="/logo-icon.png" alt="AcadIQ Logo" className="h-full w-full object-contain" />
            </span>
            <span className="text-xl font-extrabold tracking-tight">AcadIQ</span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="relative text-small font-medium text-muted-foreground transition-colors hover:text-foreground after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-0 after:bg-primary after:transition-all after:duration-200 hover:after:w-full"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle variant="icon" />
            <Link to="/login" className="hidden sm:block">
              <Button variant="ghost" size="sm">
                Log in
              </Button>
            </Link>
            <Link to="/register" className="hidden sm:block">
              <Button size="sm" className="group">
                Get started
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Button>
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-accent md:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div id="mobile-nav" className="border-t border-border bg-card px-5 py-4 md:hidden">
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {navLinks.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md px-3 py-2.5 text-small font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  {l.label}
                </a>
              ))}
            </nav>
            <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
              <Link to="/login" onClick={() => setMenuOpen(false)}>
                <Button variant="outline" className="w-full">
                  Log in
                </Button>
              </Link>
              <Link to="/register" onClick={() => setMenuOpen(false)}>
                <Button className="w-full">Get started free</Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      <main id="main" className="flex-1">
        {/* -------------------------------------------------------------- hero */}
        <HeroSection />

        {/* ------------------------------------------------------------- stats */}
        <section className="border-y border-border bg-card/60">
          <motion.dl
            variants={stagger()}
            {...inView}
            className="mx-auto grid max-w-5xl grid-cols-1 divide-y divide-border px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8"
          >
            {stats.map((s) => (
              <motion.div key={s.label} variants={fadeUp} className="px-4 py-8 text-center">
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="block text-display text-primary">{s.value}</span>
                  <span className="mt-1.5 block text-small text-muted-foreground">{s.label}</span>
                </dd>
              </motion.div>
            ))}
          </motion.dl>
        </section>

        {/* ---------------------------------------------------------- features */}
        <FeaturesSection />

        {/* ------------------------------------------------------ how it works */}
        <StepsSection />

        {/* ---------------------------------------------------------- outcomes */}
        <OutcomesSection />

        {/* --------------------------------------------------------------- CTA */}
        <section className="px-5 pb-20 sm:px-6 lg:px-8 lg:pb-28">
          <motion.div
            variants={fadeUp}
            {...inView}
            className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-primary-800 px-6 py-16 text-center shadow-float dark:bg-primary-900 sm:px-12"
          >
            <span aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary-400/20 blur-3xl" />
            <span aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-primary-300/10 blur-3xl" />
            <div className="relative">
              <h2 className="text-display text-white">Ready to upgrade your evaluation process?</h2>
              <p className="mx-auto mt-4 max-w-xl text-body text-primary-100">
                Set up your first course and run a paper through AcadIQ in under five minutes.
              </p>
              <div className="mt-9 flex justify-center">
                <Link to="/register">
                  <Button
                    size="lg"
                    className="group bg-white text-primary-800 shadow-elevated hover:bg-primary-50 focus-visible:ring-white focus-visible:ring-offset-primary-800"
                  >
                    Get started free
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        </section>
      </main>

      {/* ------------------------------------------------------------- footer */}
      <Footer variant="landing" />
    </div>
  );
}

/* ------------------------------------------------------------------ helpers */

