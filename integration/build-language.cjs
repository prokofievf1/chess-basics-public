const fs=require('node:fs');
const vm=require('node:vm');
const cc=require(process.argv[2]);
const converter=cc.Converter({from:'cn',to:'twp'});
const source=fs.readFileSync('ui/course-text.js','utf8');
const data=vm.runInNewContext(source+'\n({wording,themes,goals,cases,caseTopics})');
const translate=table=>Object.fromEntries(Object.entries(table).map(([k,[cn,en]])=>[k,[cn,converter(cn),en]]));
const output={
  wording:translate(data.wording),
  goals:translate(data.goals),
  caseTopics:translate(data.caseTopics),
  themes:Object.fromEntries(Object.entries(data.themes).map(([k,[cn,en,rules,english]])=>[k,[[cn,converter(cn),en],[rules,converter(rules),english]]])),
  cases:Object.fromEntries(Object.entries(data.cases).map(([k,[fen,move,cn,en,why,whyEn]])=>[k,{fen,illegal:move,prompt:[cn,converter(cn),en],why:[why,converter(why),whyEn]}])),
};
output.wording.q[1]='皇后';
output.themes.queen[0][1]='皇后';
fs.writeFileSync('ui/vendor/course-locales.js','const courseLocales = '+JSON.stringify(output)+';\n');
