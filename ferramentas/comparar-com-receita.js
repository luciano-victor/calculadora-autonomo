/* Compara CBS e IBS do motor com a calculadora oficial da Receita Federal, em execução local.
 * Uso: node ferramentas/comparar-com-receita.js [endereço]
 * Requer https://github.com/ReceitaFederal/calculadora-rtc-regime-regular no perfil offline, com o
 * redutor de compra governamental de 2027 ajustado para 39,7 no banco local (ver docs/validacao.md). */
'use strict';
const M = require('../js/motor.js');
const P = JSON.parse(JSON.stringify(require('../js/parametros.js')));
const URL_API = (process.argv[2] || 'http://localhost:8080/api') + '/calculadora/regime-geral';
P.vigencias[1].consumo.redutorAlcancaIbs = true; // a calculadora oficial aplica o redutor também ao IBS

async function oficial(base, ente, conselho) {
  const c = P.vigencias[1].consumo;
  const corpo = {
    id: 'comparacao', versao: '1.0.0', dhFatoGerador: '2027-03-10T10:00:00-03:00', municipio: 3205309, uf: 'ES',
    itens: [{
      numero: 1, nbs: '114011200', cst: conselho ? '200' : '000', cClassTrib: conselho ? '200052' : '000001', baseCalculo: base,
      aliquotasNominais: { cbs: +c.cbs, ibsEstadual: +c.ibsEstadual, ibsMunicipal: +c.ibsMunicipal }
    }]
  };
  if (ente) corpo.gCompraGov = { tpEnteGov: ente, tpOperGov: 1 };
  const r = await fetch(URL_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  const j = await r.json();
  if (!r.ok) throw new Error(JSON.stringify(j).slice(0, 600));
  const g = j.objetos[0].tribCalc.IBSCBS.gIBSCBS;
  return [g.gCBS.vCBS, g.gIBSUF.vIBSUF, g.gIBSMun.vIBSMun].map((x) => M.centavos(x));
}

(async () => {
  const entes = { uniao: 1, estado: 2, municipio: 4, outro: null };
  let n = 0, dif = 0, s = 20261222;
  const sorteio = (k) => (s = (s * 1103515245 + 12345) % 2147483648) % k;
  for (const [contratante, codigo] of Object.entries(entes)) for (const perfilConsumo of ['conselho', 'geral']) for (let i = 0; i < 100; i++) {
    const centavos = 100000 + sorteio(4000000);
    const a = await oficial(centavos / 100, codigo, perfilConsumo === 'conselho');
    const c = M.calcular(BigInt(centavos), { competencia: '2027-03', contratante, perfilConsumo }, P).consumo;
    const b = [c.cbs, c.ibsEstadual, c.ibsMunicipal];
    n++;
    if (a.some((x, k) => x !== b[k])) { if (dif++ < 5) console.log('DIFERENÇA', contratante, perfilConsumo, centavos, 'oficial', a, 'motor', b); }
  }
  console.log(`${n} operações comparadas, ${dif} com diferença`);
  process.exitCode = dif ? 1 : 0;
})().catch((e) => { console.error(e.message); process.exitCode = 2; });
