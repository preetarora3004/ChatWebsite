import { GetChatParticipantService } from "./application/service/get-chat-participant.service";
import { GetChatParticipantRepository } from "./infrastructure/prisma-repository/get-chat-participant.repository";
import { CreateChatRepository } from "./infrastructure/prisma-repository/create-chat-repository";
import { CreateChatService } from "./application/service/create-chat.service";
import { prisma } from "@workspace/db";

const getChatParticipantRepository = new GetChatParticipantRepository(prisma);

export const getChatParticipantService = new GetChatParticipantService(
    getChatParticipantRepository,
);

const createChatRepository = new CreateChatRepository(prisma);

export const createChatService = new CreateChatService(createChatRepository);
