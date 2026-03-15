using System;
using System.Collections.Generic;

namespace MoviesApi.Models;

public partial class Movie
{
    public int MovieId { get; set; }

    public string Title { get; set; } = null!;

    public string? Slug { get; set; }

    public string? Description { get; set; }

    public DateOnly? ReleaseDate { get; set; }

    public int? Duration { get; set; }

    public string? PosterUrl { get; set; }

    public string? TrailerUrl { get; set; }

    public string? Type { get; set; }

    public int? CountryId { get; set; }

    public DateTime? CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }

    public string? ThumbUrl { get; set; }

    public bool? Chieurap { get; set; }

    public bool? IsVip { get; set; }

    public string? OriginName { get; set; }

    public virtual Country? Country { get; set; }

    public virtual ICollection<Episode> Episodes { get; set; } = new List<Episode>();

    public virtual ICollection<ExternalSource> ExternalSources { get; set; } = new List<ExternalSource>();

    public virtual ICollection<Favorite> Favorites { get; set; } = new List<Favorite>();

    public virtual ICollection<Actor> Actors { get; set; } = new List<Actor>();

    public virtual ICollection<Category> Categories { get; set; } = new List<Category>();

    public virtual ICollection<Director> Directors { get; set; } = new List<Director>();
}
