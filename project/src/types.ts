export interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number;
  blocked: boolean;
  equipment: string[];
}

export interface RoomFilters {
  minCapacity: number;
  requiredEquipment: string[];
}

export interface Booking {
  id: string;
  roomId: string;
  start: number; // minutes from 00:00
  end: number;   // minutes from 00:00
  bookedBy: string;
}

export type Decision =
  | { status: 'available' }
  | { status: 'unavailable'; reasons: string[] };

export interface ValidationResult {
  ok: boolean;
  errors: string[];
}
