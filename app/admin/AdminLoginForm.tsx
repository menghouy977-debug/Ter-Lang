"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useLanguage } from "../components/LanguageContext";
import { signInAdmin } from "./actions";

export default function AdminLoginForm() {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError("");

    startTransition(async () => {
      const result = await signInAdmin(new FormData(form));
      if (!result.ok) {
        setError(
          isEnglish
            ? result.error
            : result.error.includes("not authorized")
              ? "គណនីនេះមិនមានសិទ្ធិគ្រប់គ្រងរូបថតទេ។"
              : result.error.includes("Enter your")
                ? "សូមបញ្ចូលអ៊ីមែល និងពាក្យសម្ងាត់។"
                : "អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ។ សូមព្យាយាមម្ដងទៀត។",
        );
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <label className="block space-y-2 text-sm text-slate-300">
        <span>{isEnglish ? "Email address" : "អាសយដ្ឋានអ៊ីមែល"}</span>
        <input
          required
          name="email"
          type="email"
          autoComplete="username"
          className="w-full rounded-xl border border-white/15 bg-black/20 px-4 py-3 text-[#f8f5f0] outline-none focus:border-[#d8b576]/70 focus:ring-2 focus:ring-[#d8b576]/15"
        />
      </label>
      <label className="block space-y-2 text-sm text-slate-300">
        <span>{isEnglish ? "Password" : "ពាក្យសម្ងាត់"}</span>
        <input
          required
          name="password"
          type="password"
          autoComplete="current-password"
          className="w-full rounded-xl border border-white/15 bg-black/20 px-4 py-3 text-[#f8f5f0] outline-none focus:border-[#d8b576]/70 focus:ring-2 focus:ring-[#d8b576]/15"
        />
      </label>
      {error && (
        <p role="alert" className="rounded-xl border border-rose-300/20 bg-rose-300/[0.07] p-3 text-sm text-rose-100">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-gradient-to-r from-[#c98092] to-[#d8b576] px-5 py-3 font-medium text-[#1b1317] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
      >
        {pending
          ? isEnglish
            ? "Signing in…"
            : "កំពុងចូល..."
          : isEnglish
            ? "Sign in"
            : "ចូល"}
      </button>
    </form>
  );
}
