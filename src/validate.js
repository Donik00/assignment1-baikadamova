const FIELDS = ['title', 'city', 'date', 'capacity'];
const REQUIRED = ['title', 'city', 'date'];

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const rules = {
  title: (v) => (typeof v === 'string' && v.trim() !== '' ? null : 'title must be a non-empty string'),
  city: (v) => (typeof v === 'string' && v.trim() !== '' ? null : 'city must be a non-empty string'),
  date: (v) => (isValidDate(v) ? null : 'date must be a valid date in format YYYY-MM-DD'),
  capacity: (v) => (Number.isInteger(v) && v > 0 ? null : 'capacity must be an integer greater than 0'),
};

// partial = false for POST and PUT (all required fields must be present)
// partial = true for PATCH (only the fields that were sent are checked)
function validateEvent(body, partial = false) {
  const errors = [];

  for (const field of FIELDS) {
    if (body[field] === undefined) {
      if (!partial && REQUIRED.includes(field)) {
        errors.push(`${field} is required`);
      }
      continue;
    }
    const error = rules[field](body[field]);
    if (error) errors.push(error);
  }

  return errors;
}

// keeps only the fields of our variant; id, createdAt, updatedAt and unknown fields are dropped
function pickFields(body) {
  const result = {};
  for (const field of FIELDS) {
    if (body[field] !== undefined) result[field] = body[field];
  }
  return result;
}

module.exports = { validateEvent, pickFields };
