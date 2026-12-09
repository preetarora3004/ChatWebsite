import type {
    DisplayMessage,
    PresenceState,
    TypingState,
} from "../types/chat.types";

export type ChatState = {
    messages: Record<string, DisplayMessage[]>;
    presence: PresenceState;
    typing: TypingState;
};

export type ChatAction =
    | {
        type: "INITIALIZE_MESSAGES";
        payload: Record<string, DisplayMessage[]>;
    }
    | {
        type: "MESSAGE_RECEIVED";
        payload: DisplayMessage;
    }
    | {
        type: "PRESENCE_UPDATED";
        payload: {
            chatId: string;
            activeUsers: string[];
        };
    }
    | {
        type: "CLEAR_PRESENCE";
    }
    | {
        type: "TYPING_UPDATED";
        payload: {
            chatId: string;
            userId: string;
            isTyping: boolean;
        };
    }
    | {
        type: "CLEAR_TYPING";
    };

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
    switch (action.type) {
        case "INITIALIZE_MESSAGES": {
            return {
                ...state,
                messages: action.payload,
            };
        }

        case "MESSAGE_RECEIVED": {
            const message = action.payload;
            const chatId = message.chatId;

            const existingMessages = state.messages[chatId] ?? [];

            const existingIndex = existingMessages.findIndex(
                (item) =>
                    item.id === message.id ||
                    (!!message.clientMessageId &&
                        item.clientMessageId === message.clientMessageId),
            );

            const updatedMessages = [...existingMessages];

            if (existingIndex !== -1) {
                updatedMessages[existingIndex] = {
                    ...updatedMessages[existingIndex],
                    ...message,
                    status: "sent",
                };
            } else {
                updatedMessages.push(message);
            }

            // Newest message first in state.
            updatedMessages.sort(
                (a, b) =>
                    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
            );

            // Remove the message sender from the typing list.
            const currentTypingUsers = state.typing[chatId] ?? [];

            const updatedTypingUsers = currentTypingUsers.filter(
                (userId) => userId !== message.senderId,
            );

            return {
                ...state,
                messages: {
                    ...state.messages,
                    [chatId]: updatedMessages,
                },
                typing: {
                    ...state.typing,
                    [chatId]: updatedTypingUsers,
                },
            };
        }

        case "TYPING_UPDATED": {
            const { chatId, userId, isTyping } = action.payload;

            const existingUsers = state.typing[chatId] ?? [];

            const updatedUsers = isTyping
                ? [...new Set([...existingUsers, userId])]
                : existingUsers.filter((id) => id !== userId);

            return {
                ...state,
                typing: {
                    ...state.typing,
                    [chatId]: updatedUsers,
                },
            };
        }

        case "PRESENCE_UPDATED": {
            return {
                ...state,
                presence: {
                    ...state.presence,
                    [action.payload.chatId]: action.payload.activeUsers,
                },
            };
        }

        case "CLEAR_PRESENCE": {
            return {
                ...state,
                presence: {},
            };
        }

        case "CLEAR_TYPING": {
            return {
                ...state,
                typing: {},
            };
        }

        default:
            return state;
    }
}
