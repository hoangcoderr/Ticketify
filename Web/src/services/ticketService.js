import { apiClient } from "./api";
import { API_ENDPOINTS } from "../utils/constants";
import { EVENT_IMAGES, SPECIAL_EVENT_IMAGES } from "../utils/constants";

class TicketService {
  // Get user's tickets
  async getMyTickets() {
    try {
      return await apiClient.get(API_ENDPOINTS.TICKETS.MY_TICKETS);
    } catch (error) {
      console.error("Error fetching my tickets:", error);
      // Fallback to mock data
      return { data: this.getMockTickets() };
    }
  }

  // Get ticket detail
  async getTicketDetail(id) {
    try {
      return await apiClient.get(API_ENDPOINTS.TICKETS.TICKET_DETAIL(id));
    } catch (error) {
      console.error("Error fetching ticket detail:", error);
      // Fallback to mock data
      const tickets = this.getMockTickets();
      const ticket = tickets.find((t) => t.id === parseInt(id));
      return { data: ticket };
    }
  }

  // Cancel ticket
  async cancelTicket(id) {
    try {
      return await apiClient.post(API_ENDPOINTS.TICKETS.CANCEL_TICKET(id));
    } catch (error) {
      console.error("Error cancelling ticket:", error);
      throw error;
    }
  }

  // Download ticket
  async downloadTicket(id) {
    try {
      return await apiClient.get(API_ENDPOINTS.TICKETS.DOWNLOAD_TICKET(id));
    } catch (error) {
      console.error("Error downloading ticket:", error);
      throw error;
    }
  }
}

export const ticketService = new TicketService();
