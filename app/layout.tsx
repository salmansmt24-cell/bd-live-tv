import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BD LIVE TV — Bangladesh Television Hub",
  description: "Discover Bangladesh and international television through official broadcaster players and authorized live streams.",
  applicationName: "BD LIVE TV",
  themeColor: "#060d18",
  openGraph: {
    title: "BD LIVE TV",
    description: "Your channels. One live space.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
