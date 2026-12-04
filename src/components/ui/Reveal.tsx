"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ElementType, ReactNode } from "react";
import { duration, ease } from "@/lib/motion";

type RevealProps = {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article" | "p" | "span";
};

/** Fades and rises content into view once. Skipped entirely under reduced motion. */
export function Reveal({ children, delay = 0, y = 28, className, as = "div" }: RevealProps) {
  const reduce = useReducedMotion();
  const Comp = motion[as] as ElementType;
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: duration.slow, ease: ease.cinematic, delay }}
    >
      {children}
    </Comp>
  );
}

type TextRevealProps = {
  text: string;
  id?: string;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  delay?: number;
  /** Animate immediately on mount instead of when scrolled into view */
  immediate?: boolean;
  stagger?: number;
};

/**
 * Line-by-line, word-masked headline reveal. Newlines in `text` become
 * explicit line breaks. The full string stays available to screen readers.
 */
export function TextReveal({
  text,
  id,
  as = "h2",
  className,
  delay = 0,
  immediate = false,
  stagger = 0.06,
}: TextRevealProps) {
  const reduce = useReducedMotion();
  const Tag = motion[as] as ElementType;
  const lines = text.split("\n");
  let wordIndex = 0;

  const trigger = immediate
    ? { initial: reduce ? false : "hidden", animate: "visible" }
    : {
        initial: reduce ? false : "hidden",
        whileInView: "visible",
        viewport: { once: true, margin: "0px 0px -10% 0px" },
      };

  return (
    <Tag id={id} className={className} aria-label={text.replace(/\n/g, " ")} {...trigger}>
      {lines.map((line, li) => (
        <span key={li} className="block" aria-hidden="true">
          {line.split(" ").map((word, wi) => {
            const i = wordIndex++;
            return (
              <span key={wi} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span
                  className="inline-block will-change-transform"
                  variants={{
                    hidden: { y: "105%", opacity: 0 },
                    visible: {
                      y: "0%",
                      opacity: 1,
                      transition: { duration: duration.slow, ease: ease.cinematic, delay: delay + i * stagger },
                    },
                  }}
                >
                  {word}
                </motion.span>
                {wi < line.split(" ").length - 1 && " "}
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
