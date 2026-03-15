namespace MoviesApi.ViewModels
{
    public class EpisodeDisplay
    {
        public int EpisodeId { get; set; }
        public string EpisodeTitle { get; set; } = null!;
        public string Language { get; set; } = null!;
        public string Quality { get; set; } = null!;
        public string VideoUrl { get; set; } = null!;
    }
}
