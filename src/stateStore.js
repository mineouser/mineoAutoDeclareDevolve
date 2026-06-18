const fs = require("fs");
const path = require("path");
const { stateFile, initialRefreshToken } = require("./config");

const statePath = path.resolve(process.cwd(), stateFile);

function createDefaultState() {
  return {
    accessToken: null,
    idToken: null,
    tokenType: "Bearer",
    refreshToken: initialRefreshToken,
    accessTokenExpiresAt: null,
    lastTokenRefreshAt: null,
    lastDeclareDate: null
  };
}

function loadState() {
  if (!fs.existsSync(statePath)) {
    return createDefaultState();
  }

  try {
    const raw = fs.readFileSync(statePath, "utf8");
    const parsed = JSON.parse(raw);
    const state = {
      ...createDefaultState(),
      ...parsed
    };

    return state;
  } catch (err) {
    throw new Error(`Failed to read state file: ${err.message}`);
  }
}

function saveState(state) {
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2), "utf8");
}

module.exports = {
  loadState,
  saveState,
  statePath
};
