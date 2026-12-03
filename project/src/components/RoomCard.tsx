import { Building2, CheckCircle2, Users } from 'lucide-react';
import type { Room } from '@/types';

interface RoomCardProps {
  room: Room;
  selected: boolean;
  onSelect: (roomId: string) => void;
}

export default function RoomCard({ room, selected, onSelect }: RoomCardProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(room.id)}
      className={`text-left rounded-xl border p-4 transition-all duration-150 ${
        selected
          ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
          : 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <span className="text-sm font-semibold text-slate-900">{room.name}</span>
        {selected ? (
          <CheckCircle2 className="w-4 h-4 text-blue-600" />
        ) : (
          <span className="w-4 h-4 rounded-full border-2 border-slate-300" />
        )}
      </div>
      <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
        <Building2 className="w-3 h-3" />
        {room.building}
      </div>
      <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-2.5">
        <Users className="w-3 h-3" />
        {room.capacity} seats
      </div>
      <div className="flex flex-wrap gap-1.5">
        {room.equipment.map((item) => (
          <span key={item} className="px-2 py-0.5 rounded-md bg-slate-100 text-[11px] font-medium text-slate-600">
            {item}
          </span>
        ))}
      </div>
    </button>
  );
}
