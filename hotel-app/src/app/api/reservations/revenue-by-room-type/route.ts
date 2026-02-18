import { NextResponse } from "next/server";
import { getRevenueByRoomTypeMonthly } from "@/services/reservation-service";

export async function GET() {
  const data = getRevenueByRoomTypeMonthly();
  return NextResponse.json(data);
}
