const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
const { strict: assert } = require('node:assert');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '../docs');
const OUTPUT = process.env.PORTFOLIO_EVIDENCE || path.resolve(__dirname, 'evidence');
const PREFIX = '/Sreejith4554/';
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.json':'application/json'};
const findings = [], checks = [], links = new Map(), ids = new Map();
const failures = message => findings.push(String(message));
async function walk(dir) {
  const result = [];
  for (const f of await fs.readdir(dir,{withFileTypes:true})) {
    const p = path.join(dir,f.name);
    if(f.isDirectory()) result.push(...await walk(p));
    else if(f.name.endsWith('.html')) result.push(path.relative(ROOT,p).replaceAll(path.sep,'/'));
  }
  return result.sort();
}
async function startServer() {
  const server = http.createServer(async(req,res)=>{
    try {
      const url = new URL(req.url,'http://127.0.0.1');
      if(url.pathname==='/favicon.ico') {res.writeHead(204); return res.end();}
      if(!url.pathname.startsWith(PREFIX)) {res.writeHead(404); return res.end();}
      const rel = decodeURIComponent(url.pathname.slice(PREFIX.length)) || 'index.html';
      const target = path.resolve(ROOT,rel);
      if(!target.startsWith(ROOT + path.sep)) {res.writeHead(403); return res.end();}
      const bytes = await fs.readFile(target);
      res.writeHead(200,{'Content-Type':types[path.extname(target)] || 'application/octet-stream','Cache-Control':'no-store'});
      res.end(bytes);
    } catch {res.writeHead(404);res.end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  return {server,base:'http://127.0.0.1:'+server.address().port+PREFIX};
}
async function browserPage(browser,base,rel,size,scheme,runAxe) {
  const context = await browser.newContext({viewport:{width:size,height:900},colorScheme:scheme,reducedMotion:'reduce'});
  const page = await context.newPage();
  const label = `${rel} ${size}px ${scheme}`;
  page.on('pageerror',err=>failures(label+' JS error: '+err.message));
  page.on('requestfailed',req=>failures(label+' failed request: '+req.url()));
  page.on('response',resp=> { if(resp.url().startsWith(base) && resp.status()>=400) failures(label+' HTTP '+resp.status()+' '+resp.url()); });
  page.on('request',req=> {if(!req.url().startsWith('http://127.0.0.1:') && !req.url().startsWith('data:')) failures(label+' unexpected outbound request: '+req.url());});
  try {
    const res = await page.goto(base+rel,{waitUntil:'load'});
    assert.equal(res.status(),200);
    const info = await page.evaluate(()=>{
      const x = document.documentElement;
      return {viewport:x.clientWidth,scrollWidth:x.scrollWidth,title:document.title,headings:document.querySelectorAll('h1').length,lang:x.lang,desc:!!document.querySelector('meta[name="description"]'),og:!!document.querySelector('meta[property="og:title"]'),ids:[...document.querySelectorAll('[id]')].map(e=>e.id),links:[...document.querySelectorAll('a[href]')].map(a=>a.href)};
    });
    assert.ok(info.scrollWidth<=info.viewport+1, `horizontal page overflow ${info.scrollWidth} > ${info.viewport}`);
    assert.equal(info.headings,1);
    assert.ok(info.title && info.lang==='en');
    if(!rel.startsWith('demos/')){assert.ok(info.desc && info.og,'Page metadata incomplete');}
    assert.equal(info.ids.length,new Set(info.ids).size,'Duplicate element ID');
    links.set(rel,info.links);ids.set(rel,new Set(info.ids));
    for (const img of await page.locator('img').all()) {
      await img.scrollIntoViewIfNeeded();
      await img.evaluate(el=>el.decode());
      assert.ok(await img.evaluate(el=>el.complete && el.naturalWidth>0 && el.hasAttribute('alt')),'Broken or unlabeled image');
    }
    await page.evaluate(()=>window.scrollTo(0,0));
    if(rel==='index.html') {
      const cards = page.locator('.project'); const count = await cards.count(); assert.equal(count,7);
      const buttons = page.locator('.filter'); assert.equal(await buttons.count(),6);
      for(const button of await buttons.all()) {
        const category = await button.getAttribute('data-filter');
        const expected = category==='All'?count:await cards.evaluateAll((els,c)=>els.filter(e=>e.dataset.category===c).length,category);
        await button.focus();
        await button.press('Enter');
        assert.equal(await button.getAttribute('aria-pressed'),'true');
        assert.equal(await page.locator('.project:not([hidden])').count(),expected);
        assert.equal(await page.locator('.filter[aria-pressed="true"]').count(),1);
        assert.equal(await page.locator('#filter-result').innerText(),expected+' projects shown');
      }
      await buttons.first().click();
      assert.equal(await page.locator('.project:not([hidden])').count(),count);
    }
    if(rel==='demos/operational-kpi-review.html'){
      assert.equal(await page.locator('#projects').innerText(),'12');
      assert.equal(await page.locator('#raid-count').innerText(),'5');
      await page.locator('#region').selectOption('Europe');
      await page.locator('#workstream').selectOption('ERP');
      assert.equal(await page.locator('#projects').innerText(),'1');
      assert.equal(await page.locator('#variance').innerText(),'12.0 d');
      assert.equal(await page.locator('#raid-count').innerText(),'1');
      assert.ok((await page.locator('#projects-body').innerText()).includes('PRJ-001'));
      await page.locator('#region').selectOption('Global');
      assert.equal(await page.locator('#projects').innerText(),'0');
      assert.equal(await page.locator('#variance').innerText(),'N/A');
      assert.ok((await page.locator('#projects-body').innerText()).includes('No records'));
      await page.locator('#region').selectOption('All');
      await page.locator('#workstream').selectOption('All');
      assert.equal(await page.locator('#projects').innerText(),'12');
    }
    if(!rel.startsWith('demos/')) {
      await page.goto(base+rel);
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('href')),'#content','Skip link should be first tab stop');
      await page.keyboard.press('Enter');
      assert.equal(await page.evaluate(()=>document.activeElement.id),'content','Skip link must move focus to main content');
    }
    if(runAxe) {
      // WCAG A/AA automated checks; manual accessibility review remains distinct.
      const ax = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
      for(const v of ax.violations) failures(label+' axe '+v.id+': '+v.nodes.map(n=>n.target.join(' ')).join('; '));
      checks.push({page:rel,viewport:size,scheme,axeViolations:ax.violations.length,axeIncomplete:ax.incomplete.length,axeIncompleteDetails:ax.incomplete.map(x=>({id:x.id,targets:x.nodes.map(n=>n.target)}))});
    } else checks.push({page:rel,viewport:size,scheme,axeViolations:'not run'});
    if((rel==='index.html' || rel==='case-studies/security-governance.html' || rel==='demos/operational-kpi-review.html' || rel==='case-studies/bpmn-process-redesign-guide.html') && runAxe) {
      await page.evaluate(()=>window.scrollTo(0,0));
      await page.screenshot({path:path.join(OUTPUT,rel.replace(/[/.]/g,'-')+'-'+size+'-'+scheme+'.png'),fullPage:true,animations:'disabled'});
    }
  } catch(e) {failures(label+': '+e.message);}
  finally {await context.close();}
}
(async()=>{
  await fs.mkdir(OUTPUT,{recursive:true});
  const pages=await walk(ROOT);
  assert.equal(pages.length,10,'Unexpected page inventory');
  const {server,base}=await startServer();
  const browser=await chromium.launch();
  try {
    for(const rel of pages) {
      await browserPage(browser,base,rel,1440,'light',true);
      await browserPage(browser,base,rel,390,'dark',true);
      await browserPage(browser,base,rel,320,'light',false);
      await browserPage(browser,base,rel,768,'light',false);
    }
    let internalLinks=0, externalLinks=new Set();
    for(const [rel,urls] of links) for(const href of urls){
      const u=new URL(href);
      if(!href.startsWith(base)){externalLinks.add(u.href);continue;}
      internalLinks++;
      const target=decodeURIComponent(u.pathname.slice(new URL(base).pathname.length)) || 'index.html';
      if(!pages.includes(target)) failures(rel+' missing internal target '+target);
      else if(u.hash && !ids.get(target)?.has(decodeURIComponent(u.hash.slice(1)))) failures(rel+' missing anchor '+u.hash+' in '+target);
    }
    const report={pages:pages.length,checks,internalLinks,externalLinks:[...externalLinks].sort(),findings,scope:'Local Chromium layout, keyboard focus, filters, images, local links, metadata and WCAG automated scan. External destinations not clicked.'};
    await fs.writeFile(path.join(OUTPUT,'website-qa.json'),JSON.stringify(report,null,2)+'\n');
    console.log(JSON.stringify({pages:pages.length,viewportChecks:checks.length,internalLinks,externalLinks:externalLinks.size,findings},null,2));
    assert.equal(findings.length,0,'Website QA findings must be resolved');
  } finally {await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(err=>{console.error(err);process.exitCode=1;});
