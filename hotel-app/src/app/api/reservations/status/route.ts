import { NextRequest, NextResponse } from "next/server";
import { updateReservationStatus } from "@/services/reservation-service";

export async function PATCH(request: NextRequest) {
  const { id, status } = await request.json();
  const validStatuses = ["confirmed", "checked_in", "checked_out", "cancelled"];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  const reservation = updateReservationStatus(id, status);
  if (!reservation) {
    return NextResponse.json({ error: "Reservation not found" }, { status: 404 });
  }
  return NextResponse.json(reservation);
}
