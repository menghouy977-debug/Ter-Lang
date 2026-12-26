import { mesh } from "topojson-client";
import type { Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import Link from "next/link";
import { useLanguage } from "./LanguageContext";
const data = world as unknown as Topology;
const path = mesh(data)
  .coordinates.map(
    (line) =>
      "M" +
      line
        .map(([x, y]) => (180 + x).toFixed(2) + "," + (90 - y).toFixed(2))
        .join("L"),
  )
  .join("");
export default function Atlas({
  albums,
}: {
  albums: { name: string; slug: string; point?: [number, number] }[];
}) {
  const en = useLanguage().language === "en";
  const items = albums.filter((a) => a.point);
  return (
    <details className="mb-8 rounded-2xl border border-current/20 p-5">
      <summary className="cursor-pointer font-serif text-2xl">
        ⌖ {en ? "Our travel map" : "ផែនទីដំណើររបស់យើង"}
      </summary>
      <svg
        viewBox="-5 -5 370 190"
        className="my-5 w-full rounded-xl bg-[#201923]"
      >
        <path d={path} fill="none" stroke="#dcb481" strokeWidth=".32" />
        {items.map((a, i) => (
          <Link
            key={a.slug}
            href={"/gallery/albums?slug=" + encodeURIComponent(a.slug)}
          >
            <g
              transform={
                "translate(" +
                (180 + a.point![1]) +
                " " +
                (90 - a.point![0]) +
                ")"
              }
            >
              <title>{a.name}</title>
              <circle r="5" fill="#c55a79" />
              <text fontSize="6" textAnchor="middle" y="2" fill="white">
                {i + 1}
              </text>
            </g>
          </Link>
        ))}
      </svg>
      <div className="flex flex-wrap gap-2">
        {items.map((a, i) => (
          <Link
            className="account-pill"
            key={a.slug}
            href={"/gallery/albums?slug=" + encodeURIComponent(a.slug)}
          >
            {i + 1} · {a.name}
          </Link>
        ))}
      </div>
    </details>
  );
}
