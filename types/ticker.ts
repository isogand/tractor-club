export interface TickerItem {
  id: string;
  title: string;
  /** Grey label next to the time, e.g. "اخبار تراکتور" */
  source: string;
  /** ISO 8601 */
  publishedAt: string;
  href: string;
}
