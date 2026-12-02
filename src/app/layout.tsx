import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Great_Vibes, Archivo } from "next/font/google";
import { Backdrop } from "@/components/backdrop";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const signature = Great_Vibes({ variable: "--font-signature", subsets: ["latin"], weight: "400" });
const display = Archivo({ variable: "--font-display", subsets: ["latin"], weight: ["800", "900"] });

export const metadata: Metadata = {
  title: "Harbor & Pine SOP Assistant",
  description: "Ask a question, get a short answer taken only from the Harbor & Pine SOPs.",
};

export const viewport: Viewport = { themeColor: "#070b17" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${signature.variable} ${display.variable} h-full antialiased`}>
      <body className="h-full overflow-hidden">
        <Backdrop />
        <div className="relative z-10 h-full">{children}</div>
      </body>
    </html>
  );
}
