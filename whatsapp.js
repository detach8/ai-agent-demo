import { runAgent } from "./agent.js";
import qrcode from "qrcode-terminal";
import wweb from "whatsapp-web.js";
const { Client, LocalAuth } = wweb;

// Add your allowed numbers here in the format [number]@c.us e.g. 1234567890@c.us
const ALLOW_LIST = [""];

const client = new Client({
  deviceName: "Agent Lee",
  authStrategy: new LocalAuth(),
});

client.on("qr", (qr) => {
  qrcode.generate(qr, { small: true });
});

client.on("ready", () => {
  console.log("Client is ready!");
});

client.on("message", async (message) => {
  if (!ALLOW_LIST.includes(message.from)) {
    console.log(`Ignoring message from ${message.from} as it's not in the ALLOW_LIST.`);
    return;
  }

  if (message.body.length > 0) {
    console.log("Received message from", message.from, ":", message.body);
    const result = await runAgent(message.body);
    console.log("Agent response:", result);
    message.reply(result);
  }
});

client.initialize();
