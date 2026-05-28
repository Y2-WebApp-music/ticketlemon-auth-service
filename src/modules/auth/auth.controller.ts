import { Elysia } from "elysia";
import { jwt } from "@elysiajs/jwt";
import { hashPassword, comparePassword } from "../../lib/passwordManager";
import { AuthService } from "./auth.service";
import { UserAuthSchema, LoginRequest } from "./auth.model";
import { HttpStatus } from "../../types/http";

const service = new AuthService();

export const authController = new Elysia({ prefix: "/auth" })
  .use(
    jwt({
      name: "jwt",
      secret: String(process.env.JWT_SECRET),
      exp: "1d",
    }),
  )
  .post(
    "/signup",
    async ({ body, status }) => {
      try {
        const existingEmail = await service.findByEmail(body.email);
        if (existingEmail) {
          return status(HttpStatus.UNAUTHORIZED, {
            message: "Email already exists",
          });
        }

        const existingUserId = await service.findByUserId(body.user_id);
        if (existingUserId) {
          return status(HttpStatus.UNAUTHORIZED, {
            message: "User ID already exists",
          });
        }

        const hash = await hashPassword(body.password);

        const user_data = {
          user_id: body.user_id,
          email: body.email,
          password: hash,
        };

        const user = await service.signUp(user_data);
        return status(HttpStatus.CREATED, user);
      } catch (error) {
        console.error(error);
        return status(HttpStatus.INTERNAL_SERVER_ERROR);
      }
    },
    { body: UserAuthSchema },
  )

  .post(
    "/login",
    async ({ body, jwt, cookie: { token }, status }) => {
      try {
        const user = await service.findByEmail(body.email);
        if (!user) {
          return status(HttpStatus.NOT_FOUND, { message: "User not found" });
        }
        const isMatch = await comparePassword(body.password, user.password);
        if (!isMatch) {
          return status(HttpStatus.UNAUTHORIZED, {
            message: "Invalid email or password",
          });
        }

        const userServiceUrl =
          process.env.USER_SERVICE_URL ?? "http://ticketlemon-user-service:8002";
        let org_name: string | null = null;
        try {
          const res = await fetch(`${userServiceUrl}/user/${user.user_id}`);
          if (res.ok) {
            const profile = (await res.json()) as { org_name?: string | null };
            org_name = profile.org_name ?? null;
          }
        } catch (error) {
          console.error("Failed to fetch user profile from user-service", error);
        }

        token.set({
          value: await jwt.sign({
            email: user.email,
          }),
          httpOnly: true,
        });

        const { password: _password, ...safeUser } = user;
        return status(HttpStatus.OK, {
          token: token.value,
          org_name,
          user: { ...safeUser, org_name },
        });
      } catch (error) {
        console.error(error);
        return status(HttpStatus.INTERNAL_SERVER_ERROR);
      }
    },
    { body: LoginRequest },
  )

  .get("/", async () => {
    try {
      const users = await service.getAll();
      return users;
    } catch (error) {
      console.error(error);
    }
  })

  .delete("/:id", async ({ params: { id }, status }) => {
    try {
      const user = await service.findByUserId(id);
      if (!user) {
        return status(HttpStatus.NOT_FOUND, { message: "User not found" });
      }

      const deletedUser = await service.deleteById(id);

      return status(HttpStatus.OK, {
        message: "User deleted successfully",
        user: deletedUser,
      });
    } catch (error) {
      console.error(error);
      return status(HttpStatus.INTERNAL_SERVER_ERROR);
    }
  })

  .post("/logout", async ({ cookie: { token }, status }) => {
    try {
      token.set({ value: "", maxAge: 0 });
      return status(HttpStatus.OK, { message: "Logout successful" });
    } catch (error) {
      console.error(error);
      return status(HttpStatus.INTERNAL_SERVER_ERROR);
    }
  });
