using BC = BCrypt.Net.BCrypt;
namespace MoviesApi.Helpers
{
    public static class DataEncryption
    {
        public static string ToBCrypt(this string password, int costFactor = 12)
        {
            string hashedPassword = BC.HashPassword(password, workFactor: costFactor);
            return hashedPassword;
        }
        public static bool VerifyPassword(string enteredPassword, string storedHashedPassword)
        {
            if (string.IsNullOrEmpty(enteredPassword) || string.IsNullOrEmpty(storedHashedPassword))
                return false;
            return BC.Verify(enteredPassword, storedHashedPassword);
        }

    }
}
