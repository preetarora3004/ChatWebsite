export interface ISearchUserRepository {
    searchUser(username: string): Promise<any>;
}
