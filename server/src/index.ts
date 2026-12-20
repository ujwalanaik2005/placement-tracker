import { createApp } from "./app.js";
import { connectToDatabase } from "./config/database.js";
import { parseEnvironment } from "./config/env.js";

async function startServer() {
  const environment = parseEnvironment();
  await connectToDatabase(environment.MONGODB_URI);
  const app = createApp(environment);
  app.listen(environment.PORT, () => {
    console.log(`Placement Tracker API listening on port ${environment.PORT}`);
  });
}

void startServer().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Server startup failed.");
  process.exitCode = 1;
});
