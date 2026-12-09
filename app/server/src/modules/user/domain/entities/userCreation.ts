export interface IUserCreation {
    username: string;
    hashPassword: string;
}

export class UserCreation {
    #props: IUserCreation
    constructor(props: IUserCreation) {
        this.#props = props
    }

    get username() {
        return this.#props.username
    }

    get hashPassword() {
        return this.#props.hashPassword
    }
}
