import { jest, describe, test, expect } from '@jest/globals';
import TicketService from '../src/pairtest/TicketService.js';
import TicketTypeRequest from '../src/pairtest/lib/TicketTypeRequest.js';
import InvalidPurchaseException from '../src/pairtest/lib/InvalidPurchaseException.js';

const mockPaymentService = { makePayment: jest.fn() };
const mockSeatService = { reserveSeat: jest.fn() };

const ticketService = new TicketService(mockPaymentService, mockSeatService);

describe('TicketService - invalid purchases', () => {
  test('throws if accountId is 0', () => {
    expect(() =>
      ticketService.purchaseTickets(0, new TicketTypeRequest('ADULT', 1))
    ).toThrow(InvalidPurchaseException);
  });

  test('throws if accountId is negative', () => {
    expect(() =>
      ticketService.purchaseTickets(-1, new TicketTypeRequest('ADULT', 1))
    ).toThrow(InvalidPurchaseException);
  });

  test('throws if accountId is null', () => {
    expect(() =>
      ticketService.purchaseTickets(null, new TicketTypeRequest('ADULT', 1))
    ).toThrow(InvalidPurchaseException);
  });

  test('throws if no ticket requests are passed', () => {
    expect(() =>
      ticketService.purchaseTickets(1)
    ).toThrow(InvalidPurchaseException);
  });

  test('throws if total tickets exceed 25', () => {
    expect(() =>
      ticketService.purchaseTickets(1, new TicketTypeRequest('ADULT', 26))
    ).toThrow(InvalidPurchaseException);
  });

  test('throws if only CHILD tickets are requested', () => {
    expect(() =>
      ticketService.purchaseTickets(1, new TicketTypeRequest('CHILD', 1))
    ).toThrow(InvalidPurchaseException);
  });

  test('throws if only INFANT tickets are requested', () => {
    expect(() =>
      ticketService.purchaseTickets(1, new TicketTypeRequest('INFANT', 1))
    ).toThrow(InvalidPurchaseException);
  });

  test('throws if CHILD and INFANT tickets requested with no ADULT', () => {
    expect(() =>
      ticketService.purchaseTickets(
        1,
        new TicketTypeRequest('CHILD', 1),
        new TicketTypeRequest('INFANT', 1)
      )
    ).toThrow(InvalidPurchaseException);
  });
});
