import { motion } from "framer-motion";

export default function PageShell({ children, className = "" }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`max-w-7xl mx-auto px-4 sm:px-6 py-10 ${className}`}
    >
      {children}
    </motion.main>
  );
}
