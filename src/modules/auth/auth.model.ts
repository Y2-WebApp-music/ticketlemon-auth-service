import { t } from "elysia";

export const UserAuthSchema = t.Object({
  user_id: t.String(),
  email: t.String(),
  password: t.String(),
});
export type UserAuthSchema = typeof UserAuthSchema.static;
