const {projectPath,pageUrlPath}=require('./page-paths.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(projectPath( file), 'utf8');
const pages = ['flavinnho.html', 'sobre.html', 'mixes.html', 'fotos.html', 'contato.html'];
const message = 'Olá, Gui! Vi o site do Flavinnho e gostaria de saber mais sobre um site para mim.';

for (const page of pages) {
  test(`${page}: convite do rodapé abre o WhatsApp do Gui com a mensagem pronta`, () => {
    const html = read(page);
    const footer = html.match(/<footer>([\s\S]*?)<\/footer>/)?.[1];
    assert.ok(footer);
    assert.equal((html.match(/class="footer-invite"/g) || []).length, 1);
    const invite = footer.match(/<div class="footer-invite">([\s\S]*?)<\/div>/)[1];
    const destinations = [...invite.matchAll(/href="([^"]+)"/g)];
    assert.equal(destinations.length, 1);
    const url = new URL(destinations[0][1]);
    assert.equal(url.origin + url.pathname, 'https://wa.me/5517991951286');
    assert.equal(url.searchParams.get('text'), message);
    assert.match(invite, /Quero meu site/);
    assert.match(invite, /target="_blank" rel="noopener noreferrer"/);
    assert.ok(footer.includes('href="/" class="cenario-return"'));
  });
}

test('convite: mantém texto visível no celular e alvo confortável com foco claro', () => {
  const css = read('css/footer-invite.css');
  // Base footer rules hide other paragraphs below 650px; this invitation must stay visible.
  assert.match(css, /footer \.footer-invite p\s*\{[^}]*display:\s*block/);
  assert.match(css, /footer \.footer-invite-link\s*\{[^}]*min-height:\s*44px/);
  assert.match(css, /footer \.footer-invite-link:focus-visible\s*\{[^}]*outline:\s*2px solid/);
  assert.match(css, /@media \(max-width: 650px\)[\s\S]*flex-direction:\s*column/);
  assert.doesNotMatch(css, /\banimation\s*:|@keyframes|position:\s*fixed|height:\s*100/);
});

test('convite: estilo isolado não alcança identidade ou home do Cenário', () => {
  const css = read('css/footer-invite.css');
  assert.doesNotMatch(read('index.html'), /footer-invite\.css|class="footer-invite"/);
  assert.doesNotMatch(css, /\.site-header|\.footer-console|\.social-links|\.page-inicio|:root/);
  const selectors = [...css.matchAll(/(?:^|\})\s*([^{}]+)\{/g)].map(match => match[1]);
  assert.ok(selectors.every(selector => selector.startsWith('footer .footer-invite') || selector.startsWith('footer .footer-bottom') || selector.startsWith('@media') || selector.startsWith('/*')));
});

test('convite: contato para sites é separado da contratação do artista', () => {
  const html = read('contato.html');
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  assert.match(main, /https:\/\/wa\.me\/5517996519630/);
  assert.doesNotMatch(main, /5517991951286|footer-invite/);
});

test('convite: frase e botão ficam próximos no desktop', () => {
  const css = read('css/footer-invite.css');
  assert.match(css, /footer \.footer-invite\s*\{[^}]*justify-content:\s*flex-start/);
  assert.match(css, /footer \.footer-invite\s*\{[^}]*gap:\s*10px 24px/);
  assert.doesNotMatch(css, /footer \.footer-invite\s*\{[^}]*justify-content:\s*space-between/);
});

test('convite: compartilha a linha do copyright à direita e empilha em telas pequenas', () => {
  const css = read('css/footer-invite.css');
  assert.match(css, /footer \.footer-bottom\s*\{[^}]*grid-column:\s*1 \/ -1/);
  assert.match(css, /footer \.footer-bottom\s*\{[^}]*display:\s*flex/);
  assert.match(css, /footer \.footer-bottom\s*\{[^}]*position:\s*relative/);
  assert.match(css, /footer \.footer-bottom\s*\{[^}]*z-index:\s*1/);
  assert.match(css, /footer \.footer-bottom\s*\{[^}]*align-items:\s*center/);
  assert.match(css, /footer \.footer-bottom\s*\{[^}]*justify-content:\s*space-between/);
  assert.match(css, /footer \.footer-invite\s*\{[^}]*margin-left:\s*auto/);
  assert.match(css, /@media \(max-width: 800px\)[\s\S]*footer \.footer-bottom\s*\{[^}]*flex-direction:\s*column/);
  assert.match(css, /@media \(max-width: 800px\)[\s\S]*footer \.footer-invite\s*\{[^}]*margin-left:\s*0/);
  assert.doesNotMatch(css, /border-top:|padding-top:|margin-top:/);
});
