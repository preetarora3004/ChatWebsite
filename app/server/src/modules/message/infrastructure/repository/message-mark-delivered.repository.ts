import { MessageStatus, type PrismaClient } from "@workspace/db/client";

export class MarkDeliveredRepository {
    constructor(private readonly client: PrismaClient) { }

    async markDelivered(messageId: string) {
        const message = await this.client.message.update({
            where: {
                id: messageId,
            },
            data: {
                status: MessageStatus.DELIVERED,
            },
        });

        return true;
    }
}
