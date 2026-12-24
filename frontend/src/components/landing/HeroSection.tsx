import { ArrowRight, BookOpen, Brain, Check, FileSearch, Sparkles } from "lucide-react";
import { Button } from "../ui/button";
import { Link } from "react-router-dom";
import { PreviewTile } from "./PreviewTile";
import { fadeUp, stagger } from "../../lib/motion";
import { motion } from "framer-motion";

/** The first section of the landing page, with the product preview. */
export function HeroSection() {
  return (
    <section className="brand-wash relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-sand [background-size:64px_64px] [mask-image:radial-gradient(60%_50%_at_50%_0%,black,transparent)]"
      />
      <div className="relative mx-auto max-w-7xl px-5 pb-20 pt-16 sm:px-6 lg:px-8 lg:pb-28 lg:pt-24">
        <motion.div variants={stagger(0.08)} initial="hidden" animate="visible" className="mx-auto max-w-3xl text-center">
          <motion.p variants={fadeUp}>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-3.5 py-1.5 text-eyebrow uppercase text-primary-700 dark:border-primary-800 dark:bg-primary-950/60 dark:text-primary-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Academic intelligence platform
            </span>
          </motion.p>

          <motion.h1 variants={fadeUp} className="mt-6 text-hero">
            Exam quality you can <span className="text-gradient-brand">actually prove</span>
          </motion.h1>

          <motion.p variants={fadeUp} className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            AcadIQ reads your question papers the way a moderation committee would, scoring cognitive depth,
            auditing syllabus coverage, catching repeated questions and mapping course outcomes, with the
            evidence attached to every finding.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/register" className="w-full sm:w-auto">
              <Button size="lg" className="group w-full sm:w-auto">
                Get started free
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Button>
            </Link>
            <Link to="/login" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Log in to portal
              </Button>
            </Link>
          </motion.div>

          <motion.p variants={fadeUp} className="mt-5 text-small text-muted-foreground">
            No credit card required &middot; Built for faculty and accreditation committees
          </motion.p>
        </motion.div>

        {/* product preview */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mt-16 max-w-5xl"
        >
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-float">
            <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/50 px-4 py-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-sand-300" />
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-sand-300" />
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-sand-300" />
                <span className="ml-2 truncate text-xs font-medium text-muted-foreground">
                  CSE 3201 Final Exam &middot; Evaluation report
                </span>
              </div>
              <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-success-border bg-success-bg px-2.5 py-1 text-xs font-semibold text-success sm:inline-flex">
                <Check className="h-3 w-3" aria-hidden="true" />
                Audit ready
              </span>
            </div>

            <div className="grid gap-4 p-4 sm:p-6 md:grid-cols-3">
              <PreviewTile
                icon={Brain}
                label="Cognitive depth"
                value="72 / 100"
                note="HOTS share below target, 3 recall items flagged"
                tone="warning"
              />
              <PreviewTile
                icon={BookOpen}
                label="Syllabus coverage"
                value="91%"
                note="Module 4 (Concurrency) not represented"
                tone="success"
              />
              <PreviewTile
                icon={FileSearch}
                label="Question uniqueness"
                value="2 matches"
                note="Q3(b) is 88% similar to Spring 2024 Q5"
                tone="error"
              />
            </div>

            <div className="border-t border-border px-4 pb-5 pt-4 sm:px-6">
              <div className="mb-2 flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>Overall quality score</span>
                <span className="tnum font-semibold text-foreground">84 / 100</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "84%" }}
                  transition={{ duration: 1, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-primary-600 to-primary-400"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
