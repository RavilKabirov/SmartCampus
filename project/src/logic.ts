import type { Booking, Room, ValidationResult, Decision } from './types';

const MAX_BOOKING_MINUTES = 120;

/**
 * AC1: Accept only when 0 <= start < end <= 1440 and start is after the supplied current time.
 * AC2: Reject a duration longer than 120 minutes.
 */
export function validateInput(
  start: number,
  end: number,
  currentMinutes: number
): ValidationResult {
  const errors: string[] = [];

  if (start < 0) errors.push('Start time cannot be before 00:00.');
  if (end > 1440) errors.push('End time cannot be after 24:00.');
  if (start >= end) errors.push('Start time must be before end time.');
  if (start <= currentMinutes) {
    errors.push('Start time must be after the current time.');
  }
  if (end - start > MAX_BOOKING_MINUTES) {
    errors.push(`Invalid duration: Maximum booking length is ${MAX_BOOKING_MINUTES} minutes.`);
  }

  return { ok: errors.length === 0, errors };
}

/** AC4: Two intervals overlap when start < otherEnd and otherStart < end. Touching endpoints allowed. */
function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd;
}

/**
 * AC3 + AC4 + AC5: Returns a clear Available / Unavailable decision.
 * Does NOT mutate existing booking data.
 */
export function checkAvailability(
  room: Room | null,
  start: number,
  end: number,
  currentMinutes: number,
  bookings: Booking[]
): Decision {
  if (!room) {
    return { status: 'unavailable', reasons: ['Please select a room.'] };
  }

  const validation = validateInput(start, end, currentMinutes);
  if (!validation.ok) {
    return { status: 'unavailable', reasons: validation.errors };
  }

  // AC3: Reject when the selected room is blocked.
  if (room.blocked) {
    return { status: 'unavailable', reasons: ['This room is currently blocked and cannot be booked.'] };
  }

  // AC4: Reject overlap with an existing booking (touching endpoints allowed).
  const conflicts = bookings.filter(
    (b) => b.roomId === room.id && overlaps(start, end, b.start, b.end)
  );

  if (conflicts.length > 0) {
    const detail = conflicts
      .map((b) => `${fmt(b.start)}–${fmt(b.end)} (${b.bookedBy})`)
      .join(', ');
    return {
      status: 'unavailable',
      reasons: [`Overlaps with existing booking: ${detail}.`],
    };
  }

  return { status: 'available' };
}

/** Minutes -> "HH:MM" */
export function fmt(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
