import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PropagandaShield – AI Fake News & Propaganda Detector",
  description:
    "Detect misinformation, political propaganda, and social media manipulation with AI. Built for the Philippines.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
