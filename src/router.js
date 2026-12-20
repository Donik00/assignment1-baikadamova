const handlers = require('./handlers');
const { sendError } = require('./utils');

function methodNotAllowed(res, allowed) {
  res.setHeader('Allow', allowed);
  sendError(res, 405, 'Method not allowed');
}

async function route(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const parts = url.pathname.split('/').filter(Boolean);
  const method = req.method;

  // /
  if (parts.length === 0) {
    if (method === 'GET') return handlers.getInfo(req, res);
    return methodNotAllowed(res, 'GET');
  }

  // /api/events
  if (parts.length === 2 && parts[0] === 'api' && parts[1] === 'events') {
    if (method === 'GET') return handlers.listEvents(req, res, url);
    if (method === 'POST') return handlers.createEvent(req, res);
    return methodNotAllowed(res, 'GET, POST');
  }

  // /api/events/:id
  if (parts.length === 3 && parts[0] === 'api' && parts[1] === 'events') {
    const id = parts[2];
    if (method === 'GET') return handlers.getEvent(req, res, id);
    if (method === 'PUT') return handlers.replaceEvent(req, res, id);
    if (method === 'PATCH') return handlers.updateEvent(req, res, id);
    if (method === 'DELETE') return handlers.deleteEvent(req, res, id);
    return methodNotAllowed(res, 'GET, PUT, PATCH, DELETE');
  }

  return sendError(res, 404, 'Route not found');
}

module.exports = { route };
