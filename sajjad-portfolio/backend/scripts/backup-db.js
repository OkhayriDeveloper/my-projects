
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const MAX_BACKUPS = 30;

async function createBackup() {
  const databasePath = path.resolve("dev.db");
  const backupDirectory = path.resolve("backups");

  if (!fs.existsSync(databasePath)) {
    throw new Error("Database file not found.");
  }

  fs.mkdirSync(backupDirectory, { recursive: true });

  const timestamp = new Date()
    .toISOString()
    .replace(/[:.]/g, "-");

  const backupPath = path.join(
    backupDirectory,
    `dev-${timestamp}.db`
  );

  const db = new Database(databasePath, {
    readonly: true,
    fileMustExist: true,
  });

  try {
    await db.backup(backupPath);

    const backupDb = new Database(backupPath, {
      readonly: true,
      fileMustExist: true,
    });

    try {
      const result = backupDb.pragma("integrity_check");

      if (result[0].integrity_check !== "ok") {
        throw new Error("Backup integrity check failed.");
      }
    } finally {
      backupDb.close();
    }

    console.log("Backup created and verified successfully.");
    console.log(`File: ${backupPath}`);

    // Keep only the latest 30 backups
    const backups = fs.readdirSync(backupDirectory)
      .filter((file) => /^dev-.*\.db$/i.test(file))
      .map((file) => {
        const fullPath = path.join(backupDirectory, file);

        return {
          name: file,
          path: fullPath,
          modified: fs.statSync(fullPath).mtimeMs,
        };
      })
      .sort((a, b) => b.modified - a.modified);

    const oldBackups = backups.slice(MAX_BACKUPS);

    for (const backup of oldBackups) {
      fs.unlinkSync(backup.path);
      console.log(`Old backup removed: ${backup.name}`);
    }

    console.log(
      `Backup retention completed. Kept: ${
        Math.min(backups.length, MAX_BACKUPS)
      }`
    );

  } catch (error) {
    if (fs.existsSync(backupPath)) {
      fs.unlinkSync(backupPath);
    }

    throw error;

  } finally {
    db.close();
  }
}

createBackup().catch((error) => {
  console.error("Backup failed:", error.message);
  process.exitCode = 1;
});
