export interface DetailMovie{
    movieId: number,
    title: string,
    originName: string,
    description: string,
    releaseDate: Date,
    duration: number,
    posterUrl: string,
    thumbUrl: string,
    trailerUrl: string,
    type: string,
    countryName: string,
    chieurap: boolean,
    isVip: boolean,
    categories?: string[];
}