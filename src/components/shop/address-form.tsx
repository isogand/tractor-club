"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/src/components/ui/button";
import { asset } from "@/src/lib/asset";
import { provinces } from "@/src/lib/shop/iran";
import {
  validateAddress,
  type AddressErrors,
  type AddressInput,
} from "@/src/lib/shop/validate";
import { cn } from "@/src/lib/utils";
import type { Address } from "@/src/types";

const inputClass =
  "h-12 w-full rounded-lg border bg-background px-4 text-base outline-none focus:border-brand focus:ring-1 focus:ring-brand";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="mt-1 text-xs text-brand-text">
          {error}
        </p>
      )}
    </div>
  );
}

/** Add a new address, or edit one. Saves it on the server (POST / PUT) and returns the saved address. */
export function AddressForm({
  initial,
  defaults,
  onSaved,
  onCancel,
}: {
  initial?: Address | null;
  defaults?: { recipient: string; phone: string };
  onSaved: (address: Address, created: boolean) => void;
  onCancel?: () => void;
}) {
  const t = useTranslations("shop");
  const [form, setForm] = useState<AddressInput>({
    recipient: initial?.recipient ?? defaults?.recipient ?? "",
    phone: initial?.phone ?? defaults?.phone ?? "",
    province: initial?.province ?? "",
    city: initial?.city ?? "",
    address: initial?.address ?? "",
    postalCode: initial?.postalCode ?? "",
  });
  const [errors, setErrors] = useState<AddressErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function set(key: keyof AddressInput, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  const message = (field: keyof AddressInput) =>
    errors[field] ? t(`checkout.errors.${errors[field]}`) : undefined;
  const border = (field: keyof AddressInput) =>
    errors[field] ? "border-brand" : "border-border";

  async function submit(event: FormEvent) {
    event.preventDefault();
    event.stopPropagation(); // this form can sit inside the checkout form
    if (busy) return;

    const checked = validateAddress(form);
    if (!checked.ok) {
      setErrors(checked.errors);
      return;
    }

    setBusy(true);
    setFormError(null);
    try {
      const response = await fetch(
        asset(
          initial ? `/api/shop/addresses/${initial.id}` : "/api/shop/addresses",
        ),
        {
          method: initial ? "PUT" : "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(checked.data),
        },
      );
      const json = (await response.json().catch(() => ({}))) as {
        address?: Address;
        errors?: AddressErrors;
        error?: string;
      };
      if (response.status === 422 && json.errors) {
        setErrors(json.errors);
        return;
      }
      if (response.status === 409) {
        setFormError(t("addresses.limit"));
        return;
      }
      if (!response.ok || !json.address) throw new Error("request failed");
      onSaved(json.address, !initial);
    } catch {
      setFormError(t("checkout.errors.generic"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-2xl border-2 border-brand/40 bg-card p-5 text-card-foreground tablet:p-6"
    >
      <h3 className="text-lg font-black">
        {initial ? t("addresses.edit") : t("addresses.add")}
      </h3>

      <div className="mt-5 grid gap-4 tablet:grid-cols-2">
        <Field
          id="a-recipient"
          label={t("checkout.recipient")}
          error={message("recipient")}
        >
          <input
            id="a-recipient"
            value={form.recipient}
            onChange={(e) => set("recipient", e.target.value)}
            autoComplete="name"
            dir="auto"
            className={cn(inputClass, border("recipient"))}
          />
        </Field>
        <Field
          id="a-phone"
          label={t("checkout.phone")}
          error={message("phone")}
        >
          <input
            id="a-phone"
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            className={cn(inputClass, "text-start", border("phone"))}
          />
        </Field>
        <Field
          id="a-province"
          label={t("checkout.province")}
          error={message("province")}
        >
          <select
            id="a-province"
            value={form.province}
            onChange={(e) => set("province", e.target.value)}
            autoComplete="address-level1"
            className={cn(inputClass, border("province"))}
          >
            <option value="">{t("checkout.provincePlaceholder")}</option>
            {provinces.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
        </Field>
        <Field id="a-city" label={t("checkout.city")} error={message("city")}>
          <input
            id="a-city"
            value={form.city}
            onChange={(e) => set("city", e.target.value)}
            autoComplete="address-level2"
            dir="auto"
            className={cn(inputClass, border("city"))}
          />
        </Field>
        <div className="tablet:col-span-2">
          <Field
            id="a-address"
            label={t("checkout.addressLine")}
            error={message("address")}
          >
            <textarea
              id="a-address"
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
              rows={3}
              autoComplete="street-address"
              dir="auto"
              className={cn(inputClass, "h-auto py-3", border("address"))}
            />
          </Field>
        </div>
        <Field
          id="a-postal"
          label={t("checkout.postalCode")}
          error={message("postalCode")}
        >
          <input
            id="a-postal"
            value={form.postalCode}
            onChange={(e) => set("postalCode", e.target.value)}
            inputMode="numeric"
            autoComplete="postal-code"
            dir="ltr"
            className={cn(inputClass, "text-start", border("postalCode"))}
          />
        </Field>
      </div>

      {formError && (
        <p role="alert" className="mt-4 text-sm text-brand-text">
          {formError}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="submit" disabled={busy} aria-busy={busy}>
          {busy && (
            <span
              aria-hidden
              className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            />
          )}
          {t("addresses.save")}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={busy}
          >
            {t("addresses.cancel")}
          </Button>
        )}
      </div>
    </form>
  );
}
