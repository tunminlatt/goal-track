export const CURRENCIES = {
  MMK: { code: 'MMK', symbol: 'Ks', suffix: true, label: 'Ks (MMK)' },
  THB: { code: 'THB', symbol: '฿', suffix: false, label: '฿ (THB)' },
  USD: { code: 'USD', symbol: '$', suffix: false, label: '$ (USD)' },
  SGD: { code: 'SGD', symbol: 'S$', suffix: false, label: 'S$ (SGD)' },
  MYR: { code: 'MYR', symbol: 'RM', suffix: false, label: 'RM (MYR)' },
};

export const CURRENCY_LIST = Object.values(CURRENCIES);

const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

export function currencyOf(code) {
  return CURRENCIES[code] || CURRENCIES.MMK;
}

export function formatNum(n) {
  return nf.format(Math.round(n));
}

export function formatMoney(n, currency = 'MMK') {
  const c = currencyOf(currency);
  const num = formatNum(n);
  return c.suffix ? `${num} ${c.symbol}` : `${c.symbol}${num}`;
}

const trimZeros = (v, digits) =>
  v.toFixed(digits).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');

export function formatCompact(n) {
  if (!Number.isFinite(n)) return n > 0 ? '∞' : n < 0 ? '-∞' : '0';
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1e18) return `${sign}${abs.toExponential(1).replace('e+', 'e')}`;
  const big = [
    [1e15, 'Q'],
    [1e12, 'T'],
    [1e9, 'B'],
    [1e6, 'M'],
  ];
  for (const [base, unit] of big) {
    if (abs >= base) {
      const v = abs / base;
      return `${sign}${trimZeros(v, v >= 100 ? 0 : v >= 10 ? 1 : 2)}${unit}`;
    }
  }
  if (abs >= 10_000) return `${sign}${Math.round(abs / 1_000)}K`;
  if (abs >= 1_000) return `${sign}${trimZeros(abs / 1_000, 1)}K`;
  return formatNum(n);
}

export function formatCompactMoney(n, currency = 'MMK') {
  const c = currencyOf(currency);
  const num = formatCompact(n);
  return c.suffix ? `${num} ${c.symbol}` : `${c.symbol}${num}`;
}

export function formatSmartMoney(n, currency = 'MMK') {
  return Math.abs(n) >= 1_000_000 ? formatCompactMoney(n, currency) : formatMoney(n, currency);
}

export function formatRate(r) {
  return trimZeros(Number(r) || 0, 2);
}
