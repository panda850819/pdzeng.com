import type { Money } from "./prices";

const digits = (maximumFractionDigits: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits });
const small = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 2 });
const whole = digits(0);

const amount = (value: number, fractionBelow: number, fraction: number) =>
  value < 1 && value > 0 ? small.format(value) : digits(value < fractionBelow ? fraction : 0).format(value);

export const formatTwd = (value: number) => `NT$${amount(value, 10, 1)}`;

export const formatUsd = (value: number) => `US$${amount(value, 100, 2)}`;

export const formatCount = (value: number) => whole.format(value);

export const formatMoney = (money: Money) => (money.currency === "USD" ? formatUsd : formatTwd)(money.amount);
