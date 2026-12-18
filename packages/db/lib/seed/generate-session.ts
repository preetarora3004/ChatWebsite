import { randomBytes, createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { prisma } from "../client";

const SESSION_DURATION = 7 * 60 * 60 * 1000;

class Security {
    static createToken(): string {
        return randomBytes(32).toString("hex");
    }

    static createHash(token: string): string {
        return createHash("sha256")
            .update(token)
            .digest("hex");
    }
}

async function main() {
    const users = await prisma.user.findMany({
        select: {
            id: true,
            username: true,
        },
        orderBy: {
            username: "asc",
        },
    });

    const now = new Date();

    const sessions = [];

    for (const user of users) {
        // Reuse an existing valid session if available.
        const existingSession = await prisma.session.findFirst({
            where: {
                userId: user.id,
                isActive: true,
                expiredAt: {
                    gt: now,
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        if (existingSession) {
            sessions.push({
                userId: user.id,
                username: user.username,
                token: existingSession.token,
            });

            continue;
        }

        // Generate a new session using your actual algorithm.
        const token = Security.createToken();
        const hashToken = Security.createHash(token);

        const expiredAt = new Date(
            Date.now() + SESSION_DURATION
        );

        await prisma.session.create({
            data: {
                userId: user.id,
                token,
                hashToken,
                expiredAt,
                isActive: true,
            },
        });

        sessions.push({
            userId: user.id,
            username: user.username,
            token,
        });

        console.log(`Created session for ${user.username}`);
    }

    // Save test credentials locally.
    const outputDirectory = resolve(process.cwd(), "load-tests");

    await mkdir(outputDirectory, {
        recursive: true,
    });

    const outputPath = resolve(
        outputDirectory,
        "tokens.json"
    );

    await writeFile(
        outputPath,
        JSON.stringify(sessions, null, 2),
        { mode: 0o600 }
    );

    console.log("--------------------------------");
    console.log("Session generation completed");
    console.log(`Users: ${sessions.length}`);
    console.log(`Output: ${outputPath}`);
    console.log("--------------------------------");
}

main()
    .catch((error: unknown) => {
        console.error("Session generation failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
