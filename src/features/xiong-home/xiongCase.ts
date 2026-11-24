// 作者：沈钰（GitHub yurishen0409-rgb），2026-11 新写；运行于 KexianC/medtalent-agent-platform 底座之上。
// 病例收集（医生端，11-18 演示版）：按熊老《耳鼻喉科门诊病历》模板，字段顺序与模板一致，替代原中医问诊表。
// 鼻腔检查先按门诊病历用文字记录；鼻腔宽大分度待 11-21 学习班统一标准后再加（不用 CRF 下鼻甲评分）。
// 演示版不收姓名、电话，用研究编号代替；正式版放进医生后台、登录后填写。
import type { XiongCaseEntry } from "./xiongIntake.ts";

export type XiongCaseField = { key: string; label: string; section: string; multiline?: boolean; placeholder?: string; options?: readonly string[]; numeric?: boolean };

// 模板顺序：诊（日期）→ 性别、年龄、职业（姓名、电话演示版不收）→ 主诉 → 现病史 → 检查（鼻、耳、咽喉）→ 舌、脉 → 纳、眠、小便、大便、月经 → 情志。
export const XIONG_CASE_FIELDS: readonly XiongCaseField[] = [
  { key: "sex", label: "性别", section: "一般情况", options: ["男", "女"] },
  { key: "age", label: "年龄", section: "一般情况", numeric: true },
  { key: "occupation", label: "职业", section: "一般情况" },
  { key: "complaint", label: "主诉", section: "主诉与现病史", multiline: true },
  { key: "history", label: "现病史", section: "主诉与现病史", multiline: true },
  { key: "nose", label: "鼻", section: "检查", multiline: true, placeholder: "按门诊所见文字记录；分度待学习班统一标准后加入" },
  { key: "ear", label: "耳", section: "检查", multiline: true },
  { key: "throat", label: "咽喉", section: "检查", multiline: true },
  { key: "tongue", label: "舌", section: "舌脉" },
  { key: "pulse", label: "脉", section: "舌脉" },
  { key: "appetite", label: "纳", section: "纳眠二便" },
  { key: "sleep", label: "眠", section: "纳眠二便" },
  { key: "urine", label: "小便", section: "纳眠二便" },
  { key: "stool", label: "大便", section: "纳眠二便" },
  { key: "menses", label: "月经", section: "纳眠二便" },
];

// 情志：模板 5 项勾选 + 4 项 0–10 分评分（原文：越接近0表示程度越轻，越接近10表示程度越重）。
export const XIONG_CASE_MOODS = ["焦虑", "抑郁", "烦躁", "易怒", "低落"] as const;
export const XIONG_CASE_SCORED = ["焦虑", "抑郁", "烦躁", "易怒"] as const;
export const XIONG_CASE_SCORE_NOTE = "越接近0表示程度越轻，越接近10表示程度越重";

export const emptyCaseScores = (): Record<string, number | null> => Object.fromEntries(XIONG_CASE_SCORED.map(name => [name, null]));

export function caseIsEmpty(fields: Record<string, string>, mood: readonly string[], scores: Record<string, number | null>) {
  return !Object.values(fields).some(value => value.trim()) && !mood.length && !Object.values(scores).some(value => value !== null);
}

export function caseSummary(entry: XiongCaseEntry) {
  const lines = [`诊：${entry.visitDate}`];
  let section = "";
  for (const field of XIONG_CASE_FIELDS) {
    const value = entry.fields[field.key]?.trim();
    if (!value) continue;
    const head = field.section === "检查" && section !== "检查" ? "检查：" : "";
    section = field.section;
    lines.push(`${head}${field.label}：${value}`);
  }
  if (entry.mood.length) lines.push(`情志：${entry.mood.join("、")}`);
  const scored = XIONG_CASE_SCORED.filter(name => entry.scores[name] !== null && entry.scores[name] !== undefined);
  if (scored.length) lines.push(`情志评分（0–10）：${scored.map(name => `${name} ${entry.scores[name]}`).join("，")}`);
  return lines.join("\n");
}

const csvCell = (value: string) => /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
// 数据集导出：一行一份病历，列顺序同模板。
export function casesToCsv(entries: readonly XiongCaseEntry[]) {
  const header = ["研究编号", "记录时间", "诊", ...XIONG_CASE_FIELDS.map(field => field.label), ...XIONG_CASE_MOODS.map(name => `情志·${name}`), ...XIONG_CASE_SCORED.map(name => `${name}评分`)];
  const rows = entries.map(entry => [entry.id, entry.createdAt, entry.visitDate, ...XIONG_CASE_FIELDS.map(field => entry.fields[field.key] ?? ""),
    ...XIONG_CASE_MOODS.map(name => entry.mood.includes(name) ? "是" : ""), ...XIONG_CASE_SCORED.map(name => String(entry.scores[name] ?? ""))]);
  return "﻿" + [header, ...rows].map(row => row.map(cell => csvCell(String(cell))).join(",")).join("\n");
}
