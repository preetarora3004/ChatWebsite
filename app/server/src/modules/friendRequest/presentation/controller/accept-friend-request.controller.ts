import type { Request, Response } from "express";
import { AcceptFriendRequestService } from "../../application/service/accept-friend-request.service";
import { ApiError, ErrorCode } from "@workspace/http";

export class AcceptFriendRequestController {
    constructor(
        private readonly acceptFriendRequestService: AcceptFriendRequestService,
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
            await this.acceptFriendRequestService.acceptRequest(requestId);

        return res.status(201).json({
            success: request,
        });
    }
}
