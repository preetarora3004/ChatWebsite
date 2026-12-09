import { ApiError, ErrorCode } from "@workspace/http";
import type { IRepositoryGetFriendRequest } from "../interface/outbound/get-friend-request.port";

export class GetFriendRequestService {
    constructor(private readonly getFriendRequest: IRepositoryGetFriendRequest) { }

    async getRequest(userId: string) {
        const request = await this.getFriendRequest.getFriendRequest(userId);

        return request;
    }
}
