import { z } from "zod";

export const staffSignInSchema = z.object({ password: z.string().min(1, "Enter the password").max(200) });
