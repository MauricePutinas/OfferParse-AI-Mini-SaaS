import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OfferParse AI – Anfragen automatisch strukturieren',
  description:
    'Verwandeln Sie Angebotsanfragen, E-Mails und Rohtexte automatisch in strukturierte Angebotsdaten. Für Handwerk, Produktion, Einkauf und Vertrieb.',
  applicationName: 'OfferParse AI',
  authors: [{ name: 'OfferParse AI' }],
  keywords: ['Angebot', 'Anfrage', 'Parser', 'Vertrieb', 'Einkauf', 'Handwerk', 'SaaS'],
};

export const viewport = {
  themeColor: '#070b12',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" suppressHydrationWarning>
      <body className="font-sans min-h-screen">{children}</body>
    </html>
  );
}
