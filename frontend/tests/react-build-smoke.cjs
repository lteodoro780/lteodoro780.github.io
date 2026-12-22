// Entry point retained for the existing GitHub Actions jobs.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const {mkdirSync} = require('node:fs');

async function smoke(browser, artifacts, width, height) {
  const base = 'http://127.0.0.1:8765';
  const page = await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
  page.setDefaultTimeout(10000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const click = selector=>page.locator(selector).click();
  const fits = async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Rolagem horizontal');
  const capture=async name=>page.screenshot({path:artifacts+'/'+name+'-'+width+'.png',fullPage:true});
  const demoUrl=base+'/demos/mapa-cftv/';
  async function checkProjectLinks(hasMap=false){
    assert.equal(await page.locator('[data-go^="demo"], #sim').count(),0);
    const demos=page.locator('a[href*="/demos/"]');
    assert.equal(await demos.count(),hasMap?1:0);
    if(hasMap){
      assert.equal(await demos.evaluate(a=>a.href),demoUrl);
      assert.equal(await demos.getAttribute('target'),'_blank');
      assert.match(await demos.innerText(),/abrir demo do mapa/i);
    }
  }
  async function visit(route){
    const res=await page.goto(base+route,{waitUntil:'domcontentloaded'});
    assert.equal(res.status(),200,route);
    await checkProjectLinks(route==='/projetos.html'||route==='/casos/mapa-cftv.html');
    await fits();
  }
  try {
    await visit('/');
    assert.equal(await page.locator('#playTour').getAttribute('aria-label'),'Pausar apresentação');
    assert.equal(await page.locator('#steps button').count(),9);
    assert.equal(await page.locator('footer #motion').count(),0);
    assert.ok(await page.locator('#sphere').isVisible());
    await capture('inicio');
    // No interaction before this assertion. The first slide must advance by itself.
    await page.locator('#slide h1').waitFor({timeout:22000});
    assert.match(await page.locator('#slide h1').innerText(),/Desde 2021/);
    // A manual jump to Contact must still wrap to the intro without a click.
    await click('#steps button:last-child');
    assert.match(await page.locator('#slide h1').innerText(),/Vamos conversar/);
    await page.locator('#intro').waitFor({state:'visible',timeout:22000});
    assert.equal(await page.locator('#playTour').getAttribute('aria-label'),'Pausar apresentação');
    await click('#nextSlide');
    await click('#playTour');
    assert.equal(await page.locator('#playTour').getAttribute('aria-label'),'Continuar apresentação');
    for (const [i,name] of ['Kubuntu','Vanguardeira','Selos','CFTV','Sentinela','Lamina'].entries()){
      await click('#nextSlide');
      assert.ok((await page.locator('#photoName').innerText()).includes(name));
      await page.locator('#shot').evaluate(img=>img.decode());
      await fits();
      if (i===1) await capture('foto');
    }
    assert.equal(await page.locator('#playTour').getAttribute('aria-label'),'Continuar apresentação');
    await click('#playTour');
    await click('#openPhoto');
    assert.match(await page.locator('dialog h2').innerText(),/Lamina Rubra/);
    await page.keyboard.press('Escape');
    await click('#hidePhoto');
    assert.equal(await page.locator('#playTour').getAttribute('aria-label'),'Pausar apresentação');
    await click('#seeNetwork');
    assert.equal(await page.locator('.device').count(),7);
    await capture('rede');
    await click('.device.cftv');
    assert.match(await page.locator('dialog h2').innerText(),/Mapa CFTV/);
    await checkProjectLinks(true);
    assert.equal(await page.locator('dialog .btn.primary').getAttribute('href'),base+'/casos/mapa-cftv.html');
    await click('#close');
    await click('#seeEarth');
    assert.equal(await page.locator('#playTour').getAttribute('aria-label'),'Pausar apresentação');
    await click('#intro [data-go="work"]');
    assert.equal(await page.locator('dialog .cover').count(),6);
    await click('#close');
    await click('#console');
    assert.doesNotMatch(await page.locator('#examples').innerText(),/demo/i);
    await page.locator('#cmd').fill('demo cftv');
    await page.locator('#cmd').press('Enter');
    assert.match(await page.locator('#out').innerText(),/Comando desconhecido/);
    await page.getByRole('button',{name:'open cftv',exact:true}).click();
    assert.match(await page.locator('dialog h2').innerText(),/Mapa CFTV/);
    await checkProjectLinks(true);
    await click('#previous');
    assert.ok(await page.locator('#cmd').isVisible());
    await click('#close');
    await click('#recruit');
    assert.ok(await page.locator('#resume').isVisible());
    await fits();
    await capture('recrutador');
    const cases=['migracao-kubuntu','sistema-de-selos','sala-vanguardeira','sentinela-ai','mapa-cftv'];
    for(let i=0;i<6;i++){
      await click('#resume [data-go="project'+i+'"]');
      await checkProjectLinks(i===4);
      const target=i===5?'https://github.com/lteodoro780/lamina-rubra':base+'/casos/'+cases[i]+'.html';
      assert.equal(await page.locator('dialog .btn.primary').getAttribute('href'),target);
      assert.doesNotMatch(await page.locator('dialog').innerText(),/simula|abrir mapa/i);
      await page.locator('dialog figure img').evaluate(img=>img.decode());
      await click('#close');
    }
    await click('#resume [data-go="contact"]');
    assert.equal(await page.locator('dialog a[href^="mailto:"]').getAttribute('href'),'mailto:lteodoro780@gmail.com');
    assert.equal(await page.locator('dialog form').count(),0);
    await click('#close');
    await visit('/projetos.html');
    for(const img of await page.locator('.project img').all()){
      await img.scrollIntoViewIfNeeded();
      await img.evaluate(el=>el.decode());
    }
    await capture('projetos');
    for(const id of cases){
      await visit('/casos/'+id+'.html');
      await page.locator('h1').first().waitFor();
      await capture(id);
    }
    const [demo]=await Promise.all([
      page.waitForEvent('popup'),
      click('a[href*="/demos/"]')
    ]);
    demo.on('pageerror',error=>errors.push(error.message));
    await demo.waitForURL(demoUrl);
    async function checkMap(selector){
      await demo.locator('#login-form .entrar').click({timeout:10000});
      await demo.locator('body[data-pronto="1"]').waitFor({timeout:20000});
      assert.equal(await demo.locator(selector+' .cam').count(),9);
      await demo.locator('#busca').fill('CAM-DEMO-01');
      await demo.locator('#busca').press('Enter');
      assert.equal(await demo.locator('#p-titulo').innerText(),'CAM-DEMO-01');
      await demo.locator('#fechar-painel').click();
    }
    await checkMap('#mapa.maplibregl-map');
    assert.equal(await demo.locator('#btn-3d').getAttribute('aria-pressed'),'true');
    await demo.locator('#btn-tema').click();
    assert.equal(await demo.locator('html').getAttribute('data-theme'),'escuro');
    await demo.locator('#busca').fill('CAM-DEMO-09');
    await demo.locator('#busca').press('Enter');
    assert.equal(await demo.locator('#p-titulo').innerText(),'CAM-DEMO-09');
    assert.equal(await demo.locator('.predio-rot[hidden]').count(),1);
    await demo.locator('#fechar-painel').click();
    assert.equal(await demo.locator('.predio-rot[hidden]').count(),0);
    await demo.locator('#btn-3d').click();
    assert.equal(await demo.locator('#btn-3d').getAttribute('aria-pressed'),'false');
    await demo.locator('#btn-3d').click();
    assert.equal(await demo.locator('#btn-3d').getAttribute('aria-pressed'),'true');
    // Reproduce a browser without WebGL, preserving the normal 2D canvas.
    await demo.addInitScript(()=>{
      const original=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        return type.includes('webgl')?null:original.call(this,type,...args);
      };
    });
    await demo.reload();
    await checkMap('#mapa.plano');
    await demo.locator('#btn-controles').click();
    await demo.locator('#c-cegos').check();
    assert.match(await demo.locator('#cobertura').innerText(),/% do campus coberto/);
    await demo.close();
    await visit('/bastidores.html');
    assert.equal(await page.locator('figure.photo').count(),10);
    await click('[data-filter="Hardware"]');
    assert.ok(await page.locator('figure.photo:visible').count()>0);
    assert.equal(await page.locator('figure.photo:visible:not([data-group="Hardware"])').count(),0);
    await visit('/curriculo.html');
    assert.ok(await page.locator('button[onclick="window.print()"]').isVisible());
    assert.ok(await page.locator('a[href^="mailto:"]').count());
    await capture('curriculo');
    await page.emulateMedia({reducedMotion:'reduce'});
    await visit('/');
    assert.equal(await page.locator('#playTour').getAttribute('aria-label'),'Iniciar apresentação');
    await click('#spots [data-step="5"]');
    assert.match(await page.locator('#photoName').innerText(),/CFTV/);
    assert.deepEqual(errors,[]);
    console.log('PASS: V5, apresentação, projetos e páginas estáticas a '+width+'px');
  } finally {await page.close()}
}
async function run(artifacts='artifacts'){
  mkdirSync(artifacts,{recursive:true});
  const browser=await chromium.launch({headless:true});
  try{
    for(const [width,height] of [[1366,900],[390,844]])await smoke(browser,artifacts,width,height);
  }finally{await browser.close()}
}
module.exports=run;
if(require.main===module)run().catch(error=>{console.error(error);process.exitCode=1});
