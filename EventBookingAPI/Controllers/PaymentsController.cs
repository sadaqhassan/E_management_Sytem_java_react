using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using EventBookingAPI.Repositories;

namespace EventBookingAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PaymentsController : ControllerBase
    {
        private readonly IPaymentRepository _paymentRepository;

        public PaymentsController(IPaymentRepository paymentRepository)
        {
            _paymentRepository = paymentRepository;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            try
            {
                var payments = await _paymentRepository.GetAllAsync();
                return Ok(payments);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving payments.", error = ex.Message });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            try
            {
                var payment = await _paymentRepository.GetByIdAsync(id);
                if (payment == null)
                    return NotFound(new { message = $"Payment record with ID {id} not found." });

                return Ok(payment);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Error retrieving payment with ID {id}.", error = ex.Message });
            }
        }

        [HttpGet("booking/{bookingId}")]
        public async Task<IActionResult> GetByBookingId(int bookingId)
        {
            try
            {
                var payments = await _paymentRepository.GetByBookingIdAsync(bookingId);
                return Ok(payments);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Error retrieving payments for Booking ID {bookingId}.", error = ex.Message });
            }
        }
    }
}
