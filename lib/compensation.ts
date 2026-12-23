export const rows = [{ id: "A-104", base: 428000 }, { id: "A-118", base: 491000 }, { id: "B-207", base: 386000 }];

// Integer cents and basis points make rounding explicit in this illustrative model.
export function calculate(base: number, adjustment: number) {
  if (!Number.isSafeInteger(base) || base < 0 || !Number.isInteger(adjustment) || adjustment < 0 || adjustment > 1000) throw new RangeError("Invalid input");
  return Math.round(base * (10000 + adjustment) / 10000);
}

export const checks = [
  { es: "Ajuste cero conserva la base", en: "Zero adjustment preserves base", test: () => calculate(428000, 0) === 428000 },
  { es: "Redondeo reproducible al céntimo", en: "Reproducible rounding to cents", test: () => calculate(12345, 250) === 12654 },
  { es: "Resultado esperado de escenario base", en: "Expected baseline scenario result", test: () => calculate(386000, 400) === 401440 },
  { es: "Rechaza un ajuste fuera de rango", en: "Rejects out-of-range adjustment", test: () => { try { calculate(428000, 1001); return false; } catch { return true; } } },
];
