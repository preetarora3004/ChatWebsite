import { createClient } from "redis";

export const client = createClient({
    url: "redis://localhost:6379",
});

client.on("error", (err) => console.log("Redis Client Error", err));

await client.connect();
