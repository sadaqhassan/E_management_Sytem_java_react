using System;
using System.Collections.Generic;
using System.Data;
using Microsoft.Data.SqlClient;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using EventBookingAPI.Models;

namespace EventBookingAPI.Repositories
{
    public class PaymentRepository : BaseRepository, IPaymentRepository
    {
        public PaymentRepository(IConfiguration configuration) : base(configuration) { }

        public async Task<IEnumerable<Payment>> GetAllAsync()
        {
            var payments = new List<Payment>();
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = "SELECT PaymentId, BookingId, PaymentMethod, PaymentAmount, PaymentDate, PaymentStatus FROM Payments ORDER BY PaymentDate DESC";
                using (var cmd = new SqlCommand(sql, conn))
                using (var reader = await cmd.ExecuteReaderAsync())
                {
                    while (await reader.ReadAsync())
                    {
                        payments.Add(MapPaymentFromReader(reader));
                    }
                }
            }
            return payments;
        }

        public async Task<Payment?> GetByIdAsync(int id)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = "SELECT PaymentId, BookingId, PaymentMethod, PaymentAmount, PaymentDate, PaymentStatus FROM Payments WHERE PaymentId = @Id";
                using (var cmd = new SqlCommand(sql, conn))
                {
                    cmd.Parameters.AddWithValue("@Id", id);
                    using (var reader = await cmd.ExecuteReaderAsync())
                    {
                        if (await reader.ReadAsync())
                        {
                            return MapPaymentFromReader(reader);
                        }
                    }
                }
            }
            return null;
        }

        public async Task<IEnumerable<Payment>> GetByBookingIdAsync(int bookingId)
        {
            var payments = new List<Payment>();
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = "SELECT PaymentId, BookingId, PaymentMethod, PaymentAmount, PaymentDate, PaymentStatus FROM Payments WHERE BookingId = @BookingId ORDER BY PaymentDate DESC";
                using (var cmd = new SqlCommand(sql, conn))
                {
                    cmd.Parameters.AddWithValue("@BookingId", bookingId);
                    using (var reader = await cmd.ExecuteReaderAsync())
                    {
                        while (await reader.ReadAsync())
                        {
                            payments.Add(MapPaymentFromReader(reader));
                        }
                    }
                }
            }
            return payments;
        }

        private Payment MapPaymentFromReader(SqlDataReader reader)
        {
            return new Payment
            {
                PaymentId = reader.GetInt32(0),
                BookingId = reader.GetInt32(1),
                PaymentMethod = reader.GetString(2),
                PaymentAmount = reader.GetDecimal(3),
                PaymentDate = reader.GetDateTime(4),
                PaymentStatus = reader.GetString(5)
            };
        }
    }
}
