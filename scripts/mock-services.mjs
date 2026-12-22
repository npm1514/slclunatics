// Stand-in for the Ticket Tailor and Resend APIs, for working on the site without keys.
// Run with `npm run dev:mock`. Nothing here ships to production.
import { createServer } from "node:http";
import { sampleEvents } from "../src/lib/sample-events.ts";

const port = Number(process.env.MOCK_PORT || 4010);
createServer(async (request, response) => {
  let body = "";
  for await (const chunk of request) body += chunk;
  const path = new URL(request.url, "http://localhost").pathname;
  const send = (status, data) => {
    response.writeHead(status, { "content-type": "application/json" });
    response.end(JSON.stringify(data));
  };

  if (path === "/v1/events") return send(200, { data: sampleEvents(Math.floor(Date.now() / 1000)), links: { next: null, previous: null } });
  if (path === "/emails" || path === "/contacts") {
    console.log(`[mock resend] ${path} ${body}`);
    return send(200, { id: "mock" });
  }
  send(404, { message: "Not mocked" });
}).listen(port, () => console.log(`Mock Ticket Tailor and Resend on http://localhost:${port}`));
