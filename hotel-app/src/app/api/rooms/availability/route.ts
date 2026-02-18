import { NextRequest, NextResponse } from "next/server";
import { getRoomAvailability } from "@/services/reservation-service";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const checkIn = searchParams.get("checkIn");
  const checkOut = searchParams.get("checkOut");

  if (!checkIn || !checkOut) {
    return NextResponse.json(
      { error: "checkIn and checkOut are required" },
      { status: 400 }
    );
  }

  const roomType = searchParams.get("roomType") ?? undefined;
  const rooms = getRoomAvailability(checkIn, checkOut, roomType);
  return NextResponse.json(rooms);
}
