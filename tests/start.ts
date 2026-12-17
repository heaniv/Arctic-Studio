import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";

// Start the production server directly so teardown can stop it on Windows too.
export default async function start() {
  const server = spawn(
    process.execPath,
    [
      require.resolve("next/dist/bin/next"),
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      "3117",
    ],
    { stdio: "inherit" },
  );
  const stop = async () => {
    if (server.exitCode === null) {
      const exited = once(server, "exit");
      server.kill();
      await exited;
    }
  };
  for (let n = 0; n < 100; n++) {
    await wait(100);
    if (server.exitCode !== null)
      throw Error("Test server exited. Build first and check port 3117.");
    if (
      await fetch("http://127.0.0.1:3117")
        .then((r) => r.ok)
        .catch(() => false)
    )
      return stop;
  }
  await stop();
  throw Error("Test server did not start.");
}
