namespace Domain
{
    // Important Note! Expired RefreshTokens should be regularly purged by a Service coz it will accumulate in the Database
    public class RefreshToken
    {
        public int Id { get; set;}
        public AppUser AppUser { get; set; } = null!;
        public string Token { get; set; } = string.Empty;
        public DateTime Expires { get; set; } = DateTime.UtcNow.AddDays(7);
        public bool IsExpired => DateTime.UtcNow >= Expires;
        public DateTime? Revoked { get; set; }
        public bool IsActive => Revoked == null && !IsExpired; 
    }
}