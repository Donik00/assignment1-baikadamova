const http = require('http');
const { route } = require('./router');
const { HttpError, sendError } = require('./utils');

const PORT = process.env.PORT || 3000;

function logRequest(req, res) {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`
    );
  });
}

const server = http.createServer(async (req, res) => {
  logRequest(req, res);

  try {
    await route(req, res);
  } catch (err) {
    if (res.headersSent) return;

    if (err instanceof HttpError) {
      return sendError(res, err.status, err.message);
    }

    console.error(err);
    sendError(res, 500, 'Internal server error');
  }
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
