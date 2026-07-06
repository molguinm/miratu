import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Miratú — Vive Santiago",
  description:
    "Asistente para descubrir arte, música, patrimonio, oficios, sabores y naturaleza en Santiago de Chile y sus alrededores.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
