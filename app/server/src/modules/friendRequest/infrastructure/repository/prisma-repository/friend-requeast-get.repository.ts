import { RequestStatus, type PrismaClient } from "@workspace/db/client";
import type { IRepositoryGetFriendRequest } from "@workspace/server/friendRequest/application/interface/outbound/get-friend-request.port";

export class GetFriendRequest implements IRepositoryGetFriendRequest {
    constructor(private readonly client: PrismaClient) { }

    public async getFriendRequest(userId: string): Promise<any> {
        const friendRequest = await this.client.friendRequest.findMany({
            where: {
                AND: [
                    {
                        recieverId: userId,
                    },
                    {
                        status: RequestStatus.PENDING,
                    },
                ],
            },
            select: {
                id: true,
                recieverId: true,
                status: true,
                createdAt: true,
                sender: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
            },
        });

        return friendRequest.length > 0 ? friendRequest : null;
    }
}
