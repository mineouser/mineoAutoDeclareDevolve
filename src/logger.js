function log(message, extra) {
  const prefix = `[${new Date().toISOString()}]`;
  if (extra === undefined) {
    console.log(prefix, message);
    return;
  }

  console.log(prefix, message, extra);
}

function error(message, extra) {
  const prefix = `[${new Date().toISOString()}]`;
  if (extra === undefined) {
    console.error(prefix, message);
    return;
  }

  console.error(prefix, message, extra);
}

module.exports = {
  log,
  error
};

