import { ApiError, ErrorCode } from "@workspace/http";
import type { ICreateFriendRequest } from "../interface/outbound/create-friend-request.repository.port";
import { FriendRequest } from "../../domain/entities/friendRequest";
import { eventBus } from "../../../../infrastructure/websocket/ws-composition";

export class CreateFriendRequestService {
    constructor(private readonly createFriendRequest: ICreateFriendRequest) { }

    async sendRequest(
        senderId: string,
        recieverId: string,
    ): Promise<FriendRequest> {
        const request = await this.createFriendRequest.createFriendRequest(
            senderId,
            recieverId,
        );

        if (!request) {
            throw new ApiError(
                "Unable to send request at this moment",
                ErrorCode.INTERNAL_SERVER_ERROR.code,
                ErrorCode.INTERNAL_SERVER_ERROR.statusCode,
            );
        }

        await eventBus.publish("friend-request", {
            id: request.id,
            recieverId: request.recieverId,
            status: request.status,
            createdAt: request.createdAt,
            sender: {
                id: request.senderId,
                username: request.senderUsername,
            },
        });

        return request;
    }
}
