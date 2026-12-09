import type { PrismaClient } from "@workspace/db/client";
import type { ICreateFriendRequest } from "@workspace/server/friendRequest/application/interface/outbound/create-friend-request.repository.port";
import {
    FriendRequest,
    type FriendRequestProps,
} from "@workspace/server/friendRequest/domain/entities/friendRequest";

export class FriendRequestCreateRepository implements ICreateFriendRequest {
    constructor(private readonly client: PrismaClient) { }

    async createFriendRequest(senderId: string, recieverId: string) {
        const request = await this.client.friendRequest.create({
            data: {
                recieverId: recieverId,
                senderId: senderId,
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
                reciever: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
            },
        });

        return new FriendRequest({
            id: request.id,
            recieverId: request.recieverId,
            recieverUsername: request.reciever.username,
            senderUsername: request.sender.username,
            senderId: request.senderId,
            status: request.status,
            createdAt: request.createdAt,
        } as FriendRequestProps);
    }
}
