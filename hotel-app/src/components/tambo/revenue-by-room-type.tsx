"use client";

import { z } from "zod/v4";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const ROOM_TYPES = ["single", "double", "twin", "suite", "deluxe"] as const;

const ROOM_TYPE_LABELS: Record<string, string> = {
  single: "シングル",
  double: "ダブル",
  twin: "ツイン",
  suite: "スイート",
  deluxe: "デラックス",
};

const ROOM_TYPE_COLORS: Record<string, string> = {
  single: "#3b82f6",
  double: "#10b981",
  twin: "#f59e0b",
  suite: "#ef4444",
  deluxe: "#8b5cf6",
};

const revenueByRoomTypeItemSchema = z.object({
  month: z.string().describe("月 (YYYY-MM)"),
  room_type: z.string().describe("部屋タイプ (single/double/twin/suite/deluxe)"),
  revenue: z.number().describe("売上金額"),
  count: z.number().describe("予約件数"),
});

export const revenueByRoomTypeSchema = z.object({
  title: z.string().optional().describe("タイトル"),
  data: z.array(revenueByRoomTypeItemSchema).describe("部屋タイプ別月別売上データ"),
});

type RevenueByRoomTypeProps = z.infer<typeof revenueByRoomTypeSchema>;

type PivotedRow = {
  month: string;
  [key: string]: number | string;
};

function pivotData(data: RevenueByRoomTypeProps["data"]): PivotedRow[] {
  const monthMap = new Map<string, PivotedRow>();

  for (const item of data) {
    if (!monthMap.has(item.month)) {
      monthMap.set(item.month, { month: item.month });
    }
    const row = monthMap.get(item.month)!;
    row[item.room_type] = item.revenue / 10000;
  }

  return Array.from(monthMap.values()).sort((a, b) =>
    a.month.localeCompare(b.month)
  );
}

function buildSummary(data: RevenueByRoomTypeProps["data"]) {
  const byType = new Map<string, { revenue: number; count: number }>();
  let totalRevenue = 0;

  for (const item of data) {
    const existing = byType.get(item.room_type) ?? { revenue: 0, count: 0 };
    existing.revenue += item.revenue;
    existing.count += item.count;
    byType.set(item.room_type, existing);
    totalRevenue += item.revenue;
  }

  return { byType, totalRevenue };
}

export function RevenueByRoomType(props: Partial<RevenueByRoomTypeProps>) {
  const data = props.data ?? [];
  const title = props.title ?? "部屋タイプ別 月別売上";

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-lg border p-6 text-center text-gray-500">
        データがありません
      </div>
    );
  }

  const pivoted = pivotData(data);
  const { byType, totalRevenue } = buildSummary(data);

  const activeRoomTypes = ROOM_TYPES.filter((rt) => byType.has(rt));

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg border p-4">
        <h4 className="font-medium text-gray-700 mb-3">{title} (万円)</h4>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={pivoted}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip
              formatter={(value, name) => [
                `${Number(value).toLocaleString()}万円`,
                ROOM_TYPE_LABELS[String(name)] ?? name,
              ]}
            />
            <Legend
              formatter={(value: string) => ROOM_TYPE_LABELS[value] ?? value}
            />
            {activeRoomTypes.map((rt) => (
              <Bar
                key={rt}
                dataKey={rt}
                stackId="revenue"
                fill={ROOM_TYPE_COLORS[rt]}
                radius={
                  rt === activeRoomTypes[activeRoomTypes.length - 1]
                    ? [4, 4, 0, 0]
                    : undefined
                }
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-lg border p-4">
        <h4 className="font-medium text-gray-700 mb-3">部屋タイプ別 集計</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="py-2 pr-4">部屋タイプ</th>
                <th className="py-2 pr-4 text-right">売上</th>
                <th className="py-2 pr-4 text-right">件数</th>
                <th className="py-2 text-right">構成比</th>
              </tr>
            </thead>
            <tbody>
              {activeRoomTypes.map((rt) => {
                const info = byType.get(rt)!;
                const ratio =
                  totalRevenue > 0
                    ? ((info.revenue / totalRevenue) * 100).toFixed(1)
                    : "0.0";
                return (
                  <tr key={rt} className="border-b last:border-b-0">
                    <td className="py-2 pr-4 flex items-center gap-2">
                      <span
                        className="inline-block w-3 h-3 rounded-sm"
                        style={{ backgroundColor: ROOM_TYPE_COLORS[rt] }}
                      />
                      {ROOM_TYPE_LABELS[rt]}
                    </td>
                    <td className="py-2 pr-4 text-right">
                      ¥{info.revenue.toLocaleString()}
                    </td>
                    <td className="py-2 pr-4 text-right">{info.count}件</td>
                    <td className="py-2 text-right">{ratio}%</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="font-bold">
                <td className="py-2 pr-4">合計</td>
                <td className="py-2 pr-4 text-right">
                  ¥{totalRevenue.toLocaleString()}
                </td>
                <td className="py-2 pr-4 text-right">
                  {Array.from(byType.values()).reduce(
                    (sum, v) => sum + v.count,
                    0
                  )}
                  件
                </td>
                <td className="py-2 text-right">100%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
