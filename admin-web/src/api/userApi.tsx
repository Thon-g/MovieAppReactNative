import axiosClient from "./axiosClient";
import { User } from "../models/User";

const userApi = {
  getUsers: async (cursor?: number | null, limit: number = 20): Promise<User[]> => {
    const res = await axiosClient.get<User[]>("/User/Users", {
      params: { cursor, limit },
    });
    return res.data.map((u: any) => ({
      UserId: u.userId,
      UserName: u.userName,
      Email: u.email,
      ProfileName: u.profileName,
      AvatarUrl: u.avatarUrl,
      IsVip: u.isVip,
      AuthProvider: u.authProvider,
      ProviderId: u.providerId,
      VipExpireDate: u.vipExpireDate,
      CreatedAt: u.createdAt,
    }));
  },

};

export default userApi;
