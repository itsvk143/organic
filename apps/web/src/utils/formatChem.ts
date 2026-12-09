const SUB_MAP: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
};

/**
 * Formats chemical formulas with Unicode subscripts (e.g., H2O -> H₂O, CH3 -> CH₃).
 */
export function formatChem(text: string): string {
  return text.replace(/([A-Za-z)\]])(\d+)/g, (_, prefix: string, digits: string) => {
    const sub = digits
      .split('')
      .map((d) => SUB_MAP[d] ?? d)
      .join('');
    return `${prefix}${sub}`;
  });
}
