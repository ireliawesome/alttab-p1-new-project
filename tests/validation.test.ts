// Doğrulama kurallarının testleri.
import { describe, expect, test } from "vitest";
import {
  currentDate,
  validateEvent,
  validateRegistration,
} from "@/lib/validation";
import { validAttendee, validEvent } from "./helpers";

const CAPACITY_ERROR = "Kontenjan 1 veya daha büyük bir tam sayı olmalı.";
const PAST_DATE_ERROR = "Etkinlik tarihi bugünden önce olamaz.";

// Testler gerçek tarihe bağlı olmasın diye "bugün" sabittir.
const TODAY = "2099-05-20";

function eventErrors(fields: Record<string, unknown>): string[] {
  const result = validateEvent({ ...validEvent, ...fields }, TODAY);
  return result.ok ? [] : result.errors;
}

function registrationErrors(fields: Record<string, unknown>): string[] {
  const result = validateRegistration({ ...validAttendee, ...fields });
  return result.ok ? [] : result.errors;
}

describe("etkinlik doğrulama", () => {
  test("geçerli etkinlik kabul edilir", () => {
    expect(validateEvent(validEvent, TODAY)).toEqual({
      ok: true,
      value: { ...validEvent, description: null },
    });
  });

  test("formdan metin olarak gelen kontenjan sayıya çevrilir", () => {
    const result = validateEvent({ ...validEvent, capacity: "25" }, TODAY);
    expect(result).toMatchObject({ ok: true, value: { capacity: 25 } });
  });

  test("başlığın başındaki ve sonundaki boşluklar silinir", () => {
    const result = validateEvent({ ...validEvent, title: "  Atölye  " }, TODAY);
    expect(result).toMatchObject({ ok: true, value: { title: "Atölye" } });
  });

  test.each(["", "   ", undefined])("boş başlık reddedilir: %j", (title) => {
    expect(eventErrors({ title })).toEqual(["Başlık boş olamaz."]);
  });

  test("boş yer reddedilir", () => {
    expect(eventErrors({ location: "" })).toEqual(["Yer boş olamaz."]);
  });

  test.each(["", "yarın", "2030-13-01", "2030-02-30"])(
    "geçersiz tarih reddedilir: %j",
    (date) => {
      expect(eventErrors({ date })).toEqual(["Geçerli bir tarih girin."]);
    },
  );

  test.each(["2099-05-19", "2098-12-31"])(
    "bugünden önceki tarih reddedilir: %j",
    (date) => {
      expect(eventErrors({ date })).toEqual([PAST_DATE_ERROR]);
    },
  );

  test.each(["2099-05-20", "2099-05-21", "2100-01-01"])(
    "bugün ve sonraki tarihler kabul edilir: %j",
    (date) => {
      expect(eventErrors({ date })).toEqual([]);
    },
  );

  test("bugün, Türkiye saatine göre hesaplanır", () => {
    expect(currentDate(new Date("2030-05-19T20:59:00Z"))).toBe("2030-05-19");
    expect(currentDate(new Date("2030-05-19T21:00:00Z"))).toBe("2030-05-20");
  });

  test("açıklama kaydedilir; baştaki ve sondaki boşluklar silinir", () => {
    const result = validateEvent(
      { ...validEvent, description: "  Uygulamalı atölye.  " },
      TODAY,
    );
    expect(result).toMatchObject({
      ok: true,
      value: { description: "Uygulamalı atölye." },
    });
  });

  test.each([undefined, "", "   "])(
    "boş açıklama null olarak kaydedilir: %j",
    (description) => {
      const result = validateEvent({ ...validEvent, description }, TODAY);
      expect(result).toMatchObject({ ok: true, value: { description: null } });
    },
  );

  test("açıklama 500 karakter olabilir", () => {
    expect(eventErrors({ description: "a".repeat(500) })).toEqual([]);
  });

  test("500 karakterden uzun açıklama reddedilir", () => {
    expect(eventErrors({ description: "a".repeat(501) })).toEqual([
      "Açıklama en fazla 500 karakter olabilir.",
    ]);
  });

  test("kontenjan 1 olabilir", () => {
    expect(eventErrors({ capacity: 1 })).toEqual([]);
  });

  test.each([0, -5, 2.5, "", "çok", null])(
    "geçersiz kontenjan reddedilir: %j",
    (capacity) => {
      expect(eventErrors({ capacity })).toEqual([CAPACITY_ERROR]);
    },
  );

  test("birden fazla hata birlikte döner", () => {
    expect(eventErrors({ title: "", capacity: 0 })).toEqual([
      "Başlık boş olamaz.",
      CAPACITY_ERROR,
    ]);
  });
});

describe("katılımcı doğrulama", () => {
  test("geçerli katılımcı kabul edilir", () => {
    expect(validateRegistration(validAttendee)).toEqual({
      ok: true,
      value: validAttendee,
    });
  });

  test("boş ad soyad reddedilir", () => {
    expect(registrationErrors({ fullName: " " })).toEqual([
      "Ad soyad boş olamaz.",
    ]);
  });

  test("boş e-posta reddedilir", () => {
    expect(registrationErrors({ email: "" })).toEqual(["E-posta boş olamaz."]);
  });

  test.each(["deneme", "deneme@", "@example.com", "a b@example.com"])(
    "biçimi hatalı e-posta reddedilir: %j",
    (email) => {
      expect(registrationErrors({ email })).toEqual([
        "Geçerli bir e-posta adresi girin.",
      ]);
    },
  );
});
