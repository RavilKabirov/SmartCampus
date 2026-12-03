import { describe, it, expect } from 'vitest';
import { filterRooms } from '@/filterRooms';
import type { Room, RoomFilters } from '@/types';

const rooms: Room[] = [
  { id: 'r1', name: 'A-101', building: 'Engineering Block', capacity: 30, blocked: false, equipment: ['Projector', 'Whiteboard'] },
  { id: 'r2', name: 'A-102', building: 'Engineering Block', capacity: 20, blocked: false, equipment: ['Whiteboard'] },
  { id: 'r3', name: 'B-201', building: 'Science Block', capacity: 50, blocked: true, equipment: ['Projector', 'Whiteboard'] },
];

const noFilters: RoomFilters = { minCapacity: 0, requiredEquipment: [] };

function ids(result: Room[]): string[] {
  return result.map((r) => r.id);
}

describe('F1: capacity filter', () => {
  it('keeps a room whose capacity exactly matches the requested minimum', () => {
    const result = filterRooms(rooms, { minCapacity: 30, requiredEquipment: [] });
    expect(ids(result)).toContain('r1');
  });

  it('filters out a room whose capacity is below the requested minimum', () => {
    const result = filterRooms(rooms, { minCapacity: 25, requiredEquipment: [] });
    expect(ids(result)).not.toContain('r2');
  });
});

describe('F2: required equipment filter', () => {
  it('keeps a room that has exactly the required equipment', () => {
    const result = filterRooms(rooms, {
      minCapacity: 0,
      requiredEquipment: ['Projector', 'Whiteboard'],
    });
    expect(ids(result)).toEqual(['r1']);
  });

  it('filters out a room missing one required equipment item', () => {
    const result = filterRooms(rooms, {
      minCapacity: 0,
      requiredEquipment: ['Projector'],
    });
    expect(ids(result)).not.toContain('r2');
  });
});

describe('F3: blocked rooms', () => {
  it('excludes a blocked room even when it meets every other filter', () => {
    const result = filterRooms(rooms, noFilters);
    expect(ids(result)).not.toContain('r3');
    expect(ids(result)).toEqual(['r1', 'r2']);
  });
});
