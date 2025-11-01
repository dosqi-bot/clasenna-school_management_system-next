import type { Metadata } from "next";
import "../styles/globals.css";

export const metadata: Metadata = {
  title: "School Management System",
  description: "A modern dashboard for school data management",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 antialiased">{children}</body>
    </html>
  );
}
