import { Router } from "express";
import { getFriendRequestController } from "../../friend-request.composition";
import { sendFriendRequestController } from "../../friend-request.composition";
import { acceptFriendRequestController } from "../../friend-request.composition";
import { rejectFriendRequestController } from "../../friend-request.composition";
import { authMiddleware } from "@workspace/server/auth/presentation/middleware/user-middleware";
import { asyncHandler } from "@workspace/http";

const friendRequestRouter = Router();

friendRequestRouter.post(
    "/send/:recieverId",
    authMiddleware,
    asyncHandler(
        sendFriendRequestController.sendFriendRequest.bind(
            sendFriendRequestController,
        ),
    ),
);

friendRequestRouter.get(
    "/",
    authMiddleware,
    asyncHandler(
        getFriendRequestController.getFriendRequest.bind(
            getFriendRequestController,
        ),
    ),
);

friendRequestRouter.patch(
    "/accept/:requestId",
    acceptFriendRequestController.sendFriendRequest.bind(
        acceptFriendRequestController,
    ),
);

friendRequestRouter.patch(
    "/reject/:requestId",
    rejectFriendRequestController.sendFriendRequest.bind(
        rejectFriendRequestController,
    ),
);

export default friendRequestRouter;
