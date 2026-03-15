using System;
using System.Collections.Generic;

namespace MoviesApi.Models;

public partial class ExternalSource
{
    public int SourceId { get; set; }

    public int MovieId { get; set; }

    public string? SourceName { get; set; }

    public string? ExternalId { get; set; }

    public string? JsonData { get; set; }

    public DateTime? CreatedAt { get; set; }

    public virtual Movie Movie { get; set; } = null!;
}
