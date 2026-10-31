"use client";
import { type ComponentProps, useEffect, useState } from "react";

const WORDS = ["vintage", "tech", "furniture"];
const TYPE_MS = 90;
const DELETE_MS = 45;
const HOLD_MS = 1600;

type TypingSearchInputProps = Omit<ComponentProps<"input">, "onBlur" | "onFocus">;

/**
 * A search input whose placeholder looks typed: it spells out an example, holds
 * it, deletes it and moves on to the next. The plain `placeholder` shows instead
 * on the server, while the input is focused or filled, and for people who ask
 * for reduced motion.
 */
export default function TypingSearchInput({
  placeholder,
  value,
  ...props
}: TypingSearchInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const isIdle = !isFocused && !value;

  useEffect(() => {
    if (!isIdle || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let word = 0;
    let length = 0;
    let isDeleting = false;
    let timer: number;

    const tick = () => {
      length += isDeleting ? -1 : 1;
      setTyped(`Search ${WORDS[word].slice(0, length)}|`);

      let delay = isDeleting ? DELETE_MS : TYPE_MS;
      if (!isDeleting && length === WORDS[word].length) {
        isDeleting = true;
        delay = HOLD_MS;
      } else if (isDeleting && length === 0) {
        isDeleting = false;
        word = (word + 1) % WORDS.length;
      }
      timer = window.setTimeout(tick, delay);
    };

    timer = window.setTimeout(tick, TYPE_MS);
    return () => {
      window.clearTimeout(timer);
      setTyped(null);
    };
  }, [isIdle]);

  return (
    <input
      // Without this the input's accessible name would be the moving placeholder
      aria-label="Search products"
      {...props}
      onBlur={() => setIsFocused(false)}
      onFocus={() => setIsFocused(true)}
      placeholder={typed ?? placeholder}
      value={value}
    />
  );
}
