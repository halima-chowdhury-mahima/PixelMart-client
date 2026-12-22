
import { createAuthClient } from "better-auth/react";
import {
  inferAdditionalFields,
  jwtClient,
} from "better-auth/client/plugins";
import type { auth } from "./auth";

export const authClient = createAuthClient({
  baseURL:
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000",

  plugins: [
    inferAdditionalFields<typeof auth>(),
    jwtClient(),
  ],
});
