"use client";
import { useState } from "react";
import { Eye, EyeOff, TriangleAlert } from "lucide-react";

export default function PasswordField() {
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  return (
    <div>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          name="password"
          placeholder="password"
          required
          autoFocus
          autoComplete="current-password"
          onKeyUp={(e) => setCaps(e.getModifierState("CapsLock"))}
          className="adm-input adm-mono !py-4 !pr-12 !text-base tracking-wide"
        />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 rounded-full adm-dim hover:text-white hover:bg-white/10 transition-colors">
          {show ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
      {caps && (
        <p role="status" className="mt-3 text-sm flex items-center gap-2 text-[color:var(--a-peach)]"><TriangleAlert size={15} /> Caps Lock is on</p>
      )}
    </div>
  );
}
