using Stripe;
using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.Data.SqlClient;
using MoviesApi.ViewModels;

[Route("api/[controller]")]
[ApiController]
public class PaymentController : ControllerBase
{
    private readonly string _stripeSecretKey;
    private readonly string _connectionString;

    public PaymentController(IConfiguration config)
    {
        _stripeSecretKey = config["Stripe:SecretKey"];
        _connectionString = config.GetConnectionString("cnn");
        StripeConfiguration.ApiKey = _stripeSecretKey;
    }

    [HttpPost("create-payment-intent")]
    public IActionResult CreatePaymentIntent([FromBody] PaymentRequestDto dto)
    {
        // 1. Lấy thông tin subscription
        decimal price = 0;
        using (var conn = new SqlConnection(_connectionString))
        {
            conn.Open();
            var cmd = new SqlCommand("SELECT Price FROM Subscriptions WHERE SubscriptionId=@id", conn);
            cmd.Parameters.AddWithValue("@id", dto.SubscriptionId);
            var result = cmd.ExecuteScalar();
            if (result != null)
                price = Convert.ToDecimal(result);
        }

        // Stripe PaymentIntent expects amount in cents
        var options = new PaymentIntentCreateOptions
        {
            Amount = (long)(price * 100), // USD cents
            Currency = "usd",
            PaymentMethodTypes = new List<string> { "card" },
        };

        var service = new PaymentIntentService();
        var intent = service.Create(options);

        return Ok(new { clientSecret = intent.ClientSecret });
    }

    [HttpPost("webhook")]
    public async Task<IActionResult> StripeWebhook()
    {
        var json = await new StreamReader(HttpContext.Request.Body).ReadToEndAsync();
        var signature = Request.Headers["Stripe-Signature"];
        var webhookSecret = "whsec_XXXXXXXXXXXXXXXX"; // từ Stripe dashboard

        try
        {
            var stripeEvent = EventUtility.ConstructEvent(json, signature, webhookSecret);

            if (stripeEvent.Type == "payment_intent.succeeded")
            {
                var pi = stripeEvent.Data.Object as PaymentIntent;
                var userId = int.Parse(pi.Metadata["UserId"]);
                var subscriptionId = int.Parse(pi.Metadata["SubscriptionId"]);
                var amount = pi.AmountReceived / 100.0m;

                using (var conn = new SqlConnection(_connectionString))
                {
                    conn.Open();

                    // Lưu vào Payments
                    var cmdPayment = new SqlCommand(
                        "INSERT INTO Payments(UserId, SubscriptionId, Amount, Status) VALUES(@uid,@sid,@amt,'Success')",
                        conn
                    );
                    cmdPayment.Parameters.AddWithValue("@uid", userId);
                    cmdPayment.Parameters.AddWithValue("@sid", subscriptionId);
                    cmdPayment.Parameters.AddWithValue("@amt", amount);
                    cmdPayment.ExecuteNonQuery();

                    // Cập nhật VIP cho User
                    // Lấy duration của subscription
                    var cmdSub = new SqlCommand("SELECT DurationDays FROM Subscriptions WHERE SubscriptionId=@sid", conn);
                    cmdSub.Parameters.AddWithValue("@sid", subscriptionId);
                    int durationDays = (int)cmdSub.ExecuteScalar();

                    // Cập nhật User: isVip = 1, VipExpireDate = now + durationDays
                    var cmdUser = new SqlCommand(
                        "UPDATE Users SET isVip = 1, VipExpireDate = DATEADD(DAY, @days, GETDATE()) WHERE UserId = @uid",
                        conn
                    );
                    cmdUser.Parameters.AddWithValue("@days", durationDays);
                    cmdUser.Parameters.AddWithValue("@uid", userId);
                    cmdUser.ExecuteNonQuery();
                }
            }

            return Ok();
        }
        catch (Exception ex)
        {
            Console.WriteLine("Webhook error: " + ex.Message);
            return BadRequest();
        }

    }
}