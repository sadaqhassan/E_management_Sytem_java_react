using System;

namespace EventBookingAPI.Models
{
    public class Booking
    {
        public int BookingId { get; set; }
        public int EventId { get; set; }
        public int CustomerId { get; set; }
        public int NumberOfTickets { get; set; }
        public decimal TotalAmount { get; set; }
        public DateTime BookingDate { get; set; }
        public string BookingStatus { get; set; } = "Confirmed"; // 'Confirmed', 'Cancelled'

        // Joined fields for display reports
        public string? EventName { get; set; }
        public string? CustomerName { get; set; }
    }
}
