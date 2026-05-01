import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Toaster } from "@/components/ui/sonner";
import ClientWrapper from "@/components/client-wrapper";

export const metadata: Metadata = {
  title: "ISTA Hub | Votre Campus Connecté",
  description: "Plateforme SaaS nouvelle génération pour les étudiants de l'ISTA Kasba Tadla",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="antialiased min-h-screen flex flex-col bg-white text-[#0F172A]">
        <ClientWrapper>
          <main className="flex-1 flex flex-col">
            {children}
          </main>
          <Toaster position="bottom-right" richColors closeButton />
        </ClientWrapper>
      </body>
    </html>
  );
}
