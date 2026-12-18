import { notFound } from "next/navigation";

/**
 * Catch-all: any URL under a valid language that no page matches ends up here, so the person sees
 * the 404 page in their language, inside the normal header and footer (see ../not-found.tsx).
 */
export default function CatchAll() {
  notFound();
}
