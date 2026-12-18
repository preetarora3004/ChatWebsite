import type { UserDTO } from "@workspace/server/user/domain/entities/user";
import type { ParticipantCache } from "@workspace/contracts";

export type ChatParticipantsProps = {
    user: {
        id: string;
        username: string;
    };
}[];

type IChatParticipants = {
    user: {
        id: string;
        username: string;
    };
};

export class ChatParticipant {
    #participants: ParticipantCache["participants"];

    constructor(private readonly props: ChatParticipantsProps) {
        props.forEach((idx) => {
            console.log(idx.user);
        });
        this.#participants = this.props.map((idx: IChatParticipants) => {
            return { userId: idx.user.id, username: idx.user.username };
        });

        console.log(this.#participants);
        console.log("done");
    }

    get participants() {
        return this.#participants;
    }

    public checkMemberShip(userId: string) {
        console.log("Reaced");
        return this.#participants.some((idx: UserDTO) => idx.userId === userId);
    }

    public format(): { userId: string }[] {
        const participants = this.#participants.map((idx) => ({
            userId: idx.userId,
        }));

        return participants;
    }
}
