import { useState } from "react";
import { RefreshCw, Calendar, TrendingUp, TrendingDown, AlertTriangle, Info, CheckCircle, User } from "lucide-react";
import { diasRestantes, getPct, getStatus, getProjecao, getAlerta, STATUS_COR } from "../lib/utils";
import { VENDEDORES, COR_VENDEDOR } from "../lib/data";

export function TurmaCard({ turma, onUpdate }) {
  const [inputAlunos, setInputAlunos] = useState(turma.alunos);
  const [inputObs, setInputObs] = useState(turma.obs);
  const [inputResp, setInputResp] = useState(turma.resp);

  const dias = diasRestantes(turma.inicio);
  const pct = getPct(turma.alunos, turma.meta);
  const faltam = Math.max(0, turma.meta - turma.alunos);
  const status = getStatus(pct, dias);
  const { proj, pctProj } = getProjecao(turma.alunos, turma.meta, dias);
  const alerta = getAlerta(pct, dias, faltam);
  const cores = STATUS_COR[status];
  const corVend = COR_VENDEDOR[turma.resp] || COR_VENDEDOR["(sem responsável)"];
  const dataInicio = new Date(turma.inicio + "T00:00:00").toLocaleDateString("pt-BR");

  function handleAtualizar() {
    const val = parseInt(inputAlunos);
    if (!isNaN(val) && val >= 0) {
      onUpdate(turma.id, val, inputObs, inputResp);
    }
  }

  const AlertIcon = alerta.tipo === "urgente" ? AlertTriangle : alerta.tipo === "atencao" ? Info : CheckCircle;
  const alertaCls = alerta.tipo === "urgente"
    ? "bg-red-50 text-red-700 border border-red-200"
    : alerta.tipo === "atencao"
    ? "bg-amber-50 text-amber-700 border border-amber-200"
    : "bg-emerald-50 text-emerald-700 border border-emerald-200";

  const ProjIcon = pctProj >= 100 ? TrendingUp : TrendingDown;
  const projCls = pctProj >= 100 ? "bg-emerald-50 text-emerald-700"
    : pctProj >= 70 ? "bg-amber-50 text-amber-700"
    : "bg-red-50 text-red-700";

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm" style={{ borderLeftWidth: 4, borderLeftColor: cores.borda }}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="text-sm font-medium text-gray-900 leading-snug flex-1">{turma.nome}</h3>
        <div className="flex gap-2 items-center flex-shrink-0 flex-wrap justify-end">
          <span className={`text-xs px-2 py-1 rounded-full font-medium flex items-center gap-1 ${dias <= 15 ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-600"}`}>
            <Calendar size={11} />{dias}d
          </span>
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${cores.badge}`}>{cores.label}</span>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-3">
        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, pct)}%`, backgroundColor: cores.barra }} />
        </div>
        <span className="text-sm font-medium text-gray-800 min-w-[36px] text-right">{pct}%</span>
      </div>

      <div className="flex flex-wrap gap-4 mb-3 text-xs text-gray-500">
        <span>Alunos: <strong className="text-gray-800">{turma.alunos}</strong></span>
        <span>Meta: <strong className="text-gray-800">{turma.meta}</strong></span>
        <span>Faltam: <strong className="text-gray-800">{faltam}</strong></span>
        <span>Início: <strong className="text-gray-800">{dataInicio}</strong></span>
      </div>

      {turma.alunos > 0 && (
        <div className={`flex items-center gap-2 text-xs rounded-lg px-3 py-2 mb-3 ${projCls}`}>
          <ProjIcon size={13} />
          <span>Projeção: <strong>{proj} alunos ({pctProj}%)</strong>
            {pctProj >= 100 ? " — vai fechar no ritmo atual" : pctProj >= 70 ? " — precisa acelerar" : " — ritmo insuficiente"}
          </span>
        </div>
      )}

      <div className={`flex items-start gap-2 text-xs rounded-lg px-3 py-2 mb-3 ${alertaCls}`}>
        <AlertIcon size={13} className="mt-0.5 flex-shrink-0" />
        <span>{alerta.msg}</span>
      </div>

      {turma.resp !== "(sem responsável)" && (
        <div className="mb-3">
          <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full" style={{ backgroundColor: corVend.bg, color: corVend.text }}>
            <User size={11} />{turma.resp}
          </span>
        </div>
      )}

      {turma.obs && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 mb-3 text-xs text-gray-600 italic">
          "{turma.obs}"
        </div>
      )}

      {turma.historico && turma.historico.length > 0 && (
        <div className="text-xs text-gray-400 mb-3 flex flex-wrap gap-2">
          {turma.historico.map((h, i) => <span key={i}>{h.data}: {h.de}→{h.para}</span>)}
        </div>
      )}

      <div className="border-t border-gray-100 pt-3 flex flex-wrap gap-3 items-end">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-gray-400">Matrículas</label>
          <input type="number" min={0} max={999} value={inputAlunos} onChange={e => setInputAlunos(e.target.value)}
            className="w-20 text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-200" />
        </div>
        <div className="flex flex-col gap-1" style={{ minWidth: 160 }}>
          <label className="text-xs text-gray-400">Responsável</label>
          <select value={inputResp} onChange={e => setInputResp(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-200">
            {VENDEDORES.map(v => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1 flex-1" style={{ minWidth: 180 }}>
          <label className="text-xs text-gray-400">Observação / ação em andamento</label>
          <textarea value={inputObs} onChange={e => setInputObs(e.target.value)}
            placeholder="Ex: disparamos e-mail para 500 leads hoje..." rows={2}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-gray-900 resize-none focus:outline-none focus:ring-2 focus:ring-blue-200" />
        </div>
        <button onClick={handleAtualizar}
          className="flex items-center gap-1.5 text-sm px-3 py-2 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors font-medium">
          <RefreshCw size={13} />Atualizar
        </button>
      </div>
    </div>
  );
}
