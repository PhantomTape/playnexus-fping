import "./globals.css";
import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Play Nexus fping",
  description:
    "Pulse-grid latency scanner that turns ping results into a living heartbeat field.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-black text-slate-50 font-pulse antialiased">
        {children}
      </body>
    </html>
  );
}


