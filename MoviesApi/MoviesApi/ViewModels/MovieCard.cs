namespace MoviesApi.ViewModels
{
    public class MovieCard
    {
        public int MovieId { get; set; }

        public string Title { get; set; } = null!;

        public string? PosterUrl { get; set; }

        public string? ThumbUrl { get; set; }
    }
}
