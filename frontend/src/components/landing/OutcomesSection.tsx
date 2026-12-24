import { Award, Check } from "lucide-react";
import { coRows, outcomes } from "./content";
import { fadeUp, inView, stagger } from "../../lib/motion";
import { motion } from "framer-motion";

/** The landing page section about course outcomes. */
export function OutcomesSection() {
  return (
    <section id="outcomes" className="scroll-mt-20 py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-6 lg:grid-cols-2 lg:px-8">
        <motion.div variants={stagger()} {...inView}>
          <motion.p variants={fadeUp} className="text-eyebrow uppercase text-primary">
            Why departments adopt it
          </motion.p>
          <motion.h2 variants={fadeUp} className="mt-3 text-display">
            Less paperwork at audit time, better papers all year
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-body text-muted-foreground">
            The same analysis that improves an individual paper also produces the evidence trail your
            accreditation committee asks for, so quality work and compliance work stop being two jobs.
          </motion.p>

          <motion.ul variants={stagger()} className="mt-8 flex flex-col gap-4">
            {outcomes.map((o) => (
              <motion.li key={o} variants={fadeUp} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300">
                  <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                </span>
                <span className="text-small leading-relaxed text-foreground">{o}</span>
              </motion.li>
            ))}
          </motion.ul>
        </motion.div>

        <motion.div variants={fadeUp} {...inView} className="relative">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-elevated sm:p-8">
            <div className="flex items-center gap-3 border-b border-border pb-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300">
                <Award className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-small font-semibold">Outcome attainment</p>
                <p className="text-xs text-muted-foreground">CSE 3201 &middot; Spring 2026</p>
              </div>
            </div>

            <ul className="mt-5 flex flex-col gap-5">
              {coRows.map((row, i) => (
                <li key={row.co}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <span className="min-w-0 text-small font-medium">
                      <span className="font-semibold text-primary">{row.co}</span>{" "}
                      <span className="text-muted-foreground">{row.label}</span>
                    </span>
                    <span className="tnum shrink-0 text-small font-semibold">{row.pct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${row.pct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 0.15 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-primary"
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
