import type { Match } from "@/src/types";

/** Pure helpers (no server-only), so the browser can build the Google link without a request. */

const MATCH_MINUTES = 120; // 90' + half-time + a little extra
const pad = (n: number) => String(n).padStart(2, "0");

/** 2026-03-01T14:30:00.000Z -> 20260301T143000Z */
const stamp = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;

export function matchTitle(match: Match, clubName: string) {
  return match.isHome ? `${clubName} - ${match.opponent.name}` : `${match.opponent.name} - ${clubName}`;
}

export function matchEnd(match: Match) {
  return new Date(new Date(match.kickoff).getTime() + MATCH_MINUTES * 60_000);
}

/** The "add to Google Calendar" link: opens Google's own page with everything filled in. */
export function googleCalendarUrl(match: Match, clubName: string, details = "") {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: matchTitle(match, clubName),
    dates: `${stamp(new Date(match.kickoff))}/${stamp(matchEnd(match))}`,
    location: match.venue,
    details: [match.competition.name, details].filter(Boolean).join("\n"),
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

const escapeText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** RFC 5545: lines longer than 75 bytes are folded; never cut in the middle of a UTF-8 character. */
function fold(line: string) {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const out: string[] = [];
  let cur = "";
  let bytes = 0;
  let limit = 75;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (bytes + b > limit) {
      out.push(cur);
      cur = "";
      bytes = 0;
      limit = 74; // continuation lines start with one space
    }
    cur += ch;
    bytes += b;
  }
  out.push(cur);
  return out.join("\r\n ");
}

/** A calendar file with one event and two alarms (one day before, two hours before). */
export function buildIcs(match: Match, o: { clubName: string; url: string; alarmLabel: string; host: string }) {
  const title = matchTitle(match, o.clubName);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${o.clubName}//Match Calendar//FA`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:match-${match.id}@${o.host}`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(new Date(match.kickoff))}`,
    `DTEND:${stamp(matchEnd(match))}`,
    `SUMMARY:${escapeText(title)}`,
    `LOCATION:${escapeText(match.venue)}`,
    `DESCRIPTION:${escapeText(`${match.competition.name}\n${o.url}`)}`,
    `URL:${o.url}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText(`${o.alarmLabel}: ${title}`)}`,
    "TRIGGER:-PT2H",
    "END:VALARM",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText(`${o.alarmLabel}: ${title}`)}`,
    "TRIGGER:-P1D",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}
