const WebSocket = require("ws");

let currentBrowserContext = null;

const wss = new WebSocket.Server({
    port: 32145
});

console.log("Browser Bridge listening on ws://localhost:32145");

wss.on("connection", (ws) => {
    console.log("Browser extension connected.");

    ws.on("message", (message) => {
        try {
            currentBrowserContext = JSON.parse(message.toString());

            console.log("Browser Context:");
            console.log(currentBrowserContext);
        } catch (err) {
            console.error("Invalid browser data:", err);
        }
    });

    ws.on("close", () => {
        console.log("Browser disconnected.");
    });
});

function getBrowserContext() {
    return currentBrowserContext;
}

module.exports = {
    getBrowserContext
};