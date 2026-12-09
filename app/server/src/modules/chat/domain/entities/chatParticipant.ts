import type { UserDTO } from "@workspace/server/user/domain/entities/user";
import type { ParticipantCache } from "@workspace/contracts";

interface ChatParticipantsProps {
    chatMembers: {
        user: {
            id: string;
            username: string;
        };
    }[];
}

interface IChatParticipants {
    user: {
        id: string;
        username: string;
    };
}

export class ChatParticipant {
    #participants: ParticipantCache["participants"];

    constructor(private readonly props: ChatParticipantsProps) {
        this.#participants = this.props.chatMembers.map(
            (idx: IChatParticipants) => {
                return { userId: idx.user.id, username: idx.user.username };
            },
        );
    }

    get participants() {
        return this.#participants;
    }

    public checkMemberShip(userId: string) {
        return this.#participants.some((idx: UserDTO) => idx.userId === userId);
    }

    public format(): { userId: string }[] {
        const participants = this.#participants.map((idx) => ({
            userId: idx.userId,
        }));

        return participants;
    }
}
