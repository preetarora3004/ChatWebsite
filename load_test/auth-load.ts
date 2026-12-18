import ws from "k6/ws";
import { check } from "k6";
import { Counter, Rate } from "k6/metrics";

const allSessions = JSON.parse(open("./tokens.json"));

const VUS = Number(__ENV.VUS || 10);
const HOLD_MS = Number(__ENV.HOLD_MS || 5000);
const WS_URL = __ENV.WS_URL || "ws://localhost:8080";

const connectionAttempts = new Counter("auth_attempts");
const authFailures = new Counter("auth_failures");
const authSuccessRate = new Rate("auth_success_rate");

if (allSessions.length < VUS) {
    throw new Error(
        `Need ${VUS} unique sessions, but tokens.json contains only ${allSessions.length}`
    );
}

export const options = {
    scenarios: {
        websocket_authentication: {
            executor: "per-vu-iterations",
            vus: VUS,
            iterations: 1,
            maxDuration: "2m",
        },
    },

    thresholds: {
        auth_success_rate: ["rate>0.99"],
        auth_failures: ["count==0"],
    },
};

export default function () {
    // One unique authenticated session per VU.
    const session = allSessions[__VU - 1];

    connectionAttempts.add(1);

    let response;

    try {
        response = ws.connect(
            WS_URL,
            {
                headers: {
                    Cookie: `sessionToken=${session.token}`,
                },
            },
            (socket) => {
                socket.on("open", () => {
                    console.log(
                        `Authenticated: ${session.username}`
                    );

                    // Keep the connection alive briefly.
                    socket.setTimeout(() => {
                        socket.close(1000);
                    }, HOLD_MS);
                });

                socket.on("error", (error) => {
                    console.error(
                        `${session.username}: ${error.error()}`
                    );
                });
            }
        );
    } catch (error) {
        authFailures.add(1);
        authSuccessRate.add(false);

        console.error(
            `Authentication exception for VU ${__VU}: ${error}`
        );

        return;
    }

    const authenticated = response && response.status === 101;

    authSuccessRate.add(authenticated);

    if (!authenticated) {
        authFailures.add(1);

        console.error(
            `Authentication failed: ${session.username}, status=${response?.status}`
        );
    }

    check(response, {
        "WebSocket authentication successful": (r) =>
            r && r.status === 101,
    });
}
