import type { GetDashboardServicePort } from "../interface/inbound/dashboard-service.port";
import type { IGetDashboard } from "../interface/outbound/get-dashboard.repository";
import { RedisClient } from "../../../../infrastructure/redis/intialise";

export class GetDashboardService implements GetDashboardServicePort {
    constructor(private readonly getDashboardRepository: IGetDashboard) { }

    public async getDashboard(userId: string) {
        const dashboard = await this.getDashboardRepository.getDashboard(userId);

        const result = dashboard?.chatMembers.map((idx: any) => ({
            chatId: idx.chat.id,
            participants: idx.chat.chatMembers,
        }));

        console.log(result);

        console.log("start");

        //cache chatParticipants
        const client = RedisClient.getInstance();

        result.forEach(
            async (idx: any) =>
                await client.set(
                    JSON.stringify(idx.chatId),
                    JSON.stringify(idx.participants),
                ),
        );

        console.log("done");

        return dashboard;
    }
}
