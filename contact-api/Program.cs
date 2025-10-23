using System.Net;
using System.Net.Mail;

var builder = WebApplication.CreateBuilder(args);

// Bind SMTP options
var smtpSection = builder.Configuration.GetSection("Smtp");
var smtpOptions = smtpSection.Get<SmtpOptions>() ?? new SmtpOptions();

// CORS: allow all or restrict to your domain
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod());
});

var app = builder.Build();

app.UseCors();

// Simple health/config check
app.MapGet("/api/health", () =>
{
    return Results.Json(new
    {
        SmtpConfigured = !string.IsNullOrWhiteSpace(smtpOptions.Host),
        Host = smtpOptions.Host ?? "",
        Port = smtpOptions.Port,
        EnableSsl = smtpOptions.EnableSsl,
        FromAddressSet = !string.IsNullOrWhiteSpace(smtpOptions.FromAddress),
        ToAddressSet = !string.IsNullOrWhiteSpace(smtpOptions.ToAddress),
        UsernameSet = !string.IsNullOrWhiteSpace(smtpOptions.Username)
    });
});

app.MapPost("/api/contact", async (HttpRequest request) =>
{
    // Ensure form data handling (php-email-form sends FormData)
    if (!request.HasFormContentType)
    {
        return Results.BadRequest("Invalid content type");
    }

    var form = await request.ReadFormAsync();
    var name = form["name"].ToString().Trim();
    var email = form["email"].ToString().Trim();
    var subject = form["subject"].ToString().Trim();
    var message = form["message"].ToString().Trim();

    if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(email) ||
        string.IsNullOrWhiteSpace(subject) || string.IsNullOrWhiteSpace(message))
    {
        return Results.BadRequest("Please fill in all the required fields.");
    }

    // Validate SMTP config early to avoid null exceptions
    if (string.IsNullOrWhiteSpace(smtpOptions.Host))
    {
        return Results.Problem("SMTP Host is not configured. Please set Smtp:Host in appsettings.json.", statusCode: 500);
    }

    // Some providers (e.g., Gmail) require FromAddress to equal the authenticated username
    var fromAddress = !string.IsNullOrWhiteSpace(smtpOptions.FromAddress)
        ? smtpOptions.FromAddress
        : (!string.IsNullOrWhiteSpace(smtpOptions.Username) ? smtpOptions.Username : email);

    var toAddress = !string.IsNullOrWhiteSpace(smtpOptions.ToAddress)
        ? smtpOptions.ToAddress
        : fromAddress;

    var isDevelopment = app.Environment.IsDevelopment();

    try
    {
        // Allow dry-run testing (bypass SMTP send) when form includes dryRun=1
        if (form.TryGetValue("dryRun", out var dryRunVal) && string.Equals(dryRunVal.ToString(), "1", StringComparison.OrdinalIgnoreCase))
        {
            return Results.Text("OK", "text/plain");
        }

        using var mail = new MailMessage();
        mail.From = new MailAddress(fromAddress, name);
        mail.To.Add(new MailAddress(toAddress));
        mail.Subject = $"New message from portfolio contact form: {subject}";
        mail.Body =
            $"Name: {name}\r\nEmail: {email}\r\nIP: {request.HttpContext.Connection.RemoteIpAddress}\r\nDate: {DateTime.UtcNow:yyyy-MM-dd HH:mm:ss} UTC\r\n\r\nMessage:\r\n{message}";
        mail.IsBodyHtml = false;

        using var client = new SmtpClient(smtpOptions.Host!, smtpOptions.Port)
        {
            EnableSsl = smtpOptions.EnableSsl,
            Credentials = (!string.IsNullOrWhiteSpace(smtpOptions.Username) && !string.IsNullOrWhiteSpace(smtpOptions.Password))
                ? new NetworkCredential(smtpOptions.Username, smtpOptions.Password)
                : CredentialCache.DefaultNetworkCredentials
        };

        await client.SendMailAsync(mail);

        return Results.Text("OK", "text/plain");
    }
    catch (SmtpException ex)
    {
        Console.Error.WriteLine($"SMTP error: {ex.StatusCode} - {ex.Message}");
        if (isDevelopment)
        {
            return Results.Text($"SMTP error: {ex.Message}", "text/plain", System.Text.Encoding.UTF8, 500);
        }
        return Results.Problem("SMTP error occurred.", statusCode: 500);
    }
    catch (Exception ex)
    {
        Console.Error.WriteLine($"Mail error: {ex.Message}");
        if (isDevelopment)
        {
            return Results.Text($"Mail error: {ex.Message}", "text/plain", System.Text.Encoding.UTF8, 500);
        }
        return Results.Problem("Could not send your message. Check SMTP credentials and network.", statusCode: 500);
    }
});

app.Run();

public sealed class SmtpOptions
{
    public string? Host { get; set; }
    public int Port { get; set; } = 587;
    public bool EnableSsl { get; set; } = true;
    public string? Username { get; set; }
    public string? Password { get; set; }
    public string? FromAddress { get; set; }
    public string? ToAddress { get; set; }
}


