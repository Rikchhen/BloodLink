export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export function check(condition, status, message) {
  if (!condition) throw new HttpError(status, message);
}
export function text(value, name, max = 200, min = 1) {
  check(typeof value === 'string' && value.trim().length >= min && value.trim().length <= max,
    400, `${name} must contain ${min}–${max} characters.`);
  return value.trim();
}
export function email(value) {
  const result = text(value, 'Email', 254).toLowerCase();
  check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result), 400, 'Enter a valid email address.');
  return result;
}
export function password(value) {
  check(typeof value === 'string' && value.length >= 8 && value.length <= 128,
    400, 'Password must contain 8–128 characters.');
  return value;
}
export function phone(value) {
  const result = text(value, 'Phone number', 25);
  check(/^\+?[\d ()-]{7,25}$/.test(result), 400, 'Enter a valid phone number.');
  return result;
}
export function accountPhone(value) {
  const result = phone(value).replace(/[ ()-]/g, '');
  const normalized = result.startsWith('+')
    ? result
    : result.startsWith('977') && result.length === 13
      ? `+${result}`
      : result.length === 10
        ? `+977${result}`
        : result;
  check(/^\+[1-9]\d{7,14}$/.test(normalized), 400, 'Enter a valid phone number with country code.');
  return normalized;
}
export function choice(value, values, name) {
  check(values.includes(value), 400, `Choose a valid ${name}.`); return value;
}
export function coordinates(value) {
  check(value?.type === 'Point' && Array.isArray(value.coordinates) && value.coordinates.length === 2,
    400, 'Location must be a Point with longitude and latitude.');
  const [lng, lat] = value.coordinates;
  check(Number.isFinite(lng) && Number.isFinite(lat) && Math.abs(lng) <= 180 && Math.abs(lat) <= 90,
    400, 'Invalid coordinates.');
  return { type: 'Point', coordinates: [lng, lat] };
}
export function profile(body) {
  const dob = text(body.dob, 'Date of birth', 10);
  check(/^\d{4}-\d{2}-\d{2}$/.test(dob) && Number.isFinite(Date.parse(dob)) &&
    new Date(dob).toISOString().slice(0, 10) === dob && Date.parse(dob) <= Date.now() && dob >= '1900-01-01',
    400, 'Enter a valid date of birth.');
  return { fullName: text(body.fullName, 'Full name', 100), email: email(body.email),
    phoneNumber: accountPhone(body.phoneNumber), dob,
    gender: choice(body.gender, ['Male', 'Female', 'Others', 'Other'], 'gender'),
    bloodId: text(body.bloodId, 'Blood group ID', 80),
    healthCondition: body.healthCondition == null ? null : text(body.healthCondition, 'Health condition', 2000, 0),
    ...(body.location == null ? {} : { location: coordinates(body.location) }) };
}
