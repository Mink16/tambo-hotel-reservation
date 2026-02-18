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

// --- 1200 reservations generator ---

// Seeded random number generator for reproducibility
let seed = 42;
function rand(): number {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

function randInt(min: number, max: number): number {
  return min + Math.floor(rand() * (max - min + 1));
}

function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

const lastNames = [
  "田中", "佐藤", "鈴木", "高橋", "伊藤", "渡辺", "山本", "中村", "小林", "加藤",
  "吉田", "松本", "井上", "木村", "林", "清水", "山田", "阿部", "森田", "藤田",
  "岡田", "前田", "石田", "上田", "西村", "三浦", "藤井", "太田", "松田", "原田",
  "岡本", "中島", "村上", "長谷川", "近藤", "石井", "斉藤", "坂本", "遠藤", "青木",
  "藤原", "西田", "福田", "山口", "野村", "池田", "橋本", "河野", "武田", "小川",
  "後藤", "菅原", "市川", "今井", "内田", "宮崎", "安藤", "平野", "大野", "新井",
  "丸山", "高木", "増田", "小山", "野口", "菊池", "佐々木", "千葉", "杉山", "古川",
  "水野", "岩崎", "辻", "木下", "久保", "工藤", "原", "横山", "松井", "大塚",
];

const firstNamesMale = [
  "太郎", "一郎", "健太", "大輔", "誠", "翔太", "拓也", "修平", "隆", "康弘",
  "勇気", "浩二", "隼人", "和也", "直樹", "雄太", "亮", "大地", "悠斗", "蓮",
  "陸", "悠真", "颯太", "律", "朝陽", "結翔", "湊", "新", "樹", "大翔",
  "正義", "英明", "博之", "剛", "哲也", "裕介", "慎吾", "龍一", "将太", "啓介",
];

const firstNamesFemale = [
  "花子", "美咲", "恵", "涼子", "裕子", "あゆみ", "さくら", "優香", "真理子", "恵美",
  "彩", "美穂", "麻衣", "愛", "友美", "陽子", "由美子", "智子", "千春", "萌",
  "結衣", "葵", "凛", "芽依", "紬", "陽菜", "詩", "楓", "莉子", "杏",
  "奈々", "真由美", "京子", "幸子", "和子", "洋子", "典子", "久美子", "直美", "明美",
];

const specialRequests = [
  null, null, null, null, null, null, null,
  "禁煙ルーム希望", "高層階希望", "朝食付きプラン", "レイトチェックアウト希望",
  "ベビーベッド希望", "駐車場利用", "エキストラベッド希望", "静かな部屋希望",
  "空港送迎希望", "アレルギー対応食希望", "記念日のためケーキ手配希望",
  "家族旅行・子供用アメニティ希望", "車椅子対応の部屋希望",
  "ペット同伴（小型犬）", "連泊割引適用希望", "眺望の良い部屋希望",
  "早朝チェックイン希望", "近隣レストラン予約希望", "ルームサービス利用予定",
  "会議室の利用希望", "ランドリーサービス希望", "タクシー手配希望",
  "誕生日サプライズの演出希望", "新聞配達希望", "低反発枕に変更希望",
];

const phoneCarriers = ["090", "080", "070"];

const roomsByType: Record<string, { room_number: string; price: number; maxGuests: number }[]> = {};
for (const room of rooms) {
  if (!roomsByType[room.room_type]) {
    roomsByType[room.room_type] = [];
  }
  roomsByType[room.room_type].push({
    room_number: room.room_number,
    price: room.price_per_night,
    maxGuests: room.max_guests,
  });
}

const roomTypes = ["single", "double", "twin", "suite", "deluxe"];

// Today = 2026-02-18
const today = new Date(2026, 1, 18);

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

const reservations: ReservationDef[] = [];
const TARGET_COUNT = 1200;

// Date range: 2025-10-01 ~ 2026-06-30 (9 months)
const startDate = new Date(2025, 9, 1);
const endDate = new Date(2026, 5, 30);
const totalDays = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

for (let i = 0; i < TARGET_COUNT; i++) {
  const isFemale = rand() > 0.5;
  const lastName = pick(lastNames);
  const firstName = isFemale ? pick(firstNamesFemale) : pick(firstNamesMale);
  const guestName = `${lastName}${firstName}`;

  // Generate unique-ish email
  const emailBase = `guest${i + 1}`;
  const domains = ["example.com", "example.jp", "test.co.jp", "sample.ne.jp", "mail.example.com"];
  const guestEmail = `${emailBase}@${pick(domains)}`;

  const carrier = pick(phoneCarriers);
  const phone = `${carrier}-${String(randInt(1000, 9999))}-${String(randInt(1000, 9999))}`;

  const roomType = pick(roomTypes);
  const roomInfo = pick(roomsByType[roomType]);
  const roomNumber = roomInfo.room_number;

  // Check-in date spread across the range
  const checkInOffset = randInt(0, totalDays - 1);
  const checkInDate = addDays(startDate, checkInOffset);
  const nights = randInt(1, 5);
  const checkOutDate = addDays(checkInDate, nights);

  const numGuests = randInt(1, roomInfo.maxGuests);

  // Determine status based on check-in date relative to today
  let status: string;
  if (checkInDate > today) {
    // Future reservation
    status = rand() < 0.08 ? "cancelled" : "confirmed";
  } else if (checkOutDate <= today) {
    // Past reservation
    const r = rand();
    if (r < 0.75) {
      status = "checked_out";
    } else if (r < 0.9) {
      status = "cancelled";
    } else {
      status = "confirmed"; // no-show / late
    }
  } else {
    // Currently staying
    status = rand() < 0.85 ? "checked_in" : "confirmed";
  }

  const totalPrice = roomInfo.price * nights;
  const specialRequest = pick(specialRequests);

  reservations.push({
    guest_name: guestName,
    guest_email: guestEmail,
    phone,
    room_type: roomType,
    room_number: roomNumber,
    check_in_date: formatDate(checkInDate),
    check_out_date: formatDate(checkOutDate),
    num_guests: numGuests,
    status,
    total_price: totalPrice,
    special_requests: specialRequest,
  });
}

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

// Print summary
const statusCounts: Record<string, number> = {};
for (const r of reservations) {
  statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;
}
console.log("  Status breakdown:", statusCounts);

const monthCounts: Record<string, number> = {};
for (const r of reservations) {
  const month = r.check_in_date.substring(0, 7);
  monthCounts[month] = (monthCounts[month] || 0) + 1;
}
const sortedMonths = Object.entries(monthCounts).sort(([a], [b]) => a.localeCompare(b));
console.log("  Monthly breakdown:", Object.fromEntries(sortedMonths));

db.close();
console.log("✓ Database seeded successfully at", DB_PATH);
