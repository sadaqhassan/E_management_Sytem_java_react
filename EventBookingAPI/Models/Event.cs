using System;

namespace EventBookingAPI.Models
{
    public class Event
    {
        public int EventId { get; set; }
        public string EventName { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string Category { get; set; } = string.Empty;
        public DateTime EventDate { get; set; }
        public TimeSpan EventTime { get; set; }
        public decimal TicketPrice { get; set; }
        public int VenueId { get; set; }
        public int TotalSeats { get; set; }
        public int AvailableSeats { get; set; }

        // Joined fields for convenience in UI listing
        public string? VenueName { get; set; }
    }
}
