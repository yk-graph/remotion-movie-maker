// Dates are shown and filtered in this time zone.
export const TIME_ZONE = "America/Vancouver";

const formatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  dateStyle: "medium",
  timeStyle: "short",
});

export function formatDateTime(date: Date) {
  return formatter.format(date);
}
