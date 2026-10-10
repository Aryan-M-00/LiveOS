const builder = require("./ai/taskSessionBuilder");

const activities = [
    {
        app: "ChatGPT",
        title: "What is gradient descent",
        category: "Education",
        duration: 300
    },
    {
        app: "YouTube",
        title: "CS229 Lecture 3",
        category: "Education",
        duration: 1200
    },
    {
        app: "YouTube",
        title: "Good Riddance Green Day",
        category: "Entertainment",
        duration: 240
    },
    {
        app: "YouTube",
        title: "CS229 Lecture 4",
        category: "Education",
        duration: 1500
    }
];

(async () => {
    const sessions = await builder.buildSessions(activities);
    console.log(JSON.stringify(sessions, null, 2));
})();