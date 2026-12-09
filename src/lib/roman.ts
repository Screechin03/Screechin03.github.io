const TABLE: Array<[number, string]> = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
  [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

/** 2026 → "MMXXVI". Romans had no zero; medieval scribes used "N" (nulla). */
export function toRoman(n: number): string {
  if (n <= 0) return "N";
  let out = "";
  for (const [v, s] of TABLE) {
    while (n >= v) {
      out += s;
      n -= v;
    }
  }
  return out;
}
