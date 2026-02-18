import { z } from "zod/v4";
import type { TamboComponent, TamboTool } from "@tambo-ai/react";
import { ReservationTable, reservationTableSchema } from "@/components/tambo/reservation-table";
import { ReservationCard, reservationCardSchema } from "@/components/tambo/reservation-card";
import { RoomStatusBoard, roomStatusBoardSchema } from "@/components/tambo/room-status-board";
import { ReservationStats, reservationStatsSchema } from "@/components/tambo/reservation-stats";
import { RevenueByRoomType, revenueByRoomTypeSchema } from "@/components/tambo/revenue-by-room-type";

// --- Components ---

export const tamboComponents: TamboComponent[] = [
  {
    name: "ReservationTable",
    description: "予約一覧をテーブル形式で表示するコンポーネント。予約の検索結果や一覧表示に使用。",
    component: ReservationTable,
    propsSchema: reservationTableSchema,
  },
  {
    name: "ReservationCard",
    description: "予約の詳細情報をカード形式で表示するコンポーネント。個別の予約詳細の表示に使用。",
    component: ReservationCard,
    propsSchema: reservationCardSchema,
  },
  {
    name: "RoomStatusBoard",
    description: "空室状況をボード形式で表示するコンポーネント。空室検索結果の表示に使用。",
    component: RoomStatusBoard,
    propsSchema: roomStatusBoardSchema,
  },
  {
    name: "ReservationStats",
    description: "予約の統計情報をダッシュボード形式で表示するコンポーネント。売上、稼働率、予約数などの集計表示に使用。",
    component: ReservationStats,
    propsSchema: reservationStatsSchema,
  },
  {
    name: "RevenueByRoomType",
    description: "部屋タイプ別の月別売上を積み上げ棒グラフと集計テーブルで表示するコンポーネント。部屋タイプごとの売上推移の分析に使用。",
    component: RevenueByRoomType,
    propsSchema: revenueByRoomTypeSchema,
  },
];

// --- Tools ---

const BASE_URL = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

export const tamboTools: TamboTool[] = [
  {
    name: "searchReservations",
    description:
      "予約を検索する。宿泊者名、ステータス(confirmed/checked_in/checked_out/cancelled)、日付、部屋タイプで絞り込み可能。結果はReservationTableで表示する。",
    inputSchema: z.object({
      name: z.string().optional().describe("宿泊者名（部分一致）"),
      status: z.string().optional().describe("ステータス (confirmed/checked_in/checked_out/cancelled)"),
      date: z.string().optional().describe("対象日 (YYYY-MM-DD)。その日に滞在中の予約を検索"),
      roomType: z.string().optional().describe("部屋タイプ (single/double/twin/suite/deluxe)"),
    }),
    outputSchema: z.object({
      reservations: z.array(z.any()),
    }),
    tool: async (params) => {
      const query = new URLSearchParams();
      if (params.name) query.set("name", params.name);
      if (params.status) query.set("status", params.status);
      if (params.date) query.set("date", params.date);
      if (params.roomType) query.set("roomType", params.roomType);
      const res = await fetch(`${BASE_URL}/api/reservations?${query}`);
      const reservations = await res.json();
      return { reservations };
    },
  },
  {
    name: "getReservation",
    description: "予約IDを指定して予約の詳細情報を取得する。結果はReservationCardで表示する。",
    inputSchema: z.object({
      id: z.number().describe("予約ID"),
    }),
    outputSchema: z.object({
      reservation: z.any(),
    }),
    tool: async (params) => {
      const res = await fetch(`${BASE_URL}/api/reservations/${params.id}`);
      const reservation = await res.json();
      return { reservation };
    },
  },
  {
    name: "getRoomAvailability",
    description: "指定期間の空室を検索する。結果はRoomStatusBoardで表示する。",
    inputSchema: z.object({
      checkIn: z.string().describe("チェックイン日 (YYYY-MM-DD)"),
      checkOut: z.string().describe("チェックアウト日 (YYYY-MM-DD)"),
      roomType: z.string().optional().describe("部屋タイプ (single/double/twin/suite/deluxe)"),
    }),
    outputSchema: z.object({
      rooms: z.array(z.any()),
      checkIn: z.string(),
      checkOut: z.string(),
    }),
    tool: async (params) => {
      const query = new URLSearchParams({
        checkIn: params.checkIn,
        checkOut: params.checkOut,
      });
      if (params.roomType) query.set("roomType", params.roomType);
      const res = await fetch(`${BASE_URL}/api/rooms/availability?${query}`);
      const rooms = await res.json();
      return { rooms, checkIn: params.checkIn, checkOut: params.checkOut };
    },
  },
  {
    name: "getReservationStats",
    description: "予約の統計情報（総予約数、売上、稼働率など）を取得する。結果はReservationStatsで表示する。",
    inputSchema: z.object({}),
    outputSchema: z.object({
      stats: z.any(),
    }),
    tool: async () => {
      const res = await fetch(`${BASE_URL}/api/reservations/stats`);
      const stats = await res.json();
      return { stats };
    },
  },
  {
    name: "createReservation",
    description: "新規予約を作成する。作成後はReservationCardで表示する。",
    inputSchema: z.object({
      guest_name: z.string().describe("宿泊者名"),
      guest_email: z.string().describe("メールアドレス"),
      phone: z.string().describe("電話番号"),
      room_type: z.string().describe("部屋タイプ (single/double/twin/suite/deluxe)"),
      room_number: z.string().describe("部屋番号"),
      check_in_date: z.string().describe("チェックイン日 (YYYY-MM-DD)"),
      check_out_date: z.string().describe("チェックアウト日 (YYYY-MM-DD)"),
      num_guests: z.number().describe("宿泊人数"),
      total_price: z.number().describe("合計金額"),
      special_requests: z.string().optional().describe("特別リクエスト"),
    }),
    outputSchema: z.object({
      reservation: z.any(),
    }),
    tool: async (params) => {
      const res = await fetch(`${BASE_URL}/api/reservations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      const reservation = await res.json();
      return { reservation };
    },
  },
  {
    name: "getRevenueByRoomType",
    description:
      "部屋タイプ別の月別売上データを取得する。結果はRevenueByRoomTypeで表示する。",
    inputSchema: z.object({}),
    outputSchema: z.object({
      data: z.array(z.any()),
    }),
    tool: async () => {
      const res = await fetch(`${BASE_URL}/api/reservations/revenue-by-room-type`);
      const data = await res.json();
      return { data };
    },
  },
  {
    name: "updateReservationStatus",
    description:
      "予約のステータスを変更する。例: チェックイン、チェックアウト、キャンセル。変更後はReservationCardで表示する。",
    inputSchema: z.object({
      id: z.number().describe("予約ID"),
      status: z.string().describe("新しいステータス (confirmed/checked_in/checked_out/cancelled)"),
    }),
    outputSchema: z.object({
      reservation: z.any(),
    }),
    tool: async (params) => {
      const res = await fetch(`${BASE_URL}/api/reservations/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      const reservation = await res.json();
      return { reservation };
    },
  },
];
