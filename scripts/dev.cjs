const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const backendDir = path.join(rootDir, "backend");
const frontendDir = path.join(rootDir, "frontend");
const args = new Set(process.argv.slice(2));

const isWindows = process.platform === "win32";
const npmCli = process.env.npm_execpath;
const npmCommand = npmCli ? process.execPath : isWindows ? "npm.cmd" : "npm";
const npmArgs = npmCli ? [npmCli, "run", "dev"] : ["run", "dev"];
const venvPython = isWindows
  ? path.join(backendDir, "venv", "Scripts", "python.exe")
  : path.join(backendDir, "venv", "bin", "python");
const pythonCommand = fs.existsSync(venvPython) ? venvPython : isWindows ? "python" : "python3";

const processes = [];
const childEnv = normalizeEnv(process.env);

function normalizeEnv(env) {
  if (!isWindows) {
    return env;
  }

  const normalized = {};
  for (const [key, value] of Object.entries(env)) {
    const existingKey = Object.keys(normalized).find(
      (currentKey) => currentKey.toLowerCase() === key.toLowerCase(),
    );

    if (!existingKey) {
      normalized[key] = value;
      continue;
    }

    if (key === "Path" || key === "PATH") {
      delete normalized[existingKey];
      normalized.Path = value;
    }
  }

  return normalized;
}

function start(name, command, commandArgs, cwd) {
  const child = spawn(command, commandArgs, {
    cwd,
    stdio: ["ignore", "inherit", "inherit"],
    shell: false,
    env: childEnv,
  });

  processes.push(child);

  child.on("exit", (code, signal) => {
    if (signal) {
      console.log(`${name} stopped with signal ${signal}`);
      return;
    }

    if (code !== 0 && code !== null) {
      console.error(`${name} exited with code ${code}`);
      stopAll();
      process.exitCode = code;
    }
  });

  child.on("error", (error) => {
    console.error(`Failed to start ${name}: ${error.message}`);
    stopAll();
    process.exitCode = 1;
  });
}

function stopAll() {
  for (const child of processes) {
    if (!child.killed) {
      child.kill();
    }
  }
}

process.on("SIGINT", () => {
  stopAll();
  process.exit();
});

process.on("SIGTERM", () => {
  stopAll();
  process.exit();
});

if (!args.has("--frontend-only")) {
  start("backend", pythonCommand, ["-m", "uvicorn", "main:app"], backendDir);
}

if (!args.has("--backend-only")) {
  start("frontend", npmCommand, npmArgs, frontendDir);
}
