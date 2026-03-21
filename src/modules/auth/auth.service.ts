import { prisma } from "../../lib/db";
import { UserAuth } from './auth.model';

export class AuthService {
    async signUp(data: UserAuth) {
        return prisma.user_Auth.create({ data });
    }

    async findEmail(email: string) {
        return prisma.user_Auth.findUnique({ where: { email } });
    }

    async getAll() {
        return prisma.user_Auth.findMany();
    }

    async deleteById(id: string) {
        return prisma.user_Auth.delete({ where: { user_id: id } });
    }
}