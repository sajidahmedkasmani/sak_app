"use client";

import { useRef } from "react";

// Wraps a Server Action form and clears the inputs after it succeeds.
export default function ResettableForm({
  action, children, className,
}: { action: (formData: FormData) => Promise<void>; children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLFormElement>(null);
  return (
    <form
      ref={ref}
      className={className}
      action={async (fd) => {
        await action(fd);
        ref.current?.reset();
      }}
    >
      {children}
    </form>
  );
}
