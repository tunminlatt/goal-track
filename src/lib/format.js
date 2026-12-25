export const CURRENCIES = {
  MMK: { code: 'MMK', symbol: 'ကျပ်', suffix: true, label: 'ကျပ် (MMK)' },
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

export function formatCompact(n) {
  const abs = Math.abs(n);
  if (abs >= 1_000_000) {
    const v = n / 1_000_000;
    return `${v.toFixed(Math.abs(v) >= 10 ? 0 : 1).replace(/\.0$/, '')}M`;
  }
  if (abs >= 10_000) return `${Math.round(n / 1_000)}K`;
  if (abs >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return formatNum(n);
}
