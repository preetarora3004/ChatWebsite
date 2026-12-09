import type { Request, Response } from "express";
import { SearchUserService } from "../../application/service/search-user.service";

export class UserSearchController {
    constructor(private readonly searchUserService: SearchUserService) { }

    public async searchUser(req: Request, res: Response) {
        const query = req.params.query as string;

        const user = await this.searchUserService.searchUser(query);

        return res.status(200).json({
            success: true,
            body: user,
        });
    }
}
