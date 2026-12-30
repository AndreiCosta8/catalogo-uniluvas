// Funcionamento do catálogo. Os dados dos produtos ficam em produtos.js.
{
const SITE = 'https://andreicosta8.github.io/catalogo-uniluvas/', ZAP = '5594991286367';
const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const simples = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const prod = id => PRODUTOS.find(p => p.id === id);
const caPonto = ca => ca.replace(/(\d{2})(\d{3})/, '$1.$2');
const zap = (texto, n = ZAP) => `https://wa.me/${n}?text=${encodeURIComponent(texto)}`;
// medição de visitas (medir.js): só envia se a pessoa aceitou
const medir = (nome, dados) => window.medir?.(nome, dados);
const itemGa = (id, qtd = 1) => ({ item_id: id, item_name: prod(id).nome, item_category: LINHAS[prod(id).linha], quantity: qtd });
const ver = id => `<button data-ver="${id}">${prod(id).nome}</button>`;

const RISCOS = [
  { id: 'solda', nome: 'Solda', img: 'maxsolder', dica: () => `Para <b>solda pesada</b>, comece pela ${ver('maxsolder')}. O blusão e a calça protegem o corpo dos respingos. Na linha convencional, o ${ver('kitsoldador')} veste o soldador do corpo à mão.` },
  { id: 'temperatura', nome: 'Alta temperatura', img: 'extremesolder', dica: () => `Para <b>fornos e fundição</b>, a indicada é a ${ver('extremesolder')}. Se é só calor de contato até 250 °C, veja também ${ver('maxdefender')}, ${ver('mastercutflex')} e ${ver('maxgrip')}. A ${ver('petroleiraraspa')} e a ${ver('raspapunho15')} têm nível 4 para metal fundido na EN 407, mas não são aprovadas para solda.` },
  { id: 'corte', nome: 'Corte', img: 'mastercutflex', dica: () => `Corte com precisão: ${ver('mastercutflex')}. Corte com risco de pancada: ${ver('totalpower')}. No corte de correias, a ${ver('gripdefender')} vai na mão que segura a faca e a ${ver('maxdefender')}, na mão de apoio. Na linha convencional, a ${ver('hpcutgrip')} é nível E e a ${ver('hpcut')} é nível D.` },
  { id: 'impacto', nome: 'Impacto', img: 'totalpower', dica: () => `Impacto severo com corte: ${ver('totalpower')}, nível 3 na ANSI/ISEA 138. Para o dia a dia, a ${ver('lightpower')} é nível 2. Na linha convencional: ${ver('powertech')} e ${ver('powertechr')}, com reforço duplo na palma.` },
  { id: 'arco', nome: 'Arco elétrico', img: 'arctatil', dica: () => `<b>Estas luvas não isolam contra choque.</b> Escolha pela energia incidente do estudo da instalação: ${ver('cleanblack')} 8,3, ${ver('arctatil')} 25 e ${ver('arctatilcobertura')} 45 cal/cm². A Cobertura vai por cima da luva isolante de borracha.` },
  { id: 'quimico', nome: 'Químico e óleo', img: 'maxgrip', dica: () => `Mãos: ${ver('maxgrip')} para óleos e graxas, ${ver('lightchemical')} para produtos químicos. Corpo: ${ver('proshield50')} e ${ver('tyvek500')} para partículas e respingos limitados, e ${ver('tychem2000termosselado')} para jatos de líquido. Confira na ficha as letras e os tipos ensaiados.` },
  { id: 'geral', nome: 'Uso geral', soAba: true, dica: () => `Para manuseio, montagem e logística. A pigmentada segura melhor a peça lisa: ${ver('algodaopigmentadabranca')} ou ${ver('algodaopigmentadapreta')}.` }
];
const LINHAS = { todas: 'Todas', top: 'Top de linha', convencional: 'Linha convencional' };
const textoCa = p => p.ca ? `CA ${p.ca}` : `CAs ${[...new Set(p.kit.map(i => prod(i).ca))].join(', ')}`;
const nomeRisco = id => RISCOS.find(r => r.id === id).nome;

let risco = 'todos', linha = 'todas', termo = '', comparar = [], lista = [];
try { lista = (JSON.parse(localStorage.getItem('uniluvas-lista')) || []).filter(i => prod(i.id)); } catch {}

function normaChave(p) {
  if (p.arco) return `ATPV ${p.arco.atpv} cal/cm²<br>Não isola choque`;
  if (p.en388) return `EN 388 ${p.en388}${p.en407 ? `<br>EN 407 ${p.en407}` : ''}`;
  if (p.kit) return `${p.kit.length} peças<br>CA em cada uma`;
  return p.outrasNormas[0].replace(':2015', '').replace(' · ', '<br>');
}
const textoBusca = p => simples([p.nome, ...(p.kit ? p.kit.flatMap(i => [prod(i).nome, prod(i).ca]) : [p.ca, caPonto(p.ca)]), LINHAS[p.linha], p.resumo, p.descricao, p.aplicacoes || '',  p.en388, p.en407, p.arco ? 'atpv arco eletrico' : '', ...p.outrasNormas, ...p.riscos.map(nomeRisco)].join(' '));

function desenhar() {
  const palavras = simples(termo).split(/\s+/).filter(Boolean);
  const itens = PRODUTOS.filter(p => (risco === 'todos' || p.riscos.includes(risco)) && (linha === 'todas' || p.linha === linha) && palavras.every(t => textoBusca(p).includes(t)));
  document.querySelectorAll('#linhas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.linha === linha));
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.risco === risco));
  // no celular as abas rolam de lado: traz a aba escolhida para a vista
  const aba = $('#tabs [aria-pressed=true]'); if (aba) $('#tabs').scrollLeft = aba.offsetLeft - 60;
  $('#dica').innerHTML = risco === 'todos' || termo ? '' : RISCOS.find(r => r.id === risco).dica();
  $('#qt').textContent = itens.length === 1 ? '1 produto' : `${itens.length} produtos`;
  $('#grade').innerHTML = itens.map(p => `<article class="card g">
    <div class="im"><img src="${p.imagem}" alt="${esc(p.nome)}" loading="lazy"></div>
    <div class="tx"><h3><button data-ver="${p.id}">${esc(p.nome)}</button></h3><p>${esc(p.resumo)}</p>
    <div class="ca"><strong>${p.kit ? 'KIT' : `CA ${caPonto(p.ca)}`}</strong><span>${normaChave(p)}</span></div>
    <div class="pe"><span>${p.sobConsulta ? 'Sob consulta' : 'Pronta-entrega'}</span><label class="cmp"><input type="checkbox" data-cmp="${p.id}" ${comparar.includes(p.id) ? 'checked' : ''}>Comparar</label></div></div></article>`).join('')
    || `<div class="vazio">${termo ? `Nada encontrado para "${esc(termo)}". Confira o número do CA ou veja todos os produtos.` : `A ${LINHAS[linha].toLowerCase()} não tem produto para este risco.`}<br><button class="bt o" data-limpar>Ver todos</button></div>`;
}

const barra = (nome, valor, max, letra) => `<span>${nome}</span><i><u style="width:${valor === 'X' ? 0 : (letra ? 'ABCDEF'.indexOf(valor) + 1 : +valor) / max * 100}%"></u></i><b title="${valor === 'X' ? 'Não testado' : ''}">${valor}</b>`;
const bloco = (norma, cod, linhas) => `<div class="nb"><p class="cod"><small>${norma}</small>${cod}</p><div class="nv">${linhas}</div></div>`;
function niveis(p) {
  let h = '';
  if (p.arco) h += `<div class="arc g"><strong>${p.arco.atpv} cal/cm²</strong><p>ATPV no ensaio ASTM F2675-22, laudo IEE-USP nº ${p.arco.laudo}. HAF ${p.arco.haf}. Categoria ${p.arco.categoria} da NFPA 70E-2024.</p><p><b>Não isola contra choque elétrico.</b> O ATPV vem do laudo, não do CA.</p></div>`;
  if (p.en388) { const c = p.en388; h += bloco('EN 388', c, barra('Abrasão', c[0], 4) + barra('Corte, lâmina circular', c[1], 5) + barra('Rasgamento', c[2], 4) + barra('Perfuração', c[3], 4) + barra('Corte ISO 13997', c[4], 6, true) + (c[5] ? '<span>Impacto</span><i><u style="width:100%"></u></i><b>P</b>' : '')); }
  if (p.en407) h += bloco('EN 407', p.en407, ['Chama', 'Calor de contato', 'Calor convectivo', 'Calor radiante', 'Pequenos respingos', 'Metal fundido'].map((n, i) => barra(n, p.en407[i], 4)).join(''));
  if (`${p.en388 || ''}${p.en407 || ''}`.includes('X')) h += '<p style="font-size:14px;margin:-12px 0 20px">X: item não testado.</p>';
  if (p.outrasNormas.length) h += `<div class="chs">${p.outrasNormas.map(n => `<span>${esc(n)}</span>`).join('')}</div>`;
  return h;
}
const ul = (itens, c = '') => `<ul class="${c}">${itens.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;

// luva é pedida em pares; vestimenta, em unidades; onde o catálogo não diz, só a quantidade
const medida = (p, n = 1) => p.soQuantidade ? '' : p.kit ? (n > 1 ? 'kits' : 'kit') : p.porUnidade || !/^\d+$/.test(p.tamanhos[0]) ? (n > 1 ? 'unidades' : 'unidade') : (n > 1 ? 'pares' : 'par');
// tamanho sem estoque na loja aparece como "sob consulta"; a lista já abre no primeiro disponível
const falta = (p, t) => (p.tamanhosSobConsulta || []).includes(t);
const opcoes = p => p.tamanhos.map(t => `<option${t === p.tamanhos.find(x => !falta(p, x)) ? ' selected' : ''}>${esc(t)}${falta(p, t) ? ', sob consulta' : ''}</option>`).join('');
function corpoFicha(p) {
  const nao = p.naoUsar.length ? `<h3 style="margin-top:22px">Não usar</h3>${ul(p.naoUsar, 'nao')}` : '';
  const obs = p.observacao ? `<h3 style="margin-top:22px">Observações</h3><p>${esc(p.observacao)}</p>` : '';
  if (p.kit) return `<div><h3>O que vem no kit</h3>${p.kit.map(i => `<div class="it"><img src="${prod(i).imagem}" alt=""><span><b>${esc(prod(i).nome)}</b>CA ${caPonto(prod(i).ca)}, até ${prod(i).validade}</span><button data-ver="${i}">Ver ficha</button></div>`).join('')}</div><div>${nao.replace(' style="margin-top:22px"', '')}</div>`;
  const numeros = `<div><h3>O que os números dizem</h3>${niveis(p)}</div>`;
  if (p.desempenho) return `${numeros}<div><h3>Onde é usado</h3><p>${esc(p.aplicacoes)}</p>${nao}</div><div><h3>Desempenho</h3>${p.desempenho.length > 1 ? ul(p.desempenho) : `<p>${esc(p.desempenho[0])}</p>`}</div><div>${obs.replace(' style="margin-top:22px"', '')}</div>`;
  return `${numeros}<div><h3>Usar quando</h3>${ul(p.usarQuando)}${nao}</div>
  <div><h3>Protege contra</h3>${ul(p.protege)}</div><div><h3>Material</h3><p>${esc(p.material)}</p><h3 style="margin-top:22px">Onde é usado</h3><p>${p.usos.map(esc).join(', ')}.</p></div>`;
}

function abrirFicha(id) {
  const p = prod(id), d = $('#ficha');
  for (const o of document.querySelectorAll('dialog[open]')) if (o !== d) o.close();
  const link = SITE + '#' + id;
  d.innerHTML = `<button class="x" data-fechar aria-label="Fechar">×</button>
  <div class="topo g"><div class="im"><img src="${p.imagem}" alt="${esc(p.nome)}"></div>
  <div class="tx"><p class="kk" style="margin:0">${p.riscos.map(nomeRisco).join(' e ')}</p><h2>${esc(p.nome)}</h2><p>${esc(p.descricao)}</p>
  ${p.kit ? '' : `<div class="ca"><strong>CA ${caPonto(p.ca)}</strong><span>Válido até<br>${p.validade}</span></div>`}
  <div class="lk">${p.ficha ? `<a href="${p.ficha}" target="_blank" rel="noopener" data-pdf>Ficha técnica em PDF</a>` : ''}${p.kit ? '' : `<a href="https://consultaca.com/${p.ca}" target="_blank" rel="noopener">Consultar o CA</a>`}<button data-copiar="${link}">Copiar link</button><a target="_blank" rel="noopener" data-zap="compartilhar" href="https://wa.me/?text=${encodeURIComponent(`${p.nome}, da Uniluvas. ${p.kit ? textoCa(p) : `CA ${p.ca}, válido até ${p.validade}`}.\n${p.resumo}\n${link}`)}">Compartilhar</a></div></div></div>
  <form class="ped" data-item="${id}"><label>Tamanho<select name="tam" id="tam">${opcoes(p)}<option>A definir</option></select></label>
  <label>${medida(p) ? medida(p, 2)[0].toUpperCase() + medida(p, 2).slice(1) : 'Quantidade'}<input name="qtd" id="qtd" type="number" min="1" max="99999" value="1" inputmode="numeric" required></label>
  <button class="bt">Pôr na lista de orçamento</button><small>${p.sobConsulta ? 'Sob consulta: confirme a disponibilidade.' : 'Pronta-entrega na loja de Parauapebas. A gente confere a quantidade em estoque.'}${p.tamanhosSobConsulta && !p.sobConsulta ? ` Sob consulta: ${p.tamanhosSobConsulta.length > 1 ? 'tamanhos' : 'tamanho'} ${p.tamanhosSobConsulta.map(t => t.split(' (')[0]).join(' e ')}.` : ''}${p.porUnidade ? ' Vendido por unidade, não em pares.' : ''}</small></form>
  <div class="cor">${corpoFicha(p)}</div>`;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  medir('view_item', { items: [itemGa(id)] });
}

function abrirComparacao() {
  const ps = comparar.map(prod), fila = (n, f) => `<tr><th scope="row">${n}</th>${ps.map(p => `<td>${f(p) || 'Não se aplica'}</td>`).join('')}</tr>`;
  $('#comp').innerHTML = `<button class="x" data-fechar aria-label="Fechar">×</button><div class="tb"><h2>Comparar</h2><div class="sc"><table><thead><tr><td></td>${ps.map(p => `<th scope="col"><img src="${p.imagem}" alt="">${esc(p.nome)}</th>`).join('')}</tr></thead><tbody>
  ${fila('CA', p => p.kit ? 'Um em cada peça' : `${caPonto(p.ca)}, até ${p.validade}`)}${fila('EN 388', p => p.en388)}${fila('EN 407', p => p.en407)}${fila('ATPV', p => p.arco && `${p.arco.atpv} cal/cm²`)}${fila('Outras normas', p => p.outrasNormas.map(esc).join('<br>'))}${fila('Material', p => esc(p.material || p.descricao))}${fila('Tamanhos', p => p.tamanhos.join(', ') || 'A definir')}${fila('Usar quando', p => p.usarQuando ? p.usarQuando.map(esc).join('<br>') : esc(p.aplicacoes || p.resumo))}${fila('Não usar', p => p.naoUsar.map(esc).join('<br>'))}
  <tr><th></th>${ps.map(p => `<td><button class="bt" data-ver="${p.id}">Ver ficha</button></td>`).join('')}</tr></tbody></table></div></div>`;
  $('#comp').showModal();
  medir('comparar', { produto: comparar.map(i => prod(i).nome).join(' x ') });
}

const textoItem = i => { const p = prod(i.id); return `${p.nome} (${textoCa(p)}), tamanho ${i.tam.toLowerCase() === 'a definir' ? 'a definir' : i.tam}: ${i.qtd} ${medida(p, i.qtd)}`.trim(); };
function abrirLista() {
  const msg = `Olá, Andrei! Montei esta lista no catálogo online e quero um orçamento:\n\n${lista.map(i => '• ' + textoItem(i)).join('\n')}`;
  $('#lista').innerHTML = `<button class="x" data-fechar aria-label="Fechar">×</button><div class="tb"><h2>Lista de orçamento</h2>${lista.map((i, n) => `<div class="it"><img src="${prod(i.id).imagem}" alt=""><span><b>${esc(prod(i.id).nome)}</b>Tamanho ${esc(i.tam)}, ${i.qtd} ${medida(prod(i.id), i.qtd)}</span><button data-tirar="${n}">Tirar</button></div>`).join('') || '<p>A lista está vazia. Abra um produto e escolha tamanho e quantidade.</p>'}
  ${lista.length ? `<div class="acoes" style="margin-top:22px"><a class="bt" target="_blank" rel="noopener" href="${zap(msg)}" data-zap="orcamento">Pedir orçamento no WhatsApp</a><button class="bt o" data-fechar>Continuar escolhendo</button></div>` : ''}</div>`;
  if (!$('#lista').open) $('#lista').showModal();
}
function barraFixa() {
  const c = $('#bcmp'), l = $('#blista');
  c.hidden = !comparar.length; c.textContent = comparar.length < 2 ? 'Marque mais 1' : `Comparar ${comparar.length}`;
  l.hidden = !lista.length; l.textContent = `Orçamento (${lista.length})`;
  try { localStorage.setItem('uniluvas-lista', JSON.stringify(lista)); } catch {}
}
let relogio, relogioBusca;
function avisar(t) {
  // o aviso entra na janela aberta, senão ficaria atrás dela
  (document.querySelector('dialog[open]') || document.body).append($('#aviso'));
  $('#aviso').textContent = t; clearTimeout(relogio); relogio = setTimeout(() => $('#aviso').textContent = '', 3500);
}
function filtrar(r) { risco = r; if (r === 'todos') linha = 'todas'; termo = $('#busca').value = ''; desenhar(); }

$('#riscos').innerHTML = RISCOS.filter(r => !r.soAba).map(r => `<button data-risco="${r.id}" data-ir><img src="${prod(r.img).imagem}" alt="">${r.nome}</button>`).join('');
$('#tabs').innerHTML = [{ id: 'todos', nome: 'Todos' }, ...RISCOS].map(r => `<button data-risco="${r.id}">${r.nome} ${r.id === 'todos' ? PRODUTOS.length : PRODUTOS.filter(p => p.riscos.includes(r.id)).length}</button>`).join('');

$('#linhas').innerHTML = Object.entries(LINHAS).map(([id, nome]) => `<button data-linha="${id}">${nome}</button>`).join('');

document.addEventListener('click', e => {
  const a = s => e.target.closest(s); let b;
  if (b = a('[data-zap]')) {
    const tipo = b.dataset.zap, aberta = $('#ficha').open && location.hash.slice(1);
    medir('whatsapp_' + tipo, tipo === 'compartilhar' && prod(aberta) ? { produto: prod(aberta).nome } : {});
    // begin_checkout é o evento padrão que leva os itens do pedido para os relatórios
    if (tipo === 'orcamento') medir('begin_checkout', { items: lista.map(i => itemGa(i.id, i.qtd)) });
  }
  if (b = a('[data-pdf]')) { const id = b.closest('#ficha') && location.hash.slice(1); medir(id ? 'pdf_ficha' : 'pdf_catalogo', id ? { produto: prod(id).nome } : {}); }
  if (e.target.matches('dialog') || a('[data-fechar]')) return a('dialog').close();
  if (b = a('[data-ver]')) { if (location.hash === '#' + b.dataset.ver) abrirFicha(b.dataset.ver); else location.hash = b.dataset.ver; }
  else if (b = a('[data-risco]')) { filtrar(b.dataset.risco); medir('view_item_list', { item_list_id: b.dataset.risco, item_list_name: risco === 'todos' ? 'Todos' : nomeRisco(risco) }); if ('ir' in b.dataset) $('#catalogo').scrollIntoView(); }
  else if (b = a('[data-linha]')) { linha = b.dataset.linha; desenhar(); }
  else if (a('[data-limpar]')) filtrar('todos');
  else if (b = a('[data-tirar]')) { lista.splice(+b.dataset.tirar, 1); barraFixa(); abrirLista(); }
  else if (b = a('[data-copiar]')) navigator.clipboard?.writeText(b.dataset.copiar).then(() => avisar('Link copiado'), () => avisar(b.dataset.copiar));
  else if (a('#blista')) abrirLista();
  else if (a('#bcmp')) comparar.length < 2 ? avisar('Marque mais um produto para comparar') : abrirComparacao();
});
document.addEventListener('change', e => {
  const id = e.target.dataset.cmp; if (!id) return;
  if (!e.target.checked) comparar = comparar.filter(x => x !== id);
  else if (comparar.length < 3) comparar.push(id);
  else { e.target.checked = false; avisar('Dá para comparar até 3 produtos'); }
  barraFixa();
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, id = f.dataset.item, tam = f.tam.value, qtd = Math.max(1, Math.round(+f.qtd.value) || 1), ja = lista.find(i => i.id === id && i.tam === tam);
  if (ja) ja.qtd += qtd; else lista.push({ id, tam, qtd });
  medir('add_to_cart', { items: [itemGa(id, qtd)] });
  barraFixa(); f.closest('dialog').close(); avisar('Produto na lista de orçamento');
});
$('#busca').addEventListener('input', e => { termo = e.target.value; risco = 'todos'; linha = 'todas'; desenhar();
  // espera a pessoa parar de digitar, para contar a busca uma vez só
  clearTimeout(relogioBusca); const t = termo.trim().slice(0, 60);
  if (t.length > 1) relogioBusca = setTimeout(() => medir($('#grade .card') ? 'search' : 'busca_sem_resultado', { search_term: t }), 1500);
});
$('#busca').addEventListener('keydown', e => { if (e.key === 'Enter') { e.target.blur(); $('#catalogo').scrollIntoView(); } });
$('#ficha').addEventListener('close', () => { if (prod(location.hash.slice(1))) history.replaceState(null, '', '#catalogo'); });
for (const d of document.querySelectorAll('dialog')) d.addEventListener('close', () => document.body.append($('#aviso')));
const pelaHash = () => { const id = location.hash.slice(1); if (prod(id)) abrirFicha(id); else if ($('#ficha').open) $('#ficha').close(); };
addEventListener('hashchange', pelaHash);

desenhar(); barraFixa(); pelaHash();
}
