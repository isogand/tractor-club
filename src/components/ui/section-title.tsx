import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/src/components/ui/button";
import { Link } from "@/src/i18n/navigation";
import { cn } from "@/src/lib/utils";

export function TitleMarker() {
  return (
    <svg
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      width="12"
      height="50"
      fill="none"
      viewBox="0 0 24 50"
      color="#c20505"
      className="shrink-0 rtl:rotate-180"
    >
      <path
        fill="currentColor"
        d="M0 0h4.8v9.756h9.6v9.756H24v9.756h-1.622l.421.742.001.478h-.27l-.693-1.22h-.54l.693 1.22h-.54l-.694-1.22h-.54l.693 1.22h-.541l-.694-1.22h-.54l.693 1.22h-.54l-.694-1.22h-.541l.694 1.22h-.54l-.694-1.22h-.54l.692 1.22h-.54l-.694-1.22h-.54l.693 1.22h-.54l-.694-1.22h-.54l.693 1.22h-.54L14.4 29.5v.952l.02.035h-.02v8.536h-1.618l.418.735v.485h-.265l-.694-1.22h-.54l.693 1.22h-.54l-.694-1.22h-.54l.692 1.22h-.54l-.693-1.22h-.54l.692 1.22h-.54l-.694-1.22h-.54l.693 1.22h-.54l-.694-1.22h-.54l.693 1.22h-.54l-.694-1.22h-.541l.693 1.22h-.54l-.694-1.22h-.54l.692 1.22h-.54L4.8 39.25v.951l.024.042H4.8v8.537H3.186l.414.728V50h-.262l-.693-1.22h-.54L2.798 50h-.541l-.693-1.22h-.54L1.717 50h-.54l-.694-1.22H0V29.269h3.6v-.697l.396.697h.54L3.6 27.62v-.952l1.2 2.113v-.95l-1.2-2.114v-.953l1.2 2.114v-.952l-1.2-2.114v-.95l1.2 2.113v-.952l-1.2-2.114v-.951l1.2 2.113v-.952l-1.48-2.607h-.542l.694 1.22h-.54l-.694-1.22h-.54l.693 1.22h-.54l-.694-1.22H.616l.693 1.22H.77l-.694-1.22H0zm0 20.33.228.402H0zm0 28.552L.635 50h-.54L0 49.834zm3.86-29.37.94 1.656v-.952l-.4-.704z"
      ></path>
    </svg>
  );
}

interface SectionTitleProps {
  id?: string;
  children: ReactNode;
  href?: string;
  actionLabel?: string;
  className?: string;
}

export function SectionTitle({
  id,
  children,
  href,
  actionLabel,
  className,
}: SectionTitleProps) {
  return (
    <div
      className={cn("mb-6 flex w-full items-center justify-between", className)}
    >
      <div className="flex items-center justify-start gap-3 whitespace-nowrap">
        <TitleMarker />

        <h3 id={id} className="font-black section-title-font m-0">
          {children}
        </h3>
      </div>

      {href && actionLabel && (
        <Button
          asChild
          variant="outline"
          size="sm"
          className="h-10 shrink-0 rounded-lg px-5 gap-1 font-content text-body3 text-foreground max-tablet:hidden"
          endIcon={<ArrowRight className="size-5! rtl:rotate-180" />}
        >
          <Link href={href}>{actionLabel}</Link>
        </Button>
      )}
    </div>
  );
}
