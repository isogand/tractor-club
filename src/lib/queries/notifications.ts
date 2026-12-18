"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { useLocale } from "next-intl";
import { asset } from "@/src/lib/asset";
import type { NotificationDTO, NotificationType } from "@/src/lib/account/notifications-types";

export interface NotificationPage { items: NotificationDTO[]; nextBefore: number | null; unread: number }

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(asset(path), { ...init, headers: { "content-type": "application/json", ...init?.headers } });
  if (!response.ok) throw new Error(`${path} ${response.status}`);
  return response.json();
}

export const notificationKeys = {
  all: ["notifications"] as const,
  list: (locale: string, types?: NotificationType[]) => ["notifications", "list", locale, types?.join(",") ?? "all"] as const,
  unread: ["notifications", "unread"] as const,
};

/** Number on the bell. Starts from what the server rendered, then re-checks every minute and when the tab is focused. */
export function useUnreadCount(initial: number, enabled: boolean) {
  const locale = useLocale();
  return useQuery({
    queryKey: notificationKeys.unread,
    queryFn: async () => (await api<NotificationPage>(`/api/notifications?limit=1&locale=${locale}`)).unread,
    initialData: initial,
    staleTime: 30_000,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function useNotifications(types: NotificationType[] | undefined, enabled = true) {
  const locale = useLocale();
  return useInfiniteQuery({
    queryKey: notificationKeys.list(locale, types),
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam }) =>
      api<NotificationPage>(`/api/notifications?locale=${locale}&limit=15${types?.length ? `&type=${types.join(",")}` : ""}${pageParam ? `&before=${pageParam}` : ""}`),
    getNextPageParam: (last) => last.nextBefore ?? undefined,
    enabled,
    staleTime: 15_000,
  });
}

/** Marks as read right away on screen, then tells the server (and puts it back if that fails). */
export function useMarkRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (arg: { ids: number[] } | { all: true }) => api<{ unread: number }>("/api/notifications/read", { method: "POST", body: JSON.stringify(arg) }),
    onMutate: async (arg) => {
      await queryClient.cancelQueries({ queryKey: notificationKeys.all });
      const snapshots = queryClient.getQueriesData<InfiniteData<NotificationPage>>({ queryKey: ["notifications", "list"] });
      let marked = 0;
      queryClient.setQueriesData<InfiniteData<NotificationPage>>({ queryKey: ["notifications", "list"] }, (data) =>
        data && {
          ...data,
          pages: data.pages.map((page) => ({
            ...page,
            items: page.items.map((n) => {
              if (n.read || !("all" in arg || arg.ids.includes(n.id))) return n;
              marked++;
              return { ...n, read: true };
            }),
          })),
        },
      );
      const previousUnread = queryClient.getQueryData<number>(notificationKeys.unread);
      if (previousUnread !== undefined) queryClient.setQueryData(notificationKeys.unread, "all" in arg ? 0 : Math.max(0, previousUnread - marked));
      return { snapshots, previousUnread };
    },
    onError: (_e, _a, ctx) => {
      ctx?.snapshots.forEach(([key, data]) => queryClient.setQueryData(key, data));
      if (ctx?.previousUnread !== undefined) queryClient.setQueryData(notificationKeys.unread, ctx.previousUnread);
    },
    onSuccess: ({ unread }) => queryClient.setQueryData(notificationKeys.unread, unread),
  });
}

export function useDeleteNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api<{ unread: number }>(`/api/notifications/${id}`, { method: "DELETE" }),
    onSuccess: ({ unread }) => {
      queryClient.setQueryData(notificationKeys.unread, unread);
      void queryClient.invalidateQueries({ queryKey: ["notifications", "list"] });
    },
  });
}
