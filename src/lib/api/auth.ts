import { authClient } from "@/src/lib/auth-client";
import { nextQuery } from "@/src/lib/auth/next";

/** `phone` is in international format, e.g. "+989*********". */
export async function requestOtp(phone: string): Promise<void> {
  const { error } = await authClient.phoneNumber.sendOtp({
    phoneNumber: phone,
  });
  if (error) throw new Error(error.message ?? "Could not send the code");
}

/** Resolves true when the code is right (and the session cookie is set). */
export async function verifyOtp(phone: string, code: string): Promise<boolean> {
  const { data, error } = await authClient.phoneNumber.verify({
    phoneNumber: phone,
    code,
  });

  if (error) {
    console.error("OTP verification failed:", error);
    return false;
  }

  return Boolean(data);
}

/** Redirects the browser to Google; the profile step comes next, then back to `next`. */
export async function startGoogleSignIn(next?: string | null): Promise<void> {
  const { error } = await authClient.signIn.social({
    provider: "google",
    callbackURL: `/complete-profile${nextQuery(next)}`,
    errorCallbackURL: "/login",
  });
  if (error) throw new Error(error.message ?? "Google sign-in failed");
}

/** Sends a 5-digit code to the email (creates the account on first use). */
export async function requestEmailOtp(email: string): Promise<void> {
  const { error } = await authClient.emailOtp.sendVerificationOtp({ email, type: "sign-in" });
  if (error) throw new Error(error.message ?? "Could not send the code");
}

export async function verifyEmailOtp(email: string, code: string): Promise<boolean> {
  const { data, error } = await authClient.signIn.emailOtp({ email, otp: code });
  if (error) {
    console.error("Email OTP verification failed:", error);
    return false;
  }
  return Boolean(data);
}

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
