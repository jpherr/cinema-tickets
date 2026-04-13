import InvalidPurchaseException from './lib/InvalidPurchaseException.js';

const TICKET_PRICES = {
  ADULT: 25,
  CHILD: 15,
  INFANT: 0,
};

const MAX_TICKETS = 25;

export default class TicketService {
  #paymentService;
  #seatReservationService;

  constructor(paymentService, seatReservationService) {
    this.#paymentService = paymentService;
    this.#seatReservationService = seatReservationService;
  }

  purchaseTickets(accountId, ...ticketTypeRequests) {
    this.#validateAccountId(accountId);
    this.#validateTicketRequests(ticketTypeRequests);

    const counts = this.#countByType(ticketTypeRequests);
    const totalCost = counts.ADULT * TICKET_PRICES.ADULT + counts.CHILD * TICKET_PRICES.CHILD;
    const totalSeats = counts.ADULT + counts.CHILD;

    this.#paymentService.makePayment(accountId, totalCost);
    this.#seatReservationService.reserveSeat(accountId, totalSeats);
  }

  #validateAccountId(accountId) {
    if (!Number.isInteger(accountId) || accountId <= 0) {
      throw new InvalidPurchaseException();
    }
  }

  #validateTicketRequests(ticketTypeRequests) {
    if (ticketTypeRequests.length === 0) {
      throw new InvalidPurchaseException();
    }

    const counts = this.#countByType(ticketTypeRequests);

    const totalTickets = Object.values(counts).reduce((sum, n) => sum + n, 0);
    if (totalTickets > MAX_TICKETS) {
      throw new InvalidPurchaseException();
    }

    if (counts.ADULT === 0) {
      throw new InvalidPurchaseException();
    }
  }

  #countByType(ticketTypeRequests) {
    const counts = { ADULT: 0, CHILD: 0, INFANT: 0 };
    for (const request of ticketTypeRequests) {
      counts[request.getTicketType()] += request.getNoOfTickets();
    }
    return counts;
  }
}
