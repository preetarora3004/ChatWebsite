import bcrypt from "bcrypt";
import {
    ChatType,
    RequestStatus,
} from "../../generated/prisma/enums";
import { prisma } from "../client";

type SeedMessage = readonly [sender: string, content: string];

type SeedConversation = {
    users: readonly [string, string];
    messages: readonly SeedMessage[];
};

type SeedFriendRequest = {
    sender: string;
    receiver: string;
};

// Users
const users = [
    { username: "preet" },
    { username: "arjun" },
    { username: "kabir" },
    { username: "mehak" },
    { username: "ishaan" },
    { username: "riya" },
    { username: "aditya" },
    { username: "sanya" },
    { username: "rohan" },
    { username: "ananya" },
    { username: "dev" },
    { username: "simran" },
    { username: "kunal" },
    { username: "aisha" },
    { username: "neeraj" },
];

const conversations: SeedConversation[] = [
    {
        users: ["preet", "arjun"],
        messages: [
            ["preet", "Hey Arjun! What's up?"],
            ["arjun", "Nothing much, just got back from college."],
            ["preet", "How was your day?"],
            ["arjun", "Pretty exhausting honestly."],
            ["preet", "Haha, same here."],
            ["arjun", "Are you working on that project?"],
            ["preet", "Yeah, trying to finish the chat feature."],
        ],
    },
    {
        users: ["preet", "kabir"],
        messages: [
            ["kabir", "Bro, did you check the new update?"],
            ["preet", "Not yet. What's changed?"],
            ["kabir", "They fixed the authentication bug."],
            ["preet", "Finally! I'll check it out."],
        ],
    },
    {
        users: ["preet", "mehak"],
        messages: [
            ["preet", "Did you finish the assignment?"],
            ["mehak", "Almost, just need to fix a few things."],
            ["preet", "Send it over when you're done."],
        ],
    },
    {
        users: ["arjun", "ishaan"],
        messages: [
            ["arjun", "Hey, are you coming tomorrow?"],
            ["ishaan", "Yeah, probably around 10."],
            ["arjun", "Cool, see you there."],
        ],
    },
    {
        users: ["arjun", "riya"],
        messages: [
            ["riya", "Are you free this weekend?"],
            ["arjun", "I think so. Why?"],
            ["riya", "Let's go grab some coffee."],
            ["arjun", "Sounds good!"],
        ],
    },
    {
        users: ["kabir", "aditya"],
        messages: [
            ["kabir", "Did you push the changes?"],
            ["aditya", "Yeah, check the latest commit."],
            ["kabir", "Looks good. I'll merge it."],
        ],
    },
    {
        users: ["mehak", "sanya"],
        messages: [
            ["mehak", "Can you review my code?"],
            ["sanya", "Sure, send me the link."],
            ["mehak", "Just sent it."],
            ["sanya", "I'll take a look tonight."],
        ],
    },
    {
        users: ["ishaan", "rohan"],
        messages: [
            ["ishaan", "Are you joining the call?"],
            ["rohan", "Yeah, give me five minutes."],
        ],
    },
    {
        users: ["riya", "ananya"],
        messages: [
            ["riya", "Hey! How have you been?"],
            ["ananya", "Pretty good, what about you?"],
            ["riya", "All good. Been a while!"],
        ],
    },
    {
        users: ["aditya", "rohan"],
        messages: [
            ["aditya", "We need to discuss the project."],
            ["rohan", "Sure, when are you free?"],
            ["aditya", "Tomorrow afternoon works for me."],
        ],
    },
];

const friendRequests: SeedFriendRequest[] = [
    // Requests received by Preet
    { sender: "dev", receiver: "preet" },
    { sender: "simran", receiver: "preet" },
    { sender: "kunal", receiver: "preet" },

    // Requests received by Arjun
    { sender: "aisha", receiver: "arjun" },
    { sender: "neeraj", receiver: "arjun" },

    // Requests received by other users
    { sender: "preet", receiver: "kabir" },
    { sender: "mehak", receiver: "ishaan" },
    { sender: "ananya", receiver: "riya" },
    { sender: "aditya", receiver: "sanya" },
];

async function main() {
    // Clear existing data (development only)
    await prisma.message.deleteMany();
    await prisma.friendRequest.deleteMany();
    await prisma.chatMembers.deleteMany();
    await prisma.chat.deleteMany();
    await prisma.lastSeen.deleteMany();
    await prisma.session.deleteMany();
    await prisma.user.deleteMany();

    const hashedPassword = await bcrypt.hash("password123", 10);

    // Map username -> userId
    const userMap = new Map<string, string>();

    // Create users
    for (const user of users) {
        const createdUser = await prisma.user.create({
            data: {
                ...user,
                password: hashedPassword,
                lastSeen: {
                    create: {
                        lastOnline: Math.floor(Date.now() / 1000),
                    },
                },
            },
        });

        userMap.set(user.username, createdUser.id);
    }

    // Create conversations
    for (const conversation of conversations) {
        const chat = await prisma.chat.create({
            data: {
                type: ChatType.SINGLE,
                chatMembers: {
                    create: conversation.users.map((username) => {
                        const userId = userMap.get(username);

                        if (!userId) {
                            throw new Error(`User not found: ${username}`);
                        }

                        return { userId };
                    }),
                },
            },
        });

        // Create messages in chronological order
        for (const [sender, content] of conversation.messages) {
            const senderId = userMap.get(sender);

            if (!senderId) {
                throw new Error(`Sender not found: ${sender}`);
            }

            await prisma.message.create({
                data: {
                    content,
                    senderId,
                    chatId: chat.id,
                },
            });
        }
    }

    // Create friend requests
    await prisma.friendRequest.createMany({
        data: friendRequests.map(({ sender, receiver }) => {
            const senderId = userMap.get(sender);
            const recieverId = userMap.get(receiver);

            if (!senderId || !recieverId) {
                throw new Error(
                    `Invalid friend request: ${sender} -> ${receiver}`,
                );
            }

            return {
                senderId,
                recieverId,
                status: RequestStatus.PENDING,
            };
        }),
    });

    // Summary
    const totalMessages = conversations.reduce(
        (total, conversation) => total + conversation.messages.length,
        0,
    );

    console.log("Database seeded successfully!");
    console.log("------------------------------");
    console.log(`Users: ${users.length}`);
    console.log(`Conversations: ${conversations.length}`);
    console.log(`Messages: ${totalMessages}`);
    console.log(`Friend requests: ${friendRequests.length}`);
    console.log("------------------------------");
    console.log("Default password: password123");
    console.log("Preet's username: preet");
}

main()
    .catch((error: unknown) => {
        console.error("Seeding failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
