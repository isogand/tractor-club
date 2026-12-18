"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { asset } from "@/src/lib/asset";
import type { MessageDTO, TicketDTO } from "@/src/lib/account/support-types";

export class ApiError extends Error {
  constructor(public status: number, public code: string) { super(code); }
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(asset(path), { ...init, headers: { "content-type": "application/json", ...init?.headers } });
  if (!response.ok) throw new ApiError(response.status, (await response.json().catch(() => ({})))?.error ?? "error");
  return response.json();
}

export const supportKeys = {
  tickets: ["support", "tickets"] as const,
  ticket: (id: number) => ["support", "ticket", id] as const,
};

export const useTickets = (enabled = true) =>
  useQuery({ queryKey: supportKeys.tickets, queryFn: () => api<{ tickets: TicketDTO[] }>("/api/support/tickets").then((r) => r.tickets), enabled });

/** The open conversation refreshes every 15 s so an answer from the team shows up without a reload. */
export const useTicket = (id: number | null) =>
  useQuery({
    queryKey: supportKeys.ticket(id ?? 0),
    queryFn: () => api<{ ticket: TicketDTO; messages: MessageDTO[] }>(`/api/support/tickets/${id}`),
    enabled: id !== null,
    refetchInterval: 15_000,
  });

export function useCreateTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { body: string; subject?: string; category?: string; locale: string; contact?: string }) =>
      api<{ id: number; code: string }>("/api/support/tickets", { method: "POST", body: JSON.stringify(v) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["support"] }),
  });
}

export function useSendMessage(ticketId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => api(`/api/support/tickets/${ticketId}/messages`, { method: "POST", body: JSON.stringify({ body }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["support"] }),
  });
}

export function useEditMessage(ticketId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: number; body: string }) => api(`/api/support/tickets/${ticketId}/messages/${v.id}`, { method: "PATCH", body: JSON.stringify({ body: v.body }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: supportKeys.ticket(ticketId) }),
  });
}

export function useDeleteMessage(ticketId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api(`/api/support/tickets/${ticketId}/messages/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["support"] }),
  });
}

export function useCloseTicket(ticketId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api(`/api/support/tickets/${ticketId}`, { method: "PATCH", body: JSON.stringify({ status: "closed" }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["support"] }),
  });
}
