// better-sqlite3 13 ships Windows x64/arm64 binaries. npm may still run
// node-gyp for binding.gyp, which probes for Visual Studio before checking them.
function installArgs(existing, platform = process.platform, arch = process.arch) {
  const bundled = platform === "win32" && (arch === "x64" || arch === "arm64");
  return [
    ...(existing ? ["install", "--no-save"] : ["ci"]),
    "--include=dev",
    // esbuild uses the platform-specific optional package without postinstall.
    ...(bundled ? ["--include=optional", "--ignore-scripts", "--bin-links"] : []),
    "--prefer-offline", "--no-audit", "--no-fund",
  ];
}

// Run Electron's installer directly. Requiring electron on a cold machine
// starts a grandchild downloader that can outlive its timed-out parent.
async function prepareRuntime(runNode, report = () => {}) {
  report("验证 SQLite");
  try {
    await runNode(["-e", "new (require('better-sqlite3'))(':memory:').close()"], 30000);
  } catch (cause) {
    throw new Error("SQLite 加载失败。请检查 Node.js 版本和系统架构，关闭占用依赖的程序后重试。", { cause });
  }
  for (let attempt = 1; attempt <= 2; attempt++) {
    report(attempt === 1 ? "准备 Electron，首次下载可能需要几分钟" : "正在重试 Electron 下载（最后一次）");
    try {
      await runNode(["node_modules/electron/install.js"], 300000);
      return;
    } catch (cause) {
      if (attempt === 2) {
        throw new Error("Electron 下载或解压失败。请检查 GitHub Releases 连接、代理、磁盘空间和目录权限后重试。", { cause });
      }
    }
  }
}

module.exports = { installArgs, prepareRuntime };
