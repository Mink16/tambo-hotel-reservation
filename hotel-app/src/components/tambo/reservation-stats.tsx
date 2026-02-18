"use client";

import { z } from "zod/v4";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Users, BedDouble, TrendingUp, CalendarCheck } from "lucide-react";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

const roomTypeLabels: Record<string, string> = {
  single: "シングル",
  double: "ダブル",
  twin: "ツイン",
  suite: "スイート",
  deluxe: "デラックス",
};

export const reservationStatsSchema = z.object({
  totalReservations: z.number().describe("総予約数"),
  confirmedCount: z.number().describe("確定予約数"),
  checkedInCount: z.number().describe("チェックイン中"),
  checkedOutCount: z.number().describe("チェックアウト済"),
  cancelledCount: z.number().describe("キャンセル数"),
  totalRevenue: z.number().describe("総売上"),
  occupancyRate: z.number().describe("稼働率(%)"),
  occupiedRooms: z.number().describe("使用中の部屋数"),
  totalRooms: z.number().describe("総部屋数"),
  revenueByRoomType: z
    .array(
      z.object({
        room_type: z.string(),
        revenue: z.number(),
        count: z.number(),
      })
    )
    .describe("部屋タイプ別売上"),
  monthlyRevenue: z
    .array(
      z.object({
        month: z.string(),
        revenue: z.number(),
        count: z.number(),
      })
    )
    .describe("月別売上"),
});

type ReservationStatsProps = z.infer<typeof reservationStatsSchema>;

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="bg-white rounded-lg border p-4">
      <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
        <Icon className="w-4 h-4" />
        {label}
      </div>
      <div className="text-2xl font-bold">{value}</div>
      {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
    </div>
  );
}

export function ReservationStats(props: Partial<ReservationStatsProps>) {
  const pieData = (props.revenueByRoomType ?? []).map((item) => ({
    name: roomTypeLabels[item.room_type] ?? item.room_type,
    value: item.revenue,
  }));

  const barData = (props.monthlyRevenue ?? []).map((item) => ({
    month: item.month,
    revenue: item.revenue / 10000,
    count: item.count,
  }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          icon={CalendarCheck}
          label="総予約数"
          value={`${props.totalReservations ?? 0}件`}
          sub={`確定: ${props.confirmedCount ?? 0} / チェックイン: ${props.checkedInCount ?? 0}`}
        />
        <StatCard
          icon={TrendingUp}
          label="総売上"
          value={`¥${(props.totalRevenue ?? 0).toLocaleString()}`}
        />
        <StatCard
          icon={BedDouble}
          label="稼働率"
          value={`${props.occupancyRate ?? 0}%`}
          sub={`${props.occupiedRooms ?? 0}/${props.totalRooms ?? 0}室`}
        />
        <StatCard
          icon={Users}
          label="キャンセル"
          value={`${props.cancelledCount ?? 0}件`}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {barData.length > 0 && (
          <div className="bg-white rounded-lg border p-4">
            <h4 className="font-medium text-gray-700 mb-3">月別売上 (万円)</h4>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {pieData.length > 0 && (
          <div className="bg-white rounded-lg border p-4">
            <h4 className="font-medium text-gray-700 mb-3">部屋タイプ別売上</h4>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={70}
                  dataKey="value"
                  label={({ name }) => name}
                >
                  {pieData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `¥${Number(value).toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
