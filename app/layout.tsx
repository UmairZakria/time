import type { Metadata } from "next";
// import { Geist, Geist_Mono } from "next/font/google";
import { Poppins, Comfortaa,Orbitron } from "next/font/google";

import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const comfortaa = Comfortaa({
  variable: "--font-comfortaa",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});


export const metadata: Metadata = {
  title: {
    default: "USA Time & Weather — Live US Time Zones, Current Times & Weather by State",
    template: "%s | USA Time & Weather",
  },
  description: "Check the current local time and weather across all US states and time zones. Interactive USA time zone map, state-by-state clocks, live weather conditions, and time zone converter.",
  keywords: [
    "US time zones",
    "USA time now",
    "current time United States",
    "US weather by state",
    "American time zones map",
    "EST CST MST PST time now",
    "US time zone converter",
    "live weather USA",
    "state clocks USA",
    "United States time",
    "what time is it in California",
    "New York current time",
    "Texas weather now",
    "Florida local time",
    "US time zone map interactive",
  ],
  authors: [{ name: "Umair Lab", url: "https://umairlab.com" }],
  creator: "Umair Lab",
  publisher: "Umair Lab",
  metadataBase: new URL("https://usatimeandweather.com"),
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "USA Time & Weather",
    title: "USA Time & Weather — Live US Time Zones & Weather by State",
    description: "Interactive US time zone dashboard. View current local time and live weather conditions for every US state. Explore the time zone map, convert time zones, and track sunrise/sunset.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "USA Time & Weather",
    description: "Live US time zones and weather — interactive dashboard with state-by-state clocks.",
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${comfortaa.variable} ${orbitron.variable} h-full antialiased `}
    >
      <head>
  
        <link rel="preconnect" href="https://cdn.pixabay.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://cdn.pixabay.com" />
        <link rel="preconnect" href="https://pixabay.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
