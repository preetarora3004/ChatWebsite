import { MessageCreationRepository } from "./infrastructure/repository/message-creation.repository";
import { MessageCreationService } from "./application/service/message-creation.service";
import { MarkDeliveredRepository } from "./infrastructure/repository/message-mark-delivered.repository";
import { MarkDeliveredService } from "./application/service/message-mark-delivered.service";
import { prisma } from "@workspace/db";

const messageCreationRepository = new MessageCreationRepository(prisma);
const markMessageRepository = new MarkDeliveredRepository(prisma);

export const messageCreationService = new MessageCreationService(
    messageCreationRepository,
);

export const markMessageService = new MarkDeliveredService(
    markMessageRepository,
);
