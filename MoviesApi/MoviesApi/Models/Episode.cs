using System;
using System.Collections.Generic;

namespace MoviesApi.Models;

public partial class Episode
{
    public int EpisodeId { get; set; }

    public int MovieId { get; set; }

    public int? EpisodeNumber { get; set; }

    public string? EpisodeTitle { get; set; }

    public string? Language { get; set; }

    public string? Quality { get; set; }

    public string? VideoUrl { get; set; }

    public DateTime? CreatedAt { get; set; }

    public virtual Movie Movie { get; set; } = null!;
}
