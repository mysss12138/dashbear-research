import { describe, expect, it } from "vitest";
import { promises as fs } from "node:fs";
import path from "node:path";

const directory = path.resolve("docs/设计哲学");

const topics = [
  "01-课题与Run模型.md",
  "02-改动如何成为正式结果.md",
  "03-主动科研经验获取与工作交接.md",
  "04-AI能力暴露与四层协议.md",
  "05-内核与管理台生命周期.md",
  "06-工作基线与原生提交.md",
  "07-诊断日志可靠性.md",
  "08-引导而非阻止.md",
  "09-Run生命周期与提交独立化.md",
  "10-领域能力扩展与经验工具分离.md",
  "11-状态自动化与去人工维护.md",
  "13-模块化插件与双模运行架构.md",
];

function read(name: string): Promise<string> {
  return fs.readFile(path.join(directory, name), "utf8");
}

describe("设计哲学目录、索引与维护规则", () => {
  it("目录中的主题文档与 README 索引完全一致", async () => {
    const entries = (await fs.readdir(directory)).filter(name => name.endsWith(".md")).sort();
    expect(entries).toEqual([...topics, "README.md"].sort());

    const index = await read("README.md");
    for (const name of topics) {
      expect(index).toContain(`(${name})`);
    }
  });

  it("阅读顺序覆盖全部主题文档", async () => {
    const index = await read("README.md");
    const section = index.slice(index.indexOf("## 3. 阅读建议"), index.indexOf("## 4. 维护规则"));
    for (const name of topics) {
      expect(section).toContain(name);
    }
  });

  it("模型与闭环责任保留复用优先和挂起是标记", async () => {
    const model = await read("01-课题与Run模型.md");
    expect(model).toContain("### 5.1 优先复用已有 Run，并让复用低开销");
    expect(model).toContain("能复用已有 Run 就不新建 Run");
    expect(model).toContain("已挂起");

    const guidance = await read("08-引导而非阻止.md");
    expect(guidance).toContain("挂起是标记，不是门禁");
    expect(guidance).toContain("复用必须比新建便宜");
  });

  it("闭环责任只在 08 定义，02 只做引用", async () => {
    const formalization = await read("02-改动如何成为正式结果.md");
    expect(formalization).toContain("以[引导而非阻止](08-引导而非阻止.md)第 7 节为准");
  });

  it("可调阈值不写进哲学正文", async () => {
    const guidance = await read("08-引导而非阻止.md");
    expect(guidance).not.toMatch(/\d+\s*小时/);
    expect(guidance).toContain("SUSPEND_AFTER_HOURS");

    const logs = await read("07-诊断日志可靠性.md");
    expect(logs).toContain("唯一真值是代码常量");

    const lifecycle = await read("09-Run生命周期与提交独立化.md");
    expect(lifecycle).not.toMatch(/\d+\s*小时/);

    const extension = await read("10-领域能力扩展与经验工具分离.md");
    expect(extension).not.toMatch(/\d+\s*小时/);

    const statusAutomation = await read("11-状态自动化与去人工维护.md");
    expect(statusAutomation).not.toMatch(/\d+\s*小时/);
  });

  it("状态自动化与去人工维护哲学明确二选一原则与临时目录不污染报告", async () => {
    const statusAutomation = await read("11-状态自动化与去人工维护.md");
    expect(statusAutomation).toContain("要么由系统依据客观事实自动计算、自动推动；要么干脆不维护、不在界面展示");
    expect(statusAutomation).toContain("临时目录不污染报告不变量");
    expect(statusAutomation).toContain("正常即安静不变量");
  });

  it("领域能力扩展明确工具无状态加速与经验工具分离原则", async () => {
    const extension = await read("10-领域能力扩展与经验工具分离.md");
    expect(extension).toContain("Run 管生命周期与记录，工具只做无状态机械加速，经验只沉淀科研哲学与领域导航");
    expect(extension).toContain("领域工具不维护额外生命周期");
    expect(extension).toContain("总包 + 链接子包");
  });

  it("对外哲学种子表达复用原则、四层即时引导、patch 调优免频繁建 worktree 与设计哲学维护规则", async () => {
    const seed = await fs.readFile(path.resolve("config/guidance/work-philosophy.md"), "utf8");
    expect(seed).toContain("复用必须比新建便宜");
    expect(seed).toContain("开始前先读 `docs/设计哲学/`");
    expect(seed).toContain("设计哲学维护建议");
    expect(seed).toContain("四层即时引导");
    expect(seed).toContain("不要频繁新建 worktree");
    expect(seed).toContain("research_reverse_patch");
    expect(seed).toContain("reportingGuidance");
    expect(seed).toContain("任务报告");
    expect(seed).not.toMatch(/\d+\s*小时/);

    const exposure = await read("04-AI能力暴露与四层协议.md");
    expect(exposure).toContain("### 3.4 第四层：工具返回体即时引导");
    expect(exposure).toContain("workflowGuidance");
    expect(exposure).toContain("reportingGuidance");
  });

  it("Run 与提交的对齐关系只在 06 定义，01 只做引用", async () => {
    const commits = await read("06-工作基线与原生提交.md");
    expect(commits).toContain("## Run 与提交如何对齐");
    expect(commits).toContain("归档不等于成果已在主干生效");
    const model = await read("01-课题与Run模型.md");
    expect(model).toContain("Run 与提交如何对齐");
  });
});
