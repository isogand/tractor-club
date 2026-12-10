const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * MOCKS. Replace the bodies with the real calls (your Keycloak phone-OTP flow or API); keep the signatures.
 * `phone` is in international format, e.g. "+989013536247".
 */
export async function requestOtp(phone: string): Promise<void> {
  void phone;
  await delay(500);
}

/** Mock: the code "12345" is accepted. */
export async function verifyOtp(phone: string, code: string): Promise<boolean> {
  void phone;
  await delay(500);
  return code === "12345";
}

/** Mock: not connected yet. Real version: signIn("keycloak", { callbackUrl }, { kc_idp_hint: "google" }) */
export async function startGoogleSignIn(): Promise<void> {
  throw new Error("Google sign-in is not connected yet");
}
