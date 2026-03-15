using System;
using System.Collections.Generic;

namespace MoviesApi.Models;

public partial class Director
{
    public int DirectorId { get; set; }

    public string DirectorName { get; set; } = null!;

    public string? ProfileUrl { get; set; }

    public virtual ICollection<Movie> Movies { get; set; } = new List<Movie>();
}
