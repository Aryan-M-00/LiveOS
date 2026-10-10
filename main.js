const { getBrowserContext } = require("./browser/browserBridge");
const { classifyActivity } = require("./ai/categorizer");
const { app, BrowserWindow, ipcMain } = require("electron");
const activeWin = require("active-win");
const path = require("path");
const {
    enqueueSession,
    retryUnmatchedSessions
} = require("./ai/taskMatcher");
const {
    saveSession,
    getSessions
} = require("./database/sessionRepository");

const {
    getTasks,
    createTask,
    updateTask,
    deleteTask,
    getTaskSteps,
    createTaskStep,
    updateTaskStep,
    deleteTaskStep,
    reorderTaskSteps,
    getConstraints,
    createConstraint,
    updateConstraint,
    deleteConstraint,
    getEnergyPreferences,
    saveEnergyPreferences
} = require("./database/planningRepository");

let win = null;
let currentSession = null;

function createWindow() {
    win = new BrowserWindow({
        width: 1100,
        height: 750,
        minWidth: 900,
        minHeight: 600,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    win.loadURL("http://localhost:5173");
}

function categorize(appName, title) {

    const text = `${appName} ${title}`.toLowerCase();

    if (
        text.includes("code") ||
        text.includes("cursor") ||
        text.includes("terminal")
    ) {
        return "Development";
    }

    if (
        text.includes("youtube") ||
        text.includes("udemy") ||
        text.includes("coursera") ||
        text.includes("documentation")
    ) {
        return "Education";
    }

    if (
        text.includes("instagram") ||
        text.includes("discord") ||
        text.includes("twitter") ||
        text.includes("whatsapp")
    ) {
        return "Social Media";
    }

    if (
        text.includes("spotify") ||
        text.includes("netflix") ||
        text.includes("game")
    ) {
        return "Entertainment";
    }

    return "Other";
}

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
function getCurrentTitle(activeWindow) {
    const browserContext = getBrowserContext();

    if (
        (
            activeWindow.owner.name === "Google Chrome" ||
            activeWindow.owner.name === "Brave Browser" ||
            activeWindow.owner.name === "Microsoft Edge"
        ) &&
        browserContext
    ) {
        return `${browserContext.domain} - ${browserContext.title}`;
    }

    return activeWindow.title;
}
async function trackActivity() {

    while (true) {

        const activeWindow = await activeWin();
        const browserContext = getBrowserContext();
        if (!activeWindow) {
            await delay(1000);
            continue;
        }

        const appName = activeWindow.owner.name;
        const title = getCurrentTitle(activeWindow);

        // Update frontend
        if (win && !win.isDestroyed()) {
            win.webContents.send("current-activity", {
                app: appName,
                title: title
            });
        }

        // Ignore LiveOS itself
        if (
            appName === "Electron" &&
            (
                title === "frontend" ||
                title.toLowerCase().includes("presence")
            )
        ) {
            await delay(1000);
            continue;
        }

        // First session
        if (!currentSession) {
            currentSession = {
                app: appName,
                title: title,
                category: categorize(appName, title),
                startTime: new Date().toISOString()
            };

            await delay(1000);
            continue;
        }

        const changed =
            currentSession.app !== appName ||
            currentSession.title !== title;

        if (changed) {

console.log(
    `[${new Date().toLocaleTimeString()}] ${appName} | ${title}`
);
            const end = new Date();

            currentSession.endTime = end.toISOString();

            currentSession.duration = Math.floor(
                (end - new Date(currentSession.startTime)) / 1000
            );

            console.log("Saving:", currentSession);
            console.log("Saving session:", currentSession.title);
            try {
            const saved = await saveSession(currentSession);

            enqueueSession({
            ...currentSession,
            id: saved.id
            }); 

            } catch (err) {
            console.error("Task matching failed:", err);
            }

            currentSession = {
                app: appName,
                title: title,
                category: categorize(appName, title),
                startTime: new Date().toISOString()
            };
        }

        await delay(1000);
    }
}

app.whenReady().then(async () => {




    ipcMain.handle("get-sessions", async () => {
        return await getSessions();
    });

    ipcMain.handle("get-tasks", () => getTasks());
    ipcMain.handle("create-task", async (_, task) => {
    const createdTask = await createTask(task);

    await retryUnmatchedSessions();

    return createdTask;
});
    ipcMain.handle("update-task", (_, id, task) => updateTask(id, task));
    ipcMain.handle("delete-task", (_, id) => deleteTask(id));

    ipcMain.handle("get-task-steps", (_, taskId) => getTaskSteps(taskId));
    ipcMain.handle("create-task-step", (_, taskId, title) =>
        createTaskStep(taskId, title)
    );
    ipcMain.handle("update-task-step", (_, id, updates) =>
        updateTaskStep(id, updates)
    );
    ipcMain.handle("delete-task-step", (_, id) => deleteTaskStep(id));
    ipcMain.handle("reorder-task-steps", (_, taskId, orderedIds) =>
        reorderTaskSteps(taskId, orderedIds)
    );

    ipcMain.handle("get-constraints", () => getConstraints());
    ipcMain.handle("create-constraint", (_, constraint) =>
        createConstraint(constraint)
    );
    ipcMain.handle("update-constraint", (_, id, constraint) =>
        updateConstraint(id, constraint)
    );
    ipcMain.handle("delete-constraint", (_, id) => deleteConstraint(id));

    ipcMain.handle("get-energy-preferences", () => getEnergyPreferences());
    ipcMain.handle("save-energy-preferences", (_, preferences) =>
        saveEnergyPreferences(preferences)
    );
        createWindow();
        trackActivity();
    ////////////////
    //////
    // Run once shortly after startup

    
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});