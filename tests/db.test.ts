// Veritabanı bağlantısının testleri: eski veritabanı dosyalarına eksik kolonların eklenmesi.
import Database from "better-sqlite3";
import { describe, expect, test } from "vitest";
import { closeDb, getDb } from "@/lib/db";
import { findEventById } from "@/lib/repository";
import { setupTemporaryDatabase } from "./helpers";

setupTemporaryDatabase();

describe("veritabanı", () => {
  test("description kolonu olmayan eski dosyaya kolon eklenir, veriler korunur", () => {
    const old = new Database(process.env.DATABASE_PATH);
    old.exec(`
      CREATE TABLE events (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        location TEXT NOT NULL,
        capacity INTEGER NOT NULL,
        created_at TEXT NOT NULL
      );
      INSERT INTO events (title, date, location, capacity, created_at)
      VALUES ('Eski Etkinlik', '2099-01-01', 'Ankara', 10, '2026-01-01T00:00:00.000Z');
    `);
    old.close();

    getDb();

    expect(findEventById(1)).toMatchObject({
      title: "Eski Etkinlik",
      description: null,
    });
  });

  test("kolon zaten varsa bağlantı tekrar açılınca hata vermez", () => {
    getDb();
    closeDb();
    expect(() => getDb()).not.toThrow();
  });
});
