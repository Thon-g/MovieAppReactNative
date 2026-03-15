namespace MoviesApi.ViewModels
{
    public class manage_DetailMovie
    {
        public int MovieId { get; set; }
        public string Title { get; set; }
        public string OriginName { get; set; }
        public string Description { get; set; }
        public DateOnly ReleaseDate { get; set; }
        public int Duration { get; set; }
        public string PosterUrl { get; set; }
        public string ThumbUrl { get; set; }
        public string TrailerUrl { get; set; }
        public string Type { get; set; }
        public string CountryName { get; set; }
        public bool chieurap { get; set; }
        public bool IsVip { get; set; }
        public List<string> Categories { get; set; } = new List<string>();

    }
}
