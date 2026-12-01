/** The small cross ornament used on badges and section headings. */
export function Ornament({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 12 12" fill="currentColor" className={className}>
      <path d="M4 0h4v4h4v4H8v4H4V8H0V4h4z" />
    </svg>
  );
}
