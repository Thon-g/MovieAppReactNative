namespace MoviesApi.ViewModels
{
    public class manage_MovieItem
    {
        public int MovieId { get; set; }
        public string? OriginName { get; set; }
        public string? PosterUrl { get; set; }
        public string? Type { get; set; }
        public DateOnly? ReleaseDate { get; set; }
        public string? CountryName { get; set; }
    }
}
