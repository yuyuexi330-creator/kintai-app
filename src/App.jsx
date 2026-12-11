import React, { useState, useEffect } from "react";
import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
} from "firebase/firestore";
import {
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  FileSpreadsheet,
  Tablet,
  Globe,
  ShieldCheck,
  Plus,
  RefreshCw,
  Download,
  UserCheck,
  AlertTriangle,
  Wallet,
  Calendar,
  History,
  Trash2,
  LogOut,
} from "lucide-react";

// 可选：填入您自己的 Firebase config；留空时会自动使用本地存储/内置演示兜底，不影响页面打开与部署
const DEFAULT_FIREBASE_CONFIG = typeof __firebase_config !== "undefined" && __firebase_config
  ? (typeof __firebase_config === "string" ? JSON.parse(__firebase_config) : __firebase_config)
  : null;

const APP_ID = typeof __app_id !== "undefined" && __app_id ? __app_id : "kintai-jp-system";

const I18N = {
  zh: {
    title: "员工考勤与工资管理系统",
    subTitle: "日本企业出勤・加班・交通费・給与管理",
    portalAdmin: "管理员后台",
    portalEmp: "员工手机端",
    portalKiosk: "iPad 打卡终端",
    initDemo: "一键初始化测试数据",
    resetDemo: "清空测试数据",
    jstNow: "日本时间 (JST)",
    totalEmp: "在职员工",
    todayClocked: "今日已打卡",
    pendingReq: "待审批申请",
    unconfirmedPayslip: "待员工确认工资单",
    empList: "员工管理",
    attList: "考勤记录",
    reqList: "申请审批",
    payList: "工资结算与工资单",
    deviceList: "iPad 设备授权",
    auditList: "操作审计记录",
    exportCsv: "导出 CSV (Excel)",
    addEmp: "新增员工",
    empNo: "工号",
    name: "姓名",
    empType: "雇佣形态",
    fullTime: "正社員(月薪)",
    partTime: "パート(时薪)",
    baseSalary: "固定月薪(円)",
    hourlyRate: "当前时薪(円)",
    commuteType: "交通费规则",
    commuteMonthly: "每月固定",
    commuteDaily: "按出勤日定额",
    commuteActual: "按实际往返",
    commuteRate: "交通费金额(円)",
    pin: "4位 PIN",
    status: "状态",
    active: "在职",
    retired: "离职",
    clockIn: "上班打卡",
    breakStart: "开始休息",
    breakEnd: "结束休息",
    clockOut: "下班打卡",
    kioskAuthTitle: "iPad 固定终端设备授权",
    kioskAuthDesc: "请输入管理员在后台生成的 6 位授权码绑定此 iPad：",
    bindDevice: "绑定终端",
    unbindDevice: "撤销设备授权",
    genCode: "生成 6 位授权码",
    submitReq: "提交申请",
    approve: "批准",
    reject: "驳回",
    calcPay: "生成/刷新本月工资单",
    publishPay: "发布工资单",
    confirmPay: "确认工资单",
    confirmed: "已确认",
    unconfirmed: "未确认",
  },
  ja: {
    title: "勤怠・給与管理システム",
    subTitle: "出勤・時間外・深夜・法定休日・交通費・給与明細",
    portalAdmin: "管理者画面",
    portalEmp: "従業員スマホ",
    portalKiosk: "iPad 打刻端末",
    initDemo: "テストデータ初期化",
    resetDemo: "テストデータ削除",
    jstNow: "日本時間 (JST)",
    totalEmp: "在籍社員数",
    todayClocked: "本日打刻済",
    pendingReq: "承認待ち申請",
    unconfirmedPayslip: "未確認給与明細",
    empList: "社員管理",
    attList: "勤怠一覧",
    reqList: "申請承認",
    payList: "給与計算・明細",
    deviceList: "iPad 端末管理",
    auditList: "操作ログ",
    exportCsv: "CSV 出力",
    addEmp: "社員追加",
    empNo: "社員番号",
    name: "氏名",
    empType: "雇用区分",
    fullTime: "正社員(月給)",
    partTime: "パート(時給)",
    baseSalary: "基本月給(円)",
    hourlyRate: "現在時給(円)",
    commuteType: "交通費区分",
    commuteMonthly: "月額固定",
    commuteDaily: "出勤日定額",
    commuteActual: "実費精算",
    commuteRate: "交通費単価(円)",
    pin: "4桁 PIN",
    status: "状態",
    active: "在籍",
    retired: "退職",
    clockIn: "出勤",
    breakStart: "休憩開始",
    breakEnd: "休憩終了",
    clockOut: "退勤",
    kioskAuthTitle: "iPad 端末認証",
    kioskAuthDesc: "管理画面で発行した 6 桁の認証コードを入力してください：",
    bindDevice: "端末を認証",
    unbindDevice: "端末認証解除",
    genCode: "6桁コード発行",
    submitReq: "申請する",
    approve: "承認",
    reject: "却下",
    calcPay: "当月給与計算",
    publishPay: "給与明細公開",
    confirmPay: "明細を確認する",
    confirmed: "確認済",
    unconfirmed: "未確認",
  },
};

function getTokyoNow() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const dateStr = `${map.year}-${map.month}-${map.day}`;
  const timeStr = `${map.hour}:${map.minute}`;
  const monthStr = `${map.year}-${map.month}`;
  return {
    dateStr,
    timeStr,
    monthStr,
    fullStr: `${dateStr} ${map.hour}:${map.minute}:${map.second} JST`,
  };
}

function parseMinutes(hhmm) {
  if (!hhmm || !hhmm.includes(":")) return null;
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function calcAttendanceMetrics(rec) {
  const inMin = parseMinutes(rec.clockIn);
  const outMinRaw = parseMinutes(rec.clockOut);
  const bStart = parseMinutes(rec.breakStart);
  const bEnd = parseMinutes(rec.breakEnd);

  let breakMin = Number(rec.manualBreakMin ?? 0);
  if (!rec.manualBreakMin && bStart !== null && bEnd !== null && bEnd > bStart) {
    breakMin = bEnd - bStart;
  }

  if (inMin === null || outMinRaw === null) {
    return {
      breakMin,
      workHours: 0,
      regularHours: 0,
      overtimeHours: 0,
      nightHours: 0,
      holidayHours: 0,
      abnormal: Boolean(rec.clockIn && !rec.clockOut),
    };
  }

  let outMin = outMinRaw;
  if (outMin < inMin) outMin += 24 * 60; // 跨日处理

  const totalSpanMin = Math.max(0, outMin - inMin - breakMin);
  const workHours = Number((totalSpanMin / 60).toFixed(2));

  // 深夜时段简化估算：22:00(1320) ~ 次日05:00(1740)
  let nightMin = 0;
  for (let m = inMin; m < outMin; m++) {
    const mod = m % (24 * 60);
    if (mod >= 22 * 60 || mod < 5 * 60) {
      nightMin++;
    }
  }
  if (bStart !== null && bEnd !== null) {
    const endAdj = bEnd < bStart ? bEnd + 24 * 60 : bEnd;
    for (let m = bStart; m < endAdj; m++) {
      const mod = m % (24 * 60);
      if (mod >= 22 * 60 || mod < 5 * 60) {
        nightMin = Math.max(0, nightMin - 1);
      }
    }
  }

  const isHoliday = rec.dayType === "holiday";
  const holidayHours = isHoliday ? workHours : 0;
  const nonHolidayHours = isHoliday ? 0 : workHours;
  const regularHours = Number(Math.min(8, nonHolidayHours).toFixed(2));
  const overtimeHours = Number(Math.max(0, nonHolidayHours - 8).toFixed(2));
  const nightHours = Number((nightMin / 60).toFixed(2));

  return {
    breakMin,
    workHours,
    regularHours,
    overtimeHours,
    nightHours,
    holidayHours,
    abnormal: false,
  };
}

const STORAGE_KEYS = {
  employees: `${APP_ID}_employees`,
  attendance: `${APP_ID}_attendance`,
  requests: `${APP_ID}_requests`,
  payslips: `${APP_ID}_payslips`,
  devices: `${APP_ID}_devices`,
  audits: `${APP_ID}_audits`,
  boundDeviceId: `${APP_ID}_bound_device_id`,
};

function loadLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveLocal(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage quota errors
  }
}

export default function App() {
  const [lang, setLang] = useState("zh");
  const [portal, setPortal] = useState("admin"); // admin | employee | kiosk
  const [adminTab, setAdminTab] = useState("dashboard");
  const [jst, setJst] = useState(getTokyoNow());
  const [user, setUser] = useState(null);
  const [db, setDb] = useState(null);
  const [cloudMode, setCloudMode] = useState(false);

  const [employees, setEmployees] = useState(() => loadLocal(STORAGE_KEYS.employees, []));
  const [attendance, setAttendance] = useState(() => loadLocal(STORAGE_KEYS.attendance, []));
  const [requests, setRequests] = useState(() => loadLocal(STORAGE_KEYS.requests, []));
  const [payslips, setPayslips] = useState(() => loadLocal(STORAGE_KEYS.payslips, []));
  const [devices, setDevices] = useState(() =>
    loadLocal(STORAGE_KEYS.devices, [
      { id: "DEV-IPAD-01", name: "前台固定 iPad #1", code: "888666", active: true },
    ])
  );
  const [audits, setAudits] = useState(() => loadLocal(STORAGE_KEYS.audits, []));

  const [boundDeviceId, setBoundDeviceId] = useState(() =>
    loadLocal(STORAGE_KEYS.boundDeviceId, null)
  );
  const [authCodeInput, setAuthCodeInput] = useState("");
  const [kioskEmpNo, setKioskEmpNo] = useState("S001");
  const [kioskPin, setKioskPin] = useState("1234");
  const [kioskAction, setKioskAction] = useState("clockIn");
  const [kioskMsg, setKioskMsg] = useState("");

  const [selectedEmpId, setSelectedEmpId] = useState("E001");
  const [payMonth, setPayMonth] = useState(() => getTokyoNow().monthStr);

  // 新增员工表单
  const [newEmp, setNewEmp] = useState({
    empNo: "",
    name: "",
    type: "part",
    baseSalary: 250000,
    hourlyRate: 1250,
    commuteType: "daily",
    commuteRate: 600,
    pin: "1234",
  });

  // 员工申请表单
  const [reqForm, setReqForm] = useState({
    category: "fix_clock", // fix_clock | paid_leave | unpaid_leave | comp_leave | rate_change | commute_change
    date: getTokyoNow().dateStr,
    clockIn: "09:00",
    clockOut: "18:00",
    newRate: 1350,
    reason: "",
  });

  const t = I18N[lang];

  useEffect(() => {
    const timer = setInterval(() => setJst(getTokyoNow()), 1000);
    return () => clearInterval(timer);
  }, []);

  // 初始化 Firebase（若配置了有效 apiKey 则启用 Firestore 云端同步，否则自动使用本地持久化）
  useEffect(() => {
    if (!DEFAULT_FIREBASE_CONFIG || !DEFAULT_FIREBASE_CONFIG.apiKey) {
      setCloudMode(false);
      return;
    }
    try {
      const app = getApps().length ? getApps()[0] : initializeApp(DEFAULT_FIREBASE_CONFIG);
      const auth = getAuth(app);
      const firestore = getFirestore(app);
      setDb(firestore);
      setCloudMode(true);

      signInAnonymously(auth).catch(() => {});
      const unsubAuth = onAuthStateChanged(auth, (u) => {
        setUser(u);
      });

      const basePath = `artifacts/${APP_ID}/public/data`;
      const unsubs = [
        onSnapshot(collection(firestore, `${basePath}/employees`), (snap) => {
          setEmployees(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }),
        onSnapshot(collection(firestore, `${basePath}/attendance`), (snap) => {
          setAttendance(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }),
        onSnapshot(collection(firestore, `${basePath}/requests`), (snap) => {
          setRequests(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }),
        onSnapshot(collection(firestore, `${basePath}/payslips`), (snap) => {
          setPayslips(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }),
        onSnapshot(collection(firestore, `${basePath}/devices`), (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          if (list.length) setDevices(list);
        }),
        onSnapshot(
          query(collection(firestore, `${basePath}/audits`), orderBy("createdAt", "desc")),
          (snap) => {
            setAudits(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          }
        ),
      ];

      return () => {
        unsubAuth();
        unsubs.forEach((u) => u());
      };
    } catch {
      setCloudMode(false);
    }
  }, []);

  useEffect(() => {
    if (!cloudMode) saveLocal(STORAGE_KEYS.employees, employees);
  }, [employees, cloudMode]);
  useEffect(() => {
    if (!cloudMode) saveLocal(STORAGE_KEYS.attendance, attendance);
  }, [attendance, cloudMode]);
  useEffect(() => {
    if (!cloudMode) saveLocal(STORAGE_KEYS.requests, requests);
  }, [requests, cloudMode]);
  useEffect(() => {
    if (!cloudMode) saveLocal(STORAGE_KEYS.payslips, payslips);
  }, [payslips, cloudMode]);
  useEffect(() => {
    if (!cloudMode) saveLocal(STORAGE_KEYS.devices, devices);
  }, [devices, cloudMode]);
  useEffect(() => {
    if (!cloudMode) saveLocal(STORAGE_KEYS.audits, audits);
  }, [audits, cloudMode]);
  useEffect(() => {
    saveLocal(STORAGE_KEYS.boundDeviceId, boundDeviceId);
  }, [boundDeviceId]);

  const persistSet = async (colName, id, data) => {
    if (cloudMode && db) {
      await setDoc(doc(db, `artifacts/${APP_ID}/public/data/${colName}`, id), data, {
        merge: true,
      });
    } else {
      const setterMap = {
        employees: setEmployees,
        attendance: setAttendance,
        requests: setRequests,
        payslips: setPayslips,
        devices: setDevices,
      };
      const setter = setterMap[colName];
      if (setter) {
        setter((prev) => {
          const exists = prev.some((item) => item.id === id);
          return exists
            ? prev.map((item) => (item.id === id ? { ...item, ...data, id } : item))
            : [{ ...data, id }, ...prev];
        });
      }
    }
  };

  const logAudit = async (action, detail) => {
    const entry = {
      id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actor: portal === "admin" ? "管理员" : portal === "kiosk" ? "iPad终端" : "员工",
      action,
      detail,
      createdAt: getTokyoNow().fullStr,
    };
    if (cloudMode && db) {
      await setDoc(doc(db, `artifacts/${APP_ID}/public/data/audits`, entry.id), entry);
    } else {
      setAudits((prev) => [entry, ...prev]);
    }
  };

  const initDemoData = async () => {
    const m = getTokyoNow().monthStr;
    const demoEmps = [
      {
        id: "E001",
        empNo: "S001",
        name: "佐藤 健太",
        type: "full",
        baseSalary: 320000,
        hourlyRate: 0,
        commuteType: "monthly",
        commuteRate: 15000,
        pin: "1234",
        status: "active",
        joinedAt: "2025-04-01",
      },
      {
        id: "E002",
        empNo: "S002",
        name: "林 美咲",
        type: "part",
        baseSalary: 0,
        hourlyRate: 1300,
        commuteType: "daily",
        commuteRate: 650,
        pin: "2222",
        status: "active",
        joinedAt: "2026-02-10",
      },
      {
        id: "E003",
        empNo: "S003",
        name: "陈 子轩",
        type: "part",
        baseSalary: 0,
        hourlyRate: 1250,
        commuteType: "actual",
        commuteRate: 580,
        pin: "3333",
        status: "active",
        joinedAt: "2026-05-01",
      },
    ];
    const demoAtt = [
      {
        id: `ATT-${m}-01-E001`,
        empId: "E001",
        empNo: "S001",
        empName: "佐藤 健太",
        date: `${m}-01`,
        month: m,
        clockIn: "09:00",
        clockOut: "19:30",
        breakStart: "12:00",
        breakEnd: "13:00",
        dayType: "normal",
        status: "normal",
      },
      {
        id: `ATT-${m}-02-E002`,
        empId: "E002",
        empNo: "S002",
        empName: "林 美咲",
        date: `${m}-02`,
        month: m,
        clockIn: "10:00",
        clockOut: "16:30",
        breakStart: "12:30",
        breakEnd: "13:00",
        dayType: "normal",
        status: "normal",
      },
      {
        id: `ATT-${m}-03-E003`,
        empId: "E003",
        empNo: "S003",
        empName: "陈 子轩",
        date: `${m}-03`,
        month: m,
        clockIn: "17:00",
        clockOut: "23:00",
        breakStart: "20:00",
        breakEnd: "20:30",
        dayType: "normal",
        status: "normal",
      },
    ];
    const demoReq = [
      {
        id: "REQ-DEMO-1",
        empId: "E002",
        empNo: "S002",
        empName: "林 美咲",
        category: "comp_leave",
        date: `${m}-15`,
        clockIn: "09:00",
        clockOut: "18:00",
        newRate: 1300,
        reason: "周末支援活动调休（不扣薪、不记缺勤）",
        status: "pending",
      },
    ];

    for (const e of demoEmps) await persistSet("employees", e.id, e);
    for (const a of demoAtt) await persistSet("attendance", a.id, a);
    for (const r of demoReq) await persistSet("requests", r.id, r);
    await logAudit("初始化测试数据", "生成 3 名示例员工、当月考勤记录及 1 条调休申请");
  };

  const clearAllData = async () => {
    if (!cloudMode) {
      setEmployees([]);
      setAttendance([]);
      setRequests([]);
      setPayslips([]);
      setAudits([]);
      Object.values(STORAGE_KEYS).forEach((k) => {
        if (k !== STORAGE_KEYS.boundDeviceId) localStorage.removeItem(k);
      });
    } else if (db) {
      const cols = ["employees", "attendance", "requests", "payslips", "audits"];
      const stateMap = {
        employees,
        attendance,
        requests,
        payslips,
        audits,
      };
      for (const c of cols) {
        for (const item of stateMap[c] || []) {
          await deleteDoc(doc(db, `artifacts/${APP_ID}/public/data/${c}`, item.id));
        }
      }
    }
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    if (!newEmp.name.trim()) return;
    const nextNum = employees.length + 1;
    const empNo = newEmp.empNo.trim() || `S${String(nextNum).padStart(3, "0")}`;
    const id = `E${Date.now()}`;
    const record = {
      id,
      empNo,
      name: newEmp.name.trim(),
      type: newEmp.type,
      baseSalary: Number(newEmp.baseSalary) || 0,
      hourlyRate: Number(newEmp.hourlyRate) || 0,
      commuteType: newEmp.commuteType,
      commuteRate: Number(newEmp.commuteRate) || 0,
      pin: newEmp.pin || "1234",
      status: "active",
      joinedAt: getTokyoNow().dateStr,
    };
    await persistSet("employees", id, record);
    await logAudit("新增员工", `${empNo} ${record.name} (${record.type})`);
    setNewEmp({ ...newEmp, empNo: "", name: "" });
  };

  const handleToggleEmpStatus = async (emp) => {
    const nextStatus = emp.status === "active" ? "retired" : "active";
    const patch = {
      status: nextStatus,
      ...(nextStatus === "retired" ? { leftAt: getTokyoNow().dateStr } : {}),
    };
    await persistSet("employees", emp.id, patch);
    await logAudit("变更员工状态", `${emp.empNo} ${emp.name} -> ${nextStatus}`);
  };

  const handleBindDevice = async () => {
    const matched = devices.find(
      (d) => d.active && String(d.code).trim() === String(authCodeInput).trim()
    );
    if (!matched) {
      setKioskMsg("授权码无效或设备已撤销");
      return;
    }
    setBoundDeviceId(matched.id);
    setAuthCodeInput("");
    setKioskMsg(`已绑定终端：${matched.name}`);
    await logAudit("绑定 iPad 终端", `${matched.name} (${matched.id})`);
  };

  const handleGenerateDeviceCode = async () => {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const dev = devices[0] || {
      id: "DEV-IPAD-01",
      name: "前台固定 iPad #1",
      code,
      active: true,
    };
    const updated = { ...dev, code, active: true };
    await persistSet("devices", updated.id, updated);
    await logAudit("生成 iPad 授权码", `${updated.name} -> ${code}`);
  };

  const handleKioskClock = async (e) => {
    e.preventDefault();
    const activeDev = devices.find((d) => d.id === boundDeviceId && d.active);
    if (!activeDev) {
      setKioskMsg("当前 iPad 尚未获得有效授权，请联系管理员");
      return;
    }
    const emp = employees.find(
      (item) =>
        item.status === "active" &&
        item.empNo.toLowerCase() === kioskEmpNo.trim().toLowerCase() &&
        item.pin === kioskPin.trim()
    );
    if (!emp) {
      setKioskMsg("工号或 PIN 密码错误，或员工已离职");
      return;
    }

    const now = getTokyoNow();
    const attId = `ATT-${now.dateStr}-${emp.id}`;
    const existing = attendance.find((a) => a.id === attId) || {
      id: attId,
      empId: emp.id,
      empNo: emp.empNo,
      empName: emp.name,
      date: now.dateStr,
      month: now.monthStr,
      clockIn: "",
      clockOut: "",
      breakStart: "",
      breakEnd: "",
      dayType: "normal",
      status: "normal",
    };

    const fieldMap = {
      clockIn: "clockIn",
      breakStart: "breakStart",
      breakEnd: "breakEnd",
      clockOut: "clockOut",
    };
    const targetField = fieldMap[kioskAction];
    if (existing[targetField]) {
      setKioskMsg(`${emp.name} 今日已完成「${t[kioskAction]}」（${existing[targetField]}），请勿重复打卡`);
      return;
    }

    const updated = { ...existing, [targetField]: now.timeStr };
    await persistSet("attendance", attId, updated);
    await logAudit("iPad 打卡", `${emp.empNo} ${emp.name} ${t[kioskAction]} @ ${now.timeStr}`);
    setKioskMsg(`打卡成功：${emp.name}（${emp.empNo}）${t[kioskAction]} ${now.timeStr} JST`);
    setKioskPin("");
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    const emp = employees.find((item) => item.id === selectedEmpId) || employees[0];
    if (!emp) return;
    const id = `REQ-${Date.now()}`;
    const req = {
      id,
      empId: emp.id,
      empNo: emp.empNo,
      empName: emp.name,
      category: reqForm.category,
      date: reqForm.date,
      clockIn: reqForm.clockIn,
      clockOut: reqForm.clockOut,
      newRate: Number(reqForm.newRate) || 0,
      reason: reqForm.reason.trim() || "员工申请",
      status: "pending",
    };
    await persistSet("requests", id, req);
    await logAudit("提交申请", `${emp.empNo} ${emp.name} 提交 ${req.category} (${req.date})`);
    setReqForm({ ...reqForm, reason: "" });
  };

  const handleReviewRequest = async (req, decision) => {
    await persistSet("requests", req.id, { status: decision });
    if (decision === "approved") {
      const m = (req.date || getTokyoNow().dateStr).slice(0, 7);
      const attId = `ATT-${req.date}-${req.empId}`;
      if (req.category === "fix_clock") {
        await persistSet("attendance", attId, {
          id: attId,
          empId: req.empId,
          empNo: req.empNo,
          empName: req.empName,
          date: req.date,
          month: m,
          clockIn: req.clockIn,
          clockOut: req.clockOut,
          dayType: "normal",
          status: "fixed",
        });
      } else if (["paid_leave", "unpaid_leave", "comp_leave"].includes(req.category)) {
        await persistSet("attendance", attId, {
          id: attId,
          empId: req.empId,
          empNo: req.empNo,
          empName: req.empName,
          date: req.date,
          month: m,
          clockIn: req.category === "comp_leave" ? "" : "09:00",
          clockOut: req.category === "comp_leave" ? "" : "18:00",
          dayType: "normal",
          status: req.category,
        });
      } else if (req.category === "rate_change") {
        const emp = employees.find((x) => x.id === req.empId);
        if (emp) {
          await persistSet("employees", emp.id, {
            hourlyRate: Number(req.newRate) || emp.hourlyRate,
          });
        }
      } else if (req.category === "commute_change") {
        const emp = employees.find((x) => x.id === req.empId);
        if (emp) {
          await persistSet("employees", emp.id, {
            commuteRate: Number(req.newRate) || emp.commuteRate,
          });
        }
      }
    }
    await logAudit(
      decision === "approved" ? "审批通过" : "审批驳回",
      `${req.empNo} ${req.empName} - ${req.category} (${req.date})`
    );
  };

  const calculateMonthPayslips = async () => {
    for (const emp of employees) {
      const empAtt = attendance.filter(
        (a) => a.empId === emp.id && (a.month === payMonth || a.date?.startsWith(payMonth))
      );
      let totalHours = 0;
      let overtimeHours = 0;
      let nightHours = 0;
      let holidayHours = 0;
      let workDays = 0;

      for (const a of empAtt) {
        if (a.status === "comp_leave") continue; // 调休不记工作工时也不扣薪
        const mCalc = calcAttendanceMetrics(a);
        if (mCalc.workHours > 0) {
          workDays += 1;
          totalHours += mCalc.workHours;
          overtimeHours += mCalc.overtimeHours;
          nightHours += mCalc.nightHours;
          holidayHours += mCalc.holidayHours;
        }
      }

      const basePay =
        emp.type === "full"
          ? Number(emp.baseSalary || 0)
          : Math.round(totalHours * Number(emp.hourlyRate || 0));

      const unitRate =
        emp.type === "full"
          ? Number(emp.baseSalary || 0) / 160
          : Number(emp.hourlyRate || 0);

      const overtimePay = Math.round(overtimeHours * unitRate * 1.25);
      const nightPay = Math.round(nightHours * unitRate * 0.25);
      const holidayPay = Math.round(holidayHours * unitRate * 1.35);

      let commutePay = 0;
      if (emp.commuteType === "monthly") {
        commutePay = emp.status === "active" ? Number(emp.commuteRate || 0) : 0;
      } else {
        commutePay = workDays * Number(emp.commuteRate || 0);
      }

      const totalPay = basePay + overtimePay + nightPay + holidayPay + commutePay;
      const slipId = `PAY-${payMonth}-${emp.id}`;
      const existingSlip = payslips.find((p) => p.id === slipId);

      const slip = {
        id: slipId,
        month: payMonth,
        empId: emp.id,
        empNo: emp.empNo,
        empName: emp.name,
        empType: emp.type,
        workHours: Number(totalHours.toFixed(2)),
        basePay,
        overtimePay,
        nightPay,
        holidayPay,
        commutePay,
        totalPay,
        version: existingSlip ? (existingSlip.version || 1) + 1 : 1,
        published: existingSlip?.published || false,
        confirmed: false,
        confirmedAt: "",
      };
      await persistSet("payslips", slipId, slip);
    }
    await logAudit("计算工资单", `结算月份 ${payMonth}，共处理 ${employees.length} 名员工`);
  };

  const handlePublishPayslip = async (slip) => {
    await persistSet("payslips", slip.id, {
      published: true,
      confirmed: false,
      confirmedAt: "",
    });
    await logAudit("发布工资单", `${slip.month} ${slip.empNo} ${slip.empName} v${slip.version}`);
  };

  const handleConfirmPayslip = async (slip) => {
    await persistSet("payslips", slip.id, {
      confirmed: true,
      confirmedAt: getTokyoNow().fullStr,
    });
    await logAudit("确认工资单", `${slip.month} ${slip.empNo} ${slip.empName} v${slip.version}`);
  };

  const exportCsv = () => {
    const rows = [
      [
        "月份",
        "工号",
        "姓名",
        "雇佣形态",
        "工时",
        "基本工资",
        "加班费",
        "深夜加成",
        "法定休日费",
        "交通费",
        "应发合计",
        "发布状态",
        "员工确认",
      ],
      ...payslips
        .filter((p) => p.month === payMonth)
        .map((p) => [
          p.month,
          p.empNo,
          p.empName,
          p.empType,
          p.workHours,
          p.basePay,
          p.overtimePay,
          p.nightPay,
          p.holidayPay,
          p.commutePay,
          p.totalPay,
          p.published ? "已发布" : "草稿",
          p.confirmed ? `已确认(${p.confirmedAt})` : "未确认",
        ]),
    ];
    const csv = "\uFEFF" + rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payslips_${payMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeEmpCount = employees.filter((e) => e.status === "active").length;
  const todayClockCount = attendance.filter(
    (a) => a.date === jst.dateStr && a.clockIn
  ).length;
  const pendingReqCount = requests.filter((r) => r.status === "pending").length;
  const unconfirmedSlipCount = payslips.filter(
    (p) => p.month === payMonth && p.published && !p.confirmed
  ).length;

  const activeDevice = devices.find((d) => d.id === boundDeviceId && d.active);
  const currentEmp = employees.find((e) => e.id === selectedEmpId) || employees[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* 顶部导航栏 */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              <h1 className="text-lg font-bold text-slate
