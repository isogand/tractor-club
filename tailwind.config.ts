import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";
import plugin from "tailwindcss/plugin";
import animate from "tailwindcss-animate";

/**
 * Colors come from CSS variables (see src/styles/globals.css) stored as
 * "R G B" channels, so opacity modifiers like `bg-brand/60` work and the
 * light/dark themes switch by only changing the variables.
 */
const color = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config = {
    // next-themes with attribute="data-theme"
    darkMode: ["selector", '[data-theme="dark"]'],
    content: ["./app/**/*.{ts,tsx,mdx}", "./components/**/*.{ts,tsx}"],

    theme: {
        extend: {
            /* ---------- Breakpoints ----------
             * Kept alongside the defaults (sm/md/lg) so shadcn/ui components still work.
             * tablet / desktop are the names used in the layout plan.
             */
            screens: {
                tablet: "768px",
                desktop: "1024px",
                wide: "1440px",
            },

            /* ---------- Colors ---------- */
            colors: {
                background: color("background"),
                foreground: color("foreground"),
                card: {
                    DEFAULT: color("card"),
                    foreground: color("card-foreground"),
                },
                muted: {
                    DEFAULT: color("muted"),
                    foreground: color("muted-foreground"),
                },
                border: color("border"),
                input: color("input"),
                ring: color("ring"),

                // Club identity
                brand: {
                    DEFAULT: color("brand"), // main red (header, buttons)
                    foreground: color("brand-foreground"),
                    text: color("brand-text"), // red used as TEXT (lighter in dark mode for contrast)
                    dark: color("brand-dark"), // hero / page-banner background
                    deep: color("brand-deep"), // deepest red (gradients)
                },
                accent: {
                    DEFAULT: color("accent"), // gold: active nav, countdown, secondary CTA
                    foreground: color("accent-foreground"),
                },

                // Match state
                win: color("win"),
                draw: color("draw"),
                loss: color("loss"),
                live: color("live"),
            },

            /* ---------- Typography ---------- */
            fontFamily: {
                // --font-sans switches to Vazirmatn first when <html lang="fa">
                sans: ["var(--font-sans)", ...defaultTheme.fontFamily.sans],
            },
            fontSize: {
                // Big page titles ("Featured News", "Players")
                title: ["clamp(1.75rem, 3.5vw, 2.5rem)", { lineHeight: "1.2", fontWeight: "800" }],
                // Hero slogan
                display: ["clamp(2.5rem, 7vw, 5rem)", { lineHeight: "1.1", fontWeight: "800" }],
            },

            /* ---------- Shape & layout ---------- */
            borderRadius: {
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
            },
            maxWidth: {
                content: "1296px", // main content width on the original site
            },
            spacing: {
                topbar: "2.25rem", // black strip with Ticket / Shop / Fanclub …
                header: "3.5rem", // red main nav
                "bottom-nav": "4.25rem", // mobile bottom bar
                "safe-t": "env(safe-area-inset-top, 0px)",
                "safe-b": "env(safe-area-inset-bottom, 0px)",
            },
            zIndex: {
                header: "40",
                widget: "45", // floating match widget
                overlay: "50", // mobile menu, dialogs
                toast: "60",
            },

            /* ---------- Effects ---------- */
            boxShadow: {
                glow: "0 0 40px -10px rgb(var(--brand) / 0.6)",
            },
            backgroundImage: {
                // dark overlay over photos that carry text (hero, news cards, trophies)
                "photo-overlay":
                    "linear-gradient(to top, rgb(0 0 0 / 0.85), rgb(0 0 0 / 0.35) 55%, rgb(0 0 0 / 0.1))",
                "brand-fade":
                    "radial-gradient(ellipse at top, rgb(var(--brand-dark)), rgb(var(--brand-deep)) 70%)",
            },

            /* ---------- Motion ---------- */
            keyframes: {
                // News ticker. Use `animate-marquee rtl:animate-marquee-rtl`
                marquee: {
                    from: { transform: "translateX(0)" },
                    to: { transform: "translateX(-50%)" },
                },
                "marquee-rtl": {
                    from: { transform: "translateX(0)" },
                    to: { transform: "translateX(50%)" },
                },
                // Dot next to "Live Stream" (only render when a match is live)
                "pulse-live": {
                    "0%, 100%": { opacity: "1", transform: "scale(1)" },
                    "50%": { opacity: "0.4", transform: "scale(0.8)" },
                },
                // Radix accordion ("Match Info" rows, month groups)
                "accordion-down": {
                    from: { height: "0" },
                    to: { height: "var(--radix-accordion-content-height)" },
                },
                "accordion-up": {
                    from: { height: "var(--radix-accordion-content-height)" },
                    to: { height: "0" },
                },
            },
            animation: {
                marquee: "marquee 45s linear infinite",
                "marquee-rtl": "marquee-rtl 45s linear infinite",
                "pulse-live": "pulse-live 1.4s ease-in-out infinite",
                "accordion-down": "accordion-down 0.2s ease-out",
                "accordion-up": "accordion-up 0.2s ease-out",
            },
        },
    },

    plugins: [
        animate,
        // Shared page wrapper: <div className="page-container">
        plugin(({ addComponents, theme }) => {
            addComponents({
                ".page-container": {
                    width: "100%",
                    maxWidth: theme("maxWidth.content"),
                    marginInline: "auto",
                    paddingInline: "1rem",
                    [`@media (min-width: ${theme("screens.tablet")})`]: {
                        paddingInline: "2rem",
                    },
                },
            });
        }),
    ],
} satisfies Config;

export default config;