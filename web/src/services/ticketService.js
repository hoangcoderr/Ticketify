import { apiClient } from './api';
import { API_ENDPOINTS } from '../utils/constants';
import { EVENT_IMAGES, SPECIAL_EVENT_IMAGES } from '../utils/constants';

class TicketService {
  // Get user's tickets
  async getMyTickets() {
    try {
      return await apiClient.get(API_ENDPOINTS.TICKETS.MY_TICKETS);
    } catch (error) {
      console.error('Error fetching my tickets:', error);
      // Fallback to mock data
      return { data: this.getMockTickets() };
    }
  }

  // Get ticket detail
  async getTicketDetail(id) {
    try {
      return await apiClient.get(API_ENDPOINTS.TICKETS.TICKET_DETAIL(id));
    } catch (error) {
      console.error('Error fetching ticket detail:', error);
      // Fallback to mock data
      const tickets = this.getMockTickets();
      const ticket = tickets.find(t => t.id === parseInt(id));
      return { data: ticket };
    }
  }

  // Cancel ticket
  async cancelTicket(id) {
    try {
      return await apiClient.post(API_ENDPOINTS.TICKETS.CANCEL_TICKET(id));
    } catch (error) {
      console.error('Error cancelling ticket:', error);
      throw error;
    }
  }

  // Download ticket
  async downloadTicket(id) {
    try {
      return await apiClient.get(API_ENDPOINTS.TICKETS.DOWNLOAD_TICKET(id));
    } catch (error) {
      console.error('Error downloading ticket:', error);
      throw error;
    }
  }

  // Mock data cho development
  getMockTickets() {
    return [
      {
        id: 1,
        eventId: 1,
        eventTitle: 'Concert Live Music',
        eventImage: EVENT_IMAGES.IMAGE_1,
        eventDate: '2025-10-15',
        eventTime: '19:00-22:00',
        eventLocation: 'Nhà hát Hòa Bình',
        ticketType: 'VIP',
        quantity: 2,
        price: 1500000,
        totalAmount: 3000000,
        purchaseDate: '2025-09-20',
        status: 'confirmed', // confirmed, cancelled, used
        qrCode: 'QR123456789',
        orderNumber: 'TKT001',
        seat: 'A1-A2'
      },
      {
        id: 2,
        eventId: 2,
        eventTitle: 'Theater Performance',
        eventImage: EVENT_IMAGES.IMAGE_2,
        eventDate: '2025-10-20',
        eventTime: '20:00-22:30',
        eventLocation: 'Nhà hát Thành phố',
        ticketType: 'Standard',
        quantity: 1,
        price: 500000,
        totalAmount: 500000,
        purchaseDate: '2025-09-18',
        status: 'confirmed',
        qrCode: 'QR987654321',
        orderNumber: 'TKT002',
        seat: 'B15'
      },
      {
        id: 3,
        eventId: 3,
        eventTitle: 'Art Workshop "Rabbit & Moon"',
        eventImage: SPECIAL_EVENT_IMAGES.SPECIAL_1,
        eventDate: '2025-09-20',
        eventTime: '14:00-17:00',
        eventLocation: 'Garden Art Studio',
        ticketType: 'Standard',
        quantity: 1,
        price: 390000,
        totalAmount: 390000,
        purchaseDate: '2025-09-15',
        status: 'used',
        qrCode: 'QR456789123',
        orderNumber: 'TKT003',
        seat: 'Workshop Table 5'
      },
      {
        id: 4,
        eventId: 4,
        eventTitle: 'Microwave Band Live',
        eventImage: EVENT_IMAGES.IMAGE_3,
        eventDate: '2025-11-05',
        eventTime: '21:00-23:30',
        eventLocation: 'Cat & Mouse Club',
        ticketType: 'Early Bird',
        quantity: 3,
        price: 200000,
        totalAmount: 600000,
        purchaseDate: '2025-09-25',
        status: 'confirmed',
        qrCode: 'QR789123456',
        orderNumber: 'TKT004',
        seat: 'Standing Area'
      },
      {
        id: 5,
        eventId: 5,
        eventTitle: 'Italia Mistero Experience',
        eventImage: SPECIAL_EVENT_IMAGES.SPECIAL_4,
        eventDate: '2025-09-30',
        eventTime: '19:00-22:00',
        eventLocation: 'Premium Event Hall',
        ticketType: 'Premium',
        quantity: 2,
        price: 1500000,
        totalAmount: 3000000,
        purchaseDate: '2025-09-10',
        status: 'cancelled',
        qrCode: 'QR321654987',
        orderNumber: 'TKT005',
        seat: 'VIP Section 1-2'
      }
    ];
  }
}

export const ticketService = new TicketService();
