 import React, { useState, useEffect } from "react";
import { Users, Clock, Globe, ShieldCheck, Tablet, Download } from "lucide-react";

const I18N = {
  zh: {
    title: "员工考勤与工资管理系统",
    admin: "管理员后台",
    emp: "员工手机端",
    kiosk: "iPad 打卡终端",
    addEmp: "添加员工",
    clockIn: "上班打卡",
    clockOut: "下班打卡",
    authCode: "6位设备授权码",
    bind: "授权绑定此 iPad",
    exportCsv: "导出工资 CSV",
  },
  ja: {
    title: "勤怠・給与管理システム",
    admin: "管理者画面",
    emp: "従業員スマホ",
    kiosk: "iPad 打刻端末",
    addEmp: "社員追加",
    clockIn: "出勤",
    clockOut: "退勤",
    authCode: "6桁認証コード",
    bind: "端末認証",
    exportCsv: "CSV 出力",
  },
};

export default function App() {
  const [lang, setLang] = useState("zh");
  const [portal, setPortal] = useState("admin");
  const [jstTime, setJstTime] = useState("");
  const [employees, setEmployees] = useState([
    { id: "1", no: "S001", name: "佐藤 健太", type: "正社員", pay: "月給 ¥320,000", pin: "1234" },
    { id: "2", no: "S002", name: "林 美咲", type: "パート", pay: "時給 ¥1,300", pin: "2222" },
  ]);
  const [logs, setLogs] = useState([]);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState("パート");
  const [newRate, setNewRate] = useState("1250");
  const [code, setCode] = useState("888666");
  const [bound, setBound] = useState(false);
  const [empNo, setEmpNo] = useState("S002");
  const [pin, setPin] = useState("2222");
  const [msg, setMsg] = useState("");

  const t = I18N[lang];

  useEffect(() => {
    const update = () => {
      const now = new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });
      setJstTime(now);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const nextNo = `S${String(employees.length + 1).padStart(3, "0")}`;
    setEmployees([
      ...employees,
      {
        id: String(Date.now()),
        no: nextNo,
        name: newName.trim(),
        type: newType,
        pay: newType === "正社員" ? `月給 ¥${Number(newRate).toLocaleString()}` : `時給 ¥${Number(newRate).toLocaleString()}`,
        pin: "1234",
      },
    ]);
    setNewName("");
  };

  const handleClock = (action) => {
    const emp = employees.find((x) => x.no === empNo.trim() && x.pin === pin.trim());
    if (!emp) {
      setMsg("工号或 PIN 密码错误");
      return;
    }
    const entry = `${jstTime} | ${emp.no} ${emp.name} | ${action}`;
    setLogs([entry, ...logs]);
    setMsg(`打卡成功：${entry}`);
  };

  const handleExport = () => {
    const csv = "\uFEFF工号,姓名,雇佣形态,薪资标准\n" +
      employees.map((e) => `${e.no},${e.name},${e.type},"${e.pay}"`).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "employees_payroll.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-white border-b px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 font-bold text-base">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <span>{t.title}</span>
          </div>
          <div className="text-xs text-slate-500">JST: {jstTime}</div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button onClick={() => setPortal("admin")} className={`px-3 py-1.5 rounded ${portal === "admin" ? "bg-blue-600 text-white" : "bg-slate-100"}`}>{t.admin}</button>
          <button onClick={() => setPortal("emp")} className={`px-3 py-1.5 rounded ${portal === "emp" ? "bg-blue-600 text-white" : "bg-slate-100"}`}>{t.emp}</button>
          <button onClick={() => setPortal("kiosk")} className={`px-3 py-1.5 rounded ${portal === "kiosk" ? "bg-blue-600 text-white" : "bg-slate-100"}`}>{t.kiosk}</button>
          <button onClick={() => setLang(lang === "zh" ? "ja" : "zh")} className="px-2.5 py-1.5 rounded border flex items-center gap-1">
            <Globe className="w-3.5 h-3.5" /> {lang === "zh" ? "日本語" : "中文"}
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-4">
        {portal === "admin" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-white p-4 rounded-xl border">
              <div className="flex items-center gap-2 font-semibold">
                <Users className="w-4 h-4 text-blue-600" /> 在职人数：{employees.length}
              </div>
              <button onClick={handleExport} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs flex items-center gap-1">
                <Download className="w-3.5 h-3.5" /> {t.exportCsv}
              </button>
            </div>

            <form onSubmit={handleAdd} className="bg-white p-4 rounded-xl border grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input placeholder="员工姓名" value={newName} onChange={(e) => setNewName(e.target.value)} className="border rounded-lg px-3 py-2 text-sm" />
              <select value={newType} onChange={(e) => setNewType(e.target.value)} className="border rounded-lg px-3 py-2 text-sm bg-white">
                <option value="パート">パート</option>
                <option value="正社員">正社員</option>
              </select>
              <input type="number" placeholder="时薪或月薪" value={newRate} onChange={(e) => setNewRate(e.target.value)} className="border rounded-lg px-3 py-2 text-sm" />
              <button type="submit" className="bg-blue-600 text-white rounded-lg px-3 py-2 text-sm font-medium">{t.addEmp}</button>
            </form>

            <div className="bg-white rounded-xl border divide-y text-sm">
              {employees.map((e) => (
                <div key={e.id} className="p-3 flex justify-between">
                  <span><strong>{e.no}</strong> {e.name} ({e.type})</span>
                  <span className="text-slate-600">{e.pay} · PIN:{e.pin}</span>
                </div>
              ))}
            </div>

            <div className="bg-white p-4 rounded-xl border space-y-2">
              <div className="font-semibold text-sm flex items-center gap-1.5"><Clock className="w-4 h-4 text-blue-600" /> 打卡记录</div>
              {logs.length === 0 ? <div className="text-xs text-slate-400">暂无打卡记录</div> : logs.map((l, i) => <div key={i} className="text-xs font-mono">{l}</div>)}
            </div>
          </div>
        )}

        {portal === "emp" && (
          <div className="bg-white p-5 rounded-xl border space-y-3 text-sm">
            <div className="font-bold">员工个人考勤与工资单查询</div>
            <p className="text-slate-600">当前账号：S002 林 美咲（パート · 時給 ¥1,300 · 交通费另计）</p>
            <div className="p-3 rounded-lg bg-slate-50 border text-xs space-y-1">
              <div>最近打卡记录：{logs[0] || "今日尚无打卡"}</div>
              <div>本月工资单确认状态：待员工确认</div>
            </div>
          </div>
        )}

        {portal === "kiosk" && (
          <div className="max-w-md mx-auto bg-white p-5 rounded-xl border space-y-4">
            <div className="font-bold text-center flex items-center justify-center gap-2">
              <Tablet className="w-5 h-5 text-blue-600" /> {t.kiosk}
            </div>
            {!bound ? (
              <div className="space-y-2">
                <label className="block text-xs text-slate-500">{t.authCode}（默认 888666）</label>
                <input value={code} onChange={(e) => setCode(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm font-mono" />
                <button onClick={() => setBound(code.trim() === "888666")} className="w-full py-2 rounded-lg bg-blue-600 text-white text-sm font-medium">{t.bind}</button>
              </div>
            ) : (
              <div className="space-y-3">
                <input placeholder="工号 (如 S002)" value={empNo} onChange={(e) => setEmpNo(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm font-mono" />
                <input type="password" placeholder="PIN (如 2222)" value={pin} onChange={(e) => setPin(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm font-mono" />
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => handleClock(t.clockIn)} className="py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold">{t.clockIn}</button>
                  <button onClick={() => handleClock(t.clockOut)} className="py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold">{t.clockOut}</button>
                </div>
                {msg && <div className="p-2.5 rounded-lg bg-slate-100 text-xs">{msg}</div>}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}text-slate
