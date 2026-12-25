export const cleanInt = (v, maxDigits = 12) => v.replace(/[^\d]/g, '').slice(0, maxDigits);

export const cleanDec = (v, intDigits = 2, decDigits = 2) => {
  const s = v.replace(/[^\d.]/g, '');
  const i = s.indexOf('.');
  const intPart = (i === -1 ? s : s.slice(0, i)).slice(0, intDigits).replace(/^0+(?=\d)/, '');
  if (i === -1) return intPart;
  return `${intPart}.${s.slice(i + 1).replace(/\./g, '').slice(0, decDigits)}`;
};
