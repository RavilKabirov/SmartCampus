import type { Room, RoomFilters } from '@/types';

/** Keeps rooms that meet the minimum capacity, have every required equipment item, and are not blocked. */
export function filterRooms(rooms: Room[], filters: RoomFilters): Room[] {
  return rooms.filter(
    (room) =>
      !room.blocked &&
      room.capacity >= filters.minCapacity &&
      filters.requiredEquipment.every((item) => room.equipment.includes(item))
  );
}
