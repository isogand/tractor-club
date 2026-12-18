import { Skeleton } from "@/src/components/ui/skeleton";

/** Shown while a page is being prepared on the server: the shape of a typical page, not a text. */
export default function Loading() {
  return (
    <div className="page-container space-y-10 py-10" aria-busy aria-live="polite">
      <div className="space-y-3">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-5 tablet:grid-cols-2 desktop:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-[16/10] w-full rounded-xl" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
