"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const IMAGES = ["/market/market-img-1.jpg", "/market/market-img-2.jpg", "/market/market-img-3.jpg", "/market/market-img-4.jpg"];

/** Width of one slide: the whole track on phones, half of it on desktop. */
const slideWidth = (track: HTMLElement) => track.firstElementChild?.clientWidth || track.clientWidth;

/**
 * The app's market photo carousel: auto-advances every 4 s, swipeable, dots below.
 * The images carry text, so they are never cropped: one at a time on phones, two side by side on desktop.
 */
export function MarketBanner() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const width = slideWidth(track);
      const positions = Math.round((track.scrollWidth - track.clientWidth) / width) + 1;
      const next = (Math.round(track.scrollLeft / width) + 1) % positions;
      track.scrollTo({ left: next * width, behavior: "smooth" });
    }, 4000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="relative aspect-[1268/832] overflow-hidden rounded-[10px] bg-[#E8F4F8] lg:aspect-[2536/832]">
      <div
        ref={trackRef}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / slideWidth(e.currentTarget)))}
        className="scrollbar-hide flex h-full snap-x snap-mandatory overflow-x-auto"
      >
        {IMAGES.map((src, i) => (
          <div key={src} className="relative h-full w-full shrink-0 snap-start lg:w-1/2">
            <Image src={src} alt="" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 520px" priority={i === 0} />
          </div>
        ))}
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-2.5 flex justify-center gap-1.5">
        {IMAGES.map((src, i) => (
          <span
            key={src}
            className={`h-2 w-2 rounded-full ${i === index ? "bg-white" : "bg-white/45"} ${i === IMAGES.length - 1 ? "lg:hidden" : ""}`}
          />
        ))}
      </div>
    </div>
  );
}
