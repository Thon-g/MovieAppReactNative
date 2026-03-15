using System;
using System.Collections.Generic;

namespace MoviesApi.Models;

public partial class Subscription
{
    public int SubscriptionId { get; set; }

    public string? Name { get; set; }

    public decimal? Price { get; set; }

    public int? DurationDays { get; set; }

    public string? Description { get; set; }

    public virtual ICollection<Payment> Payments { get; set; } = new List<Payment>();
}
