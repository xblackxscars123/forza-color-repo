// Telemetry server cannot run inside a serverless function.
// Serverless functions are ephemeral and cannot bind to ports (WebSocket/UDP).
// This function returns a clear error explaining the limitation.
exports.handler = async (event, context) => {
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: 'Method Not Allowed' }
  }

  return {
    statusCode: 501,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
    body: JSON.stringify({
      error: 'Telemetry server cannot run in a serverless function',
      message:
        'The telemetry WebSocket/UDP server requires a persistent server (e.g. a VPS, Railway, or Fly.io instance). ' +
        'Serverless functions are ephemeral and cannot bind to ports. ' +
        'Deploy the telemetry server as a standalone Node.js service using the `npm run telemetry` script.',
    }),
  }
}