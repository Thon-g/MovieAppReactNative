using System;
using System.Collections.Generic;

namespace MoviesApi.Models;

public partial class User
{
    public int UserId { get; set; }

    public string Email { get; set; } = null!;

    public string? PasswordHash { get; set; }

    public string? AvatarUrl { get; set; }

    public DateTime? VipExpireDate { get; set; }

    public DateTime? CreatedAt { get; set; }

    public string? ProfileName { get; set; }

    public bool? IsVip { get; set; }

    public string? AuthProvider { get; set; }

    public string? ProviderId { get; set; }

    public string? UserName { get; set; }

    public virtual ICollection<Favorite> Favorites { get; set; } = new List<Favorite>();

    public virtual ICollection<Payment> Payments { get; set; } = new List<Payment>();
}
