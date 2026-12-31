/**
 * Cities shown on the map and used by the availability checker.
 * Remove a city, or set `served: false`, if you do not deliver there yet.
 * `code` is the city's airport code, used on shipping labels.
 */
export type City = { name: string; code: string; lat: number; lon: number; served: boolean };

export const cities: City[] = [
  { name: "Lagos", code: "LOS", lat: 6.52, lon: 3.38, served: true },
  { name: "Abuja", code: "ABV", lat: 9.06, lon: 7.49, served: true },
  { name: "Port Harcourt", code: "PHC", lat: 4.82, lon: 7.03, served: true },
  { name: "Ibadan", code: "IBA", lat: 7.38, lon: 3.95, served: true },
  { name: "Benin City", code: "BNI", lat: 6.34, lon: 5.62, served: true },
  { name: "Enugu", code: "ENU", lat: 6.46, lon: 7.55, served: true },
  { name: "Kano", code: "KAN", lat: 12.0, lon: 8.52, served: true },
  { name: "Kaduna", code: "KAD", lat: 10.52, lon: 7.43, served: true },
  { name: "Owerri", code: "QOW", lat: 5.48, lon: 7.03, served: true },
  { name: "Warri", code: "QRW", lat: 5.52, lon: 5.75, served: true },
];

export const servedCities = cities.filter((c) => c.served);

export const findCity = (text: string) => {
  const q = text.trim().toLowerCase();
  if (!q) return undefined;
  return cities.find((c) => new RegExp(`\\b${c.name.toLowerCase()}\\b`).test(q));
};

/** Three-letter code for a label: the city's code, or the first letters typed. */
export const placeCode = (text: string) =>
  findCity(text)?.code ?? (text.replace(/[^a-z]/gi, "").slice(0, 3).toUpperCase() || "---");
