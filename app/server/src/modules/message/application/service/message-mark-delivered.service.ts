import type { MarkDeliveredRepository } from "../../infrastructure/repository/message-mark-delivered.repository";

export class MarkDeliveredService {
    constructor(
        private readonly markDeliveredRepository: MarkDeliveredRepository,
    ) { }

    async markDelivered(messageId: string) {
        const message = await this.markDeliveredRepository.markDelivered(messageId);

        //fix
        if(!message) throw new Error("Not able to mark delivered")

        return message;
    }
}
