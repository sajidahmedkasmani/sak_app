"use client";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";

const ytId = (u: string) => u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/)?.[1];

function Slide({ item }: { item: any }) {
  const [play, setPlay] = useState(false);
  const yt = item.type === "video" ? ytId(item.src) : undefined;

  return (
    <figure className="snap-center shrink-0 w-[78vw] sm:w-[340px] aspect-[4/5] rounded-3xl overflow-hidden relative bg-white/10 group">
      {item.type === "video" ? (
        yt ? (
          play ? (
            <iframe className="absolute inset-0 w-full h-full" src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`} title={item.caption || "Video"} allow="autoplay; encrypted-media; fullscreen" allowFullScreen />
          ) : (
            <button onClick={() => setPlay(true)} className="absolute inset-0 w-full h-full" aria-label={`Play ${item.caption || "video"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`https://img.youtube.com/vi/${yt}/hqdefault.jpg`} alt="" className="w-full h-full object-cover" />
              <span className="absolute inset-0 flex items-center justify-center"><span className="w-16 h-16 rounded-full bg-white text-[color:var(--ink)] flex items-center justify-center transition-transform group-hover:scale-110"><Play size={26} fill="currentColor" /></span></span>
            </button>
          )
        ) : (
          <video src={item.src} controls playsInline preload="metadata" loop muted className="absolute inset-0 w-full h-full object-cover" />
        )
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.src} alt={item.caption || "Gallery image"} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
      )}
      {item.caption && !play && (
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 p-5 pt-16 bg-gradient-to-t from-black/70 to-transparent text-white font-medium">{item.caption}</figcaption>
      )}
    </figure>
  );
}

export default function Gallery({ items }: { items: any[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  const onScroll = () => {
    const el = track.current; if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
  };
  const go = (dir: number) => {
    const el = track.current; if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 420), behavior: "smooth" });
  };

  return (
    <section id="gallery" className="pf-ink-bg pf-grain relative py-24 md:py-36 overflow-hidden">
      <div className="relative max-w-6xl mx-auto px-6 flex items-end justify-between gap-6">
        <h2 className="pf-display font-extrabold text-5xl md:text-7xl leading-[0.98]">Moments &amp; <br className="hidden md:block" />behind the scenes.</h2>
        <div className="hidden sm:flex gap-2">
          {[-1, 1].map((d) => (
            <button key={d} onClick={() => go(d)} aria-label={d < 0 ? "Previous" : "Next"} className="pf-btn w-12 h-12 rounded-full border border-white/25 flex items-center justify-center hover:bg-white hover:text-[color:var(--ink)]">
              {d < 0 ? <ChevronLeft size={22} /> : <ChevronRight size={22} />}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <p className="relative max-w-6xl mx-auto px-6 mt-12 pf-dim">Photos and videos will show up here soon.</p>
      ) : (
        <>
          <div ref={track} onScroll={onScroll} tabIndex={0} aria-label="Gallery" className="relative pf-noscroll mt-14 flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory scroll-px-6 px-6 md:px-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]">
            {items.map((it) => <Slide key={it.id} item={it} />)}
          </div>
          <div className="relative max-w-6xl mx-auto px-6 mt-8">
            <div className="h-0.5 rounded-full bg-white/15 overflow-hidden"><div className="h-full bg-[color:var(--sand)] transition-[width] duration-200" style={{ width: `${Math.max(progress * 100, 8)}%` }} /></div>
          </div>
        </>
      )}
    </section>
  );
}
