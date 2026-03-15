import axiosClient from "./axiosClient";
import { Episode } from "../models/Episode";

const episodeApi = {
    getByMovieId: async (movieId: number): Promise<Episode[]> => {
        try {
        const res = await axiosClient.get<Episode[]>(`/Episode/EpisodesByMovie/${movieId}`);
        return res.data.map((ep : any) => ({
            id: ep.episodeId,
            title: ep.episodeTitle,
            sub: ep.language,
            quality: ep.quality,
            videoUrl: ep.videoUrl,
        }));
        } catch (err) {
        console.error("Lỗi tải danh sách tập phim:", err);
        return [];
        }
    },

};

export default episodeApi;