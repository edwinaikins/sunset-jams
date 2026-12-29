import type { Metadata } from "next";
import { CartProvider } from "@/components/v2/cart";
import V2Header from "@/components/v2/V2Header";

export const metadata: Metadata = {
  title: "Tickets & merch — The Motherland Experience (preview)",
  robots: { index: false, follow: false },
};

export default function V2Layout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <div className="ml v2">
        <div className="ml-bg" aria-hidden="true" />
        <div className="v2-kente" aria-hidden="true" />
        <div className="v2-preview">Preview · sample prices and stock · test payments only — nobody is charged</div>
        <V2Header />
        <div className="v2-body">{children}</div>
        <footer className="v2-foot">
          <p>JamGrove Entertainment · Sunset Jams Vol. 2 · Tickets are non-transferable once checked in.</p>
        </footer>
      </div>
    </CartProvider>
  );
}
