import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Ветеран-Право | Юридичний довідник пільг та послуг",
  description: "Єдиний інформаційний портал соціальних гарантій, пільг та процедур для українських ветеранів та їхніх сімей.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk" className={`${inter.variable}`}>
      <body className="flex flex-col min-h-screen bg-background text-foreground antialiased selection:bg-primary selection:text-white">
        {/* Navigation Header */}
        <header className="sticky top-0 z-50 w-full border-b border-card-border glass">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2 focus:outline-none focus:ring-2 focus:ring-primary rounded-lg p-1">
              <ShieldCheck className="h-6 w-6 text-primary-light" />
              <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                Ветеран-Право
              </span>
            </Link>
            <nav className="flex items-center space-x-6">
              <Link href="/benefits" className="text-sm text-zinc-400 hover:text-white transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary rounded-md px-2 py-1">
                Всі пільги
              </Link>
              <button className="px-4 py-1.5 text-xs font-semibold text-zinc-950 bg-accent hover:bg-accent-hover transition-colors rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background">
                Увійти з Дія
              </button>
            </nav>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-grow container mx-auto px-4 py-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-card-border bg-zinc-950/80 py-8">
          <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between text-sm text-zinc-500">
            <div className="mb-4 md:mb-0">
              <p>&copy; {new Date().getFullYear()} Ветеран-Право. Всі права захищено.</p>
              <p className="text-xs text-zinc-600 mt-1">
                Проєкт розроблено на основі Харківського довідника для ветеранів.
              </p>
            </div>
            <div className="flex space-x-4">
              <a href="#" className="hover:text-zinc-400">Конфіденційність</a>
              <a href="#" className="hover:text-zinc-400">Умови використання</a>
              <a href="#" className="hover:text-zinc-400">Підтримка</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
