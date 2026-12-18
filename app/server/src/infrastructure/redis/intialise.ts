import { client } from "@workspace/redis";

export class RedisClient {
    private static instance: typeof client;

    static getInstance(): typeof client {
        if (!RedisClient.instance) {
            RedisClient.instance = client;
        }

        return RedisClient.instance;
    }
}
