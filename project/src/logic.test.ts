import { describe, it, expect } from 'vitest';
import { checkAvailability, validateInput } from '@/logic';
import type { Booking, Room } from '@/types';

const CURRENT = 8 * 60;

const room: Room = {
  id: 'r1',
  name: 'A-101',
  building: 'Engineering Block',
  capacity: 40,
  blocked: false,
  equipment: [],
};

const booking: Booking = {
  id: 'b1',
  roomId: 'r1',
  start: 9 * 60,
  end: 10 * 60,
  bookedBy: 'Prof. Ng',
};

describe('AC2: maximum duration of 120 minutes', () => {
  it('marks a 120-minute request as available', () => {
    const decision = checkAvailability(room, 9 * 60, 11 * 60, CURRENT, []);
    expect(decision).toEqual({ status: 'available' });
  });

  it('marks a 121-minute request as unavailable', () => {
    const now = 540;
    const existing: Booking[] = [{ ...booking, start: 600, end: 660 }];
    const decision = checkAvailability(room, 600, 600 + 121, now, existing);
    expect(decision.status).toBe('unavailable');
    if (decision.status === 'unavailable') {
      expect(decision.reasons).toContain(
        'Invalid duration: Maximum booking length is 120 minutes.'
      );
    }
    expect(validateInput(600, 600 + 121, now).errors).toContain(
      'Invalid duration: Maximum booking length is 120 minutes.'
    );
  });
});

describe('AC4: booking overlaps', () => {
  it('accepts touching intervals where the request starts when an existing booking ends', () => {
    const decision = checkAvailability(room, 10 * 60, 11 * 60, CURRENT, [booking]);
    expect(decision).toEqual({ status: 'available' });
  });

  it('accepts touching intervals where the request ends when an existing booking starts', () => {
    const decision = checkAvailability(room, 8 * 60 + 30, 9 * 60, CURRENT, [booking]);
    expect(decision).toEqual({ status: 'available' });
  });

  it('rejects overlapping intervals and names the conflicting booking', () => {
    const decision = checkAvailability(room, 9 * 60 + 30, 10 * 60 + 30, CURRENT, [booking]);
    expect(decision.status).toBe('unavailable');
    if (decision.status === 'unavailable') {
      expect(decision.reasons[0]).toContain('Overlaps with existing booking');
      expect(decision.reasons[0]).toContain('Prof. Ng');
    }
  });
});
