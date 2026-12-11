import React, { useState, useEffect } from "react";
import { initializeApp, getApps } from "firebase/app";
import { getAuth, signInAnonymously } from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  onSnapshot,
} from "firebase/firestore";

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAi6DjVvAJg-LiilZjxSkczl_9jRi0wILk",
  authDomain: "kintai-jp-bc9a9.firebaseapp.com",
  projectId: "kintai-jp-bc9a9",
  storageBucket: "kintai-jp-bc9a9.firebasestorage.app",
  messagingSenderId: "103085580320",
  appId: "1:103085580320:web:e7a028790c139e6c569c45",
};

const APP_ID = "kintai-jp-v1";

const T = {
  zh: {
    title: "员工考勤与工资管理系统",
    admin: "管理员后台",
    emp: "员工手机端",
    kiosk: "iPad 打卡终端",
    demo: "一键初始化测试数据",
    csv: "导出工资 CSV",
    empTab: "员工管理",
    attTab: "考勤记录",
    reqTab: "申请审批",
    payTab: "工资结算",
    devTab: "iPad 授权",
    addEmp: "新增员工",
    clockIn: "上班打卡",
    breakStart: "开始休息",
    breakEnd: "结束休息",
    clockOut: "下班打卡",
  },
  ja: {
    title: "勤怠・給与管理システム",
    admin: "管理者画面",
    emp: "従業員スマホ",
    kiosk: "iPad 打刻端末",
    demo: "テストデータ初期化",
    csv: "給与 CSV 出力",
    empTab: "社員管理",
    attTab: "勤怠一覧",
    reqTab: "申請承認",
    payTab: "給与計算",
    devTab: "iPad 認証",
    addEmp: "社員追加",
    clockIn: "出勤",
    breakStart: "休憩開始",
    breakEnd: "休憩終了",
    clockOut: "退勤",
  },
};

function jstNow() {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const m = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return {
    date: `${m.year}-${m.month}-${m.day}`,
    time: `${m.hour}:${m.minute}`,
    month: `${m.year}-${m.month}`,
    full: `${m.year}-${m.month}-${m.day} ${m.hour}:${m.minute}:${m.second} JST`,
  };
}

function calcHours(r) {
  if (!r.inTime || !r.outTime) return { work: 0, ot: 0, night: 0 };
  const toMin = (s) => {
    const [h, m] = s.split(":").map(Number);
    return h * 60 + m;
  };
  const s = toMin(r.inTime);
  let e = toMin(r.outTime);
  if (e < s) e += 1440;
  let brk = 0;
  if (r.bStart && r.bEnd) brk = Math.max(0, toMin(r.bEnd) - toMin(r.bStart));
  let night = 0;
  for (let i = s; i < e; i++) {
    const mod = i % 1440;
    if (mod >= 1320 || mod < 300) night++;
  }
  const work = Math.max(0, (e - s - brk) / 60);
  return {
    work: +work.toFixed(2),
    ot: +Math.max(0, work - 8).toFixed(2),
    night: +(night / 60).toFixed(2),
  };
}

export default function App() {
  const [lang, setLang] = useState("zh");
  const [portal, setPortal] = useState("admin");
  const [tab, setTab] = useState("empTab");
  const [now, setNow] = useState(jstNow());
  const [db, setDb] = useState(null);
  const [syncOk, setSyncOk] = useState(false);

  const [emps, setEmps] = useState([]);
  const [atts, setAtts] = useState([]);
  const [reqs, setReqs] = useState([]);
  const [slips, setSlips] = useState([]);
  const [devCode, setDevCode] = useState("888666");
  const [bound, setBound] = useState(false);

  const [formEmp, setFormEmp] = useState({
    name: "",
    type: "part",
    rate: 1300,
    commType: "daily",
    commRate: 600,
    pin: "1234",
  });
  const [kNo, setKNo] = useState("S001");
  const [kPin, setKPin] = useState("1234");
  const [kMsg, setKMsg] = useState("");
  const [codeIn, setCodeIn] = useState("");
  const [selEmp, setSelEmp] = useState("S001");
  const [reqForm, setReqForm] = useState({
    cat: "fix",
    date: jstNow().date,
    inTime: "09:00",
    outTime: "18:00",
    newRate: 1350,
    reason: "",
  });

  const t = T[lang];

  useEffect(() => {
    const id = setInterval(() => setNow(jstNow()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      const app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
      const auth = getAuth(app);
      const firestore = getFirestore(app);
      setDb(firestore);

      signInAnonymously(auth).catch(() => {});

      const base = `artifacts/${APP_ID}/public/data`;
      const unsubEmps = onSnapshot(collection(firestore, `${base}/employees`), (snap) => {
        setSyncOk(true);
        setEmps(snap.docs.map((d) => d.data()));
      });
      const unsubAtts = onSnapshot(collection(firestore, `${base}/attendance`), (snap) => {
        const list = snap.docs.map((d) => d.data());
        list.sort((a, b) => (b.id || "").localeCompare(a.id || ""));
        setAtts(list);
      });
      const unsubReqs = onSnapshot(collection(firestore, `${base}/requests`), (snap) => {
        setReqs(snap.docs.map((d) => d.data()));
      });
      const unsubSlips = onSnapshot(collection(firestore, `${base}/payslips`), (snap) => {
        setSlips(snap.docs.map((d) => d.data()));
      });
      const unsubCfg = onSnapshot(doc(firestore, `${base}/config/device`), (snap) => {
        if (snap.exists() && snap.data().code) {
          setDevCode(snap.data().code);
        }
      });

      return () => {
        unsubEmps();
        unsubAtts();
        unsubReqs();
        unsubSlips();
        unsubCfg();
      };
    } catch {
      setSyncOk(false);
    }
  }, []);

  const saveDoc = async (col, id, data) => {
    if (!db) return;
    await setDoc(doc(db, `artifacts/${APP_ID}/public/data/${col}`, id), data, {
      merge: true,
    });
  };

  const initDemo = async () => {
    const m = now.month;
    const dEmps = [
      { no: "S001", name: "佐藤 健太", type: "full", rate: 320000, commType: "monthly", commRate: 15000, pin: "1234", active: true },
      { no: "S002", name: "林 美咲", type: "part", rate: 1300, commType: "daily", commRate: 650, pin: "2222", active: true },
    ];
    for (const e of dEmps) await saveDoc("employees", e.no, e);

    const dAtts = [
      { id: `${m}-01-S001`, date: `${m}-01`, month: m, no: "S001", name: "佐藤 健太", inTime: "09:00", bStart: "12:00", bEnd: "13:00", outTime: "19:30", status: "正常" },
      { id: `${m}-02-S002`, date: `${m}-02`, month: m, no: "S002", name: "林 美咲", inTime: "17:00", bStart: "20:00", bEnd: "20:30", outTime: "23:00", status: "正常" },
    ];
    for (const a of dAtts) await saveDoc("attendance", a.id, a);

    const dReq = {
      id: "R1",
      no: "S002",
      name: "林 美咲",
      cat: "comp",
      date: `${m}-10`,
      inTime: "",
      outTime: "",
      newRate: 0,
      reason: "调休申请（不扣薪）",
      status: "pending",
    };
    await saveDoc("requests", dReq.id, dReq);
    await saveDoc("config", "device", { code: devCode });
  };

  const addEmp = async (e) => {
    e.preventDefault();
    if (!formEmp.name.trim()) return;
    const no = `S${String(emps.length + 1).padStart(3, "0")}`;
    await saveDoc("employees", no, {
      no,
      name: formEmp.name.trim(),
      type: formEmp.type,
      rate: +formEmp.rate,
      commType: formEmp.commType,
      commRate: +formEmp.commRate,
      pin: formEmp.pin || "1234",
      active: true,
    });
    setFormEmp({ ...formEmp, name: "" });
  };

  const doClock = async (field, label) => {
    if (!bound) return setKMsg("设备未授权");
    const emp = emps.find(
      (x) =>
        x.active &&
        x.no.toUpperCase() === kNo.trim().toUpperCase() &&
        x.pin === kPin.trim()
    );
    if (!emp) return setKMsg("工号或 PIN 错误");
    const id = `${now.date}-${emp.no}`;
    const cur = atts.find((a) => a.id === id) || {
      id,
      date: now.date,
      month: now.month,
      no: emp.no,
      name: emp.name,
      inTime: "",
      bStart: "",
      bEnd: "",
      outTime: "",
      status: "正常",
    };
    if (cur[field]) return setKMsg(`今日已打过「${label}」(${cur[field]})`);
    await saveDoc("attendance", id, { ...cur, [field]: now.time });
    setKMsg(`打卡成功：${emp.name} ${label} ${now.time}`);
  };

  const submitReq = async (e) => {
    e.preventDefault();
    const emp = emps.find((x) => x.no === selEmp) || emps[0];
    if (!emp) return;
    const id = `R${Date.now()}`;
    await saveDoc("requests", id, {
      id,
      no: emp.no,
      name: emp.name,
      ...reqForm,
      status: "pending",
    });
    setReqForm({ ...reqForm, reason: "" });
  };

  const reviewReq = async (r, ok) => {
    await saveDoc("requests", r.id, { status: ok ? "approved" : "rejected" });
    if (!ok) return;
    if (r.cat === "fix") {
      const id = `${r.date}-${r.no}`;
      await saveDoc("attendance", id, {
        id,
        date: r.date,
        month: r.date.slice(0, 7),
        no: r.no,
        name: r.name,
        inTime: r.inTime,
        bStart: "",
        bEnd: "",
        outTime: r.outTime,
        status: "补卡已批",
      });
    } else if (r.cat === "comp" || r.cat === "paid") {
      const id = `${r.date}-${r.no}`;
      await saveDoc("attendance", id, {
        id,
        date: r.date,
        month: r.date.slice(0, 7),
        no: r.no,
        name: r.name,
        inTime: r.cat === "paid" ? "09:00" : "",
        bStart: "",
        bEnd: "",
        outTime: r.cat === "paid" ? "18:00" : "",
        status: r.cat === "comp" ? "调休(不扣薪)" : "有薪休假",
      });
    } else if (r.cat === "rate") {
      await saveDoc("employees", r.no, { rate: +r.newRate });
    }
  };

  const calcPayroll = async () => {
    const m = now.month;
    for (const e of emps) {
      const myAtt = atts.filter(
        (a) => a.no === e.no && a.month === m && !(a.status || "").includes("调休")
      );
      let wh = 0,
        oth = 0,
        nh = 0;
      myAtt.forEach((a) => {
        const c = calcHours(a);
        wh += c.work;
        oth += c.ot;
        nh += c.night;
      });
      const base = e.type === "full" ? e.rate : Math.round(wh * e.rate);
      const unit = e.type === "full" ? e.rate / 160 : e.rate;
      const extra = Math.round(oth * unit * 1.25 + nh * unit * 0.25);
      const comm = e.commType === "monthly" ? e.commRate : myAtt.length * e.commRate;
      const old = slips.find((s) => s.no === e.no && s.month === m);
      const id = `${m}-${e.no}`;
      await saveDoc("payslips", id, {
        id,
        month: m,
        no: e.no,
        name: e.name,
        wh: +wh.toFixed(2),
        base,
        extra,
        comm,
        total: base + extra + comm,
        ver: old ? old.ver + 1 : 1,
        pub: old?.pub || false,
        conf: false,
        confAt: "",
      });
    }
  };

  const exportCsv = () => {
    const rows = [
      ["月份", "工号", "姓名", "工时", "基本工资", "加班深夜", "交通费", "应发总额", "确认状态"],
      ...slips.map((s) => [
        s.month,
        s.no,
        s.name,
        s.wh,
        s.base,
        s.extra,
        s.comm,
        s.total,
        s.conf ? `已确认(${s.confAt})` : "未确认",
      ]),
    ];
    const blob = new Blob(["\uFEFF" + rows.map((r) => r.join(",")).join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `payroll_${now.month}.csv`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 text-sm">
      <header className="bg-white border-b p-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-base text-slate-900">{t.title}</span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                syncOk
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-amber-50 text-amber-700 border border-amber-200"
              }`}
            >
              {syncOk ? "云端已连接" : "连接云端中..."}
            </span>
          </div>
          <div className="text-xs text-slate-500 font-mono">{now.full}</div>
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            ["admin", t.admin],
            ["emp", t.emp],
            ["kiosk", t.kiosk],
          ].map(([k, lb]) => (
            <button
              key={k}
              onClick={() => setPortal(k)}
              className={`px-2.5 py-1.5 rounded ${
                portal === k ? "bg-blue-600 text-white" : "bg-slate-100"
              }`}
            >
              {lb}
            </button>
          ))}
          <button
            onClick={() => setLang(lang === "zh" ? "ja" : "zh")}
            className="px-2.5 py-1.5 rounded border"
          >
            {lang === "zh" ? "日本語" : "中文"}
          </button>
          <button onClick={initDemo} className="px-2.5 py-1.5 rounded bg-emerald-600 text-white">
            {t.demo}
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 space-y-4">
        {portal === "admin" && (
          <>
            <div className="flex flex-wrap justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {["empTab", "attTab", "reqTab", "payTab", "devTab"].map((k) => (
                  <button
                    key={k}
                    onClick={() => setTab(k)}
                    className={`px-3 py-1.5 rounded ${
                      tab === k ? "bg-slate-900 text-white" : "bg-white border"
                    }`}
                  >
                    {t[k]}
                  </button>
                ))}
              </div>
              <button onClick={exportCsv} className="px-3 py-1.5 rounded bg-blue-600 text-white text-xs">
                {t.csv}
              </button>
            </div>

            {tab === "empTab" && (
              <div className="space-y-4">
                <form
                  onSubmit={addEmp}
                  className="bg-white p-3 rounded-xl border grid grid-cols-2 sm:grid-cols-6 gap-2"
                >
                  <input
                    placeholder="姓名"
                    value={formEmp.name}
                    onChange={(e) => setFormEmp({ ...formEmp, name: e.target.value })}
                    className="border rounded px-2 py-1.5"
                  />
                  <select
                    value={formEmp.type}
                    onChange={(e) => setFormEmp({ ...formEmp, type: e.target.value })}
                    className="border rounded px-2 py-1.5 bg-white"
                  >
                    <option value="part">パート(时薪)</option>
                    <option value="full">正社員(月薪)</option>
                  </select>
                  <input
                    type="number"
                    placeholder="时薪/月薪"
                    value={formEmp.rate}
                    onChange={(e) => setFormEmp({ ...formEmp, rate: e.target.value })}
                    className="border rounded px-2 py-1.5"
                  />
                  <input
                    type="number"
                    placeholder="交通费"
                    value={formEmp.commRate}
                    onChange={(e) => setFormEmp({ ...formEmp, commRate: e.target.value })}
                    className="border rounded px-2 py-1.5"
                  />
                  <input
                    placeholder="PIN"
                    maxLength={4}
                    value={formEmp.pin}
                    onChange={(e) => setFormEmp({ ...formEmp, pin: e.target.value })}
                    className="border rounded px-2 py-1.5"
                  />
                  <button type="submit" className="bg-blue-600 text-white rounded px-3 py-1.5">
                    {t.addEmp}
                  </button>
                </form>
                <div className="bg-white rounded-xl border divide-y">
                  {emps.map((e) => (
                    <div key={e.no} className="p-3 flex justify-between items-center">
                      <span>
                        <strong>{e.no}</strong> {e.name} ({e.type === "full" ? "正社員" : "パート"}) · ¥
                        {Number(e.rate || 0).toLocaleString()} · 交通¥{e.commRate} · PIN:{e.pin}
                      </span>
                      <button
                        onClick={() => saveDoc("employees", e.no, { active: !e.active })}
                        className="text-xs px-2 py-1 border rounded"
                      >
                        {e.active ? "在职" : "已离职"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "attTab" && (
              <div className="bg-white rounded-xl border divide-y">
                {atts.map((a) => {
                  const c = calcHours(a);
                  return (
                    <div key={a.id} className="p-3 flex flex-wrap justify-between gap-2">
                      <span>
                        {a.date} · <strong>{a.no} {a.name}</strong> ({a.status})
                      </span>
                      <span className="font-mono text-xs">
                        出:{a.inTime || "-"} 休:{a.bStart || "-"}-{a.bEnd || "-"} 退:{a.outTime || "-"}{" "}
                        | 实工:{c.work}h 加班:{c.ot}h 深夜:{c.night}h
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === "reqTab" && (
              <div className="bg-white rounded-xl border divide-y">
                {reqs.map((r) => (
                  <div key={r.id} className="p-3 flex justify-between items-center gap-2">
                    <div>
                      <strong>{r.no} {r.name}</strong> [{r.cat}] {r.date} · {r.reason}
                    </div>
                    {r.status === "pending" ? (
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => reviewReq(r, true)}
                          className="px-2.5 py-1 bg-emerald-600 text-white rounded text-xs"
                        >
                          批准
                        </button>
                        <button
                          onClick={() => reviewReq(r, false)}
                          className="px-2.5 py-1 bg-rose-600 text-white rounded text-xs"
                        >
                          驳回
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500">{r.status}</span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {tab === "payTab" && (
              <div className="space-y-3">
                <button
                  onClick={calcPayroll}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                >
                  生成/刷新 {now.month} 工资单
                </button>
                <div className="bg-white rounded-xl border divide-y">
                  {slips.map((s) => (
                    <div key={s.id} className="p-3 flex flex-wrap justify-between items-center gap-2">
                      <div>
                        <strong>{s.no} {s.name}</strong> (v{s.ver}) · 工时:{s.wh}h · 基本¥
                        {Number(s.base || 0).toLocaleString()} + 加班深夜¥{s.extra} + 交通¥{s.comm} ={" "}
                        <strong className="text-blue-700">
                          ¥{Number(s.total || 0).toLocaleString()}
                        </strong>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span>
                          {s.conf ? `已确认(${s.confAt})` : s.pub ? "已发布/待确认" : "未发布"}
                        </span>
                        <button
                          onClick={() => saveDoc("payslips", s.id, { pub: true, conf: false })}
                          className="px-2.5 py-1 bg-emerald-600 text-white rounded"
                        >
                          发布
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "devTab" && (
              <div className="bg-white p-4 rounded-xl border space-y-2">
                <div>
                  当前 iPad 授权码：{" "}
                  <strong className="text-lg font-mono text-blue-600">{devCode}</strong>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      const code = String(Math.floor(100000 + Math.random() * 900000));
                      setDevCode(code);
                      await saveDoc("config", "device", { code });
                    }}
                    className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs"
                  >
                    刷新授权码
                  </button>
                  <button
                    onClick={() => setBound(false)}
                    className="px-3 py-1.5 border rounded text-xs"
                  >
                    撤销当前设备授权
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {portal === "emp" && (
          <div className="max-w-md mx-auto space-y-4">
            <div className="bg-white p-3 rounded-xl border flex justify-between items-center">
              <span>当前员工：</span>
              <select
                value={selEmp}
                onChange={(e) => setSelEmp(e.target.value)}
                className="border rounded px-2 py-1 bg-white"
              >
                {emps.map((e) => (
                  <option key={e.no} value={e.no}>
                    {e.no} {e.name}
                  </option>
                ))}
              </select>
            </div>
            <form onSubmit={submitReq} className="bg-white p-4 rounded-xl border space-y-2.5">
              <div className="font-bold">提交补卡 / 请假 / 调休 / 调薪申请</div>
              <select
                value={reqForm.cat}
                onChange={(e) => setReqForm({ ...reqForm, cat: e.target.value })}
                className="w-full border rounded px-2.5 py-1.5 bg-white"
              >
                <option value="fix">补卡修改</option>
                <option value="comp">调休（不扣薪）</option>
                <option value="paid">有薪休假</option>
                <option value="rate">时薪变更申请</option>
              </select>
              <input
                type="date"
                value={reqForm.date}
                onChange={(e) => setReqForm({ ...reqForm, date: e.target.value })}
                className="w-full border rounded px-2.5 py-1.5"
              />
              {reqForm.cat === "fix" && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="time"
                    value={reqForm.inTime}
                    onChange={(e) => setReqForm({ ...reqForm, inTime: e.target.value })}
                    className="border rounded px-2 py-1.5"
                  />
                  <input
                    type="time"
                    value={reqForm.outTime}
                    onChange={(e) => setReqForm({ ...reqForm, outTime: e.target.value })}
                    className="border rounded px-2 py-1.5"
                  />
                </div>
              )}
              {reqForm.cat === "rate" && (
                <input
                  type="number"
                  value={reqForm.newRate}
                  onChange={(e) => setReqForm({ ...reqForm, newRate: e.target.value })}
                  className="w-full border rounded px-2.5 py-1.5"
                />
              )}
              <input
                placeholder="申请原因"
                value={reqForm.reason}
                onChange={(e) => setReqForm({ ...reqForm, reason: e.target.value })}
                className="w-full border rounded px-2.5 py-1.5"
              />
              <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded-lg">
                提交申请
              </button>
            </form>
            <div className="bg-white p-4 rounded-xl border space-y-2">
              <div className="font-bold">我的工资单</div>
              {slips
                .filter((s) => s.no === selEmp && s.pub)
                .map((s) => (
                  <div key={s.id} className="p-3 bg-slate-50 rounded border space-y-1.5">
                    <div className="flex justify-between font-bold">
                      <span>
                        {s.month} (v{s.ver})
                      </span>
                      <span>¥{Number(s.total || 0).toLocaleString()}</span>
                    </div>
                    <div className="text-xs text-slate-600">
                      基本¥{s.base} · 加班深夜¥{s.extra} · 交通¥{s.comm}
                    </div>
                    {s.conf ? (
                      <div className="text-xs text-emerald-700">✓ 已确认 ({s.confAt})</div>
                    ) : (
                      <button
                        onClick={() => saveDoc("payslips", s.id, { conf: true, confAt: now.full })}
                        className="w-full py-1.5 bg-emerald-600 text-white rounded text-xs"
                      >
                        确认工资单
                      </button>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}

        {portal === "kiosk" && (
          <div className="max-w-sm mx-auto bg-white p-5 rounded-xl border space-y-3">
            <div className="font-bold text-center text-base">{t.kiosk}</div>
            {!bound ? (
              <div className="space-y-2">
                <input
                  placeholder="输入6位授权码 (默认888666)"
                  value={codeIn}
                  onChange={(e) => setCodeIn(e.target.value)}
                  className="w-full border rounded px-3 py-2 font-mono"
                />
                <button
                  onClick={() => setBound(codeIn.trim() === devCode)}
                  className="w-full py-2 bg-blue-600 text-white rounded-lg"
                >
                  绑定此 iPad
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <input
                  placeholder="工号 (如 S001)"
                  value={kNo}
                  onChange={(e) => setKNo(e.target.value)}
                  className="w-full border rounded px-3 py-2 font-mono"
                />
                <input
                  type="password"
                  placeholder="PIN (如 1234)"
                  value={kPin}
                  onChange={(e) => setKPin(e.target.value)}
                  className="w-full border rounded px-3 py-2 font-mono"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => doClock("inTime", t.clockIn)}
                    className="py-2.5 bg-emerald-600 text-white rounded-lg font-semibold"
                  >
                    {t.clockIn}
                  </button>
                  <button
                    onClick={() => doClock("bStart", t.breakStart)}
                    className="py-2.5 bg-amber-600 text-white rounded-lg font-semibold"
                  >
                    {t.breakStart}
                  </button>
                  <button
                    onClick={() => doClock("bEnd", t.breakEnd)}
                    className="py-2.5 bg-sky-600 text-white rounded-lg font-semibold"
                  >
                    {t.breakEnd}
                  </button>
                  <button
                    onClick={() => doClock("outTime", t.clockOut)}
                    className="py-2.5 bg-blue-600 text-white rounded-lg font-semibold"
                  >
                    {t.clockOut}
                  </button>
                </div>
                {kMsg && <div className="p-2.5 bg-blue-50 text-blue-900 rounded text-xs">{kMsg}</div>}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
