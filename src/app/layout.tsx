import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import QuickExitButton from "@/components/QuickExitButton";
import OfflineSyncBanner from "@/components/OfflineSyncBanner";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Lunar Haven | 3D Mental Health & Helpline Sanctuary",
  description:
    "Interactive 3D Moonlit Mental Health Sanctuary & Emergency Helpline Directory for VTU Topic 43. Features 24/7 verified helplines, PHQ-9 & GAD-7 clinical screening, box breathing, and offline PWA access.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                  navigator.serviceWorker.register('/sw.js').catch(err => {
                    console.log('SW registration skipped:', err);
                  });
                });
              }
            `,
          }}
        />
      </head>
      <body className={`${inter.variable} font-sans antialiased flex flex-col min-h-screen text-slate-100 selection:bg-amber-500 selection:text-slate-950 relative bg-slate-950`}>
        {/* Full-Bleed Glowing Moon & Blossoms Whole Background */}
        <div className="fixed inset-0 -z-50 w-full h-full overflow-hidden pointer-events-none select-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/moon-bg.jpg"
            alt="Lunar Sanctuary Full Background"
            className="w-full h-full object-cover object-center transform scale-[1.02] filter contrast-[1.04]"
          />
          {/* Subtle twilight atmosphere overlay for optimal contrast and readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/45 to-slate-950/85 pointer-events-none" />
        </div>

        {/* Network & Offline Cache Notification */}
        <OfflineSyncBanner />

        {/* Global Floating Glass Navigation Bar */}
        <Navbar />

        {/* Main Content Area - Full bleed edge-to-edge */}
        <main className="flex-1 w-full flex flex-col">
          {children}
        </main>

        {/* Global Floating Quick Exit Panic Button */}
        <QuickExitButton redirectUrl="https://www.google.com" />

        {/* Global Footer */}
        <Footer />
      </body>
    </html>
  );
}
