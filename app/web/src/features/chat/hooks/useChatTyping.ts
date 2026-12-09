import {
  useCallback,
  useEffect,
  useRef,
} from "react";

type UseChatTypingOptions = {
  chatId: string;
  enabled: boolean;
  sendTyping: (chatId: string) => boolean;
  sendTypingOff: (chatId: string) => boolean;
  delay?: number;
};

export function useChatTyping({
  chatId,
  enabled,
  sendTyping,
  sendTypingOff,
  delay = 1200,
}: UseChatTypingOptions) {
  const typingRef = useRef(false);

  const timeoutRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const stopTyping = useCallback(() => {
    clearTimer();

    if (!typingRef.current) return;

    typingRef.current = false;
    sendTypingOff(chatId);
  }, [chatId, clearTimer, sendTypingOff]);

  const notifyTyping = useCallback(
    (value: string) => {
      if (!enabled || !value.trim()) {
        stopTyping();
        return;
      }

      if (!typingRef.current) {
        const sent = sendTyping(chatId);

        if (!sent) return;

        typingRef.current = true;
      }

      clearTimer();

      timeoutRef.current = setTimeout(() => {
        stopTyping();
      }, delay);
    },
    [
      enabled,
      chatId,
      sendTyping,
      clearTimer,
      stopTyping,
      delay,
    ],
  );

  useEffect(() => {
    if (!enabled) {
      stopTyping();
    }

    return () => {
      clearTimer();

      if (typingRef.current) {
        typingRef.current = false;
        sendTypingOff(chatId);
      }
    };
  }, [enabled, chatId, clearTimer, sendTypingOff, stopTyping]);

  return {
    notifyTyping,
    stopTyping,
  };
}
