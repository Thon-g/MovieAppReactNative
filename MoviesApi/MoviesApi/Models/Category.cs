using System;
using System.Collections.Generic;

namespace MoviesApi.Models;

public partial class Category
{
    public int CategoryId { get; set; }

    public string CategoryName { get; set; } = null!;

    public string? Slug { get; set; }

    public virtual ICollection<Movie> Movies { get; set; } = new List<Movie>();
}
