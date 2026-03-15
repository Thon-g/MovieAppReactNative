import axiosClient from "./axiosClient";
import { Admin_MovieItem } from "../models/MovieItem";
import qs from "qs";
import { DetailMovie } from "../models/DetailMovie";


const movieApi = {
    getMovies: async (cursor?: number, limit: number = 20): Promise<Admin_MovieItem[]> => {
        const response = await axiosClient.get("/Admin/movies", {
            params: { cursor, limit },
        });
        return response.data.map((m: any) => ({
            movieId: m.movieId,
            originName: m.originName,
            posterUrl: m.posterUrl,
            type: m.type,
            releaseDate: m.releaseDate,
            countryName: m.countryName,
        }));
    },

    GetMovieByKeyword: async (keyword: string, offset = 0, limit = 20): Promise<number[]> => {
        const res = await axiosClient.get<{ movieId: number }[]>(`/movie/search?keyword=${encodeURIComponent(keyword)}&offset=${offset}&limit=${limit}`);
        const ids = res.data.map((m: any) => (typeof m === "number" ? m : m.movieId));
        return ids;
    },

    filterMovies: async (filters: {categoryId?: number; countryId?: number; year?: number; type?: string; cursor?: number | null;
        limit?: number;
    }): Promise<Admin_MovieItem[]> => {
        const query = qs.stringify(filters, { addQueryPrefix: true, skipNulls: true });
        const res = await axiosClient.get<Admin_MovieItem[]>(`/admin/filter${query}`);
        console.log("Calling URL:", `/admin/filter${query}`);
        
        return res.data.map((m: any) => ({
            movieId: m.movieId,
            originName: m.originName,
            posterUrl: m.posterUrl,
            type: m.type,
            releaseDate: m.releaseDate,
            countryName: m.countryName,
        }));
    },

    getMovieDetail: async (movieId: number): Promise<DetailMovie> => {
        const res = await axiosClient.get<DetailMovie>(`/Admin/detail/${movieId}`);
        return res.data;
    },

    updateMovie: async (movieId: number, movieData: {
        title: string;
        originName: string;
        description: string;
        releaseDate: string;
        duration: number;
        posterUrl: string;
        thumbUrl: string;
        trailerUrl: string;
        type: string;
        countryId: number;
        chieurap: boolean;
        isVip: boolean;
        categoryIds: number[];
    }): Promise<{ success: boolean; message: string }> => {
        const response = await axiosClient.put(`/admin/movies/${movieId}`, movieData);
        return response.data;
    },

    createMovie: async (movieData: {
        title: string;
        originName: string;
        description: string;
        releaseDate: string;
        duration: number;
        posterUrl: string;
        thumbUrl: string;
        trailerUrl: string;
        type: string;
        countryId: number;
        chieurap: boolean;
        isVip: boolean;
        categoryIds: number[];
    }): Promise<{ success: boolean; message: string; movieId: number }> => {
        const response = await axiosClient.post(`/Admin/movies`, movieData);
        return response.data;
    },

}

export default movieApi;