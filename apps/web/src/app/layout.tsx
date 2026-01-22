// src/app/layout.tsx
import "./globals.css";
import Footer from "@/components/layout/Footer";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Toaster } from "react-hot-toast";
import { Providers } from "./providers";
import GoogleMapsScript from "@/components/GoogleMapsScript";
import Header from "@/components/layout/Header";
import Script from "next/script";
import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://flatsharekaro.in"),
  title: {
    default: "FlatShare - Find Your Perfect Shared Home",
    template: "%s | FlatShare",
  },
  description:
    "Discover verified roommates and shared apartments near you. FlatShare helps you find safe, affordable, and like-minded flatmates in your city.",
  keywords: [
    "flatshare",
    "roommates",
    "shared apartment",
    "find roommates",
    "PG",
    "shared flat",
    "flatshare India",
    "room for rent",
    "co-living",
  ],
  authors: [{ name: "FlatShare Team" }],
  creator: "FlatShare",
  publisher: "FlatShare",
  openGraph: {
    type: "website",
    url: "https://flatsharekaro.in",
    title: "FlatShare - Find Your Perfect Shared Home",
    description:
      "Find roommates and shared apartments easily with FlatShare. Connect with like-minded people and share your perfect home.",
    siteName: "FlatShare",
    images: [
      {
        url: "https://flatsharekaro.in/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "FlatShare - Find Your Perfect Shared Home",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@flatsharekaro",
    title: "FlatShare - Find Your Perfect Shared Home",
    description:
      "Find verified roommates and shared apartments in your city with FlatShare.",
    images: ["https://flatsharekaro.in/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  alternates: {
    canonical: "https://flatsharekaro.in",
  },
  category: "Real Estate / Roommate Finder",
  other: {
    fast2sms: "IMI8it1uZgJgDSdHmQwwqSTi0v6SUnCO",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Preconnect and fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />

        {/* Favicon and theme color */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <meta name="theme-color" content="#7065F0" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />

        {/* Google Site Verification */}
        <meta
          name="google-site-verification"
          content="Xg4oMMPLY13EUYDjtwvyKF5EKhFWL7KtmM5X6jEbb_g"
        />

        {/* JSON-LD Structured Data for SEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "FlatShare",
              url: "https://flatsharekaro.in",
              logo: "https://flatsharekaro.in/logo.png",
              sameAs: [
                "https://twitter.com/flatsharekaro",
                "https://www.linkedin.com/company/flatsharekaro",
              ],
              description:
                "FlatShare helps you find your ideal roommates and shared flats with verified listings and trusted users.",
            }),
          }}
        />
      </head>

      <body className="text-gray-900">
        {/* ✅ Google Analytics / Ads Tag */}
        <Script
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtag/js?id=AW-17620718309"
        />
        <Script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'AW-17620718309');
            `,
          }}
        />

        {/* Google Maps Loader */}
        <GoogleMapsScript />

        {/* App UI */}
        <Providers>
          <Header />
          {children}
          <Footer />
          <Toaster position="top-right" />
        </Providers>
      </body>
    </html>
  );
}
