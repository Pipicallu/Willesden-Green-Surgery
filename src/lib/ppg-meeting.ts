export interface PpgMeetingDisplay {
  label: string;
  dateTime?: string;
}

const unconfirmed: PpgMeetingDisplay = { label: "Date to be confirmed" };

/** Storyblok values without an offset represent the practice's London wall time. */
export function formatPpgMeeting(value?: string): PpgMeetingDisplay {
  if (typeof value !== "string" || !value.trim()) return unconfirmed;
  const source = value.trim();
  const parts = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})?)?$/.exec(source);
  if (!parts) return unconfirmed;

  const [, year, month, day, hour, minute, second, offset] = parts;
  const fields = [Number(year), Number(month), Number(day), Number(hour ?? 0), Number(minute ?? 0), Number(second ?? 0)];
  const calendar = new Date(0);
  calendar.setUTCFullYear(fields[0], fields[1] - 1, fields[2]);
  calendar.setUTCHours(fields[3], fields[4], fields[5], 0);
  const actual = [calendar.getUTCFullYear(), calendar.getUTCMonth() + 1, calendar.getUTCDate(), calendar.getUTCHours(), calendar.getUTCMinutes(), calendar.getUTCSeconds()];
  if (fields[0] < 1 || fields.some((field, index) => field !== actual[index])) return unconfirmed;

  const date = offset ? new Date(source.replace(" ", "T")) : calendar;
  if (!Number.isFinite(date.getTime())) return unconfirmed;
  const timeZone = offset ? "Europe/London" : "UTC";
  const dateLabel = new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeZone }).format(date);
  const timeLabel = hour === undefined ? "" : new Intl.DateTimeFormat("en-GB", {
    hour: "numeric", minute: "2-digit", hour12: true, timeZone,
  }).format(date);

  return {
    label: `${dateLabel}${timeLabel ? ` at ${timeLabel}` : ""}`,
    dateTime: offset ? date.toISOString() : source.replace(" ", "T"),
  };
}
