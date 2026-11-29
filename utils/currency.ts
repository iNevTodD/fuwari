import { Currency } from "@/types/Settings";

export const currencyOptions: { value: Currency; label: string }[] = [
  { value: "CZK", label: "Kč" },
  { value: "EUR", label: "€" },
  { value: "PLN", label: "zł" },
  { value: "USD", label: "$" },
];

export function getCurrencyLabel(value: string): string {
    return currencyOptions.find((option) => option.value === value)?.label ?? "";
}