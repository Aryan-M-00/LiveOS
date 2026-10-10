async function matchSessionsToTasks(sessions, tasks) {

    const prompt = `
You are assigning computer work sessions to the user's existing tasks.

Your job is to either:
1. Assign the session to ONE existing task, OR
2. Reject it by returning task_id: -1.

Important:
- Do NOT choose the "closest" task.
- Do NOT guess.
- If confidence is below 80%, return -1.
- A task must share the same objective or work context as the session.
- Generic similarities (computer use, coding, reading, browsing) are NOT enough.
- Include a confidence score from 0 to 100.
- Only assign a task if confidence is 80 or above.
- Otherwise return task_id: -1.
Examples:

Task: "Research Paper"
Session: "YouTube Node.js tutorial"
→ task_id: -1

Task: "Research Paper"
Session: "Reading IEEE paper on transformer models"
→ assign.

Task: "Presence-AI Project"
Session: "Editing taskMatcher.js"
→ assign.

Task: "Node.js Course"
Session: "Node.js Complete Course on YouTube"
→ assign.

Return this exact JSON format:

{
  "assignments": [
    {
      "session_id": 1,
      "task_id": 3,
      "confidence": 95
    },
    {
      "session_id": 2,
      "task_id": -1,
      "confidence": 20
    }
  ]
}

Tasks:
${JSON.stringify(tasks, null, 2)}

Sessions:
${JSON.stringify(sessions, null, 2)}
`;

    const response = await fetch("http://localhost:11434/api/chat", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            model: "llama3",
            stream: false,
            messages: [
                {
                    role: "user",
                    content: prompt
                }
            ]
        })
    });

    const data = await response.json();

    const text = data.message.content.trim();

    try {
        return JSON.parse(text);
    } catch {

        const start = text.indexOf("{");
        const end = text.lastIndexOf("}");

        if (start === -1 || end === -1) {
            console.error("Raw Llama response:\n", text);
            throw new Error("No JSON found in Llama response.");
        }

        const json = text.slice(start, end + 1);

        try {
            return JSON.parse(json);
        } catch (err) {
            console.error("Raw Llama response:\n", text);
            throw err;
        }
    }
}

module.exports = {
    matchSessionsToTasks
};