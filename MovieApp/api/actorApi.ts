import { Actor } from "../models/Actor";
import api from "./index";

export const actorApi = {
    getByMovieId: async (id: number): Promise<Actor[]> => {
        const res = await api.get<Actor[]>(`/Actor/ActorByMovieId/${id}`);
        return res.data.map((a: any) => ({
            id: a.actorId,
            name: a.actorName,
        }));
    },
};