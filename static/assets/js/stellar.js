const CATALOGUE_KEY = [0];
const STORAGE_PREFIX = "stellarOS:";
const WALLPAPER_DATABASE = "stellarOS-wallpapers";
const WALLPAPER_STORE = "wallpapers";
let uploadedWallpaperUrl = null;

const apps = [
  { id: "browser", name: "Stellar Surf", color: ["#50b8dc", "#5668db"] },
  { id: "wordpad", name: "WordPad", color: ["#ffcf65", "#4773d6"] },
  { id: "calculator", name: "Calculator", color: ["#a98cff", "#6f67d9"] },
  { id: "calendar", name: "Calendar", color: ["#ff777d", "#d34471"] },
  { id: "paint", name: "Paint", color: ["#fc8cbd", "#a855c8"] },
  { id: "pixel-art", name: "Pixel Art", color: ["#65d6c5", "#4773d6"] },
  { id: "code", name: "Webpage Studio", color: ["#63ddb7", "#3b83c7"] },
  { id: "settings", name: "Settings", color: ["#a8b7cc", "#68778e"] },
];

const appIconShapes = {
  browser: '<circle cx="12" cy="12" r="9" fill="#fff" stroke="none"/><path d="M12 3a9 9 0 0 0 0 18c-2.5-2.4-3.8-5.5-3.8-9S9.5 5.4 12 3Zm0 0c2.5 2.4 3.8 5.5 3.8 9S14.5 18.6 12 21" fill="var(--glyph-from)" stroke="none"/><path d="M4 9h16v2H4zm0 4h16v2H4z" fill="var(--glyph-to)" stroke="none"/>',
  wordpad: '<path d="M6 3h8l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" fill="#fff" stroke="none"/><path d="M14 3v5h5" fill="var(--glyph-from)" stroke="none"/><path d="M8 11h8v1.6H8zm0 3.5h8v1.6H8zm0 3.5h5v1.6H8z" fill="var(--glyph-to)" stroke="none"/>',
  calculator: '<rect x="4" y="3" width="16" height="18" rx="3" fill="#fff" stroke="none"/><rect x="7" y="6" width="10" height="4" rx="1" fill="var(--glyph-to)" stroke="none"/><path d="M7 13h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2zm-8 4h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2z" fill="var(--glyph-from)" stroke="none"/>',
  calendar:
    '<rect x="3.5" y="5" width="17" height="16" rx="3" fill="#fff" stroke="none"/><path d="M7 3h2v5H7zm8 0h2v5h-2z" fill="var(--glyph-to)" stroke="none"/><path d="M4 9h16v3H4z" fill="var(--glyph-from)" stroke="none"/><path d="M7 14h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2zm-8 4h2v2H7zm4 0h2v2h-2z" fill="var(--glyph-to)" stroke="none"/>',
  paint:
    '<path d="M12 3a9 9 0 1 0 0 18h1.3a1.8 1.8 0 0 0 1.4-2.9 1.3 1.3 0 0 1 1-2.1H18a3 3 0 0 0 3-3c0-5.5-4-10-9-10Z" fill="#fff" stroke="none"/><circle cx="7.5" cy="11" r="1.4" fill="var(--glyph-from)" stroke="none"/><circle cx="10" cy="7.5" r="1.4" fill="var(--glyph-to)" stroke="none"/><circle cx="15" cy="8" r="1.4" fill="#f3a5dd" stroke="none"/>',
  "pixel-art":
    '<rect x="4" y="4" width="7" height="7" rx="1" fill="#fff" stroke="none"/><rect x="13" y="4" width="7" height="7" rx="1" fill="var(--glyph-from)" stroke="none"/><rect x="4" y="13" width="7" height="7" rx="1" fill="var(--glyph-to)" stroke="none"/><rect x="13" y="13" width="7" height="7" rx="1" fill="#fff" stroke="none"/>',
  code: '<path d="m8.5 6-6 6 6 6v-3.5L6 12l2.5-2.5Zm7 0v3.5L18 12l-2.5 2.5V18l6-6ZM13 4l-3 16h3l3-16z" fill="#fff" stroke="none"/>',
  catalog:
    '<rect x="4" y="4" width="7" height="7" rx="2" fill="#fff" stroke="none"/><rect x="13" y="4" width="7" height="7" rx="2" fill="var(--glyph-from)" stroke="none"/><rect x="4" y="13" width="7" height="7" rx="2" fill="var(--glyph-to)" stroke="none"/><rect x="13" y="13" width="7" height="7" rx="2" fill="#fff" opacity=".82" stroke="none"/>',
  settings: '<path d="m19.4 13 .1-2 1.5-1.2-1.7-3-1.9.7-1.7-1L15.4 4h-3.5l-.3 2.5-1.8 1-1.8-.7-1.7 3L8 11l-.1 2-1.5 1.2 1.7 3 1.9-.7 1.7 1 .3 2.5h3.5l.3-2.5 1.8-1 1.8.7 1.7-3z" fill="#fff" stroke="none"/><circle cx="13.7" cy="12" r="3" fill="var(--glyph-to)" stroke="none"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v6H5V6h6"/>',
};

const appById = new Map(apps.map(app => [app.id, app]));
const windows = new Map();
let topZIndex = 5;
let nextWindowOffset = 0;
let catalogue = [];

if (store.get("proxy") === null) store.set("proxy", "s" + "j");

function readLocal(key, fallback = "") {
  try {
    const value = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    return value === null ? fallback : value;
  } catch (error) {
    console.error(`StellarOS could not read ${key}:`, error);
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, value);
    return true;
  } catch (error) {
    console.error(`StellarOS could not save ${key}:`, error);
    return false;
  }
}

function openWallpaperDatabase() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("This browser does not support local wallpaper storage."));
      return;
    }
    const request = indexedDB.open(WALLPAPER_DATABASE, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(WALLPAPER_STORE)) request.result.createObjectStore(WALLPAPER_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open wallpaper storage."));
    request.onblocked = () => reject(new Error("Wallpaper storage is blocked by another browser tab."));
  });
}

async function saveUploadedWallpaper(file) {
  const database = await openWallpaperDatabase();
  try {
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(WALLPAPER_STORE, "readwrite");
      transaction.objectStore(WALLPAPER_STORE).put(file, "custom");
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not save the uploaded wallpaper."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Wallpaper saving was cancelled."));
    });
  } finally {
    database.close();
  }
}

async function loadUploadedWallpaper() {
  const database = await openWallpaperDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(WALLPAPER_STORE, "readonly");
      const request = transaction.objectStore(WALLPAPER_STORE).get("custom");
      let file = null;
      request.onsuccess = () => {
        file = request.result ?? null;
      };
      request.onerror = () => reject(request.error ?? new Error("Could not load the uploaded wallpaper."));
      transaction.oncomplete = () => resolve(file);
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not load the uploaded wallpaper."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Wallpaper loading was cancelled."));
    });
  } finally {
    database.close();
  }
}

async function deleteUploadedWallpaper() {
  const database = await openWallpaperDatabase();
  try {
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(WALLPAPER_STORE, "readwrite");
      transaction.objectStore(WALLPAPER_STORE).delete("custom");
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not remove the uploaded wallpaper."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Wallpaper removal was cancelled."));
    });
  } finally {
    database.close();
  }
}

function glyphMarkup(app) {
  const shape = appIconShapes[app.id] ?? appIconShapes.browser;
  return `<span class="app-glyph" style="--glyph-from:${app.color[0]};--glyph-to:${app.color[1]}"><svg class="stellar-app-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${shape}</svg></span>`;
}

function appButton(app, placement = "launcher") {
  const button = document.createElement("button");
  button.className = "";
  if (placement === "desktop") button.classList.add("desktop-shortcut");
  else if (placement === "dock") button.classList.add("dock-item");
  else button.classList.add("launcher-item");
  button.type = "button";
  button.dataset.app = app.id;
  button.setAttribute("aria-label", `Open ${app.name}`);
  button.innerHTML = `${glyphMarkup(app)}<span></span>`;
  button.querySelector("span:last-child").textContent = app.name;
  return button;
}

function renderShortcuts() {
  const shortcuts = document.getElementById("desktop-shortcuts");
  const dock = document.getElementById("dock");
  const desktopIds = ["browser", "wordpad", "calculator", "calendar", "paint", "pixel-art", "code"];
  const dockIds = ["browser", "wordpad", "calculator", "calendar", "paint", "pixel-art", "code"];

  shortcuts.replaceChildren(...desktopIds.map(id => appButton(appById.get(id), "desktop")));
  dock.replaceChildren(...dockIds.map(id => appButton(appById.get(id), "dock")));
  const divider = document.createElement("span");
  divider.className = "dock-divider";
  divider.setAttribute("aria-hidden", "true");
  dock.appendChild(divider);
  dock.appendChild(appButton(appById.get("settings"), "dock"));
}

function appTemplate(id) {
  if (id === "browser") {
    return { html: '<iframe class="browser-frame" title="Stellar Surf" src="/tabs"></iframe>' };
  }
  if (id === "wordpad") return { html: textAppMarkup("WordPad", "wordpad", "Start writing...") };
  if (id === "calculator") return { html: calculatorMarkup() };
  if (id === "calendar") return { html: calendarMarkup() };
  if (id === "paint") return { html: paintMarkup() };
  if (id === "pixel-art") return { html: pixelArtMarkup() };
  if (id === "code") return { html: codingMarkup() };
  if (id === "catalog") return { html: catalogMarkup() };
  return { html: settingsMarkup() };
}

function textAppMarkup(title, key, placeholder) {
  return `<div class="app-padding">
    <div class="app-toolbar"><h3>${title}</h3></div>
    <textarea class="local-editor" data-local-key="${key}" aria-label="${title}" placeholder="${placeholder}"></textarea>
    <p class="app-status" aria-live="polite">Saved on this device</p>
  </div>`;
}

function calculatorMarkup() {
  const keys = ["AC", "(", ")", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ".", "⌫", "="];
  return `<div class="app-padding"><div class="calculator">
    <input class="calculator-display" aria-label="Calculator display" value="0" inputmode="decimal" />
    <div class="calculator-keys">${keys.map(key => `<button type="button" class="${["÷", "×", "−", "+", "="].includes(key) ? "operator" : ""} ${key === "=" ? "equals" : ""}" data-calc-key="${key}">${key}</button>`).join("")}</div>
    <p class="app-status" aria-live="polite">Use the keypad or type an expression.</p>
  </div></div>`;
}

function calendarMarkup() {
  return `<div class="app-padding calendar-app">
    <div>
      <div class="calendar-controls"><button type="button" data-month="-1" aria-label="Previous month"><i class="fa-solid fa-chevron-left"></i></button><h3 id="calendar-month"></h3><button type="button" data-month="1" aria-label="Next month"><i class="fa-solid fa-chevron-right"></i></button></div>
      <div class="calendar-grid" id="calendar-grid"></div>
    </div>
    <div class="calendar-events"><h4>Upcoming</h4><div id="calendar-event-list"></div>
      <form class="calendar-add" id="calendar-add">
        <input name="title" type="text" maxlength="80" placeholder="Add an event" aria-label="Event name" required />
        <input name="date" type="date" aria-label="Event date" required />
        <button class="stellar-button" type="submit">Add event</button>
      </form>
    </div>
  </div>`;
}

function paintMarkup() {
  return `<div class="app-padding">
    <div class="app-toolbar paint-controls"><h3>Paint</h3><label>Color <input type="color" value="#302c61" data-paint-color aria-label="Brush color" /></label><label>Size <input type="range" min="1" max="30" value="5" data-paint-size aria-label="Brush size" /></label><button type="button" data-paint-erase aria-pressed="false">Eraser</button><button type="button" data-paint-clear>Clear</button><button type="button" data-paint-export>Export PNG</button><span class="app-status" data-paint-status aria-live="polite"></span></div>
    <div class="paint-canvas-wrap"><canvas class="paint-canvas" width="900" height="520" aria-label="Drawing canvas"></canvas></div>
  </div>`;
}

function pixelArtMarkup() {
  return `<div class="app-padding pixel-art-app">
    <div class="app-toolbar pixel-art-controls">
      <h3>Pixel Art</h3>
      <label>Color <input type="color" value="#302c61" data-pixel-color aria-label="Pixel color" /></label>
      <button type="button" data-pixel-erase aria-pressed="false">Eraser</button>
      <button type="button" data-pixel-clear>Clear</button>
      <button type="button" data-pixel-export>Export PNG</button>
    </div>
    <div class="pixel-art-stage">
      <div class="pixel-art-board">
        <canvas class="pixel-art-canvas" width="16" height="16" aria-label="16 by 16 pixel art canvas. Click or drag to draw."></canvas>
      </div>
      <p class="app-status" data-pixel-status aria-live="polite">16 × 16 pixels · Saved on this device</p>
    </div>
  </div>`;
}

function codingMarkup() {
  return `<div class="app-padding">
    <div class="app-toolbar"><h3>Webpage Studio</h3><button type="button" data-code-preview>Run preview</button></div>
    <div class="coding-layout"><textarea class="code-editor" aria-label="HTML code editor" spellcheck="false" placeholder="Write HTML, CSS, or JavaScript here..."></textarea><iframe class="code-preview" title="Code preview" sandbox="allow-scripts"></iframe></div>
    <p class="app-status" aria-live="polite">Code is saved on this device. Preview runs in an isolated frame.</p>
  </div>`;
}

function catalogMarkup() {
  return `<div class="app-padding">
    <div class="app-toolbar"><h3>Web Apps</h3><span class="app-status" data-catalog-status aria-live="polite">Loading apps…</span></div>
    <input class="catalog-search" type="search" placeholder="Search web apps" aria-label="Search web apps" />
    <div class="catalog-grid" data-catalog-grid></div>
  </div>`;
}

function settingsMarkup() {
  return `<div class="app-padding">
    <div class="app-toolbar"><h3>Settings</h3></div>
    <div class="settings-list">
      <label class="settings-row"><span>Appearance</span><select data-setting="appearance"><option value="dark">Midnight</option><option value="light">Starlight</option></select></label>
      <label class="settings-row"><span>Accent color</span><input data-setting="accent" type="color" value="#8b7bff" aria-label="Accent color" /></label>
      <label class="settings-row"><span>Wallpaper</span><select data-setting="wallpaper"><option value="aurora">Aurora</option><option value="dusk">Dusk</option><option value="ocean">Ocean</option><option value="custom">Uploaded image</option><option value="none">Solid color</option></select></label>
      <label class="settings-row"><span>Upload wallpaper</span><input data-wallpaper-upload type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp" aria-label="Upload wallpaper" /></label>
      <button class="settings-action" type="button" data-wallpaper-clear>Remove uploaded wallpaper</button>
    </div>
    <section class="settings-section" aria-labelledby="stellar-surf-settings-title">
      <h4 id="stellar-surf-settings-title">Stellar Surf</h4>
      <p>Browser settings for pages opened in Stellar Surf.</p>
      <div class="settings-list">
        <label class="settings-row"><span>Proxy engine</span><select data-browser-setting="proxy" aria-label="Proxy engine"><option value="sj">Scramjet (Default)</option><option value="uv">Ultraviolet</option></select></label>
        <label class="settings-row" data-browser-setting-row="transport"><span>Scramjet protocol</span><select data-browser-setting="transport" aria-label="Scramjet protocol"><option value="epoxy">Epoxy (Default)</option><option value="libcurl">Libcurl</option></select></label>
      </div>
      <p class="app-status" data-browser-settings-status aria-live="polite"></p>
    </section>
    <p class="app-status" data-settings-status aria-live="polite">Preferences and uploaded wallpapers stay in this browser.</p>
  </div>`;
}

function openApp(id, url = "") {
  const app = appById.get(id);
  if (!app) return;

  const existing = windows.get(id);
  if (existing) {
    existing.hidden = false;
    existing.style.display = "flex";
    focusWindow(existing);
    if (url) navigateBrowser(existing, url);
    updateDock();
    return;
  }

  const template = appTemplate(id);
  const windowElement = document.createElement("section");
  windowElement.className = "stellar-window";
  windowElement.dataset.app = id;
  windowElement.setAttribute("role", "dialog");
  windowElement.setAttribute("aria-label", app.name);
  windowElement.style.zIndex = String(++topZIndex);
  const offset = (nextWindowOffset++ % 8) * 28;
  windowElement.style.left = window.innerWidth <= 720 ? "8px" : `calc(50% - 340px + ${offset}px)`;
  windowElement.style.top = `calc(50% - 220px + ${offset}px)`;
  windowElement.innerHTML = `<header class="window-titlebar">
      <div class="window-controls">
        <button class="window-control close" type="button" data-window-action="close" aria-label="Close ${app.name}"></button>
        <button class="window-control minimize" type="button" data-window-action="minimize" aria-label="Minimize ${app.name}"></button>
        <button class="window-control maximize" type="button" data-window-action="maximize" aria-label="Maximize ${app.name}"></button>
      </div>
      <div class="window-title">${app.name}</div>
    </header><div class="window-content">${template.html}</div>`;
  if (id === "browser") windowElement.querySelector(".window-content").classList.add("browser-content");

  document.getElementById("window-layer").appendChild(windowElement);
  windows.set(id, windowElement);
  focusWindow(windowElement);
  bindWindow(windowElement);
  initializeApp(id, windowElement);
  if (id === "browser" && url) navigateBrowser(windowElement, url);
  updateDock();
}

function focusWindow(element) {
  element.style.zIndex = String(++topZIndex);
  document.getElementById("active-app-label").textContent = appById.get(element.dataset.app)?.name ?? "Desktop";
  document.querySelectorAll(".stellar-window").forEach(windowElement => {
    windowElement.classList.toggle("is-focused", windowElement === element);
  });
}

function bindWindow(element) {
  element.addEventListener("pointerdown", () => focusWindow(element));
  const titlebar = element.querySelector(".window-titlebar");
  titlebar.addEventListener("pointerdown", event => {
    if (event.target.closest("button") || element.classList.contains("is-maximized")) return;
    event.preventDefault();
    const startX = event.clientX;
    const startY = event.clientY;
    const rect = element.getBoundingClientRect();
    const layer = element.parentElement;
    const layerRect = layer.getBoundingClientRect();
    const startLeft = rect.left - layerRect.left;
    const startTop = rect.top - layerRect.top;
    const move = moveEvent => {
      const maxLeft = Math.max(0, layer.clientWidth - element.offsetWidth);
      const maxTop = Math.max(0, layer.clientHeight - element.offsetHeight);
      element.style.left = `${Math.max(0, Math.min(maxLeft, startLeft + moveEvent.clientX - startX))}px`;
      element.style.top = `${Math.max(0, Math.min(maxTop, startTop + moveEvent.clientY - startY))}px`;
    };
    const finish = () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", finish);
      document.removeEventListener("pointercancel", finish);
    };
    titlebar.setPointerCapture(event.pointerId);
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", finish, { once: true });
    document.addEventListener("pointercancel", finish, { once: true });
  });

  element.querySelectorAll("[data-window-action]").forEach(button => {
    button.addEventListener("click", () => {
      const action = button.dataset.windowAction;
      if (action === "close") {
        windows.delete(element.dataset.app);
        element.remove();
        updateDock();
        document.getElementById("active-app-label").textContent = "Desktop";
      } else if (action === "minimize") {
        element.style.display = "none";
        updateDock();
      } else {
        if (element.classList.toggle("is-maximized")) {
          element.dataset.restoreGeometry = JSON.stringify({
            left: element.style.left,
            top: element.style.top,
            width: element.style.width,
            height: element.style.height,
          });
          Object.assign(element.style, {
            left: "8px",
            top: "0px",
            width: "calc(100vw - 16px)",
            height: "100%",
          });
        } else {
          try {
            const geometry = JSON.parse(element.dataset.restoreGeometry);
            Object.assign(element.style, geometry);
          } catch (error) {
            console.error("StellarOS could not restore window size:", error);
          }
        }
      }
    });
  });
}

function updateDock() {
  document.querySelectorAll(".dock-item[data-app]").forEach(button => {
    const appWindow = windows.get(button.dataset.app);
    button.classList.toggle("is-open", Boolean(appWindow && appWindow.style.display !== "none"));
  });
}

function initializeApp(id, element) {
  if (id === "browser") return;
  if (id === "wordpad") initializeWordPad(element);
  if (id === "calculator") initializeCalculator(element);
  if (id === "calendar") initializeCalendar(element);
  if (id === "paint") initializePaint(element);
  if (id === "pixel-art") initializePixelArt(element);
  if (id === "code") initializeCoding(element);
  if (id === "catalog") initializeCatalog(element);
  if (id === "settings") initializeSettings(element);
}

function initializeWordPad(element) {
  const editor = element.querySelector("[data-local-key]");
  const status = element.querySelector(".app-status");
  const savedContent = readLocal("wordpad", null);
  if (savedContent === null) {
    const notes = readLocal("notes");
    const text = readLocal("text");
    editor.value = [notes, text].filter(Boolean).join("\n\n");
    if ((notes || text) && !writeLocal("wordpad", editor.value)) {
      status.textContent = "Could not combine previous writing. Changes may not be saved.";
    }
  } else {
    editor.value = savedContent;
  }
  editor.addEventListener("input", () => {
    status.textContent = writeLocal("wordpad", editor.value) ? "Saved on this device" : "Could not save. Browser storage may be full.";
  });
}

function calculate(expression) {
  const source = expression.replaceAll("×", "*").replaceAll("÷", "/").replaceAll("−", "-").replace(/\s/g, "");
  const tokens = source.match(/\d*\.?\d+|[()+*/-]/g) ?? [];
  if (!source || tokens.join("") !== source) throw new Error("Invalid expression");
  let index = 0;

  function primary() {
    if (tokens[index] === "-") {
      index++;
      return -primary();
    }
    if (tokens[index] === "+") {
      index++;
      return primary();
    }
    if (tokens[index] === "(") {
      index++;
      const value = addition();
      if (tokens[index] !== ")") throw new Error("Missing closing parenthesis");
      index++;
      return value;
    }
    const token = tokens[index++];
    if (!token || !/^\d*\.?\d+$/.test(token)) throw new Error("Expected a number");
    return Number(token);
  }

  function multiplication() {
    let value = primary();
    while (tokens[index] === "*" || tokens[index] === "/") {
      const operator = tokens[index++];
      const right = primary();
      if (operator === "/" && right === 0) throw new Error("Cannot divide by zero");
      value = operator === "*" ? value * right : value / right;
    }
    return value;
  }

  function addition() {
    let value = multiplication();
    while (tokens[index] === "+" || tokens[index] === "-") {
      const operator = tokens[index++];
      const right = multiplication();
      value = operator === "+" ? value + right : value - right;
    }
    return value;
  }

  const result = addition();
  if (index !== tokens.length || !Number.isFinite(result)) throw new Error("Invalid expression");
  return Number(result.toPrecision(12)).toString();
}

function initializeCalculator(element) {
  const display = element.querySelector(".calculator-display");
  const status = element.querySelector(".app-status");
  element.querySelectorAll("[data-calc-key]").forEach(button => {
    button.addEventListener("click", () => {
      const key = button.dataset.calcKey;
      if (key === "AC") {
        display.value = "0";
        status.textContent = "Use the keypad or type an expression.";
      } else if (key === "⌫") {
        display.value = display.value.length > 1 ? display.value.slice(0, -1) : "0";
      } else if (key === "=") {
        try {
          display.value = calculate(display.value);
          status.textContent = "Calculated.";
        } catch (error) {
          status.textContent = error.message;
        }
      } else {
        display.value = display.value === "0" && /^\d$/.test(key) ? key : display.value + key;
      }
    });
  });
  display.addEventListener("keydown", event => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    try {
      display.value = calculate(display.value);
      status.textContent = "Calculated.";
    } catch (error) {
      status.textContent = error.message;
    }
  });
}

function getEvents() {
  try {
    const saved = JSON.parse(readLocal("calendar-events", "[]"));
    return Array.isArray(saved) ? saved.filter(event => typeof event.title === "string" && typeof event.date === "string") : [];
  } catch (error) {
    console.error("StellarOS could not parse saved calendar events:", error);
    return [];
  }
}

function localDateValue(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function initializeCalendar(element) {
  const now = new Date();
  let shownMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthLabel = element.querySelector("#calendar-month");
  const grid = element.querySelector("#calendar-grid");
  const eventList = element.querySelector("#calendar-event-list");
  const eventForm = element.querySelector("#calendar-add");
  const dateInput = eventForm.elements.date;
  dateInput.value = localDateValue();

  function render() {
    monthLabel.textContent = shownMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    const firstDay = new Date(shownMonth.getFullYear(), shownMonth.getMonth(), 1);
    const offset = (firstDay.getDay() + 6) % 7;
    const dayCount = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + 1, 0).getDate();
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => `<span class="calendar-day-name">${day}</span>`);
    for (let blank = 0; blank < offset; blank++) days.push('<span class="calendar-day empty" aria-hidden="true"></span>');
    for (let day = 1; day <= dayCount; day++) {
      const isToday = day === now.getDate() && shownMonth.getMonth() === now.getMonth() && shownMonth.getFullYear() === now.getFullYear();
      days.push(`<span class="calendar-day${isToday ? " today" : ""}"><span class="calendar-date-number">${day}</span></span>`);
    }
    grid.innerHTML = days.join("");

    const monthKey = `${shownMonth.getFullYear()}-${String(shownMonth.getMonth() + 1).padStart(2, "0")}`;
    const events = getEvents()
      .filter(event => event.date.startsWith(monthKey))
      .sort((a, b) => a.date.localeCompare(b.date));
    eventList.replaceChildren();
    if (events.length === 0) {
      const empty = document.createElement("p");
      empty.className = "app-status";
      empty.textContent = "No events this month.";
      eventList.appendChild(empty);
    } else {
      events.forEach(event => {
        const item = document.createElement("div");
        item.className = "calendar-event";
        const eventDate = new Date(`${event.date}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });
        item.textContent = [eventDate, " · ", event.title].join("");
        eventList.appendChild(item);
      });
    }
  }

  element.querySelectorAll("[data-month]").forEach(button => {
    button.addEventListener("click", () => {
      shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + Number(button.dataset.month), 1);
      render();
    });
  });
  eventForm.addEventListener("submit", event => {
    event.preventDefault();
    const title = eventForm.elements.title.value.trim();
    const date = eventForm.elements.date.value;
    if (!title || !date) return;
    const events = getEvents();
    events.push({ title, date });
    if (!writeLocal("calendar-events", JSON.stringify(events))) return;
    eventForm.reset();
    dateInput.value = localDateValue();
    render();
  });
  render();
}

function initializePaint(element) {
  const canvas = element.querySelector(".paint-canvas");
  const context = canvas.getContext("2d");
  const colorInput = element.querySelector("[data-paint-color]");
  const sizeInput = element.querySelector("[data-paint-size]");
  const eraseButton = element.querySelector("[data-paint-erase]");
  const status = element.querySelector("[data-paint-status]");
  const saved = readLocal("paint-canvas");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  if (saved) {
    const image = new Image();
    image.onload = () => context.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.onerror = () => {
      status.textContent = "Saved drawing could not be loaded.";
    };
    image.src = saved;
  }
  let drawing = false;
  let erasing = false;

  function point(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) * canvas.width) / rect.width,
      y: ((event.clientY - rect.top) * canvas.height) / rect.height,
    };
  }

  function applyBrush() {
    context.lineWidth = Number(sizeInput.value);
    context.lineCap = "round";
    context.strokeStyle = erasing ? "#ffffff" : colorInput.value;
  }

  canvas.addEventListener("pointerdown", event => {
    drawing = true;
    canvas.setPointerCapture(event.pointerId);
    const current = point(event);
    context.beginPath();
    context.moveTo(current.x, current.y);
    applyBrush();
    context.lineTo(current.x + 0.1, current.y + 0.1);
    context.stroke();
  });
  canvas.addEventListener("pointermove", event => {
    if (!drawing) return;
    const current = point(event);
    applyBrush();
    context.lineTo(current.x, current.y);
    context.stroke();
  });
  const stopDrawing = () => {
    if (!drawing) return;
    drawing = false;
    status.textContent = writeLocal("paint-canvas", canvas.toDataURL("image/png")) ? "Saved on this device" : "Could not save drawing.";
  };
  canvas.addEventListener("pointerup", stopDrawing);
  canvas.addEventListener("pointercancel", stopDrawing);
  eraseButton.addEventListener("click", () => {
    erasing = !erasing;
    eraseButton.setAttribute("aria-pressed", String(erasing));
    status.textContent = erasing ? "Eraser selected" : "Brush selected";
  });
  element.querySelector("[data-paint-clear]").addEventListener("click", () => {
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    status.textContent = writeLocal("paint-canvas", canvas.toDataURL("image/png")) ? "Canvas cleared" : "Could not save canvas.";
  });
  element.querySelector("[data-paint-export]").addEventListener("click", () => {
    const link = document.createElement("a");
    try {
      link.href = canvas.toDataURL("image/png");
      link.download = "stellar-painting.png";
      document.body.append(link);
      link.click();
      status.textContent = "PNG exported.";
    } catch (error) {
      status.textContent = "Could not export the drawing.";
      console.error("StellarOS could not export the painting:", error);
    } finally {
      link.remove();
    }
  });
}

function initializePixelArt(element) {
  const canvas = element.querySelector(".pixel-art-canvas");
  const context = canvas.getContext("2d");
  const colorInput = element.querySelector("[data-pixel-color]");
  const eraseButton = element.querySelector("[data-pixel-erase]");
  const status = element.querySelector("[data-pixel-status]");
  const pixelCount = canvas.width * canvas.height;
  const pixels = Array(pixelCount).fill("#ffffff");
  const saved = readLocal("pixel-art");

  if (saved) {
    try {
      const savedPixels = JSON.parse(saved);
      if (!Array.isArray(savedPixels) || savedPixels.length !== pixelCount || savedPixels.some(color => typeof color !== "string" || !/^#[\da-f]{6}$/i.test(color))) {
        throw new Error("Saved pixel art has an invalid format.");
      }
      pixels.splice(0, pixelCount, ...savedPixels);
    } catch (error) {
      status.textContent = "Saved pixel art could not be loaded.";
      console.error("StellarOS could not load saved pixel art:", error);
    }
  }

  function drawAllPixels() {
    for (let index = 0; index < pixelCount; index++) {
      context.fillStyle = pixels[index];
      context.fillRect(index % canvas.width, Math.floor(index / canvas.width), 1, 1);
    }
  }

  function savePixels() {
    status.textContent = writeLocal("pixel-art", JSON.stringify(pixels)) ? "Saved on this device" : "Could not save pixel art.";
  }

  function paintPixel(event) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(0, Math.min(canvas.width - 1, Math.floor(((event.clientX - rect.left) / rect.width) * canvas.width)));
    const y = Math.max(0, Math.min(canvas.height - 1, Math.floor(((event.clientY - rect.top) / rect.height) * canvas.height)));
    const index = y * canvas.width + x;
    const color = erasing ? "#ffffff" : colorInput.value;
    if (pixels[index] === color) return;
    pixels[index] = color;
    context.fillStyle = color;
    context.fillRect(x, y, 1, 1);
  }

  let drawing = false;
  let erasing = false;
  context.imageSmoothingEnabled = false;
  drawAllPixels();

  canvas.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    event.preventDefault();
    drawing = true;
    canvas.setPointerCapture(event.pointerId);
    paintPixel(event);
  });
  canvas.addEventListener("pointermove", event => {
    if (drawing) paintPixel(event);
  });
  const stopDrawing = () => {
    if (!drawing) return;
    drawing = false;
    savePixels();
  };
  canvas.addEventListener("pointerup", stopDrawing);
  canvas.addEventListener("pointercancel", stopDrawing);

  eraseButton.addEventListener("click", () => {
    erasing = !erasing;
    eraseButton.setAttribute("aria-pressed", String(erasing));
    status.textContent = erasing ? "Eraser selected" : "Pencil selected";
  });
  element.querySelector("[data-pixel-clear]").addEventListener("click", () => {
    pixels.fill("#ffffff");
    drawAllPixels();
    savePixels();
  });
  element.querySelector("[data-pixel-export]").addEventListener("click", () => {
    const link = document.createElement("a");
    try {
      link.href = canvas.toDataURL("image/png");
      link.download = "stellar-pixel-art.png";
      document.body.append(link);
      link.click();
      status.textContent = "PNG exported.";
    } catch (error) {
      status.textContent = "Could not export pixel art.";
      console.error("StellarOS could not export pixel art:", error);
    } finally {
      link.remove();
    }
  });
}

function initializeCoding(element) {
  const editor = element.querySelector(".code-editor");
  const preview = element.querySelector(".code-preview");
  const initialCode = '<!doctype html>\n<html>\n  <body style="font-family: system-ui; padding: 2rem">\n    <h1>Hello, StellarOS!</h1>\n    <p>Make something wonderful.</p>\n  </body>\n</html>';
  editor.value = readLocal("code", initialCode);
  const run = () => {
    preview.srcdoc = editor.value;
  };
  editor.addEventListener("input", () => {
    writeLocal("code", editor.value);
  });
  element.querySelector("[data-code-preview]").addEventListener("click", run);
  run();
}

function decodeCatalogue(payload) {
  const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - (normalized.length % 4)) % 4));
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index) ^ CATALOGUE_KEY[index % CATALOGUE_KEY.length];
  return JSON.parse(new TextDecoder().decode(bytes));
}

async function fetchCatalogue() {
  let response = await fetch("/assets/json/apps.json");
  if (!response.ok) response = await fetch("/assets/json/apps.min.json");
  if (!response.ok) throw new Error(`Could not load the app catalog (${response.status}).`);
  const payload = await response.json();
  const result = typeof payload === "string" ? decodeCatalogue(payload) : payload;
  if (!Array.isArray(result)) throw new Error("The app catalog has an unexpected format.");
  return result.filter(app => typeof app.name === "string" && (typeof app.link === "string" || Array.isArray(app.links)));
}

function catalogTarget(app) {
  const target = app.link || app.links?.find(link => typeof link.url === "string")?.url;
  if (typeof target !== "string") return null;
  try {
    const url = new URL(target);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function removeWhiteMatte(image) {
  const scale = Math.min(1, 96 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Canvas is unavailable for icon processing.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = pixels;
  const width = canvas.width;
  const height = canvas.height;
  const visited = new Uint8Array(width * height);
  const queue = new Uint32Array(width * height);
  let head = 0;
  let tail = 0;

  function addIfWhite(index) {
    if (visited[index]) return;
    visited[index] = 1;
    const offset = index * 4;
    const red = data[offset];
    const green = data[offset + 1];
    const blue = data[offset + 2];
    const lightest = Math.max(red, green, blue);
    const darkest = Math.min(red, green, blue);
    if (data[offset + 3] && darkest >= 228 && lightest - darkest <= 24) queue[tail++] = index;
  }

  for (let x = 0; x < width; x++) {
    addIfWhite(x);
    addIfWhite((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    addIfWhite(y * width);
    addIfWhite(y * width + width - 1);
  }

  while (head < tail) {
    const index = queue[head++];
    data[index * 4 + 3] = 0;
    const x = index % width;
    const y = Math.floor(index / width);
    if (x > 0) addIfWhite(index - 1);
    if (x + 1 < width) addIfWhite(index + 1);
    if (y > 0) addIfWhite(index - width);
    if (y + 1 < height) addIfWhite(index + width);
  }

  context.putImageData(pixels, 0, 0);
  return canvas.toDataURL("image/png");
}

function renderCatalog(element, search = "") {
  const grid = element.querySelector("[data-catalog-grid]");
  const needle = search.trim().toLowerCase();
  const visible = catalogue.filter(app => app.name.toLowerCase().includes(needle) && catalogTarget(app));
  grid.replaceChildren();
  if (!visible.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = catalogue.length ? "No apps match your search." : "No web apps are available.";
    grid.appendChild(empty);
    return;
  }

  visible.slice(0, 240).forEach(app => {
    const button = document.createElement("button");
    button.className = "catalog-item";
    button.type = "button";
    button.setAttribute("aria-label", `Open ${app.name} in Stellar Surf`);
    const icon = document.createElement("span");
    icon.className = "app-glyph catalog-app-glyph";
    const linkIndicator = document.createElement("span");
    linkIndicator.className = "catalog-link-indicator";
    linkIndicator.setAttribute("aria-hidden", "true");
    linkIndicator.innerHTML = `<svg class="stellar-app-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${appIconShapes.external}</svg>`;

    if (typeof app.image === "string" && app.image.startsWith("/") && !app.image.startsWith("//")) {
      const image = document.createElement("img");
      image.className = "catalog-app-icon";
      image.alt = "";
      image.loading = "lazy";
      image.draggable = false;
      image.addEventListener(
        "error",
        () => {
          image.remove();
          const fallback = document.createElement("svg");
          fallback.classList.add("stellar-app-icon");
          fallback.setAttribute("viewBox", "0 0 24 24");
          fallback.setAttribute("aria-hidden", "true");
          fallback.innerHTML = appIconShapes.browser;
          icon.insertBefore(fallback, linkIndicator);
        },
        { once: true },
      );
      image.addEventListener(
        "load",
        () => {
          try {
            image.src = removeWhiteMatte(image);
          } catch (error) {
            console.error(`StellarOS could not remove the white background from ${app.name}'s icon:`, error);
          }
        },
        { once: true },
      );
      icon.appendChild(image);
      image.src = app.image;
    } else {
      const fallback = document.createElement("svg");
      fallback.classList.add("stellar-app-icon");
      fallback.setAttribute("viewBox", "0 0 24 24");
      fallback.setAttribute("aria-hidden", "true");
      fallback.innerHTML = appIconShapes.browser;
      icon.appendChild(fallback);
    }

    icon.appendChild(linkIndicator);
    const label = document.createElement("span");
    label.textContent = app.name;
    button.append(icon, label);
    button.addEventListener("click", () => openApp("browser", catalogTarget(app)));
    grid.appendChild(button);
  });
}

async function initializeCatalog(element) {
  const status = element.querySelector("[data-catalog-status]");
  const search = element.querySelector(".catalog-search");
  search.addEventListener("input", () => renderCatalog(element, search.value));
  try {
    catalogue = await fetchCatalogue();
    status.textContent = `${catalogue.length} apps · opened in Stellar Surf`;
    renderCatalog(element, search.value);
  } catch (error) {
    status.textContent = "Catalog unavailable";
    console.error("StellarOS could not load the Interstellar app catalog:", error);
    const grid = element.querySelector("[data-catalog-grid]");
    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent = error.message;
    grid.replaceChildren(message);
  }
}

function navigateBrowser(browserWindow, url) {
  const frame = browserWindow.querySelector(".browser-frame");
  if (frame.dataset.ready === "true") {
    frame.contentWindow.postMessage({ type: "stellar:browser-navigate", value: url }, location.origin);
  } else {
    frame.dataset.pendingUrl = url;
  }
}

async function applyAppearance() {
  const appearance = readLocal("appearance", "dark");
  const accent = readLocal("accent", "#8b7bff");
  const wallpaper = readLocal("wallpaper", "aurora");
  document.body.dataset.appearance = appearance;
  document.body.style.setProperty("--stellar-accent", accent);
  const backgrounds =
    appearance === "light"
      ? {
          aurora: "radial-gradient(ellipse at 18% 82%, rgba(137,197,230,.65), transparent 42%), radial-gradient(ellipse at 78% 18%, rgba(205,176,236,.65), transparent 38%), linear-gradient(135deg,#e4f0fa,#f2eafb 55%,#eaf0f6)",
          dusk: "radial-gradient(ellipse at 22% 88%, rgba(240,172,167,.62), transparent 45%), radial-gradient(ellipse at 80% 18%, rgba(196,162,220,.65), transparent 40%), linear-gradient(135deg,#f6e8ed,#f4e4f0 55%,#e9edf7)",
          ocean: "radial-gradient(ellipse at 18% 84%, rgba(119,208,211,.62), transparent 44%), radial-gradient(ellipse at 82% 18%, rgba(145,178,231,.68), transparent 40%), linear-gradient(135deg,#e2f2f3,#e5eafa 55%,#e9eff4)",
          none: "#e9ebf5",
        }
      : {
          aurora: "radial-gradient(ellipse at 18% 82%, rgba(35,82,126,.46), transparent 42%), radial-gradient(ellipse at 78% 18%, rgba(103,56,149,.43), transparent 38%), linear-gradient(135deg,#101623,#19152b 55%,#10151f)",
          dusk: "radial-gradient(ellipse at 22% 88%, rgba(221,107,117,.42), transparent 45%), radial-gradient(ellipse at 80% 18%, rgba(122,76,156,.45), transparent 40%), linear-gradient(135deg,#1d1728,#34213b 55%,#111522)",
          ocean: "radial-gradient(ellipse at 18% 84%, rgba(31,130,160,.48), transparent 44%), radial-gradient(ellipse at 82% 18%, rgba(39,77,157,.47), transparent 40%), linear-gradient(135deg,#0c1a28,#14283c 55%,#10151f)",
          none: "#11131c",
        };
  if (wallpaper === "custom") {
    const image = await loadUploadedWallpaper();
    if (!image) throw new Error("No uploaded wallpaper is available.");
    const imageUrl = URL.createObjectURL(image);
    const overlay = appearance === "light" ? "rgba(255,255,255,.3)" : "rgba(8,12,22,.24)";
    document.body.style.background = `linear-gradient(${overlay},${overlay}), url("${imageUrl}") center / cover fixed`;
    if (uploadedWallpaperUrl) URL.revokeObjectURL(uploadedWallpaperUrl);
    uploadedWallpaperUrl = imageUrl;
    return;
  }
  if (uploadedWallpaperUrl) URL.revokeObjectURL(uploadedWallpaperUrl);
  uploadedWallpaperUrl = null;
  document.body.style.background = backgrounds[wallpaper] ?? backgrounds.aurora;
}

function initializeSettings(element) {
  const appearance = element.querySelector('[data-setting="appearance"]');
  const accent = element.querySelector('[data-setting="accent"]');
  const wallpaper = element.querySelector('[data-setting="wallpaper"]');
  const upload = element.querySelector("[data-wallpaper-upload]");
  const clearWallpaper = element.querySelector("[data-wallpaper-clear]");
  const status = element.querySelector("[data-settings-status]");
  const proxyEngine = element.querySelector('[data-browser-setting="proxy"]');
  const scramjetProtocol = element.querySelector('[data-browser-setting="transport"]');
  const protocolRow = element.querySelector('[data-browser-setting-row="transport"]');
  const browserSettingsStatus = element.querySelector("[data-browser-settings-status]");
  appearance.value = readLocal("appearance", "dark");
  accent.value = readLocal("accent", "#8b7bff");
  wallpaper.value = readLocal("wallpaper", "aurora");
  proxyEngine.value = store.get("proxy") === "uv" ? "uv" : "sj";
  scramjetProtocol.value = store.get("transport") === "libcurl" ? "libcurl" : "epoxy";
  protocolRow.hidden = proxyEngine.value !== "sj";
  proxyEngine.addEventListener("change", () => {
    store.set("proxy", proxyEngine.value);
    if (store.get("proxy") !== proxyEngine.value) {
      browserSettingsStatus.textContent = "Could not save the proxy engine setting.";
      return;
    }
    protocolRow.hidden = proxyEngine.value !== "sj";
    browserSettingsStatus.textContent = `Saved. New pages in Stellar Surf will use ${proxyEngine.value === "sj" ? "Scramjet" : "Ultraviolet"}.`;
  });
  scramjetProtocol.addEventListener("change", () => {
    store.set("transport", scramjetProtocol.value);
    browserSettingsStatus.textContent = store.get("transport") === scramjetProtocol.value ? "Saved. Reload Stellar Surf to apply the protocol." : "Could not save the Scramjet protocol setting.";
  });
  if (!wallpaper.value) wallpaper.value = "aurora";
  if (wallpaper.value === "custom") {
    applyAppearance().catch(error => {
      status.textContent = `Could not load uploaded wallpaper: ${error.message}`;
      console.error("StellarOS could not load the uploaded wallpaper:", error);
    });
  }
  for (const control of [appearance, accent, wallpaper]) {
    control.addEventListener("change", async () => {
      const success = writeLocal(control.dataset.setting, control.value);
      if (!success) {
        status.textContent = "Could not save preferences.";
        return;
      }
      try {
        await applyAppearance();
        status.textContent = "Preferences saved on this device.";
      } catch (error) {
        status.textContent = `Could not apply preferences: ${error.message}`;
        console.error("StellarOS could not apply appearance preferences:", error);
      }
    });
  }
  upload.addEventListener("change", async () => {
    const file = upload.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif", "image/bmp"].includes(file.type)) {
      status.textContent = "Choose a PNG, JPEG, WebP, GIF, AVIF, or BMP image.";
      upload.value = "";
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      status.textContent = "Choose an image smaller than 20 MB.";
      upload.value = "";
      return;
    }
    upload.disabled = true;
    try {
      await saveUploadedWallpaper(file);
      if (!writeLocal("wallpaper", "custom")) throw new Error("The image was uploaded, but the wallpaper preference could not be saved.");
      wallpaper.value = "custom";
      await applyAppearance();
      status.textContent = `${file.name} is now your wallpaper.`;
    } catch (error) {
      status.textContent = `Could not upload wallpaper: ${error.message}`;
      console.error("StellarOS could not upload a wallpaper:", error);
    } finally {
      upload.disabled = false;
      upload.value = "";
    }
  });
  clearWallpaper.addEventListener("click", async () => {
    try {
      await deleteUploadedWallpaper();
      if (wallpaper.value === "custom") {
        if (!writeLocal("wallpaper", "aurora")) throw new Error("The uploaded image was removed, but the wallpaper preference could not be saved.");
        wallpaper.value = "aurora";
      }
      await applyAppearance();
      status.textContent = "Uploaded wallpaper removed.";
    } catch (error) {
      status.textContent = `Could not remove wallpaper: ${error.message}`;
      console.error("StellarOS could not remove the uploaded wallpaper:", error);
    }
  });
}

function openLauncher() {
  const panel = document.getElementById("launcher-panel");
  panel.hidden = false;
  renderLauncher(document.getElementById("launcher-search").value);
  document.getElementById("launcher-search").focus();
}

function renderLauncher(search = "") {
  const grid = document.getElementById("launcher-apps");
  const needle = search.trim().toLowerCase();
  const visible = apps.filter(app => app.name.toLowerCase().includes(needle));
  const results = visible.map(app => appButton(app));
  if (needle) {
    const webSearch = document.createElement("button");
    webSearch.className = "launcher-item";
    webSearch.type = "button";
    webSearch.innerHTML = `${glyphMarkup({ id: "search", color: ["#50b8dc", "#5668db"] })}<span></span>`;
    webSearch.querySelector("span:last-child").textContent = `Search the web for “${search.trim()}”`;
    webSearch.addEventListener("click", () => {
      document.getElementById("launcher-panel").hidden = true;
      openApp("browser", search.trim());
    });
    results.push(webSearch);
  }
  grid.replaceChildren(...results);
}

function updateClock() {
  document.getElementById("system-clock").textContent = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());
}

document.addEventListener("click", event => {
  const button = event.target.closest("button[data-app]");
  if (button) {
    const panel = document.getElementById("launcher-panel");
    if (button.closest("#launcher-panel")) panel.hidden = true;
    openApp(button.dataset.app);
  }
});

document.getElementById("system-menu").addEventListener("click", openLauncher);
document.getElementById("desktop-search").addEventListener("click", openLauncher);
document.getElementById("close-launcher").addEventListener("click", () => {
  document.getElementById("launcher-panel").hidden = true;
});
document.getElementById("launcher-search").addEventListener("input", event => renderLauncher(event.target.value));
document.getElementById("launcher-search").addEventListener("keydown", event => {
  if (event.key !== "Enter" || !event.currentTarget.value.trim()) return;
  const value = event.currentTarget.value.trim();
  document.getElementById("launcher-panel").hidden = true;
  openApp("browser", value);
});
document.addEventListener("keydown", event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    openLauncher();
  }
  if (event.key === "Escape") document.getElementById("launcher-panel").hidden = true;
});

window.addEventListener("message", event => {
  if (event.origin !== location.origin || event.data?.type !== "stellar:browser-ready") return;
  const frame = Array.from(document.querySelectorAll(".browser-frame")).find(candidate => candidate.contentWindow === event.source);
  if (!frame) return;
  frame.dataset.ready = "true";
  const pendingUrl = frame.dataset.pendingUrl;
  if (!pendingUrl) return;
  delete frame.dataset.pendingUrl;
  frame.contentWindow.postMessage({ type: "stellar:browser-navigate", value: pendingUrl }, location.origin);
});

renderShortcuts();
applyAppearance().catch(error => console.error("StellarOS could not apply appearance preferences:", error));
updateClock();
setInterval(updateClock, 30000);

window.addEventListener("resize", () => {
  if (window.innerWidth > 720) return;
  windows.forEach(element => {
    if (!element.classList.contains("is-maximized")) element.style.left = "10px";
  });
});
