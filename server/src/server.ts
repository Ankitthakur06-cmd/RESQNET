import { createApp } from "./app.js";
import { env } from "./config/env.js";

const app = createApp();

app.listen(env.port, () => {
  console.log(`RESQNET backend listening on http://localhost:${env.port}`);
  console.log(`CORS allowed origin(s): ${env.corsOrigin}`);
  console.log(`Environment: ${env.nodeEnv}`);
});
