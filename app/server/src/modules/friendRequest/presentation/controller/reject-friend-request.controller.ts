import type { Request, Response } from "express";
import { RejectFriendRequestService } from "../../application/service/reject-friend-request.service";
import { ApiError, ErrorCode } from "@workspace/http";

export class RejectFriendRequestController {
    constructor(
        private readonly rejecttFriendRequestService: RejectFriendRequestService,
    ) { }

    async sendFriendRequest(req: Request, res: Response) {
        const requestId = req.params.requestId as string;

        if (!requestId) {
            throw new ApiError(
                "Invalid input",
                ErrorCode.NOT_FOUND.code,
                ErrorCode.NOT_FOUND.statusCode,
            );
        }

        const request =
            await this.rejecttFriendRequestService.rejectRequest(requestId);

        return res.status(201).json({
            success: request,
        });
    }
}
