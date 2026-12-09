import type { PrismaClient } from "@workspace/db/client";

export class CreateChatRepository {
    constructor(private readonly client: PrismaClient) { }

    public async createChat(
        userId: string,
        participantId: string,
    ) {
        const chat = await this.client.chat.create({
            data: {},
        });

        const chatParticiapnts = await Promise.all([
            await this.client.chatMembers.create({
                data: {
                    chatId: chat.id,
                    userId: participantId,
                },
            }),

            await this.client.chatMembers.create({
                data: {
                    chatId: chat.id,
                    userId: userId,
                },
            }),
        ]);

        return chat;
    }
}
