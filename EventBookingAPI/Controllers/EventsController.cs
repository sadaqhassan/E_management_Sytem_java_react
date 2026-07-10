using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using EventBookingAPI.Models;
using EventBookingAPI.Repositories;

namespace EventBookingAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EventsController : ControllerBase
    {
        private readonly IEventRepository _eventRepository;
        private readonly IVenueRepository _venueRepository;

        public EventsController(IEventRepository eventRepository, IVenueRepository venueRepository)
        {
            _eventRepository = eventRepository;
            _venueRepository = venueRepository;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            try
            {
                var events = await _eventRepository.GetAllAsync();
                return Ok(events);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving events.", error = ex.Message });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            try
            {
                var ev = await _eventRepository.GetByIdAsync(id);
                if (ev == null)
                    return NotFound(new { message = $"Event with ID {id} not found." });

                return Ok(ev);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Error retrieving event with ID {id}.", error = ex.Message });
            }
        }

        [HttpGet("search")]
        public async Task<IActionResult> Search([FromQuery] string? name, [FromQuery] string? category, [FromQuery] DateTime? date)
        {
            try
            {
                var results = await _eventRepository.SearchAsync(name, category, date);
                return Ok(results);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error searching events.", error = ex.Message });
            }
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Event ev)
        {
            try
            {
                if (ev == null)
                    return BadRequest(new { message = "Event data cannot be null." });

                if (string.IsNullOrWhiteSpace(ev.EventName) || string.IsNullOrWhiteSpace(ev.Category))
                    return BadRequest(new { message = "EventName and Category are required fields." });

                if (ev.TicketPrice < 0)
                    return BadRequest(new { message = "TicketPrice cannot be negative." });

                if (ev.TotalSeats <= 0)
                    return BadRequest(new { message = "TotalSeats must be greater than zero." });

                // Verify the venue exists and check capacity limit
                var venue = await _venueRepository.GetByIdAsync(ev.VenueId);
                if (venue == null)
                    return BadRequest(new { message = $"Venue with ID {ev.VenueId} does not exist." });

                if (ev.TotalSeats > venue.Capacity)
                    return BadRequest(new { message = $"Event seats ({ev.TotalSeats}) cannot exceed the venue capacity ({venue.Capacity})." });

                // Initially available seats equal total seats
                ev.AvailableSeats = ev.TotalSeats;

                var newId = await _eventRepository.AddAsync(ev);
                ev.EventId = newId;
                ev.VenueName = venue.VenueName; // Set for return object

                return CreatedAtAction(nameof(GetById), new { id = newId }, ev);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error creating event.", error = ex.Message });
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] Event ev)
        {
            try
            {
                if (ev == null || ev.EventId != id)
                    return BadRequest(new { message = "Invalid event data or ID mismatch." });

                if (string.IsNullOrWhiteSpace(ev.EventName) || string.IsNullOrWhiteSpace(ev.Category))
                    return BadRequest(new { message = "EventName and Category are required." });

                if (ev.TicketPrice < 0)
                    return BadRequest(new { message = "TicketPrice cannot be negative." });

                if (ev.TotalSeats <= 0)
                    return BadRequest(new { message = "TotalSeats must be greater than zero." });

                // Fetch original event to determine seat changes
                var existingEvent = await _eventRepository.GetByIdAsync(id);
                if (existingEvent == null)
                    return NotFound(new { message = $"Event with ID {id} not found." });

                // Verify venue exists and check capacity limit
                var venue = await _venueRepository.GetByIdAsync(ev.VenueId);
                if (venue == null)
                    return BadRequest(new { message = $"Venue with ID {ev.VenueId} does not exist." });

                if (ev.TotalSeats > venue.Capacity)
                    return BadRequest(new { message = $"Event seats ({ev.TotalSeats}) cannot exceed venue capacity ({venue.Capacity})." });

                // Adjust AvailableSeats dynamically
                int seatsBooked = existingEvent.TotalSeats - existingEvent.AvailableSeats;
                if (ev.TotalSeats < seatsBooked)
                {
                    return BadRequest(new { message = $"Cannot reduce total seats to {ev.TotalSeats} because {seatsBooked} tickets are already booked." });
                }
                ev.AvailableSeats = ev.TotalSeats - seatsBooked;

                var updated = await _eventRepository.UpdateAsync(ev);
                if (!updated)
                    return NotFound(new { message = $"Event with ID {id} not found or no changes made." });

                ev.VenueName = venue.VenueName;
                return Ok(ev);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Error updating event with ID {id}.", error = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                var deleted = await _eventRepository.DeleteAsync(id);
                if (!deleted)
                    return NotFound(new { message = $"Event with ID {id} not found." });

                return Ok(new { message = $"Event with ID {id} deleted successfully." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Error deleting event with ID {id}.", error = ex.Message });
            }
        }
    }
}
