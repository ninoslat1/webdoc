import { createEnv } from "@t3-oss/env-core";
import * as z from "zod";
 
export const env = createEnv({
  server: {
    ADMIN_USERNAME: z.string().min(1),
    ADMIN_PASSWORD: z.string().min(1),
  },
  clientPrefix: "PUBLIC_",
  client: {
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});