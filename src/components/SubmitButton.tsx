"use client";

import { useFormStatus } from "react-dom";

export default function SubmitButton({
  children, className = "", label,
}: { children: React.ReactNode; className?: string; label?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-label={label} className={className}>
      {children}
    </button>
  );
}
