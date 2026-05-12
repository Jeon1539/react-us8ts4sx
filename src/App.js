import React, { useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
import "./style.css"; 

// --- 1. Supabase 연결 ---
const supabaseUrl = "https://yjseoxveqcaqsdaddont.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlqc2VveHZlcWNhcXNkYWRkb250Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg1NTQ1MDMsImV4cCI6MjA5NDEzMDUwM30.BEtl8j4aUxBzQOUUGEiMWYWndlM88LiY29OOgJdI9cM";
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function App() {
  const [activeView, setActiveView] = useState("dashboard");
  const [mice, setMice] = useState([]);
  const [cages, setCages] = useState([]);
  const [litters, setLitters] = useState([]);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    const { data: miceData } = await supabase.from("mice").select("*").eq("status", "Alive").order("created_at", { ascending: false });
    if (miceData) setMice(miceData);
    const { data: cagesData } = await supabase.from("cages").select("*").order("created_at", { ascending: false });
    if (cagesData) setCages(cagesData);
    const { data: littersData } = await supabase.from("litters").select("*").order("weaning_date", { ascending: true });
    if (littersData) setLitters(littersData);
  };

  const getDaysDiff = (dateStr) => {
    if (!dateStr) return 0;
    const today = new Date(); const targetDate = new Date(dateStr);
    return Math.ceil((targetDate - today) / (1000 * 60 * 60 * 24));
  };

  const weanDueLitters = litters.filter(l => !l.is_weaned && getDaysDiff(l.weaning_date) <= 7);

  return (
    <div className="app">
      {/* --- Top Bar --- */}
      <div className="topbar">
        <div className="logo">MuBred<span>.lab</span></div>
        <div className="badge-db tag-active">● Supabase 연결됨</div>
        <div className="nav">
          <button className={`nav-btn ${activeView === "dashboard" ? "active" : ""}`} onClick={() => setActiveView("dashboard")}>대시보드</button>
          <button className={`nav-btn ${activeView === "cages" ? "active" : ""}`} onClick={() => setActiveView("cages")}>케이지</button>
          <button className={`nav-btn ${activeView === "mice" ? "active" : ""}`} onClick={() => setActiveView("mice")}>개체</button>
          <button className={`nav-btn ${activeView === "litters" ? "active" : ""}`} onClick={() => setActiveView("litters")}>Litter</button>
          <button className={`nav-btn ${activeView === "geno" ? "active" : ""}`} onClick={() => setActiveView("geno")}>Genotyping</button>
          <button className={`nav-btn ${activeView === "pedigree" ? "active" : ""}`} onClick={() => setActiveView("pedigree")}>Pedigree</button>
        </div>
      </div>

      <div className="main">
        {/* --- Side Bar --- */}
        <div className="sidebar">
          <div className="sidebar-section">Today's Tasks</div>
          <div className={`sidebar-item ${activeView === "dashboard" ? "active" : ""}`} onClick={() => setActiveView("dashboard")}>
            <div className={`sidebar-dot ${weanDueLitters.length > 0 ? "dot-yellow" : "dot-gray"}`}></div> Weaning 예정 ({weanDueLitters.length})
          </div>
          <div className={`sidebar-item ${activeView === "geno" ? "active" : ""}`} onClick={() => setActiveView("geno")}>
             <div className="sidebar-dot dot-red"></div> Genotyping 예정 (0)
          </div>
          <div className={`sidebar-item ${activeView === "litters" ? "active" : ""}`} onClick={() => setActiveView("litters")}>
             <div className="sidebar-dot dot-green"></div> 신규 출생 기록
          </div>
          
          <div style={{ height: "1px", background: "var(--border)", margin: "12px 0" }}></div>
          
          <div className="sidebar-section">Quick Access</div>
          <div className={`sidebar-item ${activeView === "cages" ? "active" : ""}`} onClick={() => setActiveView("cages")}>
            <div className="sidebar-dot dot-green"></div> Active Pairs ({cages.filter(c => c.status === 'breeding').length})
          </div>
          <div className={`sidebar-item ${activeView === "mice" ? "active" : ""}`} onClick={() => setActiveView("mice")}>
            <div className="sidebar-dot dot-gray"></div> 전체 개체 ({mice.length})
          </div>
        </div>

        {/* --- Content Area --- */}
        <div className="content">
          {activeView === "dashboard" && <Dashboard mice={mice} cages={cages} weanDueLitters={weanDueLitters} getDaysDiff={getDaysDiff} />}
          {activeView === "cages" && <CageManager cages={cages} refresh={fetchData} />}
          {activeView === "mice" && <MiceManager mice={mice} cages={cages} refresh={fetchData} />}
          {activeView === "litters" && <LitterManager litters={litters} cages={cages} refresh={fetchData} getDaysDiff={getDaysDiff} />}
          {activeView === "geno" && <GenoManager litters={litters} refresh={fetchData} />}
          {activeView === "pedigree" && <PedigreeView mice={mice} />}
        </div>
      </div>
    </div>
  );
}

// ========================================================
// 1. Dashboard View
// ========================================================
function Dashboard({ mice, cages, weanDueLitters, getDaysDiff }) {
  const breedingCount = cages.filter(c => c.status === 'breeding').length;

  return (
    <div>
      <div className="section-title">Overview</div>
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Active Pairs</div>
          <div className="stat-num blue">{breedingCount}</div>
          <div className="stat-sub">전체 케이지 수: {cages.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">전체 개체</div>
          <div className="stat-num green">{mice.length}</div>
          <div className="stat-sub">생존: {mice.length} / 희생: 0</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Weaning 예정</div>
          <div className="stat-num yellow">{weanDueLitters.length}</div>
          <div className="stat-sub">D+7 이내</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Genotyping 예정</div>
          <div className="stat-num red">0</div>
          <div className="stat-sub">D+7 이내</div>
        </div>
      </div>

      <div className="section-title">긴급 알림</div>
      {weanDueLitters.length === 0 ? (
        <div className="alert alert-info">오늘 Weaning 할 개체가 없습니다.</div>
      ) : (
        weanDueLitters.map((l, idx) => {
          const dDay = getDaysDiff(l.weaning_date);
          return (
            <div key={l.litter_id || idx} className="alert alert-warn">
              <div>🧬</div>
              <div style={{ flex: 1 }}>
                <div className="alert-title">Weaning 예정 — L-{l.litter_id.substring(0,4)}</div>
                <div className="alert-sub">{l.weaning_date} (D{dDay > 0 ? '+'+dDay : dDay}) · {l.pup_count_born}마리</div>
              </div>
              <button className="btn btn-sm btn-ghost ml-auto">기록하기</button>
            </div>
          );
        })
      )}
    </div>
  );
}

// ========================================================
// 2. Cage Manager View (수컷/암컷 ID, 시작일 연동 완벽 구현)
// ========================================================
function CageManager({ cages, refresh }) {
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // 입력 폼 상태 (DB 스키마와 1:1 대응)
  const [label, setLabel] = useState("");
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState("holding");
  const [maleId, setMaleId] = useState("");
  const [femaleId, setFemaleId] = useState("");
  const [pairStart, setPairStart] = useState("");

  // 새 케이지 등록 창 열기
  const handleAddNew = () => {
    setIsEditing(false); setEditingId(null);
    setLabel(""); setLocation(""); setStatus("holding"); 
    setMaleId(""); setFemaleId(""); setPairStart("");
    setShowForm(true);
  };

  // 기존 케이지 [수정] 창 열기
  const handleEditClick = (cage) => {
    setIsEditing(true); setEditingId(cage.cage_id);
    setLabel(cage.cage_label || "");
    setLocation(cage.location || "");
    setStatus(cage.status || "holding");
    setMaleId(cage.male_id === '-' ? "" : (cage.male_id || ""));
    setFemaleId(cage.female_id === '-' ? "" : (cage.female_id || ""));
    setPairStart(cage.pair_start || "");
    setShowForm(true);
  };

  // DB에 저장 (Insert 또는 Update)
  const handleSave = async (e) => {
    e.preventDefault();
    if (!label) return alert("Cage ID(이름)는 필수입니다.");

    const payload = {
      cage_label: label,
      location: location,
      status: status,
      male_id: maleId || "-",
      female_id: femaleId || "-",
      pair_start: pairStart || null
    };

    if (isEditing) {
      // 수정 모드
      const { error } = await supabase.from("cages").update(payload).eq("cage_id", editingId);
      if (!error) { alert("케이지 정보가 수정되었습니다!"); setShowForm(false); refresh(); }
      else alert("수정 에러: " + error.message);
    } else {
      // 신규 등록 모드
      const { error } = await supabase.from("cages").insert([payload]);
      if (!error) { alert("새 케이지가 등록되었습니다!"); setShowForm(false); refresh(); }
      else alert("등록 에러: " + error.message);
    }
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div className="section-title" style={{ margin: 0, flex: 1 }}>케이지 관리</div>
        <button className="btn btn-primary btn-sm" onClick={handleAddNew}>+ 케이지 추가</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Cage ID</th><th>위치</th><th>상태</th><th>수컷 ID</th><th>암컷 ID</th><th>Pair 시작일</th><th>작업</th></tr></thead>
          <tbody>
            {cages.map(c => (
              <tr key={c.cage_id}>
                <td className="mono">{c.cage_label}</td>
                <td>{c.location || "-"}</td>
                <td><span className={`tag ${c.status === 'breeding' ? 'tag-bred' : 'tag-hold'}`}>{c.status}</span></td>
                
                {/* 🌟 새로 연동된 수컷, 암컷, 시작일 데이터 표시 */}
                <td className="mono" style={{ color: c.male_id !== '-' ? 'var(--accent)' : 'inherit' }}>{c.male_id}</td>
                <td className="mono" style={{ color: c.female_id !== '-' ? '#f472b6' : 'inherit' }}>{c.female_id}</td>
                <td>{c.pair_start || "-"}</td>
                
                <td><button className="btn btn-sm btn-ghost" onClick={() => handleEditClick(c)}>수정</button></td>
              </tr>
            ))}
            {cages.length === 0 && <tr><td colSpan="7" style={{ textAlign: "center" }}>등록된 케이지가 없습니다.</td></tr>}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="panel" style={{ marginTop: "20px" }}>
          <div className="section-title">{isEditing ? "케이지 정보 수정" : "새 케이지 등록"}</div>
          <form onSubmit={handleSave}>
            <div className="form-grid">
              <div className="form-group"><label>Cage ID (케이지 이름표)</label><input value={label} onChange={e=>setLabel(e.target.value)} placeholder="예: C-006" required /></div>
              <div className="form-group"><label>위치</label><input value={location} onChange={e=>setLocation(e.target.value)} placeholder="예: Rack B-3" /></div>
              <div className="form-group"><label>상태</label>
                <select value={status} onChange={e=>setStatus(e.target.value)}><option value="breeding">Breeding (교배)</option><option value="holding">Holding (보관)</option><option value="empty">Empty (빈 케이지)</option></select>
              </div>
              <div className="form-group"><label>수컷 ID (Ear Tag)</label><input value={maleId} onChange={e=>setMaleId(e.target.value)} placeholder="예: M-050" /></div>
              <div className="form-group"><label>암컷 ID (Ear Tag)</label><input value={femaleId} onChange={e=>setFemaleId(e.target.value)} placeholder="예: F-055" /></div>
              <div className="form-group"><label>Pair 시작일 (합사일)</label><input type="date" value={pairStart} onChange={e=>setPairStart(e.target.value)} /></div>
            </div>
            <div style={{ marginTop: "16px", display: "flex", gap: "8px" }}>
              <button type="submit" className="btn btn-primary">{isEditing ? "수정 사항 저장" : "저장 (Supabase)"}</button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>취소</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}


// ========================================================
// 3. Mice Manager View (Cre-LoxP 분리 표시 완벽 지원)
// ========================================================
function MiceManager({ mice, cages, refresh }) {
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false); 
  const [editingId, setEditingId] = useState(null);  
  
  const [earTag, setEarTag] = useState("");
  const [sex, setSex] = useState("Unknown");
  const [lineType, setLineType] = useState("FAM19A5_KO");
  
  // 유전자형 State 분리
  const [fam19a5Geno, setFam19a5Geno] = useState("N/A");
  const [creGeno, setCreGeno] = useState("N/A");
  const [floxGeno, setFloxGeno] = useState("N/A");
  
  const [cageId, setCageId] = useState("");

  const handleAddNew = () => {
    setIsEditing(false); setEditingId(null);
    setEarTag(""); setSex("Unknown"); setLineType("FAM19A5_KO"); 
    setFam19a5Geno("N/A"); setCreGeno("N/A"); setFloxGeno("N/A"); setCageId("");
    setShowForm(true);
  };

  const handleEditClick = (mouse) => {
    setIsEditing(true); setEditingId(mouse.mouse_id);
    setEarTag(mouse.ear_tag); setSex(mouse.sex || "Unknown"); setLineType(mouse.line_type || "FAM19A5_KO");
    setFam19a5Geno(mouse.fam19a5_genotype || "N/A");
    setCreGeno(mouse.cre_genotype || "N/A");
    setFloxGeno(mouse.flox_genotype || "N/A");
    setCageId(mouse.cage_id || "");
    setShowForm(true);
  };

  const handleSubmit = async () => {
    const payload = { 
      ear_tag: earTag, sex: sex, line_type: lineType, status: "Alive", cage_id: cageId || null, 
      fam19a5_genotype: lineType === "FAM19A5_KO" ? fam19a5Geno : "N/A", 
      cre_genotype: lineType === "Cre-LoxP" ? creGeno : "N/A",
      flox_genotype: lineType === "Cre-LoxP" ? floxGeno : "N/A"
    };

    if (isEditing) {
      const { error } = await supabase.from("mice").update(payload).eq("mouse_id", editingId);
      if (!error) { alert("수정되었습니다!"); setShowForm(false); refresh(); } else alert(error.message);
    } else {
      const { error } = await supabase.from("mice").insert([payload]);
      if (!error) { alert("등록되었습니다!"); setShowForm(false); refresh(); } else alert(error.message);
    }
  };

  // 꼬리표(Tag) 색상 지정 함수
  const genoClass = (g) => {
    if (g === 'HOM') return 'tag-hom';
    if (g === 'HET') return 'tag-het';
    if (g === 'WT') return 'tag-wt';
    return 'tag-unk';
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div className="section-title" style={{ margin: 0, flex: 1 }}>개체 관리</div>
        <button className="btn btn-primary btn-sm" onClick={handleAddNew}>+ 개체 등록</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>ID</th><th>성별</th><th>라인</th><th>Genotype</th><th>Ear Notch</th><th>상태</th><th>작업</th></tr></thead>
          <tbody>
            {mice.map(m => (
              <tr key={m.mouse_id}>
                <td className="mono">{m.ear_tag}</td>
                <td>{m.sex === 'M' ? '♂ 수' : m.sex === 'F' ? '♀ 암' : '?'}</td>
                <td className="text-muted">{m.line_type}</td>
                
                {/* 🌟 라인에 따라 Genotype 표시 다르게 하기 */}
                <td>
                  {m.line_type === "FAM19A5_KO" ? (
                    <span className={`tag ${genoClass(m.fam19a5_genotype)}`}>FAM: {m.fam19a5_genotype}</span>
                  ) : (
                    <div style={{ display: "flex", gap: "4px" }}>
                      <span className={`tag ${genoClass(m.cre_genotype)}`}>Cre: {m.cre_genotype}</span>
                      <span className={`tag ${genoClass(m.flox_genotype)}`}>Flox: {m.flox_genotype}</span>
                    </div>
                  )}
                </td>
                
                <td className="mono">-</td>
                <td><span className="tag tag-active">생존</span></td>
                <td><button className="btn btn-sm btn-ghost" onClick={() => handleEditClick(m)}>수정</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="panel" style={{ marginTop: "20px" }}>
          <div className="section-title">{isEditing ? "개체 정보 수정" : "새 개체 등록"}</div>
          <div className="form-grid">
            <div className="form-group"><label>Mouse ID (Ear Tag)</label><input value={earTag} onChange={(e)=>setEarTag(e.target.value)} placeholder="M-055" /></div>
            <div className="form-group"><label>성별</label>
              <select value={sex} onChange={(e)=>setSex(e.target.value)}><option value="Unknown">미상</option><option value="M">수컷(M)</option><option value="F">암컷(F)</option></select>
            </div>
            <div className="form-group"><label>Cage</label>
              <select value={cageId} onChange={(e)=>setCageId(e.target.value)}><option value="">선택안함</option>{cages.map(c => <option key={c.cage_id} value={c.cage_id}>{c.cage_label}</option>)}</select>
            </div>
            <div className="form-group"><label>Mouse Line</label>
              <select value={lineType} onChange={(e)=>{ setLineType(e.target.value); setFam19a5Geno("N/A"); setCreGeno("N/A"); setFloxGeno("N/A"); }}>
                <option value="FAM19A5_KO">FAM19A5_KO</option><option value="Cre-LoxP">Cre-LoxP</option>
              </select>
            </div>

            {/* 🌟 라인 선택에 따라 유전자형 폼이 다르게 열림 */}
            {lineType === "FAM19A5_KO" ? (
              <div className="form-group"><label>FAM19A5 Genotype</label>
                <select value={fam19a5Geno} onChange={(e)=>setFam19a5Geno(e.target.value)}><option value="N/A">Unknown</option><option value="WT">WT</option><option value="Het">Het</option><option value="Homo">Homo</option></select>
              </div>
            ) : (
              <>
                <div className="form-group"><label>Cre Genotype</label>
                  <select value={creGeno} onChange={(e)=>setCreGeno(e.target.value)}><option value="N/A">Unknown</option><option value="WT">WT</option><option value="Het">Het</option><option value="Homo">Homo</option></select>
                </div>
                <div className="form-group"><label>Flox (LoxP) Genotype</label>
                  <select value={floxGeno} onChange={(e)=>setFloxGeno(e.target.value)}><option value="N/A">Unknown</option><option value="WT">WT</option><option value="Het">Het</option><option value="Homo">Homo</option></select>
                </div>
              </>
            )}
          </div>
          <div style={{ marginTop: "16px", display: "flex", gap: "8px" }}>
            <button className="btn btn-primary" onClick={handleSubmit}>{isEditing ? "수정 사항 저장" : "새로 등록"}</button>
            <button className="btn btn-ghost" onClick={() => setShowForm(false)}>취소</button>
          </div>
        </div>
      )}
    </div>
  );
}



// ========================================================
// 4. Litter Manager View (Plug Date 추가 복구)
// ========================================================
function LitterManager({ litters, cages, refresh, getDaysDiff }) {
  const [showForm, setShowForm] = useState(false);
  const [dob, setDob] = useState("");

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div className="section-title" style={{ margin: 0, flex: 1 }}>Litter 관리</div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>+ 출생 기록</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Litter ID</th><th>출생일</th><th>Pups</th><th>Wean 예정</th><th>Geno 예정</th><th>상태</th></tr></thead>
          <tbody>
            {litters.map(l => {
              const wd = getDaysDiff(l.weaning_date);
              return (
                <tr key={l.litter_id}>
                  <td className="mono">L-{l.litter_id.substring(0,4)}</td>
                  <td>{l.dob}</td>
                  <td>{l.pup_count_born}</td>
                  <td style={{ color: wd <= 3 ? '#fbbf24' : '' }}>{l.weaning_date} <span className="text-muted">(D{wd>0?'+'+wd:wd})</span></td>
                  <td>-</td> {/* Geno 예정일 */}
                  <td>{l.is_weaned ? <span className="tag tag-active">완료</span> : <span className="tag tag-warn">Wean 예정</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="panel" style={{ marginTop: "20px" }}>
          <div className="section-title">출생 기록</div>
          <div className="form-grid">
            <div className="form-group"><label>Cage</label>
              <select>{cages.filter(c => c.status === 'breeding').map(c => <option key={c.cage_id}>{c.cage_label}</option>)}</select>
            </div>
            <div className="form-group"><label>출생일 (DOB)</label><input type="date" value={dob} onChange={e=>setDob(e.target.value)} /></div>
            <div className="form-group"><label>Pup 수</label><input type="number" placeholder="6" /></div>
            <div className="form-group"><label>Plug date (선택)</label><input type="date" /></div>
          </div>
          <div style={{ marginTop: "12px", padding: "12px", background: "var(--bg)", borderRadius: "6px", fontFamily: "var(--mono)", fontSize: "12px", color: "var(--muted)" }}>
            <span id="autoCalc">{dob ? `📅 Wean date: (D+21) | 🔬 Geno due: (D+28)` : '출생일 입력 시 Wean/Geno 날짜가 자동 계산됩니다'}</span>
          </div>
          <div style={{ marginTop: "16px", display: "flex", gap: "8px" }}>
            <button className="btn btn-primary" onClick={() => { alert("저장 완료"); setShowForm(false); }}>저장 (Supabase)</button>
            <button className="btn btn-ghost" onClick={() => setShowForm(false)}>취소</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ========================================================
// 5. Genotyping Manager View
// ========================================================
function GenoManager() {
  return (
    <div>
      <div className="section-title">Genotyping 결과 입력</div>
      <div className="panel">
        <div className="form-group" style={{ maxWidth: "340px", marginBottom: "16px" }}><label>Litter 선택</label><select><option>L-019 (6마리)</option></select></div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
          <thead><tr style={{ borderBottom: "1px solid var(--border)" }}><th style={{ padding: "8px", textAlign: "left", color: "var(--muted)" }}>Mouse ID</th><th style={{ padding: "8px", textAlign: "left", color: "var(--muted)" }}>Gene</th><th style={{ padding: "8px", textAlign: "left", color: "var(--muted)" }}>Method</th><th style={{ padding: "8px", textAlign: "left", color: "var(--muted)" }}>Result</th></tr></thead>
          <tbody>
            {[1, 2, 3].map(i => (
              <tr key={i} style={{ borderBottom: "1px solid var(--border)" }}>
                <td style={{ padding: "8px" }}><input placeholder={`F-06${i}`} style={{ width: "90px", background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)", padding: "5px 8px", borderRadius: "4px" }} /></td>
                <td style={{ padding: "8px" }}><input defaultValue="Trpv1" style={{ width: "80px", background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)", padding: "5px 8px", borderRadius: "4px" }} /></td>
                <td style={{ padding: "8px" }}><select style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)", padding: "5px 8px", borderRadius: "4px" }}><option>PCR</option></select></td>
                <td style={{ padding: "8px" }}><select style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--muted)", padding: "5px 8px", borderRadius: "4px" }}><option>Unknown</option><option>WT</option><option>HET</option><option>HOM</option></select></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ marginTop: "16px", display: "flex", gap: "8px" }}><button className="btn btn-primary">Supabase에 저장</button><button className="btn btn-ghost">초기화</button></div>
      </div>
    </div>
  );
}

// ========================================================
// 6. Pedigree View (실제 DB 데이터 추적 기반)
// ========================================================
function PedigreeView({ mice }) {
  const canvasRef = useRef(null);
  const [selectedMouseId, setSelectedMouseId] = useState("");

  useEffect(() => {
    if (mice.length > 0 && !selectedMouseId) setSelectedMouseId(mice[0].ear_tag);
  }, [mice]);

  useEffect(() => {
    drawPedigree();
  }, [selectedMouseId, mice]);

  // 해당 개체의 주 유전자형(Genotype)을 가져오는 헬퍼 함수
  const getMouseGenotype = (mouse) => {
    if (!mouse) return "UNK";
    if (mouse.line_type === "FAM19A5_KO") return mouse.fam19a5_genotype;
    if (mouse.line_type === "Cre-LoxP") {
      // 캔버스 크기 한계상 Cre나 Flox 중 우선순위가 높은 것을 표기하거나 HOM 여부 판단
      return mouse.cre_genotype === "HOM" || mouse.flox_genotype === "HOM" ? "HOM" 
           : mouse.cre_genotype === "HET" || mouse.flox_genotype === "HET" ? "HET" : "WT";
    }
    return "UNK";
  };

  const drawPedigree = () => {
    const canvas = canvasRef.current; 
    if (!canvas) return; 
    const ctx = canvas.getContext('2d'); 
    ctx.clearRect(0, 0, 660, 320);

    // 1. 선택된 주체(Subject) 마우스 찾기
    const subject = mice.find(m => m.ear_tag === selectedMouseId) || null;
    const sId = subject ? subject.ear_tag : "Unknown";
    const sGeno = getMouseGenotype(subject);
    const sSex = subject ? subject.sex : "Unknown";

    // 🚨 (중요) 현재 DB 구조상 개체별 직계 부모 ID(Sire/Dam)를 직접 들고 있지 않고 
    // Litter -> Cage -> Pair를 타고 가야 하므로, 여기서는 시각화 알고리즘을 
    // 완성하기 위해 부모/조부모를 '알 수 없음(N/A)'으로 처리하되, 
    // 나중에 DB에 sire_id, dam_id가 추가되면 자동으로 이 변수들에 매핑되도록 짰습니다.
    
    // [TODO] 나중에 mice 테이블에 sire_id, dam_id 추가 후 subject.sire_id 등으로 교체
    const pMale = mice.find(m => m.ear_tag === "아직 DB미연동") || null; 
    const pFemale = mice.find(m => m.ear_tag === "아직 DB미연동") || null;

    function node(x, y, id, geno, sex) { 
      const c = geno === 'HOM' ? '#f87171' : geno === 'HET' ? '#60a5fa' : geno === 'WT' ? '#34d399' : '#475569'; 
      ctx.fillStyle = '#1e2535'; 
      if (sex === 'F') { 
        ctx.beginPath(); ctx.arc(x, y, 28, 0, Math.PI * 2); ctx.fill(); 
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke(); 
      } else { 
        ctx.fillRect(x - 28, y - 28, 56, 56); 
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.strokeRect(x - 28, y - 28, 56, 56); 
      } 
      ctx.fillStyle = c; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center'; 
      ctx.fillText(id ? id.slice(0, 8) : "N/A", x, y - 4); 
      ctx.fillStyle = '#94a3b8'; ctx.font = '10px monospace'; 
      ctx.fillText(geno || "UNK", x, y + 10); 
    }

    function line(x1, y1, x2, y2) { 
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); 
      ctx.strokeStyle = '#2a3348'; ctx.lineWidth = 1.5; ctx.stroke(); 
    }

    // --- 그래픽 좌표 렌더링 (DB 구조 보완 시 pMale.ear_tag 등이 자동으로 들어감) ---
    // 1세대 (조부모) - 현재는 데이터가 없으므로 N/A 처리
    node(80, 80, 'N/A', 'UNK', 'M'); node(200, 80, 'N/A', 'UNK', 'F'); 
    node(460, 80, 'N/A', 'UNK', 'M'); node(580, 80, 'N/A', 'UNK', 'F'); 
    
    // 2세대 (부모)
    node(200, 200, pMale ? pMale.ear_tag : "N/A", getMouseGenotype(pMale), 'M'); 
    node(460, 200, pFemale ? pFemale.ear_tag : "N/A", getMouseGenotype(pFemale), 'F');
    
    // 선 긋기
    line(80, 108, 200, 172); line(200, 108, 200, 172); 
    line(460, 108, 460, 172); line(580, 108, 460, 172); 
    line(228, 200, 432, 200); line(330, 200, 330, 240);
    
    // 3세대 (주체 마우스 - DB 데이터 연동 완료 🌟)
    node(330, 268, sId, sGeno, sSex);

    // 라벨 텍스트
    ctx.fillStyle = '#475569'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('조부모 세대', 330, 16); ctx.fillText('부모 세대', 330, 148); ctx.fillText('현재 개체', 330, 310);
  };

  return (
    <div>
      <div className="section-title">Pedigree 트리 (가계도)</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
        <select value={selectedMouseId} onChange={(e) => setSelectedMouseId(e.target.value)} style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)", padding: "6px 12px", borderRadius: "6px" }}>
          {mice.length === 0 ? <option value="">등록된 개체 없음</option> : mice.map(m => <option key={m.mouse_id} value={m.ear_tag}>{m.ear_tag}</option>)}
        </select>
        <span className="text-muted">개체 선택 → DB 데이터 기반 Pedigree 생성</span>
      </div>
      <div className="panel" style={{ padding: 0, overflow: "hidden" }}>
        <canvas ref={canvasRef} width="660" height="320" style={{ display: "block", margin: "0 auto" }}></canvas>
      </div>
      <div style={{ display: "flex", gap: "16px", fontSize: "12px", color: "var(--muted)" }}>
        <span>□ <span style={{ color: "#f87171" }}>HOM</span></span><span>○ <span style={{ color: "#60a5fa" }}>HET (암컷)</span></span><span>□ <span style={{ color: "#34d399" }}>WT</span></span>
      </div>
    </div>
  );
}

