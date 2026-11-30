import "./globals.css";
import type { ReactNode } from "react";

// The <html> and <body> tags live in app/[locale]/layout.tsx so each language
// gets the correct lang attribute. This root layout only passes children through.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
