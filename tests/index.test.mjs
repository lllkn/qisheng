import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Script } from "node:vm";
import test from "node:test";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)];

test("the single inline application script parses", () => {
  assert.equal(scripts.length, 1);
  assert.doesNotThrow(() => new Script(scripts[0][1]));
});

test("the page remains self-contained for fonts", () => {
  assert.doesNotMatch(html, /fonts\.(?:googleapis|gstatic)\.com/);
});

test("audio samples are requested by active layer", () => {
  assert.match(html, /loadSamples\(names=Object\.keys\(SAMPLES\)\)/);
  assert.match(html, /if\(level>0\.01\) this\.loadSamples\(\[name\]\)/);
  assert.doesNotMatch(html, /audio\.loadSamples\(\)/);
  assert.match(html, /leaves:\{label:"叶面滴雨",path:"rain\/rain-on-leaves\.mp3"\}/);
  assert.match(html, /tent:\{label:"帐篷雨",path:"rain\/rain-on-tent\.mp3"\}/);
  assert.match(html, /window:\{label:"窗面雨",path:"rain\/rain-on-window\.mp3"\}/);
  assert.match(html, /heavy:\{label:"大雨",path:"rain\/heavy-rain\.mp3"\}/);
  assert.match(html, /const SOUND_VARIANTS = \{/);
  assert.match(html, /id="sourceGrid"/);
  assert.match(html, /setVariant\(name,key,persist=false\)/);
});

test("audio quality chain includes normalization and per-layer room sends", () => {
  assert.match(html, /this\.roomBus = ctx\.createGain\(\)/);
  assert.match(html, /_sampleStats\(buf\)/);
  assert.match(html, /_crossfade\(L\.synth\.gain,L\.samp\.gain,1,1\.8\)/);
  assert.match(html, /_crossfade\(oldChannel\.gain,channel\.gain,gain,1\.25\)/);
  assert.match(html, /synth\.connect\(hp\); samp\.connect\(hp\)/);
});

test("local recipes select both levels and source variants", () => {
  assert.match(html, /focus:\{[^\n]+layers:\{[^}]+\}, variants:\{rain:"tent",cafe:"library",brownnoise:"pink",stream:"droplets"\}/);
  assert.match(html, /for\(const \[name,key\] of Object\.entries\(recipe\.variants\|\|\{\}\)\) this\.setVariant/);
  assert.match(html, /if\(\/暴雨\|大雨\|倾盆\/\.test\(t\)\) choose\("rain","heavy"\)/);
  assert.match(html, /if\(\/图书馆\|看书\/\.test\(t\)\) choose\("cafe","library"\)/);
  assert.match(html, /current = NLU\.refine\(await NLU\.parseSmart/);
});

test("persisted values use text nodes instead of HTML templates", () => {
  assert.match(html, /title\.textContent=String\(f\.title/);
  assert.match(html, /detail\.textContent=/);
  assert.doesNotMatch(html, /item\.innerHTML=`/);
});

test("deployment metadata is present", () => {
  assert.match(html, /<ai_title style="display:none">[^<]{1,50}<\/ai_title>/);
  assert.match(html, /<ai_summary style="display:none"><p>[^<]+<\/p>/);
});

test("share cards are high resolution, deterministic, and content rich", () => {
  assert.match(html, /const W=1200, H=1600/);
  assert.match(html, /function shareCardLines\(g,text,maxWidth,maxLines\)/);
  assert.match(html, /function shareCardSeed\(text\)/);
  assert.match(html, /const layers=shareCardLayers\(\)/);
  assert.match(html, /此刻的声景/);
  assert.match(html, /声音取自/);
  assert.doesNotMatch(html, /function generateShareCard\(\)[\s\S]*?Math\.random\(\)[\s\S]*?return cv;/);
});
