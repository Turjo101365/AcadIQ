import { fadeUp, inView, stagger } from "../../lib/motion";
import { motion } from "framer-motion";
import { steps } from "./content";

/** The landing page section with the steps. */
export function StepsSection() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-y border-border bg-card/60 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <motion.div variants={stagger()} {...inView} className="mx-auto max-w-2xl text-center">
          <motion.p variants={fadeUp} className="text-eyebrow uppercase text-primary">
            Streamlined workflow
          </motion.p>
          <motion.h2 variants={fadeUp} className="mt-3 text-display">
            Four steps from PDF to defensible report
          </motion.h2>
        </motion.div>

        <motion.ol
          variants={stagger(0.1)}
          {...inView}
          className="relative mt-14 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-border to-transparent lg:block"
          />
          {steps.map((s) => (
            <motion.li key={s.n} variants={fadeUp} className="relative text-center">
              <span className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-lg font-bold tabular-nums text-primary-foreground shadow-glow ring-8 ring-card">
                {s.n}
              </span>
              <h3 className="mt-5 text-section">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-small leading-relaxed text-muted-foreground">{s.body}</p>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}
