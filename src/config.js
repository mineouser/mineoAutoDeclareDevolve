const INITIAL_REFRESH_TOKEN = "";

module.exports = {
  timezone: "Asia/Tokyo",
  declareUrl: "https://api.eonet.jp/mineo/v1/declare_devolve",
  tokenUrl: "https://login.eonet.jp/oidc/v1/token",
  declareHeaders: {
    aid: "F9AA6914-9DDD-4AB8-907C-9A90252F80D6",
    appId: "MineoApp",
    appVersion: "2.25.02"
  },
  custId: "",
  clientId: "100064798",
  initialRefreshToken: process.env.MINEO_REFRESH_TOKEN || INITIAL_REFRESH_TOKEN,
  refreshIntervalMs: 12 * 60 * 60 * 1000,
  accessTokenTtlMs: 24 * 60 * 60 * 1000,
  declareHourJst: 5,
  declareMinuteJst: 0,
  stateFile: "state.json"
};

