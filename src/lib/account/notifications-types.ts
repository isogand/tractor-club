export type NotificationType = "order" | "news" | "video" | "gallery" | "live" | "support" | "promo" | "system" | "match";
export const notificationTypes: readonly NotificationType[] = ["order", "news", "video", "gallery", "live", "support", "promo", "system", "match"];

export interface NotificationDTO {
  id: number;
  type: NotificationType;
  title: string;
  body: string;
  href: string | null;
  action: string | null;
  read: boolean;
  createdAt: string;
}

