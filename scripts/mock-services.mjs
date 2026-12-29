// Stand-in for the Ticket Tailor API and Gmail, for working on the site without keys.
// Run with `npm run dev:mock`. Nothing here ships to production.
import { createServer } from "node:http";
import { createServer as createMailServer } from "node:net";
import { sampleEvents } from "../src/lib/sample-events.ts";

const port = Number(process.env.MOCK_PORT || 4010);
createServer((request, response) => {
  const path = new URL(request.url, "http://localhost").pathname;
  const send = (status, data) => {
    response.writeHead(status, { "content-type": "application/json" });
    response.end(JSON.stringify(data));
  };

  if (path === "/v1/events") return send(200, { data: sampleEvents(Math.floor(Date.now() / 1000)), links: { next: null, previous: null } });
  send(404, { message: "Not mocked" });
}).listen(port, () => console.log(`Mock Ticket Tailor on http://localhost:${port}`));

// Just enough of a mail server to accept a message and print it.
const mailPort = Number(process.env.MOCK_SMTP_PORT || 4011);
createMailServer((socket) => {
  let buffer = "";
  let message = null;
  const reply = (line) => socket.write(`${line}\r\n`);
  socket.on("error", () => {});
  reply("220 mock");
  socket.on("data", (chunk) => {
    buffer += chunk;
    for (let end; (end = buffer.indexOf("\r\n")) >= 0; ) {
      const line = buffer.slice(0, end);
      buffer = buffer.slice(end + 2);
      if (message) {
        if (line !== ".") {
          message.push(line);
          continue;
        }
        console.log(`[mock mail]\n${message.join("\n")}\n`);
        message = null;
        reply("250 Accepted");
      } else if (/^DATA/i.test(line)) {
        message = [];
        reply("354 Go ahead");
      } else if (/^QUIT/i.test(line)) {
        reply("221 Bye");
        socket.end();
      } else {
        reply("250 OK");
      }
    }
  });
}).listen(mailPort, () => console.log(`Mock mail server on port ${mailPort}`));
