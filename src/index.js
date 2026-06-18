const { MineoScheduler } = require("./scheduler");
const logger = require("./logger");

function parseArgs(argv) {
  return {
    dryRun: argv.includes("--dry-run"),
    once: argv.includes("--once")
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const scheduler = new MineoScheduler({ dryRun: args.dryRun });

  if (args.once) {
    await scheduler.runOnce();
    logger.log("One-off run completed");
    return;
  }

  await scheduler.start();
  logger.log("Scheduler started");
}

main().catch((err) => {
  logger.error("Application failed", err.stack || err.message);
  process.exitCode = 1;
});
