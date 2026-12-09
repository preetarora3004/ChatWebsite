import { WebSocket } from "ws";
import { wsConfig } from "./ws.config";

export class WSClient {
    #instance: WebSocket;
    #port: number = wsConfig.port;
    #protocol: string = wsConfig.WS_PROTOCOL;
    #host: string = wsConfig.WS_HOST;
    #serverId: string = wsConfig.serverId;

    constructor() {
        this.#instance = new WebSocket(
            `${this.#protocol}://${this.#host}:${this.#port}/?serverId=${this.#serverId}`,
        );
        console.log(`Connected with websocket with serverId ${this.#serverId}`);
    }

    get instance() {
        return this.#instance;
    }
}

