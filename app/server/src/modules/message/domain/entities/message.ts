import type { MessageStatus } from "@workspace/db/client";

interface MessageProps {
    id: string;
    chatId: string;
    content: string;
    senderId: string;
    status: MessageStatus;
}

export class Message {
    constructor(private readonly props: MessageProps) { }

    get status() {
        return this.props.status;
    }

    get messageId() {
        return this.props.id;
    }

    get chatId() {
        return this.props.chatId;
    }

    get content() {
        return this.props.content;
    }

    get senderId() {
        return this.props.senderId;
    }
}
