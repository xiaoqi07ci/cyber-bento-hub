import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/core/providers/Providers";

export const metadata: Metadata = {
  title: "Cyber Bento OS",
  description:
    "An AI-powered browser operating system. Manage productivity, development, knowledge, and AI interactions from one intelligent cyberpunk interface.",
  keywords: [
    "browser os",
    "dashboard",
    "productivity",
    "ai assistant",
    "developer tools",
    "cyberpunk",
  ],
  authors: [{ name: "Cyber Bento OS" }],
  openGraph: {
    title: "Cyber Bento OS",
    description: "Your AI-powered browser operating system",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#060608",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
