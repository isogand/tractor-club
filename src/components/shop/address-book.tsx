"use client";

import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { asset } from "@/src/lib/asset";
import { MAX_ADDRESSES } from "@/src/lib/shop/constants";
import { cn } from "@/src/lib/utils";
import type { Address } from "@/src/types";
import { AddressForm } from "./address-form";

/**
 * The saved addresses of the user: add, edit, delete, choose the default one.
 * With `onSelect` the cards work as radio buttons (the checkout); without it it is just the list.
 */
export function AddressBook({
  initial,
  defaults,
  selectedId,
  onSelect,
}: {
  initial: Address[];
  defaults?: { recipient: string; phone: string };
  selectedId?: number | null;
  onSelect?: (id: number | null) => void;
}) {
  const t = useTranslations("shop");
  const [addresses, setAddresses] = useState(initial);
  const [editing, setEditing] = useState<Address | "new" | null>(
    initial.length === 0 ? "new" : null,
  );
  const [confirmId, setConfirmId] = useState<number | null>(null);

  const reload = useCallback(async () => {
    try {
      const response = await fetch(asset("/api/shop/addresses"), {
        cache: "no-store",
      });
      if (!response.ok) throw new Error("request failed");
      const json = (await response.json()) as { addresses: Address[] };
      setAddresses(json.addresses);
      return json.addresses;
    } catch {
      toast.error(t("addresses.failed"));
      return null;
    }
  }, [t]);

  // keep the choice valid: the selected address may have been deleted
  useEffect(() => {
    if (!onSelect) return;
    if (addresses.length === 0) {
      if (selectedId !== null && selectedId !== undefined) onSelect(null);
      return;
    }
    if (!addresses.some((address) => address.id === selectedId)) {
      onSelect((addresses.find((a) => a.isDefault) ?? addresses[0]).id);
    }
  }, [addresses, selectedId, onSelect]);

  async function makeDefault(id: number) {
    const response = await fetch(asset(`/api/shop/addresses/${id}`), {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ isDefault: true }),
    });
    if (!response.ok) return toast.error(t("addresses.failed"));
    await reload();
  }

  async function remove(id: number) {
    const response = await fetch(asset(`/api/shop/addresses/${id}`), {
      method: "DELETE",
    });
    setConfirmId(null);
    if (!response.ok) return toast.error(t("addresses.failed"));
    const next = await reload();
    if (next && next.length === 0) setEditing("new");
  }

  async function saved(address: Address, created: boolean) {
    setEditing(null);
    await reload();
    if (created) onSelect?.(address.id);
  }

  return (
    <div className="space-y-4">
      {editing && (
        <AddressForm
          initial={editing === "new" ? null : editing}
          defaults={defaults}
          onSaved={saved}
          onCancel={addresses.length > 0 ? () => setEditing(null) : undefined}
        />
      )}

      {addresses.length > 0 && (
        <ul
          className="space-y-3"
          role={onSelect ? "radiogroup" : undefined}
          aria-label={t("addresses.title")}
        >
          {addresses.map((address) => {
            const selected = onSelect && selectedId === address.id;
            return (
              <li key={address.id}>
                <div
                  className={cn(
                    "rounded-2xl border bg-card p-5 text-card-foreground transition-colors",
                    selected
                      ? "border-brand ring-1 ring-brand"
                      : "border-border",
                  )}
                >
                  <div className="flex items-start gap-4">
                    {onSelect && (
                      <input
                        type="radio"
                        name="address"
                        id={`address-${address.id}`}
                        checked={Boolean(selected)}
                        onChange={() => onSelect(address.id)}
                        className="mt-1.5 size-5 shrink-0 accent-[rgb(var(--brand))]"
                      />
                    )}
                    <label
                      htmlFor={onSelect ? `address-${address.id}` : undefined}
                      className={cn(
                        "min-w-0 flex-1",
                        onSelect && "cursor-pointer",
                      )}
                    >
                      <span className="flex flex-wrap items-center gap-2">
                        <MapPin
                          className="size-4 text-brand-text"
                          aria-hidden
                        />
                        <span className="font-bold">{address.recipient}</span>
                        {address.isDefault && (
                          <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand-text">
                            {t("addresses.default")}
                          </span>
                        )}
                      </span>
                      <span className="mt-2 block text-sm leading-7 text-muted-foreground">
                        {address.province}، {address.city}، {address.address}
                      </span>
                      <span
                        dir="ltr"
                        className="mt-1 block text-start text-sm text-muted-foreground"
                      >
                        {address.phone} · {address.postalCode}
                      </span>
                    </label>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-3 text-sm">
                    <button
                      type="button"
                      onClick={() => setEditing(address)}
                      className="inline-flex items-center gap-1.5 font-semibold text-brand-text hover:underline"
                    >
                      <Pencil className="size-4" aria-hidden />
                      {t("addresses.editShort")}
                    </button>
                    {!address.isDefault && (
                      <button
                        type="button"
                        onClick={() => makeDefault(address.id)}
                        className="font-semibold text-muted-foreground hover:text-foreground"
                      >
                        {t("addresses.setDefault")}
                      </button>
                    )}
                    <span className="ms-auto">
                      {confirmId === address.id ? (
                        <span className="inline-flex items-center gap-3">
                          <span className="text-muted-foreground">
                            {t("addresses.deleteConfirm")}
                          </span>
                          <button
                            type="button"
                            onClick={() => remove(address.id)}
                            className="font-bold text-brand-text hover:underline"
                          >
                            {t("addresses.deleteYes")}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmId(null)}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            {t("addresses.cancel")}
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmId(address.id)}
                          aria-label={t("addresses.delete")}
                          className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-brand-text"
                        >
                          <Trash2 className="size-4" aria-hidden />
                          {t("addresses.delete")}
                        </button>
                      )}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {!editing && addresses.length < MAX_ADDRESSES && (
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border p-5 font-semibold text-muted-foreground transition-colors hover:border-brand hover:text-brand-text"
        >
          <Plus className="size-5" aria-hidden />
          {t("addresses.add")}
        </button>
      )}
    </div>
  );
}
