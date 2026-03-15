import axiosClient from "./axiosClient";
import { Country } from "../models/Country";

const countryApi = {
    getAll: async (): Promise<Country[]> => {
        const res = await axiosClient.get<Country[]>("/country");
        return res.data.map((c: any) => ({
            id: c.countryId,
            name: c.countryName,
            slug: c.slug,
        }));
    },
};

export default countryApi;