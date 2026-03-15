using System.ComponentModel.DataAnnotations;

namespace MoviesApi.DAO
{
    public class UpdateMovieRequest
    {
        [Required]
        [StringLength(255)]
        public string Title { get; set; }

        [Required]
        [StringLength(255)]
        public string OriginName { get; set; }

        public string Description { get; set; }

        [Required]
        public DateTime ReleaseDate { get; set; }

        public int Duration { get; set; }

        [StringLength(500)]
        public string PosterUrl { get; set; }

        [StringLength(500)]
        public string ThumbUrl { get; set; }

        [StringLength(500)]
        public string TrailerUrl { get; set; }

        [Required]
        [StringLength(50)]
        public string Type { get; set; }

        [Required]
        public int CountryId { get; set; }

        public bool Chieurap { get; set; }

        public bool IsVip { get; set; }

        [Required]
        [MinLength(1, ErrorMessage = "Phải chọn ít nhất một thể loại")]
        public List<int> CategoryIds { get; set; }
    }
}
