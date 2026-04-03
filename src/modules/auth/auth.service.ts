import { prisma } from "../../lib/db";
import { UserAuthSchema } from "./auth.model";

export class AuthService {
  async signUp(data: UserAuthSchema) {
    return prisma.user_Auth.create({ data });
  }

  async findByEmail(email: string) {
    return prisma.user_Auth.findUnique({ where: { email } });
  }

  async findByUserId(id: string) {
    return prisma.user_Auth.findUnique({ where: { user_id: id } });
  }

  async getAll() {
    return prisma.user_Auth.findMany();
  }

  async deleteById(id: string) {
    return prisma.user_Auth.delete({ where: { user_id: id } });
  }
}
