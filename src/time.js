const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

function toJstDateParts(date = new Date()) {
  const shifted = new Date(date.getTime() + JST_OFFSET_MS);

  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    second: shifted.getUTCSeconds()
  };
}

function jstDateKey(date = new Date()) {
  const { year, month, day } = toJstDateParts(date);
  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

function jstDateAt(year, month, day, hour, minute = 0) {
  return new Date(Date.UTC(year, month - 1, day, hour - 9, minute, 0, 0));
}

function nextDeclareTime(hour, minute, now = new Date()) {
  const parts = toJstDateParts(now);
  const todayTarget = jstDateAt(parts.year, parts.month, parts.day, hour, minute);

  if (now < todayTarget) {
    return todayTarget;
  }

  return jstDateAt(parts.year, parts.month, parts.day + 1, hour, minute);
}

function isWithinDeclareWindow(now = new Date(), hour = 5) {
  const parts = toJstDateParts(now);
  return parts.hour === hour;
}

module.exports = {
  jstDateKey,
  nextDeclareTime,
  isWithinDeclareWindow
};

