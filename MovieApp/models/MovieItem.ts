export interface MovieItem {
    id: number;
    title: string;
    originName: string;
    poster: string;
    thumbnail: string;
    type: string;
    releaseDate: Date;
    countryName: string;
    categoryNames: string[];
}