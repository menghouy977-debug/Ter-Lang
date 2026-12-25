import { useState } from "react";
import Image from "next/image";
import { moveTo } from "../../../../lib/albums/events";
import { readOrder, saveOrder } from "../../event-actions";
export default function PhotoOrder({
  album,
  photos,
  en,
}: {
  album: string;
  photos: { id: string; title: string }[];
  en: boolean;
}) {
  const [ids, set] = useState<string[]>([]),
    [message, status] = useState(""),
    [busy, lock] = useState(false);
  function move(i: number, j: number) {
    set(moveTo(ids, i, j));
    status(en ? "Unpublished" : "មិនទាន់បោះពុម្ព");
  }
  return (
    <details
      onToggle={async (e) => {
        if (!e.currentTarget.open || ids.length || busy) return;
        lock(true);
        try {
          const order = await readOrder(album);
          const all = photos.map((p) => p.id);
          set([
            ...new Set([...order.filter((id) => all.includes(id)), ...all]),
          ]);
        } catch {
          status(en ? "Could not load order" : "មិនអាចផ្ទុកបាន");
        } finally {
          lock(false);
        }
      }}
    >
      <summary className="cursor-pointer py-2">
        {en ? "Arrange photos in album" : "តម្រៀបរូបថត"}
      </summary>
      <div className="max-h-80 overflow-auto">
        {ids.map((id, i) => (
          <div
            key={id}
            className="flex items-center gap-3 py-1 cursor-grab"
            draggable
            onDragStart={(e) => e.dataTransfer.setData("text/plain", id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              move(ids.indexOf(e.dataTransfer.getData("text/plain")), i);
            }}
          >
            <Image
              unoptimized
              src={"/api/admin/photos/" + id + "/image"}
              alt=""
              width={48}
              height={48}
              className="size-12 rounded object-cover"
            />
            <span className="flex-1 truncate">
              {photos.find((p) => p.id === id)?.title}
            </span>
            <select
              aria-label={(en ? "Position " : "ទីតាំង ") + (i + 1)}
              value={i}
              onChange={(e) => move(i, +e.target.value)}
            >
              {ids.map((key, j) => (
                <option key={key} value={j}>
                  {j + 1}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="account-pill"
        disabled={!ids.length || busy}
        onClick={async () => {
          lock(true);
          try {
            if (!(await saveOrder(album, ids))) throw Error();
            status(en ? "Published" : "បានបោះពុម្ព");
          } catch {
            status(en ? "Refresh and retry" : "សូមព្យាយាមម្ដងទៀត");
          } finally {
            lock(false);
          }
        }}
      >
        {en ? "Publish order" : "បោះពុម្ពលំដាប់"}
      </button>{" "}
      <span role="status">{busy ? "…" : message}</span>
    </details>
  );
}
