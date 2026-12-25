export function nextDate(today: string, monthDay: string) {
  for (
    let y = Number(today.slice(0, 4));
    y <= Number(today.slice(0, 4)) + 8;
    y++
  ) {
    const d = y + "-" + monthDay;
    if (d >= today && new Date(d).toISOString().slice(0, 10) === d) return d;
  }
  return "";
}

export function celebrationDate(date: string) {
  return date.split("-").reverse().join(" ");
}
