import { useState, useMemo } from "react";
import * as XLSX from "xlsx";
import { Download, ArrowUpDown } from "lucide-react";
import { TurmaCard } from "./components/TurmaCard";
import { TURMAS_INICIAIS } from "./lib/data";
import { diasRestantes, getPct, getStatus, getProjecao, getUrgScore } from "./lib/utils";

const SORT_OPTIONS = [
  { key: "urgencia",  label: "Urgência" },
  { key: "diasAsc",   label: "Início mais próximo" },
  { key: "pct",       label: "% da meta" },
  { key: "faltam",    label: "Matrículas faltando" },
];

export default function App() {
  const [turmas, setTurmas] = useState(() => TURMAS_INICIAIS.map(t => ({ ...t, historico: [] })));
  const [sortMode, setSortMode] = useState("urgencia");

  const hoje = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });

  function handleUpdate(id, novoAlunos, novaObs, novaResp) {
    setTurmas(prev => prev.map(t => {
      if (t.id !== id) return t;
      const novoHist = t.alunos !== novoAlunos
        ? [{ data: new Date().toLocaleDateString("pt-BR"), de: t.alunos, para: novoAlunos }, ...t.historico].slice(0, 3)
        : t.historico;
      return { ...t, alunos: novoAlunos, obs: novaObs, resp: novaResp, historico: novoHist };
    }));
  }

  const sorted = useMemo(() => {
    const arr = [...turmas];
    if (sortMode === "urgencia")  arr.sort((a, b) => getUrgScore(a) - getUrgScore(b));
    if (sortMode === "diasAsc")   arr.sort((a, b) => diasRestantes(a.inicio) - diasRestantes(b.inicio));
    if (sortMode === "pct")       arr.sort((a, b) => getPct(a.alunos, a.meta) - getPct(b.alunos, b.meta));
    if (sortMode === "faltam")    arr.sort((a, b) => (b.meta - b.alunos) - (a.meta - a.alunos));
    return arr;
  }, [turmas, sortMode]);

  const summary = useMemo(() => {
    const totalAlunos = turmas.reduce((s, t) => s + t.alunos, 0);
    const totalMeta   = turmas.reduce((s, t) => s + t.meta, 0);
    const emRisco = turmas.filter(t => ["vermelho","critico"].includes(getStatus(getPct(t.alunos, t.meta), diasRestantes(t.inicio)))).length;
    const noMeta  = turmas.filter(t => getPct(t.alunos, t.meta) >= 80).length;
    return { totalAlunos, totalMeta, emRisco, noMeta, pctGeral: Math.round((totalAlunos / totalMeta) * 100) };
  }, [turmas]);

  function exportarExcel() {
    const wb = XLSX.utils.book_new();
    const rows = [["Turma","Início","Alunos","Meta","Faltam","%","Status","Projeção","Responsável","Observação","Histórico"]];
    turmas.forEach(t => {
      const pct    = getPct(t.alunos, t.meta);
      const d      = diasRestantes(t.inicio);
      const faltam = Math.max(0, t.meta - t.alunos);
      const statusMap = { verde:"No caminho", amarelo:"Em andamento", vermelho:"Atenção", critico:"Crítico" };
      const { proj, pctProj } = getProjecao(t.alunos, t.meta, d);
      const hist = t.historico.map(h => `${h.data}: ${h.de}→${h.para}`).join("; ");
      rows.push([t.nome, new Date(t.inicio+"T00:00:00").toLocaleDateString("pt-BR"), t.alunos, t.meta, faltam, pct+"%", statusMap[getStatus(pct,d)], `${proj} alunos (${pctProj}%)`, t.resp, t.obs, hist]);
    });
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws["!cols"] = [{wch:55},{wch:12},{wch:10},{wch:8},{wch:10},{wch:8},{wch:14},{wch:22},{wch:18},{wch:40},{wch:30}];
    XLSX.utils.book_append_sheet(wb, ws, "Painel Comercial");
    XLSX.writeFile(wb, `painel-comercial-espe-${new Date().toLocaleDateString("pt-BR").replace(/\//g,"-")}.xlsx`);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">

        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Painel comercial</h1>
            <p className="text-sm text-gray-500 mt-0.5 capitalize">{hoje}</p>
          </div>
          <button onClick={exportarExcel} className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors font-medium">
            <Download size={15} />Exportar Excel
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
          {[
            { label: "Turmas",        value: turmas.length,        sub: null,                        color: null },
            { label: "Matrículas",    value: summary.totalAlunos,  sub: `de ${summary.totalMeta} na meta`, color: null },
            { label: "% geral",       value: `${summary.pctGeral}%`, sub: null,                     color: null },
            { label: "Em risco",      value: summary.emRisco,      sub: null,                        color: "text-red-600" },
            { label: "Próx. da meta", value: summary.noMeta,       sub: null,                        color: "text-emerald-600" },
          ].map((c, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 px-3 py-3 shadow-sm">
              <p className="text-xs text-gray-500 mb-1">{c.label}</p>
              <p className={`text-2xl font-semibold ${c.color || "text-gray-900"}`}>{c.value}</p>
              {c.sub && <p className="text-xs text-gray-400 mt-0.5">{c.sub}</p>}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <ArrowUpDown size={13} className="text-gray-400" />
          <span className="text-xs text-gray-500">Ordenar por:</span>
          {SORT_OPTIONS.map(opt => (
            <button key={opt.key} onClick={() => setSortMode(opt.key)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${sortMode === opt.key ? "bg-blue-50 text-blue-700 border-blue-200 font-medium" : "bg-white text-gray-500 border-gray-200 hover:border-gray-300"}`}>
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-4">
          {sorted.map(t => <TurmaCard key={t.id} turma={t} onUpdate={handleUpdate} />)}
        </div>

        <p className="text-center text-xs text-gray-400 mt-8">Instituto ESPE — Coordenação Comercial</p>
      </div>
    </div>
  );
}
