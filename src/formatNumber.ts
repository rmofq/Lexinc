const SCIENTIFIC_NOTATION_THRESHOLD = 1_000_000_000;

interface ScientificValue {
  mantissa?: number;
  exponent?: number;
  toNumber?: () => number;
}

export function formatNumber(value: unknown): string {
  if (typeof value === "number") return formatFiniteNumber(value);

  if (value && typeof value === "object") {
    const scientific = value as ScientificValue;
    if (
      typeof scientific.mantissa === "number" &&
      typeof scientific.exponent === "number" &&
      scientific.exponent >= 9
    ) {
      return formatEngineering(scientific.mantissa, scientific.exponent);
    }
    if (typeof scientific.toNumber === "function") {
      return formatFiniteNumber(scientific.toNumber());
    }
  }

  return formatFiniteNumber(Number(value));
}

function formatFiniteNumber(value: number): string {
  if (Number.isNaN(value)) return "0";
  if (!Number.isFinite(value)) return value < 0 ? "-∞" : "∞";
  if (Math.abs(value) < SCIENTIFIC_NOTATION_THRESHOLD) {
    return Math.round(value).toLocaleString("en-US");
  }

  const exponent = Math.floor(Math.log10(Math.abs(value)) / 3) * 3;
  return formatEngineering(value / 10 ** exponent, exponent);
}

function formatEngineering(mantissa: number, exponent: number): string {
  const sign = mantissa < 0 ? "-" : "";
  let coefficient = Math.round(Math.abs(mantissa) * 10 ** (exponent % 3) * 10) / 10;
  let engineeringExponent = exponent - (exponent % 3);

  if (coefficient >= 1000) {
    coefficient /= 1000;
    engineeringExponent += 3;
  }

  const formattedCoefficient = Number(coefficient.toFixed(1)).toString();
  return `${sign}${formattedCoefficient}x10^${engineeringExponent}`;
}
