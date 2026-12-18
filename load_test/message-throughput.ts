// import ws from "k6/ws";
// import { check } from "k6";
// import { Counter, Rate } from "k6/metrics";
//
// const allSessions = JSON.parse(open("./tokens.json"));
//
// function getSession(username: string) {
//     const session = allSessions.find((item: any) => item.username === username);
//
//     if (!session) {
//         throw new Error(`Session not found: ${username}`);
//     }
//
//     return session;
// }
//
// const sessions = [getSession("preet"), getSession("mehak")];
//
// function generateMessageId() {
//     return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
//         const random = Math.floor(Math.random() * 16);
//         const value = char === "x" ? random : (random & 0x3) | 0x8;
//         return value.toString(16);
//     });
// }
//
// const messagesSent = new Counter("messages_sent");
// const messagesReceived = new Counter("messages_received");
// const missingMessages = new Counter("missing_messages");
// const duplicateMessages = new Counter("duplicate_messages");
//
// const deliveryRate = new Rate("message_delivery_rate");
//
// const WS_URL = __ENV.WS_URL || "ws://localhost:8080";
// const CHAT_ID = __ENV.CHAT_ID;
//
// const MESSAGES = Number(__ENV.MESSAGES || 100);
// const HOLD_MS = Number(__ENV.HOLD_MS || 60000);
// const START_DELAY_MS = Number(__ENV.START_DELAY_MS || 5000);
//
// if (!CHAT_ID) {
//     throw new Error("CHAT_ID is required");
// }
//
// export const options = {
//     scenarios: {
//         bidirectional_chat: {
//             executor: "per-vu-iterations",
//             vus: 2,
//             iterations: 1,
//             maxDuration: "3m",
//         },
//     },
//
//     thresholds: {
//         message_delivery_rate: ["rate>0.99"],
//         duplicate_messages: ["count==0"],
//     },
// };
//
// export default function() {
//     const session = sessions[__VU - 1];
//
//     if (!session) {
//         throw new Error(`No session for VU ${__VU}`);
//     }
//
//     const sentIds = new Set();
//     const receivedIds = new Set();
//
//     let sentCount = 0;
//     let receivedCount = 0;
//     let plannedClose = false;
//
//     const response = ws.connect(
//         WS_URL,
//         {
//             headers: {
//                 Cookie: `sessionToken=${session.token}`,
//             },
//         },
//         (socket) => {
//             socket.on("open", () => {
//                 console.log(`Connected: ${session.username}`);
//
//                 // Both users send messages after both connections have time to open.
//                 socket.setTimeout(() => {
//                     for (let i = 0; i < MESSAGES; i++) {
//                         const clientMessageId = generateMessageId();
//
//                         sentIds.add(clientMessageId);
//
//                         socket.send(
//                             JSON.stringify({
//                                 event: "authenticate-request",
//                                 payload: {
//                                     chatId: CHAT_ID,
//                                     content: `Message ${i + 1} from ${session.username}`,
//                                     clientMessageId: clientMessageId,
//                                 },
//                             }),
//                         );
//
//                         sentCount++;
//                         messagesSent.add(1);
//                     }
//
//                     console.log(`${session.username} sent ${sentCount} messages`);
//                 }, START_DELAY_MS);
//
//                 socket.setTimeout(() => {
//                     const expected = MESSAGES;
//
//                     const missing = Math.max(expected - receivedCount, 0);
//
//                     for (let i = 0; i < missing; i++) {
//                         missingMessages.add(1);
//                         deliveryRate.add(false);
//                     }
//
//                     plannedClose = true;
//                     socket.close(1000);
//                 }, HOLD_MS);
//             });
//
//             socket.on("message", (raw) => {
//                 let event;
//
//                 try {
//                     event = JSON.parse(raw);
//                 } catch {
//                     return;
//                 }
//
//                 console.log(event)
//
//                 if (event.event !== "message") {
//                     console.log("reached failed");
//                     return;
//                 }
//
//                 const id = event.payload?.clientMessageId;
//
//                 if (!id) {
//                     console.log("id failed");
//                     return;
//                 }
//
//                 if (receivedIds.has(id)) {
//                     duplicateMessages.add(1);
//                     return;
//                 }
//
//                 receivedIds.add(id);
//                 receivedCount++;
//
//                 messagesReceived.add(1);
//                 deliveryRate.add(true);
//             });
//
//             socket.on("error", (error) => {
//                 console.error(`${session.username}: ${error.error()}`);
//             });
//
//             socket.on("close", (code) => {
//                 if (!plannedClose) {
//                     console.error(`${session.username} unexpected close: ${code}`);
//                 }
//
//                 console.log(
//                     JSON.stringify({
//                         username: session.username,
//                         sent: sentCount,
//                         received: receivedCount,
//                         expectedReceived: MESSAGES,
//                     }),
//                 );
//             });
//         },
//     );
//
//     check(response, {
//         "WebSocket handshake successful": (r) => r.status === 101,
//     });
// }
//

// import ws from "k6/ws";
// import { check } from "k6";
// import { Counter, Rate } from "k6/metrics";
//
// const allSessions = JSON.parse(open("./tokens.json"));
//
// function getSession(username: string) {
//     const session = allSessions.find((item: any) => item.username === username);
//
//     if (!session) {
//         throw new Error(`Session not found: ${username}`);
//     }
//
//     return session;
// }
//
// const sessions = [getSession("preet"), getSession("loadtest_4985")];
//
// function generateMessageId() {
//     return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
//         const random = Math.floor(Math.random() * 16);
//         const value = char === "x" ? random : (random & 0x3) | 0x8;
//
//         return value.toString(16);
//     });
// }
//
// // Metrics
// const messagesSent = new Counter("messages_sent");
// const messagesReceived = new Counter("messages_received");
// const missingMessages = new Counter("missing_messages");
// const duplicateMessages = new Counter("duplicate_messages");
// const deliveryRate = new Rate("message_delivery_rate");
//
// // Configuration
// const WS_URL = __ENV.WS_URL || "ws://localhost:8080";
// const CHAT_ID = __ENV.CHAT_ID;
//
// const MESSAGES = Number(__ENV.MESSAGES || 100);
// const HOLD_MS = Number(__ENV.HOLD_MS || 60000);
// const START_DELAY_MS = Number(__ENV.START_DELAY_MS || 5000);
//
// if (!CHAT_ID) {
//     throw new Error("CHAT_ID is required");
// }
//
// export const options = {
//     scenarios: {
//         bidirectional_chat: {
//             executor: "per-vu-iterations",
//             vus: 2,
//             iterations: 1,
//             maxDuration: "3m",
//         },
//     },
//
//     thresholds: {
//         message_delivery_rate: ["rate>0.99"],
//         duplicate_messages: ["count==0"],
//     },
// };
//
// export default function() {
//     const session = sessions[__VU - 1];
//
//     if (!session) {
//         throw new Error(`No session for VU ${__VU}`);
//     }
//
//     const receivedIds = new Set();
//
//     let sentCount = 0;
//     let receivedCount = 0;
//     let finished = false;
//
//     const response = ws.connect(
//         WS_URL,
//         {
//             headers: {
//                 Cookie: `sessionToken=${session.token}`,
//             },
//         },
//         (socket) => {
//             function finish(reason: string) {
//                 if (finished) return;
//
//                 console.log(reason);
//
//                 finished = true;
//
//                 const missing = Math.max(MESSAGES - receivedCount, 0);
//
//                 for (let i = 0; i < missing; i++) {
//                     missingMessages.add(1);
//                     deliveryRate.add(false);
//                 }
//
//                 console.log(
//                     JSON.stringify({
//                         username: session.username,
//                         reason,
//                         sent: sentCount,
//                         received: receivedCount,
//                         missing,
//                         expectedReceived: MESSAGES,
//                     }),
//                 );
//
//                 socket.close(1000);
//             }
//
//             socket.on("open", () => {
//                 console.log(`Connected: ${session.username}`);
//
//                 // Start sending after both connections have time to open.
//                 socket.setTimeout(() => {
//                     if (finished) return;
//
//                     for (let i = 0; i < MESSAGES; i++) {
//                         const clientMessageId = generateMessageId();
//
//                         const payload = {
//                             event: "authenticate-request",
//                             payload: {
//                                 chatId: CHAT_ID,
//                                 content: `Message ${i + 1} from ${session.username}`,
//                                 clientMessageId,
//                             },
//                         };
//
//                         socket.send(JSON.stringify(payload));
//
//                         sentCount++;
//                         messagesSent.add(1);
//                     }
//
//                     console.log(`${session.username} sent ${sentCount} messages`);
//                 }, START_DELAY_MS);
//
//                 // Maximum waiting time after connection opens.
//                 // Includes the initial sending delay.
//                 // socket.setTimeout(() => {
//                 //     if (!finished) {
//                 //         console.warn(`${session.username}: maximum wait time reached`);
//                 //
//                 //         finish("timeout");
//                 //     }
//                 // }, START_DELAY_MS + HOLD_MS);
//             });
//
//             socket.on("message", (raw) => {
//                 if (finished) return;
//
//                 let event;
//
//                 try {
//                     event = JSON.parse(raw);
//                 } catch {
//                     return;
//                 }
//
//                 if (event.event !== "message") {
//                     return;
//                 }
//
//                 const id = event.payload?.clientMessageId;
//
//                 if (!id) {
//                     return;
//                 }
//
//                 // Detect duplicates.
//                 if (receivedIds.has(id)) {
//                     duplicateMessages.add(1);
//                     return;
//                 }
//
//                 receivedIds.add(id);
//                 receivedCount++;
//
//                 messagesReceived.add(1);
//                 deliveryRate.add(true);
//
//                 // Close only after receiving all expected messages.
//                 if (receivedCount === MESSAGES) {
//                     finish("all_messages_received");
//                 }
//             });
//
//             socket.on("error", (error) => {
//                 console.error(`${session.username}: ${error.error()}`);
//             });
//
//             socket.on("close", (code) => {
//                 if (!finished) {
//                     console.error(`${session.username}: unexpected close ${code}`);
//                 }
//             });
//         },
//     );
//
//     check(response, {
//         "WebSocket handshake successful": (r) => r.status === 101,
//     });
// }
//

import ws from "k6/ws";
import { check } from "k6";
import { Counter, Rate, Trend } from "k6/metrics";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

interface Session {
  username: string;
  token: string;
}

interface OutgoingMessage {
  event: string;
  payload: {
    chatId: string;
    content: string;
    clientMessageId: string;
    sentAt: number;
  };
}

interface IncomingMessage {
  event: string;
  payload: {
    chatId?: string;
    clientMessageId?: string;
    sentAt?: number;
    content?: string;
  };
}

// --------------------------------------------------
// CONFIGURATION
// --------------------------------------------------

const WS_URL: string = __ENV.WS_URL || "ws://localhost:8080";
const CHAT_ID: string = __ENV.CHAT_ID ?? "";

const MESSAGES: number = Number(__ENV.MESSAGES || 100);
const HOLD_MS: number = Number(__ENV.HOLD_MS || 60000);
const START_DELAY_MS: number = Number(__ENV.START_DELAY_MS || 5000);

if (!CHAT_ID) {
  throw new Error("CHAT_ID environment variable is required");
}

// --------------------------------------------------
// SESSIONS
// Assumes tokens.json contains an array of sessions:
// [{ username: "preet", token: "..." }, ...]
// --------------------------------------------------

const sessions: Session[] = JSON.parse(
  open("./tokens.json"),
) as Session[];

function getSession(username: string): Session {
  const session: Session | undefined = sessions.find(
    (item: Session) => item.username === username,
  );

  if (!session) {
    throw new Error(`Session not found for ${username}`);
  }

  return session;
}

const testSessions: Session[] = [
  getSession("preet"),
  getSession("loadtest_4985"),
];

// --------------------------------------------------
// METRICS
// --------------------------------------------------

const connectionLatency = new Trend("connection_latency", true);

const messageDeliveryLatency = new Trend(
  "message_delivery_latency",
  true,
);

const messagesSent = new Counter("messages_sent");

const messagesReceived = new Counter("messages_received");

const duplicateMessages = new Counter("duplicate_messages");

const unexpectedDisconnects = new Counter("unexpected_disconnects");

const deliveryRate = new Rate("message_delivery_rate");

// --------------------------------------------------
// K6 OPTIONS
// --------------------------------------------------

export const options = {
  scenarios: {
    websocket_connections: {
      executor: "per-vu-iterations",
      vus: testSessions.length,
      iterations: 1,
      maxDuration: "3m",
    },
  },

  thresholds: {
    connection_latency: ["p(95)<1000"],
    message_delivery_latency: ["p(95)<500"],
    message_delivery_rate: ["rate>0.99"],
    unexpected_disconnects: ["count==0"],
  },
};

// --------------------------------------------------
// MESSAGE PARSER
// --------------------------------------------------

function parseMessage(rawMessage: string): IncomingMessage | null {
  try {
    const parsed: unknown = JSON.parse(rawMessage);

    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "event" in parsed &&
      "payload" in parsed
    ) {
      return parsed as IncomingMessage;
    }

    return null;
  } catch {
    return null;
  }
}

// --------------------------------------------------
// MAIN TEST
// --------------------------------------------------

export default function (): void {
  const session: Session | undefined = testSessions[__VU - 1];

  if (!session) {
    throw new Error(`No session configured for VU ${__VU}`);
  }

  const connectionStartedAt: number = Date.now();

  let receivedCount: number = 0;
  let finished: boolean = false;

  const receivedMessageIds: Set<string> = new Set<string>();

  function finish(reason: string, socket?: any): void {
    if (finished) {
      return;
    }

    finished = true;

    console.log(
      `${session!.username}: finished - ${reason}. ` +
      `Received ${receivedCount}/${MESSAGES} messages`,
    );

    if (socket) {
      socket.close();
    }
  }

  const response = ws.connect(
    WS_URL,
    {
      headers: {
        Cookie: `sessionToken=${session.token}`,
      },
    },
    (socket) => {
      // --------------------------------------------
      // CONNECTION OPEN
      // --------------------------------------------

      socket.on("open", () => {
        const latency: number = Date.now() - connectionStartedAt;

        connectionLatency.add(latency);

        console.log(
          `${session.username}: connected in ${latency}ms`,
        );

        // Synchronize both clients before sending.
        socket.setTimeout(() => {
          for (let i = 0; i < MESSAGES; i++) {
            if (finished) {
              break;
            }

            const sentAt: number = Date.now();

            const clientMessageId: string =
              `${session.username}-${__VU}-${i}-${sentAt}`;

            const message: OutgoingMessage = {
              event: "authenticate-request",
              payload: {
                chatId: CHAT_ID,
                content: `Message ${i + 1} from ${session.username}`,
                clientMessageId,
                sentAt,
              },
            };

            socket.send(JSON.stringify(message));

            messagesSent.add(1);
          }
        }, START_DELAY_MS);

        // Safety timeout: don't leave a VU waiting forever.
        socket.setTimeout(() => {
          if (!finished) {
            finish("timeout", socket);
          }
        }, START_DELAY_MS + HOLD_MS);
      });

      // --------------------------------------------
      // MESSAGE RECEIVED
      // --------------------------------------------

      socket.on("message", (rawMessage: string) => {
        const message: IncomingMessage | null =
          parseMessage(rawMessage);

        if (!message || message.event !== "message") {
          return;
        }

        const clientMessageId: string | undefined =
          message.payload.clientMessageId;

        const sentAt: number | undefined =
          message.payload.sentAt;

        if (!clientMessageId || typeof sentAt !== "number") {
          return;
        }

        // Ignore duplicate messages.
        if (receivedMessageIds.has(clientMessageId)) {
          duplicateMessages.add(1);
          return;
        }

        receivedMessageIds.add(clientMessageId);

        const latency: number = Date.now() - sentAt;

        messageDeliveryLatency.add(latency);
        messagesReceived.add(1);
        deliveryRate.add(true);

        receivedCount++;

        if (receivedCount === MESSAGES) {
          finish("all_messages_received", socket);
        }
      });

      // --------------------------------------------
      // ERROR
      // --------------------------------------------

      socket.on("error", (error) => {
        console.error(
          `${session.username}: ${error.error()}`,
        );
      });

      // --------------------------------------------
      // CLOSE
      // --------------------------------------------

      socket.on("close", (code) => {
        if (!finished) {
          unexpectedDisconnects.add(1);

          console.error(
            `${session.username}: unexpected close ${code}`,
          );

          finish("unexpected_close");
        }
      });
    },
  );

  // ----------------------------------------------
  // HANDSHAKE VALIDATION
  // ----------------------------------------------

  check(response, {
    "WebSocket handshake successful": (res) =>
      res !== null && res.status === 101,
  });
}

