import { jest, describe, test, expect, beforeEach } from '@jest/globals';
import TicketService from '../src/pairtest/TicketService.js';
import TicketTypeRequest from '../src/pairtest/lib/TicketTypeRequest.js';
import InvalidPurchaseException from '../src/pairtest/lib/InvalidPurchaseException.js';

const mockPaymentService = { makePayment: jest.fn() };
const mockSeatService = { reserveSeat: jest.fn() };

const ticketService = new TicketService(mockPaymentService, mockSeatService);

describe('TicketService - valid purchases', () => {
  beforeEach(() => {
    mockPaymentService.makePayment.mockClear();
    mockSeatService.reserveSeat.mockClear();
  });

  test('1 ADULT: charges £25 and reserves 1 seat', () => {
    ticketService.purchaseTickets(1, new TicketTypeRequest('ADULT', 1));
    expect(mockPaymentService.makePayment).toHaveBeenCalledWith(1, 25);
    expect(mockSeatService.reserveSeat).toHaveBeenCalledWith(1, 1);
  });

  test('2 ADULTs, 3 CHILDren, 2 INFANTs: charges £95 and reserves 5 seats', () => {
    ticketService.purchaseTickets(
      1,
      new TicketTypeRequest('ADULT', 2),
      new TicketTypeRequest('CHILD', 3),
      new TicketTypeRequest('INFANT', 2)
    );
    expect(mockPaymentService.makePayment).toHaveBeenCalledWith(1, 95);
    expect(mockSeatService.reserveSeat).toHaveBeenCalledWith(1, 5);
  });

  test('25 ADULTs: charges £625 and reserves 25 seats', () => {
    ticketService.purchaseTickets(1, new TicketTypeRequest('ADULT', 25));
    expect(mockPaymentService.makePayment).toHaveBeenCalledWith(1, 625);
    expect(mockSeatService.reserveSeat).toHaveBeenCalledWith(1, 25);
  });

  test('INFANTs are free and do not reserve a seat', () => {
    ticketService.purchaseTickets(
      1,
      new TicketTypeRequest('ADULT', 1),
      new TicketTypeRequest('INFANT', 1)
    );
    expect(mockPaymentService.makePayment).toHaveBeenCalledWith(1, 25);
    expect(mockSeatService.reserveSeat).toHaveBeenCalledWith(1, 1);
  });
});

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
