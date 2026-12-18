import type { Address } from "@/src/types";
import { MAX_ADDRESSES } from "./constants";
import "@/src/lib/account/schema"; // adds the lat / lng columns
import { shopDb as db } from "./schema";
import type { AddressInput } from "./validate";

interface Row extends Omit<Address, "isDefault"> {
  isDefault: number;
}

const COLUMNS = `id, recipient, phone, province, city, address, postalCode, isDefault, lat, lng`;

const map = (row: Row): Address => ({ ...row, isDefault: row.isDefault === 1 });

export function listAddresses(userId: string): Address[] {
  return (
    db
      .prepare(
        `SELECT ${COLUMNS} FROM shop_addresses WHERE userId = ? ORDER BY isDefault DESC, id DESC`,
      )
      .all(userId) as Row[]
  ).map(map);
}

export function getAddress(userId: string, id: number): Address | null {
  const row = db
    .prepare(
      `SELECT ${COLUMNS} FROM shop_addresses WHERE id = ? AND userId = ?`,
    )
    .get(id, userId) as Row | undefined;
  return row ? map(row) : null;
}

export class AddressLimitError extends Error {}

/** The first address of a user becomes the default one. */
export const createAddress = db.transaction(
  (userId: string, data: AddressInput): Address => {
    const { count } = db
      .prepare(`SELECT COUNT(*) AS count FROM shop_addresses WHERE userId = ?`)
      .get(userId) as { count: number };
    if (count >= MAX_ADDRESSES) throw new AddressLimitError();

    const { lastInsertRowid } = db
      .prepare(
        `INSERT INTO shop_addresses (userId, recipient, phone, province, city, address, postalCode, isDefault, createdAt, lat, lng)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        userId,
        data.recipient,
        data.phone,
        data.province,
        data.city,
        data.address,
        data.postalCode,
        count === 0 ? 1 : 0,
        new Date().toISOString(),
        data.lat ?? null,
        data.lng ?? null,
      );
    return getAddress(userId, Number(lastInsertRowid))!;
  },
);

export function updateAddress(
  userId: string,
  id: number,
  data: AddressInput,
): Address | null {
  const { changes } = db
    .prepare(
      `UPDATE shop_addresses SET recipient = ?, phone = ?, province = ?, city = ?, address = ?, postalCode = ?, lat = ?, lng = ?
       WHERE id = ? AND userId = ?`,
    )
    .run(
      data.recipient,
      data.phone,
      data.province,
      data.city,
      data.address,
      data.postalCode,
      data.lat ?? null,
      data.lng ?? null,
      id,
      userId,
    );
  return changes === 1 ? getAddress(userId, id) : null;
}

export const setDefaultAddress = db.transaction(
  (userId: string, id: number) => {
    if (!getAddress(userId, id)) return false;
    db.prepare(
      `UPDATE shop_addresses SET isDefault = (id = ?) WHERE userId = ?`,
    ).run(id, userId);
    return true;
  },
);

/** Deleting the default address makes the newest remaining one the default. */
export const deleteAddress = db.transaction((userId: string, id: number) => {
  const target = getAddress(userId, id);
  if (!target) return false;
  db.prepare(`DELETE FROM shop_addresses WHERE id = ? AND userId = ?`).run(
    id,
    userId,
  );
  if (target.isDefault) {
    db.prepare(
      `UPDATE shop_addresses SET isDefault = 1
       WHERE id = (SELECT id FROM shop_addresses WHERE userId = ? ORDER BY id DESC LIMIT 1)`,
    ).run(userId);
  }
  return true;
});
