// Dates are stored as midnight UTC, so format them in UTC to keep the day
export function formatDate(date: string | Date | null): string {
  if (!date) return "";
  if (typeof date === "string") return date;
  const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
    dateStyle: "short",
    timeZone: "UTC",
  });
  return dateTimeFormatter.format(date);
}
