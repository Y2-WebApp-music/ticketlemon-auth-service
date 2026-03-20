import { Elysia, t } from "elysia";
import { jwt } from "@elysiajs/jwt";
import { hashPassword, comparePassword } from "../../lib/passwordManager";
import { AuthService } from './auth.service';
import { UserAuthSchema } from "./auth.model";

const service = new AuthService();

export const authController = new Elysia({ prefix: "/auth" })
    .use(jwt({
        name: "jwt",
        secret: String(process.env.JWT_SECRET),
        exp: "1d",
    }))
    .post("/signup", async ({ body }) => {
        try {
            const existingUser = await service.findEmail(body.email);
            if (existingUser) {
                return { message: "Email already exists" };
            }

            const hash = await hashPassword(body.password);

            const user_data = {
                user_id: body.user_id,
                email: body.email,
                password: hash,
            }

            const user = await service.signUp(user_data);
            return user;
        } catch (error) {
            console.error(error);
        }
    }, { body: UserAuthSchema })

    .post("/login", async ({ body, jwt, cookie: { token } }) => {
        try {
            const user = await service.findEmail(body.email);
            if (!user) {
                return { message: "User not found" };
            }
            const isMatch = await comparePassword(body.password, user.password);
            if (!isMatch) {
                return { message: "Invalid password" };
            }

            token.set({
                value: await jwt.sign({
                    user_id: user.user_id,
                    email: user.email
                }),
                httpOnly: true,
            })

            return {
                token: token.value,
                user
            };
        } catch (error) {
            console.error(error);
        }
    }, { body: UserAuthSchema })

    .get("/", async () => {
        try {
            const users = await service.getAll();
            return users;
        } catch (error) {
            console.error(error);
        }
    })

    .delete("/:id", async ({ params }) => {
        try {
            const deletedUser = await service.deleteById(params.id);
            return {
                message: "User deleted successfully",
                user: deletedUser,
            };
        } catch (error) {
            console.error(error);
        }
    })