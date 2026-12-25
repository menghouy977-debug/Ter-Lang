"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { signOutAdmin } from "../admin/actions";
import { portraits } from "../../lib/site";
import { useLanguage } from "./LanguageContext";

export default function AdminMenu({ closeNav }: { closeNav: () => void }) {
  const { language } = useLanguage();
  const en = language === "en";
  const pathname = usePathname();
  const ref = useRef<HTMLDetailsElement>(null);
  const [profile, setProfile] = useState<{
    name: string;
    avatar: string;
  } | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    function refresh() {
      if (!document.hidden)
        fetch("/api/admin/profile", {
          cache: "no-store",
          signal: controller.signal,
        })
          .then((r) => (r.ok ? r.json() : null))
          .then(setProfile)
          .catch(() => {});
    }
    function outside(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        ref.current.open = false;
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    document.addEventListener("pointerdown", outside);
    return () => {
      controller.abort();
      document.removeEventListener("visibilitychange", refresh);
      document.removeEventListener("pointerdown", outside);
    };
  }, [pathname]);
  const label = en ? "Admin sign in" : "ចូលជាអ្នកគ្រប់គ្រង";
  if (!profile)
    return pathname.startsWith("/admin") ? null : (
      <Link
        href="/admin/login"
        prefetch={false}
        onClick={closeNav}
        aria-label={label}
        title={label}
        className="account-pill"
      >
        <svg
          aria-hidden="true"
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
        <span className="hidden sm:max-lg:inline xl:inline">{label}</span>
      </Link>
    );
  return (
    <details
      ref={ref}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape" && ref.current) {
          ref.current.open = false;
          ref.current.querySelector("summary")?.focus();
        }
      }}
    >
      <summary
        onClick={closeNav}
        className="account-pill cursor-pointer list-none"
        aria-label={profile.name}
      >
        <Image
          width={32}
          height={32}
          className="size-8 rounded-full object-cover"
          src={
            portraits.includes(profile.avatar) ? profile.avatar : portraits[0]
          }
          alt=""
        />
        <span className="hidden max-w-24 truncate xl:inline">
          {profile.name}
        </span>
      </summary>
      <nav
        className="account-list"
        onClick={() => {
          if (ref.current) ref.current.open = false;
        }}
      >
        {[
          ["/admin/editor#profile", "My profile", "ប្រវត្តិរូប"],
          ["/admin/dashboard", "Dashboard", "ផ្ទាំងគ្រប់គ្រង"],
          ["/admin/photos", "Photos", "រូបថត"],
          ["/admin/events", "Gallery events", "ព្រឹត្តិការណ៍វិចិត្រសាល"],
          ["/admin/dashboard#admin-albums-heading", "Albums", "អាល់ប៊ុម"],
          [
            "/admin/dashboard#admin-festival-calendar-heading",
            "Festival calendar",
            "ប្រតិទិនបុណ្យ",
          ],
          ["/admin/editor", "Website settings", "ការកំណត់គេហទំព័រ"],
        ].map(([url, a, b]) => (
          <Link key={url} href={url} prefetch={false}>
            {en ? a : b}
          </Link>
        ))}
        <form action={signOutAdmin}>
          <button type="submit">{en ? "Sign out" : "ចាកចេញ"}</button>
        </form>
      </nav>
    </details>
  );
}
