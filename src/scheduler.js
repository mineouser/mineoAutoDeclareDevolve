const {
  refreshIntervalMs,
  declareHourJst,
  declareMinuteJst
} = require("./config");
const { loadState, saveState } = require("./stateStore");
const { refreshAccessToken, declareDevolve } = require("./mineoClient");
const { jstDateKey, nextDeclareTime, isWithinDeclareWindow } = require("./time");
const logger = require("./logger");

class MineoScheduler {
  constructor(options = {}) {
    this.dryRun = Boolean(options.dryRun);
    this.declareTimer = null;
    this.refreshTimer = null;
    this.state = loadState();
  }

  async start() {
    await this.ensureFreshToken();
    await this.runDeclareIfNeededOnStartup();
    this.scheduleNextDeclare();
    this.scheduleNextRefresh();
  }

  async runOnce() {
    await this.ensureFreshToken(true);
    await this.runDeclare(true);
  }

  async ensureFreshToken(force = false) {
    const refreshDueAt = this.state.lastTokenRefreshAt
      ? new Date(this.state.lastTokenRefreshAt).getTime() + refreshIntervalMs
      : 0;
    const expiresAt = this.state.accessTokenExpiresAt
      ? new Date(this.state.accessTokenExpiresAt).getTime()
      : 0;
    const now = Date.now();

    if (!force && this.state.idToken && now < refreshDueAt && now < expiresAt) {
      return this.state.idToken;
    }

    logger.log("Refreshing Mineo access token");

    try {
      const result = await refreshAccessToken(this.state.refreshToken, this.dryRun);

      this.state.accessToken = result.accessToken;
      this.state.idToken = result.idToken;
      this.state.tokenType = result.tokenType;
      this.state.refreshToken = result.refreshToken;
      this.state.accessTokenExpiresAt = result.expiresAt;
      this.state.lastTokenRefreshAt = new Date().toISOString();
      if (!this.dryRun) {
        saveState(this.state);
      }

      logger.log("Token refresh succeeded");
      return this.state.idToken || this.state.accessToken;
    } catch (err) {
      logger.error("Token refresh failed", err.message);
      throw err;
    }
  }

  async runDeclare(force = false) {
    const today = jstDateKey();

    if (!force && this.state.lastDeclareDate === today) {
      logger.log("Today's declare_devolve request has already been sent");
      return;
    }

    const authToken = await this.ensureFreshToken();
    logger.log("Sending declare_devolve request");

    try {
      const result = await declareDevolve(
        authToken,
        this.state.tokenType || "Bearer",
        this.dryRun
      );
      this.state.lastDeclareDate = today;
      if (!this.dryRun) {
        saveState(this.state);
      }
      logger.log("declare_devolve succeeded", result.payload);
    } catch (err) {
      logger.error("declare_devolve failed", err.message);
      throw err;
    }
  }

  async runDeclareIfNeededOnStartup() {
    if (!isWithinDeclareWindow(new Date(), declareHourJst)) {
      return;
    }

    if (this.state.lastDeclareDate === jstDateKey()) {
      return;
    }

    logger.log("Startup occurred during the declare window, running immediately");
    await this.runDeclare();
  }

  scheduleNextDeclare() {
    if (this.declareTimer) {
      clearTimeout(this.declareTimer);
    }

    const runAt = nextDeclareTime(declareHourJst, declareMinuteJst);
    const delay = Math.max(runAt.getTime() - Date.now(), 1000);

    logger.log(`Next declare_devolve scheduled at ${runAt.toISOString()}`);

    this.declareTimer = setTimeout(async () => {
      try {
        await this.runDeclare();
        this.scheduleNextDeclare();
      } catch (err) {
        this.scheduleDeclareRetry();
      }
    }, delay);
  }

  scheduleDeclareRetry() {
    logger.error("Will retry declare_devolve in 15 minutes");

    this.declareTimer = setTimeout(async () => {
      try {
        await this.runDeclare();
        this.scheduleNextDeclare();
      } catch (err) {
        logger.error("Retry declare_devolve failed", err.message);
        this.scheduleDeclareRetry();
      }
    }, 15 * 60 * 1000);
  }

  scheduleNextRefresh() {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
    }

    const lastRefreshAt = this.state.lastTokenRefreshAt
      ? new Date(this.state.lastTokenRefreshAt).getTime()
      : Date.now();
    const nextAt = lastRefreshAt + refreshIntervalMs;
    const delay = Math.max(nextAt - Date.now(), 1000);

    logger.log(`Next token refresh scheduled at ${new Date(nextAt).toISOString()}`);

    this.refreshTimer = setTimeout(async () => {
      try {
        await this.ensureFreshToken(true);
        this.scheduleNextRefresh();
      } catch (err) {
        this.scheduleRefreshRetry();
      }
    }, delay);
  }

  scheduleRefreshRetry() {
    logger.error("Will retry token refresh in 30 minutes");

    this.refreshTimer = setTimeout(async () => {
      try {
        await this.ensureFreshToken(true);
        this.scheduleNextRefresh();
      } catch (err) {
        logger.error("Retry token refresh failed", err.message);
        this.scheduleRefreshRetry();
      }
    }, 30 * 60 * 1000);
  }
}

module.exports = {
  MineoScheduler
};
