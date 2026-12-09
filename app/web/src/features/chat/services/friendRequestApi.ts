const API_BASE_URL = (
    import.meta.env.VITE_API_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

const FRIEND_REQUEST_BASE = `${API_BASE_URL}/api/v1/friend-request`;
const USER_BASE = `${API_BASE_URL}/api/v1/user`;

interface ApiEnvelope<T> {
    success: boolean;
    body?: T;
    requests?: T;
    message?: string;
    error?: string;
}

export interface FriendRequest {
    id: string;
    recieverId: string;
    status: string;
    createdAt: string;
    sender: {
        id: string;
        username: string;
    };
}

export interface SearchUser {
    id: string;
    username: string;
}

async function request<T>(
    baseUrl: string,
    path: string,
    init?: RequestInit,
): Promise<T> {
    const response = await fetch(`${baseUrl}${path}`, {
        ...init,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...init?.headers,
        },
    });

    const body = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            body?.message ??
            body?.error ??
            `Request failed (${response.status})`,
        );
    }

    return body as T;
}

export async function fetchFriendRequests(): Promise<FriendRequest[]> {
    const result = await request<ApiEnvelope<FriendRequest[]>>(
        FRIEND_REQUEST_BASE,
        "/",
    );

    return result.requests ?? result.body ?? [];
}

export async function sendFriendRequest(
    recieverId: string,
): Promise<{ success: boolean }> {
    const result = await request<{ success: boolean }>(
        FRIEND_REQUEST_BASE,
        `/send/${encodeURIComponent(recieverId)}`,
        {
            method: "POST",
        },
    );

    if (!result.success) {
        throw new Error("Unable to send friend request.");
    }

    return result;
}

export async function acceptFriendRequest(
    requestId: string,
): Promise<{ success: boolean }> {
    const result = await request<{ success: boolean }>(
        FRIEND_REQUEST_BASE,
        `/accept/${encodeURIComponent(requestId)}`,
        {
            method: "PATCH",
        },
    );

    if (!result.success) {
        throw new Error("Unable to accept friend request.");
    }

    return result;
}

export async function declineFriendRequest(
    requestId: string,
): Promise<{ success: boolean }> {
    const result = await request<{ success: boolean }>(
        FRIEND_REQUEST_BASE,
        `/reject/${encodeURIComponent(requestId)}`,
        {
            method: "PATCH",
        },
    );

    if (!result.success) {
        throw new Error("Unable to reject friend request.");
    }

    return result;
}

export async function searchUsers(
    query: string,
): Promise<SearchUser[]> {
    const normalizedQuery = query.trim();

    if (!normalizedQuery) {
        return [];
    }

    const result = await request<ApiEnvelope<SearchUser[]>>(
        USER_BASE,
        `/${encodeURIComponent(normalizedQuery)}`,
    );

    return result.body ?? [];
}
