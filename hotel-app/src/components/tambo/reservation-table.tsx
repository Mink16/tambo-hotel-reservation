"use client";

import { z } from "zod/v4";
import { format, parseISO } from "date-fns";
import { ja } from "date-fns/locale";

const statusLabels: Record<string, { label: string; color: string }> = {
  confirmed: { label: "予約確定", color: "bg-blue-100 text-blue-800" },
  checked_in: { label: "チェックイン済", color: "bg-green-100 text-green-800" },
  checked_out: { label: "チェックアウト済", color: "bg-gray-100 text-gray-800" },
  cancelled: { label: "キャンセル", color: "bg-red-100 text-red-800" },
};

const roomTypeLabels: Record<string, string> = {
  single: "シングル",
  double: "ダブル",
  twin: "ツイン",
  suite: "スイート",
  deluxe: "デラックス",
};

const reservationSchema = z.object({
  id: z.number().describe("予約ID"),
  guest_name: z.string().describe("宿泊者名"),
  room_type: z.string().describe("部屋タイプ"),
  room_number: z.string().describe("部屋番号"),
  check_in_date: z.string().describe("チェックイン日 (YYYY-MM-DD)"),
  check_out_date: z.string().describe("チェックアウト日 (YYYY-MM-DD)"),
  status: z.string().describe("ステータス"),
  total_price: z.number().describe("合計金額"),
});

export const reservationTableSchema = z.object({
  reservations: z.array(reservationSchema).describe("予約一覧データ"),
  title: z.string().optional().describe("テーブルタイトル"),
});

type ReservationTableProps = z.infer<typeof reservationTableSchema>;

function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "M/d(E)", { locale: ja });
  } catch {
    return dateStr;
  }
}

export function ReservationTable({ reservations, title }: ReservationTableProps) {
  if (!reservations || reservations.length === 0) {
    return (
      <div className="bg-white rounded-lg border p-6 text-center text-gray-500">
        予約が見つかりませんでした
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border overflow-hidden">
      {title && (
        <div className="px-4 py-3 border-b bg-gray-50">
          <h3 className="font-semibold text-gray-800">{title}</h3>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-4 py-3 text-left text-gray-600">ID</th>
              <th className="px-4 py-3 text-left text-gray-600">宿泊者名</th>
              <th className="px-4 py-3 text-left text-gray-600">部屋</th>
              <th className="px-4 py-3 text-left text-gray-600">チェックイン</th>
              <th className="px-4 py-3 text-left text-gray-600">チェックアウト</th>
              <th className="px-4 py-3 text-left text-gray-600">ステータス</th>
              <th className="px-4 py-3 text-right text-gray-600">金額</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {reservations.map((r) => {
              const status = statusLabels[r.status] ?? { label: r.status, color: "bg-gray-100 text-gray-800" };
              return (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-500">#{r.id}</td>
                  <td className="px-4 py-3 font-medium">{r.guest_name}</td>
                  <td className="px-4 py-3">
                    <span className="text-gray-500">{roomTypeLabels[r.room_type] ?? r.room_type}</span>
                    <span className="ml-1 text-gray-400">{r.room_number}</span>
                  </td>
                  <td className="px-4 py-3">{formatDate(r.check_in_date)}</td>
                  <td className="px-4 py-3">{formatDate(r.check_out_date)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
                      {status.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">&yen;{(r.total_price ?? 0).toLocaleString()}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-2 border-t bg-gray-50 text-sm text-gray-500">
        {reservations.length}件の予約
      </div>
    </div>
  );
}
