/* Flame Wolf Channels — landing page script
 * - Language: English by default, Portuguese when the system/browser prefers it (manual toggle saved).
 * - Detects OS and CPU architecture and points the main button to the matching release file.
 * - Reads the latest release from the GitHub API (cached), with a static fallback.
 */
(() => {
  "use strict";

  const REPO = "Lobow/FlameWolfChannels";
  const REPO_URL = `https://github.com/${REPO}`;
  const RELEASES_URL = `${REPO_URL}/releases/latest`;
  const CACHE_KEY = "fwc:release:v1";
  const CACHE_TTL = 60 * 60 * 1000; // 1 hour
  const LANG_KEY = "fwc:lang";

  /* Used when the GitHub API is unreachable or rate limited. */
  const FALLBACK_RELEASE = {
    tag_name: "v0.1.0",
    html_url: `${REPO_URL}/releases/tag/v0.1.0`,
    published_at: "2026-12-07T11:18:17Z",
    assets: [
      ["flame-wolf-channels-0.1.0-linux-x86_64.AppImage", 129557992],
      ["flame-wolf-channels-0.1.0-linux-arm64.AppImage", 130486602],
      ["flame-wolf-channels-0.1.0-mac-arm64.dmg", 124517096],
      ["flame-wolf-channels-0.1.0-mac-x64.dmg", 132212532],
      ["flame-wolf-channels-0.1.0-win-x64.exe", 113121488],
      ["flame-wolf-channels-0.1.0-win-arm64.exe", 118125762],
      ["flame-wolf-channels-0.1.0-win.exe", 241753057],
    ].map(([name, size]) => ({
      name,
      size,
      browser_download_url: `${REPO_URL}/releases/download/v0.1.0/${name}`,
    })),
  };

  /* ------------------------------------------------------------------ i18n */

  const PT = {
    "meta.title": "Flame Wolf Channels — Todos os seus web apps e contas em uma janela",
    "meta.description": "App desktop gratuito e de código aberto para Windows, macOS e Linux. Coloque Gmail, WhatsApp, Slack, Teams, Notion e qualquer site em uma única janela, com várias contas Google conectadas ao mesmo tempo.",
    skip: "Pular para o conteúdo",
    "nav.features": "Recursos",
    "nav.usage": "Como usar",
    "nav.download": "Download",
    "nav.faq": "Dúvidas",
    "hero.pill": "Gratuito e open source",
    "hero.title1": "Todos os seus web apps.",
    "hero.title2": "Todas as contas. Uma janela.",
    "hero.lead": "Gmail, WhatsApp, Slack, Teams, Notion e qualquer site lado a lado, com <strong>várias contas Google conectadas ao mesmo tempo</strong>, cada uma em sua própria sessão isolada do navegador.",
    "hero.download": "Baixar",
    "hero.source": "Ver código-fonte",
    "hero.other": "Outras plataformas e versões:",
    "hero.allDownloads": "todos os downloads",
    "mock.personal": "Pessoal",
    "mock.add": "+ Adicionar app",
    "stats.apps": "apps no catálogo + qualquer URL https",
    "stats.accounts": "contas, cada uma totalmente isolada",
    "stats.themes": "temas",
    "stats.local": "local — sem nuvem, sem rastreamento",
    "features.eyebrow": "Recursos",
    "features.title": "Feito para quem vive no navegador",
    "features.subtitle": "Chega de alternar perfis do navegador e janelas anônimas. Cada conta tem seus próprios cookies, armazenamento e cache, então a troca é instantânea.",
    "f1.title": "Várias contas, realmente isoladas",
    "f1.text": "Crie contas com nome, e-mail, cor e foto. Cada uma tem sua própria partição persistente do navegador, então você pode entrar com uma conta Google diferente em cada.",
    "f2.title": "24 apps no catálogo — ou qualquer URL",
    "f2.text": "Google Workspace, WhatsApp, Telegram, Slack, Discord, Teams, Outlook, Notion, GitHub, Claude e mais, com ícones das marcas. Ou adicione qualquer site https.",
    "f3.title": "Sessão compartilhada ou isolada",
    "f3.text": "Entre no Google uma vez e use Gmail, Drive e Agenda — ou dê a um app seu próprio login, como um segundo WhatsApp na mesma conta.",
    "f4.title": "Contadores de não lidas em todo lugar",
    "f4.text": "Selos por app e por conta, no dock/barra de tarefas e na bandeja do sistema. Inclui Não perturbe e silenciar por app.",
    "f5.title": "12 temas",
    "f5.text": "Deixe a interface do seu jeito (padrão: Grafite). Escolha se os sites veem a aparência Clara, Escura ou a do Sistema.",
    "f6.title": "Rápido e amigo do teclado",
    "f6.text": "Atalhos Ctrl/Cmd + 1…9, reordenação arrastando, barra lateral compacta, carregamento sob demanda e instância única na bandeja.",
    "f7.title": "English e Português",
    "f7.text": "Escolha um idioma ou deixe em Automático para seguir o sistema operacional.",
    "f8.title": "Excluir é excluir mesmo",
    "f8.text": "Remover uma conta ou um app isolado apaga todos os dados de sessão dele do disco.",
    "how.eyebrow": "Como usar",
    "how.title": "Pronto para usar em um minuto",
    "how.subtitle": "Sem cadastro, sem servidor. Instale, crie uma conta e adicione seus apps.",
    "s1.title": "Crie uma conta",
    "s1.text": "Clique em <kbd>+</kbd> na barra da esquerda. Dê um nome (ex.: <em>Pessoal</em>, <em>Trabalho</em>), um e-mail opcional, uma cor e uma foto.",
    "s2.title": "Adicione web apps",
    "s2.text": "Use <em>Adicionar app</em> na barra lateral. Escolha um do <em>Catálogo</em> ou informe qualquer URL https em <em>Personalizado</em> e escolha entre <em>Sessão da conta</em> e <em>Sessão isolada</em>.",
    "s3.title": "Faça login",
    "s3.text": "Entre no web app como faria no navegador. A sessão fica salva para aquela conta.",
    "s4.title": "Troque na hora",
    "s4.text": "Alterne entre contas na barra da esquerda e entre apps na barra lateral, ou use <kbd>Ctrl/Cmd</kbd> + <kbd>1…9</kbd>.",
    "s5.title": "Ajuste com o botão direito",
    "s5.text": "Clique com o botão direito em um app para editar, silenciar, ligar/desligar notificações, desativar ou remover. Clique duas vezes em uma conta para editá-la, trocar a foto ou excluí-la.",
    "s6.title": "Deixe do seu jeito",
    "s6.text": "Abra as Configurações (ícone de engrenagem) para escolher idioma, tema, aparência dos web apps e opções gerais.",
    "dl.eyebrow": "Download",
    "dl.title": "Baixe o Flame Wolf Channels",
    "dl.subtitle": "Última versão:",
    "notes.title": "Primeira execução",
    "notes.intro": "As versões ainda não são assinadas digitalmente, então o sistema pode avisar na primeira vez:",
    "notes.win": "Se aparecer o SmartScreen, clique em <strong>Mais informações → Executar assim mesmo</strong>.",
    "notes.mac": "Na primeira vez, clique com o botão direito no app → <strong>Abrir</strong>. Se o macOS disser que o app está danificado, rode:",
    "notes.linux": "Torne o AppImage executável e rode:",
    "priv.eyebrow": "Privacidade e segurança",
    "priv.title": "Seus dados nunca saem do seu computador",
    "priv.text": "Sem cadastro do nosso lado, sem telemetria, sem sincronização na nuvem. Tudo fica na sua pasta de dados de usuário, legível apenas por você.",
    sec1: "Renderer em sandbox com isolamento de contexto, sem integração com Node e CSP restritiva.",
    sec2: "Web views não recebem preload nem Node; outros links abrem no seu navegador padrão.",
    sec3: "Backend local apenas em loopback, com token aleatório de 256 bits e proteção contra DNS rebinding.",
    sec4: "Pasta de dados 0700, arquivos 0600, gravações atômicas; fotos são recodificadas antes de salvar.",
    "priv.where": "Onde seus dados ficam",
    "priv.os": "Sistema",
    "priv.folder": "Pasta",
    "priv.db": "contas, web apps e configurações",
    "priv.avatars": "fotos das contas",
    "priv.partitions": "sessões do navegador de cada conta e app isolado",
    "priv.reset": "Para começar do zero, feche o app e apague essa pasta (isso desconecta você de tudo).",
    "dev.eyebrow": "Para desenvolvedores",
    "dev.title": "Compile a partir do código",
    "dev.text": "Requer <strong>Node.js ≥ 22</strong> e <strong>Go ≥ 1.24</strong>. Contribuições, issues e novos apps de catálogo, temas ou idiomas são bem-vindos.",
    "dev.shell": "Shell desktop",
    "dev.ui": "Interface",
    "dev.backend": "Backend (só stdlib)",
    "dev.storage": "Armazenamento local",
    "dev.repo": "Repositório",
    "dev.issues": "Reportar um problema",
    "faq.title": "Perguntas frequentes",
    q1: "É gratuito mesmo?",
    a1: "Sim. O Flame Wolf Channels é gratuito e de código aberto. Se ele te ajuda, você pode apoiar o desenvolvimento com um café.",
    q2: "Posso usar duas contas de WhatsApp (ou Google) ao mesmo tempo?",
    a2: "Sim. Crie uma conta para cada identidade, ou adicione o mesmo app duas vezes com Sessão isolada — cada um mantém seu próprio login.",
    q3: "Por que o Windows ou o macOS mostra um aviso ao abrir?",
    a3: "As versões ainda não são assinadas digitalmente. Veja as instruções de “Primeira execução” na seção de download para abrir com segurança.",
    q4: "Qual versão devo baixar?",
    a4: "Esta página detecta seu sistema e sugere o arquivo certo. A maioria dos PCs é x64; Macs com Apple Silicon (M1 ou mais novo) usam ARM64 e Macs Intel usam x64.",
    q5: "Ele envia meus dados para algum lugar?",
    a5: "Não. O app só se comunica com os sites que você adiciona. Contas, configurações e sessões ficam salvas localmente no seu computador.",
    "cta.title": "Curtiu o projeto?",
    "cta.text": "Dê uma estrela no GitHub, compartilhe com um amigo ou pague um café para o autor. Toda ajuda mantém o lobo em chamas.",
    "cta.star": "Estrela no GitHub",
    "cta.coffee": "Me pague um café",
    "footer.tagline": "Todos os seus web apps e contas em uma janela.",
    "footer.project": "Projeto",
    "footer.source": "Código-fonte",
    "footer.releases": "Versões",
    "footer.issues": "Issues",
    "footer.page": "Nesta página",
    "footer.made": "Feito por",
    "footer.credits": "Ícones de marcas no app:",
  };

  /* Strings used by the dynamic parts (download buttons and cards). */
  const UI = {
    en: {
      downloadFor: (os) => `Download for ${os}`,
      download: "Download",
      notYours: "Not your system?",
      otherVersions: "Other versions:",
      allDownloads: "all downloads",
      desktopOnly: "Flame Wolf Channels is a desktop app. Open this page on your computer, or see",
      detected: "Your system",
      recommended: "Recommended",
      noBuild: "No build in this release yet. Check the releases page.",
      published: "published",
      sub: { win: "Installer (.exe)", mac: "Disk image (.dmg)", linux: "AppImage · runs on most distributions" },
      arch: { x64: "x64 (Intel / AMD)", arm64: "ARM64", universal: "x64 + ARM64", macX64: "Intel", macArm64: "Apple Silicon (M1+)" },
      kind: { exe: "Installer", universal: "Universal installer", dmg: ".dmg", appimage: "AppImage", deb: ".deb package", rpm: ".rpm package", zip: ".zip", msi: ".msi installer" },
    },
    pt: {
      downloadFor: (os) => `Baixar para ${os}`,
      download: "Baixar",
      notYours: "Não é o seu sistema?",
      otherVersions: "Outras versões:",
      allDownloads: "todos os downloads",
      desktopOnly: "O Flame Wolf Channels é um app desktop. Abra esta página no computador, ou veja",
      detected: "Seu sistema",
      recommended: "Recomendado",
      noBuild: "Ainda não há versão para este sistema. Veja a página de releases.",
      published: "publicada em",
      sub: { win: "Instalador (.exe)", mac: "Imagem de disco (.dmg)", linux: "AppImage · roda na maioria das distribuições" },
      arch: { x64: "x64 (Intel / AMD)", arm64: "ARM64", universal: "x64 + ARM64", macX64: "Intel", macArm64: "Apple Silicon (M1+)" },
      kind: { exe: "Instalador", universal: "Instalador universal", dmg: ".dmg", appimage: "AppImage", deb: "pacote .deb", rpm: "pacote .rpm", zip: ".zip", msi: "instalador .msi" },
    },
  };

  const OS_NAMES = { win: "Windows", mac: "macOS", linux: "Linux" };
  const OS_ICONS = { win: "i-windows", mac: "i-apple", linux: "i-linux" };

  const state = { lang: "en", platform: { os: "unknown", arch: "x64" }, release: FALLBACK_RELEASE };

  /* Remember the English text written in the HTML so we can switch back. */
  const EN = {};
  document.querySelectorAll("[data-i18n]").forEach((el) => { EN[el.dataset.i18n] ??= el.textContent.trim(); });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => { EN[el.dataset.i18nHtml] ??= el.innerHTML.trim(); });
  EN["meta.title"] = document.title;
  EN["meta.description"] = document.querySelector('meta[name="description"]').content;

  function detectLanguage() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === "en" || saved === "pt") return saved;
    } catch { /* storage blocked */ }
    const prefs = navigator.languages?.length ? navigator.languages : [navigator.language || "en"];
    return String(prefs[0]).toLowerCase().startsWith("pt") ? "pt" : "en";
  }

  function applyLanguage(lang) {
    state.lang = lang;
    const dict = lang === "pt" ? PT : EN;
    const t = (key) => dict[key] ?? EN[key];
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    document.title = t("meta.title");
    document.querySelector('meta[name="description"]').content = t("meta.description");
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll(".lang-switch button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    renderDownloads();
  }

  /* -------------------------------------------------------- platform detection */

  function macArchFromGPU() {
    try {
      const gl = document.createElement("canvas").getContext("webgl");
      const ext = gl && gl.getExtension("WEBGL_debug_renderer_info");
      const renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "";
      if (/apple m\d/i.test(renderer)) return "arm64";
      if (/intel|amd|radeon|nvidia/i.test(renderer)) return "x64";
    } catch { /* ignore */ }
    return null;
  }

  async function detectPlatform() {
    const ua = navigator.userAgent || "";
    const uad = navigator.userAgentData;
    const plat = String(uad?.platform || navigator.platform || "").toLowerCase();
    let os = "unknown";
    let arch = null;

    const isMobile = uad?.mobile || /android|iphone|ipad|ipod/i.test(ua) ||
      (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1); // iPadOS reports as Mac

    if (isMobile) os = "mobile";
    else if (plat.startsWith("win") || /windows/i.test(ua)) os = "win";
    else if (plat.startsWith("mac") || /mac os x|macintosh/i.test(ua)) os = "mac";
    else if (/linux|x11|bsd|chrome os|cros/.test(plat) || /linux|x11|cros/i.test(ua)) os = "linux";

    if (uad?.getHighEntropyValues) {
      try {
        const v = await uad.getHighEntropyValues(["architecture", "bitness"]);
        if (v.architecture === "arm") arch = "arm64";
        else if (v.architecture === "x86") arch = "x64";
      } catch { /* not allowed */ }
    }
    if (!arch && /aarch64|arm64|armv8/i.test(ua + " " + plat)) arch = "arm64";
    if (!arch && os === "mac") arch = macArchFromGPU();
    // Safari/Firefox always say "Intel Mac": most Macs sold since 2020 are Apple Silicon.
    if (!arch) arch = os === "mac" ? "arm64" : "x64";

    return { os, arch };
  }

  /* ----------------------------------------------------------- release data */

  function parseAsset(asset) {
    const name = asset.name.toLowerCase();
    if (/\.(blockmap|yml|yaml|sha256|sig|asc|txt)$/.test(name)) return null;
    const ext = (name.match(/\.([a-z0-9]+)$/) || [])[1] || "";

    let os = null;
    if (/(^|[-_.])(win|windows|win32)([-_.]|$)/.test(name) || ext === "exe" || ext === "msi") os = "win";
    else if (/(^|[-_.])(mac|macos|darwin|osx)([-_.]|$)/.test(name) || ext === "dmg" || ext === "pkg") os = "mac";
    else if (/(^|[-_.])linux([-_.]|$)/.test(name) || ["appimage", "deb", "rpm"].includes(ext)) os = "linux";
    if (!os) return null;
    if (os === "mac" && ext === "zip") return null; // auto-update payload, the .dmg is what people want

    let arch = "universal";
    if (/(arm64|aarch64)/.test(name)) arch = "arm64";
    else if (/(x86_64|x64|amd64)/.test(name)) arch = "x64";

    return { os, arch, ext, name: asset.name, size: asset.size, url: asset.browser_download_url };
  }

  function groupAssets(release) {
    const groups = { win: [], mac: [], linux: [] };
    (release.assets || []).map(parseAsset).filter(Boolean).forEach((a) => groups[a.os].push(a));
    const order = { x64: 0, arm64: 1, universal: 2 };
    Object.values(groups).forEach((list) => list.sort((a, b) => order[a.arch] - order[b.arch]));
    return groups;
  }

  /* Best file for a platform: same architecture first, then a universal build, then anything. */
  function pickAsset(list, arch) {
    return list.find((a) => a.arch === arch) || list.find((a) => a.arch === "universal") || list[0] || null;
  }

  async function loadRelease() {
    try {
      const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
      if (cached && Date.now() - cached.at < CACHE_TTL) return cached.data;
    } catch { /* ignore */ }

    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const json = await res.json();
    const data = {
      tag_name: json.tag_name,
      html_url: json.html_url,
      published_at: json.published_at,
      assets: (json.assets || []).map(({ name, size, browser_download_url }) => ({ name, size, browser_download_url })),
    };
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data })); } catch { /* ignore */ }
    return data;
  }

  async function loadStars() {
    const el = document.getElementById("star-count");
    try {
      const res = await fetch(`https://api.github.com/repos/${REPO}`, { headers: { Accept: "application/vnd.github+json" } });
      if (!res.ok) return;
      const { stargazers_count: stars } = await res.json();
      if (typeof stars === "number" && stars > 0) {
        el.textContent = `★ ${new Intl.NumberFormat("en", { notation: "compact" }).format(stars)}`;
        el.hidden = false;
      }
    } catch { /* offline or rate limited */ }
  }

  /* -------------------------------------------------------------- rendering */

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const icon = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;

  function formatSize(bytes) {
    if (!bytes) return "";
    const mb = bytes / 1024 / 1024;
    const n = new Intl.NumberFormat(state.lang === "pt" ? "pt-BR" : "en", { maximumFractionDigits: 0 }).format(mb);
    return `${n} MB`;
  }

  function archLabel(a) {
    const s = UI[state.lang].arch;
    if (a.os === "mac") return a.arch === "arm64" ? s.macArm64 : a.arch === "x64" ? s.macX64 : s.universal;
    return s[a.arch];
  }

  function kindLabel(a) {
    const k = UI[state.lang].kind;
    if (a.os === "win" && a.ext === "exe") return a.arch === "universal" ? k.universal : k.exe;
    return k[a.ext] || `.${a.ext}`;
  }

  function renderHero(groups) {
    const ui = UI[state.lang];
    const { os, arch } = state.platform;
    const btn = document.getElementById("hero-download");
    const label = document.getElementById("hero-download-label");
    const meta = document.getElementById("hero-download-meta");
    const osIcon = document.getElementById("hero-os-icon");
    const alt = document.getElementById("hero-alt");
    const version = state.release.tag_name;
    const list = groups[os] || [];
    const best = pickAsset(list, arch);

    if (best) {
      btn.href = best.url;
      btn.removeAttribute("target");
      label.textContent = ui.downloadFor(OS_NAMES[os]);
      meta.textContent = [version, archLabel(best), formatSize(best.size)].filter(Boolean).join(" · ");
      osIcon.innerHTML = `<use href="#${OS_ICONS[os]}"/>`;
      btn.dataset.file = best.name;

      const others = list.filter((a) => a !== best);
      const otherLinks = others.map((a) => `<a href="${esc(a.url)}">${esc(archLabel(a))}${a.os === "win" ? ` (${esc(kindLabel(a))})` : ""}</a>`).join('<span class="sep">·</span>');
      alt.innerHTML = others.length
        ? `${esc(ui.otherVersions)} ${otherLinks}<span class="sep">·</span><a href="#download">${esc(ui.allDownloads)}</a>`
        : `${esc(ui.notYours)} <a href="#download">${esc(ui.allDownloads)}</a>`;
    } else {
      btn.href = "#download";
      label.textContent = ui.download;
      meta.textContent = `${version} · Windows · macOS · Linux`;
      osIcon.innerHTML = '<use href="#i-download"/>';
      alt.innerHTML = os === "mobile"
        ? `${esc(ui.desktopOnly)} <a href="#download">${esc(ui.allDownloads)}</a>.`
        : `${esc(ui.notYours)} <a href="#download">${esc(ui.allDownloads)}</a>`;
    }
  }

  function renderCards(groups) {
    const ui = UI[state.lang];
    const { os: myOs, arch } = state.platform;
    const order = ["win", "mac", "linux"];
    // Put the visitor's system first.
    if (order.includes(myOs)) order.sort((a, b) => (b === myOs) - (a === myOs));

    document.getElementById("dl-grid").innerHTML = order.map((os) => {
      const list = groups[os];
      const isMine = os === myOs;
      const best = isMine ? pickAsset(list, arch) : null;
      const items = list.length
        ? list.map((a) => `
            <a class="dl-item${a === best ? " primary" : ""}" href="${esc(a.url)}" title="${esc(a.name)}">
              ${icon("i-download")}
              <span class="dl-item-text">
                <strong>${esc(archLabel(a))}</strong>
                <small>${esc(kindLabel(a))}${a === best ? ` · ${esc(ui.recommended)}` : ""}</small>
              </span>
              <span class="size">${esc(formatSize(a.size))}</span>
            </a>`).join("")
        : `<p class="dl-empty">${esc(ui.noBuild)}</p>`;
      return `
        <article class="card dl-card${isMine ? " detected" : ""}">
          ${isMine ? `<span class="badge">${esc(ui.detected)}</span>` : ""}
          <header>
            ${icon(OS_ICONS[os])}
            <div>
              <h3>${OS_NAMES[os]}</h3>
              <p class="dl-sub">${esc(ui.sub[os])}</p>
            </div>
          </header>
          <div class="dl-list">${items}</div>
        </article>`;
    }).join("");
  }

  function renderReleaseInfo() {
    const r = state.release;
    document.getElementById("pill-version").textContent = r.tag_name;
    document.getElementById("dl-version").textContent = r.tag_name;
    document.getElementById("dl-release-link").href = r.html_url || RELEASES_URL;
    const dateEl = document.getElementById("dl-date");
    if (r.published_at) {
      const date = new Intl.DateTimeFormat(state.lang === "pt" ? "pt-BR" : "en", { dateStyle: "long" }).format(new Date(r.published_at));
      dateEl.textContent = `· ${UI[state.lang].published} ${date}`;
    }
  }

  function renderDownloads() {
    const groups = groupAssets(state.release);
    renderHero(groups);
    renderCards(groups);
    renderReleaseInfo();
  }

  /* ---------------------------------------------------------------- widgets */

  function setupTabs() {
    const tabs = [...document.querySelectorAll('.tabs [role="tab"]')];
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (e) => {
        const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (dir) { e.preventDefault(); select(tabs[(i + dir + tabs.length) % tabs.length], true); }
      });
    });
    const mine = tabs.find((t) => t.dataset.os === state.platform.os);
    if (mine) select(mine);
  }

  function setupCopyButtons() {
    document.querySelectorAll(".copy").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const code = btn.parentElement.querySelector("code").innerText.trim();
        try {
          await navigator.clipboard.writeText(code);
          btn.classList.add("copied");
          btn.innerHTML = icon("i-check");
          setTimeout(() => { btn.classList.remove("copied"); btn.innerHTML = icon("i-copy"); }, 1600);
        } catch { /* clipboard unavailable */ }
      });
    });
  }

  function setupHeader() {
    const header = document.querySelector(".site-header");
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function setupLanguageSwitch() {
    document.querySelectorAll(".lang-switch button").forEach((b) => {
      b.addEventListener("click", () => {
        try { localStorage.setItem(LANG_KEY, b.dataset.lang); } catch { /* ignore */ }
        applyLanguage(b.dataset.lang);
      });
    });
  }

  /* ------------------------------------------------------------------- init */

  async function init() {
    document.getElementById("year").textContent = new Date().getFullYear();
    setupHeader();
    setupCopyButtons();
    setupLanguageSwitch();

    state.platform = await detectPlatform();
    applyLanguage(detectLanguage()); // also renders downloads with the fallback data
    setupTabs();

    loadStars();
    try {
      state.release = await loadRelease();
      renderDownloads();
    } catch (err) {
      console.warn("[Flame Wolf Channels] Using bundled release data:", err.message);
    }
  }

  init();
})();
