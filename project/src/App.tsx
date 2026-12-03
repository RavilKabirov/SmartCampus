import { useMemo, useState } from 'react';
import {
  CalendarCheck, Clock, AlertCircle, CheckCircle2, Ban, MapPin,
} from 'lucide-react';
import { SAMPLE_ROOMS, SAMPLE_BOOKINGS, defaultCurrentMinutes } from '@/data';
import { checkAvailability, fmt, validateInput } from '@/logic';
import { filterRooms } from '@/filterRooms';
import RoomFilters from '@/components/RoomFilters';
import RoomCard from '@/components/RoomCard';
import type { Decision, Room, RoomFilters as RoomFilterValues } from '@/types';

const MINUTES_PER_STEP = 15;
const DAY_START = 7 * 60;  // 07:00 — visible timeline start
const DAY_END = 22 * 60;   // 22:00 — visible timeline end
const DAY_SPAN = DAY_END - DAY_START;

const DURATION_PRESETS = [30, 60, 90, 120];

function App() {
  const [rooms] = useState<Room[]>(SAMPLE_ROOMS);
  const [bookings] = useState(SAMPLE_BOOKINGS);
  const [currentMinutes, setCurrentMinutes] = useState(defaultCurrentMinutes());

  const [roomId, setRoomId] = useState<string>('');
  const [start, setStart] = useState<number>(9 * 60);
  const [end, setEnd] = useState<number>(10 * 60);
  const [decision, setDecision] = useState<Decision | null>(null);
  const [filters, setFilters] = useState<RoomFilterValues>({ minCapacity: 0, requiredEquipment: [] });

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.id === roomId) ?? null,
    [rooms, roomId]
  );

  const filteredRooms = useMemo(() => filterRooms(rooms, filters), [rooms, filters]);

  const equipmentOptions = useMemo(
    () => [...new Set(rooms.flatMap((r) => r.equipment))].sort(),
    [rooms]
  );

  const roomBookings = useMemo(
    () => bookings.filter((b) => b.roomId === roomId).sort((a, z) => a.start - z.start),
    [bookings, roomId]
  );

  const liveErrors = validateInput(start, end, currentMinutes).errors;
  const duration = end - start;

  function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    setDecision(checkAvailability(selectedRoom, start, end, currentMinutes, bookings));
  }

  function handleSelectRoom(id: string) {
    const room = rooms.find((r) => r.id === id) ?? null;
    setRoomId(id);
    setDecision((prev) => (prev ? checkAvailability(room, start, end, currentMinutes, bookings) : null));
  }

  function handleFiltersChange(next: RoomFilterValues) {
    setFilters(next);
    if (!filterRooms(rooms, next).some((r) => r.id === roomId)) {
      setRoomId('');
      setDecision(null);
    }
  }

  function applyDuration(mins: number) {
    setEnd(start + mins);
    setDecision(null);
  }

  // Position helpers for the visual timeline (percentage of visible span)
  function toPct(min: number): number {
    return ((Math.max(DAY_START, Math.min(DAY_END, min)) - DAY_START) / DAY_SPAN) * 100;
  }

  // Timeline hour markers
  const hourMarks = useMemo(() => {
    const marks: { label: string; pct: number }[] = [];
    for (let h = DAY_START / 60; h <= DAY_END / 60; h++) {
      marks.push({ label: `${String(h).padStart(2, '0')}:00`, pct: toPct(h * 60) });
    }
    return marks;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentMarkPct = toPct(currentMinutes);
  const showCurrentMark = currentMinutes >= DAY_START && currentMinutes <= DAY_END;
  const requestLeft = toPct(start);
  const requestWidth = toPct(end) - toPct(start);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-700 to-sky-600">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-white/15 text-white backdrop-blur-sm">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-semibold text-white leading-tight">
              Smart Campus Room Availability
            </h1>
            <p className="text-xs sm:text-sm text-blue-100">
              Check whether a campus room is free for your desired time slot.
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Step 1: Room selection as cards */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900 mb-1 flex items-center gap-2">
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">1</span>
            Choose a Room
          </h2>
          <p className="text-xs text-slate-500 mb-4 ml-7">Tap a room card to select it.</p>

          <RoomFilters
            value={filters}
            equipmentOptions={equipmentOptions}
            onChange={handleFiltersChange}
          />

          {filteredRooms.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredRooms.map((r) => (
                <RoomCard
                  key={r.id}
                  room={r}
                  selected={r.id === roomId}
                  onSelect={handleSelectRoom}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
              <Ban className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-700">No rooms match your filters</p>
              <p className="text-xs text-slate-500 mt-1">Try a lower capacity or fewer required equipment items.</p>
            </div>
          )}
        </section>

        {/* Step 2: Time selection */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900 mb-1 flex items-center gap-2">
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">2</span>
            Pick a Time Slot
          </h2>
          <p className="text-xs text-slate-500 mb-4 ml-7">Bookings must start after the current time and last no more than 120 minutes.</p>

          {/* Current time */}
          <div className="ml-0 sm:ml-7 mb-5">
            <label htmlFor="current" className="block text-sm font-medium text-slate-700 mb-1.5">
              Current Time (campus clock)
            </label>
            <div className="relative inline-block">
              <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="current"
                type="time"
                value={fmt(currentMinutes)}
                onChange={(e) => {
                  const [h, m] = e.target.value.split(':').map(Number);
                  if (!Number.isNaN(h)) setCurrentMinutes(h * 60 + (m || 0));
                  setDecision(null);
                }}
                className="pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Start / End */}
          <div className="grid grid-cols-2 gap-4 sm:max-w-md sm:ml-7">
            <div>
              <label htmlFor="start" className="block text-sm font-medium text-slate-700 mb-1.5">
                Start Time
              </label>
              <input
                id="start"
                type="time"
                value={fmt(start)}
                step={MINUTES_PER_STEP * 60}
                onChange={(e) => {
                  const [h, m] = e.target.value.split(':').map(Number);
                  if (!Number.isNaN(h)) setStart(h * 60 + (m || 0));
                  setDecision(null);
                }}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="end" className="block text-sm font-medium text-slate-700 mb-1.5">
                End Time
              </label>
              <input
                id="end"
                type="time"
                value={fmt(end)}
                step={MINUTES_PER_STEP * 60}
                onChange={(e) => {
                  const [h, m] = e.target.value.split(':').map(Number);
                  if (!Number.isNaN(h)) setEnd(h * 60 + (m || 0));
                  setDecision(null);
                }}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Duration presets */}
          <div className="flex flex-wrap items-center gap-2 mt-4 sm:ml-7">
            <span className="text-xs text-slate-500 mr-1">Quick durations:</span>
            {DURATION_PRESETS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => applyDuration(d)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  duration === d
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-600 border-slate-300 hover:border-blue-400 hover:text-blue-600'
                }`}
              >
                {d} min
              </button>
            ))}
          </div>

          {/* Duration indicator */}
          <div className={`flex items-center gap-2 text-sm rounded-lg px-3 py-2.5 mt-4 sm:ml-7 ${
            duration > 120
              ? 'bg-red-50 text-red-700'
              : duration <= 0
                ? 'bg-amber-50 text-amber-700'
                : 'bg-slate-50 text-slate-600'
          }`}>
            <Clock className="w-4 h-4 shrink-0" />
            <span>Duration: <span className="font-semibold">{duration} min</span></span>
            {duration > 120 && (
              <span className="font-medium flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> exceeds 120 min limit
              </span>
            )}
            {duration <= 0 && (
              <span className="font-medium flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> end must be after start
              </span>
            )}
          </div>

          {/* Inline validation feedback */}
          {liveErrors.length > 0 && (
            <ul className="space-y-1.5 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3 mt-4 sm:ml-7">
              {liveErrors.map((err, i) => (
                <li key={i} className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{err}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Timeline */}
          {selectedRoom && (
            <div className="mt-6 sm:ml-7">
              <h3 className="text-xs font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-500" />
                {selectedRoom.name} — Today's Schedule
              </h3>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-4 mb-2.5 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-slate-200" /> Free
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-amber-400" /> Booked
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-blue-500" /> Your request
                </span>
                {showCurrentMark && (
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-red-500" /> Now
                  </span>
                )}
              </div>

              {/* Timeline bar */}
              <div className="relative">
                <div className="relative h-12 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden">
                  {/* Hour grid lines */}
                  {hourMarks.map((m, i) => (
                    <div
                      key={i}
                      className="absolute top-0 bottom-0 border-l border-slate-200"
                      style={{ left: `${m.pct}%` }}
                    />
                  ))}

                  {/* Existing bookings */}
                  {roomBookings.map((b) => (
                    <div
                      key={b.id}
                      className="absolute top-0 bottom-0 bg-amber-400/80 border-l border-r border-amber-500 flex items-center justify-center overflow-hidden"
                      style={{ left: `${toPct(b.start)}%`, width: `${toPct(b.end) - toPct(b.start)}%` }}
                      title={`${fmt(b.start)}–${fmt(b.end)} · ${b.bookedBy}`}
                    >
                      {toPct(b.end) - toPct(b.start) > 8 && (
                        <span className="text-[10px] text-amber-900 font-medium truncate px-1">
                          {fmt(b.start)}–{fmt(b.end)}
                        </span>
                      )}
                    </div>
                  ))}

                  {/* Requested slot */}
                  {duration > 0 && (
                    <div
                      className="absolute top-0 bottom-0 bg-blue-500/80 border-2 border-blue-600 flex items-center justify-center overflow-hidden"
                      style={{ left: `${requestLeft}%`, width: `${Math.max(requestWidth, 2)}%` }}
                    >
                      {requestWidth > 8 && (
                        <span className="text-[10px] text-white font-medium truncate px-1">
                          {fmt(start)}–{fmt(end)}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Current time marker */}
                  {showCurrentMark && (
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
                      style={{ left: `${currentMarkPct}%` }}
                    >
                      <div className="absolute -top-1 -left-1 w-2 h-2 rounded-full bg-red-500" />
                    </div>
                  )}
                </div>

                {/* Hour labels */}
                <div className="relative h-4 mt-1">
                  {hourMarks.map((m, i) => (
                    <span
                      key={i}
                      className="absolute text-[10px] text-slate-400 -translate-x-1/2"
                      style={{ left: `${m.pct}%` }}
                    >
                      {m.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Check button */}
          <div className="mt-6 sm:ml-7">
            <button
              type="button"
              onClick={handleCheck}
              disabled={!selectedRoom}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 active:bg-blue-800 transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CalendarCheck className="w-4 h-4" />
              Check Availability
            </button>
            {!selectedRoom && (
              <p className="text-xs text-slate-400 mt-2">Select a room first to check availability.</p>
            )}
          </div>

          {/* Decision */}
          {decision && (
            <div
              className={`mt-5 rounded-xl border-2 px-5 py-4 transition-all ${
                decision.status === 'available'
                  ? 'bg-green-50 border-green-300'
                  : 'bg-red-50 border-red-300'
              }`}
            >
              <div className="flex items-center gap-2.5 mb-1.5">
                {decision.status === 'available' ? (
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                ) : (
                  <AlertCircle className="w-6 h-6 text-red-600" />
                )}
                <span
                  className={`text-base font-bold ${
                    decision.status === 'available' ? 'text-green-800' : 'text-red-800'
                  }`}
                >
                  {decision.status === 'available' ? 'Available' : 'Unavailable'}
                </span>
              </div>
              {decision.status === 'unavailable' ? (
                <ul className="text-sm text-red-700 space-y-1 ml-9">
                  {decision.reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-green-700 ml-9">
                  {selectedRoom?.name} is free for {fmt(start)}–{fmt(end)} ({duration} min). Existing bookings are unchanged.
                </p>
              )}
            </div>
          )}
        </section>

        {/* Existing bookings list */}
        {selectedRoom && (
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 sm:p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-blue-600" />
              {selectedRoom.name} — Existing Bookings ({roomBookings.length})
            </h3>
            {roomBookings.length === 0 ? (
              <p className="text-sm text-slate-500">No bookings for this room today.</p>
            ) : (
              <ul className="space-y-2">
                {roomBookings.map((b) => (
                  <li
                    key={b.id}
                    className="flex items-center justify-between text-sm bg-slate-50 rounded-lg px-3 py-2.5"
                  >
                    <span className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-medium text-slate-700">{fmt(b.start)}–{fmt(b.end)}</span>
                      <span className="text-xs text-slate-400">({b.end - b.start} min)</span>
                    </span>
                    <span className="text-slate-500">{b.bookedBy}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Empty state when no room selected */}
        {!selectedRoom && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center">
            <Ban className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">
              Select a room above to see its details, schedule, and existing bookings.
            </p>
          </div>
        )}
      </main>

      <footer className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 text-center text-xs text-slate-400">
        Fictional sample data for demonstration purposes.
      </footer>
    </div>
  );
}

export default App;
