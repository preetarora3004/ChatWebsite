import { motion } from "framer-motion";
import { MessageCircle, UserRound } from "lucide-react";

interface ChatLoaderProps {
    message?: string;
}

export default function ChatLoader({
    message = "Preparing your conversations",
}: ChatLoaderProps) {
    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-[var(--color-background)]">
            <div className="flex flex-col items-center gap-10">
                <div className="relative flex h-[220px] w-[420px] max-w-[90vw] items-center justify-between">
                    <div className="absolute left-[76px] right-[76px] top-1/2 h-[2px] -translate-y-1/2 bg-[var(--color-border-strong)]" />

                    <motion.div
                        className="absolute left-[76px] right-[76px] top-1/2 h-[2px] -translate-y-1/2 origin-left bg-[var(--color-accent)]"
                        animate={{ scaleX: [0, 1, 0] }}
                        transition={{
                            duration: 2.8,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                    />

                    <motion.div
                        className="z-10 flex h-[76px] w-[76px] items-center justify-center rounded-[26px] border border-[var(--color-border-strong)] bg-[var(--color-surface-raised)] text-[var(--color-accent)] shadow-lg"
                        animate={{ y: [0, -8, 0] }}
                        transition={{
                            duration: 2.2,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                    >
                        <UserRound size={34} strokeWidth={1.5} />
                    </motion.div>

                    <motion.div
                        className="z-10 flex h-[76px] w-[76px] items-center justify-center rounded-[26px] border border-[var(--color-border-strong)] bg-[var(--color-surface-raised)] text-[var(--color-accent)] shadow-lg"
                        animate={{ y: [0, 8, 0] }}
                        transition={{
                            duration: 2.2,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: 0.3,
                        }}
                    >
                        <UserRound size={34} strokeWidth={1.5} />
                    </motion.div>

                    <motion.div
                        className="absolute left-[85px] top-[12px] z-20 flex items-center gap-2 rounded-2xl rounded-bl-sm border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-5 py-4 shadow-lg"
                        animate={{
                            x: [0, 185, 185],
                            opacity: [0, 1, 0],
                            scale: [0.85, 1, 0.85],
                        }}
                        transition={{
                            duration: 2.8,
                            repeat: Infinity,
                            times: [0, 0.65, 1],
                            ease: "easeInOut",
                        }}
                    >
                        <MessageCircle className="h-2 w-2 rounded-full bg-[var(--color-accent)]" />
                        <MessageCircle className="h-2 w-2 rounded-full bg-[var(--color-accent)]" />
                        <MessageCircle className="h-2 w-2 rounded-full bg-[var(--color-accent)]" />
                    </motion.div>

                    <motion.div
                        className="absolute right-[85px] bottom-[12px] z-20 flex items-center gap-2 rounded-2xl rounded-br-sm border border-[var(--color-border-strong)] bg-[var(--color-highlight)] px-5 py-4 shadow-lg"
                        animate={{
                            x: [0, -185, -185],
                            opacity: [0, 1, 0],
                            scale: [0.85, 1, 0.85],
                        }}
                        transition={{
                            duration: 2.8,
                            delay: 1.4,
                            times: [0, 0.65, 1],
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                    >
                        <MessageCircle className="h-2 w-2 rounded-full bg-[var(--color-accent)]" />
                        <MessageCircle className="h-2 w-2 rounded-full bg-[var(--color-accent)]" />
                        <MessageCircle className="h-2 w-2 rounded-full bg-[var(--color-accent)]" />
                    </motion.div>
                </div>

                <motion.div
                    className="space-y-3 text-center"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                >
                    <h2 className="text-2xl font-semibold tracking-tight text-[var(--color-foreground)]">
                        Almost there
                    </h2>

                    <p className="text-base text-[var(--color-muted-soft)]">{message}</p>
                </motion.div>

                <div className="h-1.5 w-32 overflow-hidden rounded-full bg-[var(--color-surface-raised)]">
                    <motion.div
                        className="h-full w-1/2 rounded-full bg-[var(--color-accent)]"
                        animate={{ x: ["-100%", "200%"] }}
                        transition={{
                            duration: 1.3,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                    />
                </div>
            </div>
        </div>
    );
}
