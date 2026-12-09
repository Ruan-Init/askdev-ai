import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "AskDev AI — AI Chat Demo",
  description:
    "AskDev AI is a demo AI chat interface for developers. It streams answers token by token, saves conversations in the browser, and works without any API key.",
  openGraph: {
    title: "AskDev AI — AI Chat Demo",
    description:
      "AskDev AI is a demo AI chat interface for developers. It streams answers token by token, saves conversations in the browser, and works without any API key.",
    type: "website",
    url: "https://askdev-ai.vercel.app",
    images: [
      {
        url: "https://askdev-ai.vercel.app/og-image.png",
        width: 1200,
        height: 630,
        alt: "AskDev AI — AI Chat Demo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AskDev AI — AI Chat Demo",
    description:
      "AskDev AI is a demo AI chat interface for developers. It streams answers token by token, saves conversations in the browser, and works without any API key.",
    images: ["https://askdev-ai.vercel.app/og-image.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetBrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
