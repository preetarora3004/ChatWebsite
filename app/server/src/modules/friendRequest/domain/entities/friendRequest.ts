import { RequestStatus } from "@workspace/db/client";

export interface FriendRequestProps {
    id: string;
    senderId: string;
    senderUsername: string;
    recieverId: string;
    recieverUsername: string;
    status: RequestStatus;
    createdAt: Date;
}

export class FriendRequest {
    #props: FriendRequestProps;

    constructor(props: FriendRequestProps) {
        this.#props = props;
    }

    get id() {
        return this.#props.id;
    }

    get status() {
        return this.#props.status;
    }

    get senderId() {
        return this.#props.senderId;
    }

    get recieverId() {
        return this.#props.recieverId;
    }

    get senderUsername() {
        return this.#props.senderUsername;
    }

    get recieverUsername() {
        return this.#props.recieverUsername;
    }

    get createdAt() {
        return this.#props.createdAt;
    }

    acceptRequest() {
        if (this.#props.status !== RequestStatus.PENDING) {
            return false;
        }

        this.#props.status = RequestStatus.ACCEPTED;
        return true;
    }

    rejectRequest() {
        if (this.#props.status !== RequestStatus.REJECTED) {
            return false;
        }

        this.#props.status = RequestStatus.ACCEPTED;
        return true;
    }
}
