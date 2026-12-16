const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({});
const read=name=>fs.readFileSync(__dirname+'/ui/locales/'+name+'.js','utf8');
for(const name of ['index','coaching','de','fi','cs','pl','ru','ja'])vm.runInContext(read(name),context);
const {translations,coaching}=vm.runInContext('({translations:courseTranslations,coaching:localizedCoaching})',context);
const markers=s=>s.match(/\{\d+\}/g)?.sort()||[];
for(const [locale,dict] of Object.entries(translations)){
  const guide=coaching[locale];
  assert.deepEqual(Object.keys(dict).sort(),Object.keys(translations.de).sort());
  assert.deepEqual(Object.keys(guide.topics).sort(),Object.keys(coaching['zh-TW'].topics).sort());
  for(const [key,text] of Object.entries(dict)){
    assert.equal(typeof text,'string');assert(text.trim(),locale+' '+key);
    assert.deepEqual(markers(text),markers(translations.de[key]),locale+' '+key)
  }
  for(const [name,parts] of Object.entries(guide.topics)){
    assert.equal(parts.length,2,locale+' '+name);
    assert(parts.every(s=>s.trim().length>0))
  }
  console.log(locale,Object.keys(dict).length,Object.keys(guide.labels).length,Object.keys(guide.topics).length)
}
