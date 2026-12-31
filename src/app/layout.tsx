import type { Metadata, Viewport } from "next";
import { SerwistProvider } from "./serwist-provider";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { QueryProvider } from "@/components/providers/QueryProvider";

// Served from this site, so the production build needs no access to a font service.
const jakarta = localFont({ src: "./fonts/jakarta-latin.woff2", weight: "200 800", variable: "--font-jakarta", display: "swap" });
const playfair = localFont({ src: "./fonts/playfair-latin.woff2", weight: "400 900", variable: "--font-playfair", display: "swap" });
const amiri = localFont({ src: "./fonts/amiri-arabic.woff2", weight: "400", variable: "--font-amiri", display: "swap", preload: false });

const APP_NAME = "Peregrine Academy";
const APP_DEFAULT_TITLE = "Peregrine Academy | Spoken Arabic";
const APP_TITLE_TEMPLATE = "%s | Peregrine Academy";
const APP_DESCRIPTION = "Learn spoken Emirati Arabic with structured video lessons, quizzes, and progress tracking.";

export const metadata: Metadata = {
  applicationName: APP_NAME,
  title: {
    default: APP_DEFAULT_TITLE,
    template: APP_TITLE_TEMPLATE,
  },
  description: APP_DESCRIPTION,
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Peregrine Academy",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    siteName: APP_NAME,
    title: APP_DEFAULT_TITLE,
    description: APP_DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: APP_DEFAULT_TITLE,
    description: APP_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: "#064E3B",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${playfair.variable} ${amiri.variable}`}>
      <head>
      </head>
      <body>
        <QueryProvider>
          <SerwistProvider swUrl="/serwist/sw.js">{children}</SerwistProvider>
          <Toaster richColors position="top-right" />
        </QueryProvider>
      </body>
    </html>
  );
}
