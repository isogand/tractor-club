"use client";

/** Last resort: the layout itself crashed. Plain markup, no providers. */
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="fa" dir="rtl">
      <body style={{ fontFamily: "Tahoma, sans-serif", background: "#121111", color: "#f5f5f5", display: "grid", minHeight: "100vh", placeItems: "center", textAlign: "center" }}>
        <div>
          <h1 style={{ fontSize: 28 }}>مشکلی پیش آمد</h1>
          <p style={{ opacity: 0.7 }}>خطای غیرمنتظره‌ای رخ داد. Something went wrong.</p>
          <button onClick={reset} style={{ marginTop: 20, height: 44, padding: "0 28px", borderRadius: 999, border: 0, background: "#ca0000", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
            تلاش دوباره / Retry
          </button>
        </div>
      </body>
    </html>
  );
}
