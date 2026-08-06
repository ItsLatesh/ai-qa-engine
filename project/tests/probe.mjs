import { extractComponents, extractNavigation } from "/project/tests/.tmp/discovery.js";

const html = `<button>Buy</button><button aria-label="Close">×</button>
    <input type="text"><input type="checkbox"><input type="date">
    <textarea></textarea><select><option>a</option></select>
    <table><tr><td>x</td></tr></table><img src="a.png">
    <div class="modal-tooltip"><nav>Nav</nav><header>H</header><footer>F</footer>`;

const c = extractComponents(html);
console.log("inputTypes:", JSON.stringify(c.inputTypes));
console.log("checkboxes:", c.checkboxes, "datePickers:", c.datePickers, "modals:", c.modals, "tooltips:", c.tooltips, "radios:", c.radios);

const navHtml = `<nav aria-label="Main"><a href="/pricing">Pricing</a><a href="/docs">Docs</a></nav>
    <footer><a href="/about">About</a></footer>
    <nav aria-label="breadcrumb"><a href="/">Home</a></nav>`;
const nav = extractNavigation(navHtml, "https://example.com/");
console.log("nav sections:", JSON.stringify(nav.sections));
console.log("breadcrumb:", nav.breadcrumb);
