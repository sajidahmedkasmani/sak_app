import type { ReactNode } from "react";

export type F = {
  name: string; label: string;
  kind?: "text" | "number" | "area" | "select" | "check";
  options?: [string, string][]; placeholder?: string; hint?: string; wide?: boolean; required?: boolean;
};

export function FieldBy({ f, value }: { f: F; value?: any }) {
  const wrap = f.wide ? "sm:col-span-2" : "";
  if (f.kind === "check") {
    return (
      <label className={`flex items-center gap-3 pt-8 font-medium cursor-pointer ${wrap}`}>
        <input type="checkbox" name={f.name} defaultChecked={!!value} className="adm-check" /> {f.label}
      </label>
    );
  }
  return (
    <label className={`block ${wrap}`}>
      <span className="flex items-center justify-between gap-3 mb-2">
        <span className="text-sm font-semibold">{f.label}</span>
        <code className="adm-col">{f.name}</code>
      </span>
      {f.kind === "area" ? (
        <textarea name={f.name} defaultValue={value ?? ""} placeholder={f.placeholder} required={f.required} rows={3} className="adm-input resize-y" />
      ) : f.kind === "select" ? (
        <select name={f.name} defaultValue={value ?? f.options?.[0]?.[0]} className="adm-input">
          {f.options?.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      ) : (
        <input type={f.kind === "number" ? "number" : "text"} name={f.name} defaultValue={value ?? (f.kind === "number" ? 0 : "")} placeholder={f.placeholder} required={f.required} className="adm-input" />
      )}
      {f.hint && <span className="block text-xs adm-dim mt-2 leading-relaxed">{f.hint}</span>}
    </label>
  );
}

export const Field = ({ label, name, defaultValue, ...r }: { label: string; name: string; defaultValue?: any; placeholder?: string; hint?: string; wide?: boolean; required?: boolean; kind?: F["kind"] }) =>
  <FieldBy f={{ name, label, ...r }} value={defaultValue} />;

export function Save({ children }: { children: ReactNode }) {
  return <button type="submit" className="adm-btn adm-btn-primary">{children}</button>;
}

export function Card({ title, note, children, delay = 0 }: { title: string; note?: string; children: ReactNode; delay?: number }) {
  return (
    <section className="adm-glass adm-in p-6 md:p-8" style={{ ["--d" as any]: `${delay}s` }}>
      <h2 className="pf-display font-bold text-2xl">{title}</h2>
      {note && <p className="adm-dim mt-1.5 max-w-xl leading-relaxed">{note}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}
