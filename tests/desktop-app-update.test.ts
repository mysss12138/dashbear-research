import { createRequire } from "node:module";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const require = createRequire(import.meta.url);
const { latestTag, compare, createUpdater, gitFailure } = require("../desktop/lib/app-update.cjs");
const { versionStore, electron } = require("../desktop/lib/version-store.cjs");
const { runtimePaths } = require("../desktop/lib/kernel-runtime.cjs");
const sha = "a".repeat(40);
const tag = sha + "\trefs/tags/v0.3.0";
const ssh = "git@github.com:Lin-zhijie/dashbear-research.git";
const https = "https://github.com/Lin-zhijie/dashbear-research.git";
let root: string;

async function fixture(dir: string, version: string) {
  const files = [electron, "desktop/main.cjs", "desktop/renderer-dist/index.html", "dist/server.js"];
  for (const file of files) {
    const target = path.join(dir, file);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, "test");
  }
  await fs.writeFile(path.join(dir, "package.json"), JSON.stringify({ name: "dashbear-research-kernel", version }));
}

beforeEach(async () => {
  root = await fs.mkdtemp(path.join(os.tmpdir(), "DashBear 更新 "));
  await fixture(root, "0.2.0");
});

afterEach(async () => { await fs.rm(root, { recursive: true, force: true }); });

async function mockRun(cwd: string, _command: string, args: string[]) {
  if (args[0] === "ls-remote") return tag;
  if (args[0] === "rev-parse") return sha;
  if (args[0] === "checkout") await fixture(cwd, "0.3.0");
  return "";
}

describe("DashBear updates", () => {
  it("orders stable source tags numerically, including annotated tags, without requiring a release", () => {
    const refs = [tag, tag.replace("0.3.0", "0.12.0"), "b".repeat(40) + "\trefs/tags/v0.12.0^{}",
      tag.replace("0.3.0", "1.0.0-beta.1"), tag + "/other", tag.replace("0.3.0", "01.0.0")];
    expect(latestTag(refs.join("\r\n"))).toEqual({ version: "0.12.0", sha: "b".repeat(40) });
    expect(latestTag("")).toBeNull();
    expect(compare("1.0.0", "0.99.99")).toBeGreaterThan(0);
  });

  it("does not poll on startup, coalesces checks and distinguishes offline from current", async () => {
    const request = vi.fn().mockResolvedValueOnce(tag).mockRejectedValueOnce(Error("offline"));
    const updater = createUpdater(root, vi.fn(), request);
    expect(updater.snapshot().current).toBe("0.2.0");
    expect(request).not.toHaveBeenCalled();
    await Promise.all([updater.perform("check"), updater.perform("check")]);
    expect(request).toHaveBeenCalledTimes(1);
    const state = await updater.perform("check");
    expect(state.error).toContain("offline");
    expect(state.available).toBe(false);
  });

  it("distinguishes a failed proxy, repository access and DNS without exposing Git output", () => {
    const proxy = gitFailure("Failed to connect to github.com port 443 via 127.0.0.1 after 2105 ms");
    expect(proxy).toContain("http.proxy");
    expect(proxy).not.toContain("127.0.0.1");
    expect(gitFailure("fatal: could not read Username for 'https://github.com'")).toContain("读取权限");
    expect(gitFailure("Could not resolve host: github.com")).toContain("网络");
    expect(gitFailure("Permission denied (publickey).")).toContain("SSH");
  });

  it("reports an empty tag list as a successful check without trying another transport", async () => {
    await fs.mkdir(path.join(root, ".git"));
    const request = vi.fn().mockResolvedValue("");
    const state = await createUpdater(root, vi.fn(), request).perform("check");
    expect(state).toMatchObject({ available: false, error: "", message: "尚未发布正式版本标签。" });
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("uses the official clone's SSH connection for both checking and fetching, including after activation", async () => {
    await fs.mkdir(path.join(root, ".git"));
    const request = vi.fn(async (cwd: string, cmd: string, args: string[]) => {
      if (args[0] === "config") return "ssh://git@github.com/Lin-zhijie/dashbear-research";
      if (args.includes(https)) throw Error("proxy offline");
      return mockRun(cwd, cmd, args);
    });
    const updater = createUpdater(root, vi.fn(), request);
    expect(await updater.perform("check")).toMatchObject({ latest: "0.3.0", error: "" });
    expect((await updater.perform("prepare")).ready).toBe("0.3.0");
    expect(request).toHaveBeenCalledWith(expect.any(String), "git", expect.arrayContaining(["fetch", ssh, "refs/tags/v0.3.0"]));
    const store = versionStore(root);
    const updated = createUpdater(store.resolve(store.read().ready), vi.fn(), request);
    request.mockClear();
    expect((await updated.perform("check")).message).toContain("SSH");
    expect(request).toHaveBeenCalledWith(root, "git", ["config", "--local", "--get", "remote.origin.url"]);
    expect(request).toHaveBeenCalledWith(expect.any(String), "git", ["ls-remote", "--tags", ssh, "refs/tags/v*"], 30000);
  });

  it("does not contact SSH for a ZIP, HTTPS clone or third-party origin", async () => {
    for (const origin of [null, https, ssh + ".other", "git@github.com:fork/dashbear-research.git"]) {
      if (origin) await fs.mkdir(path.join(root, ".git"), { recursive: true });
      const request = vi.fn(async (_cwd: string, _cmd: string, args: string[]) => {
        if (args[0] === "config") return origin;
        throw Error("proxy offline");
      });
      const state = await createUpdater(root, vi.fn(), request).perform("check");
      expect(state.error).toContain("proxy offline");
      expect(request.mock.calls.map(([, , args]) => args[0])).toEqual(origin ? ["ls-remote", "config"] : ["ls-remote"]);
    }
  });

  it("rejects moved tags and mismatched package versions before npm runs", async () => {
    for (const mode of ["moved", "mismatch"]) {
      const request = vi.fn(async (cwd: string, command: string, args: string[]) => {
        if (mode === "moved" && args[0] === "rev-parse") return "c".repeat(40);
        if (mode === "mismatch" && args[0] === "checkout") { await fixture(cwd, "1.2.3"); return ""; }
        return mockRun(cwd, command, args);
      });
      const updater = createUpdater(root, vi.fn(), request);
      await updater.perform("check");
      expect((await updater.perform("prepare")).error).toContain(mode === "moved" ? "已变更" : "不一致");
      expect(request.mock.calls.some(([, cmd]) => cmd === "npm")).toBe(false);
      expect(await fs.readdir(versionStore(root).directory)).toEqual([]);
    }
  });

  it("preserves user files and stopped state, redirects original shortcuts and switches back", async () => {
    const log: number[] = [];
    const updater = createUpdater(root, (s: any) => { if (s.progress?.step) log.push(s.progress.step); }, mockRun);
    const store = versionStore(root);
    await fs.writeFile(path.join(root, "notes.txt"), "user");
    await updater.perform("check");
    expect((await updater.perform("prepare")).ready).toBe("0.3.0");
    expect(log).toEqual([1, 2, 3, 4, 5]);
    expect(store.selected()).toBe(root);
    const config = { configPath: path.join(root, "config.json"), runtime: { mode: "background" } };
    const stopped = { refresh: async () => ({ state: "stopped" }), stop: vi.fn(), start: vi.fn() };
    const target = await updater.activate("activate", config, stopped, () => stopped);
    expect(store.selected()).toBe(target);
    const updated = createUpdater(target, vi.fn(), mockRun);
    expect(updated.snapshot().previous).toBe("0.2.0");
    expect(await updated.activate("rollback", config, stopped, () => stopped)).toBe(root);
    expect(store.selected()).toBe(root);
    expect(stopped.stop).not.toHaveBeenCalled();
    expect(stopped.start).not.toHaveBeenCalled();
    expect(await fs.readFile(path.join(root, "notes.txt"), "utf8")).toBe("user");
    expect(() => store.resolve("../other")).toThrow();
  });

  it("restores the original selection and service on a failed MCP startup", async () => {
    const updater = createUpdater(root, vi.fn(), mockRun);
    await updater.perform("check");
    await updater.perform("prepare");
    const config = { configPath: path.join(root, "config.json"), runtime: { mode: "background" } };
    const files = runtimePaths(config.configPath);
    await fs.mkdir(files.directory, { recursive: true });
    await fs.writeFile(files.state, JSON.stringify({ projectRoot: root, configPath: config.configPath }));
    const old = { refresh: async () => ({ state: "running" }), stop: vi.fn(), start: vi.fn() };
    const next = { start: vi.fn().mockRejectedValue(Error("MCP failed")), stop: vi.fn() };
    await expect(updater.activate("activate", config, old, () => next)).rejects.toThrow("MCP failed");
    expect(old.stop).toHaveBeenCalledOnce();
    expect(next.stop).toHaveBeenCalledOnce();
    expect(old.start).toHaveBeenCalledOnce();
    expect(versionStore(root).selected()).toBe(root);
  });
});
