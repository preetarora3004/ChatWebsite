import type { Request, Response } from "express";
import { ApiError, ErrorCode } from "@workspace/http";
import type { GetFriendRequestService } from "../../application/service/get-friend-request.service";

export class GetFriendRequestController {
    constructor(private readonly getFriendRequestService: GetFriendRequestService) { }

    async getFriendRequest(req: Request, res: Response) {
        const userId = req.userId;

        if (!userId) {
            throw new ApiError(
                "Invalid input",
                ErrorCode.NOT_FOUND.code,
                ErrorCode.NOT_FOUND.statusCode,
            );
        }

        const request = await this.getFriendRequestService.getRequest(userId);

        return res.status(201).json({
            success: true,
            requests: request,
        });
    }
}
