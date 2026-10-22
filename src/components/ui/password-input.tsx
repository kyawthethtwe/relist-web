"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const PasswordInput = React.forwardRef<
  HTMLInputElement,
  Omit<React.ComponentProps<"input">, "type">
>(({ className, disabled, ...props }, ref) => {
  const [visible, setVisible] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement, []);
  const Icon = visible ? EyeOff : Eye;

  function toggleVisible() {
    const input = inputRef.current;
    if (input && document.activeElement === input) {
      // Chrome moves the caret to the start after the type swap, so put it back
      const { selectionStart, selectionEnd } = input;
      requestAnimationFrame(() => input.setSelectionRange(selectionStart, selectionEnd));
    }
    setVisible((v) => !v);
  }

  return (
    <div className="relative">
      <Input
        type={visible ? "text" : "password"}
        // Edge draws its own reveal button inside password fields
        className={cn("pr-11 [&::-ms-reveal]:hidden", className)}
        disabled={disabled}
        ref={inputRef}
        {...props}
      />
      <button
        type="button"
        onClick={toggleVisible}
        // Keeps focus (and the caret) in the field, so typing can carry on
        onMouseDown={(e) => e.preventDefault()}
        disabled={disabled}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-ink-faint transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
      >
        <Icon className="h-[18px] w-[18px]" />
      </button>
    </div>
  );
});
PasswordInput.displayName = "PasswordInput";

export { PasswordInput };
