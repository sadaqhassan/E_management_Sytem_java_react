using System;
using System.Collections.Generic;
using System.Data;
using Microsoft.Data.SqlClient;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using EventBookingAPI.Models;

namespace EventBookingAPI.Repositories
{
    public class BookingRepository : BaseRepository, IBookingRepository
    {
        public BookingRepository(IConfiguration configuration) : base(configuration) { }

        public async Task<IEnumerable<Booking>> GetAllAsync()
        {
            var bookings = new List<Booking>();
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = @"SELECT b.BookingId, b.EventId, b.CustomerId, b.NumberOfTickets, b.TotalAmount, 
                                   b.BookingDate, b.BookingStatus, e.EventName, c.FullName
                            FROM Bookings b
                            INNER JOIN Events e ON b.EventId = e.EventId
                            INNER JOIN Customers c ON b.CustomerId = c.CustomerId
                            ORDER BY b.BookingDate DESC";
                using (var cmd = new SqlCommand(sql, conn))
                using (var reader = await cmd.ExecuteReaderAsync())
                {
                    while (await reader.ReadAsync())
                    {
                        bookings.Add(MapBookingFromReader(reader));
                    }
                }
            }
            return bookings;
        }

        public async Task<Booking?> GetByIdAsync(int id)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = @"SELECT b.BookingId, b.EventId, b.CustomerId, b.NumberOfTickets, b.TotalAmount, 
                                   b.BookingDate, b.BookingStatus, e.EventName, c.FullName
                            FROM Bookings b
                            INNER JOIN Events e ON b.EventId = e.EventId
                            INNER JOIN Customers c ON b.CustomerId = c.CustomerId
                            WHERE b.BookingId = @Id";
                using (var cmd = new SqlCommand(sql, conn))
                {
                    cmd.Parameters.AddWithValue("@Id", id);
                    using (var reader = await cmd.ExecuteReaderAsync())
                    {
                        if (await reader.ReadAsync())
                        {
                            return MapBookingFromReader(reader);
                        }
                    }
                }
            }
            return null;
        }

        public async Task<int> CreateBookingTransactionAsync(Booking booking, string paymentMethod)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                using (var transaction = conn.BeginTransaction())
                {
                    try
                    {
                        // 1. Fetch event available seats and ticket price with an update lock to block race conditions
                        decimal ticketPrice = 0;
                        int availableSeats = 0;
                        string checkSeatsSql = @"SELECT TicketPrice, AvailableSeats 
                                                 FROM Events WITH (UPDLOCK) 
                                                 WHERE EventId = @EventId";
                        using (var cmd = new SqlCommand(checkSeatsSql, conn, transaction))
                        {
                            cmd.Parameters.AddWithValue("@EventId", booking.EventId);
                            using (var reader = await cmd.ExecuteReaderAsync())
                            {
                                if (!reader.Read())
                                {
                                    throw new Exception("Target event does not exist.");
                                }
                                ticketPrice = reader.GetDecimal(0);
                                availableSeats = reader.GetInt32(1);
                            }
                        }

                        // 2. Validate seat availability
                        if (availableSeats < booking.NumberOfTickets)
                        {
                            throw new Exception($"Cannot book seats. Only {availableSeats} seats are available, but {booking.NumberOfTickets} were requested.");
                        }

                        // 3. Decrement available seats in Events table
                        string updateSeatsSql = @"UPDATE Events 
                                                  SET AvailableSeats = AvailableSeats - @NumTickets 
                                                  WHERE EventId = @EventId";
                        using (var cmd = new SqlCommand(updateSeatsSql, conn, transaction))
                        {
                            cmd.Parameters.AddWithValue("@NumTickets", booking.NumberOfTickets);
                            cmd.Parameters.AddWithValue("@EventId", booking.EventId);
                            await cmd.ExecuteNonQueryAsync();
                        }

                        // 4. Calculate total amount
                        decimal totalAmount = booking.NumberOfTickets * ticketPrice;

                        // 5. Insert Booking
                        string insertBookingSql = @"INSERT INTO Bookings (EventId, CustomerId, NumberOfTickets, TotalAmount, BookingDate, BookingStatus) 
                                                    VALUES (@EventId, @CustomerId, @NumTickets, @TotalAmount, GETDATE(), 'Confirmed');
                                                    SELECT CAST(SCOPE_IDENTITY() as int);";
                        int bookingId = 0;
                        using (var cmd = new SqlCommand(insertBookingSql, conn, transaction))
                        {
                            cmd.Parameters.AddWithValue("@EventId", booking.EventId);
                            cmd.Parameters.AddWithValue("@CustomerId", booking.CustomerId);
                            cmd.Parameters.AddWithValue("@NumTickets", booking.NumberOfTickets);
                            cmd.Parameters.AddWithValue("@TotalAmount", totalAmount);
                            bookingId = (int)(await cmd.ExecuteScalarAsync() ?? 0);
                        }

                        // 6. Insert Payment matching the booking
                        string insertPaymentSql = @"INSERT INTO Payments (BookingId, PaymentMethod, PaymentAmount, PaymentDate, PaymentStatus) 
                                                    VALUES (@BookingId, @PaymentMethod, @PaymentAmount, GETDATE(), 'Completed')";
                        using (var cmd = new SqlCommand(insertPaymentSql, conn, transaction))
                        {
                            cmd.Parameters.AddWithValue("@BookingId", bookingId);
                            cmd.Parameters.AddWithValue("@PaymentMethod", string.IsNullOrEmpty(paymentMethod) ? "Credit Card" : paymentMethod);
                            cmd.Parameters.AddWithValue("@PaymentAmount", totalAmount);
                            await cmd.ExecuteNonQueryAsync();
                        }

                        // Commit transaction
                        transaction.Commit();
                        return bookingId;
                    }
                    catch (Exception)
                    {
                        transaction.Rollback();
                        throw;
                    }
                }
            }
        }

        public async Task<bool> CancelBookingTransactionAsync(int bookingId)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                using (var transaction = conn.BeginTransaction())
                {
                    try
                    {
                        // 1. Fetch booking info (EventId, Tickets, Status) with update lock
                        int eventId = 0;
                        int numTickets = 0;
                        string status = string.Empty;

                        string checkBookingSql = @"SELECT EventId, NumberOfTickets, BookingStatus 
                                                   FROM Bookings WITH (UPDLOCK) 
                                                   WHERE BookingId = @BookingId";
                        using (var cmd = new SqlCommand(checkBookingSql, conn, transaction))
                        {
                            cmd.Parameters.AddWithValue("@BookingId", bookingId);
                            using (var reader = await cmd.ExecuteReaderAsync())
                            {
                                if (!reader.Read())
                                {
                                    throw new Exception("Booking record not found.");
                                }
                                eventId = reader.GetInt32(0);
                                numTickets = reader.GetInt32(1);
                                status = reader.GetString(2);
                            }
                        }

                        // Validate if already cancelled
                        if (status.Equals("Cancelled", StringComparison.OrdinalIgnoreCase))
                        {
                            throw new Exception("This booking is already cancelled.");
                        }

                        // 2. Update booking status to Cancelled
                        string updateBookingSql = @"UPDATE Bookings 
                                                    SET BookingStatus = 'Cancelled' 
                                                    WHERE BookingId = @BookingId";
                        using (var cmd = new SqlCommand(updateBookingSql, conn, transaction))
                        {
                            cmd.Parameters.AddWithValue("@BookingId", bookingId);
                            await cmd.ExecuteNonQueryAsync();
                        }

                        // 3. Restore seats back to the event
                        string restoreSeatsSql = @"UPDATE Events 
                                                   SET AvailableSeats = AvailableSeats + @NumTickets 
                                                   WHERE EventId = @EventId";
                        using (var cmd = new SqlCommand(restoreSeatsSql, conn, transaction))
                        {
                            cmd.Parameters.AddWithValue("@NumTickets", numTickets);
                            cmd.Parameters.AddWithValue("@EventId", eventId);
                            await cmd.ExecuteNonQueryAsync();
                        }

                        // 4. Update Payment status to Refunded
                        string refundPaymentSql = @"UPDATE Payments 
                                                    SET PaymentStatus = 'Refunded' 
                                                    WHERE BookingId = @BookingId";
                        using (var cmd = new SqlCommand(refundPaymentSql, conn, transaction))
                        {
                            cmd.Parameters.AddWithValue("@BookingId", bookingId);
                            await cmd.ExecuteNonQueryAsync();
                        }

                        // Commit transaction
                        transaction.Commit();
                        return true;
                    }
                    catch (Exception)
                    {
                        transaction.Rollback();
                        throw;
                    }
                }
            }
        }

        public async Task<IEnumerable<Booking>> GetFilteredAsync(int? eventId, int? customerId, string? status)
        {
            var bookings = new List<Booking>();
            using (var conn = new SqlConnection(_connectionString))
            {
                await conn.OpenAsync();
                var sql = @"SELECT b.BookingId, b.EventId, b.CustomerId, b.NumberOfTickets, b.TotalAmount, 
                                   b.BookingDate, b.BookingStatus, e.EventName, c.FullName
                            FROM Bookings b
                            INNER JOIN Events e ON b.EventId = e.EventId
                            INNER JOIN Customers c ON b.CustomerId = c.CustomerId
                            WHERE 1=1";

                if (eventId.HasValue)
                {
                    sql += " AND b.EventId = @EventId";
                }
                if (customerId.HasValue)
                {
                    sql += " AND b.CustomerId = @CustomerId";
                }
                if (!string.IsNullOrEmpty(status))
                {
                    sql += " AND b.BookingStatus = @Status";
                }

                sql += " ORDER BY b.BookingDate DESC";

                using (var cmd = new SqlCommand(sql, conn))
                {
                    if (eventId.HasValue)
                    {
                        cmd.Parameters.AddWithValue("@EventId", eventId.Value);
                    }
                    if (customerId.HasValue)
                    {
                        cmd.Parameters.AddWithValue("@CustomerId", customerId.Value);
                    }
                    if (!string.IsNullOrEmpty(status))
                    {
                        cmd.Parameters.AddWithValue("@Status", status);
                    }

                    using (var reader = await cmd.ExecuteReaderAsync())
                    {
                        while (await reader.ReadAsync())
                        {
                            bookings.Add(MapBookingFromReader(reader));
                        }
                    }
                }
            }
            return bookings;
        }

        private Booking MapBookingFromReader(SqlDataReader reader)
        {
            return new Booking
            {
                BookingId = reader.GetInt32(0),
                EventId = reader.GetInt32(1),
                CustomerId = reader.GetInt32(2),
                NumberOfTickets = reader.GetInt32(3),
                TotalAmount = reader.GetDecimal(4),
                BookingDate = reader.GetDateTime(5),
                BookingStatus = reader.GetString(6),
                EventName = reader.GetString(7),
                CustomerName = reader.GetString(8)
            };
        }
    }
}
