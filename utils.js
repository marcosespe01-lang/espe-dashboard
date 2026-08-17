export function diasRestantes(dataStr) {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const d = new Date(dataStr + "T00:00:00");
  d.setHours(0, 0, 0, 0);
  return Math.ceil((d - hoje) / (1000 * 60 * 60 * 24));
}

export function getPct(alunos, meta) {
  return Math.round((alunos / meta) * 100);
}

export function getStatus(pct, dias) {
  if (pct >= 90) return "verde";
  if ((dias <= 15 && pct < 70) || dias <= 7) return "critico";
  if (dias <= 30 && pct < 60) return "vermelho";
  if (pct < 50) return "vermelho";
  return "amarelo";
}

export function getProjecao(alunos, meta, dias) {
  const diasDecorridos = Math.max(1, 30 - dias);
  const ritmo = alunos / diasDecorridos;
  const proj = Math.round(alunos + ritmo * dias);
  const pctProj = Math.round((proj / meta) * 100);
  return { proj, pctProj };
}

export function getAlerta(pct, dias, faltam) {
  if (dias <= 7) return { tipo: "urgente", msg: `Início em ${dias} dia${dias > 1 ? "s" : ""}! Matrículas urgentes.` };
  if (dias <= 15 && pct < 70) return { tipo: "urgente", msg: `Apenas ${dias} dias para o início — intensifique as ações agora.` };
  if (pct < 20) return { tipo: "urgente", msg: `Captação crítica: apenas ${pct}% da meta atingida.` };
  if (pct < 50) return { tipo: "atencao", msg: `Abaixo de 50% da meta. Acione estratégias de reforço.` };
  if (pct < 80) return { tipo: "atencao", msg: `No caminho, mas faltam ${faltam} matrícula${faltam > 1 ? "s" : ""}.` };
  return { tipo: "ok", msg: `Ótima evolução! Faltam apenas ${faltam} para fechar.` };
}

export function getUrgScore(t) {
  const pct = getPct(t.alunos, t.meta);
  const d = diasRestantes(t.inicio);
  const status = getStatus(pct, d);
  const s = { critico: 0, vermelho: 1, amarelo: 2, verde: 3 }[status];
  return s * 1000 + d;
}

export const STATUS_COR = {
  verde:    { barra: "#1D9E75", borda: "#1D9E75", badge: "bg-emerald-100 text-emerald-800", label: "No caminho" },
  amarelo:  { barra: "#BA7517", borda: "#BA7517", badge: "bg-amber-100 text-amber-800",    label: "Em andamento" },
  vermelho: { barra: "#E24B4A", borda: "#E24B4A", badge: "bg-red-100 text-red-700",        label: "Atenção" },
  critico:  { barra: "#A32D2D", borda: "#A32D2D", badge: "bg-red-900 text-red-100",        label: "Crítico" },
};
