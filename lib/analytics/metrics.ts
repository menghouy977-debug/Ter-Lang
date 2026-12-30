export const DEVICES = ["iphone", "android-phone", "ipad", "android-tablet", "windows", "mac", "linux", "other"] as const;
export type DeviceFamily = (typeof DEVICES)[number];
export const PUBLIC_PATHS = ["/", "/about", "/about-us", "/contact", "/events", "/gallery", "/gallery/albums", "/gallery/future", "/gallery/graduation", "/gallery/trip", "/invitation", "/journey", "/surprise"] as const;
export const VISIT_IDLE_MS = 30 * 60 * 1000;
export function isPublicPath(path: unknown): path is string {
  return typeof path === "string" && (PUBLIC_PATHS as readonly string[]).includes(path);
}
export function classifyDevice(ua: string, touchPoints = 0): DeviceFamily {
  if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && touchPoints > 1)) return "ipad";
  if (/iPhone|iPod/i.test(ua)) return "iphone";
  if (/Android/i.test(ua)) return /Mobile/i.test(ua) ? "android-phone" : "android-tablet";
  if (/Windows/i.test(ua)) return "windows";
  if (/Macintosh|Mac OS X/i.test(ua)) return "mac";
  if (/Linux|CrOS/i.test(ua)) return "linux";
  return "other";
}
export function isRobot(ua: string) { return !ua || /bot|crawler|spider|headless|preview|curl|wget|python-requests|facebookexternalhit|slurp/i.test(ua); }
export function newVisit(last: number, now: number) {
  return !Number.isFinite(last) || last <= 0 || now < last || now - last >= VISIT_IDLE_MS;
}
export type AnalyticsSummary = {
 enabled: boolean; since: string; visits: number; pageViews: number; todayVisits: number; todayViews: number;
 devices: {device: DeviceFamily; visits: number; pageViews: number}[];
 daily: {day: string; visits: number; pageViews: number}[];
};
export function isPeriod(value: unknown): value is "7" | "30" | "0" { return value === "7" || value === "30" || value === "0"; }

export function isSameOrigin(request: Request) {
  // Next may normalize the internal URL to localhost; the incoming Host is authoritative.
  try {
    const url = new URL(request.url);
    const originHeader = request.headers.get("origin");
    if (!originHeader) return false;
    const origin = new URL(originHeader);
    const host = request.headers.get("host") ?? url.host;
    const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol = forwarded === "https" || forwarded === "http" ? forwarded + ":" : url.protocol;
    return originHeader === origin.origin && origin.host.toLowerCase() === host.toLowerCase() &&
      origin.protocol === protocol && request.headers.get("sec-fetch-site") !== "cross-site";
  } catch { return false; }
}

/** Serialize navigation records so only the first accepted view opens a session.
 * A disabled/excluded/failed request must not consume a new visit. */
export function createVisitRecorder(
  readLast: () => number,
  writeLast: (now: number) => void,
  send: (path: string, device: DeviceFamily, visit: boolean) => Promise<boolean>,
) {
  let pending = Promise.resolve();
  return (path: string, device: DeviceFamily, now: number) => {
    const record = async () => {
      try {
        if (await send(path, device, newVisit(readLast(), now))) writeLast(now);
      } catch {
        // Best effort: never block navigation or retry an uncertain request.
      }
    };
    pending = pending.then(record);
    return pending;
  };
}

/** Only the already-loaded admin aggregates are exported. No request or additional tracking. */
export function analyticsCsv(data: AnalyticsSummary, period: "7" | "30" | "0") {
  if (!isPeriod(period)) throw Error("Invalid analytics range");
  const range = period === "0" ? "All time" : period === "7" ? "Last 7 days" : "Last 30 days";
  const dailyRange = period === "0" ? "Last 30 days" : range;
  const day = (value: string) => {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw Error("Invalid date");
    return value;
  };
  const count = (value: number) => {
    if (!Number.isSafeInteger(value) || value < 0) throw Error("Invalid count");
    return String(value);
  };
  const latestDay = data.daily.length ? day(data.daily[data.daily.length - 1].day) : "";
  const rows = [["Range", "Type", "Date or device", "Visits", "Page views"]];
  rows.push([range, "Total", "", count(data.visits), count(data.pageViews)]);
  rows.push(["Today (Cambodia)", "Total", latestDay, count(data.todayVisits), count(data.todayViews)]);
  for (const item of data.devices) {
    if (!DEVICES.includes(item.device)) throw Error("Invalid device");
    rows.push([range, "Device", item.device, count(item.visits), count(item.pageViews)]);
  }
  for (const item of data.daily) rows.push([dailyRange, "Daily (Cambodia)", day(item.day), count(item.visits), count(item.pageViews)]);
  const filename = "photo-engage-analytics-" + (period === "0" ? "all-time" : period + "-days") + (latestDay ? "-" + latestDay : "") + ".csv";
  return { filename, csv: "\uFEFF" + rows.map(row => row.join(",")).join("\r\n") + "\r\n" };
}
