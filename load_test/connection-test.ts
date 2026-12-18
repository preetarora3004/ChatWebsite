import ws from "k6/ws";
import { check } from "k6";
import { Counter, Rate, Trend } from "k6/metrics";

const sessions = JSON.parse(open("./tokens.json"));

const connectionSuccess = new Rate("connection_success");
const connectionFailures = new Counter("connection_failures");
const unexpectedDisconnects = new Counter("unexpected_disconnects");
const connectionLatency = new Trend("connection_latency");
const establishedConnections = new Counter("established_connections");

const WS_URL = __ENV.WS_URL || "ws://localhost:8080";
const HOLD_MS = Number(__ENV.HOLD_MS || 120000);

export const options = {
    scenarios: {
        websocket_connections: {
            executor: "per-vu-iterations",
            vus: Number(__ENV.VUS || sessions.length),
            iterations: 1,
            maxDuration: "3m",
        },
    },

    thresholds: {
        connection_success: ["rate>0.99"],
        unexpected_disconnects: ["count==0"],
    },
};

export default function() {
    const session = sessions[__VU - 1];

    if (!session) {
        throw new Error(`No session available for VU ${__VU}`);
    }

    let opened = false;
    let plannedClose = false;

    const startTime = Date.now();

    console.log(session.token);

    const response = ws.connect(
        WS_URL,
        {
            headers: {
                Cookie: `sessionToken=${session.token}`,
            },
        },
        (socket) => {
            socket.on("open", () => {
                opened = true;
                establishedConnections.add(1);

                console.log(`Connected: ${session.username}`);

                socket.setTimeout(() => {
                    plannedClose = true;
                    socket.close(1000);
                }, HOLD_MS);
            });

            socket.on("close", (code) => {
                if (!plannedClose) {
                    unexpectedDisconnects.add(1);
                }

                console.log(`${session.username} disconnected: ${code}`);
            });

            socket.on("error", (error) => {
                console.error(`${session.username}: ${error.error()}`);
            });
        },
    );

    connectionLatency.add(Date.now() - startTime);

    const success = check(response, {
        "WebSocket handshake returns 101": (r) => r.status === 101,
        "WebSocket connection opened": () => opened,
    });

    connectionSuccess.add(success);

    if (!success) {
        connectionFailures.add(1);
    }
}

