using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using EventBookingAPI.Models;
using EventBookingAPI.Repositories;

namespace EventBookingAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BookingsController : ControllerBase
    {
        private readonly IBookingRepository _bookingRepository;
        private readonly IEventRepository _eventRepository;
        private readonly ICustomerRepository _customerRepository;

        public BookingsController(IBookingRepository bookingRepository, 
                                  IEventRepository eventRepository, 
                                  ICustomerRepository customerRepository)
        {
            _bookingRepository = bookingRepository;
            _eventRepository = eventRepository;
            _customerRepository = customerRepository;
        }

        [HttpGet]
        public async Task<IActionResult> GetBookings([FromQuery] int? eventId, [FromQuery] int? customerId, [FromQuery] string? status)
        {
            try
            {
                var bookings = await _bookingRepository.GetFilteredAsync(eventId, customerId, status);
                return Ok(bookings);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving bookings.", error = ex.Message });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            try
            {
                var booking = await _bookingRepository.GetByIdAsync(id);
                if (booking == null)
                    return NotFound(new { message = $"Booking with ID {id} not found." });

                return Ok(booking);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Error retrieving booking with ID {id}.", error = ex.Message });
            }
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateBookingRequest request)
        {
            try
            {
                if (request == null)
                    return BadRequest(new { message = "Booking request data cannot be null." });

                if (request.EventId <= 0 || request.CustomerId <= 0)
                    return BadRequest(new { message = "EventId and CustomerId must be valid." });

                if (request.NumberOfTickets <= 0)
                    return BadRequest(new { message = "Number of tickets must be at least 1." });

                // Validate if event exists
                var ev = await _eventRepository.GetByIdAsync(request.EventId);
                if (ev == null)
                    return BadRequest(new { message = $"Event with ID {request.EventId} does not exist." });

                // Validate if customer exists
                var customer = await _customerRepository.GetByIdAsync(request.CustomerId);
                if (customer == null)
                    return BadRequest(new { message = $"Customer with ID {request.CustomerId} does not exist." });

                // Double check seat availability on controller layer as well
                if (ev.AvailableSeats < request.NumberOfTickets)
                {
                    return BadRequest(new { 
                        message = $"Booking failed: Not enough seats. Requested: {request.NumberOfTickets}, Available: {ev.AvailableSeats}." 
                    });
                }

                // Construct booking object
                var booking = new Booking
                {
                    EventId = request.EventId,
                    CustomerId = request.CustomerId,
                    NumberOfTickets = request.NumberOfTickets,
                    TotalAmount = request.NumberOfTickets * ev.TicketPrice
                };

                // Create booking & payment atomically in SQL transaction
                var bookingId = await _bookingRepository.CreateBookingTransactionAsync(booking, request.PaymentMethod);
                
                // Fetch the fully populated booking record for display response
                var completeBooking = await _bookingRepository.GetByIdAsync(bookingId);
                return CreatedAtAction(nameof(GetById), new { id = bookingId }, completeBooking);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Booking failed.", error = ex.Message });
            }
        }

        [HttpPost("{id}/cancel")]
        public async Task<IActionResult> Cancel(int id)
        {
            try
            {
                var success = await _bookingRepository.CancelBookingTransactionAsync(id);
                if (!success)
                    return BadRequest(new { message = "Could not cancel booking." });

                return Ok(new { message = $"Booking with ID {id} cancelled successfully, and seats have been restored." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Cancellation failed.", error = ex.Message });
            }
        }
    }

    public class CreateBookingRequest
    {
        public int EventId { get; set; }
        public int CustomerId { get; set; }
        public int NumberOfTickets { get; set; }
        public string PaymentMethod { get; set; } = "Credit Card";
    }
}
