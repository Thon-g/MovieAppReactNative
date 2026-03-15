using System;
using System.Collections.Generic;

namespace MoviesApi.Models;

public partial class SlugMovie
{
    public int Id { get; set; }

    public string? Slug { get; set; }
}
