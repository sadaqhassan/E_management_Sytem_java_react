using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using EventBookingAPI.Models;
using EventBookingAPI.Repositories;

namespace EventBookingAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CustomersController : ControllerBase
    {
        private readonly ICustomerRepository _customerRepository;

        public CustomersController(ICustomerRepository customerRepository)
        {
            _customerRepository = customerRepository;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            try
            {
                var customers = await _customerRepository.GetAllAsync();
                return Ok(customers);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving customers.", error = ex.Message });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            try
            {
                var customer = await _customerRepository.GetByIdAsync(id);
                if (customer == null)
                    return NotFound(new { message = $"Customer with ID {id} not found." });

                return Ok(customer);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Error retrieving customer with ID {id}.", error = ex.Message });
            }
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Customer customer)
        {
            try
            {
                if (customer == null)
                    return BadRequest(new { message = "Customer data cannot be null." });

                if (string.IsNullOrWhiteSpace(customer.FullName) || string.IsNullOrWhiteSpace(customer.Email))
                    return BadRequest(new { message = "FullName and Email are required fields." });

                if (!customer.Email.Contains("@"))
                    return BadRequest(new { message = "Email format is invalid." });

                // Check for duplicate email
                var existing = await _customerRepository.GetByEmailAsync(customer.Email);
                if (existing != null)
                    return BadRequest(new { message = $"A customer with the email '{customer.Email}' is already registered." });

                customer.RegisteredDate = DateTime.Now.Date;
                var newId = await _customerRepository.AddAsync(customer);
                customer.CustomerId = newId;

                return CreatedAtAction(nameof(GetById), new { id = newId }, customer);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error creating customer.", error = ex.Message });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Customer customer)
        {
            try
            {
                if (customer == null || customer.CustomerId != id)
                    return BadRequest(new { message = "Invalid customer data or ID mismatch." });

                if (string.IsNullOrWhiteSpace(customer.FullName) || string.IsNullOrWhiteSpace(customer.Email))
                    return BadRequest(new { message = "FullName and Email are required fields." });

                if (!customer.Email.Contains("@"))
                    return BadRequest(new { message = "Email format is invalid." });

                // Check if updating to an email that is already used by someone else
                var existing = await _customerRepository.GetByEmailAsync(customer.Email);
                if (existing != null && existing.CustomerId != id)
                    return BadRequest(new { message = $"The email '{customer.Email}' is already in use by another customer." });

                var updated = await _customerRepository.UpdateAsync(customer);
                if (!updated)
                    return NotFound(new { message = $"Customer with ID {id} not found or no changes made." });

                return Ok(customer);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Error updating customer with ID {id}.", error = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                var deleted = await _customerRepository.DeleteAsync(id);
                if (!deleted)
                    return NotFound(new { message = $"Customer with ID {id} not found." });

                return Ok(new { message = $"Customer with ID {id} deleted successfully." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Error deleting customer with ID {id}.", error = ex.Message });
            }
        }

        // Authentication mock route (lookup by email)
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            try
            {
                if (request == null || string.IsNullOrWhiteSpace(request.Email))
                    return BadRequest(new { message = "Email is required to login." });

                var customer = await _customerRepository.GetByEmailAsync(request.Email);
                if (customer == null)
                    return Unauthorized(new { message = "Invalid email. No registered customer found." });

                return Ok(customer);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error authenticating.", error = ex.Message });
            }
        }
    }

    public class LoginRequest
    {
        public string Email { get; set; } = string.Empty;
    }
}
