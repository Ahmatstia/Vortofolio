'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  Send,
} from 'lucide-react';
import { ContactFormData } from '@/types';
import { validateContactForm } from '@/lib/portfolio-logic';
import { ProfileCredentialsMarquee } from '@/components/home/EditorialManifestoStrip';

const CONTACT_EMAIL = 'ahmatstay07@gmail.com';

const SOCIAL_LINKS = [
  {
    index: '01',
    name: 'GitHub',
    handle: '@Ahmatstia',
    href: 'https://github.com/Ahmatstia',
  },
  {
    index: '02',
    name: 'LinkedIn',
    handle: 'Ahmat Setiadi',
    href: 'https://www.linkedin.com/in/ahmat-setiadi-877b04262/',
  },
  {
    index: '03',
    name: 'Instagram',
    handle: '@lexanova.official',
    href: 'https://www.instagram.com/lexanova.official?igsh=djNnaXpyZTYzMWZz',
  },
  {
    index: '04',
    name: 'TikTok',
    handle: '@lexanova_',
    href: 'https://www.tiktok.com/@lexanova_?is_from_webapp=1&sender_device=pc',
  },
] as const;

const INQUIRY_TOPICS = [
  'Rekrutmen & Magang',
  'Proyek Mobile & Web',
  'Riset AI & Diskusi',
] as const;

type InquiryTopic = (typeof INQUIRY_TOPICS)[number];

export const ContactView: React.FC = () => {
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    message: '',
  });
  const [selectedTopic, setSelectedTopic] = useState<InquiryTopic>(
    'Proyek Mobile & Web'
  );
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ContactFormData, string>>
  >({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      // Clipboard may be restricted in headless contexts; still provide clean UI state
    }
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2200);
  };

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
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          message: `[Topik: ${selectedTopic}]\n\n${formData.message.trim()}`,
        }),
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
      setSubmitError(
        'Koneksi ke server gagal. Periksa jaringan Anda lalu coba kembali.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#F4F1EA] text-[#142628] flex-1 flex flex-col">
      {/* Band 1: Asymmetric Architectural Contact Spread */}
      <section
        data-testid="contact-hero-section"
        aria-label="Hubungi Ahmat Setiadi"
        className="relative w-full overflow-hidden flex-1"
      >
        {/* Subtle Bauhaus Architectural Line Composition matching Landing & About */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 860"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 w-full h-full select-none"
        >
          <path
            d="M 1060 -80 C 1060 220, 1210 430, 1520 430"
            stroke="#173235"
            strokeOpacity="0.08"
            strokeWidth="1.2"
          />
          <line
            x1="780"
            y1="860"
            x2="1320"
            y2="-40"
            stroke="#D97D54"
            strokeOpacity="0.18"
            strokeWidth="1"
          />
          <path
            d="M -60 660 Q 220 580 420 880 L -60 880 Z"
            fill="#EAE4D7"
            fillOpacity="0.52"
          />
        </svg>

        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 pt-8 sm:pt-12 lg:pt-16 pb-16 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left 5 Cols: Editorial Invitation, Direct Email Bar & Open Social Ledger */}
            <div className="lg:col-span-5 flex flex-col">
              <p className="text-xs sm:text-[13px] font-semibold text-[#D97D54] mb-3 flex items-center gap-2.5">
                <span
                  className="inline-block w-6 h-px bg-[#D97D54]"
                  aria-hidden="true"
                />
                <span>
                  Hubungi Saya <span aria-hidden="true">·</span> Kolaborasi
                </span>
              </p>

              <h1 className="font-display-arch text-[34px] sm:text-[48px] lg:text-[54px] font-bold text-[#142628] leading-[1.04] tracking-[-0.03em] text-balance mb-5">
                Mari Bangun{' '}
                <span className="text-[#D97D54]">Sesuatu Bersama.</span>
              </h1>

              <p className="text-[14.5px] sm:text-base text-[#495C5D] leading-[1.68] mb-7 max-w-lg">
                Terbuka untuk peluang magang, posisi full-time, pengembangan
                aplikasi Mobile &amp; Web, maupun kolaborasi riset Sistem Cerdas
                (AI).
              </p>

              {/* Direct One-Click Email Copy Plate (Deep-Teal Signature Accent) */}
              <div className="rounded-xl bg-[#173235] border border-[#244A4F] px-4 py-3.5 mb-7 flex items-center justify-between gap-3 shadow-[0_18px_36px_-22px_rgba(12,28,30,0.65)]">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-lg bg-[#0F2426] border border-[#E5A97C]/25 flex items-center justify-center shrink-0">
                    <Mail
                      className="w-4 h-4 text-[#E5A97C]"
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0">
                    <span className="block font-mono-tabular text-[10px] uppercase tracking-[0.12em] text-[#9EB2B4]">
                      Email Langsung
                    </span>
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="block font-mono-tabular text-xs sm:text-[13px] font-medium text-[#FAF8F3] hover:text-[#F2C7A3] transition-colors truncate"
                    >
                      {CONTACT_EMAIL}
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="contact-copy-email-btn"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#204549] hover:bg-[#D97D54] text-[#FAF8F3] text-xs font-semibold transition-colors cursor-pointer shrink-0"
                >
                  {emailCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>

              {/* Compact Availability & Domicile Hairline Pair */}
              <div className="grid grid-cols-2 gap-4 py-4 mb-7 border-y border-[#D4C7B2] text-xs">
                <div>
                  <span className="block font-mono-tabular text-[10.5px] uppercase tracking-[0.1em] text-[#6D7D7E] mb-1">
                    Domisili
                  </span>
                  <span className="font-semibold text-[#142628]">
                    Padang, Indonesia
                  </span>
                  <span className="block text-[#495C5D] mt-0.5">
                    Remote &amp; Onsite
                  </span>
                </div>
                <div>
                  <span className="block font-mono-tabular text-[10.5px] uppercase tracking-[0.1em] text-[#6D7D7E] mb-1">
                    Waktu Respons
                  </span>
                  <span className="font-semibold text-[#142628]">
                    Maksimal 24 Jam
                  </span>
                  <span className="block text-[#495C5D] mt-0.5">
                    Senin – Minggu
                  </span>
                </div>
              </div>

              {/* Open Architectural Social Channels Ledger (Zero Boxed Card) */}
              <div>
                <h2 className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] font-semibold text-[#C86B43] mb-2">
                  Kanal Langsung
                </h2>
                <ul className="border-t border-[#D4C7B2] divide-y divide-[#DDD6C7]">
                  {SOCIAL_LINKS.map((item) => (
                    <li key={item.name}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-3.5 flex items-center justify-between gap-4 text-sm font-semibold text-[#142628] hover:text-[#D97D54] transition-colors group"
                      >
                        <span className="flex items-center gap-3">
                          <span className="font-mono-tabular text-[11px] text-[#6D7D7E] group-hover:text-[#C86B43] transition-colors">
                            {item.index}
                          </span>
                          <span>{item.name}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#495C5D] group-hover:text-[#D97D54] transition-colors">
                          <span>{item.handle}</span>
                          <ArrowUpRight
                            className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                            aria-hidden="true"
                          />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right 7 Cols: Sculpted Warm-Ivory Correspondence Folio */}
            <section
              aria-label="Formulir Pengiriman Pesan"
              className="lg:col-span-7 relative overflow-hidden rounded-2xl bg-[#FAF8F3] border border-[#D4C7B2] p-6 sm:p-9 lg:p-10 shadow-[0_28px_60px_-28px_rgba(12,28,30,0.34),0_0_0_1px_rgba(255,255,255,0.7)_inset]"
            >
              {/* Signature Brushed Copper Top Molding & Centered Diamond Keystone */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#D97D54] to-transparent"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[1px] left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-[#173235] border border-[#E5A97C]"
              />

              {submitted ? (
                <div
                  data-testid="contact-success-state"
                  className="text-center py-12"
                >
                  <div className="w-14 h-14 rounded-2xl bg-[#173235] text-[#F2C7A3] border border-[#E5A97C]/40 mx-auto flex items-center justify-center mb-5 shadow-md">
                    <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <p className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] font-semibold text-[#C86B43] mb-2">
                    Konfirmasi Pengiriman
                  </p>
                  <h2 className="font-display-arch text-3xl font-bold text-[#142628] mb-3">
                    Pesan Terkirim
                  </h2>
                  <p className="text-sm text-[#495C5D] mb-8 max-w-md mx-auto leading-relaxed">
                    Terima kasih telah menghubungi! Saya akan meninjau pesan
                    Anda dan membalas melalui email dalam waktu maksimal 24 jam.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-6 py-3.5 rounded-xl bg-[#193A3C] text-[#FAF8F3] text-sm font-semibold hover:bg-[#112A2C] transition-colors cursor-pointer"
                  >
                    Kirim Pesan Lainnya
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-6"
                >
                  <div className="pb-5 border-b border-[#E5DEC9]">
                    <p className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] font-semibold text-[#C86B43] mb-1.5">
                      Korespondensi Langsung
                    </p>
                    <h2 className="font-display-arch text-2xl sm:text-[28px] font-bold text-[#142628] leading-snug">
                      Ceritakan Kebutuhan atau Ide Anda
                    </h2>
                  </div>

                  {/* Interactive Inquiry Topic Selector */}
                  <div>
                    <span className="block text-xs font-semibold text-[#495C5D] mb-2.5">
                      Topik Diskusi
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Pilih topik diskusi"
                      className="flex flex-wrap gap-2"
                    >
                      {INQUIRY_TOPICS.map((topic) => {
                        const active = selectedTopic === topic;
                        return (
                          <button
                            key={topic}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setSelectedTopic(topic)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                              active
                                ? 'bg-[#173235] text-[#FAF8F3] border-[#173235] shadow-xs'
                                : 'bg-[#F4F1EA] text-[#495C5D] border-[#D4C7B2] hover:border-[#193A3C] hover:text-[#142628]'
                            }`}
                          >
                            {topic}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-start gap-3 p-4 rounded-xl bg-[#FDF2F0] border border-[#E6B8AF] text-sm text-[#993628]"
                    >
                      <AlertCircle
                        className="w-4 h-4 text-[#B84635] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-[#142628] mb-2"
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
                        className={`w-full rounded-xl bg-[#F4F1EA]/80 border px-4 py-3 text-sm text-[#142628] placeholder:text-[#7D8C8D] focus:bg-[#FAF8F3] focus:outline-none focus:ring-2 focus:ring-[#D97D54]/30 transition-all ${
                          fieldErrors.name
                            ? 'border-[#B84635] focus:border-[#B84635]'
                            : 'border-[#D4C7B2] focus:border-[#193A3C]'
                        }`}
                      />
                      {fieldErrors.name && (
                        <p
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[#B84635]"
                        >
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-[#142628] mb-2"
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
                            setFieldErrors({
                              ...fieldErrors,
                              email: undefined,
                            });
                          }
                        }}
                        placeholder="nama@domain.com"
                        aria-invalid={Boolean(fieldErrors.email)}
                        className={`w-full rounded-xl bg-[#F4F1EA]/80 border px-4 py-3 text-sm text-[#142628] placeholder:text-[#7D8C8D] focus:bg-[#FAF8F3] focus:outline-none focus:ring-2 focus:ring-[#D97D54]/30 transition-all ${
                          fieldErrors.email
                            ? 'border-[#B84635] focus:border-[#B84635]'
                            : 'border-[#D4C7B2] focus:border-[#193A3C]'
                        }`}
                      />
                      {fieldErrors.email && (
                        <p
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[#B84635]"
                        >
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-[#142628] mb-2"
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
                          setFieldErrors({
                            ...fieldErrors,
                            message: undefined,
                          });
                        }
                      }}
                      placeholder="Ceritakan ruang lingkup proyek, lini masa, atau peluang kolaborasi Anda..."
                      aria-invalid={Boolean(fieldErrors.message)}
                      className={`w-full rounded-xl bg-[#F4F1EA]/80 border px-4 py-3 text-sm text-[#142628] placeholder:text-[#7D8C8D] focus:bg-[#FAF8F3] focus:outline-none focus:ring-2 focus:ring-[#D97D54]/30 transition-all resize-none ${
                        fieldErrors.message
                          ? 'border-[#B84635] focus:border-[#B84635]'
                          : 'border-[#D4C7B2] focus:border-[#193A3C]'
                      }`}
                    />
                    {fieldErrors.message && (
                      <p
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#B84635]"
                      >
                        {fieldErrors.message}
                      </p>
                    )}
                  </div>

                  <div className="pt-1">
                    <button
                      type="submit"
                      data-testid="contact-submit-btn"
                      disabled={isSubmitting}
                      className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-xl bg-[#193A3C] text-[#FAF8F3] text-sm font-semibold hover:bg-[#112A2C] transition-colors cursor-pointer disabled:opacity-60 shadow-[0_14px_30px_-14px_rgba(25,58,60,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97D54] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F3]"
                    >
                      <span>
                        {isSubmitting ? 'Mengirim Pesan...' : 'Kirim Pesan'}
                      </span>
                      {!isSubmitting && (
                        <Send
                          className="w-4 h-4 text-[#E2A27E]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </div>
                </form>
              )}
            </section>
          </div>
        </div>
      </section>

      {/* Band 2: Cohesive Credentials Ribbon & Quiet Linen Footer */}
      <ProfileCredentialsMarquee />

      <footer className="w-full bg-[#F4F1EA] border-t border-[#DDD6C7]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6D7D7E]">
          <p>© 2026 Ahmat Setiadi · Padang, Indonesia</p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={`footer-${item.name}`}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#495C5D] hover:text-[#D97D54] transition-colors"
              >
                {item.name}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};