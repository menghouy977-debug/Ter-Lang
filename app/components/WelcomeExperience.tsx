"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { useLanguage } from "./LanguageContext";
import { aboutUsConfig } from "../../config/aboutUs";
import { FEATURED_COUPLE_PHOTO } from "../data/story";

const WELCOME_KEY = "our-memories-welcome-seen";
const WELCOME_CHANGE_EVENT = "our-memories-welcome-change";

function isWelcomeVisible() {
  return window.sessionStorage.getItem(WELCOME_KEY) !== "true";
}

function getServerWelcomeSnapshot() {
  return false;
}

function subscribeToWelcome(callback: () => void) {
  window.addEventListener(WELCOME_CHANGE_EVENT, callback);
  return () => window.removeEventListener(WELCOME_CHANGE_EVENT, callback);
}

export default function WelcomeExperience() {
  const isVisible = useSyncExternalStore(
    subscribeToWelcome,
    isWelcomeVisible,
    getServerWelcomeSnapshot,
  );
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const enterButtonRef = useRef<HTMLButtonElement>(null);

  const enterStory = useCallback(() => {
    window.sessionStorage.setItem(WELCOME_KEY, "true");
    window.dispatchEvent(new Event(WELCOME_CHANGE_EVENT));
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusFrame = window.requestAnimationFrame(() => enterButtonRef.current?.focus());
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        enterStory();
      } else if (event.key === "Tab") {
        event.preventDefault();
        enterButtonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [enterStory, isVisible]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-title"
          className="welcome-overlay fixed inset-0 z-[300] grid place-items-center overflow-hidden bg-[#080d16]"
        >
          <Image
            loading="eager" src={FEATURED_COUPLE_PHOTO}
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[54%_center] opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080d16] via-[#080d16]/65 to-[#080d16]/35" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080d16]/70 via-transparent to-[#080d16]/40" />

          <motion.div
            initial={{ y: 22, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="relative mx-auto w-full max-w-4xl px-6 py-16 text-center sm:px-10"
          >
            <p className="mb-6 flex items-center justify-center gap-4 text-[10px] font-medium uppercase tracking-[0.42em] text-[#edc5cb] sm:text-xs">
              <span className="h-px w-8 bg-[#d8b576]/70" />
              {isEnglish ? "A story held close" : "រឿងរ៉ាវដែលរក្សាទុកក្នុងបេះដូង"}
              <span className="h-px w-8 bg-[#d8b576]/70" />
            </p>
            <h2
              id="welcome-title"
              className="font-serif text-5xl font-medium leading-[0.95] tracking-tight text-[#fffaf4] sm:text-7xl lg:text-8xl"
            >
              {isEnglish ? (
                <>
                  Every moment,
                  <span className="mt-2 block italic text-[#f0d7bc]">our story.</span>
                </>
              ) : (
                <>
                  រាល់ពេលវេលា
                  <span className="mt-3 block text-[#f0d7bc]">គឺជារឿងរ៉ាវរបស់យើង</span>
                </>
              )}
            </h2>
            <p className="mx-auto mt-7 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
              {isEnglish
                ? "A little world of photographs, milestones, and moments we keep."
                : "ពិភពតូចមួយនៃរូបថត ព្រឹត្តិការណ៍ និងពេលវេលាដែលយើងរក្សាទុក។"}
            </p>
            <button
              ref={enterButtonRef}
              type="button"
              onClick={enterStory}
              className="group mt-10 inline-flex items-center gap-4 rounded-full border border-[#e6c99c]/70 bg-[#d8b576] px-7 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#1b1920] shadow-[0_12px_55px_rgba(216,181,118,.2)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#f1dfbd] hover:shadow-[0_16px_70px_rgba(216,181,118,.35)]"
            >
              {isEnglish ? "Enter our story" : "ចូលមើលរឿងរ៉ាវរបស់យើង"}
              <span aria-hidden="true" className="text-base transition-transform group-hover:translate-x-1">
                →
              </span>
            </button>
            <p className="mt-8 text-[10px] uppercase tracking-[0.28em] text-white/45">
              {aboutUsConfig.displayNames[language].first}
              <span className="mx-2 text-[#d8b576]">♡</span>
              {aboutUsConfig.displayNames[language].second}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
