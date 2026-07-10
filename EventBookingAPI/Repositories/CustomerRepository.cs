using System;
using System.Collections.Generic;
using System.Data;
using Microsoft.Data.SqlClient;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using EventBookingAPI.Models;

namespace EventBookingAPI.Repositories
{
    public class CustomerRepository : BaseRepository, ICustomerRepository
    {
        public CustomerRepository(IConfiguration configuration) : base(configuration) { }

        public async Task<IEnumerable<Customer>> GetAllAsync()
        {
            var customers = new List<Customer>();
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = "SELECT CustomerId, FullName, Email, Phone, RegisteredDate FROM Customers ORDER BY FullName";
                using (var cmd = new SqlCommand(sql, conn))
                using (var reader = await cmd.ExecuteReaderAsync())
                {
                    while (await reader.ReadAsync())
                    {
                        customers.Add(MapCustomerFromReader(reader));
                    }
                }
            }
            return customers;
        }

        public async Task<Customer?> GetByIdAsync(int id)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = "SELECT CustomerId, FullName, Email, Phone, RegisteredDate FROM Customers WHERE CustomerId = @Id";
                using (var cmd = new SqlCommand(sql, conn))
                {
                    cmd.Parameters.AddWithValue("@Id", id);
                    using (var reader = await cmd.ExecuteReaderAsync())
                    {
                        if (await reader.ReadAsync())
                        {
                            return MapCustomerFromReader(reader);
                        }
                    }
                }
            }
            return null;
        }

        public async Task<Customer?> GetByEmailAsync(string email)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = "SELECT CustomerId, FullName, Email, Phone, RegisteredDate FROM Customers WHERE Email = @Email";
                using (var cmd = new SqlCommand(sql, conn))
                {
                    cmd.Parameters.AddWithValue("@Email", email.Trim());
                    using (var reader = await cmd.ExecuteReaderAsync())
                    {
                        if (await reader.ReadAsync())
                        {
                            return MapCustomerFromReader(reader);
                        }
                    }
                }
            }
            return null;
        }

        public async Task<int> AddAsync(Customer customer)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = @"INSERT INTO Customers (FullName, Email, Phone, RegisteredDate) 
                            VALUES (@FullName, @Email, @Phone, @RegisteredDate);
                            SELECT CAST(SCOPE_IDENTITY() as int);";
                using (var cmd = new SqlCommand(sql, conn))
                {
                    cmd.Parameters.AddWithValue("@FullName", customer.FullName);
                    cmd.Parameters.AddWithValue("@Email", customer.Email.Trim());
                    cmd.Parameters.AddWithValue("@Phone", (object?)customer.Phone ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@RegisteredDate", customer.RegisteredDate == default ? DateTime.Now.Date : customer.RegisteredDate.Date);

                    var newId = (int?)await cmd.ExecuteScalarAsync();
                    return newId ?? 0;
                }
            }
        }

        public async Task<bool> UpdateAsync(Customer customer)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = @"UPDATE Customers 
                            SET FullName = @FullName, Email = @Email, Phone = @Phone 
                            WHERE CustomerId = @CustomerId";
                using (var cmd = new SqlCommand(sql, conn))
                {
                    cmd.Parameters.AddWithValue("@CustomerId", customer.CustomerId);
                    cmd.Parameters.AddWithValue("@FullName", customer.FullName);
                    cmd.Parameters.AddWithValue("@Email", customer.Email.Trim());
                    cmd.Parameters.AddWithValue("@Phone", (object?)customer.Phone ?? DBNull.Value);

                    var rowsAffected = await cmd.ExecuteNonQueryAsync();
                    return rowsAffected > 0;
                }
            }
        }

        public async Task<bool> DeleteAsync(int id)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = "DELETE FROM Customers WHERE CustomerId = @Id";
                using (var cmd = new SqlCommand(sql, conn))
                {
                    cmd.Parameters.AddWithValue("@Id", id);
                    var rowsAffected = await cmd.ExecuteNonQueryAsync();
                    return rowsAffected > 0;
                }
            }
        }

        private Customer MapCustomerFromReader(SqlDataReader reader)
        {
            return new Customer
            {
                CustomerId = reader.GetInt32(0),
                FullName = reader.GetString(1),
                Email = reader.GetString(2),
                Phone = reader.IsDBNull(3) ? null : reader.GetString(3),
                RegisteredDate = reader.GetDateTime(4)
            };
        }
    }
}
