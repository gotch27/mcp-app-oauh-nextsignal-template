import { z } from "zod";

export const fruitSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string(),
  flavor: z.string(),
  region: z.string(),
  notes: z.string(),
});

export const profileSchema = z.object({
  userId: z.string(),
  displayName: z.string(),
  email: z.string().optional(),
  organizationId: z.string().optional(),
  roles: z.array(z.string()),
  permissions: z.array(z.string()),
  source: z.enum(["token", "workos-api"]),
});

export const fruitSearchOutputSchema = z.object({
  query: z.string(),
  results: z.array(fruitSchema),
  profile: profileSchema,
  generatedAt: z.string(),
});
