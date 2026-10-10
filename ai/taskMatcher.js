const sessionRepository = require("../database/sessionRepository");
const taskRepository = require("../database/taskRepository");
const llmService = require("./llmService");

const pendingSessions = [];
let isClassifying = false;

function enqueueSession(session) {
    pendingSessions.push(session);
    processQueue();
}

async function processQueue() {

    if (isClassifying || pendingSessions.length === 0) {
        return;
    }

    isClassifying = true;

    try {

        while (pendingSessions.length > 0) {

            const session = pendingSessions.shift();

            const tasks = await taskRepository.getAllTasks();

            console.log(
                `Classifying session ${session.id}: ${session.title}`
            );

            const result = await llmService.matchSessionsToTasks(
                [session],
                tasks
            );

            console.log("Llama response:", result);

            if (!result.assignments?.length) {
                continue;
            }

            const assignment = result.assignments.find(
    a => a.session_id === session.id
);

if (!assignment) continue;

const taskId = assignment.confidence >= 80
    ? assignment.task_id
    : -1;

const finalTaskId =
    assignment.confidence >= 80
        ? assignment.task_id
        : -1;

await sessionRepository.assignTask(
    session.id,
    finalTaskId
);

console.log(
    `Assigned session ${session.id} → task ${finalTaskId} (confidence: ${assignment.confidence})`
);
        }

    } catch (err) {
        console.error("Task matching failed:", err);
    } finally {
        isClassifying = false;

        if (pendingSessions.length > 0) {
            processQueue();
        }
    }
}

async function retryUnmatchedSessions() {

    if (isClassifying) {
        console.log("Classifier busy. Retry skipped.");
        return;
    }

    isClassifying = true;

    try {

        const sessions = await sessionRepository.getUnmatchedSessions();

        if (!sessions.length) {
            return;
        }

        const tasks = await taskRepository.getAllTasks();

        const result = await llmService.matchSessionsToTasks(
            sessions,
            tasks
        );

        if (!result.assignments?.length) {
            return;
        }

        for (const assignment of result.assignments) {
            await sessionRepository.assignTask(
                assignment.session_id,
                assignment.task_id
            );
        }

    } finally {
        isClassifying = false;
    }
}

module.exports = {
    enqueueSession,
    retryUnmatchedSessions
};