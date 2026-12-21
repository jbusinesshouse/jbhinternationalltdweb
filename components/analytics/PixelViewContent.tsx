"use client";

import { useEffect } from "react";
import { trackPixel } from "@/lib/metaPixel";

/** Records a ViewContent event for a product page. */
export function PixelViewContent({ id, name, price }: { id: string; name: string; price: number }) {
  useEffect(() => {
    trackPixel("ViewContent", {
      content_type: "product",
      content_ids: [id],
      content_name: name,
      value: price,
      currency: "BDT",
    });
  }, [id, name, price]);

  return null;
}
