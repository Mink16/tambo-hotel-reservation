import { NextRequest, NextResponse } from "next/server";
import { getReservationById } from "@/services/reservation-service";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const reservation = getReservationById(Number(id));
  if (!reservation) {
    return NextResponse.json({ error: "Reservation not found" }, { status: 404 });
  }
  return NextResponse.json(reservation);
}
