const fs = require('fs');

function saveEvent(event) {
  let events = [];

  try {
    const data = fs.readFileSync(
      'events.json',
      'utf8'
    );

    if (data.trim()) {
      events = JSON.parse(data);
    }
  } catch {
    events = [];
  }

  events.push(event);

  fs.writeFileSync(
    'events.json',
    JSON.stringify(events, null, 2)
  );
}

module.exports = saveEvent;