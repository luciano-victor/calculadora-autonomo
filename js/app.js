/* Interface: lê os campos, chama o motor e desenha o resultado. Nenhuma regra tributária fica aqui. */
(function () {
  'use strict';
  const P = window.PARAMETROS, M = window.Motor;
  const $ = (id) => document.getElementById(id);
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const CAMARA = 'https://www2.camara.leg.br/legin/fed/';
  const LEIS = [
    ['INSS do consultor', 'Lei nº 8.212/1991, arts. 21, 28 e 30, § 4º, e Lei nº 10.666/2003, art. 4º: 11% retidos pelo contratante, até o teto.', CAMARA + 'lei/2003/lei-10666-8-maio-2003-496649-normaatualizada-pl.html'],
    ['INSS patronal', 'Lei nº 8.212/1991, arts. 15 e 22, III: 20% sobre o total pago, sem teto. Órgão público é equiparado a empresa.', CAMARA + 'lei/1991/lei-8212-24-julho-1991-363647-normaatualizada-pl.html'],
    ['Imposto de renda na fonte', 'Lei nº 7.713/1988, art. 7º, e Lei nº 9.250/1995, arts. 3º-A e 4º: tabela progressiva, deduções, desconto simplificado e a redução criada pela Lei nº 15.270/2025.', 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026'],
    ['Dispensa de retenção', 'Lei nº 9.430/1996, art. 67: não se retém imposto de renda de até R$ 10,00.', CAMARA + 'lei/1996/lei-9430-27-dezembro-1996-367738-normaatualizada-pl.html'],
    ['ISS', 'Lei Complementar nº 116/2003, arts. 6º a 8º-A: alíquota entre 2% e 5% sobre o preço do serviço. A taxa anual vem do Decreto-Lei nº 406/1968, art. 9º, § 1º, e da lei de cada município.', CAMARA + 'leicom/2003/leicomplementar-116-31-julho-2003-492028-normaatualizada-pl.html'],
    ['CBS e IBS', 'Lei Complementar nº 214/2025, arts. 12, 21, 26, 127, 343 a 348, 372, 472 e 473: incidência, base, redução de 30% e compras públicas.', CAMARA + 'leicom/2025/leicomplementar-214-16-janeiro-2025-796905-normaatualizada-pl.html'],
    ['Alíquota da CBS em 2027', 'Resolução do Senado Federal nº 61/2026: referência de 10,5% e redutor de 39,7% nas compras públicas.', CAMARA + 'ressen/2026/resolucao-61-10-dezembro-2026-800467-publicacaooriginal-182479-pl.html']
  ];
  const PERFIL = {
    conselho: 'Administradores, advogados, arquitetos, contadores, economistas, engenheiros, estatísticos e outras da lista do art. 127 da Lei Complementar nº 214/2025, em serviço ligado à habilitação.',
    geral: 'Para quem não está na lista de profissões com redução.',
    naoContribuinte: 'Receita anual inferior a R$ 55 mil e atividade permitida ao MEI. Contadores, advogados e consultorias em geral não se enquadram, seja qual for o faturamento.'
  };

  /* ---------- Formatação ---------- */
  const milhar = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const numero = (c) => { const s = String(c < 0n ? -c : c).padStart(3, '0'); return milhar(s.slice(0, -2)) + ',' + s.slice(-2); };
  const reais = (c) => (c < 0n ? '-' : '') + 'R$\u00a0' + numero(c);
  const pct = (texto) => String(texto).replace('.', ',') + '%';
  const aliquota4 = (a) => pct((Number(a) / 10000).toFixed(4).replace(/0{1,2}$/, ''));
  const lerMoeda = (id) => BigInt($(id).value.replace(/\D/g, '') || '0');
  const lerInteiro = (id, padrao, menor, maior) => {
    const n = parseInt($(id).value, 10);
    return Number.isNaN(n) ? padrao : Math.min(maior, Math.max(menor, n));
  };
  const lerHoras = () => { const n = parseFloat($('horas').value); return n > 0 ? BigInt(Math.round(n * 100)) : 0n; }; // em centésimos
  const textoHoras = (h) => String(Number(h) / 100).replace('.', ',') + (h === 100n ? ' hora' : ' horas');
  const cel = (tag, texto, filhos) => { const x = document.createElement(tag); if (texto != null) x.textContent = texto; (filhos || []).forEach((f) => x.append(f)); return x; };

  /* ---------- Leitura do formulário ---------- */
  const marcado = (nome) => document.querySelector('input[name=' + nome + ']:checked').value;
  function lerEntrada() {
    const modo = marcado('iss');
    const iss = modo === 'fixo' ? { modo, anual: lerMoeda('issAnual'), meses: lerInteiro('issMeses', 12, 1, 12) }
      : modo === 'percentual' ? { modo, aliquota: lerMoeda('issAliquota') * 10000n } : { modo };
    return {
      competencia: $('competencia').value, contratante: $('contratante').value, perfilConsumo: $('perfilConsumo').value,
      dependentes: lerInteiro('dependentes', 0, 0, 20), pensao: lerMoeda('pensao'), baseInssOutrasFontes: lerMoeda('outrasFontes'),
      jaPagoNoMes: lerMoeda('jaPago'), teto: lerMoeda('teto') || null, iss
    };
  }

  /* ---------- Desenho ---------- */
  function linhas(alvo, dados) {
    alvo.replaceChildren(...dados.filter(Boolean).map(([nome, nota, valor, soma]) => {
      const primeira = cel('td', nome);
      if (nota) primeira.append(cel('small', nota));
      const tr = cel('tr', null, [primeira, cel('td', valor)]);
      if (soma) tr.className = 'soma';
      return tr;
    }));
  }

  function notaIrrf(r, e) {
    const i = r.irrf, partes = [];
    partes.push(i.usaSimplificado
      ? 'Base ' + reais(i.base) + ', com o desconto simplificado de ' + reais(i.deducao) + ', mais vantajoso que as deduções legais.'
      : 'Base ' + reais(i.base) + ', após deduções de ' + reais(i.deducao) + ' (INSS' + (e.dependentes ? ', dependentes' : '') + (e.pensao ? ', pensão' : '') + ').');
    if (i.tabela > 0n) partes.push(pct(i.faixa.aliquota) + ' menos ' + reais(M.centavos(i.faixa.deduzir)) + ' = ' + reais(i.tabela) + '.');
    if (i.reducao > 0n) partes.push('Redução da Lei nº 15.270/2025: ' + reais(i.reducao) + '.');
    if (i.dispensado) partes.push('Retenção dispensada, por não passar de R$ 10,00.');
    if (e.jaPagoNoMes > 0n) partes.push('Cálculo sobre a soma do mês, menos ' + reais(i.retidoAntes) + ' já retidos.');
    return partes.join(' ');
  }

  /* "R$ 100,00 por hora x 160 horas", ou "cerca de" quando o mês não é múltiplo exato da hora. */
  function contaDaHora(valorMensal, valorHora, horas) {
    const exato = M.mensalDeHoras(valorHora, horas) === valorMensal;
    return (exato ? '' : 'Cerca de ') + reais(valorHora) + ' por hora × ' + textoHoras(horas);
  }

  function desenharHoras(r, e, h, sentido, alvo) {
    $('equivalencia').hidden = $('conta').hidden = !h;
    if (!h) return;
    const hora = (mensal) => M.porHora(mensal, h.horas), meses = BigInt(h.meses);
    const brutoHora = h.brutoHora || hora(r.bruto), patronalHora = hora(r.patronal);
    const principal = sentido === 'liquido' ? r.bruto : r.liquidoFinal;
    $('conta').textContent = contaDaHora(principal, sentido === 'liquido' ? brutoHora : hora(r.liquidoFinal), h.horas);
    const dados = [
      ['Valor bruto do consultor', brutoHora, r.bruto],
      ['INSS patronal', patronalHora, r.patronal],
      ['Valor total do gasto', brutoHora + patronalHora, r.gastoTotal, true],
      r.consumo.total > 0n && ['Gasto total com CBS e IBS', hora(r.custoContratante), r.custoContratante],
      ['Líquido que fica com você', hora(r.liquidoFinal), r.liquidoFinal]
    ].filter(Boolean);
    const titulo = cel('tr', null, ['Em R$', 'Hora', 'Mês', h.meses === 1 ? '1 mês' : h.meses + ' meses'].map((t) => { const x = cel('th', t); x.scope = 'col'; return x; }));
    $('tabelaHoras').replaceChildren(titulo, ...dados.map(([nome, vHora, vMes, soma]) => {
      const tr = cel('tr', null, [cel('td', nome), cel('td', numero(vHora)), cel('td', numero(vMes)), cel('td', numero(vMes * meses))]);
      if (soma) tr.className = 'soma';
      return tr;
    }));
    const [ano, mes] = e.competencia.split('-').map(Number), ultimoMes = ano * 12 + mes - 1 + h.meses - 1;
    const futura = !r.vigencia.consumo.cobrado && e.perfilConsumo !== 'naoContribuinte'
      && P.vigencias.find((x) => { const [a, m] = x.inicio.split('-').map(Number); return x.consumo.cobrado && a * 12 + m - 1 <= ultimoMes && x.inicio > e.competencia; });
    const sobra = sentido === 'liquido' ? r.liquidoFinal - alvo : 0n;
    $('notaHoras').textContent = (sobra > 0n ? 'O bruto da hora foi arredondado para cima, ao centavo, para garantir o líquido. Por isso sobram ' + reais(sobra) + ' no mês. ' : '')
      + 'Os valores por hora são arredondados. O total do contrato repete o mês calculado, com as mesmas horas e regras.'
      + (futura ? ' O contrato avança sobre ' + futura.inicio.slice(0, 4) + ', quando CBS e IBS passam a ser cobrados: eles não estão neste total.' : '');
  }

  function desenhar(r, e, sentido, h) {
    const v = r.vigencia, a = r.consumo.aliquotas, temFixo = e.iss.modo === 'fixo' && r.provisaoIss > 0n;
    $('rotuloPrincipal').textContent = sentido === 'liquido' ? 'Valor bruto do consultor' : 'Líquido que fica com você';
    $('principal').textContent = reais(sentido === 'liquido' ? r.bruto : r.liquidoFinal);

    // Primeiro o gasto do contratante, parcela a parcela; depois o que chega ao consultor.
    const trio = [];
    if (sentido === 'bruto') trio.push(['Valor bruto do consultor', 'Honorário, antes das retenções', r.bruto]);
    trio.push(['INSS patronal', pct(v.inss.patronal) + ' sobre o bruto, pago à parte pelo contratante', r.patronal]);
    trio.push(['Valor total do gasto', 'Honorário bruto + INSS patronal', r.gastoTotal, true]);
    if (r.consumo.total > 0n) trio.push(['Gasto total com CBS e IBS', 'Acrescenta ' + reais(r.consumo.total) + ' de CBS e IBS', r.custoContratante]);
    if (sentido === 'liquido') trio.push(['Líquido que fica com você', temFixo ? 'Já separada a parcela mensal do ISS' : '', r.liquidoFinal]);
    if (r.consumo.total > 0n) trio.push(['Valor da nota', 'Bruto mais CBS e IBS', r.bruto + r.consumo.total]);
    trio.push(['Depósito na sua conta', r.consumo.total > 0n ? 'Inclui ' + reais(r.consumo.total) + ' de CBS e IBS, que você recolhe' : temFixo ? 'Inclui ' + reais(r.provisaoIss) + ' para o ISS anual' : 'Após as retenções', r.deposito]);
    $('trio').replaceChildren(...trio.map(([t, s, val, soma]) => {
      const d = cel('div', null, [cel('dt', t, s ? [cel('small', s)] : []), cel('dd', reais(val))]);
      if (soma) d.className = 'soma';
      return d;
    }));

    const partes = [['Líquido do consultor', r.liquidoFinal], ['INSS patronal', r.patronal], ['INSS retido', r.inss.valor], ['Imposto de renda', r.irrf.valor],
      ['ISS', r.issRetido + r.provisaoIss], ['CBS e IBS', r.consumo.total]].filter((x) => x[1] > 0n);
    $('barras').replaceChildren(...partes.map(([t, val]) => {
      const p = Number(val * 10000n / r.custoContratante) / 100, b = cel('b'); b.style.width = p + '%';
      const d = cel('div', null, [cel('span', t), cel('span', reais(val) + ' (' + p.toFixed(1).replace('.', ',') + '%)'), cel('i', null, [b])]); d.className = 'barra';
      return d;
    }));

    linhas($('tabelaLiquido'), [
      ['Valor bruto', h ? contaDaHora(r.bruto, h.brutoHora || M.porHora(r.bruto, h.horas), h.horas) + '.' : '', reais(r.bruto)],
      ['INSS retido', pct(v.inss.segurado) + ' sobre ' + reais(r.inss.base) + (r.inss.noTeto ? ', limitado ao teto.' : '.'), '- ' + reais(r.inss.valor)],
      ['Imposto de renda retido', notaIrrf(r, e), '- ' + reais(r.irrf.valor)],
      e.iss.modo === 'percentual' && ['ISS retido', pct((Number(e.iss.aliquota) / 1e6).toFixed(2)) + ' sobre o valor bruto.', '- ' + reais(r.issRetido)],
      temFixo && ['Honorário recebido', 'Valor depois das retenções.', reais(r.honorarioRecebido)],
      temFixo && ['Parcela mensal do ISS', reais(e.iss.anual) + ' dividido por ' + e.iss.meses + '. Reserve para pagar a taxa.', '- ' + reais(r.provisaoIss)],
      ['Líquido que fica com você', '', reais(r.liquidoFinal), true]
    ]);

    const publico = e.contratante !== 'outro', c = v.consumo;
    const semConsumo = !c.cobrado ? 'Em 2026 o recolhimento é dispensado a quem cumpre as obrigações acessórias.' : 'Não contribuinte.';
    const notaCbs = a && 'Alíquota efetiva de ' + aliquota4(a.cbs) + ' sobre ' + reais(r.consumo.base) + '. Parte de ' + pct(c.cbs) +
      (e.perfilConsumo === 'conselho' ? ', com redução de ' + pct(c.reducaoConselho) + ' da profissão' : '') +
      (publico ? (e.perfilConsumo === 'conselho' ? ' e' : ', com') + ' redutor de ' + pct(c.redutorCompraPublica) + ' de compra pública' : '') +
      (e.contratante === 'uniao' ? ', somada ao IBS, que neste caso vai para a União' : '') + '.';
    const ibs = r.consumo.ibsEstadual + r.consumo.ibsMunicipal;
    const quemFica = { estado: ' Vai todo para o Estado contratante.', municipio: ' Vai todo para o município contratante.', outro: ' Metade do Estado, metade do município.', uniao: '' }[e.contratante];
    linhas($('tabelaCusto'), [
      ['Valor bruto do consultor', '', reais(r.bruto)],
      ['INSS patronal', pct(v.inss.patronal) + ' sobre o valor bruto, sem teto.', '+ ' + reais(r.patronal)],
      !a && ['CBS e IBS', semConsumo, reais(0n)],
      ['Valor total do gasto', 'Honorário bruto + INSS patronal.', reais(r.gastoTotal), true],
      a && ['CBS', notaCbs, '+ ' + reais(r.consumo.cbs)],
      a && e.contratante !== 'uniao' && ['IBS', 'Alíquota efetiva de ' + aliquota4(a.ibsEstadual + a.ibsMunicipal) + '.' + quemFica, '+ ' + reais(ibs)],
      a && ['Gasto total com CBS e IBS', '', reais(r.custoContratante), true]
    ]);

    const avisos = [];
    if (e.teto === M.centavos(v.inss.teto) || e.teto === null) avisos.push(...v.provisorios);
    if (r.abaixoDoMinimo) avisos.push('Sua remuneração no mês fica abaixo do salário mínimo de ' + reais(M.centavos(v.inss.salarioMinimo)) + '. Você precisa complementar a contribuição ao INSS para o mês contar (Lei nº 10.666/2003, art. 5º).');
    if (e.iss.modo === 'percentual' && (e.iss.aliquota < 2000000n || e.iss.aliquota > 5000000n)) avisos.push('A alíquota de ISS deve ficar entre 2% e 5% (Lei Complementar nº 116/2003). Confira o valor informado.');
    $('avisos').replaceChildren(...avisos.map((t) => cel('p', t)));
  }

  /* ---------- Ciclo ---------- */
  let ultimo = null;
  function atualizar() {
    const sentido = marcado('sentido'), iss = marcado('iss'), e = lerEntrada();
    const cobrado = M.vigencia(P, e.competencia).consumo.cobrado, porHora = marcado('base') === 'hora', horas = lerHoras();
    $('rotuloValor').textContent = sentido === 'liquido' ? 'Honorário líquido ' + (porHora ? 'por hora' : 'mensal') + ' desejado'
      : porHora ? 'Valor bruto por hora' : 'Valor mensal do contrato';
    $('blocoHoras').hidden = $('ajudaHoras').hidden = !porHora;
    $('linhaPreco').hidden = sentido === 'liquido' || !cobrado || e.perfilConsumo === 'naoContribuinte';
    $('blocoIssFixo').hidden = $('ajudaMeses').hidden = iss !== 'fixo';
    $('blocoIssPercentual').hidden = iss !== 'percentual';
    $('ajudaPerfil').textContent = PERFIL[e.perfilConsumo];

    const digitado = lerMoeda('valor'), horasOk = !porHora || (horas > 0n && horas <= 74400n);
    const valor = porHora ? M.mensalDeHoras(digitado, horas) : digitado; // daqui em diante, tudo é mensal
    const grande = valor > 100000000000n;
    const ok = horasOk && valor > 0n && !grande && (iss !== 'percentual' || e.iss.aliquota <= 10000000n);
    $('painel').hidden = $('memoria').hidden = !ok; $('mensagem').hidden = ok; ultimo = null;
    if (!ok) {
      $('avisos').replaceChildren();
      $('mensagem').textContent = !horasOk ? 'Informe quantas horas serão trabalhadas no mês, até 744.' : grande ? 'O valor informado é alto demais para um honorário mensal. Confira os dígitos.' : valor > 0n ? 'A alíquota de ISS não passa de 5%. Confira o valor informado.' : 'Informe um valor para ver o cálculo.';
      return;
    }
    const comConsumo = !$('linhaPreco').hidden && $('precoComConsumo').checked;
    const h = porHora ? { horas, meses: lerInteiro('mesesContrato', 1, 1, 120), brutoHora: sentido === 'liquido' ? M.brutoHoraParaLiquido(valor, horas, e, P) : comConsumo ? null : digitado } : null;
    const bruto = h && h.brutoHora ? M.mensalDeHoras(h.brutoHora, horas) : sentido === 'liquido' ? M.brutoParaLiquido(valor, e, P)
      : comConsumo ? M.brutoDePrecoComConsumo(valor, e, P) : valor;
    ultimo = { r: M.calcular(bruto, e, P), e, h };
    desenhar(ultimo.r, e, sentido, h);
    desenharHoras(ultimo.r, e, h, sentido, valor);
    guardar();
  }

  function resumo() {
    const texto = (id) => [...$(id).rows].map((tr) => tr.cells[0].firstChild.textContent + ': ' + tr.cells[1].textContent.replace(/\u00a0/g, ' ')).join('\n');
    const [ano, mes] = ultimo.e.competencia.split('-');
    const horas = ultimo.h ? ['', ...[...$('tabelaHoras').rows].slice(1).map((tr) => { const c = [...tr.cells].map((x) => x.textContent); return c[0] + ': R$ ' + c[1] + ' por hora, R$ ' + c[2] + ' no mês (' + textoHoras(ultimo.h.horas) + '), R$ ' + c[3] + ' em ' + $('tabelaHoras').rows[0].cells[3].textContent; })] : [];
    return ['Honorários de consultor individual, ' + MESES[mes - 1] + ' de ' + ano, ...horas, '', texto('tabelaLiquido'), '', texto('tabelaCusto'), '', 'Simulação informativa. Calculadora para autônomo, Luciano Victor.'].join('\n');
  }

  /* Os campos sobrevivem a um recarregamento da página, só nesta aba. */
  const campos = [...$('formulario').querySelectorAll('input,select')];
  const caixa = (c) => c.type === 'radio' || c.type === 'checkbox';
  function guardar() { try { sessionStorage.setItem('calculadora', JSON.stringify(campos.map((c) => [c.id, caixa(c) ? c.checked : c.value]))); } catch (_) { /* sem armazenamento */ } }
  function recuperar() {
    try { (JSON.parse(sessionStorage.getItem('calculadora')) || []).forEach(([id, x]) => { const c = $(id); if (c) { if (caixa(c)) c.checked = x; else c.value = x; } }); } catch (_) { /* sem armazenamento */ }
  }
  const tetoLegal = () => numero(M.centavos(M.vigencia(P, $('competencia').value).inss.teto));

  /* ---------- Início ---------- */
  for (const v of P.vigencias) {
    const ano = v.inicio.slice(0, 4), grupo = document.createElement('optgroup'); grupo.label = ano;
    for (let m = +v.inicio.slice(5); m <= +v.fim.slice(5); m++) grupo.append(new Option(MESES[m - 1] + ' de ' + ano, ano + '-' + String(m).padStart(2, '0')));
    $('competencia').append(grupo);
  }
  const hoje = new Date(), atual = hoje.getFullYear() + '-' + String(hoje.getMonth() + 1).padStart(2, '0');
  const opcoes = [...$('competencia').options].map((o) => o.value);
  function competenciaInicial() { $('competencia').value = opcoes.includes(atual) ? atual : atual < opcoes[0] ? opcoes[0] : opcoes[opcoes.length - 1]; $('teto').value = tetoLegal(); }
  competenciaInicial();
  $('leis').replaceChildren(...LEIS.map(([t, d, u]) => { const l = cel('a', 'Ver o texto'); l.href = u; l.target = '_blank'; l.rel = 'noopener'; return cel('li', null, [cel('strong', t + '. '), d + ' ', l]); }));
  const [ano, mes, dia] = P.atualizadoEm.split('-');
  $('atualizado').textContent = +dia + ' de ' + MESES[mes - 1] + ' de ' + ano;

  $('formulario').addEventListener('input', (ev) => {
    const c = ev.target;
    if (c.dataset.moeda !== undefined) { const d = c.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 15); c.value = d ? numero(BigInt(d)) : ''; }
    if (c.name === 'base' && lerHoras() > 0n) { // troca a unidade sem mudar o honorário informado
      const v = lerMoeda('valor'), novo = c.value === 'hora' ? M.porHora(v, lerHoras()) : M.mensalDeHoras(v, lerHoras());
      $('valor').value = novo > 0n ? numero(novo) : '';
    }
    if (c.id === 'competencia') $('teto').value = tetoLegal();
    atualizar();
  });
  $('formulario').addEventListener('submit', (ev) => ev.preventDefault());
  $('limpar').addEventListener('click', () => { $('formulario').reset(); $('valor').value = ''; competenciaInicial(); atualizar(); guardar(); $('valor').focus(); });
  $('copiar').addEventListener('click', async () => {
    const b = $('copiar'); let certo = false;
    try { await navigator.clipboard.writeText(resumo()); certo = true; } catch (_) {
      const t = document.createElement('textarea'); t.value = resumo(); document.body.append(t); t.select();
      try { certo = document.execCommand('copy'); } catch (_) { /* bloqueado */ } t.remove();
    }
    b.textContent = certo ? 'Resumo copiado' : 'Não foi possível copiar'; setTimeout(() => { b.textContent = 'Copiar resumo'; }, 2200);
  });
  recuperar();
  atualizar();
})();
