import axiosClient from "./axiosClient";

const adminApi = {
  // 🔐 Đăng nhập Admin
  login: async (email: string, password: string): Promise<{ token: string; adminId: number; email: string }> => {
    const response = await axiosClient.post("/Admin/login", { email, password });
    return response.data;
  },
};

export default adminApi;
