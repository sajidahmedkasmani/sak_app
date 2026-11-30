"use client";
import { useEffect, useState } from "react";

const ROLES = ["Full-stack developer", "Data scientist", "Agentic AI builder", "Founder & marketer"];

export default function RoleRotator() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % ROLES.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="inline-block overflow-hidden align-bottom h-[1.35em]">
      <span className="sr-only">{ROLES.join(", ")}</span>
      <span key={i} aria-hidden="true" className="pf-word inline-block pf-sand">{ROLES[i]}</span>
    </span>
  );
}
