/* Links úteis: sistemas dos hospitais, com botões de copiar login/senha. Salvo em sgdm_config (chave links_uteis), compartilhado entre os usuários. */
const LK = { list: null, edit: false, show: {}, loading: false };
const LK_PADRAO = [
  { grupo: 'Metropolitano', titulo: 'Exames de imagem (laudos)', url: 'https://laudos.mobilemed.com.br/login', login: '', senha: '' },
  { grupo: 'Metropolitano', titulo: 'Laboratório', url: 'http://144.22.247.33/mxnethmet/wfrmLogin.aspx', login: '', senha: '' },
  { grupo: 'Metropolitano', titulo: 'AGHU', url: 'https://aghuse.saude.mt.gov.br/aghu/pages/casca/casca.xhtml', login: '', senha: '' }
];
async function lkLoad() {
  if (LK.loading) return; LK.loading = true;
  try {
    const r = await getDb().from('sgdm_config').select('chave,valor').eq('chave', 'links_uteis');
    const v = r.data && r.data[0] && r.data[0].valor;
    LK.list = Array.isArray(v) && v.length ? v : LK_PADRAO.map(x => ({ ...x }));
  } catch (_) { LK.list = LK_PADRAO.map(x => ({ ...x })); }
  LK.loading = false;
}
const lkCopy = (v, nome) => v ? copyText(v, nome + ' copiado.') : toast('Nada para copiar: ' + nome + ' vazio.');
function lkRow(label, val, k, i, secret) {
  const shown = secret && !LK.show[i] ? '•'.repeat(Math.min(10, (val || '').length || 0)) || '—' : (val || '—');
  return `<div class="row" style="align-items:center;margin:4px 0"><div class="fit" style="min-width:60px;color:var(--muted);font-size:13px">${label}</div><div style="flex:1 1 160px;font-family:ui-monospace,Consolas,monospace;word-break:break-all">${esc(shown)}</div>
  ${secret ? `<div class="fit"><button class="btn line sm" data-lkshow="${i}" aria-label="Mostrar/ocultar senha"><span class="ms">${LK.show[i] ? 'visibility_off' : 'visibility'}</span></button></div>` : ''}
  <div class="fit"><button class="btn line sm" data-lkcopy="${k}" data-i="${i}"><span class="ms">content_copy</span>Copiar</button></div></div>`;
}
function renderLinks() {
  const v = $('#view');
  if (LK.list == null) { v.innerHTML = '<div class="empty">Carregando…</div>'; lkLoad().then(() => { if (S.mod === 'links') renderLinks(); }); return; }
  const grupos = [...new Set(LK.list.map(x => x.grupo || 'Outros'))];
  const head = `<div class="sec"><div class="row"><div><h4 style="margin:0"><span class="ms" style="font-size:16px">link</span>Links úteis</h4></div><div class="fit">${LK.edit
    ? '<button class="btn sm" data-lksave><span class="ms">check</span>Salvar</button> <button class="btn line sm" data-lkadd><span class="ms">add</span>Novo link</button> <button class="btn line sm" data-lkcancel>Cancelar</button>'
    : '<button class="btn line sm" data-lkedit><span class="ms">edit</span>Editar</button>'}</div></div></div>`;
  const body = LK.edit
    ? `<div class="sec">${LK.list.map((x, i) => `<div class="card" style="padding:10px;margin-bottom:10px"><div class="row">
      <div><label>Grupo</label><input data-lkf="grupo" data-i="${i}" value="${esc(x.grupo)}"></div><div style="flex:2 1 200px"><label>Título</label><input data-lkf="titulo" data-i="${i}" value="${esc(x.titulo)}"></div></div>
      <label>Endereço (URL)</label><input data-lkf="url" data-i="${i}" value="${esc(x.url)}"><div class="row"><div><label>Login</label><input data-lkf="login" data-i="${i}" value="${esc(x.login)}" autocomplete="off"></div><div><label>Senha</label><input data-lkf="senha" data-i="${i}" value="${esc(x.senha)}" autocomplete="off"></div></div>
      <button class="btn line sm" data-lkdel="${i}" style="margin-top:8px"><span class="ms">delete</span>Remover</button></div>`).join('')}</div>`
    : grupos.map(g => `<div class="sec"><h4>${esc(g)}</h4>${LK.list.map((x, i) => [x, i]).filter(([x]) => (x.grupo || 'Outros') === g).map(([x, i]) => `<div class="card" style="padding:12px;margin-bottom:10px"><b>${esc(x.titulo)}</b>
      <div class="row" style="align-items:center;margin:6px 0"><div style="flex:1 1 200px;word-break:break-all;font-size:13px;color:var(--muted)">${esc(x.url)}</div><div class="fit"><a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener"><span class="ms">open_in_new</span>Abrir</a></div><div class="fit"><button class="btn line sm" data-lkcopy="url" data-i="${i}"><span class="ms">content_copy</span>Copiar link</button></div></div>
      ${x.login || x.senha ? lkRow('Login', x.login, 'login', i, false) + lkRow('Senha', x.senha, 'senha', i, true) : '<div style="color:var(--muted);font-size:13px">Sem login salvo — use Editar para cadastrar login e senha.</div>'}</div>`).join('')}</div>`).join('');
  v.innerHTML = `<div class="card">${head}${body}</div>`;
}
document.addEventListener('input', e => { const t = e.target; if (t.dataset && t.dataset.lkf) LK.list[+t.dataset.i][t.dataset.lkf] = t.value; });
document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
  if (d.lkcopy) { const x = LK.list[+d.i]; lkCopy(x[d.lkcopy], { url: 'Link', login: 'Login', senha: 'Senha' }[d.lkcopy]); }
  else if (d.lkshow) { LK.show[d.lkshow] = !LK.show[d.lkshow]; renderLinks(); }
  else if ('lkedit' in d) { LK.bak = JSON.parse(JSON.stringify(LK.list)); LK.edit = true; renderLinks(); }
  else if ('lkcancel' in d) { LK.list = LK.bak || LK.list; LK.edit = false; renderLinks(); }
  else if ('lkadd' in d) { LK.list.push({ grupo: 'Outros', titulo: 'Novo link', url: 'https://', login: '', senha: '' }); renderLinks(); }
  else if (d.lkdel) { if (confirm('Remover este link?')) { LK.list.splice(+d.lkdel, 1); renderLinks(); } }
  else if ('lksave' in d) {
    const err = await cfgSave('links_uteis', LK.list);
    if (err) toast('Erro ao salvar: ' + err.message); else { LK.edit = false; toast('Links salvos.'); renderLinks(); }
  }
});
