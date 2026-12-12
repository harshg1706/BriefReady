/**
 * Sanitizes incoming strings against control characters / null bytes
 * while preserving the client's exact wording and punctuation.
 */
export function cleanTextValue(str) {
  if (typeof str !== 'string') return str;
  // Remove null bytes and non-printable ASCII control chars except \n, \r, \t
  return str.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
}

function sanitizeRecursive(value) {
  if (typeof value === 'string') {
    return cleanTextValue(value);
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeRecursive);
  }
  if (value && typeof value === 'object') {
    const cleanObj = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.')) continue;
      cleanObj[key] = sanitizeRecursive(val);
    }
    return cleanObj;
  }
  return value;
}

export function sanitizeInput(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeRecursive(req.body);
  }
  next();
}
