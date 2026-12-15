const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const {Chess}=require('./ui/vendor/chess.cjs');
const src=fs.readFileSync('ui/game-review.js','utf8').replace('return {open,view,title,accountButtons,restore,loginLabel,receive,back}', 'return {normalize,loss}')+'\nGameReview';
const {loss,normalize}=vm.runInNewContext(src,{Chess});
const cp=score=>({kind:'cp',score}),mate=score=>({kind:'mate',score});
assert(loss({best:cp(40),played:cp(-300)}));
assert(!loss({best:cp(40),played:cp(-50)}));
assert(loss({best:cp(0),played:mate(-1)}));
assert(!loss({best:mate(3),played:mate(5)}));
const game={variant:'standard',status:'mate',players:{white:{user:{name:'Alice'}},black:{user:{name:'Bob'}}},id:'abc12345',moves:'f3 e5 g4 Qh4#'};
assert.equal(normalize(game,{network:'lichess',user:'bob'}).side,'b');
assert.equal(normalize({...game,variant:'atomic'},{network:'lichess',user:'bob'}),undefined);
const cg={white:{username:'Alice'},black:{username:'Bob'},rules:'chess',pgn:'[Event "Test"]\n\n1.f3 {[%clk 00:01:00]} e5 2.g4 Qh4# 0-1'};
assert.equal(normalize(cg,{network:'chess',user:'alice'}).moves.length,4);
console.log('PASS game sources, side selection and evaluation thresholds')
