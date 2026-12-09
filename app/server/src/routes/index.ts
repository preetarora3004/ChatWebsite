import { Router } from "express";
import AuthRoutes from "@workspace/server/auth/presentation/routes/auth.routes";
import UserRoutes from "@workspace/server/user/presentation/routes/user-routes";
import FriendRequestRoutes from "@workspace/server/friendRequest/presentation/routes/friend-request.routes";

export function registerRoutes(): Router {
    const router = Router();

    router.use("/auth", AuthRoutes);
    router.use("/user", UserRoutes);
    router.use("/friend-request", FriendRequestRoutes);

    return router;
}
