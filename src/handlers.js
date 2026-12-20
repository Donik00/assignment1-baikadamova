const crypto = require('crypto');
const { readAll, writeAll } = require('./storage');
const { sendJson, sendError, parseBody } = require('./utils');
const { validateEvent, pickFields } = require('./validate');

function getInfo(req, res) {
  sendJson(res, 200, {
    name: 'Sabira Baikadamova',
    group: 'SE-2533',
    variant: 5,
    resource: 'events',
    endpoints: [
      'GET /',
      'GET /api/events',
      'GET /api/events?city=<value>',
      'GET /api/events/:id',
      'POST /api/events',
      'PUT /api/events/:id',
      'PATCH /api/events/:id',
      'DELETE /api/events/:id',
    ],
  });
}

async function listEvents(req, res, url) {
  const events = await readAll();
  const city = url.searchParams.get('city');

  let result = events;
  if (city !== null) {
    result = events.filter(
      (e) => typeof e.city === 'string' && e.city.toLowerCase() === city.toLowerCase()
    );
  }

  sendJson(res, 200, { count: result.length, data: result });
}

async function getEvent(req, res, id) {
  const events = await readAll();
  const event = events.find((e) => e.id === id);

  if (!event) {
    return sendError(res, 404, 'Event not found');
  }

  sendJson(res, 200, { data: event });
}

async function createEvent(req, res) {
  const body = await parseBody(req);
  const errors = validateEvent(body);
  if (errors.length > 0) {
    return sendError(res, 400, 'Validation failed', errors);
  }

  const now = new Date().toISOString();
  const event = {
    id: crypto.randomUUID(),
    ...pickFields(body),
    createdAt: now,
    updatedAt: now,
  };

  const events = await readAll();
  events.push(event);
  await writeAll(events);

  sendJson(res, 201, { data: event }, { Location: `/api/events/${event.id}` });
}

async function replaceEvent(req, res, id) {
  const events = await readAll();
  const index = events.findIndex((e) => e.id === id);
  if (index === -1) {
    return sendError(res, 404, 'Event not found');
  }

  const body = await parseBody(req);
  const errors = validateEvent(body);
  if (errors.length > 0) {
    return sendError(res, 400, 'Validation failed', errors);
  }

  const old = events[index];
  const event = {
    id: old.id,
    ...pickFields(body),
    createdAt: old.createdAt,
    updatedAt: new Date().toISOString(),
  };

  events[index] = event;
  await writeAll(events);

  sendJson(res, 200, { data: event });
}

async function updateEvent(req, res, id) {
  const events = await readAll();
  const index = events.findIndex((e) => e.id === id);
  if (index === -1) {
    return sendError(res, 404, 'Event not found');
  }

  const body = await parseBody(req);
  const errors = validateEvent(body, true);
  if (errors.length > 0) {
    return sendError(res, 400, 'Validation failed', errors);
  }

  const event = {
    ...events[index],
    ...pickFields(body),
    updatedAt: new Date().toISOString(),
  };

  events[index] = event;
  await writeAll(events);

  sendJson(res, 200, { data: event });
}

async function deleteEvent(req, res, id) {
  const events = await readAll();
  const index = events.findIndex((e) => e.id === id);
  if (index === -1) {
    return sendError(res, 404, 'Event not found');
  }

  events.splice(index, 1);
  await writeAll(events);

  sendJson(res, 204);
}

module.exports = {
  getInfo,
  listEvents,
  getEvent,
  createEvent,
  replaceEvent,
  updateEvent,
  deleteEvent,
};
