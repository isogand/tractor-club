import { authClient } from "@/src/lib/auth-client";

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

/** Redirects the browser to Google; the profile step comes next. */
/** Redirects the browser to Google; the profile step comes next. */
export async function startGoogleSignIn(): Promise<void> {
  const { error } = await authClient.signIn.social({
    provider: "google",
    callbackURL: "/complete-profile", // the proxy adds the locale; a finished account is sent on from there
    errorCallbackURL: "/login", // a failed Google login comes back here with ?error=...
  });
  if (error) throw new Error(error.message ?? "Google sign-in failed");
}
