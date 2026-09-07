async function classifyActivity(app, title) {

    const prompt = `
You are an activity classifier.

Choose ONLY ONE category from:

Development
Education
Entertainment
Communication
Social
Writing
Research
Finance
Shopping
Gaming
Design
Music
Video
Productivity
Utilities
System
Other

Return ONLY JSON.

Application:
${app}

Window:
${title}
`;

    const response = await fetch("http://127.0.0.1:11434/api/chat", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            model: "llama3:latest",
            messages: [
                {
                    role: "user",
                    content: prompt
                }
            ],
            stream: false
        })
    });

    const data = await response.json();

    console.log(data.message.content);

    const result = JSON.parse(data.message.content);

return result.category;
}

module.exports = {
    classifyActivity
};