import { useState, type FormEvent } from "react";
import { ArrowUp } from "lucide-react";

type ChatInputProps = {
    connected: boolean;
    onSend: (content: string) => boolean;
    onTyping: (value: string) => void;
    onStopTyping: () => void;
};

export default function ChatInput({
    connected,
    onSend,
    onTyping,
    onStopTyping,
}: ChatInputProps) {
    const [message, setMessage] = useState("");
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const content = message.trim();
        if (!content || !connected) return;
        onStopTyping();
        if (onSend(content)) setMessage("");
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="chat-composer flex items-end gap-3 px-6 py-5"
        >
            <div className="min-w-0 flex-1">
                <label htmlFor="chat-message" className="sr-only">
                    Write a message
                </label>
                <input
                    id="chat-message"
                    value={message}
                    onChange={(event) => {
                        const value = event.target.value;
                        setMessage(value);
                        onTyping(value);
                    }}
                    placeholder={
                        connected ? "Write something thoughtful…" : "Reconnecting…"
                    }
                    disabled={!connected}
                    autoComplete="off"
                    className="chat-composer-input w-full rounded-2xl px-5 py-4 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                />
            </div>
            <button
                type="submit"
                disabled={!connected || !message.trim()}
                aria-label="Send message"
                className="chat-send-button flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl"
            >
                <ArrowUp size={20} strokeWidth={2.4} />
            </button>
        </form>
    );
}
