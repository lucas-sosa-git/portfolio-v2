import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const readProjectFile = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const template = readProjectFile("templates/sobre-mi.html");
const component = readProjectFile(
  "src/components/about/AboutSectionMotion.jsx",
);
const styles = readProjectFile("styles/main.css");

test("about follows the requested semantic reading order", () => {
  const indexPosition = template.indexOf(">SOBRE MÍ</p>");
  const titlePosition = template.indexOf("data-about-title");
  const photoPosition = template.indexOf("data-about-photo");
  const detailPosition = template.indexOf('class="about-role"');

  assert.ok(indexPosition >= 0 && indexPosition < titlePosition);
  assert.ok(titlePosition < photoPosition);
  assert.ok(photoPosition < detailPosition);
  assert.equal(template.match(/class="about-area"/g)?.length, 3);
  assert.match(template, /<dl class="about-areas"/);
  assert.doesNotMatch(template, /about-list|about-lead/);
});

test("about motion uses one scoped, one-shot Anime.js timeline", () => {
  assert.equal(component.match(/createTimeline\(/g)?.length, 1);
  assert.equal(component.match(/new IntersectionObserver\(/g)?.length, 1);
  assert.match(component, /mobile: "\(max-width: 760px\)"/);
  assert.match(component, /self\.matches\.mobile/);
  assert.match(component, /scrambleText\(\{/);
  assert.match(component, /observer\?\.disconnect\(\)/);
  assert.match(component, /scope\.revert\(\)/);
  assert.doesNotMatch(component, /requestAnimationFrame|setTimeout|setInterval/);
});

test("about reserves the final title and provides reduced motion styles", () => {
  assert.match(template, /class="about-title-reserve"/);
  assert.match(template, /aria-label="Primero entiendo el problema\."/);
  assert.match(
    component,
    /const FINAL_TITLE = "Primero entiendo el problema\."/,
  );
  assert.doesNotMatch(template, /datos desordenados|procesos claros/);
  assert.match(styles, /\.about-title-reserve\s*{[^}]*visibility:hidden/s);
  assert.match(styles, /@media \(prefers-reduced-motion:reduce\)/);
  assert.doesNotMatch(styles, /\.about-photo:hover/);
});

test("about fits beneath the navbar on short notebooks", () => {
  assert.match(
    styles,
    /@media \(min-width:961px\) and \(max-height:820px\)\s*{[^}]*\.about-section\s*{[^}]*padding-block:clamp\(2rem,4vh,3\.5rem\)/s,
  );
});
