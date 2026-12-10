import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { phoneNumber } from "better-auth/plugins";
import { db } from "./db";
import { sendSms } from "./sms";

/** Profile fields. `input: false` = only our server routes can write them, never the browser. */
const serverOnly = { type: "string", required: false, input: false } as const;

export const auth = betterAuth({
  database: db,

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },

  user: {
    additionalFields: {
      firstName: serverOnly,
      lastName: serverOnly,
      birthDate: serverOnly, // gregorian "YYYY-MM-DD"
      gender: serverOnly, // "male" | "female"
      country: serverOnly, // ISO code
      nationalCode: { ...serverOnly, returned: false }, // never sent to the browser
      fanNumber: serverOnly,
      referredBy: serverOnly, // fan number of the person who invited this user
      profileCompletedAt: serverOnly, // ISO date; empty = the account is not "logged in" yet
      notifyPrefs: serverOnly, // JSON: { news, video, gallery, live }
    },
  },

  plugins: [
    phoneNumber({
      otpLength: 5,
      expiresIn: 120,
      sendOTP: ({ phoneNumber: phone, code }) => {
        void sendSms(phone, `کد ورود تراکتور: ${code}`).catch((error) =>
          console.error("SMS failed", error),
        );
      },
      signUpOnVerification: {
        getTempEmail: (phone) =>
          `${phone.replace("+", "")}@phone.tractor-club.local`,
        getTempName: (phone) => phone,
      },
    }),
    nextCookies(), // keep it last
  ],
});
