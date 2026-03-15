using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

[Route("api/[controller]")]
[ApiController]
public class SubscriptionsController : ControllerBase
{
    private readonly string _connectionString;

    public SubscriptionsController(IConfiguration config)
    {
        _connectionString = config.GetConnectionString("cnn");
    }

    [HttpGet]
    public IActionResult GetSubscriptions()
    {
        var monthly = new List<object>();
        var yearly = new List<object>();

        using (var conn = new SqlConnection(_connectionString))
        {
            conn.Open();
            var cmd = new SqlCommand("SELECT SubscriptionId, Name, Price, DurationDays, Description FROM Subscriptions", conn);
            using (var reader = cmd.ExecuteReader())
            {
                while (reader.Read())
                {
                    var subscription = new
                    {
                        subscriptionId = reader.GetInt32(0),
                        name = reader.GetString(1),
                        price = reader.GetDecimal(2),
                        durationDays = reader.GetInt32(3),
                        description = reader.GetString(4)
                    };

                    if (subscription.durationDays < 365)
                        monthly.Add(subscription);
                    else
                        yearly.Add(subscription);
                }
            }
        }

        return Ok(new { monthly, yearly });
    }
}
