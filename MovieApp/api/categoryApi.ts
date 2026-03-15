import { Category } from "../models/Category";
import api from "./index";

export const categoryApi = {
    getAll: async (): Promise<Category[]> => {
        const res = await api.get<Category[]>("/category");
        return res.data.map((c: any) => ({
            id: c.categoryId,
            name: c.categoryName,
            slug: c.slug,
        }));
    },

    getByMovieId: async (id: number): Promise<Category[]> => {
        const res = await api.get<Category[]>(`/category/CategoryByMovieId/${id}`);
        return res.data.map((c: any) => ({
            id: c.categoryId,
            name: c.categoryName,
            slug: c.slug,
        }));
    },
};