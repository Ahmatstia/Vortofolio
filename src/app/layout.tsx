import type { Metadata } from 'next';
import {
  Bricolage_Grotesque,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { HomeLandingModeProvider } from '@/components/providers/HomeLandingModeProvider';
import { cn } from '@/lib/utils';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-bricolage',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://ahmtstia.dev'),
  title: 'Ahmat Setiadi — Portofolio Sistem Cerdas, Web & Mobile',
  description:
    'Mahasiswa Teknik Informatika (Peminatan Sistem Cerdas/AI) — Portofolio 3D Interaktif Web, Mobile & Deep Learning oleh Ahmat Setiadi',
  icons: {
    icon: '/favicon.png',
    apple: '/favicon.png',
  },
  openGraph: {
    title: 'Ahmat Setiadi — Portofolio Sistem Cerdas, Web & Mobile',
    description:
      'Mahasiswa Teknik Informatika (Peminatan Sistem Cerdas/AI) — Portofolio Web, Mobile & AI oleh Ahmat Setiadi',
    url: 'https://ahmtstia.dev',
    siteName: 'Ahmat Setiadi',
    images: [
      {
        url: '/favicon.png',
        width: 1200,
        height: 630,
      },
    ],
    locale: 'id_ID',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ahmat Setiadi — Portofolio',
    description:
      'Mahasiswa Teknik Informatika (Peminatan Sistem Cerdas/AI) — Portofolio Web, Mobile & AI',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={cn(bricolage.variable, jakarta.variable, jetbrains.variable)}
    >
      <body className="bg-[#F4F1EA] text-[#142628] antialiased min-h-screen flex flex-col selection:bg-[#193A3C]/15 selection:text-[#142628]">
        <HomeLandingModeProvider>
          <Header />
          <main className="flex-1 flex flex-col w-full">{children}</main>
        </HomeLandingModeProvider>
      </body>
    </html>
  );
}
