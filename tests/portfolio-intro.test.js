import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SUPERNOVA } from "../src/components/portfolio-intro/introConfig.js";

const component = readFileSync(
  new URL(
    "../src/components/portfolio-intro/PortfolioIntro.jsx",
    import.meta.url,
  ),
  "utf8",
);
const heroTemplate = readFileSync(
  new URL("../templates/hero.html", import.meta.url),
  "utf8",
);
const styles = readFileSync(
  new URL("../styles/main.css", import.meta.url),
  "utf8",
);

test("the hero intro uses one scoped master timeline", () => {
  assert.equal(component.match(/createTimeline\(/g)?.length, 1);
  assert.match(component, /createScope\(/);
  assert.doesNotMatch(component, /splitText\(|scrambleText\(/);
  assert.match(component, /onScroll\(/);
  assert.doesNotMatch(component, /requestAnimationFrame|setTimeout|setInterval/);
});

test("the logo collapses and pauses before a three-second intro ends with the wave", () => {
  const { hold, collapse, pause, expansion } = SUPERNOVA;
  assert.ok(hold > 0 && collapse > 0 && pause > 0 && expansion > 0);
  assert.equal(hold + collapse + pause + expansion, 3000);
});

test("the first viewport keeps two calls to action without a detached strengths list", () => {
  const heroSection = heroTemplate.match(/<section id="hero"[\s\S]*?<\/section>/)?.[0];

  assert.ok(heroSection);
  assert.equal(heroSection.match(/class="(?:primary|secondary)-btn"/g)?.length, 2);
  assert.doesNotMatch(heroSection, /LinkedIn/);
  assert.doesNotMatch(heroSection, /data-hero-/);
  assert.doesNotMatch(heroTemplate, /hero-capabilities/);
});

test("the hero divider stays at the bottom of the initial viewport", () => {
  assert.match(
    styles,
    /\.hero-2col\s*{[^}]*box-sizing:border-box;[^}]*min-height:100vh;/s,
  );
  assert.match(styles, /@supports \(height: 100svh\)\s*{\s*\.hero-2col{ min-height:100svh; }/);
  assert.doesNotMatch(styles, /\.hero-2col\s*{[^}]*min-height:auto;/s);
});

test("the mobile hero keeps its title and actions inside the content width", () => {
  assert.match(styles, /\.hero-title-line\s*{\s*display:block;/);
  assert.match(styles, /grid-template-columns:minmax\(0,1fr\)/);
  assert.match(styles, /box-sizing:border-box;\s*width:100%;\s*min-width:0;/s);
});

test("the title stays readable without the intro", () => {
  assert.match(heroTemplate, />Hola, soy<\/span>/);
  assert.match(heroTemplate, />Sosa Lucas\.<\/em>/);
  assert.match(
    heroTemplate,
    /aria-label="Hola, soy Sosa Lucas\."/,
  );
});
