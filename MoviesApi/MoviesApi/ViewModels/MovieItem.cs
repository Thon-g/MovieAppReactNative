namespace MoviesApi.ViewModels
{
    public class MovieItem
    {
        public int MovieId { get; set; }
        public string Title { get; set; }
        public string PosterUrl { get; set; }
        public string ThumbUrl { get; set; }
        public string Type { get; set; }
        public string CountryName { get; set; }
        public List<string> Categories { get; set; } = new List<string>();
    }
}
