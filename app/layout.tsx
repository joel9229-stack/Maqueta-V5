import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SneakerLab Control",
  description: "Sitio control para experimento A/B de ecommerce de calzado",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
