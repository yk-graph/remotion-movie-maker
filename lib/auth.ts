import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { isAllowedEmail } from "./allowed-emails";
import { db } from "./db";
import * as schema from "./db/schema";

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const auth = betterAuth({
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (productionHost ? `https://${productionHost}` : "http://localhost:3000"),
  database: drizzleAdapter(db, { provider: "pg", schema }),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      prompt: "select_account",
    },
  },
  user: {
    // Runs before a user is created and on every Google sign-in.
    validateUserInfo: ({ user }) => {
      if (!user.emailVerified || !isAllowedEmail(user.email)) {
        return { error: "email_not_allowed" };
      }
    },
  },
  // Must be the last plugin so that server actions can set cookies.
  plugins: [nextCookies()],
});
