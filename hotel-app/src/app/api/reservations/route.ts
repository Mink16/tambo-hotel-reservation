import { NextRequest, NextResponse } from "next/server";
import { searchReservations, createReservation } from "@/services/reservation-service";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const params = {
    name: searchParams.get("name") ?? undefined,
    status: searchParams.get("status") ?? undefined,
    date: searchParams.get("date") ?? undefined,
    roomType: searchParams.get("roomType") ?? undefined,
  };

  const reservations = searchReservations(params);
  return NextResponse.json(reservations);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const reservation = createReservation(body);
  return NextResponse.json(reservation, { status: 201 });
}
