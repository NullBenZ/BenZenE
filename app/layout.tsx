import type { Metadata } from "next";
import { DM_Mono, Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import { site } from "./site";

const body = Hanken_Grotesk({
  variable: "--font-body-family",
  subsets: ["latin"],
  weight: "variable",
});

const mono = DM_Mono({
  variable: "--font-mono-family",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const title = "Shakti Singh — Developer Portfolio";
const description =
  "Explore Shakti Singh’s projects, including Eidolon for Hyprland, programming skills and interest in cybersecurity.";

export const metadata: Metadata = {
  title,
  description,
  metadataBase: site,
  alternates: site && { canonical: "/" },
  openGraph: {
    title,
    description,
    type: "website",
    url: site,
    images: [
      {
        url: "/window-social.png",
        width: 1200,
        height: 630,
        alt: "Shakti’s illustrated attic window overlooking the rooftops",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/window-social.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${body.variable} ${mono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
              if (localStorage.getItem("benzene-theme") === "dark") {
                document.documentElement.dataset.theme = "dark";
              }
            } catch {}`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
