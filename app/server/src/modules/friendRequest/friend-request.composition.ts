import { CreateFriendRequestService } from "./application/service/create-friend-request.service";
import { GetFriendRequestService } from "./application/service/get-friend-request.service";
import { GetFriendRequest } from "./infrastructure/repository/prisma-repository/friend-requeast-get.repository";
import { FriendRequestCreateRepository } from "./infrastructure/repository/prisma-repository/friend-request-create.repository";
import { GetFriendRequestController } from "./presentation/controller/get-friend-request.controller";
import { SendFriendRequestController } from "./presentation/controller/send-friend-request.controller";
import { AcceptFriendRequestService } from "./application/service/accept-friend-request.service";
import { AcceptRequestRepository } from "./infrastructure/repository/prisma-repository/accept-friend-request.repository";
import { AcceptFriendRequestController } from "./presentation/controller/accept-friend-request.controller";
import { RejectFriendRequestService } from "./application/service/reject-friend-request.service";
import { RejectRequestRepository } from "./infrastructure/repository/prisma-repository/reject-friend-request.repository";
import { RejectFriendRequestController } from "./presentation/controller/reject-friend-request.controller";
import { createChatService } from "../chat/chat-composition";
import { prisma } from "@workspace/db";

const getFriendRequestRepository = new GetFriendRequest(prisma);
const createFriendRequestRepository = new FriendRequestCreateRepository(prisma);
const acceptFriendRequestRepository = new AcceptRequestRepository(prisma);
const rejectFriendRequestRepository = new RejectRequestRepository(prisma);

export const createFriendRequestService = new CreateFriendRequestService(
    createFriendRequestRepository,
);
export const getFriendRequestService = new GetFriendRequestService(
    getFriendRequestRepository,
);

export const sendFriendRequestController = new SendFriendRequestController(
    createFriendRequestService,
);
export const getFriendRequestController = new GetFriendRequestController(
    getFriendRequestService,
);

export const acceptFriendRequestService = new AcceptFriendRequestService(
    acceptFriendRequestRepository,
    createChatService,
);

export const rejectFriendRequestService = new RejectFriendRequestService(
    rejectFriendRequestRepository,
);

export const acceptFriendRequestController = new AcceptFriendRequestController(
    acceptFriendRequestService,
);

export const rejectFriendRequestController = new RejectFriendRequestController(
    rejectFriendRequestService,
);
