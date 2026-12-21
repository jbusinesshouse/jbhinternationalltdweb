import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PixelViewContent } from "@/components/analytics/PixelViewContent";
import { ProductGrid } from "@/components/products/ProductGrid";
import { ProductImageGallery } from "@/components/products/ProductImageGallery";
import { ProductOrderActions } from "@/components/products/ProductOrderActions";
import { jsonLdString } from "@/lib/jsonLd";
import { getAuthSession } from "@/lib/auth";
import { fetchGuestCheckoutEnabled } from "@/lib/guestCheckout";
import { fetchCourierAvailability, orderingBlockedMessage } from "@/lib/courier";
import { BRAND } from "@/lib/constants";
import { appPrice } from "@/lib/labels";
import { fetchProductById, fetchProductFeed } from "@/lib/products";
import { htmlToPlainText, sanitizeDescriptionHtml } from "@/lib/sanitizeHtml";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchProductById(id);
  if (!product) return { title: "Product not found" };

  const mainImage = product.product_images.find((img) => img.is_main) ?? product.product_images[0];
  const summary = `${appPrice(product.price)} per piece (incl. service charge) · MOQ ${product.moq} pieces`;
  return {
    title: product.name,
    description: `${summary}. ${htmlToPlainText(product.description).slice(0, 140)}`,
    openGraph: {
      title: product.name,
      description: summary,
      images: mainImage ? [{ url: mainImage.image_url }] : undefined,
    },
  };
}

/** One white block of the app's product screen (full width on phones, a card on desktop). */
const BLOCK = "mb-2.5 bg-white px-[15px] py-2.5 lg:mb-0 lg:rounded-[14px] lg:border lg:border-card-border lg:p-5";

function Stars({ value, size = 12 }: { value: number; size?: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <svg key={star} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={star <= value ? "text-[#FBBF24]" : "text-[#FBBF24]/20"}>
          <path fill="currentColor" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </span>
  );
}

/** The app's product screen: gallery, price box, store row, variants, description, reviews, related. */
export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = await params;
  const [product, { user, profile }, guestCheckoutEnabled, courierAvailability] = await Promise.all([
    fetchProductById(id),
    getAuthSession(),
    fetchGuestCheckoutEnabled(),
    fetchCourierAvailability(id, { revalidate: 60 }),
  ]);
  if (!product) notFound();

  const images = [...product.product_images].sort((a, b) => (b.is_main ? 1 : 0) - (a.is_main ? 1 : 0));
  const related = product.category_id
    ? (await fetchProductFeed({ categoryId: product.category_id, limit: 7 }))
        .filter((p) => p.id !== product.id)
        .slice(0, 6)
    : [];

  const descriptionHtml = sanitizeDescriptionHtml(product.description);
  const subcategoryName =
    (product as { subcategories?: { name?: string } | null }).subcategories?.name ??
    (product as { selected_category?: string | null }).selected_category ??
    null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: htmlToPlainText(product.description) || product.name,
    image: images.map((img) => img.image_url),
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "BDT",
      availability: "https://schema.org/InStock",
    },
    brand: { "@type": "Brand", name: BRAND.name },
    ...(product.rating.count > 0
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating.average, reviewCount: product.rating.count } }
      : {}),
  };

  return (
    <div className="mx-auto max-w-[1320px] pb-24 lg:px-6 lg:py-6 lg:pb-10">
      <PixelViewContent id={product.id} name={product.name} price={Number(product.price)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-6 xl:grid-cols-[540px_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-[88px]">
          <ProductImageGallery images={images} productName={product.name} />
        </div>

        <div className="flex flex-col lg:gap-4">
          {/* Price, title, category, rating */}
          <section className={BLOCK}>
            <div className="mb-2.5 rounded-lg bg-[#f1f1f1] p-[15px]">
              <p className="mb-1 text-xl font-semibold text-[#111827]">{appPrice(product.price)}</p>
              <p className="mt-0.5 text-xs text-[#9CA3AF]">incl. service charge</p>
              <p className="text-[13px] text-[#111827]">Min. order {product.moq} pieces</p>
            </div>

            <h1 className="mb-2 text-sm font-medium leading-5 text-[#111827] lg:text-lg lg:leading-7">{product.name}</h1>

            {(product.categories?.name || subcategoryName) && (
              <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                {product.categories?.name && (
                  <Link
                    href={`/products?category=${product.category_id}`}
                    className="rounded-lg bg-[#111827] px-2.5 py-[5px] text-[11px] font-bold capitalize tracking-[0.2px] text-white"
                  >
                    {product.categories.name}
                  </Link>
                )}
                {product.categories?.name && subcategoryName && (
                  <span aria-hidden="true" className="mx-px text-sm font-semibold text-[#9CA3AF]">›</span>
                )}
                {subcategoryName && (
                  <span className="rounded-lg border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-[5px] text-[11px] font-bold capitalize tracking-[0.2px] text-[#c2410c]">
                    {subcategoryName}
                  </span>
                )}
              </div>
            )}

            {product.rating.count > 0 && (
              <p className="flex items-center gap-1 text-xs text-[#9c9c9c]">
                {product.rating.average.toFixed(1)} ({product.rating.count})
                <Stars value={1} size={13} />
              </p>
            )}
          </section>

          {/* Store row: the whole row opens the store. */}
          {product.seller && (
            <Link href={`/store/${product.seller.id}`} className={`${BLOCK} flex items-center !py-3 hover:bg-[#fafafa]`}>
              <span className="relative mr-2.5 grid h-[45px] w-[45px] shrink-0 place-items-center overflow-hidden rounded border border-[#f1f1f1] bg-surface text-lg font-bold text-[#6b7280]">
                {product.seller.avatar_url ? (
                  <Image src={product.seller.avatar_url} alt="" fill className="object-cover" sizes="45px" />
                ) : (
                  product.seller.store_name.charAt(0).toUpperCase()
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="mb-[5px] block truncate font-semibold text-[#111827]">{product.seller.store_name || "Unknown Seller"}</span>
                <span className="flex items-center text-xs text-[#126de4]">
                  Visit Store
                  <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="ml-[5px] text-[#111827]">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </span>
              </span>
            </Link>
          )}

          <ProductOrderActions
            product={{
              id: product.id,
              name: product.name,
              price: String(product.price),
              moq: product.moq,
              seller_id: product.seller_id,
              product_images: product.product_images,
            }}
            productVariants={product.product_variants}
            userId={user?.id ?? null}
            buyerProfile={profile ? { store_type: profile.store_type, status: profile.status } : null}
            guestCheckoutEnabled={!user && guestCheckoutEnabled}
            orderingBlocked={orderingBlockedMessage(courierAvailability)}
          />
        </div>
      </div>

      <div className="lg:mt-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
        <section className={BLOCK}>
          <h2 className="mb-2.5 text-[15px] font-semibold text-[#111827]">Product Description</h2>
          <div className="rounded-lg bg-[#f1f1f1] p-[15px]">
            {descriptionHtml ? (
              <div
                className="prose prose-sm max-w-none text-sm leading-relaxed [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc"
                dangerouslySetInnerHTML={{ __html: descriptionHtml }}
              />
            ) : (
              <p className="text-sm text-[#888]">No description.</p>
            )}
          </div>
        </section>

        <section className={BLOCK}>
          <h2 className="mb-2.5 text-[15px] font-semibold text-[#111827]">
            Reviews{product.rating.count > 0 ? ` (${product.rating.count})` : ""}
          </h2>
          {product.reviews.length === 0 ? (
            <p className="py-2 text-[13px] text-[#888]">No reviews yet.</p>
          ) : (
            <ul className="flex flex-col">
              {product.reviews.map((r) => {
                const buyer = (r as { buyer?: { full_name?: string | null; avatar_url?: string | null } }).buyer;
                const reviewImages = ((r as { image_urls?: string[] }).image_urls ?? []).slice(0, 6);
                const createdAt = (r as { created_at?: string }).created_at;
                return (
                  <li key={r.id} className="border-b border-[#f0f0f0] py-3 last:border-b-0">
                    <div className="mb-1.5 flex items-center">
                      <span className="relative mr-2 h-7 w-7 shrink-0 overflow-hidden rounded-full bg-[#eee]">
                        {buyer?.avatar_url && <Image src={buyer.avatar_url} alt="" fill className="object-cover" sizes="28px" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-semibold text-[#111]">{buyer?.full_name || "Buyer"}</span>
                        <Stars value={r.rating} />
                      </span>
                      {createdAt && (
                        <span className="text-[11px] text-[#999]">{new Date(createdAt).toLocaleDateString("en-GB")}</span>
                      )}
                    </div>
                    {r.comment && <p className="text-[13px] leading-[19px] text-[#444]">{r.comment}</p>}
                    {reviewImages.length > 0 && (
                      <div className="mt-2 flex gap-2 overflow-x-auto">
                        {reviewImages.map((src) => (
                          <a key={src} href={src} target="_blank" rel="noreferrer" className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#eee]">
                            <Image src={src} alt="Review photo" fill className="object-cover" sizes="64px" />
                          </a>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {related.length > 0 && (
        <section className="px-[15px] pt-2.5 lg:mt-6 lg:px-0">
          <h2 className="mb-3 text-base font-semibold text-[#111827]">Related products</h2>
          <ProductGrid products={related} columns={2} />
        </section>
      )}
    </div>
  );
}
