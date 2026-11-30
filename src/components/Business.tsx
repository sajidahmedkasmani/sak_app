import { ArrowUpRight } from "lucide-react";
import Reveal from "./Reveal";
import type { ProductItem } from "@/lib/feeds";

export default function Business({ business, products, index, tone }: { business: any; products: ProductItem[]; index: number; tone: "paper" | "white" }) {
  if (!business) return null;
  const live = !!business.feed_url;

  return (
    <section id={index === 1 ? "ventures" : undefined} className={`px-6 py-24 md:py-32 ${tone === "white" ? "pf-surface border-y pf-line" : ""}`}>
      <div className="max-w-6xl mx-auto">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest pf-accent">Business {String(index).padStart(2, "0")}</p>
            <h2 className="pf-display font-extrabold text-5xl md:text-7xl leading-[0.98] mt-3">{business.name}</h2>
            {business.tagline && <p className="pf-muted text-lg md:text-xl mt-5">{business.tagline}</p>}
          </div>
          {business.url && (
            <a href={business.url} target="_blank" rel="noopener noreferrer" className="pf-btn pf-ink-bg font-semibold px-7 py-3.5 rounded-full inline-flex items-center gap-2 self-start md:self-auto">
              Visit store <ArrowUpRight size={18} />
            </a>
          )}
        </Reveal>

        <div className="mt-14 flex items-center gap-3 text-sm font-semibold">
          <span>Latest products</span>
          {live && <span className="inline-flex items-center gap-2 rounded-full pf-soft-bg pf-accent px-3 py-1"><span className="w-1.5 h-1.5 rounded-full bg-[color:var(--accent)]" /> Live from the store</span>}
        </div>

        {products.length === 0 ? (
          <p className="pf-muted mt-6">Products are on the way. Visit the store in the meantime.</p>
        ) : (
          <ul className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map((p, i) => {
              const card = (
                <>
                  <div className="aspect-square rounded-2xl overflow-hidden pf-paper relative">
                    {p.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.image} alt={p.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    ) : (
                      <span className="pf-display absolute inset-0 flex items-center justify-center text-6xl font-extrabold text-[color:var(--line)]">{p.name[0]}</span>
                    )}
                  </div>
                  <h3 className="font-semibold mt-4 leading-snug line-clamp-2">{p.name}</h3>
                  {p.price && <p className="pf-accent font-bold mt-1">{p.price}</p>}
                </>
              );
              return (
                <li key={p.name + i}>
                  <Reveal delay={i * 0.07}>
                    {p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer" className="group block">{card}</a> : <div className="group">{card}</div>}
                  </Reveal>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
