// Medição de visitas. Nada é carregado nem enviado antes de a pessoa tocar em "Aceitar".
// Os eventos usam nomes padrão do Google Analytics, para aparecerem nos relatórios prontos.
{
const GA_ID = '';               // ID de medição do Google Analytics da loja (G-...). Vazio: Analytics desligado.
const CLARITY_ID = 'wjy38mye47';
const NO_AR = location.hostname === 'andreicosta8.github.io'; // prévias e cópias locais não contam
const CHAVE = 'uniluvas-medicao';
const $ = s => document.querySelector(s);

let escolha = null, espera = [], ligado = false;
try { escolha = localStorage.getItem(CHAVE); } catch {}

function gtag() { dataLayer.push(arguments); }
function carregar(src) { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); }
function enviar(nome, dados) {
  if (GA_ID) gtag('event', nome, dados);
  window.clarity('event', nome);
}
function ligar() {
  if (ligado || !NO_AR) return;
  ligado = true;
  window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
  window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
  carregar('https://www.clarity.ms/tag/' + CLARITY_ID);
  if (GA_ID) {
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    carregar('https://www.googletagmanager.com/gtag/js?id=' + GA_ID);
  }
  espera.forEach(e => enviar(...e)); espera = [];
}
function apagarCookies() {
  for (const c of document.cookie.split('; ')) {
    const nome = c.split('=')[0];
    if (/^(_ga|_clck|_clsk)/.test(nome)) for (const d of ['', '; domain=' + location.hostname]) document.cookie = `${nome}=; max-age=0; path=/${d}`;
  }
}

// chamada pelo catalogo.js; antes da escolha, os eventos esperam só na memória da página
window.medir = (nome, dados = {}) => {
  if (ligado) enviar(nome, dados);
  else if (!escolha && espera.length < 50) espera.push([nome, dados]);
};

function mostrar() {
  $('#medicao').hidden = !!escolha;
  document.body.style.setProperty('--med', $('#medicao').offsetHeight + 'px'); // a barra do orçamento fica acima do aviso
  $('#estado').textContent = escolha === 'sim' ? 'Neste aparelho, a medição está aceita.' : escolha === 'nao' ? 'Neste aparelho, a medição está recusada.' : 'Neste aparelho, você ainda não escolheu.';
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-privacidade]')) return $('#privacidade').showModal();
  const b = e.target.closest('[data-medicao]'); if (!b) return;
  escolha = b.dataset.medicao;
  try { localStorage.setItem(CHAVE, escolha); } catch {}
  if ($('#privacidade').open) $('#privacidade').close();
  mostrar();
  if (escolha === 'sim') ligar();
  else { espera = []; if (ligado) { apagarCookies(); location.reload(); } }
});

if (escolha === 'nao') apagarCookies();
mostrar();
addEventListener('resize', mostrar);
if (escolha === 'sim') ligar();
}
