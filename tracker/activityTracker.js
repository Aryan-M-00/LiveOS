const activeWin = require('active-win');

function startTracking(onWindowChange) {
  let lastWindow = null;

  setInterval(async () => {
    const activeWindow = await activeWin();

    if (!activeWindow) return;

    const app =
      activeWindow.owner.name;

    const title =
      activeWindow.title;

    if (
      !lastWindow ||
      lastWindow.app !== app ||
      lastWindow.title !== title
    ) {
      lastWindow = { app, title };

      onWindowChange(app, title);
    }

  }, 1000);
}

module.exports = startTracking;