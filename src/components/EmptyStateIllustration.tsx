import React from "react";
import { motion } from "motion/react";

export default function EmptyStateIllustration() {
  return (
    <div className="w-48 h-48 mx-auto relative flex items-center justify-center">
      {/* Background blobs */}
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          rotate: [0, 90, 0],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "linear",
        }}
        className="absolute w-32 h-32 bg-sky-100 dark:bg-sky-900/20 rounded-full blur-2xl opacity-50"
      />
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, -90, 0],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "linear",
        }}
        className="absolute w-24 h-24 bg-indigo-100 dark:bg-indigo-900/20 rounded-full blur-2xl opacity-50 right-4 top-4"
      />

      {/* Main SVG Illustration */}
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10"
      >
        {/* Floating cards */}
        <motion.g
          animate={{ y: [-5, 5, -5] }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <rect
            x="40"
            y="60"
            width="120"
            height="80"
            rx="12"
            className="fill-white dark:fill-stone-800 stroke-stone-200 dark:stroke-stone-700"
            strokeWidth="2"
          />
          {/* Mock avatar */}
          <circle cx="70" cy="100" r="16" className="fill-stone-100 dark:fill-stone-700" />
          {/* Mock lines */}
          <rect x="96" y="90" width="48" height="6" rx="3" className="fill-stone-200 dark:fill-stone-600" />
          <rect x="96" y="104" width="32" height="6" rx="3" className="fill-stone-100 dark:fill-stone-700" />
        </motion.g>

        {/* Floating element 1 */}
        <motion.g
          animate={{
            y: [5, -10, 5],
            x: [-5, 5, -5],
            rotate: [-5, 5, -5]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <rect
            x="20"
            y="40"
            width="40"
            height="40"
            rx="8"
            className="fill-white dark:fill-stone-800 stroke-stone-200 dark:stroke-stone-700"
            strokeWidth="2"
          />
          <circle cx="40" cy="60" r="8" className="fill-stone-200 dark:fill-stone-700" />
        </motion.g>

        {/* Floating element 2 */}
        <motion.g
          animate={{
             y: [-10, 10, -10],
             rotate: [5, -5, 5]
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
        >
          <rect
            x="140"
            y="110"
            width="48"
            height="32"
            rx="8"
            className="fill-white dark:fill-stone-800 stroke-stone-200 dark:stroke-stone-700"
            strokeWidth="2"
          />
          <rect x="150" y="122" width="28" height="8" rx="4" className="fill-stone-200 dark:fill-stone-700" />
        </motion.g>
      </svg>
    </div>
  );
}
