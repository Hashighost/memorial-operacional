import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Memorial – Sistema de Gestão Operacional",
  description:
    "Sistema de gestão, execução e fiscalização das rotinas operacionais do Memorial das Vítimas dos Conflitos Políticos",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
