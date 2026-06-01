import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MCP App + NextSignal + WorkOS",
  description: "Starter MCP App server using Manufact, NextSignal, and WorkOS AuthKit.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
