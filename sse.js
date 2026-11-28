/**
 * Server-Sent Events (SSE) real-time hub for DineFlow.
 * Broadcasts live order, menu, and reservation updates to connected
 * customer trackers, Kitchen Display Systems, and Admin dashboards.
 */

const clients = new Set();
let nextClientId = 1;

function formatSseMessage(eventName, payload) {
  return `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
}

export function addSseClient(req, res, { role = "customer", orderNumber = null } = {}) {
  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no"
  });

  if (typeof res.flushHeaders === "function") {
    res.flushHeaders();
  }

  const client = {
    id: nextClientId++,
    role,
    orderNumber: orderNumber ? String(orderNumber).toUpperCase() : null,
    res
  };

  clients.add(client);

  res.write(
    formatSseMessage("connected", {
      clientId: client.id,
      role: client.role,
      connectedClients: clients.size,
      timestamp: new Date().toISOString()
    })
  );

  const heartbeat = setInterval(() => {
    try {
      res.write(`: ping ${Date.now()}\n\n`);
    } catch {
      cleanup();
    }
  }, 25000);

  const cleanup = () => {
    clearInterval(heartbeat);
    clients.delete(client);
  };

  req.on("close", cleanup);
  req.on("error", cleanup);

  return client;
}

export function broadcastEvent(eventName, payload, { targetOrderNumber = null } = {}) {
  const message = formatSseMessage(eventName, {
    ...payload,
    timestamp: new Date().toISOString()
  });

  for (const client of clients) {
    // Customer order-specific streams still receive menu/kitchen status updates,
    // and only order events matching their orderNumber (or all if unspecified).
    if (
      targetOrderNumber &&
      client.role === "customer" &&
      client.orderNumber &&
      client.orderNumber !== String(targetOrderNumber).toUpperCase()
    ) {
      continue;
    }

    try {
      client.res.write(message);
    } catch {
      clients.delete(client);
    }
  }
}

export function getConnectedClientStats() {
  let customer = 0;
  let kitchen = 0;
  let admin = 0;

  for (const client of clients) {
    if (client.role === "kitchen") kitchen += 1;
    else if (client.role === "admin") admin += 1;
    else customer += 1;
  }

  return {
    total: clients.size,
    customer,
    kitchen,
    admin
  };
}
