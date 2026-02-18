import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { CREATE_ROOMS_TABLE, CREATE_RESERVATIONS_TABLE } from "../lib/schema";

const DB_PATH = path.join(process.cwd(), "data", "hotel.db");

// Ensure data directory exists
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

// Remove existing DB and create fresh
if (fs.existsSync(DB_PATH)) {
  fs.unlinkSync(DB_PATH);
}

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(CREATE_ROOMS_TABLE);
db.exec(CREATE_RESERVATIONS_TABLE);

// Room definitions: 5 floors × 6 rooms each = 30 rooms
interface RoomDef {
  room_number: string;
  room_type: string;
  floor: number;
  price_per_night: number;
  max_guests: number;
}

const rooms: RoomDef[] = [];
const roomConfigs: { type: string; price: number; maxGuests: number }[] = [
  { type: "single", price: 8000, maxGuests: 1 },
  { type: "single", price: 8000, maxGuests: 1 },
  { type: "double", price: 12000, maxGuests: 2 },
  { type: "twin", price: 14000, maxGuests: 2 },
  { type: "suite", price: 25000, maxGuests: 3 },
  { type: "deluxe", price: 35000, maxGuests: 4 },
];

for (let floor = 1; floor <= 5; floor++) {
  roomConfigs.forEach((config, idx) => {
    rooms.push({
      room_number: `${floor}0${idx + 1}`,
      room_type: config.type,
      floor,
      price_per_night: config.price,
      max_guests: config.maxGuests,
    });
  });
}

const insertRoom = db.prepare(
  `INSERT INTO rooms (room_number, room_type, floor, price_per_night, is_available, max_guests) VALUES (?, ?, ?, ?, 1, ?)`
);

const insertRoomMany = db.transaction((rooms: RoomDef[]) => {
  for (const room of rooms) {
    insertRoom.run(
      room.room_number,
      room.room_type,
      room.floor,
      room.price_per_night,
      room.max_guests
    );
  }
});

insertRoomMany(rooms);
console.log(`✓ ${rooms.length} rooms inserted`);

// Mock reservations
interface ReservationDef {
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
}

const reservations: ReservationDef[] = [
  { guest_name: "田中太郎", guest_email: "tanaka@example.com", phone: "090-1234-5678", room_type: "single", room_number: "101", check_in_date: "2026-01-15", check_out_date: "2026-01-17", num_guests: 1, status: "checked_out", total_price: 16000, special_requests: null },
  { guest_name: "佐藤花子", guest_email: "sato@example.com", phone: "090-2345-6789", room_type: "double", room_number: "103", check_in_date: "2026-01-20", check_out_date: "2026-01-23", num_guests: 2, status: "checked_out", total_price: 36000, special_requests: "禁煙ルーム希望" },
  { guest_name: "鈴木一郎", guest_email: "suzuki@example.com", phone: "090-3456-7890", room_type: "twin", room_number: "204", check_in_date: "2026-02-01", check_out_date: "2026-02-03", num_guests: 2, status: "checked_out", total_price: 28000, special_requests: null },
  { guest_name: "高橋美咲", guest_email: "takahashi@example.com", phone: "090-4567-8901", room_type: "suite", room_number: "305", check_in_date: "2026-02-10", check_out_date: "2026-02-13", num_guests: 3, status: "confirmed", total_price: 75000, special_requests: "ベビーベッド希望" },
  { guest_name: "伊藤健太", guest_email: "ito@example.com", phone: "090-5678-9012", room_type: "deluxe", room_number: "406", check_in_date: "2026-02-14", check_out_date: "2026-02-16", num_guests: 2, status: "confirmed", total_price: 70000, special_requests: "記念日のためケーキ手配希望" },
  { guest_name: "渡辺恵", guest_email: "watanabe@example.com", phone: "090-6789-0123", room_type: "single", room_number: "102", check_in_date: "2026-02-18", check_out_date: "2026-02-20", num_guests: 1, status: "checked_in", total_price: 16000, special_requests: null },
  { guest_name: "山本大輔", guest_email: "yamamoto@example.com", phone: "090-7890-1234", room_type: "double", room_number: "203", check_in_date: "2026-02-18", check_out_date: "2026-02-21", num_guests: 2, status: "checked_in", total_price: 36000, special_requests: "高層階希望" },
  { guest_name: "中村涼子", guest_email: "nakamura@example.com", phone: "090-8901-2345", room_type: "twin", room_number: "304", check_in_date: "2026-02-18", check_out_date: "2026-02-19", num_guests: 2, status: "checked_in", total_price: 14000, special_requests: null },
  { guest_name: "小林誠", guest_email: "kobayashi@example.com", phone: "090-9012-3456", room_type: "single", room_number: "201", check_in_date: "2026-02-19", check_out_date: "2026-02-22", num_guests: 1, status: "confirmed", total_price: 24000, special_requests: "朝食付きプラン" },
  { guest_name: "加藤裕子", guest_email: "kato@example.com", phone: "090-0123-4567", room_type: "suite", room_number: "505", check_in_date: "2026-02-20", check_out_date: "2026-02-23", num_guests: 2, status: "confirmed", total_price: 75000, special_requests: null },
  { guest_name: "吉田翔太", guest_email: "yoshida@example.com", phone: "080-1111-2222", room_type: "deluxe", room_number: "506", check_in_date: "2026-02-22", check_out_date: "2026-02-25", num_guests: 4, status: "confirmed", total_price: 105000, special_requests: "家族旅行・子供用アメニティ希望" },
  { guest_name: "松本あゆみ", guest_email: "matsumoto@example.com", phone: "080-2222-3333", room_type: "double", room_number: "303", check_in_date: "2026-02-25", check_out_date: "2026-02-27", num_guests: 2, status: "confirmed", total_price: 24000, special_requests: null },
  { guest_name: "井上拓也", guest_email: "inoue@example.com", phone: "080-3333-4444", room_type: "twin", room_number: "404", check_in_date: "2026-03-01", check_out_date: "2026-03-03", num_guests: 2, status: "confirmed", total_price: 28000, special_requests: "駐車場利用" },
  { guest_name: "木村さくら", guest_email: "kimura@example.com", phone: "080-4444-5555", room_type: "single", room_number: "301", check_in_date: "2026-03-01", check_out_date: "2026-03-04", num_guests: 1, status: "confirmed", total_price: 24000, special_requests: null },
  { guest_name: "林修平", guest_email: "hayashi@example.com", phone: "080-5555-6666", room_type: "double", room_number: "403", check_in_date: "2026-03-05", check_out_date: "2026-03-07", num_guests: 2, status: "confirmed", total_price: 24000, special_requests: "レイトチェックアウト希望" },
  { guest_name: "清水優香", guest_email: "shimizu@example.com", phone: "080-6666-7777", room_type: "suite", room_number: "105", check_in_date: "2026-03-08", check_out_date: "2026-03-11", num_guests: 3, status: "confirmed", total_price: 75000, special_requests: null },
  { guest_name: "山田隆", guest_email: "yamada@example.com", phone: "080-7777-8888", room_type: "deluxe", room_number: "106", check_in_date: "2026-03-10", check_out_date: "2026-03-12", num_guests: 2, status: "confirmed", total_price: 70000, special_requests: "アレルギー対応食希望（卵・乳製品）" },
  { guest_name: "阿部真理子", guest_email: "abe@example.com", phone: "080-8888-9999", room_type: "twin", room_number: "104", check_in_date: "2026-03-12", check_out_date: "2026-03-14", num_guests: 2, status: "confirmed", total_price: 28000, special_requests: null },
  { guest_name: "森田康弘", guest_email: "morita@example.com", phone: "070-1111-2222", room_type: "single", room_number: "401", check_in_date: "2026-03-15", check_out_date: "2026-03-17", num_guests: 1, status: "confirmed", total_price: 16000, special_requests: "静かな部屋希望" },
  { guest_name: "藤田恵美", guest_email: "fujita@example.com", phone: "070-2222-3333", room_type: "double", room_number: "503", check_in_date: "2026-03-18", check_out_date: "2026-03-21", num_guests: 2, status: "confirmed", total_price: 36000, special_requests: null },
  { guest_name: "岡田勇気", guest_email: "okada@example.com", phone: "070-3333-4444", room_type: "twin", room_number: "504", check_in_date: "2026-03-20", check_out_date: "2026-03-22", num_guests: 2, status: "confirmed", total_price: 28000, special_requests: "エキストラベッド希望" },
  { guest_name: "前田彩", guest_email: "maeda@example.com", phone: "070-4444-5555", room_type: "single", room_number: "501", check_in_date: "2026-01-25", check_out_date: "2026-01-27", num_guests: 1, status: "cancelled", total_price: 16000, special_requests: null },
  { guest_name: "石田浩二", guest_email: "ishida@example.com", phone: "070-5555-6666", room_type: "double", room_number: "103", check_in_date: "2026-02-05", check_out_date: "2026-02-07", num_guests: 2, status: "cancelled", total_price: 24000, special_requests: "キャンセル理由: 出張中止" },
  { guest_name: "上田美穂", guest_email: "ueda@example.com", phone: "070-6666-7777", room_type: "suite", room_number: "205", check_in_date: "2026-02-28", check_out_date: "2026-03-02", num_guests: 3, status: "confirmed", total_price: 50000, special_requests: null },
  { guest_name: "西村隼人", guest_email: "nishimura@example.com", phone: "070-7777-8888", room_type: "deluxe", room_number: "206", check_in_date: "2026-03-25", check_out_date: "2026-03-28", num_guests: 4, status: "confirmed", total_price: 105000, special_requests: "空港送迎希望" },
];

const insertReservation = db.prepare(
  `INSERT INTO reservations (guest_name, guest_email, phone, room_type, room_number, check_in_date, check_out_date, num_guests, status, total_price, special_requests) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
);

const insertReservationMany = db.transaction((reservations: ReservationDef[]) => {
  for (const r of reservations) {
    insertReservation.run(
      r.guest_name, r.guest_email, r.phone, r.room_type, r.room_number,
      r.check_in_date, r.check_out_date, r.num_guests, r.status,
      r.total_price, r.special_requests
    );
  }
});

insertReservationMany(reservations);
console.log(`✓ ${reservations.length} reservations inserted`);

db.close();
console.log("✓ Database seeded successfully at", DB_PATH);
