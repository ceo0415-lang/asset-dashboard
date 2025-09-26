import React, { useMemo, useState } from "react";
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from "recharts";

// ──────────────────────────────────────────────────────────────────────────────
// 자산 현황 대시보드 (React 단일 파일)
// - TailwindCSS 사용(스타일링), Recharts 사용(그래프)
// - 이 파일만으로 미리보기 가능합니다.
// - 🔧 데이터 교체 가이드: 아래 sampleHoldings, sampleLiabilities, sampleHistory 를 실제 데이터로 바꾸세요.
// - 통화 전환은 간단한 고정 환율 예시(USD↔KRW)로 구현되어 있습니다. 필요시 외부 환율 API 연동하세요.
// ──────────────────────────────────────────────────────────────────────────────

// ✅ 샘플 데이터 (원화 기준)
const sampleHoldings = [
  { id: 1, name: "국민은행 예금", account: "KB-입출금", category: "현금/예금", valueKRW: 18500000 },
  { id: 2, name: "미래에셋 증권", account: "미래에셋-위탁", category: "주식/ETF", valueKRW: 42800000 },
  { id: 3, name: "NH 퇴직연금", account: "NH-IRP", category: "연금", valueKRW: 16200000 },
  { id: 4, name: "코스콤 채권형", account: "미래에셋-위탁", category: "채권/채권형", valueKRW: 9700000 },
  { id: 5, name: "금(ETF)", account: "미래에셋-위탁", category: "원자재", valueKRW: 7200000 },
  { id: 6, name: "비트코인(거래소)", account: "업비트", category: "크립토", valueKRW: 5100000 },
  { id: 7, name: "전세보증금", account: "보증금", category: "부동산/보증금", valueKRW: 50000000 },
];

const sampleLiabilities = [
  { id: 1, name: "주택담보대출", lender: "국민은행", valueKRW: 32000000 },
  { id: 2, name: "마이너스통장", lender: "카카오뱅크", valueKRW: 3500000 },
];

// 월별 순자산 히스토리(원화)
const sampleHistory = [
  { date: "2025-01", netWorthKRW: 95000000 },
  { date: "2025-02", netWorthKRW: 97200000 },
  { date: "2025-03", netWorthKRW: 99500000 },
  { date: "2025-04", netWorthKRW: 100800000 },
  { date: "2025-05", netWorthKRW: 101700000 },
  { date: "2025-06", netWorthKRW: 103200000 },
  { date: "2025-07", netWorthKRW: 104100000 },
  { date: "2025-08", netWorthKRW: 106400000 },
  { date: "2025-09", netWorthKRW: 107800000 },
];

// 간단한 고정 환율 (예시)
const FX = {
  KRWUSD: 1350, // 1 USD = 1350 KRW
};

const CATEGORIES = [
  "모두",
  "현금/예금",
  "주식/ETF",
  "채권/채권형",
  "연금",
  "원자재",
  "크립토",
  "부동산/보증금",
  "기타",
];

function usePortfolio(holdings, liabilities, currency) {
  // 통화 변환
  const rate = currency === "KRW" ? 1 : 1 / FX.KRWUSD; // KRW → USD 전환

  const totalAssets = useMemo(
    () => holdings.reduce((sum, h) => sum + h.valueKRW * rate, 0),
    [holdings, rate]
  );

  const totalLiabs = useMemo(
    () => liabilities.reduce((sum, l) => sum + l.valueKRW * rate, 0),
    [liabilities, rate]
  );

  const netWorth = totalAssets - totalLiabs;
  const cashAmount = useMemo(
    () =>
      holdings
        .filter((h) => h.category === "현금/예금")
        .reduce((sum, h) => sum + h.valueKRW * rate, 0),
    [holdings, rate]
  );

  const allocation = useMemo(() => {
    const byCat = {};
    holdings.forEach((h) => {
      const key = h.category || "기타";
      byCat[key] = (byCat[key] || 0) + h.valueKRW * rate;
    });
    return Object.entries(byCat)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [holdings, rate]);

  return { totalAssets, totalLiabs, netWorth, cashAmount, allocation, rate };
}

function useHistory(history, currency) {
  const rate = currency === "KRW" ? 1 : 1 / FX.KRWUSD;
  return React.useMemo(
    () => history.map((d) => ({ date: d.date, netWorth: Math.round(d.netWorthKRW * rate) })),
    [history, rate]
  );
}

function formatCurrency(n, currency) {
  if (!Number.isFinite(n)) return "-";
  const lang = currency === "KRW" ? "ko-KR" : "en-US";
  const unit = currency === "KRW" ? "KRW" : "USD";
  return new Intl.NumberFormat(lang, { style: "currency", currency: unit, maximumFractionDigits: 0 }).format(n);
}

export default function AssetDashboard() {
  const [currency, setCurrency] = useState("KRW"); // KRW | USD
  const [category, setCategory] = useState("모두");
  const [q, setQ] = useState("");
  const [sortKey, setSortKey] = useState("value"); // value | name | account | category
  const [sortDir, setSortDir] = useState("desc"); // asc | desc

  const history = useHistory(sampleHistory, currency);
  const { totalAssets, totalLiabs, netWorth, cashAmount, allocation, rate } = usePortfolio(
    sampleHoldings,
    sampleLiabilities,
    currency
  );

  const filteredHoldings = useMemo(() => {
    const list = sampleHoldings
      .map((h) => ({ ...h, value: Math.round(h.valueKRW * rate) }))
      .filter((h) => (category === "모두" ? true : h.category === category))
      .filter((h) => (q ? [h.name, h.account, h.category].join(" ").toLowerCase().includes(q.toLowerCase()) : true));

    const comparer = (a, b) => {
      const s = sortDir === "asc" ? 1 : -1;
      if (sortKey === "value") return (a.value - b.value) * s;
      return String(a[sortKey]).localeCompare(String(b[sortKey]), "ko") * s;
    };
    return [...list].sort(comparer);
  }, [category, q, rate, sortDir, sortKey]);

  const COLORS = [
    "#5B8FF9",
    "#61DDAA",
    "#65789B",
    "#F6BD16",
    "#7262fd",
    "#78D3F8",
    "#9661BC",
    "#F6903D",
    "#1E9493",
  ];

  const Stat = ({ label, value, sub }) => (
    <div className="rounded-2xl shadow-sm border p-4 bg-white">
      <div className="text-sm text-gray-500">{label}</div>
      <div className="text-2xl font-semibold mt-1">{value}</div>
      {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
    </div>
  );

  const HeaderSelect = (
    <div className="flex flex-wrap items-center gap-3">
      <select
        className="border rounded-xl px-3 py-2"
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
      >
        <option value="KRW">KRW(₩)</option>
        <option value="USD">USD($)</option>
      </select>

      <select
        className="border rounded-xl px-3 py-2"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        {["모두","현금/예금","주식/ETF","채권/채권형","연금","원자재","크립토","부동산/보증금","기타"].map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <input
        className="border rounded-xl px-3 py-2 w-52"
        placeholder="계정/이름 검색"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* 헤더 */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-bold">자산 현황 대시보드</h1>
          {HeaderSelect}
        </div>

        {/* 요약 카드 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Stat label="순자산(Net Worth)" value={formatCurrency(netWorth, currency)} sub="총자산 - 총부채" />
          <Stat label="총자산" value={formatCurrency(totalAssets, currency)} />
          <Stat label="총부채" value={formatCurrency(totalLiabs, currency)} />
          <Stat label="현금/예금" value={formatCurrency(cashAmount, currency)} />
        </div>

        {/* 차트 영역 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="rounded-2xl shadow-sm border p-4 bg-white lg:col-span-1">
            <div className="text-sm text-gray-500 mb-2">자산 배분</div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={allocation} dataKey="value" nameKey="name" outerRadius={100} label>
                    {allocation.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={["#5B8FF9","#61DDAA","#65789B","#F6BD16","#7262fd","#78D3F8","#9661BC","#F6903D","#1E9493"][idx % 9]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => formatCurrency(Number(val), currency)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl shadow-sm border p-4 bg-white lg:col-span-2">
            <div className="text-sm text-gray-500 mb-2">순자산 추이</div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis tickFormatter={(v) => (currency === "KRW" ? `${Math.round(v / 1_0000)}` : `${Math.round(v / 1000)}`)} />
                  <Tooltip formatter={(val) => formatCurrency(Number(val), currency)} />
                  <Line type="monotone" dataKey="netWorth" stroke="#5B8FF9" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* 보유 자산 테이블 */}
        <div className="rounded-2xl shadow-sm border p-4 bg-white">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm text-gray-500">보유 자산 상세</div>
            <div className="flex gap-2">
              {[
                { key: "value", label: "금액" },
                { key: "name", label: "이름" },
                { key: "account", label: "계정" },
                { key: "category", label: "분류" },
              ].map((btn) => (
                <button
                  key={btn.key}
                  onClick={() => {
                    if (sortKey === btn.key) setSortDir(sortDir === "asc" ? "desc" : "asc");
                    setSortKey(btn.key);
                  }}
                  className={`px-3 py-1 rounded-xl border text-sm ${sortKey === btn.key ? "bg-gray-100" : "bg-white"}`}
                  title={`정렬: ${btn.label}`}
                >
                  {btn.label}
                  {sortKey === btn.key ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="py-2 pr-4">이름</th>
                  <th className="py-2 pr-4">계정</th>
                  <th className="py-2 pr-4">분류</th>
                  <th className="py-2 pr-4">금액 ({currency})</th>
                </tr>
              </thead>
              <tbody>
                {filteredHoldings.map((h) => (
                  <tr key={h.id} className="border-b last:border-b-0">
                    <td className="py-2 pr-4 whitespace-nowrap">{h.name}</td>
                    <td className="py-2 pr-4 whitespace-nowrap">{h.account}</td>
                    <td className="py-2 pr-4 whitespace-nowrap">{h.category}</td>
                    <td className="py-2 pr-4 whitespace-nowrap font-medium">{formatCurrency(h.value, currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-xs text-gray-400 mt-2">
            * 표 상단의 정렬 버튼으로 금액/이름/계정/분류 순으로 정렬할 수 있습니다. 좌측 상단의 필터/검색으로 원하는 항목만 보기.
          </div>
        </div>

        {/* 부채 리스트 */}
        <div className="rounded-2xl shadow-sm border p-4 bg-white">
          <div className="text-sm text-gray-500 mb-3">부채</div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {sampleLiabilities.map((l) => (
              <div key={l.id} className="border rounded-2xl p-3">
                <div className="text-sm text-gray-600">{l.name}</div>
                <div className="text-xs text-gray-400">대출기관: {l.lender}</div>
                <div className="text-base font-semibold mt-1">
                  {formatCurrency(Math.round(l.valueKRW * (currency === "KRW" ? 1 : 1 / FX.KRWUSD)), currency)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 안내 박스 */}
        <div className="rounded-2xl border p-4 bg-white/60">
          <div className="font-semibold mb-1">데이터 교체 방법</div>
          <ol className="list-decimal list-inside text-sm text-gray-600 space-y-1">
            <li>
              <code>sampleHoldings</code> 에서 <code>valueKRW</code> 는 원화 금액입니다. 계정/분류 체계를 회사/개인에 맞게 자유롭게 수정하세요.
            </li>
            <li>
              <code>sampleLiabilities</code> 는 부채 항목입니다. 이자율, 만기 등을 추가하고 싶다면 필드를 확장하고 카드 컴포넌트를 수정하세요.
            </li>
            <li>
              <code>sampleHistory</code> 는 월별 순자산 히스토리입니다. CSV를 읽어오려면 <code>useEffect</code> 에서 파일을 fetch 후 상태로 저장하세요.
            </li>
            <li>
              USD 보기로 전환하면 고정 환율(예: 1달러=1,350원)을 사용합니다. 실제 운용 시엔 실시간 환율 API를 연동하세요.
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
