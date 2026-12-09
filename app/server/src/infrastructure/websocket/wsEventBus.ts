import { ApiError } from "@workspace/http";
import { ErrorCode } from "@workspace/http";
import type { ServerEventNames, ServerSideEvents } from "@workspace/contracts";

export type eventHandler = (
    data: any,
) => null | Promise<any>;

export class EventBus {
    private readonly listeners = new Map<ServerEventNames, eventHandler>();

    subscribe(event: ServerEventNames, callback: eventHandler): () => void {
        this.listeners.set(event, callback);

        return () => {
            this.listeners.delete(event);
        };
    }

    async publish(event: ServerEventNames, payload: ServerSideEvents[ServerEventNames]) {
        const handlers = this.listeners.get(event);

        if (!handlers)
            throw new ApiError(
                "No handler is subscribed to this event",
                ErrorCode.NOT_FOUND.code,
                ErrorCode.NOT_FOUND.statusCode,
            );

        return await handlers(payload);
    }
}
