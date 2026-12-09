import { FriendRequest } from "@workspace/server/friendRequest/domain/entities/friendRequest";

export interface ICreateFriendRequest {
    createFriendRequest(
        senderId: string,
        recieverId: string,
    ): Promise<FriendRequest>;
}
