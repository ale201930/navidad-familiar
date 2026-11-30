import type { Metadata, Viewport } from 'next';
import './style.css';

export const metadata: Metadata = {
  title: '🎄 Intercambio Navideño Familiar 🎁',
  description: 'Sorteo secreto, sopa de letras y pistas de regalos para la familia.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Navidad Familiar',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#0a1d16',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="h-full bg-[#07130e] text-[#f7f5ee]">
      <body className="min-h-full flex flex-col font-sans antialiased selection:bg-amber-400 selection:text-emerald-950">
        {children}
      </body>
    </html>
  );
}
