import { motion } from "framer-motion";

export default function SectionHeading({ index, title, kicker }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6 }}
      className="mb-12"
    >
      <p className="font-mono text-xs tracking-wider text-cyan/80">// {kicker}</p>
      <h2 className="mt-3 flex items-center gap-4 text-3xl font-semibold md:text-4xl">
        <span className="font-mono text-lg text-violet md:text-xl">{index}.</span>
        <span>{title}</span>
        <span className="ml-2 h-px flex-1 bg-linear-to-r from-violet/40 via-line to-transparent" />
      </h2>
    </motion.div>
  );
}
