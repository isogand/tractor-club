import { bad } from "@/src/lib/api/http";
import { rateLimited, requireUser, tooMany } from "@/src/lib/api/guard";
import { createTicket, listTickets, MAX_BODY, ticketCategories, type TicketCategory } from "@/src/lib/account/support";

export async function GET(request: Request) {
  const g = await requireUser(request);
  if ("error" in g) return g.error;
  return Response.json({ tickets: listTickets(g.user.id) }, { headers: { "cache-control": "no-store" } });
}

/** POST { subject?, category?, body, locale } — signed-in people. Guests (could not log in) send { contact, body }. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.body !== "string" || !body.body.trim() || body.body.length > MAX_BODY) return bad("body");
  const locale = body.locale === "en" ? "en" : "fa";
  const category = (ticketCategories as readonly string[]).includes(String(body.category)) ? (body.category as TicketCategory) : "general";

  const g = await requireUser(request);
  const user = "user" in g ? g.user : null;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(`ticket:${user?.id ?? ip}`, 8)) return tooMany();

  if (user) {
    const t = createTicket({ userId: user.id, subject: String(body.subject ?? ""), category, body: body.body, locale });
    return Response.json(t, { status: 201 });
  }
  const contact = typeof body.contact === "string" ? body.contact.trim().slice(0, 120) : "";
  if (contact.length < 5) return bad("contact");
  const t = createTicket({ userId: null, contact, subject: "", category: "account", body: body.body, locale });
  return Response.json(t, { status: 201 });
}
