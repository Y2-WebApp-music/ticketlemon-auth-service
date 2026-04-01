import { t } from "elysia";

export const UserAuthDTO = t.Object({
  user_id: t.String(),
  email: t.String(),
  password: t.String(),
});
export type UserAuthDTO = typeof UserAuthDTO.static;
