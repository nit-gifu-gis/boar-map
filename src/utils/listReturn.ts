export type ListReturnOrigin = 'search' | 'recent';

interface ListReturnState {
  status: 'editing' | 'returning';
  origin: ListReturnOrigin;
}

const STORAGE_KEY = 'fromList';

const readState = (): ListReturnState | null => {
  if (typeof window === 'undefined') return null;

  const raw = window.sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  // 旧形式 ('1' / '2') との互換性維持
  if (raw === '1') {
    return { status: 'editing', origin: 'search' };
  }
  if (raw === '2') {
    return { status: 'returning', origin: 'search' };
  }

  try {
    const parsed = JSON.parse(raw) as Partial<ListReturnState>;
    if (
      (parsed.status === 'editing' || parsed.status === 'returning') &&
      (parsed.origin === 'search' || parsed.origin === 'recent')
    ) {
      return { status: parsed.status, origin: parsed.origin };
    }
  } catch {
    return null;
  }

  return null;
};

const writeState = (state: ListReturnState) => {
  if (typeof window === 'undefined') return;
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

export const markEditingFromList = (origin: ListReturnOrigin = 'search') => {
  writeState({ status: 'editing', origin });
};

export const isEditingFromList = (): boolean => {
  return readState()?.status === 'editing';
};

export const prepareReturnToList = (): boolean => {
  const state = readState();
  if (state?.status !== 'editing') return false;
  writeState({ status: 'returning', origin: state.origin });
  return true;
};

export const consumeReturnToListOrigin = (): ListReturnOrigin | null => {
  const state = readState();
  if (state?.status !== 'returning') return null;
  window.sessionStorage.removeItem(STORAGE_KEY);
  return state.origin;
};

export const clearListReturnState = () => {
  if (typeof window === 'undefined') return;
  window.sessionStorage.removeItem(STORAGE_KEY);
};
