using System;

namespace EventBookingAPI.Models
{
    public class Payment
    {
        public int PaymentId { get; set; }
        public int BookingId { get; set; }
        public string PaymentMethod { get; set; } = string.Empty; // 'Credit Card', 'PayPal', etc.
        public decimal PaymentAmount { get; set; }
        public DateTime PaymentDate { get; set; }
        public string PaymentStatus { get; set; } = "Completed"; // 'Completed', 'Refunded'
    }
}
