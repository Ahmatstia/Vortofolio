import { AboutView } from '@/components/sections/AboutView';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tentang — Ahmat Setiadi',
  description:
    'Biografi, rekam jejak pendidikan, dan keahlian teknis Ahmat Setiadi dalam Sistem Cerdas (AI), Mobile, dan Web.',
};

export default function AboutPage() {
  return <AboutView />;
}
