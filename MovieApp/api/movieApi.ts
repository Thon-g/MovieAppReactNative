import qs from "qs";
import { MovieDetail } from '../models/MovieDetail';
import { MovieItem } from '../models/MovieItem';
import { MovieCard } from './../models/MovieCard';
import api from "./index";

export const movieApi = {
  getLazy: async (offset = 0, limit = 20): Promise<MovieCard[]> => {
    const res = await api.get<MovieCard[]>(`/movie/lazy?offset=${offset}&limit=${limit}`);
    return res.data.map((m:any) => ({
      id: m.movieId,
      title: m.title,
      poster: m.posterUrl,
      thumbnail: m.thumbUrl,
    }));
  },

  getByType: async (type: string, offset = 0, limit = 20): Promise<MovieCard[]> => {
    const res = await api.get<MovieCard[]>(`/movie/lazy/${type}?offset=${offset}&limit=${limit}`);
    return res.data.map((m:any) => ({
      id: m.movieId,
      title: m.title,
      poster: m.posterUrl,
      thumbnail: m.thumbUrl,
    }));
  },

  getById: async (id: number): Promise<MovieDetail> => {
    const res = await api.get<MovieDetail>(`/movie/${id}`);
    const m = res.data as any;
    return {
      id: m.movieId,
      title: m.title,
      originName: m.originName,
      description: m.description,
      releaseDate: new Date(m.releaseDate),
      duration: m.duration,
      poster: m.posterUrl,
      thumbnail: m.thumbUrl,
      type: m.type,
    };
  },

  getByCategory: async (movieId: number, offset = 0, limit = 20): Promise<MovieCard[]> => {
    const res = await api.get<MovieCard[]>(`/movie/sameCategoryMovies?id=${movieId}&offset=${offset}&limit=${limit}`);
    return res.data.map((m:any) => ({
      id: m.movieId,
      title: m.title,
      poster: m.posterUrl,
      thumbnail: m.thumbUrl,
    }));
  },

  GetTrailerByMovieId: async (movieId: number): Promise<string | null> => {
    try {
      const res = await api.get<{ trailerUrl: string }>(`/movie/trailer/${movieId}`);
      return res.data.trailerUrl || null;
    } catch (error) {
      console.error("Error fetching trailer:", error);
      return null;
    }
  },

  GetMovieByKeyword: async (keyword: string, offset = 0, limit = 20): Promise<number[]> => {
    const res = await api.get<{ movieId: number }[]>(`/movie/search?keyword=${encodeURIComponent(keyword)}&offset=${offset}&limit=${limit}`);
    const ids = res.data.map((m: any) => (typeof m === "number" ? m : m.movieId));
    return ids;
  },

  GetMovieItemsByIds: async (movieIds: number[]): Promise<MovieItem[]> => {
    const res = await api.get<MovieItem[]>('/movie/items', {
      params: { movieIds },
      paramsSerializer: params => qs.stringify(params, { arrayFormat: "repeat" }),
    });
    return res.data.map((m: any) => ({
      id: m.movieId,
      title: m.title,
      originName: m.originName,
      releaseDate: new Date(m.releaseDate),
      poster: m.posterUrl,
      thumbnail: m.thumbUrl,
      type: m.type,
      countryName: m.countryName,
      categoryNames: m.categories,
    }));
  },

  GetMovieByCategoryId: async (categoryId: number, cursor: number | null = null, limit = 8): Promise<MovieCard[]> => {
    const query = qs.stringify({
        cursor: cursor ?? undefined, // nếu null thì bỏ qua
        limit,
      },
      { addQueryPrefix: true }
    );

    const res = await api.get<MovieCard[]>(`/movie/cateId/${categoryId}${query}`);
    return res.data.map((m: any) => ({
      id: m.movieId,
      title: m.title,
      poster: m.posterUrl,
      thumbnail: m.thumbUrl,
    }));
  },

  filterMovies: async (filters: {categoryId?: number; countryId?: number; year?: number; type?: string; cursor?: number | null;
    limit?: number;
  }): Promise<MovieCard[]> => {
    const query = qs.stringify(filters, { addQueryPrefix: true, skipNulls: true });
    const res = await api.get<MovieCard[]>(`/movie/filter${query}`);
    console.log("Calling URL:", `/movie/filter${query}`);
    
    return res.data.map((m: any) => ({
      id: m.movieId,
      title: m.title,
      poster: m.posterUrl || m.thumbUrl,
      thumbnail: m.thumbUrl,
    }));
  },

  getMovieFavorites: async (userId: number, cursor: number | null = null, limit = 8): Promise<number[]> => {
    const res = await api.get<number[]>(`/movie/favorites/${userId}`, {
      params: { cursor, limit }
    });
    return res.data;
  },

};
