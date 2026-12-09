

export type ConnectionStatus =
    | "connecting"
    | "connected"
    | "disconnected"
    | "reconnecting";

export type ChatUser = {
    id: string;
    username: string;
};

export type IncomingFriendRequest = {
    event: "friend-request";
    payload: {
        id: string;
        recieverId: string;
        status: string;
        createdAt: string;
        sender: {
            id: string;
            username: string;
        };
    };
};

export type IncomingTyping = {
    event: "typing" | "typing-off";
    payload: {
        chatId: string;
        senderId: string;
    };
};

export type TypingState = Record<string, string[]>;

export type ChatMember = {
    id: string;
    user: ChatUser;
};

export type ChatMessage = {
    id: string;
    chatId: string;
    content: string;
    senderId: string;
    createdAt: number;
};

// Friend request types

export type FriendRequest = {
    id: string;
    recieverId: string;
    status: string;
    createdAt: string;
    sender: ChatUser;
};

// Keep the existing name to avoid breaking current imports.
export type RecieverRequest = FriendRequest[];

export type Dashboard = {
    id: string;
    username: string;
    recieverRequest: RecieverRequest;
    chatMembers: {
        chat: Chat;
    }[];
};

export type DashboardApiResponse = {
    success: boolean;
    body: Dashboard;
};


export type Chat = {
    id: string;
    chatMembers: ChatMember[];
    messages: ChatMessage[];
};

export type ChatSummary = {
    id: string;
    name: string;
    lastMessage: string;
    members: {
        userId: string;
        username: string;
    }[];
};

export type DisplayMessage = {
    id: string;
    clientMessageId?: string;
    senderId: string;
    chatId: string;
    content: string;
    timestamp: string;
    isOwn: boolean;
    status: "sending" | "sent";
};

export type IncomingMessage = {
    event: "message";
    payload: {
        id?: string;
        clientMessageId?: string;
        senderId: string;
        chatId: string;
        content: string;
        timestamp?: string;
    };
};

export type IncomingPresence = {
    event: "presence";
    payload: {
        chatId: string;
        activeUsers: {
            participantId: string;
        }[];
    };
};

export type IncomingSocketEvent =
    | IncomingMessage
    | IncomingPresence
    | IncomingTyping
    | IncomingFriendRequest;

export type PresenceState = Record<string, string[]>;

export type ChatContext = {
    userId: string;
    username: string;
    status: ConnectionStatus;
    messages: Record<string, DisplayMessage[]>;
    chats: ChatSummary[];
    presence: PresenceState;
    typing: TypingState;

    sendMessage: (chatId: string, content: string) => boolean;
    requestPresence: (chatId: string) => boolean;
    sendTyping: (chatId: string) => boolean;
    sendTypingOff: (chatId: string) => boolean;
};
