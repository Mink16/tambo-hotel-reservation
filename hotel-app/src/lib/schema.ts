export const CREATE_ROOMS_TABLE = `
CREATE TABLE IF NOT EXISTS rooms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_number TEXT UNIQUE NOT NULL,
  room_type TEXT NOT NULL CHECK(room_type IN ('single','double','twin','suite','deluxe')),
  floor INTEGER NOT NULL,
  price_per_night REAL NOT NULL,
  is_available INTEGER NOT NULL DEFAULT 1,
  max_guests INTEGER NOT NULL
)`;

export const CREATE_RESERVATIONS_TABLE = `
CREATE TABLE IF NOT EXISTS reservations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guest_name TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  phone TEXT NOT NULL,
  room_type TEXT NOT NULL,
  room_number TEXT NOT NULL REFERENCES rooms(room_number),
  check_in_date TEXT NOT NULL,
  check_out_date TEXT NOT NULL,
  num_guests INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK(status IN ('confirmed','checked_in','checked_out','cancelled')),
  total_price REAL NOT NULL,
  special_requests TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
)`;
