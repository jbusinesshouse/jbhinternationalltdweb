import Image from "next/image";
import Link from "next/link";
import { LINKS } from "@/lib/constants";

const columns = [
  {
    title: "Buyers",
    links: [
      { href: "/products", label: "All Products" },
      { href: "/orders", label: "Track Orders" },
      { href: "/support", label: "Support" },
    ],
  },
  {
    title: "Sellers",
    links: [
      { href: "/earnings", label: "আয় ও টাকা তোলা" },
      { href: "/product-upload", label: "Upload Product" },
      { href: "/advertise-product", label: "Advertise Product" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: LINKS.termsAndConditions, label: "Terms and Conditions" },
      { href: LINKS.privacyPolicy, label: "Privacy Policy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-10 bg-black text-sm text-white/70">
      <div className="mx-auto grid max-w-[1320px] gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="flex flex-col gap-3">
          <Image
            src="/jbh-logo-white.png"
            alt="JBH International Limited"
            width={180}
            height={52}
            className="h-auto w-[180px]"
          />
          <p className="leading-relaxed">Ahmed Tower, Banani, Dhaka</p>
          <a
            href={LINKS.playStore}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary hover:text-white"
          >
            Get the app on Google Play →
          </a>
        </div>
        {columns.map((col) => (
          <div key={col.title} className="flex flex-col gap-2.5">
            <p className="font-bold text-white">{col.title}</p>
            {col.links.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-white">
                {l.label}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-[13px]">
        © {new Date().getFullYear()} JBH International Limited
      </div>
    </footer>
  );
}
