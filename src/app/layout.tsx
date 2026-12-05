import type { Metadata } from "next";
import "./globals.css";
import ServiceWorkerRegistration from "@/components/ServiceWorkerRegistration";

export const metadata: Metadata = {
  title: "Memorial – Sistema de Gestão Operacional",
  description:
    "Sistema de gestão, execução e fiscalização das rotinas operacionais do Memorial das Vítimas dos Conflitos Políticos",
  openGraph: {
    title: "Memorial – Sistema de Gestão Operacional",
    description:
      "Sistema de gestão, execução e fiscalização das rotinas operacionais do Memorial das Vítimas dos Conflitos Políticos",
    type: "website",
    locale: "pt_PT",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#1e3a8a" />
        <meta
          name="apple-mobile-web-app-capable"
          content="yes"
        />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="default"
        />
        <meta
          name="apple-mobile-web-app-title"
          content="Memorial Operacional"
        />
        <meta
          name="mobile-web-app-capable"
          content="yes"
        />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
      </head>
      <body className="min-h-screen antialiased">
        <ServiceWorkerRegistration />
        {children}
      </body>
    </html>
  );
}
