export interface IRepositoryGetFriendRequest {
    getFriendRequest(userId: string): Promise<any>;
}
