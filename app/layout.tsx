import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BD Live TV — Watch Bangladesh TV Online",
  description: "A directory for authorized Bangladesh live television streams.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
