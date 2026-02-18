import { getDb } from "@/lib/db";

export interface Room {
  id: number;
  room_number: string;
  room_type: string;
  floor: number;
  price_per_night: number;
  is_available: number;
  max_guests: number;
}

export interface Reservation {
  id: number;
  guest_name: string;
  guest_email: string;
  phone: string;
  room_type: string;
  room_number: string;
  check_in_date: string;
  check_out_date: string;
  num_guests: number;
  status: string;
  total_price: number;
  special_requests: string | null;
  created_at: string;
}

export interface SearchParams {
  name?: string;
  status?: string;
  date?: string;
  roomType?: string;
}

export function searchReservations(params: SearchParams): Reservation[] {
  const db = getDb();
  const conditions: string[] = [];
  const values: unknown[] = [];

  if (params.name) {
    conditions.push("guest_name LIKE ?");
    values.push(`%${params.name}%`);
  }
  if (params.status) {
    conditions.push("status = ?");
    values.push(params.status);
  }
  if (params.date) {
    conditions.push("check_in_date <= ? AND check_out_date >= ?");
    values.push(params.date, params.date);
  }
  if (params.roomType) {
    conditions.push("room_type = ?");
    values.push(params.roomType);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  return db.prepare(`SELECT * FROM reservations ${where} ORDER BY check_in_date`).all(...values) as Reservation[];
}

export function getReservationById(id: number): Reservation | undefined {
  const db = getDb();
  return db.prepare("SELECT * FROM reservations WHERE id = ?").get(id) as Reservation | undefined;
}

export function createReservation(data: {
  guest_name: string;
  guest_email: string;
  phone: string;
  room_type: string;
  room_number: string;
  check_in_date: string;
  check_out_date: string;
  num_guests: number;
  total_price: number;
  special_requests?: string;
}): Reservation {
  const db = getDb();
  const result = db.prepare(
    `INSERT INTO reservations (guest_name, guest_email, phone, room_type, room_number, check_in_date, check_out_date, num_guests, status, total_price, special_requests) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?, ?)`
  ).run(
    data.guest_name, data.guest_email, data.phone, data.room_type,
    data.room_number, data.check_in_date, data.check_out_date,
    data.num_guests, data.total_price, data.special_requests ?? null
  );
  return getReservationById(Number(result.lastInsertRowid))!;
}

export function updateReservationStatus(id: number, status: string): Reservation | undefined {
  const db = getDb();
  db.prepare("UPDATE reservations SET status = ? WHERE id = ?").run(status, id);
  return getReservationById(id);
}

export function getReservationStats() {
  const db = getDb();

  const totalReservations = (db.prepare("SELECT COUNT(*) as count FROM reservations").get() as { count: number }).count;
  const confirmedCount = (db.prepare("SELECT COUNT(*) as count FROM reservations WHERE status = 'confirmed'").get() as { count: number }).count;
  const checkedInCount = (db.prepare("SELECT COUNT(*) as count FROM reservations WHERE status = 'checked_in'").get() as { count: number }).count;
  const checkedOutCount = (db.prepare("SELECT COUNT(*) as count FROM reservations WHERE status = 'checked_out'").get() as { count: number }).count;
  const cancelledCount = (db.prepare("SELECT COUNT(*) as count FROM reservations WHERE status = 'cancelled'").get() as { count: number }).count;

  const totalRevenue = (db.prepare("SELECT COALESCE(SUM(total_price), 0) as total FROM reservations WHERE status != 'cancelled'").get() as { total: number }).total;

  const totalRooms = (db.prepare("SELECT COUNT(*) as count FROM rooms").get() as { count: number }).count;
  const occupiedRooms = (db.prepare(
    "SELECT COUNT(DISTINCT room_number) as count FROM reservations WHERE status = 'checked_in'"
  ).get() as { count: number }).count;
  const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

  const revenueByRoomType = db.prepare(
    "SELECT room_type, SUM(total_price) as revenue, COUNT(*) as count FROM reservations WHERE status != 'cancelled' GROUP BY room_type"
  ).all() as { room_type: string; revenue: number; count: number }[];

  const monthlyRevenue = db.prepare(
    "SELECT substr(check_in_date, 1, 7) as month, SUM(total_price) as revenue, COUNT(*) as count FROM reservations WHERE status != 'cancelled' GROUP BY substr(check_in_date, 1, 7) ORDER BY month"
  ).all() as { month: string; revenue: number; count: number }[];

  return {
    totalReservations,
    confirmedCount,
    checkedInCount,
    checkedOutCount,
    cancelledCount,
    totalRevenue,
    occupancyRate,
    occupiedRooms,
    totalRooms,
    revenueByRoomType,
    monthlyRevenue,
  };
}

export function getRevenueByRoomTypeMonthly() {
  const db = getDb();
  const rows = db.prepare(
    `SELECT substr(check_in_date, 1, 7) as month, room_type, SUM(total_price) as revenue, COUNT(*) as count
     FROM reservations WHERE status != 'cancelled'
     GROUP BY substr(check_in_date, 1, 7), room_type
     ORDER BY month, room_type`
  ).all() as { month: string; room_type: string; revenue: number; count: number }[];
  return rows;
}

export function getRoomAvailability(checkIn: string, checkOut: string, roomType?: string): Room[] {
  const db = getDb();
  let query = `
    SELECT r.* FROM rooms r
    WHERE r.room_number NOT IN (
      SELECT room_number FROM reservations
      WHERE status IN ('confirmed', 'checked_in')
      AND check_in_date < ? AND check_out_date > ?
    )
  `;
  const values: unknown[] = [checkOut, checkIn];

  if (roomType) {
    query += " AND r.room_type = ?";
    values.push(roomType);
  }

  query += " ORDER BY r.floor, r.room_number";
  return db.prepare(query).all(...values) as Room[];
}
