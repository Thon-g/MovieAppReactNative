import axiosClient from "./axiosClient";
import { Category } from "../models/Category";

const categoryApi = {
    getAll: async (): Promise<Category[]> => {
        const res = await axiosClient.get<Category[]>("/category");
        return res.data.map((c: any) => ({
            id: c.categoryId,
            name: c.categoryName,
            slug: c.slug,
        }));
    },
};

export default categoryApi;