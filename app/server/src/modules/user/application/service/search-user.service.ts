import type { ISearchUserRepository } from "../interface/outbound/search-user-repository.port";

export class SearchUserService {
    constructor(private readonly searchUserRepository: ISearchUserRepository) { }

    async searchUser(query: string) {
        const user = await this.searchUserRepository.searchUser(query);

        if (user.length <= 0) {
            return null;
        }

        return user;
    }
}
