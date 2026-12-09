import type { ConnectionStatus } from "../types/chat.types";

export type SocketStatus = ConnectionStatus;

type ChatSocketOptions<TMessage> = {
    onMessage: (message: TMessage) => void;
    onStatusChange: (status: SocketStatus) => void;
    onError?: (error: Event) => void;
};

export class ChatSocket<TMessage = unknown> {
    private ws: WebSocket | null = null;

    private reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    private reconnectAttempts = 0;

    private manuallyDisconnected = false;

    private readonly maxReconnectAttempts = 10;
    private readonly baseReconnectDelay = 1000;
    private readonly maxReconnectDelay = 30000;

    constructor(
        private readonly url: string,
        private options: ChatSocketOptions<TMessage>,
    ) { }

    connect(): void {
        this.manuallyDisconnected = false;

        if (
            this.ws?.readyState === WebSocket.OPEN ||
            this.ws?.readyState === WebSocket.CONNECTING
        ) {
            return;
        }

        this.clearReconnectTimer();

        this.options.onStatusChange(
            this.reconnectAttempts > 0 ? "reconnecting" : "connecting",
        );

        const socket = new WebSocket(this.url);

        this.ws = socket;

        socket.onopen = () => {
            if (this.ws !== socket) return;

            this.reconnectAttempts = 0;

            this.options.onStatusChange("connected");

            console.log("WebSocket connected");
        };

        socket.onmessage = (event: MessageEvent<string>) => {
            if (this.ws !== socket) return;

            try {
                const message = JSON.parse(event.data) as TMessage;

                this.options.onMessage(message);
            } catch (error) {
                console.error("Invalid WebSocket message:", error);
            }
        };

        socket.onerror = (error) => {
            if (this.ws !== socket) return;

            console.error("WebSocket error:", error);

            this.options.onError?.(error);

        };

        socket.onclose = (event) => {
            if (this.ws !== socket) return;

            this.ws = null;

            console.log("WebSocket closed:", {
                code: event.code,
                reason: event.reason,
                wasClean: event.wasClean,
            });

            if (this.manuallyDisconnected) {
                this.options.onStatusChange("disconnected");
                return;
            }

            this.scheduleReconnect();
        };
    }

    send(data: unknown): boolean {
        if (this.ws?.readyState !== WebSocket.OPEN) {
            console.warn("Cannot send: WebSocket is not connected");
            return false;
        }

        try {
            this.ws.send(JSON.stringify(data));
            return true;
        } catch (error) {
            console.error("WebSocket send failed:", error);
            return false;
        }
    }

    disconnect(): void {
        this.manuallyDisconnected = true;

        this.clearReconnectTimer();

        const socket = this.ws;
        this.ws = null;

        if (
            socket &&
            (socket.readyState === WebSocket.OPEN ||
                socket.readyState === WebSocket.CONNECTING)
        ) {
            socket.close(1000, "Client disconnected");
        }

        this.options.onStatusChange("disconnected");
    }

    private scheduleReconnect(): void {
        if (this.manuallyDisconnected) return;

        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.error("Maximum WebSocket reconnection attempts reached");

            this.options.onStatusChange("disconnected");
            return;
        }

        const exponentialDelay = Math.min(
            this.baseReconnectDelay * 2 ** this.reconnectAttempts,
            this.maxReconnectDelay,
        );

        const jitter = Math.random() * 1000;

        const delay = exponentialDelay + jitter;

        this.reconnectAttempts++;

        this.options.onStatusChange("reconnecting");

        console.log(
            `Reconnecting in ${Math.round(delay)}ms. Attempt: ${this.reconnectAttempts}`,
        );

        this.reconnectTimer = setTimeout(() => {
            this.connect();
        }, delay);
    }

    private clearReconnectTimer(): void {
        if (this.reconnectTimer !== null) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
    }

    updateOptions(options: ChatSocketOptions<TMessage>): void {
        this.options = options;
    }
}
