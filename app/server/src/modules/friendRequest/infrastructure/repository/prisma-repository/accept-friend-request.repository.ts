import { RequestStatus, type PrismaClient } from "@workspace/db/client";

export class AcceptRequestRepository {
    constructor(private readonly client: PrismaClient) { }

    async acceptRequest(requestId: string) {
        const request = await this.client.friendRequest.update({
            where: {
                id: requestId,
            },
            data: {
                status: RequestStatus.ACCEPTED,
            },
        });

        return request;
    }
}
