import type { ChatState } from "./chat.reducer";

export const initialChatState: ChatState = {
    messages: {},
    presence: {},
    typing: {},
};
