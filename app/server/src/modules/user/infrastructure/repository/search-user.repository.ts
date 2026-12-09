import type { PrismaClient } from "@workspace/db/client";
import type { ISearchUserRepository } from "../../application/interface/outbound/search-user-repository.port";

export class SearchUserRepository implements ISearchUserRepository {
    constructor(private readonly prisma: PrismaClient) { }

    async searchUser(name: string): Promise<{ id: string; username: string }[]> {
        const users = await this.prisma.$queryRaw<
            { id: string; username: string }[]
        >`
            SELECT id, username
            FROM "User"
            WHERE username LIKE ${`${name.toLowerCase()}%`}
            OR username LIKE ${`%${name}%`}
            LIMIT 10
        `;

        return users;
    }
}
