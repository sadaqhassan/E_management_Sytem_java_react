using System;
using Microsoft.Data.SqlClient;

namespace EventBookingAPI.Repositories
{
    public static class DatabaseInitializer
    {
        public static void Initialize(string masterConnectionString, string dbConnectionString)
        {
            try
            {
                // 1. Create DB if not exists
                using (var conn = new SqlConnection(masterConnectionString))
                {
                    conn.Open();
                    using (var cmd = new SqlCommand("SELECT database_id FROM sys.databases WHERE name = 'EventBookingDB'", conn))
                    {
                        var dbId = cmd.ExecuteScalar();
                        if (dbId == null)
                        {
                            using (var createCmd = new SqlCommand("CREATE DATABASE EventBookingDB", conn))
                            {
                                createCmd.ExecuteNonQuery();
                            }
                        }
                    }
                }

                // 2. Check if tables exist, if not create them
                using (var conn = new SqlConnection(dbConnectionString))
                {
                    conn.Open();

                    bool tablesExist = false;
                    using (var cmd = new SqlCommand("SELECT object_id FROM sys.tables WHERE name = 'Venues'", conn))
                    {
                        tablesExist = cmd.ExecuteScalar() != null;
                    }

                    if (!tablesExist)
                    {
                        string createSchemaSql = @"
                            CREATE TABLE dbo.Venues (
                                VenueId INT IDENTITY(1,1) PRIMARY KEY,
                                VenueName NVARCHAR(100) NOT NULL,
                                Address NVARCHAR(200) NOT NULL,
                                City NVARCHAR(100) NOT NULL,
                                Capacity INT NOT NULL CHECK (Capacity > 0)
                            );

                            CREATE TABLE dbo.Events (
                                EventId INT IDENTITY(1,1) PRIMARY KEY,
                                EventName NVARCHAR(150) NOT NULL,
                                Description NVARCHAR(500) NULL,
                                Category NVARCHAR(50) NOT NULL,
                                EventDate DATE NOT NULL,
                                EventTime TIME NOT NULL,
                                TicketPrice DECIMAL(18,2) NOT NULL CHECK (TicketPrice >= 0.00),
                                VenueId INT NOT NULL,
                                TotalSeats INT NOT NULL CHECK (TotalSeats > 0),
                                AvailableSeats INT NOT NULL CHECK (AvailableSeats >= 0),
                                CONSTRAINT FK_Events_Venues FOREIGN KEY (VenueId) REFERENCES dbo.Venues(VenueId) ON DELETE CASCADE,
                                CONSTRAINT CK_AvailableSeats_Max CHECK (AvailableSeats <= TotalSeats)
                            );

                            CREATE TABLE dbo.Customers (
                                CustomerId INT IDENTITY(1,1) PRIMARY KEY,
                                FullName NVARCHAR(100) NOT NULL,
                                Email NVARCHAR(100) NOT NULL UNIQUE,
                                Phone NVARCHAR(20) NULL,
                                RegisteredDate DATE NOT NULL DEFAULT GETDATE()
                            );

                            CREATE TABLE dbo.Bookings (
                                BookingId INT IDENTITY(1,1) PRIMARY KEY,
                                EventId INT NOT NULL,
                                CustomerId INT NOT NULL,
                                NumberOfTickets INT NOT NULL CHECK (NumberOfTickets > 0),
                                TotalAmount DECIMAL(18,2) NOT NULL CHECK (TotalAmount >= 0.00),
                                BookingDate DATETIME NOT NULL DEFAULT GETDATE(),
                                BookingStatus NVARCHAR(50) NOT NULL DEFAULT 'Confirmed' CHECK (BookingStatus IN ('Confirmed', 'Cancelled')),
                                CONSTRAINT FK_Bookings_Events FOREIGN KEY (EventId) REFERENCES dbo.Events(EventId),
                                CONSTRAINT FK_Bookings_Customers FOREIGN KEY (CustomerId) REFERENCES dbo.Customers(CustomerId)
                            );

                            CREATE TABLE dbo.Payments (
                                PaymentId INT IDENTITY(1,1) PRIMARY KEY,
                                BookingId INT NOT NULL,
                                PaymentMethod NVARCHAR(50) NOT NULL CHECK (PaymentMethod IN ('Credit Card', 'PayPal', 'Debit Card', 'Bank Transfer', 'Cash')),
                                PaymentAmount DECIMAL(18,2) NOT NULL CHECK (PaymentAmount >= 0.00),
                                PaymentDate DATETIME NOT NULL DEFAULT GETDATE(),
                                PaymentStatus NVARCHAR(50) NOT NULL DEFAULT 'Completed' CHECK (PaymentStatus IN ('Completed', 'Refunded')),
                                CONSTRAINT FK_Payments_Bookings FOREIGN KEY (BookingId) REFERENCES dbo.Bookings(BookingId) ON DELETE CASCADE
                            );
                        ";

                        using (var cmd = new SqlCommand(createSchemaSql, conn))
                        {
                            cmd.ExecuteNonQuery();
                        }

                        // Seed data
                        string seedDataSql = @"
                            INSERT INTO dbo.Venues (VenueName, Address, City, Capacity) VALUES
                            ('Grand Arena Hall', '101 Celebration Way', 'New York', 1000),
                            ('Silicon Auditorium', '500 Innovation Blvd', 'San Francisco', 500),
                            ('Symphony Center', '45 Melody Lane', 'Boston', 800),
                            ('Greenwood Open Air Stage', '23 Parkside Dr', 'Austin', 1500),
                            ('Tech hub Hall', '12 Seminar Ave', 'Seattle', 150),
                            ('Downtown Exhibition Center', '88 Plaza Square', 'Chicago', 1200);

                            INSERT INTO dbo.Events (EventName, Description, Category, EventDate, EventTime, TicketPrice, VenueId, TotalSeats, AvailableSeats) VALUES
                            ('Global Tech Summit 2026', 'The largest gathering of tech industry leaders, innovators, and enthusiasts discussing AI and Quantum Computing.', 'Technology', '2026-09-15', '09:00:00', 149.99, 2, 500, 492),
                            ('Chamber Music Evening', 'An intimate night featuring masterpieces from Mozart, Beethoven, and Bach played by local virtuosos.', 'Music', '2026-08-20', '19:30:00', 45.00, 3, 800, 794),
                            ('Rock the Park Festival', 'Outdoor rock festival featuring popular indie rock and alternative bands.', 'Music', '2026-10-05', '14:00:00', 89.50, 4, 1500, 1490),
                            ('Next-Gen Web Frameworks', 'Hands-on developer seminar detailing React, .NET 10, and modern cloud deployment architectures.', 'Workshop', '2026-07-25', '10:00:00', 25.00, 5, 150, 145),
                            ('Abstract Art Expo', 'Opening night of the modern abstract expressions showcase, including artist meet-ups.', 'Arts', '2026-08-01', '18:00:00', 15.00, 6, 1200, 1200),
                            ('Startup Pitch Night', 'Watch top local startups pitch their ideas to prominent venture capitalists and angel investors.', 'Business', '2026-11-12', '17:00:00', 0.00, 5, 150, 150);

                            INSERT INTO dbo.Customers (FullName, Email, Phone, RegisteredDate) VALUES
                            ('Alice Smith', 'alice.smith@example.com', '555-0101', '2026-01-10'),
                            ('Bob Johnson', 'bob.johnson@example.com', '555-0102', '2026-02-14'),
                            ('Charlie Brown', 'charlie.brown@example.com', '555-0103', '2026-03-05'),
                            ('Diana Prince', 'diana.prince@example.com', '555-0104', '2026-04-20'),
                            ('Evan Wright', 'evan.wright@example.com', '555-0105', '2026-05-11'),
                            ('Fiona Gallagher', 'fiona.g@example.com', '555-0106', '2026-06-01');

                            INSERT INTO dbo.Bookings (EventId, CustomerId, NumberOfTickets, TotalAmount, BookingDate, BookingStatus) VALUES
                            (1, 1, 3, 449.97, '2026-07-01 10:30:00', 'Confirmed'),
                            (1, 2, 5, 749.95, '2026-07-02 11:15:00', 'Confirmed'),
                            (2, 3, 6, 270.00, '2026-07-03 14:00:00', 'Confirmed'),
                            (4, 4, 5, 125.00, '2026-07-04 09:45:00', 'Confirmed');

                            INSERT INTO dbo.Payments (BookingId, PaymentMethod, PaymentAmount, PaymentDate, PaymentStatus) VALUES
                            (1, 'Credit Card', 449.97, '2026-07-01 10:31:00', 'Completed'),
                            (2, 'PayPal', 749.95, '2026-07-02 11:17:00', 'Completed'),
                            (3, 'Debit Card', 270.00, '2026-07-03 14:02:00', 'Completed'),
                            (4, 'Credit Card', 125.00, '2026-07-04 09:46:00', 'Completed');
                        ";

                        using (var cmd = new SqlCommand(seedDataSql, conn))
                        {
                            cmd.ExecuteNonQuery();
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine("Database initialization error: " + ex.Message);
            }
        }
    }
}
