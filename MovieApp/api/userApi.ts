import api from "./index";
import { pickAvatar } from "./pickAvatar";

export const userApi = {
    register: async (email: string, userName: string, password: string): Promise<any> => {
        try {
            const response = await api.post("User/register", { email, userName, password });
            return response.data;
        } catch (error: any) {
            if (error.response) {
                return error.response.data; // trả lại message từ backend
            }
            throw error;
        }
    },


    login: async (userName: string, password: string): Promise<any> => {
        try {
            const response = await api.post("/User/login", { userName, password });
            console.log("Login response:", response.data);
            return response.data; // gồm userId, userName, email, isVip
        } catch (error) {
            throw error;
        }
    },


    AddMovieToFavorites: async (userId: number, movieId: number): Promise<any> => {
        try {
            const response = await api.post("/User/addFavorite", { userId, movieId });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    IsFavorite: async (userId: number, movieId: number): Promise<any> => {
        try {
            const response = await api.post("/User/isFavorite", { userId, movieId });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    RemoveMovieFromFavorites: async (userId: number, movieId: number): Promise<any> => {
        const response = await api.request({
            method: 'DELETE',
            url: '/User/removeFavorite',
            data: { userId, movieId },
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    },

    updateAvatar: async (userId: number) => {
    const uri = await pickAvatar();
    if (!uri) return null;

    const formData = new FormData();
    formData.append("userId", userId.toString());
    formData.append("avatar", {
        uri,
        name: `avatar_${userId}.jpg`,
        type: "image/jpeg",
    } as any);

    const res = await api.post("/user/update-avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });

    return res.data;
    },

};