import React, { useState, useEffect } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, RadarChart,
  Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from "recharts";
import "./App.css";

const PASS_THRESHOLD = 70;
const API = "http://127.0.0.1:5000";

// ── Language config ───────────────────────────────────────────────────────────
const LANGUAGES = {
  en: { label: "English", flag: "🇬🇧", code: "en" },
  ta: { label: "தமிழ்",   flag: "🇮🇳", code: "ta" },
  hi: { label: "हिंदी",   flag: "🇮🇳", code: "hi" },
  te: { label: "తెలుగు",  flag: "🇮🇳", code: "te" },
};

// ── UI translations ───────────────────────────────────────────────────────────
const UI = {
  en: {
    appName: "TheraVoice", appSubtitle: "Speech Therapy System",
    practice: "Practice", sessions: "Sessions", summary: "Report",
    level: "Level", type: "Type", exercise: "Exercise", target: "Target",
    listenBtn: "▶  Listen to Sample", speakBtn: "🎤  Speak Now",
    recording: "🎙  Recording…", listenAgain: "↩  Listen Again",
    retryBtn: "Retry Exercise", nextBtn: "Next Exercise →",
    youSaid: "Recognised speech:", tips: "Therapist Notes",
    passed: "Exercise Passed", failed: "Needs More Practice",
    attempt: "Attempt", keepGoing: "Keep going",
    sessionsTitle: "Progress Overview", totalAttempts: "Attempts",
    totalPassed: "Passed", avgScore: "Avg Score", bestScore: "Best",
    scoreHistory: "Score History", attemptLog: "Session Log",
    noSessions: "No sessions recorded yet. Complete a practice exercise to begin.",
    thisSession: "This Session", noAttempts: "No attempts yet",
    levels: { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" },
    scoreLabels: { clarity: "Clarity", speed: "Speed", accuracy: "Accuracy" },
    tableHeaders: ["#", "Exercise", "Level", "Score", "Clarity", "Speed", "Accuracy", "Result"],
    pass: "Pass", fail: "Fail",
    // Accessibility
    accessibility: "Accessibility",
    fontSize: "Font Size", fontNormal: "Normal", fontLarge: "Large", fontXL: "Extra Large",
    contrast: "High Contrast", audioSpeed: "Audio Speed",
    speedNormal: "Normal", speedSlow: "Slow", speedVerySlow: "Very Slow",
    // Difficulty
    levelUp: "Well done! Ready for the next level?",
    levelDown: "Let's go back to easier exercises to build confidence.",
    // Summary tab
    summaryTitle: "Session Report",
    summarySubtitle: "Therapy Progress Summary",
    totalSessions: "Total Sessions", passRate: "Pass Rate",
    strongAreas: "Strong Areas", weakAreas: "Areas to Improve",
    recentTrend: "Recent Trend", overallHealth: "Overall Progress",
    noSummary: "Complete at least 3 exercises to generate your report.",
    excellent: "Excellent", good: "Good", needsPractice: "Needs Practice",
  },
  ta: {
    appName: "தெராவாய்ஸ்", appSubtitle: "பேச்சு சிகிச்சை அமைப்பு",
    practice: "பயிற்சி", sessions: "அமர்வுகள்", summary: "அறிக்கை",
    level: "நிலை", type: "வகை", exercise: "பயிற்சி", target: "இலக்கு",
    listenBtn: "▶  மாதிரியை கேளுங்கள்", speakBtn: "🎤  இப்போது பேசுங்கள்",
    recording: "🎙  பதிவு செய்கிறது…", listenAgain: "↩  மீண்டும் கேளுங்கள்",
    retryBtn: "மீண்டும் முயற்சிக்கவும்", nextBtn: "அடுத்த பயிற்சி →",
    youSaid: "அங்கீகரிக்கப்பட்ட பேச்சு:", tips: "சிகிச்சையாளர் குறிப்புகள்",
    passed: "பயிற்சி தேர்ச்சி", failed: "மேலும் பயிற்சி தேவை",
    attempt: "முயற்சி", keepGoing: "தொடர்க",
    sessionsTitle: "முன்னேற்ற மேலோட்டம்", totalAttempts: "முயற்சிகள்",
    totalPassed: "தேர்ச்சி", avgScore: "சராசரி", bestScore: "சிறந்தது",
    scoreHistory: "மதிப்பெண் வரலாறு", attemptLog: "அமர்வு பதிவு",
    noSessions: "இன்னும் அமர்வுகள் இல்லை. பயிற்சி செய்து தொடங்குங்கள்.",
    thisSession: "இந்த அமர்வு", noAttempts: "முயற்சிகள் இல்லை",
    levels: { beginner: "தொடக்கம்", intermediate: "இடைநிலை", advanced: "மேம்பட்ட" },
    scoreLabels: { clarity: "தெளிவு", speed: "வேகம்", accuracy: "துல்லியம்" },
    tableHeaders: ["#", "பயிற்சி", "நிலை", "மதிப்பெண்", "தெளிவு", "வேகம்", "துல்லியம்", "முடிவு"],
    pass: "தேர்ச்சி", fail: "தோல்வி",
    accessibility: "அணுகல்தன்மை",
    fontSize: "எழுத்து அளவு", fontNormal: "சாதாரண", fontLarge: "பெரியது", fontXL: "மிகவும் பெரியது",
    contrast: "அதிக வேறுபாடு", audioSpeed: "ஒலி வேகம்",
    speedNormal: "சாதாரண", speedSlow: "மெதுவாக", speedVerySlow: "மிகவும் மெதுவாக",
    levelUp: "சாபாஷ்! அடுத்த நிலைக்கு தயாரா?",
    levelDown: "எளிய பயிற்சிகளுக்கு திரும்பலாம்.",
    summaryTitle: "அமர்வு அறிக்கை", summarySubtitle: "சிகிச்சை முன்னேற்ற சுருக்கம்",
    totalSessions: "மொத்த அமர்வுகள்", passRate: "தேர்ச்சி விகிதம்",
    strongAreas: "வலிமையான பகுதிகள்", weakAreas: "மேம்படுத்த வேண்டிய பகுதிகள்",
    recentTrend: "சமீபத்திய போக்கு", overallHealth: "மொத்த முன்னேற்றம்",
    noSummary: "அறிக்கை உருவாக்க குறைந்தது 3 பயிற்சிகள் முடிக்கவும்.",
    excellent: "சிறப்பு", good: "நல்லது", needsPractice: "பயிற்சி தேவை",
  },
  hi: {
    appName: "थेरावॉइस", appSubtitle: "वाक् चिकित्सा प्रणाली",
    practice: "अभ्यास", sessions: "सत्र", summary: "रिपोर्ट",
    level: "स्तर", type: "प्रकार", exercise: "अभ्यास", target: "लक्ष्य",
    listenBtn: "▶  नमूना सुनें", speakBtn: "🎤  अभी बोलें",
    recording: "🎙  रिकॉर्ड हो रहा है…", listenAgain: "↩  फिर से सुनें",
    retryBtn: "फिर से प्रयास करें", nextBtn: "अगला अभ्यास →",
    youSaid: "पहचाना गया भाषण:", tips: "चिकित्सक नोट्स",
    passed: "अभ्यास पास", failed: "और अभ्यास चाहिए",
    attempt: "प्रयास", keepGoing: "जारी रखें",
    sessionsTitle: "प्रगति अवलोकन", totalAttempts: "प्रयास",
    totalPassed: "पास", avgScore: "औसत", bestScore: "सर्वश्रेष्ठ",
    scoreHistory: "अंक इतिहास", attemptLog: "सत्र लॉग",
    noSessions: "अभी तक कोई सत्र नहीं। अभ्यास करके शुरू करें।",
    thisSession: "यह सत्र", noAttempts: "कोई प्रयास नहीं",
    levels: { beginner: "शुरुआती", intermediate: "मध्यम", advanced: "उन्नत" },
    scoreLabels: { clarity: "स्पष्टता", speed: "गति", accuracy: "सटीकता" },
    tableHeaders: ["#", "अभ्यास", "स्तर", "अंक", "स्पष्टता", "गति", "सटीकता", "परिणाम"],
    pass: "पास", fail: "फेल",
    accessibility: "अभिगम्यता",
    fontSize: "अक्षर आकार", fontNormal: "सामान्य", fontLarge: "बड़ा", fontXL: "बहुत बड़ा",
    contrast: "उच्च कंट्रास्ट", audioSpeed: "ऑडियो गति",
    speedNormal: "सामान्य", speedSlow: "धीमी", speedVerySlow: "बहुत धीमी",
    levelUp: "शाबाश! अगले स्तर के लिए तैयार?",
    levelDown: "आत्मविश्वास बढ़ाने के लिए आसान अभ्यास पर वापस जाएं।",
    summaryTitle: "सत्र रिपोर्ट", summarySubtitle: "चिकित्सा प्रगति सारांश",
    totalSessions: "कुल सत्र", passRate: "पास दर",
    strongAreas: "मजबूत क्षेत्र", weakAreas: "सुधार के क्षेत्र",
    recentTrend: "हालिया रुझान", overallHealth: "कुल प्रगति",
    noSummary: "रिपोर्ट के लिए कम से कम 3 अभ्यास पूरे करें।",
    excellent: "उत्कृष्ट", good: "अच्छा", needsPractice: "अभ्यास चाहिए",
  },
  te: {
    appName: "థెరావాయిస్", appSubtitle: "స్పీచ్ థెరపీ సిస్టమ్",
    practice: "సాధన", sessions: "సెషన్లు", summary: "నివేదిక",
    level: "స్థాయి", type: "రకం", exercise: "వ్యాయామం", target: "లక్ష్యం",
    listenBtn: "▶  నమూనా వినండి", speakBtn: "🎤  ఇప్పుడు మాట్లాడండి",
    recording: "🎙  రికార్డ్ అవుతోంది…", listenAgain: "↩  మళ్ళీ వినండి",
    retryBtn: "మళ్ళీ ప్రయత్నించండి", nextBtn: "తదుపరి వ్యాయామం →",
    youSaid: "గుర్తించిన మాట్లాడటం:", tips: "చికిత్సక గమనికలు",
    passed: "వ్యాయామం పాస్", failed: "మరింత సాధన అవసరం",
    attempt: "ప్రయత్నం", keepGoing: "కొనసాగించండి",
    sessionsTitle: "పురోగతి అవలోకనం", totalAttempts: "ప్రయత్నాలు",
    totalPassed: "పాస్", avgScore: "సగటు", bestScore: "అత్యుత్తమ",
    scoreHistory: "స్కోర్ చరిత్ర", attemptLog: "సెషన్ లాగ్",
    noSessions: "ఇంకా సెషన్లు లేవు. సాధన చేసి ప్రారంభించండి.",
    thisSession: "ఈ సెషన్", noAttempts: "ప్రయత్నాలు లేవు",
    levels: { beginner: "ప్రారంభం", intermediate: "మధ్యస్థం", advanced: "అధునాతన" },
    scoreLabels: { clarity: "స్పష్టత", speed: "వేగం", accuracy: "ఖచ్చితత్వం" },
    tableHeaders: ["#", "వ్యాయామం", "స్థాయి", "స్కోర్", "స్పష్టత", "వేగం", "ఖచ్చితత్వం", "ఫలితం"],
    pass: "పాస్", fail: "ఫెయిల్",
    accessibility: "అందుబాటు",
    fontSize: "అక్షర పరిమాణం", fontNormal: "సాధారణ", fontLarge: "పెద్దది", fontXL: "చాలా పెద్దది",
    contrast: "అధిక కాంట్రాస్ట్", audioSpeed: "ఆడియో వేగం",
    speedNormal: "సాధారణ", speedSlow: "నెమ్మది", speedVerySlow: "చాలా నెమ్మది",
    levelUp: "బాగుంది! తదుపరి స్థాయికి సిద్ధంగా ఉన్నారా?",
    levelDown: "నమ్మకం పెంచుకోవడానికి సులభమైన వ్యాయామాలకు వెళ్దాం.",
    summaryTitle: "సెషన్ నివేదిక", summarySubtitle: "చికిత్స పురోగతి సారాంశం",
    totalSessions: "మొత్తం సెషన్లు", passRate: "పాస్ రేట్",
    strongAreas: "బలమైన ప్రాంతాలు", weakAreas: "మెరుగుపడాల్సిన ప్రాంతాలు",
    recentTrend: "ఇటీవలి ధోరణి", overallHealth: "మొత్తం పురోగతి",
    noSummary: "నివేదిక కోసం కనీసం 3 వ్యాయామాలు పూర్తి చేయండి.",
    excellent: "అద్భుతం", good: "మంచిది", needsPractice: "సాధన అవసరం",
  },
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const LEVELS   = ["beginner", "intermediate", "advanced"];
const RATE_MAP = { normal: "-10%", slow: "-25%", verySlow: "-40%" };

function ScoreBar({ label, value, color }) {
  return (
    <div className="score-bar-row">
      <span className="score-bar-label">{label}</span>
      <div className="score-bar-track">
        <div className="score-bar-fill" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="score-bar-value">{value}%</span>
    </div>
  );
}

function StatCard({ label, value, highlight }) {
  return (
    <div className={`stat-card ${highlight ? "stat-highlight" : ""}`}>
      <p className="stat-value">{value}</p>
      <p className="stat-label">{label}</p>
    </div>
  );
}

// ── Summary Tab ───────────────────────────────────────────────────────────────
function SummaryTab({ lang }) {
  const t = UI[lang];
  const [sessions, setSessions] = useState([]);
  const [stats, setStats]       = useState({});
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/history`).then(r => r.json()),
      fetch(`${API}/stats`).then(r => r.json()),
    ]).then(([hist, st]) => {
      setSessions(hist); setStats(st); setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading…</div>;
  if (sessions.length < 3) return (
    <div className="empty-state"><p>📋</p><p>{t.noSummary}</p></div>
  );

  const avgClarity  = Math.round(sessions.reduce((a, s) => a + s.clarity,  0) / sessions.length);
  const avgSpeed    = Math.round(sessions.reduce((a, s) => a + s.speed,    0) / sessions.length);
  const avgAccuracy = Math.round(sessions.reduce((a, s) => a + s.accuracy, 0) / sessions.length);
  const passRate    = Math.round((sessions.filter(s => s.passed).length / sessions.length) * 100);

  const radarData = [
    { area: t.scoreLabels.clarity,  score: avgClarity  },
    { area: t.scoreLabels.speed,    score: avgSpeed    },
    { area: t.scoreLabels.accuracy, score: avgAccuracy },
  ];

  const areas       = [
    { key: t.scoreLabels.clarity,  val: avgClarity  },
    { key: t.scoreLabels.speed,    val: avgSpeed    },
    { key: t.scoreLabels.accuracy, val: avgAccuracy },
  ];
  const strong = areas.filter(a => a.val >= 70).map(a => a.key);
  const weak   = areas.filter(a => a.val <  70).map(a => a.key);

  const recentSessions = sessions.slice(-5);
  const recentAvg      = Math.round(recentSessions.reduce((a, s) => a + s.score, 0) / recentSessions.length);
  const allAvg         = Math.round(sessions.reduce((a, s) => a + s.score, 0) / sessions.length);
  const trending       = recentAvg >= allAvg ? "↑ Improving" : "↓ Needs attention";

  const overallLabel = stats.avg_score >= 80 ? t.excellent
    : stats.avg_score >= 60 ? t.good : t.needsPractice;

  const trendData = sessions.map((s, i) => ({ name: `#${i+1}`, Score: s.score }));

  return (
    <div className="sessions-tab">
      {/* Header */}
      <div className="report-header">
        <div>
          <h2 className="report-title">{t.summaryTitle}</h2>
          <p className="report-subtitle">{t.summarySubtitle}</p>
        </div>
        <div className={`overall-badge badge-${stats.avg_score >= 70 ? "pass" : "fail"}`}>
          {overallLabel}
        </div>
      </div>

      {/* Stats row */}
      <div className="stats-grid">
        <StatCard label={t.totalSessions}  value={stats.total_attempts ?? 0} />
        <StatCard label={t.totalPassed}    value={stats.total_passed   ?? 0} />
        <StatCard label={t.avgScore}       value={`${stats.avg_score   ?? 0}%`} highlight />
        <StatCard label={t.bestScore}      value={`${stats.best_score  ?? 0}%`} />
        <StatCard label={t.passRate}       value={`${passRate}%`} />
      </div>

      {/* Charts row */}
      <div className="charts-row">
        {/* Radar chart */}
        <div className="chart-box">
          <h4 className="chart-title">{t.scoreLabels.clarity} / {t.scoreLabels.speed} / {t.scoreLabels.accuracy}</h4>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="area" tick={{ fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Line trend */}
        <div className="chart-box">
          <h4 className="chart-title">{t.recentTrend}</h4>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trendData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => [`${v}%`, "Score"]} contentStyle={{ borderRadius: "8px", fontSize: "12px" }} />
              <Line type="monotone" dataKey="Score" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Strong / weak areas */}
      <div className="areas-row">
        <div className="area-box area-strong">
          <h4>✓ {t.strongAreas}</h4>
          {strong.length > 0
            ? strong.map((a, i) => <span key={i} className="area-tag tag-strong">{a}</span>)
            : <p className="muted">—</p>}
        </div>
        <div className="area-box area-weak">
          <h4>⚠ {t.weakAreas}</h4>
          {weak.length > 0
            ? weak.map((a, i) => <span key={i} className="area-tag tag-weak">{a}</span>)
            : <p className="muted">—</p>}
        </div>
        <div className="area-box">
          <h4>{t.overallHealth}</h4>
          <p className="trend-text">{trending}</p>
          <p className="muted" style={{ fontSize: "12px" }}>Recent avg: {recentAvg}% vs overall: {allAvg}%</p>
        </div>
      </div>
    </div>
  );
}

// ── Sessions Tab ──────────────────────────────────────────────────────────────
function SessionsTab({ lang }) {
  const t = UI[lang];
  const [sessions, setSessions] = useState([]);
  const [stats, setStats]       = useState({});
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/history`).then(r => r.json()),
      fetch(`${API}/stats`).then(r => r.json()),
    ]).then(([hist, st]) => {
      setSessions(hist); setStats(st); setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const chartData = sessions.map((s, i) => ({
    name: `#${i+1}`,
    [t.scoreLabels.clarity]:  s.clarity,
    [t.scoreLabels.speed]:    s.speed,
    [t.scoreLabels.accuracy]: s.accuracy,
    Score: s.score,
    exercise: s.exercise,
  }));

  if (loading) return <div className="loading">Loading…</div>;
  if (sessions.length === 0) return (
    <div className="empty-state"><p>📊</p><p>{t.noSessions}</p></div>
  );

  return (
    <div className="sessions-tab">
      <h3 className="section-title">{t.sessionsTitle}</h3>
      <div className="stats-grid">
        <StatCard label={t.totalAttempts} value={stats.total_attempts ?? 0} />
        <StatCard label={t.totalPassed}   value={stats.total_passed   ?? 0} />
        <StatCard label={t.avgScore}      value={`${stats.avg_score   ?? 0}%`} highlight />
        <StatCard label={t.bestScore}     value={`${stats.best_score  ?? 0}%`} />
      </div>

      <h3 className="section-title">{t.scoreHistory}</h3>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
              formatter={(v, n) => [`${v}%`, n]}
              labelFormatter={(l, p) => p?.[0] ? `${l}: ${p[0].payload.exercise}` : l} />
            <Legend />
            <Line type="monotone" dataKey="Score"                      stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey={t.scoreLabels.clarity}  stroke="#8b5cf6" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
            <Line type="monotone" dataKey={t.scoreLabels.speed}    stroke="#10b981" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
            <Line type="monotone" dataKey={t.scoreLabels.accuracy} stroke="#f59e0b" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <h3 className="section-title">{t.attemptLog}</h3>
      <div className="table-wrapper">
        <table className="session-table">
          <thead><tr>{t.tableHeaders.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
          <tbody>
            {[...sessions].reverse().map((s, i) => (
              <tr key={s.id}>
                <td>{sessions.length - i}</td>
                <td className="td-exercise">{s.exercise}</td>
                <td>{s.level}</td>
                <td><strong>{s.score}%</strong></td>
                <td>{s.clarity}%</td>
                <td>{s.speed}%</td>
                <td>{s.accuracy}%</td>
                <td><span className={`pill ${s.passed ? "pill-pass" : "pill-fail"}`}>
                  {s.passed ? t.pass : t.fail}
                </span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [lang, setLang]           = useState("en");
  const [activeTab, setActiveTab] = useState("practice");

  // Accessibility
  const [fontSize,    setFontSize]    = useState("normal");
  const [highContrast, setHighContrast] = useState(false);
  const [audioSpeed,  setAudioSpeed]  = useState("normal");
  const [showAccess,  setShowAccess]  = useState(false);

  const t = UI[lang];

  // Therapy state
  const [exercises, setExercises]               = useState({});
  const [level,     setLevel]                   = useState("beginner");
  const [type,      setType]                    = useState("sounds");
  const [selectedSentence, setSelectedSentence] = useState("");

  // App state
  const [step,       setStep]       = useState(1);
  const [recording,  setRecording]  = useState(false);
  const [result,     setResult]     = useState(null);
  const [history,    setHistory]    = useState([]);
  const [retryCount, setRetryCount] = useState(0);

  // Difficulty progression
  const [consecutivePasses, setConsecutivePasses] = useState(0);
  const [consecutiveFails,  setConsecutiveFails]  = useState(0);
  const [difficultyMsg,     setDifficultyMsg]     = useState("");

  // Load exercises when lang changes
  useEffect(() => {
    fetch(`${API}/exercises`).then(r => r.json()).then(data => {
      setExercises(data);
      const ld = data[lang];
      if (ld) {
        const fl = Object.keys(ld)[0];
        const ft = Object.keys(ld[fl])[0];
        setLevel(fl); setType(ft);
        setSelectedSentence(ld[fl][ft][0]);
      }
    });
  }, [lang]);

  useEffect(() => {
    const item = exercises[lang]?.[level]?.[type]?.[0];
    if (item) setSelectedSentence(item);
  }, [level, type, lang, exercises]);

  const handleLangChange = (code) => {
    setLang(code); setResult(null); setStep(1);
    setRetryCount(0); setDifficultyMsg("");
  };

  // Difficulty progression logic
  const updateDifficulty = (passed) => {
    if (passed) {
      const newPasses = consecutivePasses + 1;
      setConsecutivePasses(newPasses);
      setConsecutiveFails(0);
      if (newPasses >= 3) {
        const idx = LEVELS.indexOf(level);
        if (idx < LEVELS.length - 1) {
          setDifficultyMsg(t.levelUp);
        }
        setConsecutivePasses(0);
      }
    } else {
      const newFails = consecutiveFails + 1;
      setConsecutiveFails(newFails);
      setConsecutivePasses(0);
      if (newFails >= 3) {
        const idx = LEVELS.indexOf(level);
        if (idx > 0) {
          setDifficultyMsg(t.levelDown);
        }
        setConsecutiveFails(0);
      }
    }
  };

  // Play audio
  const playAudio = async () => {
    if (!selectedSentence) return;
    try {
      const rate = RATE_MAP[audioSpeed];
      const res  = await fetch(`${API}/generate-audio`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: selectedSentence, lang, rate }),
      });
      if (!res.ok) throw new Error("Audio failed");
      new Audio(URL.createObjectURL(await res.blob())).play();
      setStep(2);
    } catch (err) { console.error(err); }
  };

  // Record & analyse
  const handleRecord = async () => {
    setRecording(true); setResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr     = new MediaRecorder(stream);
      let chunks   = [];
      mr.ondataavailable = (e) => chunks.push(e.data);
      mr.onstop = async () => {
        setRecording(false);
        const blob = new Blob(chunks, { type: "audio/webm" });
        const fd   = new FormData();
        fd.append("audio",    blob, "recording.webm");
        fd.append("sentence", selectedSentence);
        fd.append("level",    level);
        fd.append("lang",     lang);
        try {
          const res  = await fetch(`${API}/analyze`, { method: "POST", body: fd });
          const data = await res.json();
          if (data.error) { alert(data.error); return; }
          setResult(data);
          setHistory(prev => [...prev, data.score]);
          updateDifficulty(data.pass_score);
          setStep(3);
        } catch (err) { console.error(err); }
      };
      mr.start();
      setTimeout(() => mr.stop(), 5000);
    } catch (err) { console.error(err); }
  };

  const handleRetry = () => { setRetryCount(c => c + 1); setResult(null); setStep(1); setDifficultyMsg(""); };
  const handleNext  = () => {
    setRetryCount(0); setResult(null); setStep(1);
    // Apply difficulty suggestion if present
    if (difficultyMsg === t.levelUp) {
      const idx = LEVELS.indexOf(level);
      if (idx < LEVELS.length - 1) setLevel(LEVELS[idx + 1]);
    } else if (difficultyMsg === t.levelDown) {
      const idx = LEVELS.indexOf(level);
      if (idx > 0) setLevel(LEVELS[idx - 1]);
    }
    setDifficultyMsg("");
  };

  const avgScore     = history.length ? Math.round(history.reduce((a,b) => a+b,0) / history.length) : 0;
  const langEx       = exercises[lang] || {};
  const levelEx      = langEx[level]   || {};
  const typeList     = levelEx[type]   || [];

  // Font size class
  const fontClass    = fontSize === "large" ? "font-large" : fontSize === "xl" ? "font-xl" : "";
  const contrastClass = highContrast ? "high-contrast" : "";

  return (
    <div className={`app ${fontClass} ${contrastClass}`}>

      {/* ── Navbar ── */}
      <nav className="navbar">
        <div className="navbar-brand">
          <div className="brand-icon">TV</div>
          <div>
            <h2 className="brand-name">{t.appName}</h2>
            <p className="brand-sub">{t.appSubtitle}</p>
          </div>
        </div>

        {/* Language switcher */}
        <div className="lang-switcher">
          {Object.values(LANGUAGES).map(l => (
            <button key={l.code}
              className={`lang-btn ${lang === l.code ? "lang-active" : ""}`}
              onClick={() => handleLangChange(l.code)}>
              {l.flag} {l.label}
            </button>
          ))}
        </div>

        {/* Tab switcher */}
        <div className="nav-tabs">
          {["practice","sessions","summary"].map(tab => (
            <button key={tab}
              className={`nav-tab ${activeTab === tab ? "nav-tab-active" : ""}`}
              onClick={() => setActiveTab(tab)}>
              {tab === "practice" ? t.practice : tab === "sessions" ? t.sessions : t.summary}
            </button>
          ))}
        </div>

        {/* Accessibility toggle */}
        <button className="access-toggle" onClick={() => setShowAccess(v => !v)}
          title={t.accessibility}>⚙</button>
      </nav>

      {/* ── Accessibility Panel ── */}
      {showAccess && (
        <div className="access-panel">
          <strong>{t.accessibility}</strong>

          <div className="access-row">
            <span>{t.fontSize}:</span>
            {[["normal", t.fontNormal], ["large", t.fontLarge], ["xl", t.fontXL]].map(([v, label]) => (
              <button key={v}
                className={`access-btn ${fontSize === v ? "access-active" : ""}`}
                onClick={() => setFontSize(v)}>{label}</button>
            ))}
          </div>

          <div className="access-row">
            <span>{t.audioSpeed}:</span>
            {[["normal", t.speedNormal], ["slow", t.speedSlow], ["verySlow", t.speedVerySlow]].map(([v, label]) => (
              <button key={v}
                className={`access-btn ${audioSpeed === v ? "access-active" : ""}`}
                onClick={() => setAudioSpeed(v)}>{label}</button>
            ))}
          </div>

          <div className="access-row">
            <span>{t.contrast}:</span>
            <label className="toggle-switch">
              <input type="checkbox" checked={highContrast} onChange={e => setHighContrast(e.target.checked)} />
              <span className="toggle-slider" />
            </label>
          </div>
        </div>
      )}

      {/* ── Tabs ── */}
      {activeTab === "summary"  && <SummaryTab  lang={lang} />}
      {activeTab === "sessions" && <SessionsTab lang={lang} />}

      {activeTab === "practice" && (
        <>
          {/* Step indicator */}
          <div className="steps">
            {[t.listenBtn, t.speakBtn, "Result"].map((s, i) => (
              <div key={i} className={`step-item ${step === i+1 ? "step-active" : step > i+1 ? "step-done" : ""}`}>
                <div className="step-circle">{step > i+1 ? "✓" : i+1}</div>
                <span>{s.replace(/[▶🎤↩🎙]/g,"").trim()}</span>
              </div>
            ))}
          </div>

          <div className="main">
            {/* LEFT */}
            <div className="card">

              {/* Difficulty message */}
              {difficultyMsg && (
                <div className={`diff-msg ${difficultyMsg === t.levelUp ? "diff-up" : "diff-down"}`}>
                  {difficultyMsg}
                </div>
              )}

              {/* Retry badge */}
              {retryCount > 0 && (
                <div className="retry-badge">
                  {t.attempt} {retryCount + 1} — {t.keepGoing}
                </div>
              )}

              {/* Exercise selectors */}
              <div className="selector-group">
                <div className="selector-item">
                  <label className="select-label">{t.level}</label>
                  <select value={level} onChange={e => {
                    const lv = e.target.value; setLevel(lv);
                    const ft = Object.keys(langEx[lv] || {})[0] || "sounds";
                    setType(ft);
                  }}>
                    {Object.keys(langEx).map(l => (
                      <option key={l} value={l}>{t.levels[l] || l}</option>
                    ))}
                  </select>
                </div>
                <div className="selector-item">
                  <label className="select-label">{t.type}</label>
                  <select value={type} onChange={e => setType(e.target.value)}>
                    {Object.keys(levelEx).map((tp, i) => (
                      <option key={i} value={tp}>{tp}</option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="select-label">{t.exercise}</label>
              <select value={selectedSentence} onChange={e => setSelectedSentence(e.target.value)}>
                {typeList.map((item, i) => <option key={i} value={item}>{item}</option>)}
              </select>

              {/* Target sentence */}
              <div className="target-sentence">
                <span className="target-label">{t.target}</span>
                <p className="target-text">{selectedSentence}</p>
              </div>

              {/* Step 1 */}
              {step === 1 && (
                <button className="btn-primary" onClick={playAudio}>{t.listenBtn}</button>
              )}

              {/* Step 2 */}
              {step === 2 && (
                <>
                  <button className={`btn-record ${recording ? "btn-recording" : ""}`}
                    onClick={handleRecord} disabled={recording}>
                    {recording ? t.recording : t.speakBtn}
                  </button>
                  {recording && (
                    <div className="waveform">
                      {[...Array(10)].map((_, i) => (
                        <span key={i} style={{ animationDelay: `${i * 0.08}s` }} />
                      ))}
                    </div>
                  )}
                  <button className="btn-secondary" onClick={() => setStep(1)}>{t.listenAgain}</button>
                </>
              )}

              {/* Step 3 */}
              {step === 3 && result && (
                <div className="result">
                  <div className={`result-header ${result.pass_score ? "result-pass" : "result-fail"}`}>
                    <div className="result-score">{result.score}%</div>
                    <div className="result-status">
                      {result.pass_score ? t.passed : t.failed}
                    </div>
                  </div>

                  <div className="score-bars">
                    <ScoreBar label={t.scoreLabels.clarity}  value={result.clarity}  color="#6366f1" />
                    <ScoreBar label={t.scoreLabels.speed}    value={result.speed}    color="#10b981" />
                    <ScoreBar label={t.scoreLabels.accuracy} value={result.accuracy} color="#f59e0b" />
                  </div>

                  <div className="recognised-box">
                    <span className="recognised-label">{t.youSaid}</span>
                    <span className="recognised-text">{result.recognized_text}</span>
                  </div>

                  <div className="feedback-box">
                    <p className="feedback-text">{result.feedback}</p>
                  </div>

                  {result.tips?.length > 0 && (
                    <div className="tips-box">
                      <p className="tips-title">📋 {t.tips}</p>
                      <ul>{result.tips.map((tip, i) => <li key={i}>{tip}</li>)}</ul>
                    </div>
                  )}

                  {result.should_retry
                    ? <button className="btn-retry" onClick={handleRetry}>{t.retryBtn}</button>
                    : <button className="btn-next"  onClick={handleNext}>{t.nextBtn}</button>
                  }
                </div>
              )}
            </div>

            {/* RIGHT */}
            <div className="right">
              <div className="stat-mini"><h4>{t.sessions}</h4><p>{history.length}</p></div>
              <div className="stat-mini"><h4>{t.avgScore}</h4><p>{avgScore}%</p></div>
              <div className="stat-mini"><h4>{t.level}</h4><p style={{fontSize:"14px"}}>{t.levels[level]||level}</p></div>
              <div className="stat-mini history-panel">
                <h4>{t.thisSession}</h4>
                {history.length === 0
                  ? <p className="muted">{t.noAttempts}</p>
                  : <div className="history-list">
                      {history.map((s, i) => (
                        <div key={i} className={`history-item ${s >= PASS_THRESHOLD ? "h-pass" : "h-fail"}`}>
                          #{i+1} — {s}%
                        </div>
                      ))}
                    </div>
                }
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}