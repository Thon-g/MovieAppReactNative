import { Country } from "../models/Country";
import api from "./index";

export const countryApi = {
    getAll: async (): Promise<Country[]> => {
        const res = await api.get<Country[]>("/Country");
        return res.data.map((c: any) => ({
            id: c.countryId,
            name: c.countryName,
            slug: c.slug,
        }));
    },

    getByMovieId: async (id: number): Promise<Country[]> => {
        const res = await api.get<Country[]>(`/Country/CountryByMovieId/${id}`);
        return res.data.map((c: any) => ({
            id: c.countryId,
            name: c.countryName,
            slug: c.slug,
        }));
    },
};
