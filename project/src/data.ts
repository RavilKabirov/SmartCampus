import type { Room, Booking } from './types';

export const SAMPLE_ROOMS: Room[] = [
  { id: 'r1', name: 'A-101', building: 'Engineering Block', capacity: 40, blocked: false, equipment: ['Projector', 'Whiteboard'] },
  { id: 'r2', name: 'A-102', building: 'Engineering Block', capacity: 30, blocked: false, equipment: ['Whiteboard'] },
  { id: 'r3', name: 'B-201', building: 'Science Block',   capacity: 25, blocked: true,  equipment: ['Projector', 'Computer'] },
  { id: 'r4', name: 'B-202', building: 'Science Block',   capacity: 50, blocked: false, equipment: ['Projector', 'Computer', 'Whiteboard'] },
  { id: 'r5', name: 'C-301', building: 'Library Wing',    capacity: 20, blocked: false, equipment: ['Computer'] },
];

export const SAMPLE_BOOKINGS: Booking[] = [
  { id: 'b1', roomId: 'r1', start: 9 * 60,  end: 10 * 60, bookedBy: 'Prof. Ng' },
  { id: 'b2', roomId: 'r1', start: 14 * 60, end: 15 * 60, bookedBy: 'Dr. Lim' },
  { id: 'b3', roomId: 'r2', start: 11 * 60, end: 12 * 60, bookedBy: 'Prof. Tan' },
  { id: 'b4', roomId: 'r4', start: 13 * 60, end: 14 * 60, bookedBy: 'Dr. Goh' },
  { id: 'b5', roomId: 'r5', start: 15 * 60, end: 16 * 60, bookedBy: 'Prof. Lee' },
];

/** Returns a fictional "current time" in minutes from 00:00. */
export function defaultCurrentMinutes(): number {
  return 8 * 60; // 08:00
}
