import { fadeUp, inView, stagger } from "../../lib/motion";
import { features } from "./content";
import { motion } from "framer-motion";

/** The landing page section with the features. */
export function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-20 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <motion.div variants={stagger()} {...inView} className="mx-auto max-w-2xl text-center">
          <motion.p variants={fadeUp} className="text-eyebrow uppercase text-primary">
            Purpose-built for academics
          </motion.p>
          <motion.h2 variants={fadeUp} className="mt-3 text-display">
            Everything a moderation committee checks, automated
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-body text-muted-foreground">
            Six analyses run on every upload, each producing findings you can defend in a departmental review.
          </motion.p>
        </motion.div>

        <motion.ul variants={stagger()} {...inView} className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <motion.li
              key={f.title}
              variants={fadeUp}
              className="group rounded-2xl border border-border bg-card p-6 shadow-card transition-all duration-200 ease-out hover:-translate-y-1 hover:border-primary-300 hover:shadow-elevated dark:hover:border-primary-700"
            >
              <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-primary-100 bg-primary-50 text-primary-700 transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground dark:border-primary-800/60 dark:bg-primary-950/60 dark:text-primary-300">
                <f.icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3 className="text-section">{f.title}</h3>
              <p className="mt-2 text-small leading-relaxed text-muted-foreground">{f.body}</p>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
