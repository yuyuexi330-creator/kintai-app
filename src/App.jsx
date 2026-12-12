import React, { useState, useEffect } from "react";
import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  onSnapshot,
} from "firebase/firestore";
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAi6DjVvAJg-LiilZjxSkczl_9jRi0wILk",
  authDomain: "kintai-jp-bc9a9.firebaseapp.com",
  projectId: "kintai-jp-bc9a9",
  storageBucket: "kintai-jp-bc9a9.firebasestorage.app",
  messagingSenderId: "103085580320",
  appId: "1:103085580320:web:e7a028790c139e6c569c45",
};

const APP_ID = "kintai-jp-v1";
const ADMIN_EMAILS = ["yu252188824@gmail.com"];

const T = {
  zh: {
    title: "员工考勤与工资管理系统",
    admin: "管理员后台",
    emp: "员工个人端",
    kiosk: "iPad 打卡终端",
    demo: "一键初始化测试数据",
    csv: "导出工资 CSV",
    empTab: "员工管理",
    shiftTab: "排班日程",
    commTab: "交通费凭证",
    attTab: "考勤记录",
    reqTab: "申请审批",
    payTab: "工资结算",
    devTab: "iPad 授权",
    addEmp: "新增员工",
    clockIn: "上班打卡",
    breakStart: "开始休息",
    breakEnd: "结束休息",
    clockOut: "下班打卡",
    reqFormTitle: "提交补卡 / 请假 / 调休 / 调薪申请",
    reqTypeLabel: "申请类型",
    offDateLabel: "休息日期",
    makeupDateLabel: "补班日期",
    fixDateLabel: "补卡日期",
    rateDateLabel: "生效日期",
    startTimeLabel: "开始时间",
    endTimeLabel: "结束时间",
    newRateLabel: "新时薪 (円)",
    reasonPlaceholder: "申请原因",
    submitReq: "提交申请",
    reqSubmitted: "申请已提交，等待管理员审批",
    approve: "批准",
    reject: "驳回",
    mySlips: "我的工资单",
    noSlips: "暂无已发布的个人工资单",
    confirmSlip: "确认工资单",
    confirmed: "已确认",
    myRecords: "我的考勤与申请记录",
    reqPrefix: "申请",
    statusLabel: "状态",
    periodLabel: "时段",
    offDayShort: "休息日",
    makeupDayShort: "补班日",
    newRateShort: "新时薪",
    reasonShort: "原因",
    fullTime: "正社員",
    partTime: "パート",
    active: "在职",
    inactive: "已离职",
    unboundEmail: "未绑定邮箱",
    trafficShort: "交通",
    workShort: "出",
    offShort: "退",
    actualWork: "实工",
    overtime: "加班",
    nightWork: "深夜",
    shiftFormTitle: "下月排班申报（仅作日程参考，不影响打卡算薪）",
    targetMonth: "选择月份",
    quickPresetTitle: "固定班次快捷设置",
    applyPresetBtn: "一键应用到本月日历",
    clearCalBtn: "清空本月",
    calTip: "点击下方日历日期可添加/取消出勤，或调整当天时段：",
    selectedDayEdit: "当前编辑日期",
    removeDayBtn: "取消该日出勤",
    shiftNotePlaceholder: "排班备注（如：考试周需请假、希望早班等）",
    submitShift: "提交本月排班日程",
    shiftSubmitted: "排班日程已提交（仅作日程参考）",
    shiftConfirm: "确认日程",
    shiftReturn: "退回修改",
    noShifts: "暂无排班日程记录",
    myShiftsTitle: "我的已提交排班日程",
    daysUnit: "天",
    weekdays: ["日", "一", "二", "三", "四", "五", "六"],
    commFormTitle: "提交交通费凭证（支持截图 / PDF）",
    commMonthLabel: "报销月份",
    commAmountLabel: "金额 (円)",
    commRoutePlaceholder: "乘车区间/说明（如：川口〜新宿 定期券）",
    commFileLabel: "上传截图或 PDF 文件",
    submitComm: "提交交通费凭证",
    commSubmitted: "交通费凭证已上传，等待管理员审核",
    viewReceipt: "查看凭证 (图/PDF)",
    noCommList: "暂无交通费凭证记录",
    cats: {
      fix: "补卡修改",
      comp: "调休（休息+补班）",
      paid: "有薪休假",
      rate: "时薪变更申请",
    },
    statuses: {
      pending: "待审批",
      approved: "已批准",
      rejected: "已驳回",
    },
    shiftStatuses: {
      pending: "待确认",
      confirmed: "日程已确认",
      returned: "已退回",
    },
    attStatus: {
      正常: "正常",
      补卡已批: "补卡已批",
      "调休(不扣薪)": "调休(不扣薪)",
      调休补班: "调休补班",
      有薪休假: "有薪休假",
    },
  },
  ja: {
    title: "勤怠・給与管理システム",
    admin: "管理者画面",
    emp: "従業員マイページ",
    kiosk: "iPad 打刻端末",
    demo: "テストデータ初期化",
    csv: "給与 CSV 出力",
    empTab: "社員管理",
    shiftTab: "シフト日程",
    commTab: "交通費証憑",
    attTab: "勤怠一覧",
    reqTab: "申請承認",
    payTab: "給与計算",
    devTab: "iPad 認証",
    addEmp: "社員追加",
    clockIn: "出勤",
    breakStart: "休憩開始",
    breakEnd: "休憩終了",
    clockOut: "退勤",
    reqFormTitle: "打刻修正 / 休暇 / 振替休日 / 時給変更申請",
    reqTypeLabel: "申請種別",
    offDateLabel: "休日（休む日）",
    makeupDateLabel: "振替出勤日（出勤する日）",
    fixDateLabel: "対象日",
    rateDateLabel: "適用日",
    startTimeLabel: "開始時刻",
    endTimeLabel: "終了時刻",
    newRateLabel: "新時給 (円)",
    reasonPlaceholder: "申請理由",
    submitReq: "申請を送信",
    reqSubmitted: "申請を送信しました。承認をお待ちください",
    approve: "承認",
    reject: "却下",
    mySlips: "給与明細",
    noSlips: "公開済みの給与明細はありません",
    confirmSlip: "明細を確認する",
    confirmed: "確認済",
    myRecords: "自分の勤怠・申請履歴",
    reqPrefix: "申請",
    statusLabel: "状態",
    periodLabel: "時間帯",
    offDayShort: "休日",
    makeupDayShort: "振替出勤日",
    newRateShort: "新時給",
    reasonShort: "理由",
    fullTime: "正社員",
    partTime: "パート",
    active: "在籍",
    inactive: "退職",
    unboundEmail: "メール未設定",
    trafficShort: "交通費",
    workShort: "出",
    offShort: "退",
    actualWork: "実働",
    overtime: "残業",
    nightWork: "深夜",
    shiftFormTitle: "来月シフト希望（日程参考用・給与計算には影響しません）",
    targetMonth: "対象月",
    quickPresetTitle: "固定シフト一括設定",
    applyPresetBtn: "選択曜日を一括反映",
    clearCalBtn: "クリア",
    calTip: "カレンダーの日付をタップして出勤日の追加・解除・時間変更ができます：",
    selectedDayEdit: "選択中の日付",
    removeDayBtn: "この日の出勤を解除",
    shiftNotePlaceholder: "備考（例：試験期間休み希望、早番希望など）",
    submitShift: "シフト日程を送信",
    shiftSubmitted: "シフト日程を送信しました（日程参考用）",
    shiftConfirm: "日程確定",
    shiftReturn: "差戻し",
    noShifts: "シフト日程の提出はまだありません",
    myShiftsTitle: "提出済みのシフト日程",
    daysUnit: "日",
    weekdays: ["日", "月", "火", "水", "木", "金", "土"],
    commFormTitle: "交通費証憑の提出（画像・PDF対応）",
    commMonthLabel: "対象月",
    commAmountLabel: "金額 (円)",
    commRoutePlaceholder: "区間・備考（例：川口〜新宿 定期代）",
    commFileLabel: "スクリーンショットまたはPDFを選択",
    submitComm: "交通費証憑を送信",
    commSubmitted: "交通費証憑を送信しました",
    viewReceipt: "証憑を見る (画像/PDF)",
    noCommList: "交通費証憑の提出はまだありません",
    cats: {
      fix: "打刻修正",
      comp: "振替休日（休日・振替日）",
      paid: "有給休暇",
      rate: "時給変更申請",
    },
    statuses: {
      pending: "承認待ち",
      approved: "承認済",
      rejected: "却下",
    },
    shiftStatuses: {
      pending: "確認待ち",
      confirmed: "日程確定",
      returned: "差戻し",
    },
    attStatus: {
      正常: "通常",
      补卡已批: "打刻修正済",
      "调休(不扣薪)": "振替休日",
      调休补班: "振替出勤",
      有薪休假: "有給休暇",
    },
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
  const y = Number(m.year);
  const mo = Number(m.month);
  const nextY = mo === 12 ? y + 1 : y;
  const nextM = mo === 12 ? "01" : String(mo + 1).padStart(2, "0");
  return {
    date: `${m.year}-${m.month}-${m.day}`,
    time: `${m.hour}:${m.minute}`,
    month: `${m.year}-${m.month}`,
    nextMonth: `${nextY}-${nextM}`,
    full: `${m.year}-${m.month}-${m.day} ${m.hour}:${m.minute}:${m.second} JST`,
  };
}

function buildMonthGrid(ym) {
  const [y, m] = ym.split("-").map(Number);
  if (!y || !m) return [];
  const firstDow = new Date(y, m - 1, 1).getDay();
  const daysInMonth = new Date(y, m, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const dow = new Date(y, m - 1, d).getDay();
    cells.push({ day: d, date: dateStr, dow });
  }
  return cells;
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

function suggestNextNo(type, existingEmps) {
  const prefix = type === "full" ? "F" : "P";
  const nums = existingEmps
    .filter((e) => (e.no || "").toUpperCase().startsWith(prefix))
    .map((e) => {
      const m = (e.no || "").match(/(\d+)$/);
      return m ? parseInt(m[1], 10) : 0;
    });
  const nextNum = (nums.length ? Math.max(...nums) : 0) + 1;
  return `${prefix}${String(nextNum).padStart(3, "0")}`;
}

function formatReqSummaryDate(r, t) {
  if (r.cat === "comp") {
    const offD = r.offDate || r.date || "-";
    const makeD = r.makeupDate || "-";
    return `${t.offDayShort}: ${offD} / ${t.makeupDayShort}: ${makeD}`;
  }
  return r.date || "-";
}

function formatReqDetail(r, t) {
  const parts = [];
  if (r.cat === "fix" && (r.inTime || r.outTime)) {
    parts.push(`${t.periodLabel}: ${r.inTime || "-"} ~ ${r.outTime || "-"}`);
  }
  if (r.cat === "comp") {
    parts.push(`${t.offDayShort}: ${r.offDate || r.date || "-"}`);
    parts.push(`${t.makeupDayShort}: ${r.makeupDate || "-"}`);
  }
  if (r.cat === "rate" && r.newRate) {
    parts.push(`${t.newRateShort}: ¥${r.newRate}`);
  }
  if (r.reason) {
    parts.push(`${t.reasonShort}: ${r.reason}`);
  }
  return parts.join(" · ");
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [lang, setLang] = useState("zh");
  const [portal, setPortal] = useState("emp");
  const [tab, setTab] = useState("empTab");
  const [now, setNow] = useState(jstNow());
  const [authInstance, setAuthInstance] = useState(null);
  const [db, setDb] = useState(null);
  const [storage, setStorage] = useState(null);
  const [user, setUser] = useState(null);
  const [syncOk, setSyncOk] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [authError, setAuthError] = useState("");

  const [emps, setEmps] = useState([]);
  const [atts, setAtts] = useState([]);
  const [reqs, setReqs] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [commClaims, setCommClaims] = useState([]);
  const [slips, setSlips] = useState([]);
  const [devCode, setDevCode] = useState("888666");
  const [bound, setBound] = useState(false);

  const [formEmp, setFormEmp] = useState({
    no: "P001",
    name: "",
    email: "",
    type: "part",
    rate: 1300,
    commType: "daily",
    commRate: 600,
    pin: "1234",
  });
  const [noTouched, setNoTouched] = useState(false);

  const [kNo, setKNo] = useState("F001");
  const [kPin, setKPin] = useState("1234");
  const [kMsg, setKMsg] = useState("");
  const [codeIn, setCodeIn] = useState("");

  const [reqForm, setReqForm] = useState({
    cat: "fix",
    date: jstNow().date,
    offDate: jstNow().date,
    makeupDate: jstNow().date,
    inTime: "09:00",
    outTime: "18:00",
    newRate: 1350,
    reason: "",
  });

  // 月历排班状态
  const initNextMonth = jstNow().nextMonth;
  const [shiftMonth, setShiftMonth] = useState(initNextMonth);
  const [shiftMap, setShiftMap] = useState({});
  const [selectedCalDate, setSelectedCalDate] = useState("");
  const [presetDays, setPresetDays] = useState([1, 2, 3, 4, 5]);
  const [presetIn, setPresetIn] = useState("09:00");
  const [presetOut, setPresetOut] = useState("18:00");
  const [shiftNote, setShiftNote] = useState("");

  // 交通费凭证上传状态
  const [commForm, setCommForm] = useState({
    month: jstNow().month,
    amount: 6000,
    route: "",
  });
  const [commFile, setCommFile] = useState(null);
  const [uploadingComm, setUploadingComm] = useState(false);

  const t = T[lang];
  const isAdmin = Boolean(
    user?.email && ADMIN_EMAILS.map((x) => x.toLowerCase()).includes(user.email.toLowerCase())
  );

  const myEmp = emps.find(
    (e) =>
      (user?.email && e.email && e.email.toLowerCase() === user.email.toLowerCase()) ||
      (user?.uid && e.authUid === user.uid)
  );

  useEffect(() => {
    const id = setInterval(() => setNow(jstNow()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!noTouched) {
      setFormEmp((prev) => ({
        ...prev,
        no: suggestNextNo(prev.type, emps),
      }));
    }
  }, [emps, formEmp.type, noTouched]);

  useEffect(() => {
    try {
      const app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
      const auth = getAuth(app);
      const firestore = getFirestore(app);
      const st = getStorage(app);
      setAuthInstance(auth);
      setDb(firestore);
      setStorage(st);

      const unsubAuth = onAuthStateChanged(auth, (u) => {
        setUser(u);
        if (u && ADMIN_EMAILS.map((x) => x.toLowerCase()).includes((u.email || "").toLowerCase())) {
          setPortal("admin");
        } else if (u) {
          setPortal("emp");
        }
      });

      return () => unsubAuth();
    } catch {
      setSyncOk(false);
    }
  }, []);

  useEffect(() => {
    if (!db || !user) {
      setSyncOk(false);
      setEmps([]);
      setAtts([]);
      setReqs([]);
      setShifts([]);
      setCommClaims([]);
      setSlips([]);
      return;
    }

    const base = `artifacts/${APP_ID}/public/data`;
    const unsubEmps = onSnapshot(collection(db, `${base}/employees`), (snap) => {
      setSyncOk(true);
      const list = snap.docs.map((d) => d.data());
      list.sort((a, b) => (a.no || "").localeCompare(b.no || ""));
      setEmps(list);
    });
    const unsubAtts = onSnapshot(collection(db, `${base}/attendance`), (snap) => {
      const list = snap.docs.map((d) => d.data());
      list.sort((a, b) => (b.id || "").localeCompare(a.id || ""));
      setAtts(list);
    });
    const unsubReqs = onSnapshot(collection(db, `${base}/requests`), (snap) => {
      const list = snap.docs.map((d) => d.data());
      list.sort((a, b) => (b.id || "").localeCompare(a.id || ""));
      setReqs(list);
    });
    const unsubShifts = onSnapshot(collection(db, `${base}/shifts`), (snap) => {
      const list = snap.docs.map((d) => d.data());
      list.sort((a, b) => (b.id || "").localeCompare(a.id || ""));
      setShifts(list);
    });
    const unsubComm = onSnapshot(collection(db, `${base}/commute_claims`), (snap) => {
      const list = snap.docs.map((d) => d.data());
      list.sort((a, b) => (b.id || "").localeCompare(a.id || ""));
      setCommClaims(list);
    });
    const unsubSlips = onSnapshot(collection(db, `${base}/payslips`), (snap) => {
      setSlips(snap.docs.map((d) => d.data()));
    });
    const unsubCfg = onSnapshot(doc(db, `${base}/config/device`), (snap) => {
      if (snap.exists() && snap.data().code) setDevCode(snap.data().code);
    });

    return () => {
      unsubEmps();
      unsubAtts();
      unsubReqs();
      unsubShifts();
      unsubComm();
      unsubSlips();
      unsubCfg();
    };
  }, [db, user]);

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setAuthError("");
    if (!authInstance) return;
    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(authInstance, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(authInstance, email.trim(), password);
      }
    } catch (err) {
      setAuthError(err?.message || "登录失败，请检查邮箱或密码");
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError("");
    if (!authInstance) return;
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(authInstance, provider);
    } catch (err) {
      setAuthError(err?.message || "Google 登录失败");
    }
  };

  const handleLogout = async () => {
    if (!authInstance) return;
    await signOut(authInstance);
  };

  const saveDoc = async (col, id, data) => {
    if (!db) return;
    await setDoc(doc(db, `artifacts/${APP_ID}/public/data/${col}`, id), data, {
      merge: true,
    });
  };

  const initDemo = async () => {
    if (!isAdmin) return;
    setStatusMsg("正在初始化测试数据...");
    const m = now.month;
    const dEmps = [
      {
        no: "F001",
        name: "佐藤 健太",
        email: "",
        type: "full",
        rate: 320000,
        commType: "monthly",
        commRate: 15000,
        pin: "1234",
        active: true,
      },
      {
        no: "P001",
        name: "林 美咲",
        email: "",
        type: "part",
        rate: 1300,
        commType: "daily",
        commRate: 650,
        pin: "2222",
        active: true,
      },
    ];
    for (const e of dEmps) await saveDoc("employees", e.no, e);

    const dAtts = [
      { id: `${m}-01-F001`, date: `${m}-01`, month: m, no: "F001", name: "佐藤 健太", inTime: "09:00", bStart: "12:00", bEnd: "13:00", outTime: "19:30", status: "正常" },
      { id: `${m}-02-P001`, date: `${m}-02`, month: m, no: "P001", name: "林 美咲", inTime: "17:00", bStart: "20:00", bEnd: "20:30", outTime: "23:00", status: "正常" },
    ];
    for (const a of dAtts) await saveDoc("attendance", a.id, a);

    await saveDoc("config", "device", { code: devCode });
    setStatusMsg("测试数据已写入云端");
  };

  const handleTypeChange = (newType) => {
    setFormEmp((prev) => {
      const next = {
        ...prev,
        type: newType,
        rate: newType === "full" ? 300000 : 1300,
        commType: newType === "full" ? "monthly" : "daily",
      };
      if (!noTouched) {
        next.no = suggestNextNo(newType, emps);
      }
      return next;
    });
  };

  const addEmp = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const cleanNo = (formEmp.no || "").trim().toUpperCase();
    if (!cleanNo) {
      setStatusMsg("请填写员工编号");
      return;
    }
    if (!formEmp.name.trim()) {
      setStatusMsg("请填写员工姓名");
      return;
    }
    if (emps.some((item) => (item.no || "").toUpperCase() === cleanNo)) {
      setStatusMsg(`工号 ${cleanNo} 已存在，请换一个编号`);
      return;
    }
    await saveDoc("employees", cleanNo, {
      no: cleanNo,
      name: formEmp.name.trim(),
      email: formEmp.email.trim().toLowerCase(),
      type: formEmp.type,
      rate: +formEmp.rate,
      commType: formEmp.commType,
      commRate: +formEmp.commRate,
      pin: formEmp.pin || "1234",
      active: true,
    });
    setNoTouched(false);
    setFormEmp((prev) => ({
      ...prev,
      no: suggestNextNo(prev.type, [...emps, { no: cleanNo }]),
      name: "",
      email: "",
    }));
    setStatusMsg(`已新增员工 ${cleanNo}`);
  };

  const doClock = async (field, label) => {
    if (!bound) return setKMsg("设备未授权");
    const emp = emps.find(
      (x) =>
        x.active &&
        (x.no || "").toUpperCase() === kNo.trim().toUpperCase() &&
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

  // 固定班次一键应用到月历
  const applyPresetToMonth = () => {
    const grid = buildMonthGrid(shiftMonth);
    const nextMap = {};
    grid.forEach((cell) => {
      if (cell && presetDays.includes(cell.dow)) {
        nextMap[cell.date] = { inTime: presetIn, outTime: presetOut };
      }
    });
    setShiftMap(nextMap);
    const firstDate = Object.keys(nextMap).sort()[0] || "";
    setSelectedCalDate(firstDate);
  };

  const toggleCalendarDay = (dateStr) => {
    setSelectedCalDate(dateStr);
    setShiftMap((prev) => {
      if (prev[dateStr]) return prev;
      return {
        ...prev,
        [dateStr]: { inTime: presetIn, outTime: presetOut },
      };
    });
  };

  const removeCalendarDay = (dateStr) => {
    setShiftMap((prev) => {
      const copy = { ...prev };
      delete copy[dateStr];
      return copy;
    });
    if (selectedCalDate === dateStr) setSelectedCalDate("");
  };

  // 提交月历排班（仅写入 shifts，不影响 attendance 算薪）
  const submitShiftPlan = async (e) => {
    e.preventDefault();
    if (!myEmp) return;
    const dates = Object.keys(shiftMap).sort();
    if (!dates.length) return;
    const items = dates.map((d) => ({
      date: d,
      inTime: shiftMap[d].inTime,
      outTime: shiftMap[d].outTime,
    }));
    const id = `S_${shiftMonth}_${myEmp.no}_${Date.now()}`;
    await saveDoc("shifts", id, {
      id,
      month: shiftMonth,
      no: myEmp.no,
      name: myEmp.name,
      items,
      note: shiftNote.trim(),
      status: "pending",
      createdAt: now.full,
    });
    setShiftNote("");
    setStatusMsg(t.shiftSubmitted);
  };

  // 确认排班：只更新 shifts 状态，不写进 attendance，保证打卡算薪独立
  const reviewShift = async (sh, ok) => {
    if (!isAdmin) return;
    await saveDoc("shifts", sh.id, { status: ok ? "confirmed" : "returned" });
  };

  // 提交交通费凭证（图片或 PDF）
  const submitCommClaim = async (e) => {
    e.preventDefault();
    if (!myEmp || !commFile) return;
    setUploadingComm(true);
    try {
      const id = `C_${commForm.month}_${myEmp.no}_${Date.now()}`;
      let fileUrl = "";
      if (storage) {
        try {
          const storageRef = ref(storage, `commute/${myEmp.no}/${id}_${commFile.name}`);
          await uploadBytes(storageRef, commFile);
          fileUrl = await getDownloadURL(storageRef);
        } catch {
          if (commFile.size <= 700 * 1024) {
            fileUrl = await readFileAsDataUrl(commFile);
          } else {
            throw new Error("文件超过 700KB，请在 Firebase Storage 开启读写规则后重试");
          }
        }
      } else {
        fileUrl = await readFileAsDataUrl(commFile);
      }

      await saveDoc("commute_claims", id, {
        id,
        month: commForm.month,
        no: myEmp.no,
        name: myEmp.name,
        amount: +commForm.amount,
        route: commForm.route.trim(),
        fileName: commFile.name,
        fileType: commFile.type || "application/octet-stream",
        fileUrl,
        status: "pending",
        createdAt: now.full,
      });

      setCommForm({ ...commForm, route: "" });
      setCommFile(null);
      setStatusMsg(t.commSubmitted);
    } catch (err) {
      setStatusMsg(err?.message || "上传失败，请检查网络或文件大小");
    } finally {
      setUploadingComm(false);
    }
  };

  const submitReq = async (e) => {
    e.preventDefault();
    if (!myEmp) return;
    const targetDate = reqForm.cat === "comp" ? reqForm.offDate : reqForm.date;
    const id = `R${Date.now()}`;
    await saveDoc("requests", id, {
      id,
      no: myEmp.no,
      name: myEmp.name,
      ...reqForm,
      date: targetDate,
      status: "pending",
    });
    setReqForm({ ...reqForm, reason: "" });
    setStatusMsg(t.reqSubmitted);
  };

  const reviewReq = async (r, ok) => {
    if (!isAdmin) return;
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
    } else if (r.cat === "comp") {
      const offD = r.offDate || r.date;
      if (offD) {
        const offId = `${offD}-${r.no}`;
        await saveDoc("attendance", offId, {
          id: offId,
          date: offD,
          month: offD.slice(0, 7),
          no: r.no,
          name: r.name,
          inTime: "",
          bStart: "",
          bEnd: "",
          outTime: "",
          status: "调休(不扣薪)",
        });
      }
      if (r.makeupDate) {
        const makeId = `${r.makeupDate}-${r.no}`;
        await saveDoc("attendance", makeId, {
          id: makeId,
          date: r.makeupDate,
          month: r.makeupDate.slice(0, 7),
          no: r.no,
          name: r.name,
          inTime: r.inTime || "09:00",
          bStart: "",
          bEnd: "",
          outTime: r.outTime || "18:00",
          status: "调休补班",
        });
      }
    } else if (r.cat === "paid") {
      const id = `${r.date}-${r.no}`;
      await saveDoc("attendance", id, {
        id,
        date: r.date,
        month: r.date.slice(0, 7),
        no: r.no,
        name: r.name,
        inTime: "09:00",
        bStart: "",
        bEnd: "",
        outTime: "18:00",
        status: "有薪休假",
      });
    } else if (r.cat === "rate") {
      await saveDoc("employees", r.no, { rate: +r.newRate });
    }
  };

  const calcPayroll = async () => {
    if (!isAdmin) return;
    const m = now.month;
    for (const e of emps) {
      const myAtt = atts.filter(
        (a) => a.no === e.no && a.month === m && !(a.status || "").includes("调休(不扣薪)")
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

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 text-sm text-slate-800">
        <div className="w-full max-w-sm bg-white p-6 rounded-2xl border shadow-sm space-y-4">
          <div className="text-center space-y-1">
            <div className="font-bold text-lg text-slate-900">{t.title}</div>
            <div className="text-xs text-slate-500 font-mono">{now.full}</div>
          </div>

          <button
            onClick={handleGoogleLogin}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 font-medium text-slate-800"
          >
            使用 Google 账号登录
          </button>

          <div className="text-center text-xs text-slate-400">或使用邮箱密码</div>

          <form onSubmit={handleEmailAuth} className="space-y-2.5">
            <input
              type="email"
              required
              placeholder="工作邮箱"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded-xl px-3 py-2"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="密码（至少6位）"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border rounded-xl px-3 py-2"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700"
            >
              {isRegister ? "注册新账号" : "登录"}
            </button>
          </form>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setIsRegister(!isRegister)}
              className="text-xs text-blue-600 underline"
            >
              {isRegister ? "已有账号？去登录" : "首次使用？注册邮箱账号"}
            </button>
          </div>

          {authError && (
            <div className="p-2.5 rounded-lg bg-rose-50 text-rose-700 text-xs">{authError}</div>
          )}
        </div>
      </div>
    );
  }

  const myAtts = myEmp ? atts.filter((a) => a.no === myEmp.no) : [];
  const mySlips = myEmp ? slips.filter((s) => s.no === myEmp.no && s.pub) : [];
  const myReqs = myEmp ? reqs.filter((r) => r.no === myEmp.no) : [];
  const myShifts = myEmp ? shifts.filter((s) => s.no === myEmp.no) : [];
  const myCommClaims = myEmp ? commClaims.filter((c) => c.no === myEmp.no) : [];
  const monthGrid = buildMonthGrid(shiftMonth);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 text-sm">
      <header className="bg-white border-b p-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-base text-slate-900">{t.title}</span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                syncOk
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-amber-50 text-amber-700 border border-amber-200"
              }`}
            >
              {syncOk ? "云端已连接" : "同步中..."}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
              {isAdmin ? "角色：管理员" : myEmp ? `员工：${myEmp.no} ${myEmp.name}` : `账号：${user.email}`}
            </span>
          </div>
          <div className="text-xs text-slate-500 font-mono">{now.full}</div>
          {statusMsg && <div className="text-xs text-emerald-700 mt-0.5">{statusMsg}</div>}
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {isAdmin && (
            <button
              onClick={() => setPortal("admin")}
              className={`px-2.5 py-1.5 rounded ${
                portal === "admin" ? "bg-blue-600 text-white" : "bg-slate-100"
              }`}
            >
              {t.admin}
            </button>
          )}
          <button
            onClick={() => setPortal("emp")}
            className={`px-2.5 py-1.5 rounded ${
              portal === "emp" ? "bg-blue-600 text-white" : "bg-slate-100"
            }`}
          >
            {t.emp}
          </button>
          <button
            onClick={() => setPortal("kiosk")}
            className={`px-2.5 py-1.5 rounded ${
              portal === "kiosk" ? "bg-blue-600 text-white" : "bg-slate-100"
            }`}
          >
            {t.kiosk}
          </button>
          <button
            onClick={() => setLang(lang === "zh" ? "ja" : "zh")}
            className="px-2.5 py-1.5 rounded border"
          >
            {lang === "zh" ? "日本語" : "中文"}
          </button>
          {isAdmin && (
            <button onClick={initDemo} className="px-2.5 py-1.5 rounded bg-emerald-600 text-white">
              {t.demo}
            </button>
          )}
          <button onClick={handleLogout} className="px-2.5 py-1.5 rounded border text-rose-600">
            退出
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 space-y-4">
        {portal === "admin" && isAdmin && (
          <>
            <div className="flex flex-wrap justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {["empTab", "shiftTab", "commTab", "attTab", "reqTab", "payTab", "devTab"].map((k) => (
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
                  className="bg-white p-3 rounded-xl border grid grid-cols-2 sm:grid-cols-8 gap-2"
                >
                  <input
                    placeholder="员工编号"
                    value={formEmp.no}
                    onChange={(e) => {
                      setNoTouched(true);
                      setFormEmp({ ...formEmp, no: e.target.value.toUpperCase() });
                    }}
                    className="border rounded px-2 py-1.5 font-mono"
                  />
                  <input
                    placeholder="姓名"
                    value={formEmp.name}
                    onChange={(e) => setFormEmp({ ...formEmp, name: e.target.value })}
                    className="border rounded px-2 py-1.5"
                  />
                  <input
                    type="email"
                    placeholder="员工登录邮箱"
                    value={formEmp.email}
                    onChange={(e) => setFormEmp({ ...formEmp, email: e.target.value })}
                    className="border rounded px-2 py-1.5"
                  />
                  <select
                    value={formEmp.type}
                    onChange={(e) => handleTypeChange(e.target.value)}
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
                    <div key={e.no} className="p-3 flex flex-wrap justify-between items-center gap-2">
                      <span>
                        <strong>{e.no}</strong> {e.name} ({e.type === "full" ? t.fullTime : t.partTime}) ·{" "}
                        {e.email || t.unboundEmail} · ¥{Number(e.rate || 0).toLocaleString()} · {t.trafficShort}¥
                        {e.commRate} · PIN:{e.pin}
                      </span>
                      <button
                        onClick={() => saveDoc("employees", e.no, { active: !e.active })}
                        className="text-xs px-2 py-1 border rounded"
                      >
                        {e.active ? t.active : t.inactive}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "shiftTab" && (
              <div className="bg-white rounded-xl border divide-y">
                {shifts.length === 0 ? (
                  <div className="p-4 text-xs text-slate-400">{t.noShifts}</div>
                ) : (
                  shifts.map((sh) => (
                    <div key={sh.id} className="p-3 flex flex-wrap justify-between items-start gap-2">
                      <div className="space-y-1">
                        <div>
                          <strong>{sh.no} {sh.name}</strong> · {sh.month}（{sh.items?.length || 0}{t.daysUnit}）
                        </div>
                        <div className="flex flex-wrap gap-1 text-xs font-mono text-slate-700">
                          {(sh.items || []).map((it, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-slate-100 rounded">
                              {it.date.slice(5)} {it.inTime}-{it.outTime}
                            </span>
                          ))}
                        </div>
                        {sh.note && (
                          <div className="text-xs text-slate-500">
                            {t.reasonShort}: {sh.note}
                          </div>
                        )}
                      </div>
                      {sh.status === "pending" ? (
                        <div className="flex gap-1.5 shrink-0">
                          <button
                            onClick={() => reviewShift(sh, true)}
                            className="px-2.5 py-1 bg-emerald-600 text-white rounded text-xs"
                          >
                            {t.shiftConfirm}
                          </button>
                          <button
                            onClick={() => reviewShift(sh, false)}
                            className="px-2.5 py-1 bg-rose-600 text-white rounded text-xs"
                          >
                            {t.shiftReturn}
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 shrink-0">
                          {t.shiftStatuses[sh.status] || sh.status}
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "commTab" && (
              <div className="bg-white rounded-xl border divide-y">
                {commClaims.length === 0 ? (
                  <div className="p-4 text-xs text-slate-400">{t.noCommList}</div>
                ) : (
                  commClaims.map((c) => (
                    <div key={c.id} className="p-3 flex flex-wrap justify-between items-center gap-2">
                      <div className="space-y-1">
                        <div>
                          <strong>{c.no} {c.name}</strong> · {c.month} ·{" "}
                          <strong className="text-blue-700">¥{Number(c.amount || 0).toLocaleString()}</strong>
                          {c.route ? ` · ${c.route}` : ""}
                        </div>
                        {c.fileUrl && (
                          <div className="flex items-center gap-2 text-xs">
                            <a
                              href={c.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 underline font-medium"
                            >
                              {t.viewReceipt} ({c.fileName || "file"})
                            </a>
                          </div>
                        )}
                      </div>
                      {c.status === "pending" ? (
                        <div className="flex gap-1.5 shrink-0">
                          <button
                            onClick={() => saveDoc("commute_claims", c.id, { status: "approved" })}
                            className="px-2.5 py-1 bg-emerald-600 text-white rounded text-xs"
                          >
                            {t.approve}
                          </button>
                          <button
                            onClick={() => saveDoc("commute_claims", c.id, { status: "rejected" })}
                            className="px-2.5 py-1 bg-rose-600 text-white rounded text-xs"
                          >
                            {t.reject}
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 shrink-0">
                          {t.statuses[c.status] || c.status}
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "attTab" && (
              <div className="bg-white rounded-xl border divide-y">
                {atts.map((a) => {
                  const c = calcHours(a);
                  return (
                    <div key={a.id} className="p-3 flex flex-wrap justify-between gap-2">
                      <span>
                        {a.date} · <strong>{a.no} {a.name}</strong> ({t.attStatus[a.status] || a.status})
                      </span>
                      <span className="font-mono text-xs">
                        {t.workShort}:{a.inTime || "-"} {t.offShort}:{a.outTime || "-"}{" "}
                        | {t.actualWork}:{c.work}h {t.overtime}:{c.ot}h {t.nightWork}:{c.night}h
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === "reqTab" && (
              <div className="bg-white rounded-xl border divide-y">
                {reqs.map((r) => {
                  const detail = formatReqDetail(r, t);
                  return (
                    <div key={r.id} className="p-3 flex justify-between items-center gap-2">
                      <div className="space-y-0.5">
                        <div>
                          <strong>{r.no} {r.name}</strong> · [{t.cats[r.cat] || r.cat}] {formatReqSummaryDate(r, t)}
                        </div>
                        {detail && (
                          <div className="text-xs text-slate-600 font-mono">{detail}</div>
                        )}
                      </div>
                      {r.status === "pending" ? (
                        <div className="flex gap-1.5 shrink-0">
                          <button
                            onClick={() => reviewReq(r, true)}
                            className="px-2.5 py-1 bg-emerald-600 text-white rounded text-xs"
                          >
                            {t.approve}
                          </button>
                          <button
                            onClick={() => reviewReq(r, false)}
                            className="px-2.5 py-1 bg-rose-600 text-white rounded text-xs"
                          >
                            {t.reject}
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 shrink-0">
                          {t.statuses[r.status] || r.status}
                        </span>
                      )}
                    </div>
                  );
                })}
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
                          {s.conf ? `${t.confirmed}(${s.confAt})` : s.pub ? "已发布/待确认" : "未发布"}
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
                      const code = String(Math.floor(100000
