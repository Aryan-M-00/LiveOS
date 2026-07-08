let socket = null;

let debounceTimer = null;
let lastPayload = null;

function connect() {
    socket = new WebSocket("ws://localhost:32145");

    socket.onopen = () => {
        console.log("Connected to LiveOS");
    };

    socket.onclose = () => {
        console.log("Disconnected");

        socket = null;

        setTimeout(connect, 3000);
    };

    socket.onerror = () => {};
}

connect();

function cleanDomain(hostname) {
    return hostname.replace(/^www\./, "");
}

function cleanTitle(title) {

    return title
        .replace(/\s*-\s*Google Chrome$/i, "")
        .replace(/\s*-\s*Brave$/i, "")
        .replace(/\s*-\s*Microsoft Edge$/i, "")
        .trim();
}

function queueTab(tab) {

    if (!tab || !tab.url)
        return;

    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {

        try {

            const url = new URL(tab.url);

            const payload = {

                browser: "Chrome",

                domain: cleanDomain(url.hostname),

                title: cleanTitle(tab.title),
                timestamp: Date.now()
            };

            // Ignore duplicates
            if (
                lastPayload &&
                JSON.stringify(lastPayload) === JSON.stringify(payload)
            ) {
                return;
            }

            lastPayload = payload;

            console.clear();
            console.log(payload);

            if (
                socket &&
                socket.readyState === WebSocket.OPEN
            ) {
                socket.send(JSON.stringify(payload));
            }

        } catch (err) {

            console.error(err);

        }

    }, 500);
}