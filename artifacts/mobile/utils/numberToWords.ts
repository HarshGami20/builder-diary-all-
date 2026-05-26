const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
  "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
  "Seventeen", "Eighteen", "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function twoDigits(n: number): string {
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return TENS[t] + (o ? " " + ONES[o] : "");
}

function threeDigits(n: number): string {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  let s = "";
  if (h) s += ONES[h] + " Hundred";
  if (rest) s += (s ? " " : "") + twoDigits(rest);
  return s;
}

export function numberToIndianWords(num: number): string {
  if (!isFinite(num) || isNaN(num)) return "";
  if (num === 0) return "Zero Rupees";

  const isNeg = num < 0;
  const abs = Math.abs(num);
  const rupees = Math.floor(abs);
  const paise = Math.round((abs - rupees) * 100);

  let words = "";

  if (rupees > 0) {
    let rem = rupees;
    const crore = Math.floor(rem / 10000000);
    rem = rem % 10000000;
    const lakh = Math.floor(rem / 100000);
    rem = rem % 100000;
    const thousand = Math.floor(rem / 1000);
    const hundred = rem % 1000;

    if (crore >= 100) {
      const hundredCrore = Math.floor(crore / 100);
      const restCrore = crore % 100;
      words += twoDigits(hundredCrore) + " Hundred ";
      if (restCrore) words += twoDigits(restCrore) + " ";
      words += "Crore ";
    } else if (crore > 0) {
      words += twoDigits(crore) + " Crore ";
    }
    if (lakh) words += twoDigits(lakh) + " Lakh ";
    if (thousand) words += twoDigits(thousand) + " Thousand ";
    if (hundred) words += threeDigits(hundred) + " ";
    words = words.trim() + " Rupees";
  }

  if (paise > 0) {
    words += (rupees > 0 ? " and " : "") + twoDigits(paise) + " Paise";
  }

  return (isNeg ? "Negative " : "") + words;
}

export function amountInWords(input: string): string {
  if (!input || !input.trim()) return "";
  const n = parseFloat(input);
  if (!isFinite(n) || isNaN(n)) return "";
  return numberToIndianWords(n);
}

export function isValidPhone(input: string): boolean {
  if (!input) return true;
  const digits = input.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

export function telHref(phone: string): string {
  const cleaned = phone.replace(/[^+\d]/g, "");
  return `tel:${cleaned}`;
}
