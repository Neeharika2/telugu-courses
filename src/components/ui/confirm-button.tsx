"use client";

import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

/** A submit button that asks for confirmation before the form is sent. */
export function ConfirmButton({
  message,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"button">, "type" | "onClick"> & {
  message: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || props.disabled}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
      className={cn("disabled:opacity-50", className)}
      {...props}
    >
      {children}
    </button>
  );
}
