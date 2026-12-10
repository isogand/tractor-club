import { Button, type ButtonProps } from "@/src/components/ui/button";
import { cn } from "@/src/lib/utils";

/** Full-width submit button with a spinner while `loading` (also disabled, so it cannot be clicked twice). */
export function SubmitButton({
  loading,
  children,
  className,
  ...props
}: ButtonProps & { loading: boolean }) {
  return (
    <Button
      type="submit"
      size="lg"
      disabled={loading}
      aria-busy={loading}
      className={cn("w-full rounded-sm", className)}
      {...props}
    >
      {loading && (
        <span
          aria-hidden
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </Button>
  );
}
