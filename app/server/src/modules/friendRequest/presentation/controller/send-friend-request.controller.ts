import type { Request, Response } from "express";
import type { CreateFriendRequestService } from "../../application/service/create-friend-request.service";
import { ApiError, ErrorCode } from "@workspace/http";

export class SendFriendRequestController {
    constructor(
        private readonly sendFriendRequestService: CreateFriendRequestService,
    ) { }

    async sendFriendRequest(req: Request, res: Response) {
        const senderId = req.userId;
        const recieverId = req.params.recieverId as string;

        if (!senderId || !recieverId || senderId === recieverId) {
            throw new ApiError(
                "Invalid input",
                ErrorCode.NOT_FOUND.code,
                ErrorCode.NOT_FOUND.statusCode,
            );
        }

        const request = await this.sendFriendRequestService.sendRequest(
            senderId,
            recieverId,
        );

        return res.status(201).json({
            success: true,
        });
    }
}
