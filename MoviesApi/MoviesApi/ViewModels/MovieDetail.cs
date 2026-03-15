namespace MoviesApi.ViewModels
{
    public class MovieDetail
    {
        public int MovieId { get; set; }
        public string Title { get; set; }
        public string OriginName { get; set; }
        public string Description { get; set; }
        public DateTime ReleaseDate { get; set; }
        public int Duration { get; set; }
        public string PosterUrl { get; set; }
        public string ThumbUrl { get; set; }
        public string Type { get; set; }
    }
}
