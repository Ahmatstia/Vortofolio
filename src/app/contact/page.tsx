import { ContactView } from '@/components/sections/ContactView';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kontak — Ahmat Setiadi',
  description:
    'Hubungi Ahmat Setiadi untuk rekrutmen magang/full-time, proyek aplikasi Mobile & Web, atau kolaborasi riset AI.',
};

export default function ContactPage() {
  return <ContactView />;
}
