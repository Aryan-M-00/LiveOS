function createEvent(type, app, title) {
  return {
    timestamp: Date.now(),
    event_type: type,
    app_name: app,
    window_title: title,
  };
}

module.exports = createEvent;