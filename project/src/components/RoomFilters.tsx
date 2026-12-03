import { Check, Users, Wrench } from 'lucide-react';
import type { RoomFilters as RoomFilterValues } from '@/types';

interface RoomFiltersProps {
  value: RoomFilterValues;
  equipmentOptions: string[];
  onChange: (next: RoomFilterValues) => void;
}

export default function RoomFilters({ value, equipmentOptions, onChange }: RoomFiltersProps) {
  function toggleEquipment(item: string, checked: boolean) {
    const requiredEquipment = checked
      ? [...value.requiredEquipment, item]
      : value.requiredEquipment.filter((e) => e !== item);
    onChange({ ...value, requiredEquipment });
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 mb-6 p-4 rounded-xl bg-slate-50 border border-slate-200">
      <div>
        <label htmlFor="min-capacity" className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1.5">
          <Users className="w-3.5 h-3.5 text-slate-500" />
          Minimum capacity
        </label>
        <input
          id="min-capacity"
          type="number"
          min={0}
          inputMode="numeric"
          value={value.minCapacity}
          onChange={(e) => onChange({ ...value, minCapacity: Math.max(0, Number(e.target.value) || 0) })}
          className="w-full sm:max-w-[10rem] px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <fieldset>
        <legend className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1.5">
          <Wrench className="w-3.5 h-3.5 text-slate-500" />
          Required equipment
        </legend>
        <div className="flex flex-wrap gap-2">
          {equipmentOptions.map((item) => {
            const checked = value.requiredEquipment.includes(item);
            return (
              <label
                key={item}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-pointer transition-colors ${
                  checked
                    ? 'bg-blue-50 border-blue-500 text-blue-700'
                    : 'bg-white border-slate-300 text-slate-600 hover:border-blue-300'
                }`}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={checked}
                  onChange={(e) => toggleEquipment(item, e.target.checked)}
                />
                <span
                  className={`flex items-center justify-center w-4 h-4 rounded border ${
                    checked ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 bg-white'
                  }`}
                  aria-hidden="true"
                >
                  {checked && <Check className="w-3 h-3" />}
                </span>
                {item}
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
