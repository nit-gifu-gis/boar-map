export const isJibieDisposal = (disposal?: string | null): boolean => {
  return disposal === '利活用（ジビエ利用）' || disposal === 'ジビエ業者渡し';
};

const toHalfWidthAscii = (value: string): string => {
  return value
    .replace(/[Ａ-Ｚａ-ｚ０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/[ー－―‐]/g, '-');
};

const INDIVIDUAL_ID_HYPHEN_PATTERN = /^[A-Z0-9]*[A-Z][A-Z0-9]*-[0-9]{3}$/;
const INDIVIDUAL_ID_COMPACT_PATTERN = /^[A-Z0-9]*[A-Z][A-Z0-9]*[0-9]{3}$/;

export const normalizeIndividualId = (raw: string): string => {
  const upper = toHalfWidthAscii(raw).trim().toUpperCase();
  if (upper === '') return '';
  if (upper.includes('-')) {
    return upper;
  }
  if (!INDIVIDUAL_ID_COMPACT_PATTERN.test(upper)) {
    return upper;
  }
  return `${upper.slice(0, -3)}-${upper.slice(-3)}`;
};

export const validateIndividualId = (raw: string): string | null => {
  const upper = toHalfWidthAscii(raw).trim().toUpperCase();
  if (upper === '') return null;

  const isValid = upper.includes('-')
    ? INDIVIDUAL_ID_HYPHEN_PATTERN.test(upper)
    : INDIVIDUAL_ID_COMPACT_PATTERN.test(upper);

  if (!isValid) {
    return '個体管理番号の形式が正しくありません。（例: A126-001 または A126001）';
  }
  return null;
};
