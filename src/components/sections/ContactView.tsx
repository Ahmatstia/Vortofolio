'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2, AlertCircle, ArrowUpRight } from 'lucide-react';
import { ContactFormData } from '@/types';
import { validateContactForm } from '@/lib/portfolio-logic';

const SOCIAL_LINKS = [
  {
    name: 'GitHub',
    handle: '@Ahmatstia',
    href: 'https://github.com/Ahmatstia',
  },
  {
    name: 'LinkedIn',
    handle: 'Ahmat Setiadi',
    href: 'https://www.linkedin.com/in/ahmat-setiadi-877b04262/',
  },
  {
    name: 'Instagram',
    handle: '@lexanova.official',
    href: 'https://www.instagram.com/lexanova.official?igsh=djNnaXpyZTYzMWZz',
  },
  {
    name: 'TikTok',
    handle: '@lexanova_',
    href: 'https://www.tiktok.com/@lexanova_?is_from_webapp=1&sender_device=pc',
  },
];

export const ContactView: React.FC = () => {
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    message: '',
  });
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ContactFormData, string>>
  >({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateContactForm(formData);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      if (result.success) {
        setSubmitted(true);
        setFormData({ name: '', email: '', message: '' });
      } else {
        setSubmitError(
          result.message ||
            'Pesan belum berhasil dikirim. Silakan coba lagi atau hubungi langsung lewat tautan media sosial.'
        );
      }
    } catch {
      setSubmitError('Koneksi ke server gagal. Periksa jaringan Anda lalu coba kembali.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1100px] mx-auto px-5 sm:px-8 pt-10 sm:pt-16 pb-28 w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left Editorial Header & Direct Channels */}
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold text-[#2563EB] mb-3">
            Hubungi Saya <span aria-hidden="true">·</span> Kolaborasi
          </p>
          <h1 className="font-serif-display text-4xl sm:text-6xl font-bold text-[#0F172A] leading-[1.06] mb-5">
            Mari Bangun{' '}
            <span className="italic font-normal text-[#2563EB]">Sesuatu</span>
          </h1>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed mb-10">
            Baik Anda memiliki proyek aplikasi mobile, platform web, maupun riset sistem cerdas, saya siap berdiskusi dan berkolaborasi.
          </p>

          <div className="rounded-2xl bg-white border border-[#E2E8F4] p-5 shadow-xs">
            <h2 className="text-xs font-semibold text-[#64748B] mb-3">
              Kanal Langsung
            </h2>
            <ul className="divide-y divide-[#E2E8F4]">
              {SOCIAL_LINKS.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 flex items-center justify-between gap-4 text-sm font-medium text-[#0F172A] hover:text-[#2563EB] transition-colors group"
                  >
                    <span>{item.name}</span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B] group-hover:text-[#2563EB]">
                      {item.handle}
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Form Card */}
        <section className="lg:col-span-7 rounded-2xl bg-white border border-[#E2E8F4] p-6 sm:p-10 shadow-[0_18px_46px_-22px_rgba(37,99,235,0.18)]">
          {submitted ? (
            <div className="text-center py-10">
              <div className="w-14 h-14 rounded-full bg-[#F0FDFA] text-[#0D9488] border border-[#CCFBF1] mx-auto flex items-center justify-center mb-4">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h2 className="font-serif-display text-3xl font-bold text-[#0F172A] mb-2">
                Pesan Terkirim
              </h2>
              <p className="text-sm text-[#475569] mb-8 max-w-md mx-auto">
                Terima kasih telah menghubungi! Saya akan meninjau pesan Anda dan membalas melalui email dalam waktu maksimal 24 jam.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-6 py-3 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors cursor-pointer"
              >
                Kirim Pesan Lainnya
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
                >
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold text-[#334155] mb-2"
                >
                  Nama Lengkap
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (fieldErrors.name) {
                      setFieldErrors({ ...fieldErrors, name: undefined });
                    }
                  }}
                  placeholder="Nama Anda"
                  aria-invalid={Boolean(fieldErrors.name)}
                  className="w-full rounded-xl bg-[#F8FAFC] border border-[#DCE4F5] px-4 py-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] transition-colors"
                />
                {fieldErrors.name && (
                  <p role="alert" className="mt-1.5 text-xs text-red-600">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-semibold text-[#334155] mb-2"
                >
                  Alamat Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    if (fieldErrors.email) {
                      setFieldErrors({ ...fieldErrors, email: undefined });
                    }
                  }}
                  placeholder="nama@domain.com"
                  aria-invalid={Boolean(fieldErrors.email)}
                  className="w-full rounded-xl bg-[#F8FAFC] border border-[#DCE4F5] px-4 py-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] transition-colors"
                />
                {fieldErrors.email && (
                  <p role="alert" className="mt-1.5 text-xs text-red-600">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-[#334155] mb-2"
                >
                  Detail Proyek atau Pesan
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={formData.message}
                  onChange={(e) => {
                    setFormData({ ...formData, message: e.target.value });
                    if (fieldErrors.message) {
                      setFieldErrors({ ...fieldErrors, message: undefined });
                    }
                  }}
                  placeholder="Ceritakan ruang lingkup proyek, lini masa, atau ide kolaborasi Anda..."
                  aria-invalid={Boolean(fieldErrors.message)}
                  className="w-full rounded-xl bg-[#F8FAFC] border border-[#DCE4F5] px-4 py-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] transition-colors resize-none"
                />
                {fieldErrors.message && (
                  <p role="alert" className="mt-1.5 text-xs text-red-600">
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors cursor-pointer disabled:opacity-60 shadow-[0_10px_24px_-8px_rgba(37,99,235,0.55)]"
              >
                <span>{isSubmitting ? 'Mengirim Pesan...' : 'Kirim Pesan'}</span>
                {!isSubmitting && <Send className="w-4 h-4" aria-hidden="true" />}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};