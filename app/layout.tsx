import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "modern-normalize/modern-normalize.css";
import { Toaster } from "react-hot-toast";
import Layout from "@/components/Layout/Layout";
import AuthProvider from "@/components/AuthProvider/AuthProvider";
import TanStackProvider from "@/components/TanStackProvider/TanStackProvider";
import { JourneyTabProvider } from "@/components/Journey/JourneyTabProvider";

const lato = localFont({
  src: [
    {
      path: "../fonts/Lato-Light.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "../fonts/Lato-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/Lato-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../fonts/Lato-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-lato-source",
  display: "swap",
});

const comfortaa = localFont({
  src: [
    {
      path: "../fonts/Comfortaa-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/Comfortaa-Bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-comfortaa-source",
  display: "swap",
});

interface LayoutProps {
  children: React.ReactNode;
}

export const metadata: Metadata = {
  metadataBase: new URL("https://lehlehka-labs.vercel.app"),

  title: {
    default: "Lehlehka — Your Pregnancy Companion",
    template: "%s | Lehlehka",
  },

  description:
    "Lehlehka is your personal pregnancy companion. Track your baby's development, follow your pregnancy journey, manage daily tasks, and keep a diary of special moments.",

  applicationName: "Lehlehka",

  keywords: [
    "pregnancy tracker",
    "pregnancy app",
    "baby development",
    "pregnancy calendar",
    "pregnancy journal",
    "motherhood",
    "baby growth",
  ],

  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Lehlehka",
    title: "Lehlehka — Your Pregnancy Companion",
    description:
      "Follow your pregnancy journey, track your baby's development, and save every special moment with Lehlehka.",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Lehlehka — Your Pregnancy Companion",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Lehlehka — Your Pregnancy Companion",
    description:
      "Track your pregnancy journey and your baby's development with Lehlehka.",
    images: ["/opengraph-image.png"],
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps) {
  return (
    <html lang="en" className={`${lato.variable} ${comfortaa.variable}`}>
      <body>
        <Toaster position="top-right" />
        <TanStackProvider>
          <JourneyTabProvider>
            <AuthProvider>
              <Layout>{children}</Layout>
            </AuthProvider>
          </JourneyTabProvider>
        </TanStackProvider>
      </body>
    </html>
  );
}
