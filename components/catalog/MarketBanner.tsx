"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const IMAGES = ["/market/market-img-1.jpg", "/market/market-img-2.jpg", "/market/market-img-3.jpg", "/market/market-img-4.jpg"];

/** The app's market photo carousel shown to wholesale sellers: auto-advances every 4 s, swipeable, dots below. */
export function MarketBanner() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const next = (Math.round(track.scrollLeft / track.clientWidth) + 1) % IMAGES.length;
      track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
    }, 4000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="relative aspect-[1268/832] overflow-hidden rounded-[10px] bg-[#E8F4F8] lg:aspect-[1268/400]">
      <div
        ref={trackRef}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="scrollbar-hide flex h-full snap-x snap-mandatory overflow-x-auto"
      >
        {IMAGES.map((src, i) => (
          <div key={src} className="relative h-full w-full shrink-0 snap-center">
            <Image src={src} alt="" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 1000px" priority={i === 0} />
          </div>
        ))}
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-2.5 flex justify-center gap-1.5">
        {IMAGES.map((src, i) => (
          <span key={src} className={`h-2 w-2 rounded-full ${i === index ? "bg-white" : "bg-white/45"}`} />
        ))}
      </div>
    </div>
  );
}
