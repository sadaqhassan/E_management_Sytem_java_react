using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using EventBookingAPI.Models;

namespace EventBookingAPI.Repositories
{
    public interface IVenueRepository
    {
        Task<IEnumerable<Venue>> GetAllAsync();
        Task<Venue?> GetByIdAsync(int id);
        Task<int> AddAsync(Venue venue);
        Task<bool> UpdateAsync(Venue venue);
        Task<bool> DeleteAsync(int id);
    }

    public interface IEventRepository
    {
        Task<IEnumerable<Event>> GetAllAsync();
        Task<Event?> GetByIdAsync(int id);
        Task<int> AddAsync(Event ev);
        Task<bool> UpdateAsync(Event ev);
        Task<bool> DeleteAsync(int id);
        Task<IEnumerable<Event>> SearchAsync(string? name, string? category, DateTime? date);
    }

    public interface ICustomerRepository
    {
        Task<IEnumerable<Customer>> GetAllAsync();
        Task<Customer?> GetByIdAsync(int id);
        Task<int> AddAsync(Customer customer);
        Task<bool> UpdateAsync(Customer customer);
        Task<bool> DeleteAsync(int id);
        Task<Customer?> GetByEmailAsync(string email);
    }

    public interface IBookingRepository
    {
        Task<IEnumerable<Booking>> GetAllAsync();
        Task<Booking?> GetByIdAsync(int id);
        Task<int> CreateBookingTransactionAsync(Booking booking, string paymentMethod);
        Task<bool> CancelBookingTransactionAsync(int bookingId);
        Task<IEnumerable<Booking>> GetFilteredAsync(int? eventId, int? customerId, string? status);
    }

    public interface IPaymentRepository
    {
        Task<IEnumerable<Payment>> GetAllAsync();
        Task<Payment?> GetByIdAsync(int id);
        Task<IEnumerable<Payment>> GetByBookingIdAsync(int bookingId);
    }
}
