import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

test("the bot logs unexpected rejections without exposing their contents and keeps running", () => {
  const script = `
    import { Client } from "discord.js";
    Client.prototype.login = () => new Promise(() => {});
    await import("./index.ts");
    void Promise.reject(new Error("private message"));
    void Promise.reject(Object.create(null));
    setImmediate(() => process.exit(0));
  `;
  const child = spawnSync(process.execPath, ["--import", "tsx", "--input-type=module", "--eval", script], {
    cwd: import.meta.dirname,
    env: { DISCORD_BOT_TOKEN: "test" },
    encoding: "utf8",
    timeout: 15_000,
  });
  assert.ifError(child.error);
  assert.equal(child.status, 0, child.stderr);
  assert.equal(child.stderr.match(/unhandled rejection/gi)?.length, 2);
  assert.doesNotMatch(child.stderr, /private message/);
});
