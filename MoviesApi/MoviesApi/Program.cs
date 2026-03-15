using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Text;

using ActorAPI.DAO;
using CategoryAPI.DAO;
using CountryAPI.DAO;
using EpisodeAPI.DAO;
using MovieAPI.DAO;
using UserAPI.DAO;
using AdminAPI.DAO;
using ManagePageAPI.DAO;
using Stripe;

var builder = WebApplication.CreateBuilder(args);

string connectionString = builder.Configuration.GetConnectionString("cnn");

// Đăng ký các DAO (Dependency Injection)
builder.Services.AddScoped<MovieDao>(_ => new MovieDao(connectionString));
builder.Services.AddScoped<CategoryDao>(_ => new CategoryDao(connectionString));
builder.Services.AddScoped<ActorDao>(_ => new ActorDao(connectionString));
builder.Services.AddScoped<CountryDao>(_ => new CountryDao(connectionString));
builder.Services.AddScoped<EpisodeDao>(_ => new EpisodeDao(connectionString));
builder.Services.AddScoped<UserDao>(_ => new UserDao(connectionString));
builder.Services.AddScoped<AdminDao>(_ => new AdminDao(connectionString));
builder.Services.AddScoped<ManagePageDao>(_ => new ManagePageDao(connectionString));

// Controllers
builder.Services.AddControllers();

// Cấu hình CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Cấu hình JWT Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        var key = builder.Configuration["Jwt:Key"];
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = false,
            ValidateAudience = false,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key!))
        };
    });

// Cấu hình Swagger + JWT
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Movie Admin API",
        Version = "v1",
        Description = "API quản lý phim cho web admin"
    });

    // JWT Authorization
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Nhập token dạng: Bearer {your token}"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            new string[] {}
        }
    });
    c.MapType<DateOnly>(() => new OpenApiSchema { Type = "string", Format = "date" });
    c.OperationFilter<FileUploadOperationFilter>();

});

var stripeSecretKey = builder.Configuration["Stripe:SecretKey"];
StripeConfiguration.ApiKey = stripeSecretKey;

Dapper.SqlMapper.AddTypeHandler(new DateOnlyTypeHandler());

// Cấu hình cổng chạy
builder.WebHost.ConfigureKestrel(options =>
{
    options.ListenAnyIP(5212); // HTTP
});

var app = builder.Build();

app.UseStaticFiles();

// Middleware pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

//app.UseHttpsRedirection();
app.UseCors("AllowAll");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
