import { NextResponse } from "next/server";
import { getReservationStats } from "@/services/reservation-service";

export async function GET() {
  const stats = getReservationStats();
  return NextResponse.json(stats);
}
