import type { RequestStatus } from "@workspace/db/client";
import { ApiError, ErrorCode } from "@workspace/http";
import WebSocket from "ws";

type FriendRequest = {
    id: string;
    recieverId: string;
    status: RequestStatus;
    createdAt: Date;
    sender: {
        id: string;
        username: string;
    };
};

export class NotifyFriendRequest {
    constructor(private readonly ws: WebSocket) { }

    async notifyFriendRequest(request: FriendRequest) {
        try {
            this.ws.send(
                JSON.stringify({
                    event: "friend-request",
                    payload: {
                        id: request.id,
                        recieverId: request.recieverId,
                        status: request.status,
                        createdAt: request.createdAt,
                        sender: {
                            id: request.sender.id,
                            username: request.sender.username,
                        },
                    },
                }),
            );
        } catch (err) {
            throw new ApiError(
                err as string,
                ErrorCode.INTERNAL_SERVER_ERROR.code,
                ErrorCode.INTERNAL_SERVER_ERROR.statusCode,
            );
        }

        return;
    }
}
