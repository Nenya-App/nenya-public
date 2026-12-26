// "Turn this off on this device": a parent can switch the writing helper off in this browser. One small flag in the device's storage, nothing about the person.
// It is not a lock and not a parental control: clearing the browser's data (or using another browser or device) turns the helper back on, and the parents' page says so.

export const HELPER_OFF_KEY = 'nenya.helper.off.v1';

type Store = Pick<Storage, 'getItem' | 'setItem'>;

export function helperIsOff(store: Store | null): boolean {
  try {
    return store?.getItem(HELPER_OFF_KEY) === '1';
  } catch {
    return false;
  }
}

/** True when the flag was saved; false when this browser would not keep it. */
export function turnHelperOff(store: Store | null): boolean {
  try {
    if (!store) return false;
    store.setItem(HELPER_OFF_KEY, '1');
    return true;
  } catch {
    return false;
  }
}
