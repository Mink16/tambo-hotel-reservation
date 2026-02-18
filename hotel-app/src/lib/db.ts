import Database from "better-sqlite3";
import path from "path";
import { CREATE_ROOMS_TABLE, CREATE_RESERVATIONS_TABLE } from "./schema";

const DB_PATH = path.join(process.cwd(), "data", "hotel.db");

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    db.exec(CREATE_ROOMS_TABLE);
    db.exec(CREATE_RESERVATIONS_TABLE);
  }
  return db;
}
