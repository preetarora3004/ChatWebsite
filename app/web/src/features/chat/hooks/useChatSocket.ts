import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ChatSocket,
  type SocketStatus,
} from "../services/chatSocket";

type UseChatSocketOptions<TMessage> = {
  url: string;
  enabled?: boolean;
  onMessage: (message: TMessage) => void;
};

export function useChatSocket<TMessage = unknown>({
  url,
  enabled = true,
  onMessage,
}: UseChatSocketOptions<TMessage>) {
  const socketRef = useRef<ChatSocket<TMessage> | null>(null);

  const messageHandlerRef = useRef(onMessage);

  const [status, setStatus] =
    useState<SocketStatus>("disconnected");

  useEffect(() => {
    messageHandlerRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    if (!enabled || !url) {
      setStatus("disconnected");
      return;
    }

    const socket = new ChatSocket<TMessage>(url, {
      onMessage: (message) => {
        messageHandlerRef.current(message);
      },

      onStatusChange: setStatus,

      onError: (error) => {
        console.error("Socket error:", error);
      },
    });

    socketRef.current = socket;

    socket.connect();

    return () => {
      socket.disconnect();

      if (socketRef.current === socket) {
        socketRef.current = null;
      }
    };
  }, [url, enabled]);

  const send = useCallback((data: unknown): boolean => {
    return socketRef.current?.send(data) ?? false;
  }, []);

  const disconnect = useCallback(() => {
    socketRef.current?.disconnect();
  }, []);

  return {
    status,
    send,
    disconnect,
  };
}
