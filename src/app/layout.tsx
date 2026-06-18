import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Apna TV — Control Panel",
  description: "OTA updates, device activation & licensing for Apna TV",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
