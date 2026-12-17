import React, { useState, useEffect, useRef } from "react";
import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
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
const KIOSK_STORAGE_KEY = `${APP_ID}_kiosk_bound_code`;
const SHIFT_TEMPLATE_KEY = `${APP_ID}_shift_template`;
const STORES = ["nishikawaguchi", "narimasu"];

const DEFAULT_EMAILJS = {
  serviceId: "",
  templateId: "",
  publicKey: "",
};

const T = {
  zh: {
    title: "员工考勤与工资管理系统",
    admin: "管理员后台",
    emp: "员工个人端",
    kiosk: "打卡终端",
    batchShiftBtn: "批量补录排班",
    attCsv: "导出考勤 CSV",
    csv: "导出工资 CSV",
    empTab: "员工管理",
    shiftTab: "排班日程",
    commTab: "交通费凭证",
    attTab: "考勤记录",
    reqTab: "申请审批",
    payTab: "工资结算",
    noticeTab: "截止日与通知",
    devTab: "终端授权",
    empSubAtt: "考勤与明细",
    empSubShift: "下月排班",
    empSubComm: "交通费凭证",
    empSubReq: "申请与工资单",
    addEmp: "新增员工",
    editEmp: "编辑",
    deleteEmp: "删除",
    deleteBtn: "删除",
    storeLabel: "所属店铺",
    kioskStoreShort: "打卡店",
    allStores: "全部店铺",
    stores: { nishikawaguchi: "西川口", narimasu: "成增" },
    clockIn: "上班打卡",
    breakStart: "开始休息",
    breakEnd: "结束休息",
    clockOut: "下班打卡",
    doneTodayBadge: "今日已完成",
    selectEmpHint: "点击选择员工（无需手动输入工号）",
    pinLabel: "输入 PIN 码",
    onDutyTitle: "正在上班中",
    onDutyEmpty: "当前暂无正在上班的员工",
    onBreakBadge: "休息中",
    workingBadge: "出勤中",
    reqFormTitle: "提交补卡 / 请假 / 调休 / 调薪申请",
    reqTypeLabel: "申请类型",
    offDateLabel: "休息日期",
    makeupDateLabel: "补班日期",
    fixDateLabel: "补卡日期",
    rateDateLabel: "生效日期",
    leaveDateLabel: "请假日期",
    leaveTimeHint: "请假时段（全天请假可留空，半天/几小时请填起止时间）",
    startTimeLabel: "上班时间",
    endTimeLabel: "下班时间",
    breakStartLabel: "休息开始",
    breakEndLabel: "休息结束",
    offPeriodTitle: "休息日时间段（可独立设置）",
    makeupPeriodTitle: "补班日时间段（可独立设置）",
    newRateLabel: "新时薪 (円)",
    reasonPlaceholder: "申请原因",
    submitReq: "提交申请",
    submitting: "处理中...",
    reqSubmitted: "✓ 申请已提交，请勿重复点击",
    approve: "批准",
    reject: "驳回",
    mySlips: "我的工资单",
    noSlips: "暂无已发布的个人工资单",
    confirmSlip: "确认工资单",
    confirmed: "已确认",
    slipNoteLabel: "工资备注 / 备考",
    slipNotePlaceholder: "可填写交通费调整、请假说明、补贴备注等",
    myRecords: "我的逐日考勤与工资明细",
    listView: "列表视图",
    calView: "日历视图",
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
    loadTemplateBtn: "载入上次模板",
    copyPrevMonthBtn: "复制上月排班",
    clearCalBtn: "清空本月",
    calTip: "点击下方日历日期可添加/取消出勤，或调整当天时段：",
    selectedDayEdit: "当前编辑日期",
    removeDayBtn: "取消该日出勤",
    shiftNotePlaceholder: "排班备注（如：考试周需请假、希望早班等）",
    submitShift: "提交本月排班日程",
    shiftSubmitted: "✓ 排班日程已提交",
    shiftConfirm: "确认日程",
    shiftReturn: "退回修改",
    noShifts: "暂无排班日程记录",
    myShiftsTitle: "我的已提交排班日程",
    daysUnit: "天",
    weekdays: ["日", "一", "二", "三", "四", "五", "六"],
    commFormTitle: "提交交通费凭证（最多上传 6 张截图 / PDF）",
    commMonthLabel: "报销月份",
    commAmountLabel: "金额 (円)",
    commRoutePlaceholder: "乘车区间/说明（如：川口〜新宿 定期券）",
    commFileLabel: "上传截图或 PDF 文件（最多 6 个）",
    submitComm: "提交交通费凭证",
    commSubmitted: "✓ 交通费凭证已上传",
    viewReceipt: "凭证",
    noCommList: "暂无交通费凭证记录",
    deadlineTitle: "每月截止日期设置",
    payDeadlineDay: "工资确认截止日（每月几号）",
    shiftDeadlineDay: "排班提交截止日（每月几号）",
    saveDeadlines: "保存截止日期",
    deadlinesSaved: "✓ 截止日期已更新",
    payDeadlineHint: "工资确认截止日",
    shiftDeadlineHint: "排班提交截止日",
    overdueBadge: "已过截止日",
    noticeTitle: "发送通知（同步发送邮件提醒）",
    targetGroupLabel: "通知对象",
    groups: { all: "全员", full: "正社員", part: "パート", custom: "指定员工" },
    noticeMsgPlaceholder: "输入通知内容（如：请于25日前确认本月工资单）",
    sendNoticeBtn: "发送通知",
    noticeSent: "✓ 通知已发送",
    myNoticesTitle: "系统通知",
    markReadBtn: "知道了",
    summaryHours: "本月工时",
    summaryPay: "本月预计/实算收入",
    manualAttBtn: "手动补录/修改考勤",
    attGroupView: "按人折叠",
    attFlatView: "逐条列表",
    expandAllBtn: "全部展开",
    collapseAllBtn: "全部收起",
    allEmpsOption: "全部员工",
    allStatusOption: "全部状态",
    specialStatusOption: "特殊状态/缺退勤",
    missingOutOption: "缺下班打卡",
    searchEmpPlaceholder: "搜工号/姓名/日期",
    missingOutBadge: "未退勤",
    monthFilterLabel: "筛选月份",
    allMonths: "全部月份",
    cats: { fix: "补卡修改", comp: "调休（休息+补班）", leave: "临时请假 / 缺勤", paid: "有薪休假", rate: "时薪变更申请" },
    statuses: { pending: "待审批", approved: "已批准", rejected: "已驳回" },
    shiftStatuses: { pending: "待确认", confirmed: "日程已确认", returned: "已退回" },
    attStatus: { 正常: "正常", 补卡已批: "补卡已批", 调休: "调休", 调休补班: "调休补班", 请假: "请假", 有薪休假: "有薪休假" },
  },
  ja: {
    title: "勤怠・給与管理システム",
    admin: "管理者画面",
    emp: "従業員マイページ",
    kiosk: "打刻端末",
    batchShiftBtn: "シフト一括登録",
    attCsv: "勤怠 CSV 出力",
    csv: "給与 CSV 出力",
    empTab: "社員管理",
    shiftTab: "シフト日程",
    commTab: "交通費証憑",
    attTab: "勤怠一覧",
    reqTab: "申請承認",
    payTab: "給与計算",
    noticeTab: "締切・通知",
    devTab: "端末認証",
    empSubAtt: "勤怠・明細",
    empSubShift: "来月シフト",
    empSubComm: "交通費証憑",
    empSubReq: "申請・給与明細",
    addEmp: "社員追加",
    editEmp: "編集",
    deleteEmp: "削除",
    deleteBtn: "削除",
    storeLabel: "所属店舗",
    kioskStoreShort: "打刻店舗",
    allStores: "全店舗",
    stores: { nishikawaguchi: "西川口", narimasu: "成増" },
    clockIn: "出勤",
    breakStart: "休憩開始",
    breakEnd: "休憩終了",
    clockOut: "退勤",
    doneTodayBadge: "本日完了",
    selectEmpHint: "社員をタップして選択（社員番号の手入力不要）",
    pinLabel: "PINコード入力",
    onDutyTitle: "現在出勤中",
    onDutyEmpty: "現在出勤中の社員はいません",
    onBreakBadge: "休憩中",
    workingBadge: "勤務中",
    reqFormTitle: "打刻修正 / 休暇 / 振替休日 / 時給変更申請",
    reqTypeLabel: "申請種別",
    offDateLabel: "休日（休む日）",
    makeupDateLabel: "振替出勤日（出勤する日）",
    fixDateLabel: "対象日",
    rateDateLabel: "適用日",
    leaveDateLabel: "休暇・欠勤日",
    leaveTimeHint: "休暇時間帯（終日の場合は空欄可、半休・時間休は開始〜終了を入力）",
    startTimeLabel: "出勤時刻",
    endTimeLabel: "退勤時刻",
    breakStartLabel: "休憩開始",
    breakEndLabel: "休憩終了",
    offPeriodTitle: "休日時間帯（個別指定可）",
    makeupPeriodTitle: "振替出勤時間帯（個別指定可）",
    newRateLabel: "新時給 (円)",
    reasonPlaceholder: "申請理由",
    submitReq: "申請を送信",
    submitting: "送信中...",
    reqSubmitted: "✓ 申請を送信しました。連打しないでください",
    approve: "承認",
    reject: "却下",
    mySlips: "給与明細",
    noSlips: "公開済みの給与明細はありません",
    confirmSlip: "明細を確認する",
    confirmed: "確認済",
    slipNoteLabel: "給与備考 / メモ",
    slipNotePlaceholder: "交通費修正理由・欠勤調整・手当メモなど",
    myRecords: "日別勤怠・給与明細",
    listView: "リスト表示",
    calView: "カレンダー表示",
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
    loadTemplateBtn: "前回テンプレート読込",
    copyPrevMonthBtn: "前月シフトを複製",
    clearCalBtn: "クリア",
    calTip: "カレンダーの日付をタップして出勤日の追加・解除・時間変更ができます：",
    selectedDayEdit: "選択中の日付",
    removeDayBtn: "この日の出勤を解除",
    shiftNotePlaceholder: "備考（例：試験期間休み希望、早番希望など）",
    submitShift: "シフト日程を送信",
    shiftSubmitted: "✓ シフト日程を送信しました",
    shiftConfirm: "日程確定",
    shiftReturn: "差戻し",
    noShifts: "シフト日程の提出はまだありません",
    myShiftsTitle: "提出済みのシフト日程",
    daysUnit: "日",
    weekdays: ["日", "月", "火", "水", "木", "金", "土"],
    commFormTitle: "交通費証憑の提出（最大6枚・画像/PDF対応）",
    commMonthLabel: "対象月",
    commAmountLabel: "金額 (円)",
    commRoutePlaceholder: "区間・備考（例：川口〜新宿 定期代）",
    commFileLabel: "スクリーンショットまたはPDFを選択（最大6件）",
    submitComm: "交通費証憑を送信",
    commSubmitted: "✓ 交通費証憑を送信しました",
    viewReceipt: "証憑",
    noCommList: "交通費証憑の提出はまだありません",
    deadlineTitle: "毎月の締切日設定",
    payDeadlineDay: "給与確定締切日（毎月何日）",
    shiftDeadlineDay: "シフト提出締切日（毎月何日）",
    saveDeadlines: "締切日を保存",
    deadlinesSaved: "✓ 締切日を更新しました",
    payDeadlineHint: "給与確定締切",
    shiftDeadlineHint: "シフト提出締切",
    overdueBadge: "締切超過",
    noticeTitle: "お知らせ送信（メール通知連動）",
    targetGroupLabel: "送信対象",
    groups: { all: "全員", full: "正社員", part: "パート", custom: "指定社員" },
    noticeMsgPlaceholder: "お知らせ内容（例：25日までに給与明細を確認してください）",
    sendNoticeBtn: "お知らせを送信",
    noticeSent: "✓ お知らせを送信しました",
    myNoticesTitle: "お知らせ",
    markReadBtn: "確認済にする",
    summaryHours: "今月工時",
    summaryPay: "今月収入目安",
    manualAttBtn: "勤怠手入力・修正",
    attGroupView: "社員別折りたたみ",
    attFlatView: "全件リスト",
    expandAllBtn: "すべて展開",
    collapseAllBtn: "すべて折りたたむ",
    allEmpsOption: "全社員",
    allStatusOption: "全ステータス",
    specialStatusOption: "特殊・未退勤",
    missingOutOption: "退勤打刻なし",
    searchEmpPlaceholder: "社員番号・氏名・日付検索",
    missingOutBadge: "未退勤",
    monthFilterLabel: "対象月",
    allMonths: "全期間",
    cats: { fix: "打刻修正", comp: "振替休日（休日・振替日）", leave: "当日・急な欠勤 / 休み", paid: "有給休暇", rate: "時給変更申請" },
    statuses: { pending: "承認待ち", approved: "承認済", rejected: "却下" },
    shiftStatuses: { pending: "確認待ち", confirmed: "日程確定", returned: "差戻し" },
    attStatus: { 正常: "通常", 补卡已批: "打刻修正済", 调休: "振替休日", 调休补班: "振替出勤", 请假: "休み（欠勤）", 有薪休假: "有給休暇" },
  },
};

async function sendMailViaEmailJs(cfg, { toEmail, toName, subject, message }) {
  if (!cfg?.serviceId || !cfg?.templateId || !cfg?.publicKey || !toEmail) return false;
  try {
    const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: cfg.serviceId,
        template_id: cfg.templateId,
        user_id: cfg.publicKey,
        template_params: {
          to_email: toEmail,
          to_name: toName || toEmail,
          subject,
          message,
        },
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function escapeCsvCell(v) {
  const s = v === null || v === undefined ? "" : String(v);
  return `"${s.replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
}

function jstNow() {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const m = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const y = Number(m.year), mo = Number(m.month);
  const nextY = mo === 12 ? y + 1 : y;
  const nextM = mo === 12 ? "01" : String(mo + 1).padStart(2, "0");
  return {
    dayNum: Number(m.day),
    date: `${m.year}-${m.month}-${m.day}`,
    time: `${m.hour}:${m.minute}`,
    month: `${m.year}-${m.month}`,
    nextMonth: `${nextY}-${nextM}`,
    full: `${m.year}-${m.month}-${m.day} ${m.hour}:${m.minute}:${m.second} JST`,
  };
}

function shiftMonthBy(ym, delta) {
  const [y, m] = ym.split("-").map(Number);
  if (!y || !m) return ym;
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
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
    cells.push({ day: d, date: dateStr, dow: new Date(y, m - 1, d).getDay() });
  }
  return cells;
}

function floorToHalfHourMins(mins) {
  const clean = Math.max(0, Math.floor(Number(mins) || 0));
  const hoursPart = Math.floor(clean / 60);
  const remMins = clean % 60;
  const halfHourMins = remMins >= 30 ? 30 : 0;
  return hoursPart * 60 + halfHourMins;
}

function calcHours(r, empType = "part") {
  if (!r.inTime || !r.outTime) {
    return {
      work: 0,
      ot: 0,
      night: 0,
      workMins: 0,
      otMins: 0,
      nightMins: 0,
      payWorkMins: 0,
      payOtMins: 0,
      payNightMins: 0,
    };
  }
  const toMin = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  const s = toMin(r.inTime);
  let e = toMin(r.outTime);
  if (e < s) e += 1440;
  let brk = 0;
  if (r.bStart && r.bEnd) {
    brk = Math.max(0, toMin(r.bEnd) - toMin(r.bStart));
  } else if (empType === "full" && (e - s) >= 360) {
    brk = 60;
  }
  let nightMins = 0;
  for (let i = s; i < e; i++) { const mod = i % 1440; if (mod >= 1320 || mod < 300) nightMins++; }
  const workMins = Math.max(0, e - s - brk);
  const otMins = Math.max(0, workMins - 480);

  const payWorkMins = floorToHalfHourMins(workMins);
  const payOtMins = floorToHalfHourMins(otMins);
  const payNightMins = floorToHalfHourMins(nightMins);

  return {
    work: +(payWorkMins / 60).toFixed(2),
    ot: +(payOtMins / 60).toFixed(2),
    night: +(payNightMins / 60).toFixed(2),
    workMins,
    otMins,
    nightMins,
    payWorkMins,
    payOtMins,
    payNightMins,
  };
}

function calcDayPay(att, emp) {
  if (!emp) return 0;
  const c = calcHours(att, emp.type);
  if (emp.type === "full") return 0;
  const rate = Number(emp.rate || 0);
  const basePay = (c.payWorkMins / 60) * rate;
  const otPay = (c.payOtMins / 60) * rate * 0.25;
  const nightPay = (c.payNightMins / 60) * rate * 0.25;
  return Math.round(basePay + otPay + nightPay);
}

function suggestNextNo(type, existingEmps) {
  const prefix = type === "full" ? "F" : "P";
  const nums = existingEmps
    .filter((e) => (e.no || "").toUpperCase().startsWith(prefix))
    .map((e) => { const m = (e.no || "").match(/(\d+)$/); return m ? parseInt(m[1], 10) : 0; });
  return `${prefix}${String((nums.length ? Math.max(...nums) : 0) + 1).padStart(3, "0")}`;
}

function formatPeriodText(inTime, outTime, bStart, bEnd) {
  if (!inTime && !outTime) return "";
  const base = `${inTime || "-"}~${outTime || "-"}`;
  const brk = bStart && bEnd ? ` 休${bStart}~${bEnd}` : "";
  return `${base}${brk}`;
}

function formatReqSummaryDate(r, t) {
  if (r.cat === "comp") return `${t.offDayShort}: ${r.offDate || r.date || "-"} / ${t.makeupDayShort}: ${r.makeupDate || "-"}`;
  return r.date || "-";
}

function formatReqDetail(r, t) {
  const parts = [];
  if (r.cat === "fix" && (r.inTime || r.outTime || r.bStart || r.bEnd)) {
    parts.push(`${t.periodLabel}: ${formatPeriodText(r.inTime, r.outTime, r.bStart, r.bEnd)}`);
  }
  if (r.cat === "leave") {
    if (r.leaveStart || r.leaveEnd) {
      parts.push(`${t.periodLabel}: ${r.leaveStart || "-"}~${r.leaveEnd || "-"}`);
    } else {
      parts.push(`${t.periodLabel}: 全天`);
    }
  }
  if (r.cat === "comp") {
    const offP = formatPeriodText(r.offInTime, r.offOutTime, r.offBStart, r.offBEnd);
    const mkP = formatPeriodText(r.makeupInTime || r.inTime, r.makeupOutTime || r.outTime, r.makeupBStart || r.bStart, r.makeupBEnd || r.bEnd);
    parts.push(`${t.offDayShort}: ${r.offDate || r.date || "-"}${offP ? ` (${offP})` : ""}`);
    parts.push(`${t.makeupDayShort}: ${r.makeupDate || "-"}${mkP ? ` (${mkP})` : ""}`);
  }
  if (r.cat === "rate" && r.newRate) parts.push(`${t.newRateShort}: ¥${r.newRate}`);
  if (r.reason) parts.push(`${t.reasonShort}: ${r.reason}`);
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

async function compressImageFile(file) {
  if (!file.type.startsWith("image/")) {
    return { dataUrl: await readFileAsDataUrl(file), mimeType: file.type || "application/pdf" };
  }
  const src = await readFileAsDataUrl(file);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxSide = 960;
      let { width, height } = img;
      if (width > maxSide || height > maxSide) {
        if (width >= height) {
          height = Math.round((height * maxSide) / width);
          width = maxSide;
        } else {
          width = Math.round((width * maxSide) / height);
          height = maxSide;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      resolve({ dataUrl: canvas.toDataURL("image/jpeg", 0.65), mimeType: "image/jpeg" });
    };
    img.onerror = () => resolve({ dataUrl: src, mimeType: file.type });
    img.src = src;
  });
}

function getClaimAttachments(c) {
  if (Array.isArray(c.files) && c.files.length > 0) return c.files;
  if (c.fileUrl) return [{ fileName: c.fileName || "receipt", fileType: c.fileType || "", fileUrl: c.fileUrl }];
  return [];
}

function readLocalJson(key, fallback) {
  try {
    if (typeof window === "undefined") return fallback;
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalJson(key, value) {
  try {
    if (typeof window !== "undefined") window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}export default function App() {
  const isKioskLockedMode =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("mode") === "kiosk";

  const [lang, setLang] = useState("zh");
  const [portal, setPortal] = useState(isKioskLockedMode ? "kiosk" : "emp");
  const [tab, setTab] = useState("empTab");
  const [empSubTab, setEmpSubTab] = useState("att");
  const [empAttView, setEmpAttView] = useState("list");
  const [filterMonth, setFilterMonth] = useState(jstNow().month);
  const [filterStore, setFilterStore] = useState("");
  const [attSearch, setAttSearch] = useState("");
  const [attEmpFilter, setAttEmpFilter] = useState("");
  const [attStatusFilter, setAttStatusFilter] = useState("");
  const [attViewMode, setAttViewMode] = useState("grouped");
  const [expandedAttNos, setExpandedAttNos] = useState({});
  const [batchShiftOpen, setBatchShiftOpen] = useState(false);
  const [batchShiftText, setBatchShiftText] = useState("");
  const [kioskStore, setKioskStore] = useState("nishikawaguchi");
  const [now, setNow] = useState(jstNow());
  const [authInstance, setAuthInstance] = useState(null);
  const [db, setDb] = useState(null);
  const [storage, setStorage] = useState(null);
  const [user, setUser] = useState(null);
  const [syncOk, setSyncOk] = useState(false);

  const [banner, setBanner] = useState(null);
  const [busyKey, setBusyKey] = useState("");
  const lockRef = useRef(false);
  const bannerTimerRef = useRef(null);

  const notify = (text, type = "ok") => {
    setBanner({ text, type });
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = setTimeout(() => setBanner(null), 4500);
  };

  const runAction = async (key, fn) => {
    if (lockRef.current) return;
    lockRef.current = true;
    setBusyKey(key);
    try {
      await fn();
    } catch (err) {
      notify(err?.message || "操作失败，请重试", "err");
    } finally {
      setBusyKey("");
      lockRef.current = false;
    }
  };

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [authError, setAuthError] = useState("");
  const [authInfo, setAuthInfo] = useState("");

  const [emps, setEmps] = useState([]);
  const [atts, setAtts] = useState([]);
  const [reqs, setReqs] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [commClaims, setCommClaims] = useState([]);
  const [slips, setSlips] = useState([]);
  const [notices, setNotices] = useState([]);
  const [devCode, setDevCode] = useState("888666");
  const [bound, setBound] = useState(false);
  const [payDeadlineDay, setPayDeadlineDay] = useState(25);
  const [shiftDeadlineDay, setShiftDeadlineDay] = useState(20);
  const [emailCfg, setEmailCfg] = useState(DEFAULT_EMAILJS);
  const [noticeGroup, setNoticeGroup] = useState("all");
  const [selectedNos, setSelectedNos] = useState([]);
  const [noticeText, setNoticeText] = useState("");
  const [formEmp, setFormEmp] = useState({ no: "P001", name: "", email: "", store: "nishikawaguchi", type: "part", rate: 1300, commType: "daily", commRate: 600, pin: "1234" });
  const [editEmpForm, setEditEmpForm] = useState(null);
  const [editSlipForm, setEditSlipForm] = useState(null);
  const [noTouched, setNoTouched] = useState(false);
  const [bindNo, setBindNo] = useState("");
  const [bindPin, setBindPin] = useState("");
  const [kNo, setKNo] = useState("");
  const [kPin, setKPin] = useState("");
  const [kMsg, setKMsg] = useState("");
  const [codeIn, setCodeIn] = useState("");
  const [manualAttForm, setManualAttForm] = useState({
    open: false,
    no: "",
    date: jstNow().date,
    inTime: "09:00",
    bStart: "12:00",
    bEnd: "13:00",
    outTime: "18:00",
    status: "正常",
  });
  const [reqForm, setReqForm] = useState({
    cat: "fix",
    date: jstNow().date,
    offDate: jstNow().date,
    makeupDate: jstNow().date,
    leaveStart: "",
    leaveEnd: "",
    inTime: "09:00",
    bStart: "12:00",
    bEnd: "13:00",
    outTime: "18:00",
    offInTime: "09:00",
    offBStart: "12:00",
    offBEnd: "13:00",
    offOutTime: "18:00",
    makeupInTime: "09:00",
    makeupBStart: "12:00",
    makeupBEnd: "13:00",
    makeupOutTime: "18:00",
    newRate: 1350,
    reason: "",
  });
  const [shiftMonth, setShiftMonth] = useState(jstNow().nextMonth);
  const [shiftMap, setShiftMap] = useState({});
  const [selectedCalDate, setSelectedCalDate] = useState("");
  const [presetDays, setPresetDays] = useState([1, 2, 3, 4, 5]);
  const [presetIn, setPresetIn] = useState("09:00");
  const [presetBStart, setPresetBStart] = useState("12:00");
  const [presetBEnd, setPresetBEnd] = useState("13:00");
  const [presetOut, setPresetOut] = useState("18:00");
  const [shiftNote, setShiftNote] = useState("");
  const [commForm, setCommForm] = useState({ month: jstNow().month, amount: 6000, route: "" });
  const [commFiles, setCommFiles] = useState([]);
  const [previewDoc, setPreviewDoc] = useState(null);

  const t = T[lang];
  const isAdmin =
    !isKioskLockedMode &&
    Boolean(user?.email && ADMIN_EMAILS.map((x) => x.toLowerCase()).includes(user.email.toLowerCase()));
  const myEmp = emps.find(
    (e) =>
      (user?.email && e.email && e.email.trim().toLowerCase() === user.email.trim().toLowerCase()) ||
      (user?.uid && e.authUid === user.uid)
  );

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = isKioskLockedMode || portal === "kiosk" ? t.kiosk : t.title;
    }
  }, [t.title, t.kiosk, isKioskLockedMode, portal]);

  useEffect(() => { const id = setInterval(() => setNow(jstNow()), 1000); return () => clearInterval(id); }, []);
  useEffect(() => { if (!noTouched) setFormEmp((prev) => ({ ...prev, no: suggestNextNo(prev.type, emps) })); }, [emps, formEmp.type, noTouched]);

  useEffect(() => {
    const active = emps.filter((e) => e.active !== false);
    const inStore = active.filter((e) => kioskStore === "all" || (e.store || "nishikawaguchi") === kioskStore);
    if (inStore.length > 0 && !inStore.some((e) => e.no === kNo)) {
      setKNo(inStore[0].no);
    } else if (inStore.length === 0) {
      setKNo("");
    }
  }, [emps, kioskStore, kNo]);

  useEffect(() => {
    try {
      const app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
      const auth = getAuth(app);
      setAuthInstance(auth); setDb(getFirestore(app)); setStorage(getStorage(app));
      return onAuthStateChanged(auth, (u) => {
        setUser(u);
        if (isKioskLockedMode) {
          setPortal("kiosk");
        } else if (u && ADMIN_EMAILS.map((x) => x.toLowerCase()).includes((u.email || "").toLowerCase())) {
          setPortal("admin");
        } else if (u) {
          setPortal("emp");
        }
      });
    } catch { setSyncOk(false); }
  }, [isKioskLockedMode]);

  useEffect(() => {
    if (!db || !user) {
      setSyncOk(false); setEmps([]); setAtts([]); setReqs([]); setShifts([]); setCommClaims([]); setSlips([]); setNotices([]);
      return;
    }
    const base = `artifacts/${APP_ID}/public/data`;
    const sortDesc = (d) => d.docs.map((x) => x.data()).sort((a, b) => (b.id || "").localeCompare(a.id || ""));
    const emailLower = (user.email || "").trim().toLowerCase();

    const empSource = isAdmin || isKioskLockedMode
      ? collection(db, `${base}/employees`)
      : query(collection(db, `${base}/employees`), where("email", "==", emailLower));

    const u1 = onSnapshot(empSource, (snap) => {
      setSyncOk(true);
      const list = snap.docs.map((d) => d.data()).sort((a, b) => (a.no || "").localeCompare(b.no || ""));
      setEmps(list);
      if (list.length > 0 && !manualAttForm.no) {
        setManualAttForm((prev) => ({ ...prev, no: list[0].no }));
      }
    });

    const u8 = onSnapshot(doc(db, `${base}/config/device`), (snap) => {
      const code = snap.exists() && snap.data().code ? String(snap.data().code) : "888666";
      setDevCode(code);
      try {
        const saved = window.localStorage.getItem(KIOSK_STORAGE_KEY);
        setBound(Boolean(saved && saved === code));
      } catch {
        setBound(false);
      }
    });

    const u9 = onSnapshot(doc(db, `${base}/config/deadlines`), (snap) => {
      if (snap.exists()) {
        if (snap.data().payDeadlineDay) setPayDeadlineDay(Number(snap.data().payDeadlineDay));
        if (snap.data().shiftDeadlineDay) setShiftDeadlineDay(Number(snap.data().shiftDeadlineDay));
      }
    });

    const u10 = onSnapshot(doc(db, `${base}/config/emailjs`), (snap) => {
      if (snap.exists()) {
        setEmailCfg({
          serviceId: snap.data().serviceId || DEFAULT_EMAILJS.serviceId,
          templateId: snap.data().templateId || DEFAULT_EMAILJS.templateId,
          publicKey: snap.data().publicKey || DEFAULT_EMAILJS.publicKey,
        });
      }
    });

    const u7 = onSnapshot(collection(db, `${base}/notices`), (snap) => setNotices(sortDesc(snap)));

    if (isAdmin || isKioskLockedMode) {
      const u2 = onSnapshot(collection(db, `${base}/attendance`), (snap) => setAtts(sortDesc(snap)));
      if (!isAdmin) {
        return () => { u1(); u2(); u7(); u8(); u9(); u10(); };
      }
      const u3 = onSnapshot(collection(db, `${base}/requests`), (snap) => setReqs(sortDesc(snap)));
      const u4 = onSnapshot(collection(db, `${base}/shifts`), (snap) => setShifts(sortDesc(snap)));
      const u5 = onSnapshot(collection(db, `${base}/commute_claims`), (snap) => setCommClaims(sortDesc(snap)));
      const u6 = onSnapshot(collection(db, `${base}/payslips`), (snap) => setSlips(snap.docs.map((d) => d.data())));
      return () => { u1(); u2(); u3(); u4(); u5(); u6(); u7(); u8(); u9(); u10(); };
    }

    return () => { u1(); u7(); u8(); u9(); u10(); };
  }, [db, user, isAdmin, isKioskLockedMode]);

  useEffect(() => {
    if (!db || !user || isAdmin || isKioskLockedMode || !myEmp?.no) return;
    const base = `artifacts/${APP_ID}/public/data`;
    const sortDesc = (d) => d.docs.map((x) => x.data()).sort((a, b) => (b.id || "").localeCompare(a.id || ""));
    const u2 = onSnapshot(query(collection(db, `${base}/attendance`), where("no", "==", myEmp.no)), (snap) => setAtts(sortDesc(snap)));
    const u3 = onSnapshot(query(collection(db, `${base}/requests`), where("no", "==", myEmp.no)), (snap) => setReqs(sortDesc(snap)));
    const u4 = onSnapshot(query(collection(db, `${base}/shifts`), where("no", "==", myEmp.no)), (snap) => setShifts(sortDesc(snap)));
    const u5 = onSnapshot(query(collection(db, `${base}/commute_claims`), where("no", "==", myEmp.no)), (snap) => setCommClaims(sortDesc(snap)));
    const u6 = onSnapshot(query(collection(db, `${base}/payslips`), where("no", "==", myEmp.no)), (snap) => setSlips(snap.docs.map((d) => d.data())));
    return () => { u2(); u3(); u4(); u5(); u6(); };
  }, [db, user, isAdmin, isKioskLockedMode, myEmp?.no]);

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthInfo("");
    if (!authInstance) return;
    const targetEmail = email.trim();
    try {
      if (authMode === "reset") {
        if (!targetEmail) return setAuthError("请输入您的工作邮箱");
        await sendPasswordResetEmail(authInstance, targetEmail);
        setAuthInfo(`✓ 密码重置邮件已发送至 ${targetEmail}，请查收邮箱（含垃圾邮件箱）并点击链接设置新密码。`);
        return;
      }
      if (authMode === "register") {
        await createUserWithEmailAndPassword(authInstance, targetEmail, password);
      } else {
        await signInWithEmailAndPassword(authInstance, targetEmail, password);
      }
    } catch (err) {
      setAuthError(err?.message || "操作失败，请检查邮箱与密码");
    }
  };

  const saveDoc = async (col, id, data) => { if (db) await setDoc(doc(db, `artifacts/${APP_ID}/public/data/${col}`, id), data, { merge: true }); };
  const removeDoc = async (col, id) => { if (db) await deleteDoc(doc(db, `artifacts/${APP_ID}/public/data/${col}`, id)); };

  const confirmDelete = (label) => {
    if (typeof window === "undefined") return true;
    return window.confirm(`确定删除「${label}」吗？删除后无法恢复。`);
  };

  const deleteShiftRecord = async (sh) => {
    if (!confirmDelete(`${sh.no || ""} ${sh.name || ""} · ${sh.month} 排班日程`)) return;
    await runAction(`delShift_${sh.id}`, async () => {
      await removeDoc("shifts", sh.id);
      notify("✓ 已删除排班日程");
    });
  };

  const deleteCommRecord = async (c) => {
    if (!confirmDelete(`${c.no || ""} ${c.name || ""} · ${c.month} 交通费 ¥${Number(c.amount || 0).toLocaleString()}`)) return;
    await runAction(`delComm_${c.id}`, async () => {
      await removeDoc("commute_claims", c.id);
      notify("✓ 已删除交通费凭证");
    });
  };

  const deleteAttRecord = async (a) => {
    if (!isAdmin) return;
    if (!confirmDelete(`${a.date} · ${a.no} ${a.name} 考勤记录`)) return;
    await runAction(`delAtt_${a.id}`, async () => {
      await removeDoc("attendance", a.id);
      notify("✓ 已删除考勤记录");
    });
  };

  const deleteReqRecord = async (r) => {
    if (!confirmDelete(`${r.no || ""} ${r.name || ""} · ${t.cats[r.cat] || r.cat}（${formatReqSummaryDate(r, t)}）`)) return;
    await runAction(`delReq_${r.id}`, async () => {
      await removeDoc("requests", r.id);
      notify("✓ 已删除申请记录");
    });
  };

  const deleteSlipRecord = async (s) => {
    if (!isAdmin) return;
    if (!confirmDelete(`${s.month} · ${s.no} ${s.name} 工资单`)) return;
    await runAction(`delSlip_${s.id}`, async () => {
      await removeDoc("payslips", s.id);
      notify("✓ 已删除工资单");
    });
  };

  const notifyAdminByEmail = async (subject, message) => {
    const adminTo = ADMIN_EMAILS[0];
    if (!adminTo) return false;
    return sendMailViaEmailJs(emailCfg, {
      toEmail: adminTo,
      toName: "管理员",
      subject,
      message,
    });
  };

  const handleBindSelf = async (e) => {
    e.preventDefault();
    if (!user?.email) return;
    await runAction("bindSelf", async () => {
      const emailLower = user.email.trim().toLowerCase();
      await saveDoc("employees", emailLower, {
        no: bindNo.trim().toUpperCase(),
        name: bindNo.trim().toUpperCase(),
        email: emailLower,
        authUid: user.uid,
        store: "nishikawaguchi",
        type: "part",
        rate: 1300,
        commType: "daily",
        commRate: 600,
        pin: bindPin.trim() || "1234",
        active: true,
      });
      notify(`✓ 已提交工号 ${bindNo.trim().toUpperCase()} 绑定信息，请联系管理员核对档案`);
    });
  };

  const handleTypeChange = (newType) => {
    setFormEmp((prev) => ({
      ...prev,
      type: newType,
      rate: newType === "full" ? 300000 : 1300,
      commType: newType === "full" ? "monthly" : "daily",
      commRate: newType === "full" ? 15000 : 600,
      no: noTouched ? prev.no : suggestNextNo(newType, emps),
    }));
  };

  const addEmp = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    await runAction("addEmp", async () => {
      const cleanNo = (formEmp.no || "").trim().toUpperCase();
      if (!cleanNo || !formEmp.name.trim()) return notify("请填写员工编号和姓名", "err");
      if (emps.some((item) => (item.no || "").toUpperCase() === cleanNo)) return notify(`工号 ${cleanNo} 已存在`, "err");
      await saveDoc("employees", cleanNo, {
        no: cleanNo, name: formEmp.name.trim(), email: formEmp.email.trim().toLowerCase(),
        store: formEmp.store || "nishikawaguchi",
        type: formEmp.type, rate: +formEmp.rate, commType: formEmp.commType,
        commRate: +formEmp.commRate, pin: formEmp.pin || "1234", active: true,
      });
      setNoTouched(false);
      setFormEmp((prev) => ({ ...prev, no: suggestNextNo(prev.type, [...emps, { no: cleanNo }]), name: "", email: "" }));
      notify(`✓ 已新增员工 ${cleanNo}`);
    });
  };

  const saveEditEmp = async (e) => {
    e.preventDefault();
    if (!isAdmin || !editEmpForm) return;
    await runAction("saveEditEmp", async () => {
      if (!editEmpForm.name.trim()) return notify("请填写员工姓名", "err");
      await saveDoc("employees", editEmpForm.no, {
        name: editEmpForm.name.trim(),
        email: (editEmpForm.email || "").trim().toLowerCase(),
        store: editEmpForm.store || "nishikawaguchi",
        type: editEmpForm.type || "part",
        rate: Number(editEmpForm.rate || 0),
        commType: editEmpForm.commType || (editEmpForm.type === "full" ? "monthly" : "daily"),
        commRate: Number(editEmpForm.commRate || 0),
        pin: (editEmpForm.pin || "1234").trim(),
      });
      notify(`✓ 已更新 ${editEmpForm.no} ${editEmpForm.name.trim()} 的资料`);
      setEditEmpForm(null);
    });
  };

  const saveEditSlip = async (e) => {
    e.preventDefault();
    if (!isAdmin || !editSlipForm) return;
    await runAction("saveEditSlip", async () => {
      const nextBase = Number(editSlipForm.base || 0);
      const nextExtra = Number(editSlipForm.extra || 0);
      const nextComm = Number(editSlipForm.comm || 0);
      const nextTotal =
        editSlipForm.total === "" || editSlipForm.total === undefined
          ? nextBase + nextExtra + nextComm
          : Number(editSlipForm.total);
      const nextNote = String(editSlipForm.note || "").trim();
      const amountChanged = Number(editSlipForm.origTotal ?? nextTotal) !== nextTotal;

      await saveDoc("payslips", editSlipForm.id, {
        wh: Number(editSlipForm.wh || 0),
        base: nextBase,
        extra: nextExtra,
        comm: nextComm,
        total: nextTotal,
        note: nextNote,
        conf: amountChanged ? false : Boolean(editSlipForm.conf),
        confAt: amountChanged ? "" : (editSlipForm.confAt || ""),
      });
      notify(`✓ 已更新 ${editSlipForm.no} ${editSlipForm.name}（${editSlipForm.month}）工资单`);
      setEditSlipForm(null);
    });
  };

  const deleteEmp = async (emp) => {
    if (!isAdmin) return;
    if (!confirmDelete(`员工 ${emp.no} ${emp.name}`)) return;
    await runAction(`delEmp_${emp.no}`, async () => {
      await removeDoc("employees", emp.no);
      notify(`✓ 已删除员工 ${emp.no} ${emp.name}`);
    });
  };

  const saveManualAtt = async (e) => {
    e.preventDefault();
    if (!isAdmin || !manualAttForm.no || !manualAttForm.date) return;
    await runAction("saveManualAtt", async () => {
      const target = emps.find((x) => x.no === manualAttForm.no);
      const id = `${manualAttForm.date}-${manualAttForm.no}`;
      await saveDoc("attendance", id, {
        id,
        date: manualAttForm.date,
        month: manualAttForm.date.slice(0, 7),
        no: manualAttForm.no,
        name: target?.name || manualAttForm.no,
        store: target?.store || "nishikawaguchi",
        inTime: manualAttForm.inTime || "",
        bStart: manualAttForm.bStart || "",
        bEnd: manualAttForm.bEnd || "",
        outTime: manualAttForm.outTime || "",
        status: manualAttForm.status || "正常",
      });
      setManualAttForm((prev) => ({ ...prev, open: false }));
      notify(`✓ 已保存 ${manualAttForm.date} ${manualAttForm.no} 考勤`);
    });
  };const handleBatchImportShifts = async () => {
    if (!isAdmin) return;
    const lines = batchShiftText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) {
      return notify("请先粘贴排班数据", "err");
    }

    await runAction("batchImportShifts", async () => {
      const grouped = {};
      for (const line of lines) {
        const parts = line.split(/[,\t，]+/).map((s) => s.trim());
        const [noRaw, date, inTime, outTime, bStart = "12:00", bEnd = "13:00"] = parts;
        if (!noRaw || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !inTime || !outTime) continue;
        const no = noRaw.toUpperCase();
        const month = date.slice(0, 7);
        const key = `${month}_${no}`;
        if (!grouped[key]) grouped[key] = { month, no, items: [] };
        grouped[key].items.push({ date, inTime, bStart, bEnd, outTime });
      }

      const keys = Object.keys(grouped);
      if (!keys.length) {
        return notify("未识别到有效排班行，请检查格式（工号,YYYY-MM-DD,上班,下班）", "err");
      }

      let count = 0;
      for (const key of keys) {
        const { month, no, items } = grouped[key];
        const emp = emps.find((e) => (e.no || "").toUpperCase() === no);
        const name = emp?.name || no;
        const id = `S_${month}_${no}_BATCH`;
        await saveDoc("shifts", id, {
          id,
          month,
          no,
          name,
          items: items.sort((a, b) => a.date.localeCompare(b.date)),
          note: "管理员批量补录",
          status: "confirmed",
          createdAt: now.full,
        });
        count += items.length;
      }

      setBatchShiftText("");
      setBatchShiftOpen(false);
      notify(`✓ 已批量补录 ${count} 条排班记录`);
    });
  };

  const saveDeadlines = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    await runAction("saveDeadlines", async () => {
      const pDay = Math.min(31, Math.max(1, Number(payDeadlineDay) || 25));
      const sDay = Math.min(31, Math.max(1, Number(shiftDeadlineDay) || 20));
      setPayDeadlineDay(pDay); setShiftDeadlineDay(sDay);
      await saveDoc("config", "deadlines", { payDeadlineDay: pDay, shiftDeadlineDay: sDay });
      await saveDoc("config", "emailjs", {
        serviceId: (emailCfg.serviceId || "").trim(),
        templateId: (emailCfg.templateId || "").trim(),
        publicKey: (emailCfg.publicKey || "").trim(),
      });
      notify(t.deadlinesSaved);
    });
  };

  const sendNotice = async (e) => {
    e.preventDefault();
    if (!isAdmin || !noticeText.trim()) return;
    await runAction("sendNotice", async () => {
      const id = `N_${Date.now()}`;
      const cleanMsg = noticeText.trim();
      await saveDoc("notices", id, {
        id, targetGroup: noticeGroup, targetNos: noticeGroup === "custom" ? selectedNos : [],
        message: cleanMsg, readBy: [], createdAt: now.full,
      });

      const recipients = emps.filter((emp) => {
        if (emp.active === false || !emp.email) return false;
        if (noticeGroup === "all") return true;
        if (noticeGroup === "full") return emp.type === "full";
        if (noticeGroup === "part") return emp.type === "part";
        if (noticeGroup === "custom") return selectedNos.includes(emp.no);
        return false;
      });

      let mailedCount = 0;
      for (const emp of recipients) {
        const ok = await sendMailViaEmailJs(emailCfg, {
          toEmail: emp.email,
          toName: `${emp.no} ${emp.name}`,
          subject: "【考勤系统通知】管理员发布了一条新通知",
          message: `${emp.name} 您好：\n\n${cleanMsg}\n\n发送时间：${now.full}\n请登录考勤系统查看详情。`,
        });
        if (ok) mailedCount++;
      }

      setNoticeText("");
      notify(
        mailedCount > 0
          ? `${t.noticeSent}（已同步发送 ${mailedCount} 封邮件提醒）`
          : t.noticeSent
      );
    });
  };

  const doClock = async (field, label) => {
    await runAction(`clock_${field}`, async () => {
      if (!bound) {
        setKMsg("设备未授权");
        return notify("设备未授权", "err");
      }
      const emp = emps.find((x) => x.active !== false && (x.no || "").toUpperCase() === kNo.trim().toUpperCase() && x.pin === kPin.trim());
      if (!emp) {
        setKMsg("请选择员工并输入正确的 PIN 码");
        return notify("请选择员工并输入正确的 PIN 码", "err");
      }
      const clockStore = kioskStore !== "all" ? kioskStore : (emp.store || "nishikawaguchi");
      const id = `${now.date}-${emp.no}`;
      const cur = atts.find((a) => a.id === id) || {
        id, date: now.date, month: now.month, no: emp.no, name: emp.name,
        store: clockStore, inTime: "", bStart: "", bEnd: "",
        outTime: "", status: "正常",
      };
      if (field !== "inTime" && !cur.inTime) {
        const msg = `${emp.name} 今日尚未上班打卡`;
        setKMsg(msg);
        return notify(msg, "err");
      }
      if (cur[field]) {
        const msg = `今日已打过「${label}」(${cur[field]})`;
        setKMsg(msg);
        return notify(msg, "err");
      }
      await saveDoc("attendance", id, { ...cur, store: clockStore, [field]: now.time });
      setKPin("");
      const okMsg = `✓ 打卡成功：${emp.name} ${label} ${now.time}`;
      setKMsg(okMsg);
      notify(okMsg);
    });
  };

  const applyPresetToMonth = () => {
    const nextMap = {};
    buildMonthGrid(shiftMonth).forEach((cell) => {
      if (cell && presetDays.includes(cell.dow)) {
        nextMap[cell.date] = {
          inTime: presetIn,
          bStart: presetBStart,
          bEnd: presetBEnd,
          outTime: presetOut,
        };
      }
    });
    setShiftMap(nextMap);
    setSelectedCalDate(Object.keys(nextMap).sort()[0] || "");
    notify(`✓ 已填充 ${Object.keys(nextMap).length} 个出勤日`);
  };

  const loadSavedShiftTemplate = () => {
    const tpl = readLocalJson(SHIFT_TEMPLATE_KEY, null);
    if (!tpl) return notify("暂无已保存的排班模板", "err");
    const bStart = tpl.presetBStart ?? "12:00";
    const bEnd = tpl.presetBEnd ?? "13:00";
    setPresetDays(Array.isArray(tpl.presetDays) ? tpl.presetDays : [1, 2, 3, 4, 5]);
    setPresetIn(tpl.presetIn || "09:00");
    setPresetBStart(bStart);
    setPresetBEnd(bEnd);
    setPresetOut(tpl.presetOut || "18:00");
    const nextMap = {};
    buildMonthGrid(shiftMonth).forEach((cell) => {
      if (cell && (tpl.presetDays || []).includes(cell.dow)) {
        nextMap[cell.date] = {
          inTime: tpl.presetIn || "09:00",
          bStart,
          bEnd,
          outTime: tpl.presetOut || "18:00",
        };
      }
    });
    setShiftMap(nextMap);
    setSelectedCalDate(Object.keys(nextMap).sort()[0] || "");
    notify("✓ 已载入上次排班模板");
  };

  const copyPrevMonthShifts = () => {
    const prevYm = shiftMonthBy(shiftMonth, -1);
    const prevShift = shifts.find((s) => s.month === prevYm);
    if (!prevShift || !Array.isArray(prevShift.items) || prevShift.items.length === 0) {
      return notify(`未找到 ${prevYm} 的已提交排班`, "err");
    }
    const targetGrid = buildMonthGrid(shiftMonth);
    const nextMap = {};
    prevShift.items.forEach((it) => {
      const dayToken = (it.date || "").slice(8, 10);
      const candidate = `${shiftMonth}-${dayToken}`;
      if (dayToken && targetGrid.some((c) => c && c.date === candidate)) {
        nextMap[candidate] = {
          inTime: it.inTime || presetIn,
          bStart: it.bStart ?? presetBStart,
          bEnd: it.bEnd ?? presetBEnd,
          outTime: it.outTime || presetOut,
        };
      }
    });
    setShiftMap(nextMap);
    setSelectedCalDate(Object.keys(nextMap).sort()[0] || "");
    notify(`✓ 已复制 ${prevYm} 排班（${Object.keys(nextMap).length}天）`);
  };

  const toggleCalendarDay = (dateStr) => {
    setSelectedCalDate(dateStr);
    setShiftMap((prev) =>
      prev[dateStr]
        ? prev
        : {
            ...prev,
            [dateStr]: {
              inTime: presetIn,
              bStart: presetBStart,
              bEnd: presetBEnd,
              outTime: presetOut,
            },
          }
    );
  };

  const removeCalendarDay = (dateStr) => {
    setShiftMap((prev) => { const c = { ...prev }; delete c[dateStr]; return c; });
    if (selectedCalDate === dateStr) setSelectedCalDate("");
  };

  const submitShiftPlan = async (e) => {
    e.preventDefault();
    if (!myEmp) return;
    const dates = Object.keys(shiftMap).sort();
    if (!dates.length) return;
    await runAction("submitShift", async () => {
      const id = `S_${shiftMonth}_${myEmp.no}_${Date.now()}`;
      writeLocalJson(SHIFT_TEMPLATE_KEY, { presetDays, presetIn, presetBStart, presetBEnd, presetOut });
      await saveDoc("shifts", id, {
        id, month: shiftMonth, no: myEmp.no, name: myEmp.name,
        items: dates.map((d) => ({
          date: d,
          inTime: shiftMap[d].inTime,
          bStart: shiftMap[d].bStart || "",
          bEnd: shiftMap[d].bEnd || "",
          outTime: shiftMap[d].outTime,
        })),
        note: shiftNote.trim(), status: "pending", createdAt: now.full,
      });
      await notifyAdminByEmail(
        `【排班提交】${myEmp.no} ${myEmp.name} 提交了 ${shiftMonth} 排班`,
        `员工：${myEmp.no} ${myEmp.name}\n月份：${shiftMonth}\n出勤天数：${dates.length} 天\n备注：${shiftNote.trim() || "无"}\n提交时间：${now.full}`
      );
      setShiftNote("");
      notify(t.shiftSubmitted);
    });
  };

  const reviewShift = async (sh, ok) => {
    if (!isAdmin) return;
    await runAction(`revShift_${sh.id}`, async () => {
      await saveDoc("shifts", sh.id, { status: ok ? "confirmed" : "returned" });
      notify(ok ? "✓ 已确认排班日程" : "✓ 已退回修改");
    });
  };

  const handleSelectCommFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    if (!picked.length) return;
    setCommFiles((prev) => {
      const merged = [...prev, ...picked];
      if (merged.length > 6) notify("最多只能上传 6 张凭证，已自动截取前 6 张", "err");
      return merged.slice(0, 6);
    });
    e.target.value = "";
  };

  const submitCommClaim = async (e) => {
    e.preventDefault();
    if (!myEmp || commFiles.length === 0) return;
    await runAction("submitComm", async () => {
      const id = `C_${commForm.month}_${myEmp.no}_${Date.now()}`;
      const uploadedFiles = [];
      let totalSize = 0;

      for (let i = 0; i < commFiles.length; i++) {
        const file = commFiles[i];
        let fileUrl = "";
        let mimeType = file.type || "application/octet-stream";
        let uploadedToStorage = false;

        if (storage) {
          try {
            const sRef = ref(storage, `commute/${myEmp.no}/${id}_${i}_${file.name}`);
            await uploadBytes(sRef, file);
            fileUrl = await getDownloadURL(sRef);
            uploadedToStorage = true;
          } catch {
            uploadedToStorage = false;
          }
        }

        if (!uploadedToStorage) {
          const compressed = await compressImageFile(file);
          fileUrl = compressed.dataUrl;
          mimeType = compressed.mimeType;
          totalSize += fileUrl.length;
        }

        uploadedFiles.push({
          fileName: file.name,
          fileType: mimeType,
          fileUrl,
        });
      }

      if (totalSize > 1800000) {
        throw new Error("6张文件总大小超过限制，请压缩后再试或在 Firebase Storage 开启权限");
      }

      await saveDoc("commute_claims", id, {
        id,
        month: commForm.month,
        no: myEmp.no,
        name: myEmp.name,
        amount: +commForm.amount,
        route: commForm.route.trim(),
        files: uploadedFiles,
        fileName: uploadedFiles[0]?.fileName || "",
        fileType: uploadedFiles[0]?.fileType || "",
        fileUrl: uploadedFiles[0]?.fileUrl || "",
        status: "pending",
        createdAt: now.full,
      });
      await notifyAdminByEmail(
        `【交通费申请】${myEmp.no} ${myEmp.name} 申请报销 ¥${commForm.amount}`,
        `员工：${myEmp.no} ${myEmp.name}\n报销月份：${commForm.month}\n金额：¥${commForm.amount}\n区间/说明：${commForm.route.trim() || "无"}\n提交时间：${now.full}`
      );
      setCommForm({ ...commForm, route: "" });
      setCommFiles([]);
      notify(t.commSubmitted);
    });
  };

  const submitReq = async (e) => {
    e.preventDefault();
    if (!myEmp) return;
    await runAction("submitReq", async () => {
      const targetDate = reqForm.cat === "comp" ? reqForm.offDate : reqForm.date;
      const id = `R${Date.now()}`;
      const payload = {
        id,
        no: myEmp.no,
        name: myEmp.name,
        ...reqForm,
        leaveStart: reqForm.cat === "leave" ? (reqForm.leaveStart || "") : "",
        leaveEnd: reqForm.cat === "leave" ? (reqForm.leaveEnd || "") : "",
        date: targetDate,
        status: "pending",
      };
      await saveDoc("requests", id, payload);
      await notifyAdminByEmail(
        `【考勤申请】${myEmp.no} ${myEmp.name} 提交了${t.cats[reqForm.cat] || reqForm.cat}`,
        `员工：${myEmp.no} ${myEmp.name}\n类型：${t.cats[reqForm.cat] || reqForm.cat}\n日期：${formatReqSummaryDate(payload, t)}\n详情：${formatReqDetail(payload, t) || "无"}\n提交时间：${now.full}`
      );
      setReqForm((prev) => ({ ...prev, reason: "", leaveStart: "", leaveEnd: "" }));
      notify(t.reqSubmitted);
    });
  };

  const reviewReq = async (r, ok) => {
    if (!isAdmin) return;
    await runAction(`revReq_${r.id}`, async () => {
      await saveDoc("requests", r.id, { status: ok ? "approved" : "rejected" });
      if (!ok) {
        notify("✓ 已驳回申请");
        return;
      }
      const targetEmp = emps.find((x) => x.no === r.no);
      const empStore = targetEmp?.store || "nishikawaguchi";
      if (r.cat === "fix") {
        await saveDoc("attendance", `${r.date}-${r.no}`, {
          id: `${r.date}-${r.no}`,
          date: r.date,
          month: r.date.slice(0, 7),
          no: r.no,
          name: r.name,
          store: empStore,
          inTime: r.inTime || "",
          bStart: r.bStart || "",
          bEnd: r.bEnd || "",
          outTime: r.outTime || "",
          status: "补卡已批",
        });
      } else if (r.cat === "comp") {
        const offD = r.offDate || r.date;
        const offIn = r.offInTime ?? "";
        const offOut = r.offOutTime ?? "";
        const offBs = r.offBStart ?? "";
        const offBe = r.offBEnd ?? "";
        if (offD) {
          await saveDoc("attendance", `${offD}-${r.no}`, {
            id: `${offD}-${r.no}`,
            date: offD,
            month: offD.slice(0, 7),
            no: r.no,
            name: r.name,
            store: empStore,
            inTime: offIn,
            bStart: offBs,
            bEnd: offBe,
            outTime: offOut,
            status: "调休",
          });
        }
        const mkIn = r.makeupInTime ?? r.inTime ?? "09:00";
        const mkOut = r.makeupOutTime ?? r.outTime ?? "18:00";
        const mkBs = r.makeupBStart ?? r.bStart ?? "";
        const mkBe = r.makeupBEnd ?? r.bEnd ?? "";
        if (r.makeupDate) {
          await saveDoc("attendance", `${r.makeupDate}-${r.no}`, {
            id: `${r.makeupDate}-${r.no}`,
            date: r.makeupDate,
            month: r.makeupDate.slice(0, 7),
            no: r.no,
            name: r.name,
            store: empStore,
            inTime: mkIn,
            bStart: mkBs,
            bEnd: mkBe,
            outTime: mkOut,
            status: "调休补班",
          });
        }
      } else if (r.cat === "leave") {
        const hasPartialTime = Boolean(r.leaveStart || r.leaveEnd);
        const existingAtt = atts.find((a) => a.id === `${r.date}-${r.no}`);
        await saveDoc("attendance", `${r.date}-${r.no}`, {
          id: `${r.date}-${r.no}`,
          date: r.date,
          month: r.date.slice(0, 7),
          no: r.no,
          name: r.name,
          store: empStore,
          inTime: hasPartialTime ? (existingAtt?.inTime || "") : "",
          bStart: hasPartialTime ? (existingAtt?.bStart || "") : "",
          bEnd: hasPartialTime ? (existingAtt?.bEnd || "") : "",
          outTime: hasPartialTime ? (existingAtt?.outTime || "") : "",
          status: "请假",
        });
        if (!hasPartialTime) {
          const ym = r.date.slice(0, 7);
          const targetShifts = shifts.filter((s) => s.no === r.no && s.month === ym);
          for (const sh of targetShifts) {
            const nextItems = (sh.items || []).filter((it) => it.date !== r.date);
            if (nextItems.length !== (sh.items || []).length) {
              await saveDoc("shifts", sh.id, { items: nextItems });
            }
          }
        }
      } else if (r.cat === "paid") {
        await saveDoc("attendance", `${r.date}-${r.no}`, {
          id: `${r.date}-${r.no}`,
          date: r.date,
          month: r.date.slice(0, 7),
          no: r.no,
          name: r.name,
          store: empStore,
          inTime: "09:00",
          bStart: "12:00",
          bEnd: "13:00",
          outTime: "18:00",
          status: "有薪休假",
        });
      } else if (r.cat === "rate") {
        await saveDoc("employees", r.no, { rate: +r.newRate });
      }
      notify("✓ 已批准并更新记录");
    });
  };

  const matchStore = (empNo) => {
    if (!filterStore) return true;
    const emp = emps.find((x) => x.no === empNo);
    return (emp?.store || "nishikawaguchi") === filterStore;
  };

  const calcPayroll = async () => {
    if (!isAdmin) return;
    await runAction("calcPayroll", async () => {
      const m = filterMonth || now.month;
      const activeEmps = emps.filter((e) => e.active !== false && matchStore(e.no));
      for (const e of activeEmps) {
        const myAtt = atts.filter((a) => a.no === e.no && a.month === m);
        let pWorkMins = 0, pOtMins = 0, pNightMins = 0;
        myAtt.forEach((a) => {
          const c = calcHours(a, e.type);
          pWorkMins += c.payWorkMins;
          pOtMins += c.payOtMins;
          pNightMins += c.payNightMins;
        });
        const wh = +(pWorkMins / 60).toFixed(2);
        const oth = pOtMins / 60;
        const nh = pNightMins / 60;
        const approvedComm = commClaims
          .filter((c) => c.no === e.no && c.month === m && c.status === "approved")
          .reduce((sum, c) => sum + Number(c.amount || 0), 0);
        const base = e.type === "full" ? Number(e.rate || 0) : Math.round((pWorkMins / 60) * Number(e.rate || 0));
        const unit = e.type === "full" ? Number(e.rate || 0) / 160 : Number(e.rate || 0);
        const extra = Math.round(oth * unit * 1.25 + nh * unit * 0.25);
        const validWorkAtt = myAtt.filter((a) => a.status !== "请假" && (a.inTime || a.status === "有薪休假"));
        const fixedComm = e.commType === "monthly" ? Number(e.commRate || 0) : validWorkAtt.length * Number(e.commRate || 0);
        const comm = fixedComm + approvedComm;
        const total = base + extra + comm;
        const old = slips.find((s) => s.no === e.no && s.month === m);
        const keepConfirmed = Boolean(old?.conf && Number(old?.total) === total);
        const id = `${m}-${e.no}`;
        await saveDoc("payslips", id, {
          id,
          month: m,
          no: e.no,
          name: e.name,
          wh,
          base,
          extra,
          comm,
          total,
          note: old?.note || "",
          ver: old ? old.ver + 1 : 1,
          pub: old?.pub || false,
          conf: keepConfirmed,
          confAt: keepConfirmed ? (old.confAt || "") : "",
        });
      }
      notify(`✓ 已生成/刷新 ${m} 工资单`);
    });
  };

  const exportAttendanceCsv = () => {
    const targetAtts = atts.filter((a) => (!filterMonth || a.month === filterMonth) && matchStore(a.no));
    const rows = [
      ["日期", "月份", "归属店铺", "打卡店铺", "工号", "姓名", "雇佣类型", "出勤状态", "上班打卡", "休息开始", "休息结束", "下班打卡", "计薪工时(h)", "计薪加班(h)", "计薪深夜(h)"],
      ...targetAtts.map((a) => {
        const emp = emps.find((x) => x.no === a.no);
        const homeStore = emp?.store || "nishikawaguchi";
        const clockStore = a.store || homeStore;
        const c = calcHours(a, emp?.type);
        return [
          a.date || "",
          a.month || "",
          t.stores[homeStore] || homeStore,
          t.stores[clockStore] || clockStore,
          a.no || "",
          a.name || "",
          emp?.type === "full" ? t.fullTime : t.partTime,
          t.attStatus[a.status] || a.status || "",
          a.inTime || "",
          a.bStart || "",
          a.bEnd || "",
          a.outTime || "",
          c.work,
          c.ot,
          c.night,
        ];
      }),
    ];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\uFEFF" + rows.map((r) => r.map(escapeCsvCell).join(",")).join("\n")], { type: "text/csv;charset=utf-8;" }));
    a.download = `attendance_${filterStore || "allStores"}_${filterMonth || "all"}.csv`;
    a.click();
    notify("✓ 考勤明细 CSV 已开始下载");
  };

  const exportCsv = () => {
    const targetSlips = slips.filter((s) => (!filterMonth || s.month === filterMonth) && matchStore(s.no));
    const rows = [["月份", "归属店铺", "工号", "姓名", "工时", "基本工资", "加班深夜", "交通费", "应发总额", "确认状态", "备注/备考"], ...targetSlips.map((s) => {
      const emp = emps.find((x) => x.no === s.no);
      const stKey = emp?.store || "nishikawaguchi";
      return [s.month, t.stores[stKey] || stKey, s.no, s.name, s.wh, s.base, s.extra, s.comm, s.total, s.conf ? `已确认(${s.confAt})` : "未确认", s.note || ""];
    })];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\uFEFF" + rows.map((r) => r.map(escapeCsvCell).join(",")).join("\n")], { type: "text/csv;charset=utf-8;" }));
    a.download = `payroll_${filterStore || "allStores"}_${filterMonth || now.month}.csv`;
    a.click();
    notify("✓ 工资 CSV 已开始下载");
  };

  const btnPress = "active:scale-[0.98] transition disabled:opacity-45 disabled:cursor-not-allowed";

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 text-sm text-slate-800">
        <div className="w-full max-w-sm bg-white p-6 rounded-2xl border shadow-sm space-y-4">
          <div className="text-center space-y-1">
            <div className="font-bold text-lg text-slate-900">{isKioskLockedMode ? t.kiosk : t.title}</div>
            <div className="text-xs text-slate-500 font-mono">{now.full}</div>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-3">
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-600">工作邮箱</div>
              <input
                type="email"
                required
                placeholder="example@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border rounded-xl px-3 py-2"
              />
            </div>

            {authMode !== "reset" && (
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-medium text-slate-600">密码</span>
                  {authMode === "login" && (
                    <button
                      type="button"
                      onClick={() => { setAuthMode("reset"); setAuthError(""); setAuthInfo(""); }}
                      className="text-blue-600 hover:underline"
                    >
                      忘记密码？
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="密码（至少6位）"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border rounded-xl px-3 py-2"
                />
              </div>
            )}

            <button type="submit" className={`w-full py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 ${btnPress}`}>
              {authMode === "reset" ? "发送重置密码邮件" : authMode === "register" ? "注册新账号" : "登录"}
            </button>
          </form>

          <div className="flex justify-between items-center text-xs pt-1">
            {authMode === "reset" ? (
              <button type="button" onClick={() => { setAuthMode("login"); setAuthError(""); setAuthInfo(""); }} className="text-blue-600 underline mx-auto">
                返回邮箱密码登录
              </button>
            ) : (
              <button
                type="button"
                onClick={() => { setAuthMode(authMode === "register" ? "login" : "register"); setAuthError(""); setAuthInfo(""); }}
                className="text-blue-600 underline mx-auto"
              >
                {authMode === "register" ? "已有账号？去登录" : "首次使用？注册邮箱账号"}
              </button>
            )}
          </div>

          {authInfo && <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs">{authInfo}</div>}
          {authError && <div className="p-2.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs">{authError}</div>}
        </div>
      </div>
    );
  }const myAtts = myEmp ? atts.filter((a) => a.no === myEmp.no) : [];
  const myMonthAtts = myAtts.filter((a) => a.month === now.month);
  const myMonthHours = +(
    myMonthAtts.reduce((sum, a) => sum + calcHours(a, myEmp?.type).payWorkMins, 0) / 60
  ).toFixed(2);
  const myMonthPay = myEmp
    ? myEmp.type === "full"
      ? Number(myEmp.rate || 0)
      : myMonthAtts.reduce((sum, a) => sum + calcDayPay(a, myEmp), 0)
    : 0;

  const mySlips = myEmp ? slips.filter((s) => s.no === myEmp.no && s.pub) : [];
  const myReqs = myEmp ? reqs.filter((r) => r.no === myEmp.no) : [];
  const myShifts = myEmp ? shifts.filter((s) => s.no === myEmp.no) : [];
  const myCommClaims = myEmp ? commClaims.filter((c) => c.no === myEmp.no) : [];
  const myNotices = myEmp ? notices.filter((n) => {
    if ((n.readBy || []).includes(myEmp.no)) return false;
    if (n.targetGroup === "all") return true;
    if (n.targetGroup === "full") return myEmp.type === "full";
    if (n.targetGroup === "part") return myEmp.type === "part";
    if (n.targetGroup === "custom") return (n.targetNos || []).includes(myEmp.no);
    return false;
  }) : [];

  const pendingCounts = {
    shiftTab: shifts.filter((s) => s.status === "pending").length,
    commTab: commClaims.filter((c) => c.status === "pending").length,
    reqTab: reqs.filter((r) => r.status === "pending").length,
  };

  const filteredEmps = filterStore ? emps.filter((e) => (e.store || "nishikawaguchi") === filterStore) : emps;
  const kw = attSearch.trim().toLowerCase();
  const filteredAtts = atts.filter((a) => {
    if (filterMonth && a.month !== filterMonth) return false;
    if (!matchStore(a.no)) return false;
    if (attEmpFilter && a.no !== attEmpFilter) return false;
    if (attStatusFilter === "__special__") {
      const isSpecial = (a.status && a.status !== "正常") || (a.inTime && !a.outTime);
      if (!isSpecial) return false;
    } else if (attStatusFilter === "__missing_out__") {
      if (!(a.inTime && !a.outTime)) return false;
    } else if (attStatusFilter && a.status !== attStatusFilter) {
      return false;
    }
    if (kw) {
      const hay = `${a.no || ""} ${a.name || ""} ${a.date || ""}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });

  const groupedAttList = Object.values(
    filteredAtts.reduce((acc, a) => {
      const emp = emps.find((x) => x.no === a.no);
      const key = a.no || "UNKNOWN";
      if (!acc[key]) {
        acc[key] = {
          no: key,
          name: emp?.name || a.name || key,
          store: emp?.store || a.store || "nishikawaguchi",
          type: emp?.type || "part",
          records: [],
          totalWork: 0,
          totalOt: 0,
          totalNight: 0,
          specialCount: 0,
        };
      }
      const c = calcHours(a, emp?.type);
      acc[key].records.push(a);
      acc[key].totalWork = +(acc[key].totalWork + c.work).toFixed(2);
      acc[key].totalOt = +(acc[key].totalOt + c.ot).toFixed(2);
      acc[key].totalNight = +(acc[key].totalNight + c.night).toFixed(2);
      if ((a.status && a.status !== "正常") || (a.inTime && !a.outTime)) {
        acc[key].specialCount += 1;
      }
      return acc;
    }, {})
  ).sort((a, b) => a.no.localeCompare(b.no));

  const filteredReqs = reqs.filter((r) => (!filterMonth || (r.date || r.offDate || "").startsWith(filterMonth)) && matchStore(r.no));
  const filteredSlips = slips.filter((s) => (!filterMonth || s.month === filterMonth) && matchStore(s.no));
  const monthGrid = buildMonthGrid(shiftMonth);
  const currentAttGrid = buildMonthGrid(now.month);
  const myAttByDate = Object.fromEntries(myMonthAtts.map((a) => [a.date, a]));
  const isPayOverdue = now.dayNum > payDeadlineDay;
  const isShiftOverdue = now.dayNum > shiftDeadlineDay;

  const activeEmps = emps.filter((e) => e.active !== false);
  const kioskEmps = activeEmps.filter((e) => kioskStore === "all" || (e.store || "nishikawaguchi") === kioskStore);
  const todayAtts = atts.filter((a) => a.date === now.date);
  const workingList = todayAtts
    .filter((a) => a.inTime && !a.outTime)
    .map((a) => {
      const emp = emps.find((x) => x.no === a.no);
      const stKey = a.store || emp?.store || "nishikawaguchi";
      const onBreak = Boolean(a.bStart && !a.bEnd);
      return {
        no: a.no,
        name: emp?.name || a.name || a.no,
        store: stKey,
        inTime: a.inTime,
        bStart: a.bStart,
        onBreak,
      };
    });
  const kioskWorkingList = workingList.filter((item) => kioskStore === "all" || item.store === kioskStore);

  const selectedTodayAtt = todayAtts.find((a) => a.no === kNo);
  const canClockIn = Boolean(kNo && !selectedTodayAtt?.inTime);
  const canBreakStart = Boolean(kNo && selectedTodayAtt?.inTime && !selectedTodayAtt?.outTime && !selectedTodayAtt?.bStart);
  const canBreakEnd = Boolean(kNo && selectedTodayAtt?.inTime && !selectedTodayAtt?.outTime && selectedTodayAtt?.bStart && !selectedTodayAtt?.bEnd);
  const canClockOut = Boolean(kNo && selectedTodayAtt?.inTime && !selectedTodayAtt?.outTime && (!selectedTodayAtt?.bStart || selectedTodayAtt?.bEnd));
  const doneToday = Boolean(selectedTodayAtt?.inTime && selectedTodayAtt?.outTime);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 text-sm">
      <header className="bg-white border-b p-3 flex flex-wrap items-center justify-between gap-2 sticky top-0 z-30">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-base text-slate-900">
              {isKioskLockedMode || portal === "kiosk" ? t.kiosk : t.title}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${syncOk ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-700 border border-amber-200"}`}>
              {syncOk ? "云端已连接" : "同步中..."}
            </span>
            {!isKioskLockedMode && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {isAdmin ? "角色：管理员" : myEmp ? `员工：${myEmp.no} ${myEmp.name}` : `账号：${user.email}`}
              </span>
            )}
          </div>
          <div className="text-xs text-slate-500 font-mono">{now.full}</div>
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {isAdmin && (
            <>
              <button onClick={() => setPortal("admin")} className={`px-2.5 py-1.5 rounded ${btnPress} ${portal === "admin" ? "bg-blue-600 text-white" : "bg-slate-100"}`}>{t.admin}</button>
              <button onClick={() => setPortal("emp")} className={`px-2.5 py-1.5 rounded ${btnPress} ${portal === "emp" ? "bg-blue-600 text-white" : "bg-slate-100"}`}>{t.emp}</button>
              <button onClick={() => setPortal("kiosk")} className={`px-2.5 py-1.5 rounded ${btnPress} ${portal === "kiosk" ? "bg-blue-600 text-white" : "bg-slate-100"}`}>{t.kiosk}</button>
              <button onClick={() => setBatchShiftOpen(true)} className={`px-2.5 py-1.5 rounded bg-indigo-600 text-white ${btnPress}`}>{t.batchShiftBtn}</button>
            </>
          )}
          <button onClick={() => setLang(lang === "zh" ? "ja" : "zh")} className={`px-2.5 py-1.5 rounded border ${btnPress}`}>{lang === "zh" ? "日本語" : "中文"}</button>
          <button onClick={() => signOut(authInstance)} className={`px-2.5 py-1.5 rounded border text-rose-600 ${btnPress}`}>退出</button>
        </div>
      </header>

      {banner && (
        <div className="max-w-5xl mx-auto px-4 pt-3">
          <div className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex justify-between items-center shadow-sm border ${
            banner.type === "err"
              ? "bg-rose-600 text-white border-rose-700"
              : "bg-emerald-600 text-white border-emerald-700"
          }`}>
            <span>{banner.text}</span>
            <button type="button" onClick={() => setBanner(null)} className="ml-3 opacity-80 hover:opacity-100">×</button>
          </div>
        </div>
      )}

      {batchShiftOpen && isAdmin && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setBatchShiftOpen(false)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-4 space-y-3 border shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <div className="font-bold text-sm text-slate-900">{t.batchShiftBtn}</div>
              <button type="button" onClick={() => setBatchShiftOpen(false)} className="px-2.5 py-1 bg-slate-100 rounded text-xs">关闭</button>
            </div>
            <div className="text-xs text-slate-500 leading-relaxed">
              每行一条，支持直接从 Excel 复制粘贴（逗号或制表符分隔）：<br />
              <code className="font-mono text-slate-700">工号,YYYY-MM-DD,上班时间,下班时间,休息开始(可选),休息结束(可选)</code><br />
              例：<code className="font-mono text-slate-700">P002,2026-12-01,09:00,16:00,12:00,13:00</code>
            </div>
            <textarea
              rows={8}
              value={batchShiftText}
              onChange={(e) => setBatchShiftText(e.target.value)}
              placeholder={"P002,2026-12-01,09:00,16:00,12:00,13:00\nP003,2026-12-02,10:00,16:00,12:00,13:00"}
              className="w-full border rounded-xl p-2.5 text-xs font-mono"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setBatchShiftOpen(false)} className="px-3 py-1.5 border rounded-lg text-xs">取消</button>
              <button
                type="button"
                disabled={busyKey === "batchImportShifts"}
                onClick={handleBatchImportShifts}
                className={`px-3.5 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold ${btnPress}`}
              >
                {busyKey === "batchImportShifts" ? t.submitting : "确认补录"}
              </button>
            </div>
          </div>
        </div>
      )}

      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" onClick={() => setPreviewDoc(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-4 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <div className="font-bold text-sm truncate">{previewDoc.fileName || "凭证预览"}</div>
              <button onClick={() => setPreviewDoc(null)} className="px-2.5 py-1 bg-slate-100 rounded text-xs">关闭</button>
            </div>
            {(previewDoc.fileType || "").includes("pdf") || (previewDoc.fileUrl || "").startsWith("data:application/pdf") ? (
              <iframe title="pdf-preview" src={previewDoc.fileUrl} className="w-full h-96 border rounded-xl" />
            ) : (
              <img src={previewDoc.fileUrl} alt={previewDoc.fileName || "receipt"} className="w-full max-h-96 object-contain rounded-xl bg-slate-100" />
            )}
          </div>
        </div>
      )}

      {manualAttForm.open && isAdmin && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setManualAttForm((prev) => ({ ...prev, open: false }))}>
          <form onSubmit={saveManualAtt} className="bg-white rounded-2xl max-w-sm w-full p-4 space-y-3 border" onClick={(e) => e.stopPropagation()}>
            <div className="font-bold text-sm">{t.manualAttBtn}</div>
            <select value={manualAttForm.no} onChange={(e) => setManualAttForm((prev) => ({ ...prev, no: e.target.value }))} className="w-full border rounded px-2.5 py-1.5 bg-white">
              {emps.map((e) => <option key={e.no} value={e.no}>{e.no} {e.name}</option>)}
            </select>
            <input type="date" value={manualAttForm.date} onChange={(e) => setManualAttForm((prev) => ({ ...prev, date: e.target.value }))} className="w-full border rounded px-2.5 py-1.5" />
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-0.5">
                <div className="text-[11px] text-slate-500">{t.startTimeLabel}</div>
                <input type="time" value={manualAttForm.inTime || ""} onChange={(e) => setManualAttForm((prev) => ({ ...prev, inTime: e.target.value }))} className="w-full border rounded px-2.5 py-1.5" />
              </div>
              <div className="space-y-0.5">
                <div className="text-[11px] text-slate-500">{t.endTimeLabel}</div>
                <input type="time" value={manualAttForm.outTime || ""} onChange={(e) => setManualAttForm((prev) => ({ ...prev, outTime: e.target.value }))} className="w-full border rounded px-2.5 py-1.5" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-0.5">
                <div className="text-[11px] text-slate-500">{t.breakStartLabel}</div>
                <input type="time" value={manualAttForm.bStart || ""} onChange={(e) => setManualAttForm((prev) => ({ ...prev, bStart: e.target.value }))} className="w-full border rounded px-2.5 py-1.5" />
              </div>
              <div className="space-y-0.5">
                <div className="text-[11px] text-slate-500">{t.breakEndLabel}</div>
                <input type="time" value={manualAttForm.bEnd || ""} onChange={(e) => setManualAttForm((prev) => ({ ...prev, bEnd: e.target.value }))} className="w-full border rounded px-2.5 py-1.5" />
              </div>
            </div>
            <select value={manualAttForm.status} onChange={(e) => setManualAttForm((prev) => ({ ...prev, status: e.target.value }))} className="w-full border rounded px-2.5 py-1.5 bg-white">
              {Object.keys(t.attStatus).map((k) => <option key={k} value={k}>{t.attStatus[k]}</option>)}
            </select>
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setManualAttForm((prev) => ({ ...prev, open: false }))} className="flex-1 py-2 border rounded-lg text-xs">取消</button>
              <button type="submit" disabled={busyKey === "saveManualAtt"} className={`flex-1 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold ${btnPress}`}>保存</button>
            </div>
          </form>
        </div>
      )}

      {editEmpForm && isAdmin && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setEditEmpForm(null)}>
          <form onSubmit={saveEditEmp} className="bg-white rounded-2xl max-w-sm w-full p-4 space-y-3 border" onClick={(e) => e.stopPropagation()}>
            <div className="font-bold text-sm">编辑员工资料（{editEmpForm.no}）</div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-0.5">
                <div className="text-[11px] text-slate-500">姓名</div>
                <input required value={editEmpForm.name} onChange={(e) => setEditEmpForm({ ...editEmpForm, name: e.target.value })} className="w-full border rounded px-2.5 py-1.5" />
              </div>
              <div className="space-y-0.5">
                <div className="text-[11px] text-slate-500">所属店铺</div>
                <select value={editEmpForm.store} onChange={(e) => setEditEmpForm({ ...editEmpForm, store: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white">
                  {STORES.map((st) => <option key={st} value={st}>{t.stores[st]}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-0.5">
              <div className="text-[11px] text-slate-500">员工登录邮箱（绑定后可查看个人端与收通知）</div>
              <input type="email" placeholder="example@company.com" value={editEmpForm.email} onChange={(e) => setEditEmpForm({ ...editEmpForm, email: e.target.value })} className="w-full border rounded px-2.5 py-1.5" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-0.5">
                <div className="text-[11px] text-slate-500">雇佣类型</div>
                <select value={editEmpForm.type} onChange={(e) => setEditEmpForm({ ...editEmpForm, type: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white">
                  <option value="part">パート(时薪)</option>
                  <option value="full">正社員(月薪)</option>
                </select>
              </div>
              <div className="space-y-0.5">
                <div className="text-[11px] text-slate-500">{editEmpForm.type === "full" ? "月薪 (円)" : "时薪 (円)"}</div>
                <input type="number" required value={editEmpForm.rate} onChange={(e) => setEditEmpForm({ ...editEmpForm, rate: e.target.value })} className="w-full border rounded px-2.5 py-1.5" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-0.5">
                <div className="text-[11px] text-slate-500">交通费方式</div>
                <select value={editEmpForm.commType} onChange={(e) => setEditEmpForm({ ...editEmpForm, commType: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white">
                  <option value="daily">按出勤天数</option>
                  <option value="monthly">按月固定</option>
                </select>
              </div>
              <div className="space-y-0.5">
                <div className="text-[11px] text-slate-500">交通费金额 (円)</div>
                <input type="number" required value={editEmpForm.commRate} onChange={(e) => setEditEmpForm({ ...editEmpForm, commRate: e.target.value })} className="w-full border rounded px-2.5 py-1.5" />
              </div>
            </div>

            <div className="space-y-0.5">
              <div className="text-[11px] text-slate-500">打卡 PIN 码（4位数字）</div>
              <input maxLength={4} required value={editEmpForm.pin} onChange={(e) => setEditEmpForm({ ...editEmpForm, pin: e.target.value })} className="w-full border rounded px-2.5 py-1.5 font-mono" />
            </div>

            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setEditEmpForm(null)} className="flex-1 py-2 border rounded-lg text-xs">取消</button>
              <button type="submit" disabled={busyKey === "saveEditEmp"} className={`flex-1 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold ${btnPress}`}>
                {busyKey === "saveEditEmp" ? t.submitting : "保存修改"}
              </button>
            </div>
          </form>
        </div>
      )}

      {editSlipForm && isAdmin && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setEditSlipForm(null)}>
          <form onSubmit={saveEditSlip} className="bg-white rounded-2xl max-w-sm w-full p-4 space-y-3 border" onClick={(e) => e.stopPropagation()}>
            <div className="font-bold text-sm">编辑工资单（{editSlipForm.no} {editSlipForm.name} · {editSlipForm.month}）</div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-0.5">
                <div className="text-[11px] text-slate-500">计薪工时 (h)</div>
                <input type="number" step="0.01" value={editSlipForm.wh} onChange={(e) => setEditSlipForm({ ...editSlipForm, wh: e.target.value })} className="w-full border rounded px-2.5 py-1.5 font-mono" />
              </div>
              <div className="space-y-0.5">
                <div className="text-[11px] text-slate-500">基本工资 (円)</div>
                <input type="number" value={editSlipForm.base} onChange={(e) => {
                  const b = Number(e.target.value || 0);
                  setEditSlipForm((prev) => ({ ...prev, base: e.target.value, total: b + Number(prev.extra || 0) + Number(prev.comm || 0) }));
                }} className="w-full border rounded px-2.5 py-1.5 font-mono" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-0.5">
                <div className="text-[11px] text-slate-500">加班深夜 (円)</div>
                <input type="number" value={editSlipForm.extra} onChange={(e) => {
                  const ex = Number(e.target.value || 0);
                  setEditSlipForm((prev) => ({ ...prev, extra: e.target.value, total: Number(prev.base || 0) + ex + Number(prev.comm || 0) }));
                }} className="w-full border rounded px-2.5 py-1.5 font-mono" />
              </div>
              <div className="space-y-0.5">
                <div className="text-[11px] text-slate-500">交通费 (円)</div>
                <input type="number" value={editSlipForm.comm} onChange={(e) => {
                  const cm = Number(e.target.value || 0);
                  setEditSlipForm((prev) => ({ ...prev, comm: e.target.value, total: Number(prev.base || 0) + Number(prev.extra || 0) + cm }));
                }} className="w-full border rounded px-2.5 py-1.5 font-mono" />
              </div>
            </div>
            <div className="space-y-0.5">
              <div className="text-[11px] text-slate-500">应发总额 (円，可手动微调)</div>
              <input type="number" value={editSlipForm.total} onChange={(e) => setEditSlipForm({ ...editSlipForm, total: e.target.value })} className="w-full border rounded px-2.5 py-1.5 font-mono font-bold" />
            </div>
            <div className="space-y-0.5">
              <div className="text-[11px] text-slate-500">{t.slipNoteLabel}</div>
              <input
                type="text"
                placeholder={t.slipNotePlaceholder}
                value={editSlipForm.note || ""}
                onChange={(e) => setEditSlipForm({ ...editSlipForm, note: e.target.value })}
                className="w-full border rounded px-2.5 py-1.5 text-xs"
              />
            </div>
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setEditSlipForm(null)} className="flex-1 py-2 border rounded-lg text-xs">取消</button>
              <button type="submit" disabled={busyKey === "saveEditSlip"} className={`flex-1 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold ${btnPress}`}>
                {busyKey === "saveEditSlip" ? t.submitting : "保存工资单"}
              </button>
            </div>
          </form>
        </div>
      )}<main className="max-w-5xl mx-auto p-4 space-y-4">
        {portal === "admin" && isAdmin && (
          <>
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div className="flex flex-wrap gap-1.5">
                {["empTab", "shiftTab", "commTab", "attTab", "reqTab", "payTab", "noticeTab", "devTab"].map((k) => {
                  const cnt = pendingCounts[k] || 0;
                  return (
                    <button key={k} onClick={() => setTab(k)} className={`px-3 py-1.5 rounded inline-flex items-center gap-1.5 ${btnPress} ${tab === k ? "bg-slate-900 text-white" : "bg-white border"}`}>
                      <span>{t[k]}</span>
                      {cnt > 0 && (
                        <span className={`text-[11px] px-1.5 py-0.2 rounded-full font-mono ${tab === k ? "bg-amber-400 text-slate-950 font-bold" : "bg-rose-100 text-rose-700 font-semibold"}`}>
                          {cnt}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select value={filterStore} onChange={(e) => setFilterStore(e.target.value)} className="border rounded px-2 py-1 text-xs bg-white">
                  <option value="">{t.allStores}</option>
                  {STORES.map((st) => <option key={st} value={st}>{t.stores[st]}</option>)}
                </select>
                <span className="text-xs text-slate-500">{t.monthFilterLabel}:</span>
                <input type="month" value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} className="border rounded px-2 py-1 text-xs bg-white" />
                {filterMonth && <button type="button" onClick={() => setFilterMonth("")} className="px-2 py-1 border rounded text-xs bg-white">{t.allMonths}</button>}
                <button onClick={exportAttendanceCsv} className={`px-3 py-1.5 rounded bg-indigo-600 text-white text-xs ${btnPress}`}>{t.attCsv}</button>
                <button onClick={exportCsv} className={`px-3 py-1.5 rounded bg-blue-600 text-white text-xs ${btnPress}`}>{t.csv}</button>
              </div>
            </div>

            {tab === "empTab" && (
              <div className="space-y-4">
                <form onSubmit={addEmp} className="bg-white p-3 rounded-xl border grid grid-cols-2 sm:grid-cols-9 gap-2">
                  <input placeholder="员工编号" value={formEmp.no} onChange={(e) => { setNoTouched(true); setFormEmp({ ...formEmp, no: e.target.value.toUpperCase() }); }} className="border rounded px-2 py-1.5 font-mono" />
                  <input placeholder="姓名" value={formEmp.name} onChange={(e) => setFormEmp({ ...formEmp, name: e.target.value })} className="border rounded px-2 py-1.5" />
                  <input type="email" placeholder="员工登录邮箱" value={formEmp.email} onChange={(e) => setFormEmp({ ...formEmp, email: e.target.value })} className="border rounded px-2 py-1.5" />
                  <select value={formEmp.store} onChange={(e) => setFormEmp({ ...formEmp, store: e.target.value })} className="border rounded px-2 py-1.5 bg-white">
                    {STORES.map((st) => <option key={st} value={st}>{t.stores[st]}</option>)}
                  </select>
                  <select value={formEmp.type} onChange={(e) => handleTypeChange(e.target.value)} className="border rounded px-2 py-1.5 bg-white">
                    <option value="part">パート(时薪)</option>
                    <option value="full">正社員(月薪)</option>
                  </select>
                  <input type="number" placeholder="时薪/月薪" value={formEmp.rate} onChange={(e) => setFormEmp({ ...formEmp, rate: e.target.value })} className="border rounded px-2 py-1.5" />
                  <input type="number" placeholder="交通费" value={formEmp.commRate} onChange={(e) => setFormEmp({ ...formEmp, commRate: e.target.value })} className="border rounded px-2 py-1.5" />
                  <input placeholder="PIN" maxLength={4} value={formEmp.pin} onChange={(e) => setFormEmp({ ...formEmp, pin: e.target.value })} className="border rounded px-2 py-1.5" />
                  <button type="submit" disabled={busyKey === "addEmp"} className={`bg-blue-600 text-white rounded px-3 py-1.5 ${btnPress}`}>{busyKey === "addEmp" ? t.submitting : t.addEmp}</button>
                </form>
                <div className="bg-white rounded-xl border divide-y">
                  {filteredEmps.map((e) => {
                    const stKey = e.store || "nishikawaguchi";
                    return (
                      <div key={e.no} className="p-3 flex flex-wrap justify-between items-center gap-2">
                        <span>
                          <span className="text-xs px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold mr-1.5">{t.stores[stKey] || stKey}</span>
                          <strong>{e.no}</strong> {e.name} ({e.type === "full" ? t.fullTime : t.partTime}) · {e.email || t.unboundEmail} · ¥{Number(e.rate || 0).toLocaleString()} · {t.trafficShort}¥{e.commRate} · PIN:{e.pin}
                        </span>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setEditEmpForm({
                                no: e.no,
                                name: e.name || "",
                                email: e.email || "",
                                store: e.store || "nishikawaguchi",
                                type: e.type || "part",
                                rate: e.rate ?? 1300,
                                commType: e.commType || (e.type === "full" ? "monthly" : "daily"),
                                commRate: e.commRate ?? 0,
                                pin: e.pin || "1234",
                              })
                            }
                            className={`text-xs px-2 py-1 border border-blue-200 text-blue-600 rounded ${btnPress}`}
                          >
                            {t.editEmp}
                          </button>
                          <button onClick={() => saveDoc("employees", e.no, { active: !e.active })} className={`text-xs px-2 py-1 border rounded ${btnPress}`}>{e.active ? t.active : t.inactive}</button>
                          <button onClick={() => deleteEmp(e)} className={`text-xs px-2 py-1 border border-rose-200 text-rose-600 rounded ${btnPress}`}>{t.deleteEmp}</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === "shiftTab" && (
              <div className="bg-white rounded-xl border divide-y">
                {shifts.length === 0 ? <div className="p-4 text-xs text-slate-400">{t.noShifts}</div> : shifts.map((sh) => (
                  <div key={sh.id} className="p-3 flex flex-wrap justify-between items-start gap-2">
                    <div className="space-y-1">
                      <div><strong>{sh.no} {sh.name}</strong> · {sh.month}（{sh.items?.length || 0}{t.daysUnit}）</div>
                      <div className="flex flex-wrap gap-1 text-xs font-mono text-slate-700">
                        {(sh.items || []).map((it, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-slate-100 rounded">
                            {it.date.slice(5)} {it.inTime}-{it.outTime}
                            {it.bStart && it.bEnd ? ` (休${it.bStart}-${it.bEnd})` : ""}
                          </span>
                        ))}
                      </div>
                      {sh.note && <div className="text-xs text-slate-500">{t.reasonShort}: {sh.note}</div>}
                    </div>
                    <div className="flex gap-1.5 shrink-0 items-center">
                      {sh.status === "pending" ? (
                        <>
                          <button disabled={busyKey === `revShift_${sh.id}`} onClick={() => reviewShift(sh, true)} className={`px-2.5 py-1 bg-emerald-600 text-white rounded text-xs ${btnPress}`}>{t.shiftConfirm}</button>
                          <button disabled={busyKey === `revShift_${sh.id}`} onClick={() => reviewShift(sh, false)} className={`px-2.5 py-1 bg-rose-600 text-white rounded text-xs ${btnPress}`}>{t.shiftReturn}</button>
                        </>
                      ) : <span className="text-xs text-slate-500">{t.shiftStatuses[sh.status] || sh.status}</span>}
                      <button type="button" disabled={busyKey === `delShift_${sh.id}`} onClick={() => deleteShiftRecord(sh)} className={`text-xs px-2 py-1 border border-rose-200 text-rose-600 rounded ${btnPress}`}>
                        {t.deleteBtn}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "commTab" && (
              <div className="bg-white rounded-xl border divide-y">
                {commClaims.length === 0 ? <div className="p-4 text-xs text-slate-400">{t.noCommList}</div> : commClaims.map((c) => {
                  const files = getClaimAttachments(c);
                  return (
                    <div key={c.id} className="p-3 flex flex-wrap justify-between items-center gap-2">
                      <div className="space-y-1">
                        <div><strong>{c.no} {c.name}</strong> · {c.month} · <strong className="text-blue-700">¥{Number(c.amount || 0).toLocaleString()}</strong>{c.route ? ` · ${c.route}` : ""}</div>
                        {files.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {files.map((f, idx) => (
                              <button key={idx} type="button" onClick={() => setPreviewDoc(f)} className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 underline font-medium">
                                {t.viewReceipt} {idx + 1} ({f.fileName || "file"})
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-1.5 shrink-0 items-center">
                        {c.status === "pending" ? (
                          <>
                            <button onClick={() => { saveDoc("commute_claims", c.id, { status: "approved" }); notify("✓ 已批准交通费凭证"); }} className={`px-2.5 py-1 bg-emerald-600 text-white rounded text-xs ${btnPress}`}>{t.approve}</button>
                            <button onClick={() => { saveDoc("commute_claims", c.id, { status: "rejected" }); notify("✓ 已驳回交通费凭证"); }} className={`px-2.5 py-1 bg-rose-600 text-white rounded text-xs ${btnPress}`}>{t.reject}</button>
                          </>
                        ) : <span className="text-xs text-slate-500">{t.statuses[c.status] || c.status}</span>}
                        <button type="button" disabled={busyKey === `delComm_${c.id}`} onClick={() => deleteCommRecord(c)} className={`text-xs px-2 py-1 border border-rose-200 text-rose-600 rounded ${btnPress}`}>
                          {t.deleteBtn}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === "attTab" && (
              <div className="space-y-3">
                <div className="bg-white p-3 rounded-xl border space-y-2.5">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setManualAttForm((prev) => ({ ...prev, open: true, date: filterMonth ? `${filterMonth}-01` : now.date }))}
                        className={`px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium ${btnPress}`}
                      >
                        {t.manualAttBtn}
                      </button>
                      <div className="inline-flex rounded-lg border bg-slate-50 p-0.5 text-xs">
                        <button
                          type="button"
                          onClick={() => setAttViewMode("grouped")}
                          className={`px-2.5 py-1 rounded-md font-medium ${attViewMode === "grouped" ? "bg-slate-900 text-white" : "text-slate-600"}`}
                        >
                          {t.attGroupView}
                        </button>
                        <button
                          type="button"
                          onClick={() => setAttViewMode("flat")}
                          className={`px-2.5 py-1 rounded-md font-medium ${attViewMode === "flat" ? "bg-slate-900 text-white" : "text-slate-600"}`}
                        >
                          {t.attFlatView}
                        </button>
                      </div>
                      {attViewMode === "grouped" && groupedAttList.length > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() => setExpandedAttNos(Object.fromEntries(groupedAttList.map((g) => [g.no, true])))}
                            className="px-2 py-1 border rounded text-xs text-slate-600 hover:bg-slate-50"
                          >
                            {t.expandAllBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => setExpandedAttNos({})}
                            className="px-2 py-1 border rounded text-xs text-slate-600 hover:bg-slate-50"
                          >
                            {t.collapseAllBtn}
                          </button>
                        </>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 font-mono">
                      共 {groupedAttList.length} 人 / {filteredAtts.length} 条
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <select
                      value={attEmpFilter}
                      onChange={(e) => setAttEmpFilter(e.target.value)}
                      className="border rounded-lg px-2.5 py-1.5 text-xs bg-white"
                    >
                      <option value="">{t.allEmpsOption}</option>
                      {filteredEmps.map((e) => (
                        <option key={e.no} value={e.no}>
                          {e.no} {e.name}
                        </option>
                      ))}
                    </select>

                    <select
                      value={attStatusFilter}
                      onChange={(e) => setAttStatusFilter(e.target.value)}
                      className="border rounded-lg px-2.5 py-1.5 text-xs bg-white"
                    >
                      <option value="">{t.allStatusOption}</option>
                      <option value="__special__">{t.specialStatusOption}</option>
                      <option value="__missing_out__">{t.missingOutOption}</option>
                      {Object.keys(t.attStatus).map((k) => (
                        <option key={k} value={k}>
                          {t.attStatus[k]}
                        </option>
                      ))}
                    </select>

                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder={t.searchEmpPlaceholder}
                        value={attSearch}
                        onChange={(e) => setAttSearch(e.target.value)}
                        className="flex-1 border rounded-lg px-2.5 py-1.5 text-xs"
                      />
                      {(attEmpFilter || attStatusFilter || attSearch) && (
                        <button
                          type="button"
                          onClick={() => { setAttEmpFilter(""); setAttStatusFilter(""); setAttSearch(""); }}
                          className="px-2.5 py-1.5 border rounded-lg text-xs text-slate-600 bg-slate-50 shrink-0"
                        >
                          重置
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {filteredAtts.length === 0 ? (
                  <div className="bg-white rounded-xl border p-6 text-center text-xs text-slate-400">
                    当前筛选条件下暂无考勤记录
                  </div>
                ) : attViewMode === "grouped" ? (
                  <div className="space-y-2.5">
                    {groupedAttList.map((grp) => {
                      const isOpen = Boolean(expandedAttNos[grp.no] || attEmpFilter === grp.no || groupedAttList.length === 1);
                      return (
                        <div key={grp.no} className="bg-white rounded-xl border overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setExpandedAttNos((prev) => ({ ...prev, [grp.no]: !isOpen }))}
                            className="w-full p-3 flex flex-wrap justify-between items-center gap-2 text-left hover:bg-slate-50/80 transition"
                          >
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-mono text-slate-400">{isOpen ? "▼" : "▶"}</span>
                              <span className="text-xs px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                                {t.stores[grp.store] || grp.store}
                              </span>
                              <strong className="text-sm text-slate-900">{grp.no} {grp.name}</strong>
                              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold">
                                出勤 {grp.records.length}{t.daysUnit}
                              </span>
                              {grp.specialCount > 0 && (
                                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                                  特殊/待核 {grp.specialCount}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2 text-xs font-mono">
                              <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-semibold">
                                {t.actualWork}:{grp.totalWork}h
                              </span>
                              {grp.totalOt > 0 && (
                                <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                                  {t.overtime}:{grp.totalOt}h
                                </span>
                              )}
                              {grp.totalNight > 0 && (
                                <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                                  {t.nightWork}:{grp.totalNight}h
                                </span>
                              )}
                            </div>
                          </button>

                          {isOpen && (
                            <div className="border-t divide-y bg-slate-50/40">
                              {grp.records.map((a) => {
                                const emp = emps.find((x) => x.no === a.no);
                                const homeStore = emp?.store || "nishikawaguchi";
                                const clockStore = a.store || homeStore;
                                const c = calcHours(a, emp?.type);
                                const isMissingOut = Boolean(a.inTime && !a.outTime);
                                const isSpecialStatus = a.status && a.status !== "正常";
                                return (
                                  <div key={a.id} className="px-3 py-2.5 flex flex-wrap justify-between items-center gap-2 text-xs">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="font-mono font-bold text-slate-800">{a.date}</span>
                                      <span className={`px-1.5 py-0.5 rounded font-medium ${
                                        isSpecialStatus ? "bg-amber-100 text-amber-800" : "bg-slate-200/70 text-slate-700"
                                      }`}>
                                        {t.attStatus[a.status] || a.status}
                                      </span>
                                      {isMissingOut && (
                                        <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-semibold">
                                          {t.missingOutBadge}
                                        </span>
                                      )}
                                      {clockStore !== homeStore && (
                                        <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                                          {t.kioskStoreShort}:{t.stores[clockStore] || clockStore}
                                        </span>
                                      )}
                                      <span className="font-mono text-slate-600">
                                        {t.workShort}:{a.inTime || "-"} ~ {t.offShort}:{a.outTime || "-"}
                                        {a.bStart && a.bEnd ? ` (休 ${a.bStart}~${a.bEnd})` : ""}
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                      <span className="font-mono font-semibold text-slate-800">
                                        {t.actualWork}:{c.work}h
                                        {c.ot > 0 ? ` · ${t.overtime}:${c.ot}h` : ""}
                                        {c.night > 0 ? ` · ${t.nightWork}:${c.night}h` : ""}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setManualAttForm({
                                            open: true,
                                            no: a.no,
                                            date: a.date,
                                            inTime: a.inTime || "09:00",
                                            bStart: a.bStart || "",
                                            bEnd: a.bEnd || "",
                                            outTime: a.outTime || "18:00",
                                            status: a.status || "正常",
                                          })
                                        }
                                        className="px-2 py-0.5 border bg-white rounded hover:bg-slate-50"
                                      >
                                        修改
                                      </button>
                                      <button
                                        type="button"
                                        disabled={busyKey === `delAtt_${a.id}`}
                                        onClick={() => deleteAttRecord(a)}
                                        className={`px-2 py-0.5 border border-rose-200 bg-white text-rose-600 rounded ${btnPress}`}
                                      >
                                        {t.deleteBtn}
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-white rounded-xl border divide-y">
                    {filteredAtts.map((a) => {
                      const emp = emps.find((x) => x.no === a.no);
                      const homeStore = emp?.store || "nishikawaguchi";
                      const clockStore = a.store || homeStore;
                      const c = calcHours(a, emp?.type);
                      const isMissingOut = Boolean(a.inTime && !a.outTime);
                      const isSpecialStatus = a.status && a.status !== "正常";
                      return (
                        <div key={a.id} className="p-3 flex flex-wrap justify-between items-center gap-2 text-xs">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono font-bold text-slate-800">{a.date}</span>
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">{t.stores[homeStore] || homeStore}</span>
                            {clockStore !== homeStore && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">{t.kioskStoreShort}:{t.stores[clockStore] || clockStore}</span>
                            )}
                            <strong className="text-sm text-slate-900">{a.no} {a.name}</strong>
                            <span className={`px-1.5 py-0.5 rounded ${isSpecialStatus ? "bg-amber-100 text-amber-800 font-medium" : "bg-slate-100 text-slate-600"}`}>
                              {t.attStatus[a.status] || a.status}
                            </span>
                            {isMissingOut && (
                              <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-semibold">{t.missingOutBadge}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-slate-600">
                              {t.workShort}:{a.inTime || "-"} ~ {t.offShort}:{a.outTime || "-"}
                              {a.bStart && a.bEnd ? ` 休:${a.bStart}~${a.bEnd}` : ""}
                              {" | "}
                              <strong className="text-slate-900">{t.actualWork}:{c.work}h</strong>
                              {c.ot > 0 ? ` ${t.overtime}:${c.ot}h` : ""}
                              {c.night > 0 ? ` ${t.nightWork}:${c.night}h` : ""}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setManualAttForm({
                                  open: true,
                                  no: a.no,
                                  date: a.date,
                                  inTime: a.inTime || "09:00",
                                  bStart: a.bStart || "",
                                  bEnd: a.bEnd || "",
                                  outTime: a.outTime || "18:00",
                                  status: a.status || "正常",
                                })
                              }
                              className="px-2 py-0.5 border rounded"
                            >
                              修改
                            </button>
                            <button
                              type="button"
                              disabled={busyKey === `delAtt_${a.id}`}
                              onClick={() => deleteAttRecord(a)}
                              className={`px-2 py-0.5 border border-rose-200 text-rose-600 rounded ${btnPress}`}
                            >
                              {t.deleteBtn}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {tab === "reqTab" && (
              <div className="bg-white rounded-xl border divide-y">
                {filteredReqs.length === 0 ? <div className="p-4 text-xs text-slate-400">当前筛选条件下暂无申请记录</div> : filteredReqs.map((r) => {
                  const detail = formatReqDetail(r, t);
                  return (
                    <div key={r.id} className="p-3 flex justify-between items-center gap-2">
                      <div className="space-y-0.5">
                        <div><strong>{r.no} {r.name}</strong> · [{t.cats[r.cat] || r.cat}] {formatReqSummaryDate(r, t)}</div>
                        {detail && <div className="text-xs text-slate-600 font-mono">{detail}</div>}
                      </div>
                      <div className="flex gap-1.5 shrink-0 items-center">
                        {r.status === "pending" ? (
                          <>
                            <button disabled={busyKey === `revReq_${r.id}`} onClick={() => reviewReq(r, true)} className={`px-2.5 py-1 bg-emerald-600 text-white rounded text-xs ${btnPress}`}>{t.approve}</button>
                            <button disabled={busyKey === `revReq_${r.id}`} onClick={() => reviewReq(r, false)} className={`px-2.5 py-1 bg-rose-600 text-white rounded text-xs ${btnPress}`}>{t.reject}</button>
                          </>
                        ) : <span className="text-xs text-slate-500">{t.statuses[r.status] || r.status}</span>}
                        <button type="button" disabled={busyKey === `delReq_${r.id}`} onClick={() => deleteReqRecord(r)} className={`text-xs px-2 py-1 border border-rose-200 text-rose-600 rounded ${btnPress}`}>
                          {t.deleteBtn}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === "payTab" && (
              <div className="space-y-3">
                <button disabled={busyKey === "calcPayroll"} onClick={calcPayroll} className={`px-4 py-2 bg-blue-600 text-white rounded-lg ${btnPress}`}>
                  {busyKey === "calcPayroll" ? t.submitting : `生成/刷新 ${filterMonth || now.month} 工资单${filterStore ? `（${t.stores[filterStore]}）` : ""}`}
                </button>
                <div className="bg-white rounded-xl border divide-y">
                  {filteredSlips.length === 0 ? <div className="p-4 text-xs text-slate-400">当前筛选条件下暂无工资单</div> : filteredSlips.map((s) => (
                    <div key={s.id} className="p-3 flex flex-wrap justify-between items-center gap-2">
                      <div className="space-y-0.5">
                        <div><strong>{s.no} {s.name}</strong> ({s.month} · v{s.ver}) · 工时:{s.wh}h · 基本¥{Number(s.base || 0).toLocaleString()} + 加班深夜¥{s.extra} + 交通¥{s.comm} = <strong className="text-blue-700">¥{Number(s.total || 0).toLocaleString()}</strong></div>
                        {s.note && <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-0.5 inline-block">{t.slipNoteLabel}: {s.note}</div>}
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span>{s.conf ? `${t.confirmed}(${s.confAt})` : s.pub ? "已发布/待确认" : "未发布"}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setEditSlipForm({
                              ...s,
                              note: s.note || "",
                              origTotal: Number(s.total || 0),
                            })
                          }
                          className={`px-2.5 py-1 border border-blue-200 text-blue-600 rounded ${btnPress}`}
                        >
                          编辑
                        </button>
                        <button onClick={() => { saveDoc("payslips", s.id, { pub: true, conf: false }); notify(`✓ 已发布 ${s.no} ${s.name} 工资单`); }} className={`px-2.5 py-1 bg-emerald-600 text-white rounded ${btnPress}`}>发布</button>
                        <button type="button" disabled={busyKey === `delSlip_${s.id}`} onClick={() => deleteSlipRecord(s)} className={`px-2 py-1 border border-rose-200 text-rose-600 rounded ${btnPress}`}>{t.deleteBtn}</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "noticeTab" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <form onSubmit={saveDeadlines} className="bg-white p-4 rounded-xl border space-y-3">
                    <div className="font-bold">{t.deadlineTitle} & 邮件提醒配置</div>
                    <div className="space-y-1">
                      <div className="text-xs text-slate-500">{t.payDeadlineDay}</div>
                      <input type="number" min={1} max={31} value={payDeadlineDay} onChange={(e) => setPayDeadlineDay(e.target.value)} className="w-full border rounded px-3 py-1.5" />
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs text-slate-500">{t.shiftDeadlineDay}</div>
                      <input type="number" min={1} max={31} value={shiftDeadlineDay} onChange={(e) => setShiftDeadlineDay(e.target.value)} className="w-full border rounded px-3 py-1.5" />
                    </div>
                    <div className="pt-2 border-t space-y-2">
                      <div className="text-xs font-semibold text-slate-700">EmailJS 自动发信参数（可选，填写后自动发邮件）</div>
                      <input placeholder="Service ID (如 service_xxxx)" value={emailCfg.serviceId} onChange={(e) => setEmailCfg({ ...emailCfg, serviceId: e.target.value })} className="w-full border rounded px-2.5 py-1.5 text-xs font-mono" />
                      <input placeholder="Template ID (如 template_xxxx)" value={emailCfg.templateId} onChange={(e) => setEmailCfg({ ...emailCfg, templateId: e.target.value })} className="w-full border rounded px-2.5 py-1.5 text-xs font-mono" />
                      <input placeholder="Public Key (如 user_xxxx)" value={emailCfg.publicKey} onChange={(e) => setEmailCfg({ ...emailCfg, publicKey: e.target.value })} className="w-full border rounded px-2.5 py-1.5 text-xs font-mono" />
                    </div>
                    <button type="submit" disabled={busyKey === "saveDeadlines"} className={`w-full py-2 bg-blue-600 text-white rounded-lg ${btnPress}`}>{busyKey === "saveDeadlines" ? t.submitting : t.saveDeadlines}</button>
                  </form>

                  <form onSubmit={sendNotice} className="bg-white p-4 rounded-xl border space-y-3">
                    <div className="font-bold">{t.noticeTitle}</div>
                    <div className="space-y-1">
                      <div className="text-xs text-slate-500">{t.targetGroupLabel}</div>
                      <select value={noticeGroup} onChange={(e) => setNoticeGroup(e.target.value)} className="w-full border rounded px-3 py-1.5 bg-white">
                        <option value="all">{t.groups.all}</option>
                        <option value="full">{t.groups.full}</option>
                        <option value="part">{t.groups.part}</option>
                        <option value="custom">{t.groups.custom}</option>
                      </select>
                    </div>
                    {noticeGroup === "custom" && (
                      <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 rounded-lg border">
                        {emps.map((emp) => {
                          const checked = selectedNos.includes(emp.no);
                          return (
                            <button key={emp.no} type="button" onClick={() => setSelectedNos((prev) => prev.includes(emp.no) ? prev.filter((x) => x !== emp.no) : [...prev, emp.no])} className={`px-2 py-1 rounded text-xs border ${checked ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-700"}`}>
                              {emp.no} {emp.name}
                            </button>
                          );
                        })}
                      </div>
                    )}
                    <textarea rows={3} placeholder={t.noticeMsgPlaceholder} value={noticeText} onChange={(e) => setNoticeText(e.target.value)} className="w-full border rounded px-3 py-1.5" />
                    <button type="submit" disabled={busyKey === "sendNotice"} className={`w-full py-2 bg-emerald-600 text-white rounded-lg ${btnPress}`}>{busyKey === "sendNotice" ? t.submitting : t.sendNoticeBtn}</button>
                  </form>
                </div>
              </div>
            )}

            {tab === "devTab" && (
              <div className="bg-white p-4 rounded-xl border space-y-2.5">
                <div>当前终端授权码： <strong className="text-lg font-mono text-blue-600">{devCode}</strong></div>
                <div className="text-xs text-slate-500">
                  独立打卡终端专用网址（任意设备收藏此链接即可，完全屏蔽管理员和员工后台）：
                  <div className="mt-1 p-2 bg-slate-50 border rounded font-mono text-slate-800 break-all">
                    {typeof window !== "undefined" ? `${window.location.origin}/?mode=kiosk` : "/?mode=kiosk"}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={async () => { const code = String(Math.floor(100000 + Math.random() * 900000)); setDevCode(code); await saveDoc("config", "device", { code }); notify(`✓ 已刷新授权码：${code}`); }} className={`px-3 py-1.5 bg-blue-600 text-white rounded text-xs ${btnPress}`}>刷新授权码</button>
                  <button onClick={() => { setBound(false); try { window.localStorage.removeItem(KIOSK_STORAGE_KEY); } catch {} notify("✓ 已撤销当前设备授权"); }} className={`px-3 py-1.5 border rounded text-xs ${btnPress}`}>撤销当前设备授权</button>
                </div>
              </div>
            )}
          </>
        )}{!isKioskLockedMode && portal === "emp" && (
          <div className="max-w-md mx-auto space-y-4">
            {!myEmp ? (
              <form onSubmit={handleBindSelf} className="bg-white p-4 rounded-xl border space-y-2.5 text-xs">
                <div className="font-bold text-amber-900">绑定我的员工档案（{user.email}）</div>
                <div className="text-slate-600">输入管理员分配的工号与 PIN 码即可提交绑定：</div>
                <div className="grid grid-cols-2 gap-2">
                  <input placeholder="工号 (如 P001)" value={bindNo} onChange={(e) => setBindNo(e.target.value)} className="border rounded px-2.5 py-1.5 font-mono" />
                  <input type="password" placeholder="PIN (如 2222)" value={bindPin} onChange={(e) => setBindPin(e.target.value)} className="border rounded px-2.5 py-1.5 font-mono" />
                </div>
                <button type="submit" disabled={busyKey === "bindSelf"} className={`w-full py-2 bg-blue-600 text-white rounded-lg font-semibold ${btnPress}`}>{busyKey === "bindSelf" ? t.submitting : "绑定员工档案"}</button>
              </form>
            ) : (
              <>
                <div className="bg-white p-4 rounded-xl border space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-bold text-base">{myEmp.no} {myEmp.name}</div>
                      <div className="text-xs text-slate-500">
                        {t.stores[myEmp.store || "nishikawaguchi"] || (myEmp.store || "nishikawaguchi")} · {myEmp.type === "full" ? t.fullTime : t.partTime} · {now.month}
                      </div>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">¥{Number(myEmp.rate || 0).toLocaleString()}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="p-3 rounded-xl bg-slate-900 text-white">
                      <div className="text-[11px] text-slate-300">{t.summaryHours}</div>
                      <div className="text-lg font-bold font-mono">{myMonthHours}h</div>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-950 text-emerald-300">
                      <div className="text-[11px] text-emerald-200/80">{t.summaryPay}</div>
                      <div className="text-lg font-bold font-mono">¥{Number(myMonthPay || 0).toLocaleString()}</div>
                    </div>
                  </div>
                </div>

                {myNotices.length > 0 && (
                  <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl space-y-2">
                    <div className="font-bold text-amber-900 text-xs">{t.myNoticesTitle}</div>
                    {myNotices.map((n) => (
                      <div key={n.id} className="bg-white p-2.5 rounded-lg border border-amber-100 flex justify-between items-start gap-2">
                        <div className="text-xs space-y-0.5">
                          <div className="text-slate-800 font-medium">{n.message}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{n.createdAt}</div>
                        </div>
                        <button onClick={() => { saveDoc("notices", n.id, { readBy: [...(n.readBy || []), myEmp.no] }); notify("✓ 已确认通知"); }} className={`text-xs px-2 py-1 bg-amber-600 text-white rounded shrink-0 ${btnPress}`}>{t.markReadBtn}</button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-4 gap-1.5 bg-white p-1.5 rounded-xl border">
                  {[
                    { key: "att", label: t.empSubAtt },
                    { key: "shift", label: t.empSubShift },
                    { key: "comm", label: t.empSubComm },
                    { key: "req", label: t.empSubReq },
                  ].map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setEmpSubTab(item.key)}
                      className={`py-2 px-1 rounded-lg text-xs font-semibold text-center ${btnPress} ${
                        empSubTab === item.key ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {empSubTab === "att" && (
                  <div className="bg-white p-4 rounded-xl border space-y-3">
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-bold">{t.myRecords}</span>
                      <div className="flex gap-1 text-xs">
                        <button type="button" onClick={() => setEmpAttView("list")} className={`px-2 py-1 rounded border ${empAttView === "list" ? "bg-slate-900 text-white border-slate-900" : "bg-white"}`}>{t.listView}</button>
                        <button type="button" onClick={() => setEmpAttView("cal")} className={`px-2 py-1 rounded border ${empAttView === "cal" ? "bg-slate-900 text-white border-slate-900" : "bg-white"}`}>{t.calView}</button>
                      </div>
                    </div>

                    {empAttView === "cal" ? (
                      <div className="space-y-1.5">
                        <div className="text-xs text-slate-500 font-mono">{now.month}</div>
                        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-500">
                          {t.weekdays.map((w, idx) => <div key={idx} className={idx === 0 ? "text-rose-500" : idx === 6 ? "text-blue-500" : ""}>{w}</div>)}
                        </div>
                        <div className="grid grid-cols-7 gap-1">
                          {currentAttGrid.map((cell, idx) => {
                            if (!cell) return <div key={idx} className="h-12" />;
                            const rec = myAttByDate[cell.date];
                            const hrs = rec ? calcHours(rec, myEmp.type).work : 0;
                            return (
                              <div key={cell.date} className={`h-12 rounded-lg border p-1 flex flex-col items-center justify-center text-center ${rec ? "bg-emerald-50 border-emerald-300 text-emerald-950" : "bg-white border-slate-200 text-slate-500"}`}>
                                <span className="text-xs font-bold leading-none">{cell.day}</span>
                                <span className="text-[10px] font-mono leading-tight mt-0.5">{rec ? `${hrs}h` : "-"}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : myAtts.length === 0 ? (
                      <div className="text-xs text-slate-400">暂无考勤记录</div>
                    ) : (
                      myAtts.map((a) => {
                        const c = calcHours(a, myEmp.type);
                        const dayPay = calcDayPay(a, myEmp);
                        return (
                          <div key={a.id} className="p-2.5 rounded-lg bg-slate-50 border flex justify-between items-center gap-2">
                            <div className="space-y-0.5">
                              <div className="font-semibold text-xs">{a.date} · <span className="text-slate-500">{t.attStatus[a.status] || a.status}</span></div>
                              <div className="text-[11px] font-mono text-slate-500">
                                {t.workShort}:{a.inTime || "-"} ~ {t.offShort}:{a.outTime || "-"}
                                {a.bStart && a.bEnd ? ` (${t.breakStartLabel} ${a.bStart}~${a.bEnd})` : ""}
                              </div>
                            </div>
                            <div className="text-right font-mono">
                              <div className="text-xs font-bold text-slate-800">{c.work}h</div>
                              {myEmp.type !== "full" && <div className="text-xs font-bold text-emerald-700">¥{dayPay.toLocaleString()}</div>}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {empSubTab === "shift" && (
                  <div className="space-y-4">
                    <form onSubmit={submitShiftPlan} className="bg-white p-4 rounded-xl border space-y-3">
                      <div className="flex justify-between items-center gap-2 flex-wrap">
                        <span className="font-bold">{t.shiftFormTitle}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-mono ${isShiftOverdue ? "bg-rose-100 text-rose-700" : "bg-blue-50 text-blue-700"}`}>
                          {t.shiftDeadlineHint}: {shiftDeadlineDay}日 {isShiftOverdue ? `(${t.overdueBadge})` : ""}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs text-slate-500">{t.targetMonth}</div>
                        <input type="month" value={shiftMonth} onChange={(e) => { setShiftMonth(e.target.value); setShiftMap({}); setSelectedCalDate(""); }} className="w-full border rounded px-2.5 py-1.5" />
                      </div>
                      <div className="p-2.5 bg-slate-50 rounded-xl border space-y-2">
                        <div className="text-xs font-semibold text-slate-700">{t.quickPresetTitle}</div>
                        <div className="flex gap-1 justify-between">
                          {t.weekdays.map((wLabel, dow) => {
                            const checked = presetDays.includes(dow);
                            return <button key={dow} type="button" onClick={() => setPresetDays((prev) => prev.includes(dow) ? prev.filter((x) => x !== dow) : [...prev, dow])} className={`w-8 h-8 rounded-lg text-xs font-semibold border ${btnPress} ${checked ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-600"}`}>{wLabel}</button>;
                          })}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-0.5">
                            <div className="text-[11px] text-slate-500">{t.startTimeLabel}</div>
                            <input type="time" value={presetIn} onChange={(e) => setPresetIn(e.target.value)} className="w-full border rounded px-2 py-1 text-xs bg-white" />
                          </div>
                          <div className="space-y-0.5">
                            <div className="text-[11px] text-slate-500">{t.endTimeLabel}</div>
                            <input type="time" value={presetOut} onChange={(e) => setPresetOut(e.target.value)} className="w-full border rounded px-2 py-1 text-xs bg-white" />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-0.5">
                            <div className="text-[11px] text-slate-500">{t.breakStartLabel}</div>
                            <input type="time" value={presetBStart} onChange={(e) => setPresetBStart(e.target.value)} className="w-full border rounded px-2 py-1 text-xs bg-white" />
                          </div>
                          <div className="space-y-0.5">
                            <div className="text-[11px] text-slate-500">{t.breakEndLabel}</div>
                            <input type="time" value={presetBEnd} onChange={(e) => setPresetBEnd(e.target.value)} className="w-full border rounded px-2 py-1 text-xs bg-white" />
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <button type="button" onClick={applyPresetToMonth} className={`flex-1 py-1.5 bg-blue-600 text-white rounded text-xs font-medium ${btnPress}`}>{t.applyPresetBtn}</button>
                          <button type="button" onClick={loadSavedShiftTemplate} className={`px-2.5 py-1.5 border bg-white rounded text-xs text-slate-700 ${btnPress}`}>{t.loadTemplateBtn}</button>
                          <button type="button" onClick={copyPrevMonthShifts} className={`px-2.5 py-1.5 border bg-white rounded text-xs text-slate-700 ${btnPress}`}>{t.copyPrevMonthBtn}</button>
                          <button type="button" onClick={() => { setShiftMap({}); setSelectedCalDate(""); }} className={`px-2.5 py-1.5 border bg-white rounded text-xs text-slate-600 ${btnPress}`}>{t.clearCalBtn}</button>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="text-xs text-slate-500">{t.calTip}</div>
                        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-500">
                          {t.weekdays.map((w, idx) => <div key={idx} className={idx === 0 ? "text-rose-500" : idx === 6 ? "text-blue-500" : ""}>{w}</div>)}
                        </div>
                        <div className="grid grid-cols-7 gap-1">
                          {monthGrid.map((cell, idx) => {
                            if (!cell) return <div key={idx} className="h-12" />;
                            const item = shiftMap[cell.date];
                            const isSelected = selectedCalDate === cell.date;
                            return (
                              <button key={cell.date} type="button" onClick={() => toggleCalendarDay(cell.date)} className={`h-12 rounded-lg border p-1 flex flex-col items-center justify-center text-center ${btnPress} ${item ? "bg-emerald-50 border-emerald-400 text-emerald-900" : "bg-white border-slate-200 text-slate-600"} ${isSelected ? "ring-2 ring-blue-500" : ""}`}>
                                <span className="text-xs font-bold leading-none">{cell.day}</span>
                                {item ? <span className="text-[10px] font-mono leading-tight mt-0.5">{item.inTime}</span> : <span className="text-[10px] text-slate-300 mt-0.5">-</span>}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      {selectedCalDate && shiftMap[selectedCalDate] && (
                        <div className="p-2.5 bg-blue-50/70 border border-blue-200 rounded-xl space-y-2">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-semibold text-blue-900">{t.selectedDayEdit}：{selectedCalDate}</span>
                            <button type="button" onClick={() => removeCalendarDay(selectedCalDate)} className="text-rose-600 underline">{t.removeDayBtn}</button>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-0.5">
                              <div className="text-[11px] text-slate-500">{t.startTimeLabel}</div>
                              <input type="time" value={shiftMap[selectedCalDate].inTime} onChange={(e) => setShiftMap((prev) => ({ ...prev, [selectedCalDate]: { ...prev[selectedCalDate], inTime: e.target.value } }))} className="border rounded px-2 py-1 text-xs bg-white w-full" />
                            </div>
                            <div className="space-y-0.5">
                              <div className="text-[11px] text-slate-500">{t.endTimeLabel}</div>
                              <input type="time" value={shiftMap[selectedCalDate].outTime} onChange={(e) => setShiftMap((prev) => ({ ...prev, [selectedCalDate]: { ...prev[selectedCalDate], outTime: e.target.value } }))} className="border rounded px-2 py-1 text-xs bg-white w-full" />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-0.5">
                              <div className="text-[11px] text-slate-500">{t.breakStartLabel}</div>
                              <input type="time" value={shiftMap[selectedCalDate].bStart || ""} onChange={(e) => setShiftMap((prev) => ({ ...prev, [selectedCalDate]: { ...prev[selectedCalDate], bStart: e.target.value } }))} className="border rounded px-2 py-1 text-xs bg-white w-full" />
                            </div>
                            <div className="space-y-0.5">
                              <div className="text-[11px] text-slate-500">{t.breakEndLabel}</div>
                              <input type="time" value={shiftMap[selectedCalDate].bEnd || ""} onChange={(e) => setShiftMap((prev) => ({ ...prev, [selectedCalDate]: { ...prev[selectedCalDate], bEnd: e.target.value } }))} className="border rounded px-2 py-1 text-xs bg-white w-full" />
                            </div>
                          </div>
                        </div>
                      )}
                      <input placeholder={t.shiftNotePlaceholder} value={shiftNote} onChange={(e) => setShiftNote(e.target.value)} className="w-full border rounded px-2.5 py-1.5" />
                      <button type="submit" disabled={busyKey === "submitShift" || Object.keys(shiftMap).length === 0} className={`w-full py-2 bg-emerald-600 disabled:bg-slate-300 text-white rounded-lg font-medium ${btnPress}`}>
                        {busyKey === "submitShift" ? t.submitting : `${t.submitShift}（${Object.keys(shiftMap).length}${t.daysUnit}）`}
                      </button>
                    </form>

                    <div className="bg-white p-4 rounded-xl border space-y-2">
                      <div className="font-bold">{t.myShiftsTitle}</div>
                      {myShifts.length === 0 ? <div className="text-xs text-slate-400">{t.noShifts}</div> : myShifts.map((sh) => (
                        <div key={sh.id} className="text-xs border-b pb-1.5 flex justify-between items-start gap-2">
                          <div className="space-y-0.5">
                            <div className="font-semibold">{sh.month}（{sh.items?.length || 0}{t.daysUnit}） · {t.statusLabel}：{t.shiftStatuses[sh.status] || sh.status}</div>
                            <div className="font-mono text-slate-500">
                              {(sh.items || []).map((it) => `${it.date.slice(5)} ${it.inTime}-${it.outTime}${it.bStart && it.bEnd ? `(休${it.bStart}-${it.bEnd})` : ""}`).join(" / ")}
                            </div>
                          </div>
                          <button type="button" disabled={busyKey === `delShift_${sh.id}`} onClick={() => deleteShiftRecord(sh)} className={`px-2 py-0.5 border border-rose-200 text-rose-600 rounded shrink-0 ${btnPress}`}>
                            {t.deleteBtn}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {empSubTab === "comm" && (
                  <form onSubmit={submitCommClaim} className="bg-white p-4 rounded-xl border space-y-2.5">
                    <div className="font-bold">{t.commFormTitle}</div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <div className="text-xs text-slate-500">{t.commMonthLabel}</div>
                        <input type="month" value={commForm.month} onChange={(e) => setCommForm({ ...commForm, month: e.target.value })} className="w-full border rounded px-2.5 py-1.5" />
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs text-slate-500">{t.commAmountLabel}</div>
                        <input type="number" required value={commForm.amount} onChange={(e) => setCommForm({ ...commForm, amount: e.target.value })} className="w-full border rounded px-2.5 py-1.5" />
                      </div>
                    </div>
                    <input placeholder={t.commRoutePlaceholder} value={commForm.route} onChange={(e) => setCommForm({ ...commForm, route: e.target.value })} className="w-full border rounded px-2.5 py-1.5" />
                    <div className="space-y-1">
                      <div className="text-xs text-slate-500">{t.commFileLabel}（已选 {commFiles.length}/6）</div>
                      {commFiles.length < 6 && (
                        <input type="file" accept="image/*,application/pdf" multiple onChange={handleSelectCommFiles} className="w-full border rounded px-2 py-1.5 text-xs bg-slate-50" />
                      )}
                      {commFiles.length > 0 && (
                        <div className="space-y-1 pt-1">
                          {commFiles.map((f, idx) => (
                            <div key={idx} className="flex justify-between items-center text-xs bg-slate-50 border rounded px-2.5 py-1">
                              <span className="truncate pr-2">{idx + 1}. {f.name}</span>
                              <button type="button" onClick={() => setCommFiles((prev) => prev.filter((_, i) => i !== idx))} className="text-rose-600 shrink-0">删除</button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <button type="submit" disabled={busyKey === "submitComm" || commFiles.length === 0} className={`w-full py-2 bg-blue-600 disabled:bg-slate-300 text-white rounded-lg ${btnPress}`}>
                      {busyKey === "submitComm" ? t.submitting : `${t.submitComm} (${commFiles.length}/6)`}
                    </button>
                    {myCommClaims.length > 0 && (
                      <div className="pt-2 border-t space-y-2">
                        {myCommClaims.map((c) => {
                          const files = getClaimAttachments(c);
                          return (
                            <div key={c.id} className="text-xs border-b pb-1.5 space-y-1 text-slate-600">
                              <div className="flex justify-between items-center gap-2">
                                <span>{c.month} · ¥{Number(c.amount || 0).toLocaleString()}</span>
                                <div className="flex items-center gap-2">
                                  <span>{t.statuses[c.status] || c.status}</span>
                                  <button type="button" disabled={busyKey === `delComm_${c.id}`} onClick={() => deleteCommRecord(c)} className={`px-2 py-0.5 border border-rose-200 text-rose-600 rounded ${btnPress}`}>
                                    {t.deleteBtn}
                                  </button>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {files.map((f, idx) => (
                                  <button key={idx} type="button" onClick={() => setPreviewDoc(f)} className="px-2 py-0.5 rounded bg-blue-50 text-blue-600 underline">
                                    {t.viewReceipt} {idx + 1}
                                  </button>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </form>
                )}

                {empSubTab === "req" && (
                  <div className="space-y-4">
                    <form onSubmit={submitReq} className="bg-white p-4 rounded-xl border space-y-2.5">
                      <div className="font-bold">{t.reqFormTitle}</div>
                      <div className="space-y-1">
                        <div className="text-xs text-slate-500">{t.reqTypeLabel}</div>
                        <select value={reqForm.cat} onChange={(e) => setReqForm({ ...reqForm, cat: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white">
                          <option value="fix">{t.cats.fix}</option>
                          <option value="comp">{t.cats.comp}</option>
                          <option value="leave">{t.cats.leave}</option>
                          <option value="paid">{t.cats.paid}</option>
                          <option value="rate">{t.cats.rate}</option>
                        </select>
                      </div>
                      {reqForm.cat === "comp" ? (
                        <div className="space-y-2.5">
                          <div className="p-2.5 bg-slate-50 rounded-xl border space-y-2">
                            <div className="text-xs font-semibold text-slate-700">{t.offPeriodTitle}</div>
                            <div className="space-y-0.5">
                              <div className="text-[11px] text-slate-500">{t.offDateLabel}</div>
                              <input type="date" value={reqForm.offDate} onChange={(e) => setReqForm({ ...reqForm, offDate: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white" />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="space-y-0.5">
                                <div className="text-[11px] text-slate-500">{t.startTimeLabel}</div>
                                <input type="time" value={reqForm.offInTime} onChange={(e) => setReqForm({ ...reqForm, offInTime: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white" />
                              </div>
                              <div className="space-y-0.5">
                                <div className="text-[11px] text-slate-500">{t.endTimeLabel}</div>
                                <input type="time" value={reqForm.offOutTime} onChange={(e) => setReqForm({ ...reqForm, offOutTime: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white" />
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="space-y-0.5">
                                <div className="text-[11px] text-slate-500">{t.breakStartLabel}</div>
                                <input type="time" value={reqForm.offBStart} onChange={(e) => setReqForm({ ...reqForm, offBStart: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white" />
                              </div>
                              <div className="space-y-0.5">
                                <div className="text-[11px] text-slate-500">{t.breakEndLabel}</div>
                                <input type="time" value={reqForm.offBEnd} onChange={(e) => setReqForm({ ...reqForm, offBEnd: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white" />
                              </div>
                            </div>
                          </div>

                          <div className="p-2.5 bg-blue-50/60 rounded-xl border border-blue-200 space-y-2">
                            <div className="text-xs font-semibold text-blue-900">{t.makeupPeriodTitle}</div>
                            <div className="space-y-0.5">
                              <div className="text-[11px] text-slate-500">{t.makeupDateLabel}</div>
                              <input type="date" value={reqForm.makeupDate} onChange={(e) => setReqForm({ ...reqForm, makeupDate: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white" />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="space-y-0.5">
                                <div className="text-[11px] text-slate-500">{t.startTimeLabel}</div>
                                <input type="time" value={reqForm.makeupInTime} onChange={(e) => setReqForm({ ...reqForm, makeupInTime: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white" />
                              </div>
                              <div className="space-y-0.5">
                                <div className="text-[11px] text-slate-500">{t.endTimeLabel}</div>
                                <input type="time" value={reqForm.makeupOutTime} onChange={(e) => setReqForm({ ...reqForm, makeupOutTime: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white" />
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="space-y-0.5">
                                <div className="text-[11px] text-slate-500">{t.breakStartLabel}</div>
                                <input type="time" value={reqForm.makeupBStart} onChange={(e) => setReqForm({ ...reqForm, makeupBStart: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white" />
                              </div>
                              <div className="space-y-0.5">
                                <div className="text-[11px] text-slate-500">{t.breakEndLabel}</div>
                                <input type="time" value={reqForm.makeupBEnd} onChange={(e) => setReqForm({ ...reqForm, makeupBEnd: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white" />
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <div className="text-xs text-slate-500">
                            {reqForm.cat === "fix" ? t.fixDateLabel : reqForm.cat === "rate" ? t.rateDateLabel : reqForm.cat === "leave" ? t.leaveDateLabel : "选择日期"}
                          </div>
                          <input type="date" value={reqForm.date} onChange={(e) => setReqForm({ ...reqForm, date: e.target.value })} className="w-full border rounded px-2.5 py-1.5" />
                        </div>
                      )}
                      {reqForm.cat === "leave" && (
                        <div className="space-y-2 p-2.5 bg-amber-50/70 rounded-xl border border-amber-200">
                          <div className="text-[11px] text-amber-900 font-medium">{t.leaveTimeHint}</div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-0.5">
                              <div className="text-[11px] text-slate-500">{t.startTimeLabel}</div>
                              <input type="time" value={reqForm.leaveStart} onChange={(e) => setReqForm({ ...reqForm, leaveStart: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white" />
                            </div>
                            <div className="space-y-0.5">
                              <div className="text-[11px] text-slate-500">{t.endTimeLabel}</div>
                              <input type="time" value={reqForm.leaveEnd} onChange={(e) => setReqForm({ ...reqForm, leaveEnd: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white" />
                            </div>
                          </div>
                        </div>
                      )}
                      {reqForm.cat === "fix" && (
                        <div className="space-y-2 p-2.5 bg-slate-50 rounded-xl border">
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-0.5">
                              <div className="text-[11px] text-slate-500">{t.startTimeLabel}</div>
                              <input type="time" value={reqForm.inTime} onChange={(e) => setReqForm({ ...reqForm, inTime: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white" />
                            </div>
                            <div className="space-y-0.5">
                              <div className="text-[11px] text-slate-500">{t.endTimeLabel}</div>
                              <input type="time" value={reqForm.outTime} onChange={(e) => setReqForm({ ...reqForm, outTime: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white" />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-0.5">
                              <div className="text-[11px] text-slate-500">{t.breakStartLabel}</div>
                              <input type="time" value={reqForm.bStart} onChange={(e) => setReqForm({ ...reqForm, bStart: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white" />
                            </div>
                            <div className="space-y-0.5">
                              <div className="text-[11px] text-slate-500">{t.breakEndLabel}</div>
                              <input type="time" value={reqForm.bEnd} onChange={(e) => setReqForm({ ...reqForm, bEnd: e.target.value })} className="w-full border rounded px-2.5 py-1.5 bg-white" />
                            </div>
                          </div>
                        </div>
                      )}
                      {reqForm.cat === "rate" && (
                        <div className="space-y-1">
                          <div className="text-xs text-slate-500">{t.newRateLabel}</div>
                          <input type="number" value={reqForm.newRate} onChange={(e) => setReqForm({ ...reqForm, newRate: e.target.value })} className="w-full border rounded px-2.5 py-1.5" />
                        </div>
                      )}
                      <input placeholder={t.reasonPlaceholder} value={reqForm.reason} onChange={(e) => setReqForm({ ...reqForm, reason: e.target.value })} className="w-full border rounded px-2.5 py-1.5" />
                      <button type="submit" disabled={busyKey === "submitReq"} className={`w-full py-2 bg-blue-600 text-white rounded-lg ${btnPress}`}>
                        {busyKey === "submitReq" ? t.submitting : t.submitReq}
                      </button>
                    </form>

                    <div className="bg-white p-4 rounded-xl border space-y-2">
                      <div className="flex justify-between items-center gap-2 flex-wrap">
                        <span className="font-bold">{t.mySlips}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-mono ${isPayOverdue ? "bg-rose-100 text-rose-700" : "bg-blue-50 text-blue-700"}`}>
                          {t.payDeadlineHint}: {payDeadlineDay}日 {isPayOverdue ? `(${t.overdueBadge})` : ""}
                        </span>
                      </div>
                      {mySlips.length === 0 ? <div className="text-xs text-slate-400">{t.noSlips}</div> : mySlips.map((s) => (
                        <div key={s.id} className="p-3 bg-slate-50 rounded border space-y-1.5">
                          <div className="flex justify-between font-bold"><span>{s.month} (v{s.ver})</span><span>¥{Number(s.total || 0).toLocaleString()}</span></div>
                          <div className="text-xs text-slate-600">基本¥{s.base} · 加班深夜¥{s.extra} · {t.trafficShort}¥{s.comm}</div>
                          {s.note && <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1">{t.slipNoteLabel}：{s.note}</div>}
                          {s.conf ? <div className="text-xs text-emerald-700">✓ {t.confirmed} ({s.confAt})</div> : (
                            <button onClick={() => { saveDoc("payslips", s.id, { conf: true, confAt: now.full }); notify("✓ 已确认工资单"); }} className={`w-full py-1.5 bg-emerald-600 text-white rounded text-xs ${btnPress}`}>{t.confirmSlip}</button>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="bg-white p-4 rounded-xl border space-y-2">
                      <div className="font-bold">我的申请记录</div>
                      {myReqs.map((r) => {
                        const detail = formatReqDetail(r, t);
                        return (
                          <div key={r.id} className="text-xs text-slate-600 border-b pb-1.5 flex justify-between items-start gap-2">
                            <div className="space-y-0.5">
                              <div>{t.reqPrefix} [{t.cats[r.cat] || r.cat}] {formatReqSummaryDate(r, t)} · {t.statusLabel}：{t.statuses[r.status] || r.status}</div>
                              {detail && <div className="font-mono text-slate-500">{detail}</div>}
                            </div>
                            <button type="button" disabled={busyKey === `delReq_${r.id}`} onClick={() => deleteReqRecord(r)} className={`px-2 py-0.5 border border-rose-200 text-rose-600 rounded shrink-0 ${btnPress}`}>
                              {t.deleteBtn}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {(isKioskLockedMode || (portal === "kiosk" && isAdmin)) && (
          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-7 bg-white p-5 rounded-xl border space-y-4">
              <div className="font-bold text-center text-base">{t.kiosk}</div>

              <div className="flex flex-wrap gap-1.5 justify-center">
                {[...STORES, "all"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setKioskStore(st);
                      const list = activeEmps.filter((e) => st === "all" || (e.store || "nishikawaguchi") === st);
                      setKNo(list[0]?.no || "");
                      setKPin("");
                      setKMsg("");
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${btnPress} ${
                      kioskStore === st ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 text-slate-700"
                    }`}
                  >
                    {st === "all" ? t.allStores : t.stores[st]}
                  </button>
                ))}
              </div>

              {!bound ? (
                <div className="space-y-2 max-w-sm mx-auto">
                  <input placeholder="输入6位授权码 (默认888666)" value={codeIn} onChange={(e) => setCodeIn(e.target.value)} className="w-full border rounded px-3 py-2 font-mono" />
                  <button onClick={() => { const ok = codeIn.trim() === devCode; setBound(ok); if (ok) { try { window.localStorage.setItem(KIOSK_STORAGE_KEY, devCode); } catch {} } notify(ok ? "✓ 已绑定此设备" : "授权码错误", ok ? "ok" : "err"); }} className={`w-full py-2 bg-blue-600 text-white rounded-lg ${btnPress}`}>绑定此设备</button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-600">{t.selectEmpHint}</div>
                    {kioskEmps.length === 0 ? (
                      <div className="p-3 rounded-lg bg-slate-50 border text-xs text-slate-400">当前店铺暂无在职员工</div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-52 overflow-y-auto p-1">
                        {kioskEmps.map((emp) => {
                          const selected = kNo === emp.no;
                          const rec = todayAtts.find((a) => a.no === emp.no);
                          const isWorking = Boolean(rec?.inTime && !rec?.outTime);
                          const stKey = emp.store || "nishikawaguchi";
                          return (
                            <button
                              key={emp.no}
                              type="button"
                              onClick={() => { setKNo(emp.no); setKPin(""); setKMsg(""); }}
                              className={`p-2.5 rounded-xl border text-left transition ${btnPress} ${
                                selected
                                  ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                                  : "bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-mono text-xs font-bold">{emp.no}</span>
                                {isWorking ? (
                                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
                                    selected ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-700"
                                  }`}>
                                    {t.workingBadge}
                                  </span>
                                ) : kioskStore === "all" ? (
                                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                                    selected ? "bg-white/20 text-white" : "bg-slate-200/70 text-slate-600"
                                  }`}>
                                    {t.stores[stKey]}
                                  </span>
                                ) : null}
                              </div>
                              <div className="font-semibold text-sm truncate mt-0.5">{emp.name}</div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                      <span>{t.pinLabel}{kNo ? `（${kNo} ${activeEmps.find((x) => x.no === kNo)?.name || ""}）` : ""}</span>
                      {doneToday && <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{t.doneTodayBadge}</span>}
                    </div>
                    <input
                      type="password"
                      inputMode="numeric"
                      placeholder="输入 PIN 码 (如 1234)"
                      value={kPin}
                      onChange={(e) => setKPin(e.target.value)}
                      className="w-full border rounded-xl px-3 py-2.5 font-mono text-base tracking-widest"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button disabled={Boolean(busyKey) || !canClockIn} onClick={() => doClock("inTime", t.clockIn)} className={`py-2.5 bg-emerald-600 text-white rounded-xl font-semibold ${btnPress}`}>{busyKey === "clock_inTime" ? t.submitting : t.clockIn}</button>
                    <button disabled={Boolean(busyKey) || !canBreakStart} onClick={() => doClock("bStart", t.breakStart)} className={`py-2.5 bg-amber-600 text-white rounded-xl font-semibold ${btnPress}`}>{busyKey === "clock_bStart" ? t.submitting : t.breakStart}</button>
                    <button disabled={Boolean(busyKey) || !canBreakEnd} onClick={() => doClock("bEnd", t.breakEnd)} className={`py-2.5 bg-sky-600 text-white rounded-xl font-semibold ${btnPress}`}>{busyKey === "clock_bEnd" ? t.submitting : t.breakEnd}</button>
                    <button disabled={Boolean(busyKey) || !canClockOut} onClick={() => doClock("outTime", t.clockOut)} className={`py-2.5 bg-blue-600 text-white rounded-xl font-semibold ${btnPress}`}>{busyKey === "clock_outTime" ? t.submitting : t.clockOut}</button>
                  </div>
                  {kMsg && <div className="p-2.5 bg-blue-50 text-blue-900 rounded-xl text-xs font-medium">{kMsg}</div>}
                </div>
              )}
            </div>

            <aside className="md:col-span-5 bg-white p-4 rounded-xl border space-y-3">
              <div className="flex items-center justify-between">
                <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                  <span>{t.onDutyTitle}{kioskStore !== "all" ? `（${t.stores[kioskStore]}）` : ""}</span>
                </div>
                <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                  {kioskWorkingList.length} 人
                </span>
              </div>

              {kioskWorkingList.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed">
                  {t.onDutyEmpty}
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {kioskWorkingList.map((item) => (
                    <div
                      key={item.no}
                      onClick={() => { if (bound) { setKNo(item.no); setKPin(""); setKMsg(""); } }}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                        bound ? "cursor-pointer hover:border-blue-300" : ""
                      } ${kNo === item.no ? "bg-blue-50/50 border-blue-200" : "bg-slate-50 border-slate-200"}`}
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-slate-900 truncate">
                          <span className="font-mono text-xs text-slate-500 mr-1.5">{item.no}</span>
                          {item.name}
                          {kioskStore === "all" && (
                            <span className="ml-1.5 text-[11px] font-normal px-1.5 py-0.5 rounded bg-slate-200/70 text-slate-600">
                              {t.stores[item.store] || item.store}
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-mono text-slate-500 mt-0.5">
                          {t.workShort}: {item.inTime}
                          {item.onBreak && item.bStart ? ` · ${t.breakStartLabel} ${item.bStart}` : ""}
                        </div>
                      </div>
                      <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${
                        item.onBreak
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}>
                        {item.onBreak ? t.onBreakBadge : t.workingBadge}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
