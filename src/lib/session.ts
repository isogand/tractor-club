import { headers } from "next/headers";
import { auth } from "./auth";

/** Server only: the current session (or null). */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}
