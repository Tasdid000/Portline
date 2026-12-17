import type { Metadata } from "next";
import { company } from "./company";
import "./globals.css";

export const metadata: Metadata = {
  title: company.name + " — Transport & Logistics",
  description: company.description,
  icons: { icon: "/mark.svg" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
