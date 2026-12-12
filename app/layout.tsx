import type { Metadata } from "next";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ansh · Video Editor & Motion Designer",
  description:
    "Retention-driven short-form video editing, podcast reels, real estate showcases, and custom motion graphics crafted frame by frame.",
  openGraph: {
    title: "Ansh · Video Editor & Motion Designer",
    description:
      "Interactive reel showcase featuring retention cuts, custom motion graphics, sound design, and raw-to-master transformations.",
    type: "website",
    images: ["/images/ap-logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Fira+Code:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-[#F4EFE6] text-[#1B1716] selection:bg-[#8C1D35] selection:text-white min-h-screen">
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
