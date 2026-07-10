using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using EventBookingAPI.Models;
using EventBookingAPI.Repositories;

namespace EventBookingAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class VenuesController : ControllerBase
    {
        private readonly IVenueRepository _venueRepository;

        public VenuesController(IVenueRepository venueRepository)
        {
            _venueRepository = venueRepository;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            try
            {
                var venues = await _venueRepository.GetAllAsync();
                return Ok(venues);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving venues.", error = ex.Message });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            try
            {
                var venue = await _venueRepository.GetByIdAsync(id);
                if (venue == null)
                    return NotFound(new { message = $"Venue with ID {id} not found." });

                return Ok(venue);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Error retrieving venue with ID {id}.", error = ex.Message });
            }
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Venue venue)
        {
            try
            {
                if (venue == null)
                    return BadRequest(new { message = "Venue data cannot be null." });

                if (string.IsNullOrWhiteSpace(venue.VenueName) || string.IsNullOrWhiteSpace(venue.Address) || string.IsNullOrWhiteSpace(venue.City))
                    return BadRequest(new { message = "VenueName, Address, and City are required fields." });

                if (venue.Capacity <= 0)
                    return BadRequest(new { message = "Capacity must be greater than zero." });

                var newId = await _venueRepository.AddAsync(venue);
                venue.VenueId = newId;

                return CreatedAtAction(nameof(GetById), new { id = newId }, venue);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error creating venue.", error = ex.Message });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Venue venue)
        {
            try
            {
                if (venue == null || venue.VenueId != id)
                    return BadRequest(new { message = "Invalid venue data or ID mismatch." });

                if (string.IsNullOrWhiteSpace(venue.VenueName) || string.IsNullOrWhiteSpace(venue.Address) || string.IsNullOrWhiteSpace(venue.City))
                    return BadRequest(new { message = "VenueName, Address, and City are required fields." });

                if (venue.Capacity <= 0)
                    return BadRequest(new { message = "Capacity must be greater than zero." });

                var updated = await _venueRepository.UpdateAsync(venue);
                if (!updated)
                    return NotFound(new { message = $"Venue with ID {id} not found or no changes made." });

                return Ok(venue);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Error updating venue with ID {id}.", error = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                var deleted = await _venueRepository.DeleteAsync(id);
                if (!deleted)
                    return NotFound(new { message = $"Venue with ID {id} not found." });

                return Ok(new { message = $"Venue with ID {id} deleted successfully." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Error deleting venue with ID {id}.", error = ex.Message });
            }
        }
    }
}
