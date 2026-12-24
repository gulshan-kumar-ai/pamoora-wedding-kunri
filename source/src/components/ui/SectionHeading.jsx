import { motion } from 'framer-motion';
import Ornament from './Ornament';

/** Eyebrow + display title + gold ornament, used to open each chapter. */
export default function SectionHeading({ id, eyebrow, title, intro }) {
  return (
    <motion.header
      initial={{ y: 24 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-2xl text-center"
    >
      <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.26em] text-saffron-dark sm:text-[13px] sm:tracking-[0.3em]">{eyebrow}</p>
      <h2 id={id} className="nastaliq mt-1.5 [&:lang(ur)]:mt-4 font-display text-[clamp(2.05rem,5.4vw,3.8rem)] font-semibold leading-[1.05] text-crimson sm:mt-2 [&:lang(ur)]:sm:mt-5">
        {title}
      </h2>
      <Ornament className="mx-auto mt-2.5 h-2.5 w-40 sm:mt-3.5 sm:h-3 sm:w-56" />
      {intro && <p className="mt-2.5 text-balance font-sans text-[13.5px] leading-snug text-charcoal-soft sm:mt-3.5 sm:text-lg sm:leading-relaxed">{intro}</p>}
    </motion.header>
  );
}
