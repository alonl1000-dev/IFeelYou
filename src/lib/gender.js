// Gendered wording once the user chose a gender; inclusive form otherwise.
export function g(gender, { m, f, n }) {
  if (gender === "male") return m;
  if (gender === "female") return f;
  return n;
}