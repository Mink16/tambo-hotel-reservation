"use client";

import { z } from "zod/v4";
import { format, parseISO, differenceInDays } from "date-fns";
import { ja } from "date-fns/locale";
import { User, Mail, Phone, BedDouble, Calendar, CreditCard, MessageSquare } from "lucide-react";

const statusLabels: Record<string, { label: string; color: string }> = {
  confirmed: { label: "予約確定", color: "bg-blue-100 text-blue-800 border-blue-200" },
  checked_in: { label: "チェックイン済", color: "bg-green-100 text-green-800 border-green-200" },
  checked_out: { label: "チェックアウト済", color: "bg-gray-100 text-gray-800 border-gray-200" },
  cancelled: { label: "キャンセル", color: "bg-red-100 text-red-800 border-red-200" },
};

const roomTypeLabels: Record<string, string> = {
  single: "シングル",
  double: "ダブル",
  twin: "ツイン",
  suite: "スイート",
  deluxe: "デラックス",
};

export const reservationCardSchema = z.object({
  id: z.number().describe("予約ID"),
  guest_name: z.string().describe("宿泊者名"),
  guest_email: z.string().describe("メールアドレス"),
  phone: z.string().describe("電話番号"),
  room_type: z.string().describe("部屋タイプ"),
  room_number: z.string().describe("部屋番号"),
  check_in_date: z.string().describe("チェックイン日 (YYYY-MM-DD)"),
  check_out_date: z.string().describe("チェックアウト日 (YYYY-MM-DD)"),
  num_guests: z.number().describe("宿泊人数"),
  status: z.string().describe("ステータス"),
  total_price: z.number().describe("合計金額"),
  special_requests: z.string().nullable().optional().describe("特別リクエスト"),
});

type ReservationCardProps = z.infer<typeof reservationCardSchema>;

function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "yyyy年M月d日(E)", { locale: ja });
  } catch {
    return dateStr;
  }
}

export function ReservationCard(props: ReservationCardProps) {
  const status = statusLabels[props.status] ?? { label: props.status, color: "bg-gray-100 text-gray-800 border-gray-200" };
  let nights = 0;
  try {
    nights = differenceInDays(parseISO(props.check_out_date), parseISO(props.check_in_date));
  } catch {
    // ignore
  }

  return (
    <div className="bg-white rounded-lg border overflow-hidden max-w-md">
      <div className="px-4 py-3 border-b bg-gray-50 flex items-center justify-between">
        <h3 className="font-semibold text-gray-800">予約 #{props.id}</h3>
        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${status.color}`}>
          {status.label}
        </span>
      </div>
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-gray-400" />
          <span className="font-medium">{props.guest_name}</span>
          <span className="text-sm text-gray-500">({props.num_guests}名)</span>
        </div>
        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-600">{props.guest_email}</span>
        </div>
        <div className="flex items-center gap-2">
          <Phone className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-600">{props.phone}</span>
        </div>
        <hr />
        <div className="flex items-center gap-2">
          <BedDouble className="w-4 h-4 text-gray-400" />
          <span className="text-sm">
            {roomTypeLabels[props.room_type] ?? props.room_type} - {props.room_number}号室
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span className="text-sm">
            {formatDate(props.check_in_date)} 〜 {formatDate(props.check_out_date)}
            {nights > 0 && <span className="text-gray-500 ml-1">({nights}泊)</span>}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-gray-400" />
          <span className="text-sm font-medium">&yen;{(props.total_price ?? 0).toLocaleString()}</span>
        </div>
        {props.special_requests && (
          <div className="flex items-start gap-2 bg-yellow-50 rounded p-2">
            <MessageSquare className="w-4 h-4 text-yellow-600 mt-0.5" />
            <span className="text-sm text-yellow-800">{props.special_requests}</span>
          </div>
        )}
      </div>
    </div>
  );
}
