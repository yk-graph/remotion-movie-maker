import "server-only";
import { headers } from "next/headers";
import { cache } from "react";
import { isAllowedEmail } from "./allowed-emails";
import { auth } from "./auth";

export const getCurrentUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  // Check again so that removing an email also blocks existing sessions.
  return session && isAllowedEmail(session.user.email) ? session.user : null;
});
