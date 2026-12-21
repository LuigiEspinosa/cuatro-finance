import { createAuthClient } from "better-auth/react";
import { twoFactorClient } from "better-auth/plugins";

// FR-16: no base URL, so in the browser every sign-in request goes to the page's own origin.
export const authClient = createAuthClient({
  plugins: [twoFactorClient()],
});
