import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CCHC Resource Dashboard",
  description: "Internal resource and project management dashboard for Cobbs Creek Healthcare."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
