import type { Metadata } from "next";
import { Cormorant_Garamond, Geist, Noto_Sans_Khmer } from "next/font/google";
import { MotionConfig } from "framer-motion";
import "./globals.css";
import { FESTIVAL_THEME_BOOTSTRAP } from "../config/festivalThemes";
import FestivalDecorations from "./components/FestivalDecorations";
import Experience from "./components/Experience";
import { FestivalThemeProvider } from "./components/FestivalThemeContext";
import { LanguageProvider } from "./components/LanguageContext";
import LanguageSwitcher from "./components/LanguageSwitcher";
import MusicPlayer from "./components/MusicPlayer";
import VisitorAnalytics from "./components/VisitorAnalytics";
import PageTransition from "./components/PageTransition";
import OwnerCredit from "./components/OwnerCredit";
import StoryProvider from "./components/StoryProvider";
import SiteHeader from "./components/SiteHeader";
import { ThemeProvider } from "./components/ThemeContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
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
  preload: false,
});

export const metadata: Metadata = {
  title: "Our Memories | Every Moment, Our Story",
  description:
    "A personal home for the moments, laughter, and memories we cherish together.",
  icons:{apple:"/heart-192.png", icon:"/heart-192.png"},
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
      suppressHydrationWarning
      className={`${geistSans.variable} ${serif.variable} ${khmer.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: FESTIVAL_THEME_BOOTSTRAP }} />
      </head>
      <body className="min-h-full flex flex-col">
        <MotionConfig reducedMotion="user">
          <LanguageProvider>
            <StoryProvider><ThemeProvider>
              <FestivalThemeProvider>
                <div className="relative isolate z-0 flex min-h-full flex-1 flex-col">
                  <div className="relative z-[1] flex flex-1 flex-col">
                  <Experience><FestivalDecorations />
                    <SiteHeader />
                    <LanguageSwitcher />
                    <MusicPlayer /><VisitorAnalytics />
                    <PageTransition>{children}</PageTransition><OwnerCredit /></Experience>
                  </div>
                </div>
              </FestivalThemeProvider>
            </ThemeProvider></StoryProvider>
          </LanguageProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
