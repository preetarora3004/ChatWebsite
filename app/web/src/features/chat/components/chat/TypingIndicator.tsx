import { motion } from "framer-motion";

type TypingIndicatorProps = { username: string };

export default function TypingIndicator({ username }: TypingIndicatorProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.18 }}
            className="flex justify-start"
        >
            <div className="typing-bubble">
                <p className="mb-2 text-xs text-[var(--color-muted)]">
                    {username} is typing
                </p>
                <div
                    className="flex items-center gap-1.5"
                    aria-label={`${username} is typing`}
                >
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                </div>
            </div>
        </motion.div>
    );
}
