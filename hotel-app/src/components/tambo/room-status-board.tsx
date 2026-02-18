"use client";

import { z } from "zod/v4";

const roomTypeLabels: Record<string, string> = {
  single: "シングル",
  double: "ダブル",
  twin: "ツイン",
  suite: "スイート",
  deluxe: "デラックス",
};

const roomSchema = z.object({
  id: z.number(),
  room_number: z.string(),
  room_type: z.string(),
  floor: z.number(),
  price_per_night: z.number(),
  is_available: z.number(),
  max_guests: z.number(),
});

export const roomStatusBoardSchema = z.object({
  rooms: z.array(roomSchema).describe("部屋一覧データ"),
  checkIn: z.string().optional().describe("チェックイン日"),
  checkOut: z.string().optional().describe("チェックアウト日"),
});

type RoomStatusBoardProps = z.infer<typeof roomStatusBoardSchema>;

export function RoomStatusBoard({ rooms, checkIn, checkOut }: RoomStatusBoardProps) {
  if (!rooms || rooms.length === 0) {
    return (
      <div className="bg-white rounded-lg border p-6 text-center text-gray-500">
        該当する空室が見つかりませんでした
      </div>
    );
  }

  // Group rooms by floor
  const byFloor = rooms.reduce<Record<number, typeof rooms>>((acc, room) => {
    const floor = room.floor;
    if (!acc[floor]) acc[floor] = [];
    acc[floor].push(room);
    return acc;
  }, {});

  const floors = Object.keys(byFloor)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <div className="bg-white rounded-lg border overflow-hidden">
      <div className="px-4 py-3 border-b bg-gray-50">
        <h3 className="font-semibold text-gray-800">
          空室状況
          {checkIn && checkOut && (
            <span className="ml-2 text-sm font-normal text-gray-500">
              {checkIn} 〜 {checkOut}
            </span>
          )}
        </h3>
        <p className="text-sm text-gray-500 mt-1">{rooms.length}室が利用可能</p>
      </div>
      <div className="p-4 space-y-4">
        {floors.map((floor) => (
          <div key={floor}>
            <h4 className="text-sm font-medium text-gray-600 mb-2">{floor}階</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {byFloor[floor].map((room) => (
                <div
                  key={room.id}
                  className="border rounded-lg p-3 bg-green-50 border-green-200"
                >
                  <div className="font-medium text-green-800">{room.room_number}</div>
                  <div className="text-xs text-green-600">
                    {roomTypeLabels[room.room_type] ?? room.room_type}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    &yen;{(room.price_per_night ?? 0).toLocaleString()}/泊
                  </div>
                  <div className="text-xs text-gray-400">最大{room.max_guests}名</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
