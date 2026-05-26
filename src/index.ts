import { Elysia } from "elysia";
import { authController } from "./modules/auth/auth.controller";

const port = Number(process.env.PORT) || 8001;

const app = new Elysia()
  .get("/", () => "Hello Elysia")
  .use(authController)
  .listen({
    port,
    hostname: "0.0.0.0",
  });

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`,
);
