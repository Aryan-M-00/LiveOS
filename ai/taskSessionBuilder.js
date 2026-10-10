class TaskSessionBuilder {
    constructor() {
        this.INTERRUPTION_MAX_DURATION = 5 * 60; // 5 minutes
        this.CONTINUE_THRESHOLD = 55;
    }

    buildSessions(activities = []) {
        if (!activities.length) return [];

        const sessions = [];
        let current = this.createSession(activities[0]);
        let pendingInterruption = null;

        for (let i = 1; i < activities.length; i++) {
            const activity = activities[i];

            // If we buffered a possible interruption,
            // first check whether this activity resumes the previous session.
            if (pendingInterruption) {
                const resumesPrevious = this.belongsToSession(current, activity);

                if (resumesPrevious) {
                    current.interruptions.push(pendingInterruption);
                    current.activities.push(activity);
                    this.updateSessionFingerprint(current, activity);
                    pendingInterruption = null;
                    continue;
                }

                // The buffered activity actually started a new task.
                sessions.push(this.finalizeSession(current));
                current = this.createSession(pendingInterruption);
                pendingInterruption = null;

                const continuesNew = this.belongsToSession(current, activity);

                if (continuesNew) {
                    current.activities.push(activity);
                    this.updateSessionFingerprint(current, activity);
                } else if (this.isTemporaryInterruption(activity)) {
                    pendingInterruption = activity;
                } else {
                    sessions.push(this.finalizeSession(current));
                    current = this.createSession(activity);
                }

                continue;
            }

            const belongs = this.belongsToSession(current, activity);

            if (belongs) {
                current.activities.push(activity);
                this.updateSessionFingerprint(current, activity);
                continue;
            }

            if (this.isTemporaryInterruption(activity)) {
                pendingInterruption = activity;
                continue;
            }

            sessions.push(this.finalizeSession(current));
            current = this.createSession(activity);
        }

        // If the last buffered interruption never resumed,
        // treat it as the start of a new session.
        if (pendingInterruption) {
            sessions.push(this.finalizeSession(current));
            current = this.createSession(pendingInterruption);
        }

        sessions.push(this.finalizeSession(current));

        return sessions;
    }

    createSession(activity) {
        return {
            activities: [activity],
            interruptions: [],
            dominantCategory: activity.category,
            apps: new Set([activity.app]),
            keywords: this.extractKeywords(activity.title),
            startTime: activity.startTime,
            endTime: activity.endTime,
            lastActivity: activity
        };
    }

    finalizeSession(session) {
        return {
            activities: session.activities,
            interruptions: session.interruptions,
            dominantCategory: session.dominantCategory,
            apps: [...session.apps],
            keywords: [...session.keywords],
            startTime: session.startTime,
            endTime: session.endTime
        };
    }

    updateSessionFingerprint(session, activity) {
        session.apps.add(activity.app);

        this.extractKeywords(activity.title).forEach(word =>
            session.keywords.add(word)
        );

        session.endTime = activity.endTime;
        session.lastActivity = activity;
    }

    belongsToSession(session, activity) {
        let score = 0;

        // Same category
        if (activity.category === session.dominantCategory)
            score += 40;

        // Same application
        if (session.apps.has(activity.app))
            score += 10;

        // Small gap between activities
        if (this.isSmallTimeGap(session.lastActivity, activity))
            score += 15;

        // Keyword overlap
        score += this.keywordSimilarity(session.keywords, activity.title) * 35;

        // Common study workflow bonus
        const studyApps = ["ChatGPT", "YouTube", "Chrome", "Browser"];

        const sessionHasStudyApp = [...session.apps].some(app =>
            studyApps.includes(app)
        );

        if (studyApps.includes(activity.app) && sessionHasStudyApp)
            score += 15;

        return score >= this.CONTINUE_THRESHOLD;
    }

    isTemporaryInterruption(activity) {
        return activity.duration <= this.INTERRUPTION_MAX_DURATION;
    }

    isSmallTimeGap(previous, current) {
        if (!previous.endTime || !current.startTime)
            return true;

        const gap =
            (new Date(current.startTime) - new Date(previous.endTime)) / 1000;

        return gap <= 120;
    }

    keywordSimilarity(sessionKeywords, title) {
        const titleWords = this.extractKeywords(title);

        let overlap = 0;

        titleWords.forEach(word => {
            if (sessionKeywords.has(word))
                overlap++;
        });

        return titleWords.size ? overlap / titleWords.size : 0;
    }

    extractKeywords(text = "") {
        const stopWords = new Set([
            "the", "is", "a", "an", "of", "to", "for", "and",
            "in", "on", "what", "how", "with", "by"
        ]);

        return new Set(
            text
                .toLowerCase()
                .replace(/[^\w\s]/g, "")
                .split(/\s+/)
                .filter(word => word.length > 2 && !stopWords.has(word))
        );
    }
}

module.exports = new TaskSessionBuilder();