"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";

export default function PageTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const pathname = usePathname();

  // Admin is a workspace, not a presentation: keep its layout mounted across routes.
  if (pathname.startsWith("/admin") || pathname === "/preview-admin") {
    return <div className="admin-static-page" data-admin-static>{children}</div>;
  }
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0,transition:{duration:reduced?0:.1} }}
        transition={{ duration: reduced ? 0 : 0.28, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
