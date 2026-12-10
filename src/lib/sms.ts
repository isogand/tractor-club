/** Server only. Sends one SMS. */
export async function sendSms(phone: string, text: string): Promise<void> {
  if (process.env.NODE_ENV !== "production") {
    // development: read the code from the terminal, no SMS is sent
    console.log(`[SMS -> ${phone}] ${text}`);
    return;
  }

  // TODO: call your SMS provider here (Kavenegar, Ghasedak, ...). Keep the API key in an env var.
  throw new Error("SMS provider is not configured");
}