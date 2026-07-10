using System;
using System.Collections.Generic;
using System.Data;
using Microsoft.Data.SqlClient;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using EventBookingAPI.Models;

namespace EventBookingAPI.Repositories
{
    public class VenueRepository : BaseRepository, IVenueRepository
    {
        public VenueRepository(IConfiguration configuration) : base(configuration) { }

        public async Task<IEnumerable<Venue>> GetAllAsync()
        {
            var venues = new List<Venue>();
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = "SELECT VenueId, VenueName, Address, City, Capacity FROM Venues ORDER BY VenueName";
                using (var cmd = new SqlCommand(sql, conn))
                using (var reader = await cmd.ExecuteReaderAsync())
                {
                    while (await reader.ReadAsync())
                    {
                        venues.Add(new Venue
                        {
                            VenueId = reader.GetInt32(0),
                            VenueName = reader.GetString(1),
                            Address = reader.GetString(2),
                            City = reader.GetString(3),
                            Capacity = reader.GetInt32(4)
                        });
                    }
                }
            }
            return venues;
        }

        public async Task<Venue?> GetByIdAsync(int id)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = "SELECT VenueId, VenueName, Address, City, Capacity FROM Venues WHERE VenueId = @Id";
                using (var cmd = new SqlCommand(sql, conn))
                {
                    cmd.Parameters.AddWithValue("@Id", id);
                    using (var reader = await cmd.ExecuteReaderAsync())
                    {
                        if (await reader.ReadAsync())
                        {
                            return new Venue
                            {
                                VenueId = reader.GetInt32(0),
                                VenueName = reader.GetString(1),
                                Address = reader.GetString(2),
                                City = reader.GetString(3),
                                Capacity = reader.GetInt32(4)
                            };
                        }
                    }
                }
            }
            return null;
        }

        public async Task<int> AddAsync(Venue venue)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = @"INSERT INTO Venues (VenueName, Address, City, Capacity) 
                            VALUES (@VenueName, @Address, @City, @Capacity);
                            SELECT CAST(SCOPE_IDENTITY() as int);";
                using (var cmd = new SqlCommand(sql, conn))
                {
                    cmd.Parameters.AddWithValue("@VenueName", venue.VenueName);
                    cmd.Parameters.AddWithValue("@Address", venue.Address);
                    cmd.Parameters.AddWithValue("@City", venue.City);
                    cmd.Parameters.AddWithValue("@Capacity", venue.Capacity);
                    
                    var newId = (int?)await cmd.ExecuteScalarAsync();
                    return newId ?? 0;
                }
            }
        }

        public async Task<bool> UpdateAsync(Venue venue)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = @"UPDATE Venues 
                            SET VenueName = @VenueName, Address = @Address, City = @City, Capacity = @Capacity 
                            WHERE VenueId = @VenueId";
                using (var cmd = new SqlCommand(sql, conn))
                {
                    cmd.Parameters.AddWithValue("@VenueId", venue.VenueId);
                    cmd.Parameters.AddWithValue("@VenueName", venue.VenueName);
                    cmd.Parameters.AddWithValue("@Address", venue.Address);
                    cmd.Parameters.AddWithValue("@City", venue.City);
                    cmd.Parameters.AddWithValue("@Capacity", venue.Capacity);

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
                var sql = "DELETE FROM Venues WHERE VenueId = @Id";
                using (var cmd = new SqlCommand(sql, conn))
                {
                    cmd.Parameters.AddWithValue("@Id", id);
                    var rowsAffected = await cmd.ExecuteNonQueryAsync();
                    return rowsAffected > 0;
                }
            }
        }
    }
}
