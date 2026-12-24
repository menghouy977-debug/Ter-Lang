"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { aboutUsConfig } from "../../config/aboutUs";
import { formatStoryDate } from "../data/story";
import { useLanguage } from "../components/LanguageContext";

type ContactIconName = "email" | "phone" | "location";

function ContactIcon({ name }: { name: ContactIconName }) {
  return (
    <svg
      aria-hidden="true"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.6"
      viewBox="0 0 24 24"
    >
      {name === "email" ? (
        <>
          <rect height="15" rx="2" width="18" x="3" y="4.5" />
          <path d="m4 6 8 6 8-6" />
        </>
      ) : name === "phone" ? (
        <path d="M7.1 3.8 4.7 5.2c-.9.5-1.3 1.6-1 2.6 1.8 5.8 6.4 10.4 12.2 12.2 1 .3 2.1-.1 2.6-1l1.4-2.4-4.1-2-2 2a14 14 0 0 1-5.3-5.3l2-2-2-4.1-1.4.6Z" />
      ) : (
        <>
          <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.5" />
        </>
      )}
    </svg>
  );
}

export default function AboutUsPage() {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const names = aboutUsConfig.displayNames[language];
  const { contact } = aboutUsConfig;
  const localizedMapUrl = new URL(contact.googleMapsEmbedUrl);
  localizedMapUrl.searchParams.set("hl", language);
  const contactCards: {
    kind: "email" | "phone" | "address";
    icon: ContactIconName;
    title: string;
    value: string;
    href: string;
    action: string;
  }[] = [
    {
      kind: "email",
      icon: "email",
      title: isEnglish ? "Email" : "អ៊ីមែល",
      value: contact.email,
      href: `mailto:${contact.email}`,
      action: isEnglish ? "Send Email" : "ផ្ញើអ៊ីមែល",
    },
    {
      kind: "phone",
      icon: "phone",
      title: isEnglish ? "Phone" : "ទូរស័ព្ទ",
      value: contact.phone,
      href: `tel:${contact.phone.replace(/\s/g, "")}`,
      action: isEnglish ? "Call Now" : "ហៅទូរស័ព្ទឥឡូវនេះ",
    },
    {
      kind: "address",
      icon: "location",
      title: isEnglish ? "Address" : "អាសយដ្ឋាន",
      value: contact.address,
      href: contact.googleMapsUrl,
      action: isEnglish ? "Open in Google Maps" : "បើកក្នុងផែនទី Google",
    },
  ];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0b0d12] px-5 pb-24 pt-32 text-[#f4f1ea] sm:px-8 lg:px-10">
      <div aria-hidden="true" className="pointer-events-none absolute -left-36 top-28 h-96 w-96 rounded-full bg-rose-400/[0.08] blur-[120px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-36 top-[45rem] h-96 w-96 rounded-full bg-amber-200/[0.06] blur-[130px]" />

      <div className="relative mx-auto max-w-7xl">
        <motion.section
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="grid items-center gap-10 lg:grid-cols-[1fr_0.92fr] lg:gap-16"
        >
          <div className="max-w-2xl">
            <p className="mb-5 text-xs font-medium uppercase tracking-[0.32em] text-[#d8b576]">
              {isEnglish ? "A story held close" : "រឿងរ៉ាវក្នុងបេះដូង"}
            </p>
            <h1 className="font-serif text-5xl font-medium tracking-tight text-[#fff7f4] sm:text-7xl">
              {isEnglish ? (
                <>
                  About <span className="italic text-[#edc5cb]">Us</span>
                </>
              ) : (
                <span className="text-[#edc5cb]">អំពីពួកយើង</span>
              )}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
              {aboutUsConfig.websiteDescription[language]}
            </p>
            <p className="mt-8 font-serif text-2xl text-[#f0d7bc] sm:text-3xl">
              {names.first} <span className="text-[#d8a7b1]">♡</span> {names.second}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/gallery"
                className="rounded-full bg-[#f0d7bc] px-6 py-3.5 text-sm font-semibold text-[#17151a] transition hover:-translate-y-0.5 hover:bg-[#fae9d1]"
              >
                {isEnglish ? "Explore our memories" : "ស្វែងយល់ពីអនុស្សាវរីយ៍របស់យើង"}
              </Link>
              <Link
                href="/events"
                className="rounded-full border border-white/20 px-6 py-3.5 text-sm text-white/85 transition hover:border-[#edc5cb]/60 hover:text-white"
              >
                {isEnglish ? "Our timeline" : "ពេលវេលារបស់យើង"}
              </Link>
            </div>
          </div>

          <div className="relative min-h-[22rem] overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.03] shadow-2xl shadow-black/30 sm:min-h-[30rem]">
            <Image
              src={aboutUsConfig.featuredPhoto}
              alt={`${names.first} and ${names.second}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 46vw"
              className="object-cover"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#090b10]/80 via-transparent to-[#090b10]/10" />
            <p className="absolute bottom-6 left-6 right-6 font-serif text-xl text-[#fff7f4] sm:text-2xl">
              {isEnglish ? "Every moment, our story." : "រាល់ពេលវេលា គឺជារឿងរ៉ាវរបស់យើង។"}
            </p>
          </div>
        </motion.section>

        <section aria-labelledby="contact-heading" className="mt-20 lg:mt-28">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#d8a7b1]">
              {isEnglish ? "Get in touch" : "ទំនាក់ទំនងមកយើង"}
            </p>
            <h2 id="contact-heading" className="font-serif text-3xl text-[#fff7f4] sm:text-4xl">
              {isEnglish ? "Contact Us" : "ទាក់ទងមកយើង"}
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-400 sm:text-base">
              {isEnglish
                ? "We would love to hear from you."
                : "យើងរីករាយក្នុងការទទួលសារពីអ្នក។"}
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {contactCards.map((card, index) => (
              <motion.article
                key={card.kind}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className="flex min-h-64 flex-col rounded-3xl border border-white/10 bg-white/[0.035] p-6 shadow-xl shadow-black/10 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-[#d8a7b1]/35 sm:p-7"
              >
                <span className="grid h-12 w-12 place-items-center rounded-full border border-[#d8a7b1]/30 bg-gradient-to-br from-rose-200/10 to-amber-100/10 text-[#edc5cb]">
                  <ContactIcon name={card.icon} />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-[#fff7f4]">{card.title}</h3>
                {card.kind === "address" ? (
                  <address className="mt-2 flex-1 text-sm leading-6 text-slate-400 not-italic">
                    {card.value}
                  </address>
                ) : (
                  <a
                    className="mt-2 flex-1 break-words text-sm leading-6 text-slate-400 underline decoration-white/20 underline-offset-4 transition hover:text-[#f0d7bc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0d7bc]"
                    href={card.href}
                  >
                    {card.value}
                  </a>
                )}
                <a
                  className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full border border-[#d8a7b1]/35 bg-[#d8a7b1]/10 px-4 py-2 text-sm font-medium text-[#f3cbd1] transition hover:border-[#f0d7bc]/60 hover:bg-[#d8a7b1]/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0d7bc]"
                  href={card.href}
                  rel={card.kind === "address" ? "noopener noreferrer" : undefined}
                  target={card.kind === "address" ? "_blank" : undefined}
                >
                  {card.action}
                  <span aria-hidden="true">↗</span>
                </a>
              </motion.article>
            ))}
          </div>
        </section>

        <section aria-labelledby="map-heading" className="mt-16 lg:mt-20">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#d8b576]">
                {isEnglish ? "Find us" : "ស្វែងរកទីតាំង"}
              </p>
              <h2 id="map-heading" className="font-serif text-3xl text-[#fff7f4] sm:text-4xl">
                {isEnglish ? "Our location" : "ទីតាំងរបស់យើង"}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                {contact.address}
              </p>
            </div>
            <a
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#f0d7bc] px-5 py-3 text-sm font-semibold text-[#17151a] transition hover:-translate-y-0.5 hover:bg-[#fae9d1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0d7bc] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0d12] sm:self-auto"
              href={contact.googleMapsUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              {isEnglish ? "Open in Google Maps" : "បើកក្នុងផែនទី Google"}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="relative mt-7 aspect-[4/3] min-h-64 overflow-hidden rounded-3xl border border-white/10 bg-[#11141b] shadow-2xl shadow-black/20 sm:aspect-video">
            <iframe
              allowFullScreen
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              src={localizedMapUrl.toString()}
              title={
                isEnglish
                  ? `Map showing ${contact.address}`
                  : `ផែនទីបង្ហាញពី ${contact.address}`
              }
            />
          </div>
        </section>

        <section className="mt-24 grid gap-8 lg:mt-32 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55 }}
            className="rounded-3xl border border-white/10 bg-white/[0.035] p-7 backdrop-blur-xl sm:p-10"
          >
            <p className="mb-4 text-xs uppercase tracking-[0.28em] text-[#d8a7b1]">
              {isEnglish ? "The story behind the photographs" : "រឿងរ៉ាវនៅពីក្រោយរូបថត"}
            </p>
            <h2 className="font-serif text-3xl text-[#fff7f4] sm:text-4xl">
              {isEnglish ? "Our relationship story" : "រឿងរ៉ាវស្នេហារបស់យើង"}
            </h2>
            <div className="mt-7 space-y-5 text-sm leading-8 text-slate-300 sm:text-base sm:leading-9">
              {aboutUsConfig.relationshipStory.map((paragraph) => (
                <p key={paragraph.en}>{paragraph[language]}</p>
              ))}
            </div>
          </motion.div>

          <motion.aside
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="rounded-3xl border border-[#d8a7b1]/20 bg-gradient-to-br from-[#d8a7b1]/[0.09] to-[#d8b576]/[0.04] p-7 sm:p-9"
          >
            <p className="text-xs uppercase tracking-[0.28em] text-[#d8b576]">
              {isEnglish ? "A date we keep close" : "កាលបរិច្ឆេទក្នុងបេះដូង"}
            </p>
            <h2 className="mt-4 font-serif text-2xl text-[#fff7f4]">
              {isEnglish ? "Important dates" : "កាលបរិច្ឆេទសំខាន់"}
            </h2>
            <ol className="mt-7 space-y-5">
              {aboutUsConfig.importantDates.map((item) => (
                <li key={item.id} className="border-l border-[#d8b576]/60 pl-5">
                  <time className="text-sm font-medium text-[#f0d7bc]" dateTime={item.date}>
                    {formatStoryDate(item.date, language)}
                  </time>
                  <h3 className="mt-2 text-base font-semibold text-white">
                    {item.title[language]}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-slate-400">
                    {item.description[language]}
                  </p>
                </li>
              ))}
            </ol>
          </motion.aside>
        </section>

        <section className="mt-24 lg:mt-32">
          <div className="mb-9 max-w-2xl">
            <p className="mb-3 text-xs uppercase tracking-[0.28em] text-[#d8a7b1]">
              {isEnglish ? "Moments we keep close" : "ពេលវេលាដែលយើងរក្សាទុក"}
            </p>
            <h2 className="font-serif text-3xl text-[#fff7f4] sm:text-4xl">
              {isEnglish ? "Our favorite memories" : "អនុស្សាវរីយ៍ដែលយើងស្រឡាញ់"}
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {aboutUsConfig.favoriteMemories.map((memory, index) => (
              <motion.div
                key={memory.href}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
              >
                <Link
                  href={memory.href}
                  className="group block overflow-hidden rounded-2xl border border-white/10 bg-[#11141b] transition hover:-translate-y-1 hover:border-[#d8a7b1]/40"
                >
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <Image
                      src={memory.image}
                      alt={memory.title[language]}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition duration-700 group-hover:scale-[1.04]"
                    />
                    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#090b10]/90 via-transparent to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <p className="text-xs uppercase tracking-[0.16em] text-[#edc5cb]">
                        {memory.description[language]}
                      </p>
                      <h3 className="mt-2 text-2xl font-semibold text-white">
                        {memory.title[language]}
                      </h3>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          className="mt-24 rounded-3xl border border-[#d8b576]/15 bg-gradient-to-br from-[#d8b576]/[0.08] to-transparent p-8 text-center sm:mt-32 sm:p-12"
        >
          <p className="text-xs uppercase tracking-[0.28em] text-[#d8b576]">
            {isEnglish ? "Why this website exists" : "មូលហេតុដែលគេហទំព័រនេះមាន"}
          </p>
          <h2 className="mx-auto mt-4 max-w-3xl font-serif text-2xl leading-relaxed text-[#fff7f4] sm:text-3xl">
            {aboutUsConfig.purpose[language]}
          </h2>
        </motion.section>
      </div>
    </main>
  );
}
