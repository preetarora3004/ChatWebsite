import type { ServerSideEvents } from "@workspace/contracts";
import { ApiError, ErrorCode } from "@workspace/http";
import type { GetChatParticipantServicePort } from "@workspace/server/chat/application/interface/inbound/get-chat-participant.service.port";
import type { IMessageCreationService } from "@workspace/server/message/application/interface/inbound/message-creation.service";

export class MessageCreationEvent {
    constructor(
        private readonly getChatParticipant: GetChatParticipantServicePort,
        private readonly messageCreationService: IMessageCreationService,
    ) { }

    public async messageEvent(data: {
        userId: string;
        chatId: string;
        content: string;
        clientMessageId: string;
    }) {
        const chatParticpants = await this.getChatParticipant
            .getChatParticipants(data.chatId)
            .then((e) => e?.format());

        if (!chatParticpants || !chatParticpants) {
            throw new ApiError(
                "Invalid chat",
                ErrorCode.NOT_FOUND.code,
                ErrorCode.NOT_FOUND.statusCode,
            );
        }

        const isExist = chatParticpants.some((idx) => idx.userId === data.userId);

        console.log(isExist)

        if (!isExist) {
            throw new ApiError(
                "Unauthorized message",
                ErrorCode.UNAUTHORIZED.code,
                ErrorCode.UNAUTHORIZED.statusCode,
            );
        }

        const message = await this.messageCreationService.createMessage(
            data.userId,
            data.chatId,
            data.content,
        );

        return {
            messageId: message.messageId,
            userId: message.senderId,
            chatId: message.chatId,
            content: message.content,
            recieverId: chatParticpants,
            clientMessageId: data.clientMessageId,
            status: message.status,
        } as ServerSideEvents["message-client"];
    }
}
