using Microsoft.Extensions.Configuration;

namespace EventBookingAPI.Repositories
{
    public class BaseRepository
    {
        protected readonly string _connectionString;

        public BaseRepository(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection") 
                ?? "Server=(localdb)\\MSSQLLocalDB;Database=EventBookingDB;Trusted_Connection=True;TrustServerCertificate=True;";
        }
    }
}
