import { Episode } from "../models/Episode";
import api from "./index";

export const episodeApi = {
  getByMovieId: async (movieId: number): Promise<Episode[]> => {
    try {
      const res = await api.get<Episode[]>(`/Episode/EpisodesByMovie/${movieId}`);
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

  getEpisodeCount: async (movieId: number): Promise<number> => {
    try {
      const res = await api.get<number>(`/Episode/EpisodeCount/${movieId}`);
      return res.data;
    } catch (err) {
      console.error("Lỗi tải tổng số tập:", err);
      return 0;
    }
  },
};
