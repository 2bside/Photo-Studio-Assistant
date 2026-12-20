const assert=require("assert");
const fs=require("fs");
const vm=require("vm");
const source=fs.readFileSync("uxp/index.js","utf8");
const guide=source.slice(source.indexOf("const guideLanguages="),source.indexOf("const catalog ="));
const catalog=source.slice(source.indexOf("const catalog ="),source.indexOf('let page="Flussi"'));
for(const [locale,index] of [["it_IT",0],["en-US",1],["fr_FR",2],["de-DE",3],["es_ES",4],["pt_BR",5],["ja_JP",1],[undefined,1]]){
  const cards=[];
  const context={Intl:{DateTimeFormat:()=>({resolvedOptions:()=>({locale:"it-IT"})})},accordion:(parent)=>{const body={appendChild:c=>parent.appendChild(c)};return {body}},uxp:{host:{uiLocale:locale}},el:(tag,cls,txt)=>({tag,cls,txt,children:[],appendChild(c){this.children.push(c)}})};
  vm.createContext(context);
  vm.runInContext(guide+catalog+`
    globalThis.result={locale:menuLocale,guide:guideLocale,keys:catalog.map(t=>t[1]),specs:guideSpecs,phrases:guidePhrases,words:menuWords};
    globalThis.render=appendActionGuide;globalThis.path=guidePath;globalThis.phrase=guideText;
  `,context);
  const {result:r}=context;
  assert.equal(r.locale.index,index);
  assert.equal(r.locale.supported,!!locale&&!locale.startsWith("ja"));
  for(const name of [...r.keys,"Batch Export"]){
    assert.ok(r.specs[name],"Guida mancante: "+name);
    const parent={appendChild:c=>cards.push(c)};
    context.render(parent,name);
    assert.ok(cards.at(-1).children.length>1,name);
    for(const [phrase,path] of r.specs[name]){
      assert.ok(r.phrases[phrase]?.[0],name+" · "+phrase);
      for(const key of path||[])assert.ok(r.words[key]?.[index],name+" · "+key);
    }
  }
  assert.ok(context.path(["filter","raw"]).includes(r.words.raw[index]));
  assert.equal(r.guide.index,0);
  vm.runInContext('setGuideLanguage("fr")',context);
  assert.equal(vm.runInContext('guideLocale.index',context),2);
  assert.equal(context.phrase("sample"),r.phrases.sample[2]);
  assert.ok(context.path(["toolbar","lasso"]).includes(r.words.lasso[index]));
  assert.ok(context.path(["filter","raw"]).includes(r.words.raw[index]));
}
console.log("OK · guide, menu e fallback per 6 lingue");
