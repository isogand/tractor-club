"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="w-full h-full flex items-center">
      <p>مشکلی پیش آمد.</p>
      <button onClick={reset}>تلاش دوباره</button>
    </div>
  );
}
