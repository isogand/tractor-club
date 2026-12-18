import "server-only";
import { notify } from "./notifications";
import { accountDb as db } from "./schema";

import { ticketCategories, type MessageDTO, type TicketCategory, type TicketDTO, type TicketStatus } from "./support-types";

export { ticketCategories };
export type { MessageDTO, TicketCategory, TicketDTO, TicketStatus };

export const EDIT_WINDOW_MS = 24 * 3_600_000; // a person may fix their own message for a day
export const MAX_BODY = 2000;

const now = () => new Date().toISOString();
const newCode = () => `SP-${Math.floor(10000 + Math.random() * 89999)}`;

interface TRow { id: number; code: string; subject: string; category: TicketCategory; status: TicketStatus; userId: string | null; createdAt: string; lastMessageAt: string }

export function listTickets(userId: string): TicketDTO[] {
  const rows = db.prepare(`SELECT * FROM support_tickets WHERE userId = ? ORDER BY lastMessageAt DESC LIMIT 100`).all(userId) as TRow[];
  const last = db.prepare(`SELECT body, deletedAt FROM support_messages WHERE ticketId = ? ORDER BY id DESC LIMIT 1`);
  const unread = db.prepare(`SELECT COUNT(*) AS c FROM support_messages WHERE ticketId = ? AND sender = 'agent' AND id > COALESCE((SELECT MAX(id) FROM support_messages WHERE ticketId = ? AND sender = 'user'), 0)`);
  return rows.map((t) => {
    const m = last.get(t.id) as { body: string; deletedAt: string | null } | undefined;
    return { id: t.id, code: t.code, subject: t.subject, category: t.category, status: t.status, createdAt: t.createdAt, lastMessageAt: t.lastMessageAt,
      lastMessage: m && !m.deletedAt ? m.body : "", unreadFromAgent: (unread.get(t.id, t.id) as { c: number }).c };
  });
}

export function getTicket(userId: string, id: number): TicketDTO | null {
  return listTickets(userId).find((t) => t.id === id) ?? null;
}

export function listMessages(userId: string, ticketId: number): MessageDTO[] | null {
  const own = db.prepare(`SELECT 1 FROM support_tickets WHERE id = ? AND userId = ?`).get(ticketId, userId);
  if (!own) return null;
  return (db.prepare(`SELECT id, sender, body, createdAt, editedAt, deletedAt FROM support_messages WHERE ticketId = ? ORDER BY id`).all(ticketId) as
    { id: number; sender: MessageDTO["sender"]; body: string; createdAt: string; editedAt: string | null; deletedAt: string | null }[])
    .map((m) => ({ id: m.id, sender: m.sender, body: m.deletedAt ? "" : m.body, createdAt: m.createdAt, editedAt: m.editedAt, deleted: Boolean(m.deletedAt) }));
}

const clean = (s: unknown) => (typeof s === "string" ? s.trim().slice(0, MAX_BODY) : "");

/** Opens a ticket with the first message; an automatic receipt message follows so the chat is never empty. */
export const createTicket = db.transaction((o: { userId: string | null; contact?: string; subject: string; category: TicketCategory; body: string; locale: "fa" | "en" }) => {
  const at = now();
  let code = newCode();
  while (db.prepare(`SELECT 1 FROM support_tickets WHERE code = ?`).get(code)) code = newCode();
  const subject = clean(o.subject).slice(0, 120) || clean(o.body).slice(0, 60);
  const { lastInsertRowid } = db.prepare(`INSERT INTO support_tickets (code, userId, contact, subject, category, status, createdAt, updatedAt, lastMessageAt) VALUES (?, ?, ?, ?, ?, 'open', ?, ?, ?)`)
    .run(code, o.userId, o.contact ?? null, subject, o.category, at, at, at);
  const id = Number(lastInsertRowid);
  const ins = db.prepare(`INSERT INTO support_messages (ticketId, sender, body, createdAt) VALUES (?, ?, ?, ?)`);
  ins.run(id, "user", clean(o.body), at);
  ins.run(id, "system", o.locale === "fa"
    ? `پیام شما با کد پیگیری ${code} ثبت شد. همکاران ما در اولین فرصت پاسخ می‌دهند؛ پاسخ را همین‌جا و در بخش پیام‌ها می‌بینید.`
    : `Your message was received with reference ${code}. Our team will reply as soon as possible; you will see the answer here and in Messages.`, at);
  return { id, code };
});

export function addUserMessage(userId: string, ticketId: number, body: string) {
  const t = db.prepare(`SELECT status FROM support_tickets WHERE id = ? AND userId = ?`).get(ticketId, userId) as { status: TicketStatus } | undefined;
  const text = clean(body);
  if (!t || !text) return null;
  const at = now();
  const { lastInsertRowid } = db.prepare(`INSERT INTO support_messages (ticketId, sender, body, createdAt) VALUES (?, 'user', ?, ?)`).run(ticketId, text, at);
  // a new message re-opens a closed or answered ticket
  db.prepare(`UPDATE support_tickets SET status = 'open', lastMessageAt = ?, updatedAt = ? WHERE id = ?`).run(at, at, ticketId);
  return Number(lastInsertRowid);
}

/** Edit or delete: only your own messages, only while the support team has not answered after it, and within 24 hours. */
export function canChange(userId: string, ticketId: number, messageId: number) {
  const m = db.prepare(
    `SELECT m.id, m.sender, m.createdAt, m.deletedAt, t.userId FROM support_messages m JOIN support_tickets t ON t.id = m.ticketId WHERE m.id = ? AND m.ticketId = ?`,
  ).get(messageId, ticketId) as { id: number; sender: string; createdAt: string; deletedAt: string | null; userId: string | null } | undefined;
  if (!m || m.userId !== userId || m.sender !== "user" || m.deletedAt) return { ok: false as const, reason: "not_found" as const };
  if (Date.now() - new Date(m.createdAt).getTime() > EDIT_WINDOW_MS) return { ok: false as const, reason: "too_old" as const };
  const answered = db.prepare(`SELECT 1 FROM support_messages WHERE ticketId = ? AND id > ? AND sender = 'agent'`).get(ticketId, messageId);
  if (answered) return { ok: false as const, reason: "answered" as const };
  return { ok: true as const };
}

export function editMessage(userId: string, ticketId: number, messageId: number, body: string) {
  const check = canChange(userId, ticketId, messageId);
  const text = clean(body);
  if (!check.ok) return check;
  if (!text) return { ok: false as const, reason: "empty" as const };
  db.prepare(`UPDATE support_messages SET body = ?, editedAt = ? WHERE id = ?`).run(text, now(), messageId);
  return { ok: true as const };
}

export function deleteMessage(userId: string, ticketId: number, messageId: number) {
  const check = canChange(userId, ticketId, messageId);
  if (!check.ok) return check;
  db.prepare(`UPDATE support_messages SET deletedAt = ? WHERE id = ?`).run(now(), messageId);
  return { ok: true as const };
}

export function closeTicket(userId: string, id: number) {
  return db.prepare(`UPDATE support_tickets SET status = 'closed', updatedAt = ? WHERE id = ? AND userId = ?`).run(now(), id, userId).changes === 1;
}

/** Support-team side: used by /api/support/agent/[id] (protected by SUPPORT_AGENT_KEY). */
export function agentReply(ticketId: number, body: string) {
  const t = db.prepare(`SELECT id, code, userId FROM support_tickets WHERE id = ?`).get(ticketId) as { id: number; code: string; userId: string | null } | undefined;
  const text = clean(body);
  if (!t || !text) return false;
  const at = now();
  db.prepare(`INSERT INTO support_messages (ticketId, sender, body, createdAt) VALUES (?, 'agent', ?, ?)`).run(ticketId, text, at);
  db.prepare(`UPDATE support_tickets SET status = 'answered', lastMessageAt = ?, updatedAt = ? WHERE id = ?`).run(at, at, ticketId);
  if (t.userId)
    notify(t.userId, {
      type: "support",
      title: { fa: `پاسخ پشتیبانی به درخواست ${t.code}`, en: `Support replied to ${t.code}` },
      body: { fa: text.slice(0, 120), en: text.slice(0, 120) },
      href: `/profile/support/${t.id}`,
      action: { fa: "مشاهده پاسخ", en: "View reply" },
    });
  return true;
}
