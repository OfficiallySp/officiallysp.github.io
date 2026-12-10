// Vanilla JS utilities for OfficiallySp.net

class TypingAnimation {
  constructor(elementId, stringsElementId, options = {}) {
    this.element = document.getElementById(elementId);
    this.stringsElement = document.getElementById(stringsElementId);
    if (!this.element || !this.stringsElement) return;

    this.strings = Array.from(this.stringsElement.children).map((el) => el.textContent);
    this.typeSpeed = options.typeSpeed || 70;
    this.backSpeed = options.backSpeed || 50;
    this.backDelay = options.backDelay || 2000;
    this.startDelay = options.startDelay || 500;
    this.loop = options.loop !== false;

    this.currentStringIndex = 0;
    this.currentCharIndex = 0;
    this.isDeleting = false;
    this.timeout = null;

    this.start();
  }

  start() {
    setTimeout(() => this.type(), this.startDelay);
  }

  type() {
    const currentString = this.strings[this.currentStringIndex];

    if (this.isDeleting) {
      this.element.textContent = currentString.substring(0, this.currentCharIndex - 1);
      this.currentCharIndex--;
    } else {
      this.element.textContent = currentString.substring(0, this.currentCharIndex + 1);
      this.currentCharIndex++;
    }

    let typeSpeed = this.isDeleting ? this.backSpeed : this.typeSpeed;

    if (!this.isDeleting && this.currentCharIndex === currentString.length) {
      typeSpeed = this.backDelay;
      this.isDeleting = true;
    } else if (this.isDeleting && this.currentCharIndex === 0) {
      this.isDeleting = false;
      this.currentStringIndex++;
      if (this.currentStringIndex >= this.strings.length) {
        if (this.loop) {
          this.currentStringIndex = 0;
        } else {
          return;
        }
      }
    }

    this.timeout = setTimeout(() => this.type(), typeSpeed);
  }

  destroy() {
    if (this.timeout) clearTimeout(this.timeout);
  }
}

class CounterAnimation {
  constructor(elementId, targetValue, options = {}) {
    this.element = document.getElementById(elementId);
    if (!this.element) return;

    this.targetValue = parseInt(targetValue, 10) || 0;
    this.duration = options.duration || 2000;
    this.startValue = 0;
    this.startTime = null;
    this.isAnimating = false;

    this.animate();
  }

  animate() {
    if (this.isAnimating) return;
    this.isAnimating = true;
    this.startTime = performance.now();

    const updateCounter = (currentTime) => {
      const elapsed = currentTime - this.startTime;
      const progress = Math.min(elapsed / this.duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.floor(
        this.startValue + (this.targetValue - this.startValue) * easeOut
      );

      this.element.textContent = currentValue;

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        this.element.textContent = this.targetValue;
        this.isAnimating = false;
      }
    };

    requestAnimationFrame(updateCounter);
  }
}

class ComponentLoader {
  static async load(url, targetId) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to load ${url}: ${response.status}`);
      }
      const html = await response.text();
      const target = document.getElementById(targetId);
      if (target) {
        target.innerHTML = html;
      }
      return html;
    } catch (error) {
      console.error(`Error loading component ${url}:`, error);
      const target = document.getElementById(targetId);
      if (target) {
        target.innerHTML = `<div class="alert">Failed to load ${url}</div>`;
      }
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("typed") && document.getElementById("typed-strings")) {
    new TypingAnimation("typed", "typed-strings", {
      typeSpeed: 70,
      backSpeed: 50,
      backDelay: 2000,
      startDelay: 500,
      loop: true,
    });
  }

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const element = entry.target;
        const targetValue = element.getAttribute("data-count");
        if (targetValue && !element.dataset.animated) {
          element.dataset.animated = "true";
          new CounterAnimation(element.id, targetValue, { duration: 2000 });
        }
      });
    },
    { threshold: 0.5, rootMargin: "0px" }
  );

  document.querySelectorAll("[data-count]").forEach((el) => counterObserver.observe(el));
});

// ---------------------------------------------------------------------------
// AI usage classifiers
//
// Every project has one AI level, 1 to 3. The line between 2 and 3 is whether I
// wrote or read every line of code before it shipped. The full definitions live on the classifiers page
// (classifiers/index.html, served at classifiers.officiallysp.net); keep the
// names and summaries below in step with it.
// ---------------------------------------------------------------------------
const CLASSIFIERS_URL = "https://classifiers.officiallysp.net/";
const MAIN_SITE_URL = "https://officiallysp.net/";

const AI_LEVELS = {
  1: {
    name: "No AI",
    icon: "fa-pen-nib",
    summary: "Written entirely by hand. No AI tools were used.",
  },
  2: {
    name: "AI-Assisted",
    icon: "fa-wand-magic-sparkles",
    summary: "AI helped write it, but I wrote or reviewed every line before it shipped.",
  },
  3: {
    name: "Fully Autonomous",
    icon: "fa-robot",
    summary: "AI wrote the code. I judged it by using it, not by reading every line.",
  },
};
const AI_LEVEL_NUMBERS = Object.keys(AI_LEVELS).map(Number);

// Optional tags for AI involvement beyond the code itself.
const AI_CONTENT_TAGS = {
  art: { name: "AI Art", icon: "fa-image" },
  audio: { name: "AI Audio", icon: "fa-music" },
  writing: { name: "AI Writing", icon: "fa-align-left" },
  runtime: { name: "Runtime AI", icon: "fa-microchip" },
};

// level:   AI level, 1-3 (see AI_LEVELS).
// name/url: lists the project in the classifiers page directory, in this order.
//          Leave them off for unlisted pages. Relative URLs resolve against
//          officiallysp.net.
// content: optional AI_CONTENT_TAGS keys, e.g. content: ["art", "runtime"].
const PROJECTS = {
  // Web projects
  chatstats: { level: 1, name: "Chatstats.live", url: "https://chatstats.live" },
  summershowdown: { level: 1, name: "Summer Showdown", url: "https://summershowdown.live" },
  tftmixer: { level: 1, name: "TFT Mixer", url: "https://tftmixer.officiallysp.net/" },
  wowlevelling: { level: 1, name: "WoW Levelling Calculator", url: "https://wowlevelling.officiallysp.net/" },
  sonicopus: { level: 3, name: "Sonic Emerald Rush", url: "https://sonicopus.officiallysp.net/" },
  destinyguessr: { level: 2, name: "DestinyGuessr", url: "https://destinyguessr.officiallysp.net/" },
  lightledger: { level: 2, name: "Light Ledger", url: "https://lightledger.officiallysp.net/" },
  beedle: { level: 1, name: "Beedle", url: "https://beedle.officiallysp.net/" },
  discordtools: { level: 2, name: "Discord Tools", url: "https://discordtools.officiallysp.net/" },
  polymorph: { level: 2, name: "Polymorph", url: "https://polymorph.officiallysp.net/" },
  scranorban: { level: 2, name: "Scran or Ban", url: "https://scranorban.officiallysp.net/" },
  docutron: { level: 1, name: "Docutron", url: "/pages/docutron.html" },
  "clip-ranker": { level: 1, name: "Clip Ranker", url: "/pages/clip-ranker.html" },
  d2godrolls: { level: 2, name: "D2 God Rolls", url: "https://godrolls.officiallysp.net/" },
  "tug-o-chat": { level: 1, name: "Tug-o-Chat", url: "/pages/tug-o-chat.html" },
  // Games
  tankalot: { level: 1, name: "Tankalot Remastered", url: "/pages/tankalot.html" },
  unite: { level: 1, name: "Sonic Unite", url: "/pages/unite.html" },
  tpl: { level: 1, name: "Tankalot Puzzle League", url: "/pages/tpl.html" },
  tanklegacy: { level: 1, name: "Tankalot Legacy Edition", url: "/pages/tanklegacy.html" },
  legendofpeks: { level: 1, name: "Legend of Peks", url: "/pages/legendofpeks.html" },
  jumpking: { level: 1, name: "Jump King", url: "/pages/jumpking.html" },
  subathon: { level: 1, name: "Obliviosa Subathon", url: "https://obliviosasubathon.officiallysp.net/" },
  pyoro: { level: 2, name: "Bird & Beans", url: "https://pyoro.officiallysp.net/" },
  opengp: { level: 2, name: "OpenGP", url: "https://opengp.officiallysp.net/" },
  fixitinpost: { level: 3, name: "Fix It In Post", url: "/pages/fixitinpost.html", content: ["art", "audio"] },
  // Electron apps
  firefly: { level: 1, name: "Firefly", url: "https://dl.patchkit.net/d/1q4c72o1nqpvem9ugcz67/direct" },
  feathercord: { level: 1, name: "Feathercord", url: "/pages/feathercord.html" },
  d2tools: { level: 1, name: "DestinyTools", url: "/pages/d2tools.html" },
  snapdesktop: { level: 1, name: "SnapDesktop", url: "/pages/snapdesktop.html" },
  "sa2-mod-installer": { level: 2, name: "SA2 Mod Installer", url: "/pages/sa2-mod-installer.html" },
  leagueredisplayed: { level: 1, name: "League Redisplayed", url: "/pages/leagueredisplayed.html" },
  // Python apps
  fpsickle: { level: 1, name: "FPSickle", url: "/pages/fpsickle.html" },
  lolannouncer: { level: 1, name: "League Announcer", url: "/pages/lolannouncer.html" },
  clipperino: { level: 1, name: "Clipperino", url: "/pages/clipperino.html" },
  murphy2: { level: 1, name: "MurphyAI", url: "/pages/murphy2.html" },
  // C# apps
  riftrandomizer: { level: 1, name: "RiftRandomizer", url: "/pages/riftrandomizer.html" },
  unboundmc: { level: 3, name: "UnboundMC", url: "/pages/unboundmc.html" },
  bugsplatter: { level: 1, name: "Bugsplatter", url: "/pages/bugsplatter.html" },
  recordion: { level: 3, name: "Recordion", url: "/pages/recordion.html" },
  // Mods
  f3nope: { level: 1, name: "F3Nope", url: "/pages/f3nope.html" },
  ism: { level: 1, name: "I Slay Mobs", url: "/pages/ism.html" },
  "alchemical-excellence": { level: 1, name: "Alchemical Excellence", url: "/pages/alchemical-excellence.html" },
  "arr-matey": { level: 1, name: "Arr-Matey", url: "/pages/arr-matey.html" },
  gottihunt: { level: 1, name: "Gottihunt", url: "/pages/gottihunt.html" },
  adlpack: { level: 1, name: "ADLPack", url: "/pages/adlpack.html" },
  // WoW addons
  pedromap: { level: 2, name: "PedroMap", url: "/pages/pedromap.html" },
  wowapm: { level: 2, name: "WowAPM", url: "/pages/wowapm.html" },
  talentswapper: { level: 3, name: "TalentSwapper", url: "/pages/talentswapper.html" },
  // Extras
  dropzone: { level: 2, name: "Dropzone", url: "/pages/dropzone.html" },
  livvytimer: { level: 2, name: "Livvy Timer", url: "/pages/livvytimer.html" },
  mmrcharts: { level: 1, name: "MMR Charts", url: "/pages/mmrcharts.html" },
  tankalotnet: { level: 1, name: "Tankalot.net", url: "/pages/tankalotnet.html" },
  cards: { level: 1, name: "Card Collector", url: "/pages/cards.html" },
  pyramid: { level: 1, name: "Pyramid Guessing Game", url: "/pages/pyramid.html" },
  // Unlisted pages
  discompress: { level: 2 },
  pekspuzzle: { level: 1 },
  potato: { level: 1 },
  shadestories: { level: 1 },
  valentine24: { level: 1 },
  valentine25: { level: 1 },
  valentine26: { level: 1 },
  valentine26amy: { level: 1 },
  valentine26jake: { level: 1 },
};

function faIcon(name) {
  const icon = document.createElement("i");
  icon.className = "fa-solid " + name;
  icon.setAttribute("aria-hidden", "true");
  return icon;
}

// options.corner: icon-only round badge for project cards.
// options.link:   make the badge a link to the level's definition.
function buildAiBadge(level, options = {}) {
  const def = AI_LEVELS[level];
  if (!def) return null;

  const badge = document.createElement(options.link ? "a" : "span");
  badge.className = "ai-badge ai-badge--l" + level + (options.corner ? " ai-badge--corner" : "");
  if (options.link) badge.href = CLASSIFIERS_URL + "#l" + level;

  const label = "AI usage: L" + level + " " + def.name;
  badge.title = label + ". " + def.summary;
  badge.setAttribute("aria-label", label);
  badge.appendChild(faIcon(def.icon));

  if (!options.corner) {
    const code = document.createElement("span");
    code.className = "ai-badge-level";
    code.textContent = "L" + level;
    badge.append(code, document.createTextNode(def.name));
  }
  return badge;
}

function buildAiContentTag(key) {
  const def = AI_CONTENT_TAGS[key];
  if (!def) return null;

  const tag = document.createElement("span");
  tag.className = "ai-tag";
  tag.title = "Contains AI content: " + def.name;
  tag.append(faIcon(def.icon), document.createTextNode(" " + def.name));
  return tag;
}

function slugFromPath() {
  const file = window.location.pathname.split("/").pop() || "";
  return file.replace(/\.html?$/i, "");
}

// Homepage: one badge per level, each linking to its definition.
function renderAiScale() {
  const container = document.getElementById("ai-scale");
  if (!container) return;

  AI_LEVEL_NUMBERS.forEach((level) => {
    container.appendChild(buildAiBadge(level, { link: true }));
  });
}

// Classifiers page: per-level project counts and the project directory.
function renderClassifiersPage() {
  const listed = Object.values(PROJECTS).filter((p) => p.name && p.url);

  document.querySelectorAll("[data-ai-count]").forEach((el) => {
    const level = Number(el.getAttribute("data-ai-count"));
    const n = listed.filter((p) => p.level === level).length;
    el.textContent = n === 1 ? "1 project" : n + " projects";
  });

  const directory = document.getElementById("ai-directory");
  if (!directory) return;

  AI_LEVEL_NUMBERS.forEach((level) => {
    const projects = listed.filter((p) => p.level === level);
    if (!projects.length) return;

    const group = document.createElement("section");
    group.className = "ai-dir-group";
    group.style.setProperty("--ai", "var(--ai-l" + level + ")");

    const head = document.createElement("div");
    head.className = "ai-dir-head";
    head.appendChild(buildAiBadge(level));
    const count = document.createElement("span");
    count.className = "ai-dir-count";
    count.textContent = projects.length;
    head.appendChild(count);
    group.appendChild(head);

    const list = document.createElement("ul");
    list.className = "ai-dir-list";
    projects.forEach((p) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = new URL(p.url, MAIN_SITE_URL).href;
      link.textContent = p.name;
      item.appendChild(link);
      (p.content || []).forEach((key) => {
        const tag = buildAiContentTag(key);
        if (tag) item.appendChild(tag);
      });
      list.appendChild(item);
    });
    group.appendChild(list);
    directory.appendChild(group);
  });
}

function initAiBadges() {
  document.querySelectorAll(".project-card[data-project]").forEach((card) => {
    const project = PROJECTS[card.getAttribute("data-project")];
    const badge = project && buildAiBadge(project.level, { corner: true });
    if (badge) card.appendChild(badge);
  });

  const heading = document.querySelector(".project-header h1");
  const project = PROJECTS[slugFromPath()];
  if (heading && project) {
    const meta = document.createElement("div");
    meta.className = "ai-meta";
    const badge = buildAiBadge(project.level, { link: true });
    if (badge) meta.appendChild(badge);
    (project.content || []).forEach((key) => {
      const tag = buildAiContentTag(key);
      if (tag) meta.appendChild(tag);
    });
    if (meta.childElementCount) heading.insertAdjacentElement("afterend", meta);
  }

  renderAiScale();
  renderClassifiersPage();
}

document.addEventListener("DOMContentLoaded", initAiBadges);

window.TypingAnimation = TypingAnimation;
window.CounterAnimation = CounterAnimation;
window.ComponentLoader = ComponentLoader;
