using System;
using System.Collections.Generic;

namespace MoviesApi.Models;

public partial class Actor
{
    public int ActorId { get; set; }

    public string ActorName { get; set; } = null!;

    public string? ProfileUrl { get; set; }

    public virtual ICollection<Movie> Movies { get; set; } = new List<Movie>();
}
