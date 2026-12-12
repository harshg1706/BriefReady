const DEVICE_ID_KEY = 'briefready_device_id';

const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(value) {
  return typeof value === 'string' && UUID_V4_REGEX.test(value);
}

export function generateUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const rand = Math.floor(Math.random() * 16);
    const val = char === 'x' ? rand : (rand & 0x3) | 0x8;
    return val.toString(16);
  });
}

/**
 * Returns the persistent anonymous deviceId for this browser.
 * Note: Per-device isolation is NOT user authentication or security.
 */
export function getDeviceId() {
  try {
    const existing = localStorage.getItem(DEVICE_ID_KEY);
    if (isValidUuid(existing)) {
      return existing;
    }
    const freshId = generateUuid();
    localStorage.setItem(DEVICE_ID_KEY, freshId);
    return freshId;
  } catch {
    return generateUuid();
  }
}

export function resetDeviceId() {
  const freshId = generateUuid();
  try {
    localStorage.setItem(DEVICE_ID_KEY, freshId);
  } catch {
    // Ignore storage quota errors
  }
  return freshId;
}
