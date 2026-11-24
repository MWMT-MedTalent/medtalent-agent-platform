// 作者：沈钰（GitHub yurishen0409-rgb），2026-11 新写；运行于 KexianC/medtalent-agent-platform 底座之上。
import { useMemo, useState } from "react";
import { useDoctorLocalState } from "../../hooks/useDoctorLocalState";
import {
  entriesToCsv, intakeRedFlags, intakeVisitNotes, intakeSummary, normalizeXiongEntries, removeIntakePhotos, researchId, scoreXiongScale, turbinateGroup,
  RQLQ_ACTIVITIES, XIONG_BASIC_FIELDS, XIONG_DOCTOR_GROUPS, XIONG_INTAKE_SECTION, XIONG_PATIENT_SCALES, XIONG_SCALES, XIONG_TCM_GROUPS, XIONG_TURBINATE_SCORES,
  type XiongBasicKey, type XiongCaseEntry, type XiongEntry, type XiongIntakeEntry, type XiongScale, type XiongScaleEntry,
} from "./xiongIntake";
import { caseIsEmpty, casesToCsv, caseSummary, emptyCaseScores, XIONG_CASE_FIELDS, XIONG_CASE_MOODS, XIONG_CASE_SCORED, XIONG_CASE_SCORE_NOTE } from "./xiongCase";
import { XiongChatIntake } from "./XiongChatIntake";
import "./xiong-intake.css";

type Ask = (question: string) => void;

function useXiongEntries(slug: string) {
  const [raw, setRaw] = useDoctorLocalState<XiongEntry[]>(slug, XIONG_INTAKE_SECTION, []);
  const entries = useMemo(() => normalizeXiongEntries(raw), [raw]);
  return [entries, setRaw] as const;
}

function Chips({ chips, selected, onToggle }: { chips: readonly string[]; selected: readonly string[]; onToggle: (chip: string) => void }) {
  return <div className="xiong-chips">{chips.map(chip => <button key={chip} type="button" aria-pressed={selected.includes(chip)} className={selected.includes(chip) ? "is-on" : ""} onClick={() => onToggle(chip)}>{chip}</button>)}</div>;
}

function downloadCsv(entries: readonly XiongEntry[], cases = false) {
  const text = cases ? casesToCsv(entries.filter((entry): entry is XiongCaseEntry => entry.kind === "case")) : entriesToCsv(entries);
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url; link.download = `熊大经_${cases ? "病例收集" : "鼻腔宽大与情志_自填记录"}_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copyNotes(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* 部分 WebView 不支持，改用旧方法 */ }
  const field = document.createElement("textarea");
  field.value = text; field.setAttribute("readonly", ""); field.style.position = "fixed"; field.style.opacity = "0";
  document.body.appendChild(field); field.select();
  const copied = document.execCommand("copy");
  field.remove();
  return copied;
}

const toggle = (list: string[], chip: string) => list.includes(chip) ? list.filter(item => item !== chip) : [...list, chip];

export function XiongIntakePanel({ slug }: { slug: string }) {
  const [entries, setEntries] = useXiongEntries(slug);
  const [basic, setBasic] = useState<Partial<Record<XiongBasicKey, string>>>({});
  const [chips, setChips] = useState<string[]>([]);
  const [history, setHistory] = useState("");
  const [left, setLeft] = useState<number | null>(null);
  const [right, setRight] = useState<number | null>(null);
  const [observed, setObserved] = useState<string[]>([]);
  const [agreed, setAgreed] = useState(false);
  const [notice, setNotice] = useState("");
  const flags = intakeRedFlags(chips);
  const intakes = entries.filter((entry): entry is XiongIntakeEntry => entry.kind === "intake");
  const empty = !chips.length && !history.trim() && !Object.values(basic).some(Boolean);

  const save = () => {
    if (empty) { setNotice("请至少选择一个问诊关键词或填写一项内容。"); return; }
    const hasDoctor = left !== null || right !== null || observed.length > 0;
    const entry: XiongIntakeEntry = { id: researchId(), createdAt: new Date().toISOString(), kind: "intake", basic, chips, history: history.trim(), ...(hasDoctor ? { doctor: { turbinateLeft: left, turbinateRight: right, observed } } : {}) };
    setEntries(current => [entry, ...normalizeXiongEntries(current)].slice(0, 200));
    setBasic({}); setChips([]); setHistory(""); setLeft(null); setRight(null); setObserved([]);
    setNotice(`已保存，研究编号 ${entry.id}。`);
  };

  return <div className="xiong-workspace">
    <header className="xiong-ws-head">
      <h2>健康问答 · 鼻病与情志自填表</h2>
      <p>点选符合的表现即可，不用写姓名、电话和住址；保存后可复制就诊要点给医生。</p>
    </header>

    <section className="xiong-ws-card" aria-label="一般资料">
      <h3>一、一般资料</h3>
      <div className="xiong-fields">{XIONG_BASIC_FIELDS.map(field => <label key={field.key}><span>{field.label}</span>
        {field.type === "choice"
          ? <span className="xiong-choice">{field.options.map(option => <button key={option} type="button" aria-pressed={basic[field.key] === option} className={basic[field.key] === option ? "is-on" : ""} onClick={() => setBasic(current => ({ ...current, [field.key]: current[field.key] === option ? "" : option }))}>{option}</button>)}</span>
          : <input inputMode={field.type === "number" ? "numeric" : undefined} maxLength={60} placeholder={"placeholder" in field ? field.placeholder : ""} value={basic[field.key] ?? ""} onChange={event => setBasic(current => ({ ...current, [field.key]: event.target.value }))} />}
      </label>)}</div>
    </section>

    <section className="xiong-ws-card" aria-label="中医问诊">
      <h3>二、中医问诊（点选符合的表现）</h3>
      {XIONG_TCM_GROUPS.map(group => <div className="xiong-chip-group" key={group.title}><h4>{group.title}</h4><Chips chips={group.chips} selected={chips} onToggle={chip => setChips(current => toggle(current, chip))} /></div>)}
      <label className="xiong-history"><span>现病史（可补充起病时间、变化过程）</span><textarea maxLength={800} rows={3} value={history} onChange={event => setHistory(event.target.value)} placeholder="如：鼻塞三年，秋冬加重，近一月心烦易怒" /></label>
      {flags.length > 0 && <div className="xiong-alert" role="alert">{flags.map(flag => <p key={flag}>{flag}</p>)}</div>}
    </section>

    <details className="xiong-ws-card xiong-doctor-part">
      <summary>三、门诊检查（接诊医生填写，患者不用填）</summary>
      <div className="xiong-turbinate">{(["左侧", "右侧"] as const).map((side, index) => <label key={side}><span>下鼻甲 {side}</span>
        <select value={(index ? right : left) ?? ""} onChange={event => (index ? setRight : setLeft)(event.target.value === "" ? null : Number(event.target.value))}>
          <option value="">未检查</option>{XIONG_TURBINATE_SCORES.map((text, score) => <option key={text} value={score}>{text}</option>)}
        </select></label>)}
        {turbinateGroup(left, right) && <p>分组：{turbinateGroup(left, right)}</p>}
      </div>
      {XIONG_DOCTOR_GROUPS.map(group => <div className="xiong-chip-group" key={group.title}><h4>{group.title}</h4><Chips chips={group.chips} selected={observed} onToggle={chip => setObserved(current => toggle(current, chip))} /></div>)}
    </details>

    <label className="xiong-consent"><input type="checkbox" checked={agreed} onChange={event => setAgreed(event.target.checked)} /> 我了解：本表只用于整理就诊资料，供医生参考。</label>
    <div className="xiong-actions">
      <button type="button" className="journey-primary-button" disabled={!agreed} onClick={save}>保存记录</button>
    </div>
    {notice && <p className="xiong-notice" role="status">{notice}</p>}
    <p className="xiong-privacy">记录保存在本设备；微信登录后同步到你的账户（存于本平台服务器）。自填记录和量表结果不会发给 AI。</p>

    <section className="xiong-ws-card" aria-label="我的记录">
      <header className="xiong-list-head"><h3>我的记录（{entries.length}）</h3>{entries.length > 0 && <button type="button" onClick={() => downloadCsv(entries)}>导出 CSV</button>}</header>
      {intakes.length ? intakes.map(entry => <article className="xiong-entry" key={entry.id}>
        <b>{entry.id}</b><small>{new Date(entry.createdAt).toLocaleString("zh-CN")}</small>
        <p>{intakeSummary(entry)}</p>
        <div className="xiong-entry-actions"><button type="button" onClick={() => void copyNotes(intakeVisitNotes(entry)).then(copied => setNotice(copied ? `已复制 ${entry.id} 的就诊要点，可粘贴给医生。` : "复制失败，请长按记录文字手动复制。"))}>复制就诊要点</button><button type="button" className="danger" onClick={() => { if (!window.confirm("确定删除这条记录吗？")) return; removeIntakePhotos(entry.id); setEntries(current => normalizeXiongEntries(current).filter(item => item.id !== entry.id)); }}>删除</button></div>
      </article>) : <p className="xiong-empty">还没有自填记录。</p>}
    </section>
  </div>;
}

// 病例收集（医生端，11-18 演示版）：按熊老《耳鼻喉科门诊病历》模板，替代原中医问诊表；字段顺序同模板。
export function XiongCasePanel({ slug }: { slug: string }) {
  const [entries, setEntries] = useXiongEntries(slug);
  const today = () => new Date().toISOString().slice(0, 10);
  const [visitDate, setVisitDate] = useState(today);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [mood, setMood] = useState<string[]>([]);
  const [scores, setScores] = useState<Record<string, number | null>>(emptyCaseScores);
  const [notice, setNotice] = useState("");
  const cases = entries.filter((entry): entry is XiongCaseEntry => entry.kind === "case");
  // 11-18：医生端同时看患者在网上问诊提交的就诊报告和量表结果（演示版读本设备记录；正式版从医生后台按患者查看）。
  const [tab, setTab] = useState<"case" | "patient">("case");
  const reports = entries.filter((entry): entry is XiongIntakeEntry => entry.kind === "intake");
  const scales = entries.filter((entry): entry is XiongScaleEntry => entry.kind === "scale");
  const sections = [...new Set(XIONG_CASE_FIELDS.map(field => field.section))];

  const save = () => {
    if (caseIsEmpty(fields, mood, scores)) { setNotice("请至少填写一项。"); return; }
    const entry: XiongCaseEntry = { id: researchId(), createdAt: new Date().toISOString(), kind: "case", visitDate, fields: Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.trim()]).filter(([, value]) => value)), mood, scores };
    setEntries(current => [entry, ...normalizeXiongEntries(current)].slice(0, 200));
    setFields({}); setMood([]); setScores(emptyCaseScores()); setVisitDate(today());
    setNotice(`已保存，研究编号 ${entry.id}。`);
  };

  const tabs = <nav className="xiong-quick xiong-case-tabs" aria-label="医生端">
    {([["case", "门诊病历"], ["patient", `患者报告（${reports.length + scales.length}）`]] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={tab === id} className={tab === id ? "is-on" : ""} onClick={() => setTab(id)}>{label}</button>)}
  </nav>;

  if (tab === "patient") return <div className="xiong-workspace">
    {tabs}
    <header className="xiong-ws-head"><h2>患者报告</h2><p>患者在网上问诊提交的就诊报告和量表结果，按提交时间排列。演示版只显示本设备上的记录。</p></header>
    <section className="xiong-ws-card" aria-label="就诊报告">
      <header className="xiong-list-head"><h3>就诊报告（{reports.length}）</h3>{reports.length > 0 && <button type="button" onClick={() => downloadCsv(entries)}>导出 CSV</button>}</header>
      {reports.length ? reports.map(entry => {
        const text = entry.report ?? intakeVisitNotes(entry);
        const flags = intakeRedFlags(entry.chips);
        return <article className="xiong-entry" key={entry.id}>
          <b>{entry.id}</b><small>{new Date(entry.createdAt).toLocaleString("zh-CN")}</small>
          {/* 有危险表现的报告，医生端醒目标出（原文同患者端求助提示）。 */}
          {flags.length > 0 && <div className="xiong-alert" role="alert">{flags.map(flag => <p key={flag}>{flag}</p>)}</div>}
          <p className="xiong-report-text">{text}</p>
          <div className="xiong-entry-actions"><button type="button" onClick={() => void copyNotes(text).then(copied => setNotice(copied ? `已复制 ${entry.id}。` : "复制失败，请长按文字手动复制。"))}>复制</button></div>
        </article>;
      }) : <p className="xiong-empty">还没有患者提交报告。</p>}
    </section>
    <section className="xiong-ws-card" aria-label="量表结果">
      <h3>量表结果（{scales.length}）</h3>
      {scales.length ? scales.map(entry => <article className="xiong-entry" key={entry.id}><b>{XIONG_SCALES.find(scale => scale.id === entry.scale)?.title ?? entry.scale}</b><small>{entry.id} · {new Date(entry.createdAt).toLocaleString("zh-CN")}</small><p>{entry.summary}</p></article>)
        : <p className="xiong-empty">还没有量表结果。</p>}
    </section>
    {notice && <p className="xiong-notice" role="status">{notice}</p>}
  </div>;

  return <div className="xiong-workspace">
    {tabs}
    <header className="xiong-ws-head">
      <h2>病例收集 · 耳鼻喉科门诊病历</h2>
      <p>按熊老门诊病历模板填写，供数据集整理。演示版请勿填写真实患者信息；姓名、电话暂用研究编号代替。</p>
    </header>
    <section className="xiong-ws-card" aria-label="就诊日期">
      <label className="xiong-case-field"><span>诊</span><input type="date" value={visitDate} onChange={event => setVisitDate(event.target.value)} /></label>
    </section>
    {sections.map(section => <section className="xiong-ws-card" key={section} aria-label={section}>
      <h3>{section}</h3>
      <div className="xiong-case-grid">{XIONG_CASE_FIELDS.filter(field => field.section === section).map(field => <label key={field.key} className={`xiong-case-field${field.multiline ? " is-wide" : ""}`}><span>{field.label}</span>
        {field.options
          ? <span className="xiong-choice">{field.options.map(option => <button key={option} type="button" aria-pressed={fields[field.key] === option} className={fields[field.key] === option ? "is-on" : ""} onClick={() => setFields(current => ({ ...current, [field.key]: current[field.key] === option ? "" : option }))}>{option}</button>)}</span>
          : field.multiline
          ? <textarea rows={2} maxLength={800} placeholder={field.placeholder ?? ""} value={fields[field.key] ?? ""} onChange={event => setFields(current => ({ ...current, [field.key]: event.target.value }))} />
          : <input maxLength={80} inputMode={field.numeric ? "numeric" : undefined} value={fields[field.key] ?? ""} onChange={event => setFields(current => ({ ...current, [field.key]: event.target.value }))} />}
      </label>)}</div>
    </section>)}
    <section className="xiong-ws-card" aria-label="情志">
      <h3>情志</h3>
      <Chips chips={XIONG_CASE_MOODS} selected={mood} onToggle={chip => setMood(current => toggle(current, chip))} />
      <p className="xiong-case-note">{XIONG_CASE_SCORE_NOTE}</p>
      {XIONG_CASE_SCORED.map(name => <fieldset className="xiong-case-score" key={name}>
        <legend>{name}{scores[name] !== null && <b>{scores[name]} 分</b>}</legend>
        <div className="xiong-case-scale">{Array.from({ length: 11 }, (_, value) => <button key={value} type="button" aria-pressed={scores[name] === value} className={scores[name] === value ? "is-on" : ""} onClick={() => setScores(current => ({ ...current, [name]: current[name] === value ? null : value }))}>{value}</button>)}</div>
      </fieldset>)}
    </section>
    <div className="xiong-actions"><button type="button" className="journey-primary-button" onClick={save}>保存病历</button></div>
    {notice && <p className="xiong-notice" role="status">{notice}</p>}
    <p className="xiong-privacy">演示版记录保存在本设备，可导出 CSV 作数据集整理；正式版放进医生后台、登录后填写。</p>
    <section className="xiong-ws-card" aria-label="已收集病例">
      <header className="xiong-list-head"><h3>已收集病例（{cases.length}）</h3>{cases.length > 0 && <button type="button" onClick={() => downloadCsv(entries, true)}>导出 CSV</button>}</header>
      {cases.length ? cases.map(entry => <article className="xiong-entry" key={entry.id}>
        <b>{entry.id}</b><small>{new Date(entry.createdAt).toLocaleString("zh-CN")}</small>
        <p>{caseSummary(entry)}</p>
        <div className="xiong-entry-actions"><button type="button" onClick={() => void copyNotes(caseSummary(entry)).then(copied => setNotice(copied ? `已复制 ${entry.id}。` : "复制失败，请长按文字手动复制。"))}>复制</button><button type="button" className="danger" onClick={() => window.confirm("确定删除这份病历吗？") && setEntries(current => normalizeXiongEntries(current).filter(item => item.id !== entry.id))}>删除</button></div>
      </article>) : <p className="xiong-empty">还没有病例。</p>}
    </section>
  </div>;
}

function ScaleForm({ scale, onDone, onCancel }: { scale: XiongScale; onDone: (answers: number[], activities: string[]) => void; onCancel: () => void }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => scale.items.map(() => null));
  const [activities, setActivities] = useState<string[]>(["", "", ""]);
  const left = answers.filter(answer => answer === null).length;
  return <div className="xiong-scale-form">
    <header className="xiong-ws-head"><h2>{scale.title}</h2><p>{scale.subtitle}。{scale.source}。</p></header>
    {scale.items.map((item, index) => {
      const activityIndex = scale.id === "rqlq" && index < 3 ? index : -1;
      return <fieldset className="xiong-scale-item" key={`${item.text}-${index}`}>
        <legend>{index + 1}. {activityIndex >= 0 ? <select aria-label={`选择受限活动 ${index + 1}`} value={activities[activityIndex]} onChange={event => setActivities(current => current.map((value, i) => i === activityIndex ? event.target.value : value))}><option value="">选择过去 7 天受鼻/眼症状限制的活动</option>{RQLQ_ACTIVITIES.map(name => <option key={name}>{name}</option>)}</select> : item.text}</legend>
        <div className="xiong-choice">{item.options.map((option, optionIndex) => <button key={option} type="button" aria-pressed={answers[index] === optionIndex} className={answers[index] === optionIndex ? "is-on" : ""} onClick={() => setAnswers(current => current.map((value, i) => i === index ? optionIndex : value))}>{option}</button>)}</div>
      </fieldset>;
    })}
    <div className="xiong-actions">
      <button type="button" className="journey-primary-button" disabled={left > 0} onClick={() => onDone(answers as number[], scale.id === "rqlq" ? activities : [])}>{left ? `还有 ${left} 题未答` : "查看结果并保存"}</button>
      <button type="button" onClick={onCancel}>返回</button>
    </div>
  </div>;
}

export function XiongScalePanel({ slug, initial }: { slug: string; initial?: XiongScale["id"] }) {
  const [entries, setEntries] = useXiongEntries(slug);
  const [active, setActive] = useState<XiongScale | null>(() => XIONG_SCALES.find(scale => scale.id === initial) ?? null);
  const [latest, setLatest] = useState<XiongScaleEntry | null>(null);
  const results = entries.filter((entry): entry is XiongScaleEntry => entry.kind === "scale");
  const detail = (entry: XiongScaleEntry) => { const scale = XIONG_SCALES.find(item => item.id === entry.scale)!; return { scale, result: scoreXiongScale(scale, entry.answers) }; };

  if (active) return <div className="xiong-workspace"><ScaleForm scale={active} onCancel={() => setActive(null)} onDone={(answers, activities) => {
    const result = scoreXiongScale(active, answers);
    if (!result) return;
    const entry: XiongScaleEntry = { id: researchId(), createdAt: new Date().toISOString(), kind: "scale", scale: active.id, answers, summary: result.summary, ...(activities.some(Boolean) ? { activities } : {}) };
    setEntries(current => [entry, ...normalizeXiongEntries(current)].slice(0, 200));
    setLatest(entry); setActive(null);
  }} /></div>;

  const shown = latest && detail(latest);
  return <div className="xiong-workspace">
    <header className="xiong-ws-head"><h2>量表测试</h2><p>量表结果只用于自我了解和研究记录，不能据此诊断，解读请交给医生。</p></header>
    {shown && shown.result && <section className="xiong-ws-card xiong-result" aria-label="本次结果">
      <h3>{shown.scale.title} · 本次结果</h3>{shown.result.lines.map(line => <p key={line}>{line}</p>)}
      {shown.result.flags.length > 0 && <div className="xiong-alert" role="alert">{shown.result.flags.map(flag => <p key={flag}>{flag}</p>)}</div>}
      <p className="xiong-privacy">结果不会发给 AI。分数含义请就诊时交给医生解读。</p>
    </section>}
    <div className="xiong-scale-list">{XIONG_PATIENT_SCALES.map(scale => <button key={scale.id} type="button" onClick={() => { setLatest(null); setActive(scale); }}><b>{scale.title}</b><small>{scale.subtitle} · {scale.duration}</small></button>)}</div>
    <section className="xiong-ws-card" aria-label="历史结果">
      <header className="xiong-list-head"><h3>历史结果（{results.length}）</h3>{entries.length > 0 && <button type="button" onClick={() => downloadCsv(entries)}>导出 CSV</button>}</header>
      {results.length ? results.map(entry => <article className="xiong-entry" key={entry.id}><b>{detail(entry).scale.title}</b><small>{entry.id} · {new Date(entry.createdAt).toLocaleString("zh-CN")}</small><p>{entry.summary}{entry.activities?.some(Boolean) && `；受限活动：${entry.activities.filter(Boolean).join("、")}`}</p>
        <div className="xiong-entry-actions"><button type="button" onClick={() => setLatest(entry)}>查看详情</button><button type="button" className="danger" onClick={() => window.confirm("确定删除这条结果吗？") && setEntries(current => normalizeXiongEntries(current).filter(item => item.id !== entry.id))}>删除</button></div></article>)
        : <p className="xiong-empty">还没有量表结果。</p>}
    </section>
  </div>;
}

// 健康问答：患者端只有“问答填写 / 量表测试”两个入口；原表格版收为医生端小入口（本人 11-09 定），
// 正式版应放进医生后台、登录后查看，见需求页第二十六节“医生端”。
// 11-18 演示版（15 日推进会意见）：求诊进去先分两个入口——网上问诊（原聊天问答，保留作演示）、病例收集（医生端，按门诊病历模板）。
// 原 CRF 版门诊记录表（XiongIntakePanel）保留代码，入口改到病例收集。
export function XiongHealthPanel({ slug, onHome }: { slug: string; onHome?: () => void }) {
  const [view, setView] = useState<"home" | "chat" | "scales" | "doctor">("home");
  const [scaleStart, setScaleStart] = useState<XiongScale["id"] | undefined>();
  const [entries, setEntries] = useXiongEntries(slug);
  if (view === "home") return <div className="xiong-health xiong-entry-home">
    {onHome && <div className="xiong-doctor-bar"><button type="button" onClick={onHome}>‹ 返回首页</button><b>求诊</b></div>}
    <div className="xiong-entry-choice" aria-label="求诊入口">
      <button type="button" onClick={() => setView("chat")}><b>网上问诊</b><small>分步回答、生成就诊报告</small></button>
      <button type="button" onClick={() => setView("doctor")}><b>医生端</b><small>供医生填写病历</small></button>
    </div>
    <p className="xiong-entry-note">演示版，仅供参考学习</p>
  </div>;
  if (view === "doctor") return <div className="xiong-health">
    <div className="xiong-doctor-bar"><button type="button" onClick={() => setView("home")}>‹ 返回</button><b>医生端 · 病例收集（演示）</b></div>
    <XiongCasePanel slug={slug} />
  </div>;
  return <div className="xiong-health">
    {view === "chat" && <XiongChatIntake slug={slug} entries={entries}
      onSave={saved => setEntries(current => [...saved, ...normalizeXiongEntries(current)].slice(0, 200))}
      onRemove={ids => setEntries(current => normalizeXiongEntries(current).filter(entry => !ids.includes(entry.id)))}
      onScales={start => { setScaleStart(start); setView("scales"); }} onDoctor={() => setView("doctor")} onBack={() => setView("home")} />}
    {/* 答题时页面只留答题按钮；量表测试、医生填写入口收进问答头部的“更多”（需求页第二十九节，本人 11-10 定）。 */}
    {view === "scales" && <>
      {/* 量表页顶部加返回（本人 11-11 同意草图）。 */}
      <div className="xiong-doctor-bar"><button type="button" onClick={() => { setScaleStart(undefined); setView("chat"); }}>‹ 返回问答</button><b>量表测试</b></div>
      <XiongScalePanel key={scaleStart ?? "list"} slug={slug} initial={scaleStart} />
      <nav className="xiong-quick" aria-label="健康问答快捷入口">
        {([["chat", "问答填写"], ["scales", "量表测试"]] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={view === id} className={view === id ? "is-on" : ""} onClick={() => { setScaleStart(undefined); setView(id); }}>{label}</button>)}
      </nav>
    </>}
  </div>;
}

export type XiongLecture = { title: string; source: string; href?: string; cover?: string; questions: string[] };
// 名家讲堂：已公开的放链接；熊老团队尚未提供的标“待提供”，不编造视频。
export const XIONG_LECTURES: { group: string; items: XiongLecture[] }[] = [
  { group: "公开讲课", items: [{ title: "小鼻子大健康：日常护鼻注意哪些", source: "CCTV4《健康中国》· 视频号 · 2026年6月7日", href: "https://weixin.qq.com/sph/ANwcSHDcpL", cover: "/assets/xiong/lecture-cover.jpg", questions: ["日常护鼻要注意哪些？", "肺开窍于鼻怎么理解？"] }] },
  { group: "学习班专题报告", items: [{ title: "《鼻全息及五度辨证》专题报告", source: "2025年10月31日 杭州市中医院“熊大经中医鼻科理论传承与创新学习班” · 视频待熊老团队提供", questions: ["什么是鼻五度辨证？", "鼻全息论讲的是什么？"] }] },
  { group: "鼻病与情志", items: [{ title: "鼻腔宽大与情志", source: "科普视频待熊老团队提供", questions: ["鼻腔宽大和情绪有什么关系？"] }] },
];

// 学术动态：只放公开报道的标题、出处和原文链接，不转载正文。
export const XIONG_NEWS: XiongLecture[] = [
  { title: "熊大经全国名中医传承工作站落户杭州市中医院，同步举办“熊大经中医鼻科理论传承与创新学习班”", source: "新华财经 · 2025年11月3日", href: "https://www.cnfin.com/cq-lb/detail/20251103/4328016_1.html", cover: "/assets/xiong/hangzhou-cover.jpg", questions: ["熊氏耳鼻喉科有哪些学术特色？"] },
];

export function XiongNewsPage({ onAsk, onOpen }: { onAsk: Ask; onOpen: (item: XiongLecture, event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  return <div className="xiong-lectures">
    {XIONG_NEWS.map(item => <article className="xiong-lecture" key={item.title}>
      {item.cover && <img src={item.cover} alt="" />}
      <b>{item.title}</b>
      <small>{item.source}{item.cover && " · 封面图片来自公开渠道"}</small>
      {item.href && <a className="xiong-read-link" href={item.href} target="_blank" rel="noopener noreferrer" onClick={event => onOpen(item, event)}>阅读原文 ›</a>}
      <div className="xiong-chips">{item.questions.map(question => <button key={question} type="button" onClick={() => onAsk(question)}>问学：{question}</button>)}</div>
    </article>)}
  </div>;
}

export function XiongLecturePage({ onAsk, onOpen }: { onAsk: Ask; onOpen: (lecture: XiongLecture, event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  return <div className="xiong-lectures">
    {XIONG_LECTURES.map(section => <section key={section.group}><h3>{section.group}</h3>
      {section.items.map(item => <article className="xiong-lecture" key={item.title}>
        {item.href ? <a href={item.href} target="_blank" rel="noopener noreferrer" onClick={event => onOpen(item, event)}>{item.cover && <img src={item.cover} alt="" />}<b>{item.title}</b></a> : <div className="xiong-lecture-pending"><span>视频待提供</span><b>{item.title}</b></div>}
        <small>{item.source}{item.cover && " · 封面图片来自公开渠道"}</small>
        <div className="xiong-chips">{item.questions.map(question => <button key={question} type="button" onClick={() => onAsk(question)}>问学：{question}</button>)}</div>
      </article>)}
    </section>)}
  </div>;
}
