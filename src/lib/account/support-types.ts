export type TicketStatus = "open" | "answered" | "closed";
export const ticketCategories = ["general", "account", "order", "payment", "ticket", "other"] as const;
export type TicketCategory = (typeof ticketCategories)[number];

export interface TicketDTO {
  id: number; code: string; subject: string; category: TicketCategory; status: TicketStatus;
  createdAt: string; lastMessageAt: string; lastMessage: string; unreadFromAgent: number;
}
export interface MessageDTO {
  id: number; sender: "user" | "agent" | "system"; body: string; createdAt: string; editedAt: string | null; deleted: boolean;
}

