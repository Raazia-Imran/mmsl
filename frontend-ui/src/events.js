// Date-only CMS fields use Karachi calendar days, including the event's end date.
export function karachiDay(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const part = (type) => parts.find((entry) => entry.type === type).value;
  return [part("year"), part("month"), part("day")].join("-");
}

export function classifyHighlights(news = [], achievements = [], today = karachiDay()) {
  const upcoming = [];
  const completed = [];
  for (const event of news) {
    if (event.placeholder || event.displayStatus === "hidden" || !event.title?.trim()) continue;
    const end = event.endDate || event.startDate;
    if (event.displayStatus === "achievement" ||
        (event.displayStatus !== "news" && end && end < today)) {
      completed.push({ ...event, date: end || event.date });
    } else {
      upcoming.push(event);
    }
  }
  const byDate = (a, b) => (b.date || "").localeCompare(a.date || "");
  return {
    news: upcoming.sort((a, b) =>
      (a.startDate || "9999").localeCompare(b.startDate || "9999") || (a.order || 0) - (b.order || 0)),
    achievements: [...achievements.filter((item) => !item.placeholder), ...completed].sort(byDate),
  };
}
