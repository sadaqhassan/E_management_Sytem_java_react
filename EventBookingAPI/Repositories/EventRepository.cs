using System;
using System.Collections.Generic;
using System.Data;
using Microsoft.Data.SqlClient;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using EventBookingAPI.Models;

namespace EventBookingAPI.Repositories
{
    public class EventRepository : BaseRepository, IEventRepository
    {
        public EventRepository(IConfiguration configuration) : base(configuration) { }

        public async Task<IEnumerable<Event>> GetAllAsync()
        {
            var events = new List<Event>();
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = @"SELECT e.EventId, e.EventName, e.Description, e.Category, e.EventDate, e.EventTime, 
                                   e.TicketPrice, e.VenueId, e.TotalSeats, e.AvailableSeats, v.VenueName
                            FROM Events e
                            INNER JOIN Venues v ON e.VenueId = v.VenueId
                            ORDER BY e.EventDate, e.EventTime";
                using (var cmd = new SqlCommand(sql, conn))
                using (var reader = await cmd.ExecuteReaderAsync())
                {
                    while (await reader.ReadAsync())
                    {
                        events.Add(MapEventFromReader(reader));
                    }
                }
            }
            return events;
        }

        public async Task<Event?> GetByIdAsync(int id)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = @"SELECT e.EventId, e.EventName, e.Description, e.Category, e.EventDate, e.EventTime, 
                                   e.TicketPrice, e.VenueId, e.TotalSeats, e.AvailableSeats, v.VenueName
                            FROM Events e
                            INNER JOIN Venues v ON e.VenueId = v.VenueId
                            WHERE e.EventId = @Id";
                using (var cmd = new SqlCommand(sql, conn))
                {
                    cmd.Parameters.AddWithValue("@Id", id);
                    using (var reader = await cmd.ExecuteReaderAsync())
                    {
                        if (await reader.ReadAsync())
                        {
                            return MapEventFromReader(reader);
                        }
                    }
                }
            }
            return null;
        }

        public async Task<int> AddAsync(Event ev)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = @"INSERT INTO Events (EventName, Description, Category, EventDate, EventTime, TicketPrice, VenueId, TotalSeats, AvailableSeats) 
                            VALUES (@EventName, @Description, @Category, @EventDate, @EventTime, @TicketPrice, @VenueId, @TotalSeats, @AvailableSeats);
                            SELECT CAST(SCOPE_IDENTITY() as int);";
                using (var cmd = new SqlCommand(sql, conn))
                {
                    cmd.Parameters.AddWithValue("@EventName", ev.EventName);
                    cmd.Parameters.AddWithValue("@Description", (object?)ev.Description ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Category", ev.Category);
                    cmd.Parameters.AddWithValue("@EventDate", ev.EventDate.Date);
                    cmd.Parameters.AddWithValue("@EventTime", ev.EventTime);
                    cmd.Parameters.AddWithValue("@TicketPrice", ev.TicketPrice);
                    cmd.Parameters.AddWithValue("@VenueId", ev.VenueId);
                    cmd.Parameters.AddWithValue("@TotalSeats", ev.TotalSeats);
                    cmd.Parameters.AddWithValue("@AvailableSeats", ev.AvailableSeats);

                    var newId = (int?)await cmd.ExecuteScalarAsync();
                    return newId ?? 0;
                }
            }
        }

        public async Task<bool> UpdateAsync(Event ev)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = @"UPDATE Events 
                            SET EventName = @EventName, Description = @Description, Category = @Category, 
                                EventDate = @EventDate, EventTime = @EventTime, TicketPrice = @TicketPrice, 
                                VenueId = @VenueId, TotalSeats = @TotalSeats, AvailableSeats = @AvailableSeats
                            WHERE EventId = @EventId";
                using (var cmd = new SqlCommand(sql, conn))
                {
                    cmd.Parameters.AddWithValue("@EventId", ev.EventId);
                    cmd.Parameters.AddWithValue("@EventName", ev.EventName);
                    cmd.Parameters.AddWithValue("@Description", (object?)ev.Description ?? DBNull.Value);
                    cmd.Parameters.AddWithValue("@Category", ev.Category);
                    cmd.Parameters.AddWithValue("@EventDate", ev.EventDate.Date);
                    cmd.Parameters.AddWithValue("@EventTime", ev.EventTime);
                    cmd.Parameters.AddWithValue("@TicketPrice", ev.TicketPrice);
                    cmd.Parameters.AddWithValue("@VenueId", ev.VenueId);
                    cmd.Parameters.AddWithValue("@TotalSeats", ev.TotalSeats);
                    cmd.Parameters.AddWithValue("@AvailableSeats", ev.AvailableSeats);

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
                var sql = "DELETE FROM Events WHERE EventId = @Id";
                using (var cmd = new SqlCommand(sql, conn))
                {
                    cmd.Parameters.AddWithValue("@Id", id);
                    var rowsAffected = await cmd.ExecuteNonQueryAsync();
                    return rowsAffected > 0;
                }
            }
        }

        public async Task<IEnumerable<Event>> SearchAsync(string? name, string? category, DateTime? date)
        {
            var events = new List<Event>();
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = @"SELECT e.EventId, e.EventName, e.Description, e.Category, e.EventDate, e.EventTime, 
                                   e.TicketPrice, e.VenueId, e.TotalSeats, e.AvailableSeats, v.VenueName
                            FROM Events e
                            INNER JOIN Venues v ON e.VenueId = v.VenueId
                            WHERE 1=1";

                if (!string.IsNullOrEmpty(name))
                {
                    sql += " AND e.EventName LIKE @Name";
                }
                if (!string.IsNullOrEmpty(category))
                {
                    sql += " AND e.Category = @Category";
                }
                if (date.HasValue)
                {
                    sql += " AND e.EventDate = @Date";
                }

                sql += " ORDER BY e.EventDate, e.EventTime";

                using (var cmd = new SqlCommand(sql, conn))
                {
                    if (!string.IsNullOrEmpty(name))
                    {
                        cmd.Parameters.AddWithValue("@Name", "%" + name + "%");
                    }
                    if (!string.IsNullOrEmpty(category))
                    {
                        cmd.Parameters.AddWithValue("@Category", category);
                    }
                    if (date.HasValue)
                    {
                        cmd.Parameters.AddWithValue("@Date", date.Value.Date);
                    }

                    using (var reader = await cmd.ExecuteReaderAsync())
                    {
                        while (await reader.ReadAsync())
                        {
                            events.Add(MapEventFromReader(reader));
                        }
                    }
                }
            }
            return events;
        }

        private Event MapEventFromReader(SqlDataReader reader)
        {
            return new Event
            {
                EventId = reader.GetInt32(0),
                EventName = reader.GetString(1),
                Description = reader.IsDBNull(2) ? null : reader.GetString(2),
                Category = reader.GetString(3),
                EventDate = reader.GetDateTime(4),
                EventTime = reader.GetTimeSpan(5),
                TicketPrice = reader.GetDecimal(6),
                VenueId = reader.GetInt32(7),
                TotalSeats = reader.GetInt32(8),
                AvailableSeats = reader.GetInt32(9),
                VenueName = reader.GetString(10)
            };
        }
    }
}
