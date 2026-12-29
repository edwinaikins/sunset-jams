import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.sunsetjams.org"),
  title: "Sunset Jams — JamGrove Entertainment",
  description: "Sunset Jams by JamGrove Entertainment. Vol. 2: The Motherland Experience — Ghana Month, March 2027, Accra.",
  icons: { icon: "/logo.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
