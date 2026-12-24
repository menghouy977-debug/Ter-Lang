import type { Metadata } from "next";
import { Cormorant_Garamond, Geist, Geist_Mono, Noto_Sans_Khmer } from "next/font/google";
import { MotionConfig } from "framer-motion";
import "./globals.css";
import { LanguageProvider } from "./components/LanguageContext";
import LanguageSwitcher from "./components/LanguageSwitcher";
import SiteHeader from "./components/SiteHeader";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const serif = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const khmer = Noto_Sans_Khmer({
  variable: "--font-khmer",
  subsets: ["khmer"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Our Memories | Every Moment, Our Story",
  description:
    "A personal home for the moments, laughter, and memories we cherish together.",
  openGraph: {
    title: "Our Memories",
    description: "Every Moment, Our Story.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="km"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} ${serif.variable} ${khmer.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <MotionConfig reducedMotion="user">
          <LanguageProvider>
            <SiteHeader />
            <LanguageSwitcher />
            {children}
          </LanguageProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
