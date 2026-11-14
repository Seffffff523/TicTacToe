import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yousef's Tic-Tac-Toe",
  description: "A themed two-player Tic-Tac-Toe built with React and Next.js.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
