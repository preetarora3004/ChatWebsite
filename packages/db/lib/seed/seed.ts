// import bcrypt from "bcrypt";
// import {
//     ChatType,
//     RequestStatus,
// } from "../../generated/prisma/enums";
// import { prisma } from "../client";
//
// type SeedMessage = readonly [sender: string, content: string];
//
// type SeedConversation = {
//     users: readonly [string, string];
//     messages: readonly SeedMessage[];
// };
//
// type SeedFriendRequest = {
//     sender: string;
//     receiver: string;
// };
//
// // Users
// const users = [
//     { username: "preet" },
//     { username: "arjun" },
//     { username: "kabir" },
//     { username: "mehak" },
//     { username: "ishaan" },
//     { username: "riya" },
//     { username: "aditya" },
//     { username: "sanya" },
//     { username: "rohan" },
//     { username: "ananya" },
//     { username: "dev" },
//     { username: "simran" },
//     { username: "kunal" },
//     { username: "aisha" },
//     { username: "neeraj" },
// ];
//
// const conversations: SeedConversation[] = [
//     {
//         users: ["preet", "arjun"],
//         messages: [
//             ["preet", "Hey Arjun! What's up?"],
//             ["arjun", "Nothing much, just got back from college."],
//             ["preet", "How was your day?"],
//             ["arjun", "Pretty exhausting honestly."],
//             ["preet", "Haha, same here."],
//             ["arjun", "Are you working on that project?"],
//             ["preet", "Yeah, trying to finish the chat feature."],
//         ],
//     },
//     {
//         users: ["preet", "kabir"],
//         messages: [
//             ["kabir", "Bro, did you check the new update?"],
//             ["preet", "Not yet. What's changed?"],
//             ["kabir", "They fixed the authentication bug."],
//             ["preet", "Finally! I'll check it out."],
//         ],
//     },
//     {
//         users: ["preet", "mehak"],
//         messages: [
//             ["preet", "Did you finish the assignment?"],
//             ["mehak", "Almost, just need to fix a few things."],
//             ["preet", "Send it over when you're done."],
//         ],
//     },
//     {
//         users: ["arjun", "ishaan"],
//         messages: [
//             ["arjun", "Hey, are you coming tomorrow?"],
//             ["ishaan", "Yeah, probably around 10."],
//             ["arjun", "Cool, see you there."],
//         ],
//     },
//     {
//         users: ["arjun", "riya"],
//         messages: [
//             ["riya", "Are you free this weekend?"],
//             ["arjun", "I think so. Why?"],
//             ["riya", "Let's go grab some coffee."],
//             ["arjun", "Sounds good!"],
//         ],
//     },
//     {
//         users: ["kabir", "aditya"],
//         messages: [
//             ["kabir", "Did you push the changes?"],
//             ["aditya", "Yeah, check the latest commit."],
//             ["kabir", "Looks good. I'll merge it."],
//         ],
//     },
//     {
//         users: ["mehak", "sanya"],
//         messages: [
//             ["mehak", "Can you review my code?"],
//             ["sanya", "Sure, send me the link."],
//             ["mehak", "Just sent it."],
//             ["sanya", "I'll take a look tonight."],
//         ],
//     },
//     {
//         users: ["ishaan", "rohan"],
//         messages: [
//             ["ishaan", "Are you joining the call?"],
//             ["rohan", "Yeah, give me five minutes."],
//         ],
//     },
//     {
//         users: ["riya", "ananya"],
//         messages: [
//             ["riya", "Hey! How have you been?"],
//             ["ananya", "Pretty good, what about you?"],
//             ["riya", "All good. Been a while!"],
//         ],
//     },
//     {
//         users: ["aditya", "rohan"],
//         messages: [
//             ["aditya", "We need to discuss the project."],
//             ["rohan", "Sure, when are you free?"],
//             ["aditya", "Tomorrow afternoon works for me."],
//         ],
//     },
// ];
//
// const friendRequests: SeedFriendRequest[] = [
//     // Requests received by Preet
//     { sender: "dev", receiver: "preet" },
//     { sender: "simran", receiver: "preet" },
//     { sender: "kunal", receiver: "preet" },
//
//     // Requests received by Arjun
//     { sender: "aisha", receiver: "arjun" },
//     { sender: "neeraj", receiver: "arjun" },
//
//     // Requests received by other users
//     { sender: "preet", receiver: "kabir" },
//     { sender: "mehak", receiver: "ishaan" },
//     { sender: "ananya", receiver: "riya" },
//     { sender: "aditya", receiver: "sanya" },
// ];
//
// async function main() {
//     // Clear existing data (development only)
//     await prisma.message.deleteMany();
//     await prisma.friendRequest.deleteMany();
//     await prisma.chatMembers.deleteMany();
//     await prisma.chat.deleteMany();
//     await prisma.lastSeen.deleteMany();
//     await prisma.session.deleteMany();
//     await prisma.user.deleteMany();
//
//     const hashedPassword = await bcrypt.hash("password123", 10);
//
//     // Map username -> userId
//     const userMap = new Map<string, string>();
//
//     // Create users
//     for (const user of users) {
//         const createdUser = await prisma.user.create({
//             data: {
//                 ...user,
//                 password: hashedPassword,
//                 lastSeen: {
//                     create: {
//                         lastOnline: Math.floor(Date.now() / 1000),
//                     },
//                 },
//             },
//         });
//
//         userMap.set(user.username, createdUser.id);
//     }
//
//     // Create conversations
//     for (const conversation of conversations) {
//         const chat = await prisma.chat.create({
//             data: {
//                 type: ChatType.SINGLE,
//                 chatMembers: {
//                     create: conversation.users.map((username) => {
//                         const userId = userMap.get(username);
//
//                         if (!userId) {
//                             throw new Error(`User not found: ${username}`);
//                         }
//
//                         return { userId };
//                     }),
//                 },
//             },
//         });
//
//         // Create messages in chronological order
//         for (const [sender, content] of conversation.messages) {
//             const senderId = userMap.get(sender);
//
//             if (!senderId) {
//                 throw new Error(`Sender not found: ${sender}`);
//             }
//
//             await prisma.message.create({
//                 data: {
//                     content,
//                     senderId,
//                     chatId: chat.id,
//                 },
//             });
//         }
//     }
//
//     // Create friend requests
//     await prisma.friendRequest.createMany({
//         data: friendRequests.map(({ sender, receiver }) => {
//             const senderId = userMap.get(sender);
//             const recieverId = userMap.get(receiver);
//
//             if (!senderId || !recieverId) {
//                 throw new Error(
//                     `Invalid friend request: ${sender} -> ${receiver}`,
//                 );
//             }
//
//             return {
//                 senderId,
//                 recieverId,
//                 status: RequestStatus.PENDING,
//             };
//         }),
//     });
//
//     // Summary
//     const totalMessages = conversations.reduce(
//         (total, conversation) => total + conversation.messages.length,
//         0,
//     );
//
//     console.log("Database seeded successfully!");
//     console.log("------------------------------");
//     console.log(`Users: ${users.length}`);
//     console.log(`Conversations: ${conversations.length}`);
//     console.log(`Messages: ${totalMessages}`);
//     console.log(`Friend requests: ${friendRequests.length}`);
//     console.log("------------------------------");
//     console.log("Default password: password123");
//     console.log("Preet's username: preet");
// }
//
// main()
//     .catch((error: unknown) => {
//         console.error("Seeding failed:", error);
//         process.exitCode = 1;
//     })
//     .finally(async () => {
//         await prisma.$disconnect();
//     });
//

import bcrypt from "bcrypt";

import {
    ChatType,
    RequestStatus,
} from "../../generated/prisma/enums";

import { prisma } from "../client";

// ============================================
// TYPES
// ============================================

type SeedMessage = readonly [
    sender: string,
    content: string,
];

type SeedConversation = {
    users: readonly [string, string];
    messages: readonly SeedMessage[];
};

type SeedFriendRequest = {
    sender: string;
    receiver: string;
};

type SeedUser = {
    username: string;
};

// ============================================
// CONFIGURATION
// ============================================

const TOTAL_USERS = 5000;
const BATCH_SIZE = 50;
const DEFAULT_PASSWORD = "password123";

// ============================================
// ORIGINAL USERS
// ============================================

const baseUsers: SeedUser[] = [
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

// ============================================
// GENERATED USERS
// ============================================

const generatedUsers: SeedUser[] = Array.from(
    { length: TOTAL_USERS - baseUsers.length },
    (_, index) => ({
        username: `loadtest_${String(index + 1).padStart(4, "0")}`,
    }),
);

const users = [...baseUsers, ...generatedUsers];

// ============================================
// ORIGINAL CONVERSATIONS
// ============================================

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

// ============================================
// FRIEND REQUESTS
// ============================================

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

// ============================================
// USER CREATION
// ============================================

async function createUsers(
    users: SeedUser[],
    hashedPassword: string,
): Promise<Map<string, string>> {
    const userMap = new Map<string, string>();

    for (let i = 0; i < users.length; i += BATCH_SIZE) {
        const batch = users.slice(i, i + BATCH_SIZE);

        const createdUsers = await Promise.all(
            batch.map((user) =>
                prisma.user.create({
                    data: {
                        username: user.username,
                        password: hashedPassword,

                        lastSeen: {
                            create: {
                                lastOnline: Math.floor(Date.now() / 1000),
                            },
                        },
                    },
                    select: {
                        id: true,
                        username: true,
                    },
                }),
            ),
        );

        for (const user of createdUsers) {
            userMap.set(user.username, user.id);
        }

        console.log(
            `Users created: ${Math.min(i + BATCH_SIZE, users.length)}/${users.length}`,
        );
    }

    return userMap;
}

// ============================================
// ORIGINAL CONVERSATION CREATION
// ============================================

async function createOriginalConversations(
    conversations: SeedConversation[],
    userMap: Map<string, string>,
) {
    for (const conversation of conversations) {
        const userIds = conversation.users.map((username) => {
            const userId = userMap.get(username);

            if (!userId) {
                throw new Error(`User not found: ${username}`);
            }

            return userId;
        });

        const chat = await prisma.chat.create({
            data: {
                type: ChatType.SINGLE,

                chatMembers: {
                    create: userIds.map((userId) => ({
                        userId,
                    })),
                },
            },
        });

        await prisma.message.createMany({
            data: conversation.messages.map(([sender, content]) => {
                const senderId = userMap.get(sender);

                if (!senderId) {
                    throw new Error(`Sender not found: ${sender}`);
                }

                return {
                    content,
                    senderId,
                    chatId: chat.id,
                };
            }),
        });
    }

    console.log(
        `Original conversations created: ${conversations.length}`,
    );
}

// ============================================
// GENERATED CONVERSATION CREATION
// ============================================

async function createGeneratedConversations(
    generatedUsers: SeedUser[],
    userMap: Map<string, string>,
) {
    let totalConversations = 0;
    let totalMessages = 0;

    for (let i = 0; i < generatedUsers.length; i += 2) {
        const firstUser = generatedUsers[i];
        const secondUser = generatedUsers[i + 1];

        // Pair the last unpaired generated user with Preet.
        const usernames: [string, string] = secondUser
            ? [firstUser!.username, secondUser.username]
            : [firstUser!.username, "preet"];

        const userIds = usernames.map((username) => {
            const userId = userMap.get(username);

            if (!userId) {
                throw new Error(`User not found: ${username}`);
            }

            return userId;
        });

        const chat = await prisma.chat.create({
            data: {
                type: ChatType.SINGLE,

                chatMembers: {
                    create: userIds.map((userId) => ({
                        userId,
                    })),
                },
            },
        });

        await prisma.message.create({
            data: {
                content: `Hello! This is a seeded message from ${usernames[0]}.`,
                senderId: userIds[0]!,
                chatId: chat.id,
            },
        });

        totalConversations++;
        totalMessages++;

        if (totalConversations % 100 === 0) {
            console.log(
                `Generated conversations: ${totalConversations}`,
            );
        }
    }

    return {
        totalConversations,
        totalMessages,
    };
}

// ============================================
// FRIEND REQUEST CREATION
// ============================================

async function createFriendRequests(
    friendRequests: SeedFriendRequest[],
    userMap: Map<string, string>,
) {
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
}

// ============================================
// MAIN
// ============================================

async function main() {
    console.log("Starting database seed...");
    console.log(`Target users: ${TOTAL_USERS}`);

    if (baseUsers.length > TOTAL_USERS) {
        throw new Error("Base user count exceeds TOTAL_USERS");
    }

    // DEVELOPMENT ONLY.
    // This permanently deletes existing application data.
    console.log("Clearing existing database records...");

    await prisma.message.deleteMany();
    await prisma.friendRequest.deleteMany();
    await prisma.chatMembers.deleteMany();
    await prisma.chat.deleteMany();
    await prisma.lastSeen.deleteMany();
    await prisma.session.deleteMany();
    await prisma.user.deleteMany();

    console.log("Existing records cleared.");

    // Hash the password once and reuse it.
    const hashedPassword = await bcrypt.hash(
        DEFAULT_PASSWORD,
        10,
    );

    // 1. Create all users.
    const userMap = await createUsers(
        users,
        hashedPassword,
    );

    // 2. Create original conversations.
    await createOriginalConversations(
        conversations,
        userMap,
    );

    // 3. Create generated conversations.
    const generatedStats = await createGeneratedConversations(
        generatedUsers,
        userMap,
    );

    // 4. Create friend requests.
    await createFriendRequests(
        friendRequests,
        userMap,
    );

    // ========================================
    // SUMMARY
    // ========================================

    const originalMessages = conversations.reduce(
        (total, conversation) =>
            total + conversation.messages.length,
        0,
    );

    const originalConversations = conversations.length;

    const totalConversations =
        originalConversations + generatedStats.totalConversations;

    const totalMessages =
        originalMessages + generatedStats.totalMessages;

    console.log("\n");
    console.log("========================================");
    console.log("       DATABASE SEED COMPLETED");
    console.log("========================================");

    console.log(`Users: ${users.length}`);

    console.log(
        `Original conversations: ${originalConversations}`,
    );

    console.log(
        `Generated conversations: ${generatedStats.totalConversations}`,
    );

    console.log(
        `Total conversations: ${totalConversations}`,
    );

    console.log(
        `Original messages: ${originalMessages}`,
    );

    console.log(
        `Generated messages: ${generatedStats.totalMessages}`,
    );

    console.log(
        `Total messages: ${totalMessages}`,
    );

    console.log(
        `Friend requests: ${friendRequests.length}`,
    );

    console.log("----------------------------------------");
    console.log(`Default password: ${DEFAULT_PASSWORD}`);
    console.log("Main user: preet");
    console.log("Generated users: loadtest_0001 onwards");
    console.log("========================================");
}

// ============================================
// EXECUTION
// ============================================

main()
    .catch((error: unknown) => {
        console.error("Seeding failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

