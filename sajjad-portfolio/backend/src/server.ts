
import "dotenv/config";
import app from "./app.js";

const requiredEnvironmentVariables = [
  "JWT_SECRET",
  "DATABASE_URL",
];

const missingVariables = requiredEnvironmentVariables.filter(
  (name) => !process.env[name]?.trim()
);

if (missingVariables.length > 0) {
  console.error(
    `Missing required environment variables: ${missingVariables.join(", ")}`
  );
  process.exit(1);
}

const PORT = Number(process.env.PORT) || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

server.on("error", () => {
  console.error("Server failed to start.");
  process.exit(1);
});
