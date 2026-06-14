import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "ChainVote — Blockchain Voting System",
  description: "Decentralized on-chain voting powered by Ethereum smart contracts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.className}>
      <body style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <Navbar />
        <main style={{ flex: 1 }}>{children}</main>
        <footer style={{
          borderTop: "1px solid var(--border)",
          background: "var(--bg-surface)",
          color: "var(--text-muted)",
          textAlign: "center",
          padding: "1.25rem",
          fontSize: "0.8rem",
        }}>
          ChainVote &copy; {new Date().getFullYear()} &mdash; Built with Ethereum &amp; Next.js
        </footer>
      </body>
    </html>
  );
}
