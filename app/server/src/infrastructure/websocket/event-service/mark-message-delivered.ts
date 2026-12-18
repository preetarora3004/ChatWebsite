import type { MarkDeliveredService } from "@workspace/server/message/application/service/message-mark-delivered.service";

export class MarkDelivered {
    constructor(private readonly markDeliveredService: MarkDeliveredService) { }

    async markDelivered(data: {
        messageId: string;
        chatId: string;
        senderId: string;
    }) {
        const delivered = await this.markDeliveredService.markDelivered(
            data.messageId,
        );

        return {
            success: delivered,
        };
    }
}
