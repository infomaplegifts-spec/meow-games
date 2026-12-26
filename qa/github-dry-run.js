/* Offline integration test. Only temporary repositories. No GitHub credentials used. */
'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert');
const {execFileSync}=require('node:child_process');
const {publish}=require('../tools/github-private.js');
const home=fs.mkdtempSync(path.join(os.tmpdir(),'meow-test-'));
const repo=path.join(home,'mock.git');
const real=(args,cwd)=>execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
real(['init','--bare','--initial-branch=main',repo],home);
let mode='missing';
function fake(program,args,cwd){
  if(program==='gh'){
    if(args[1]==='user')return 'meotest';
    if(args[0]==='repo'){assert(args.includes('--private'));mode='private';return ''}
    if(mode==='missing')throw Error('HTTP 404');
    return JSON.stringify({full_name:'meotest/meow-games',private:mode==='private',visibility:mode,owner:{login:'meotest'},permissions:{push:true}});
  }
  assert.strictEqual(program,'git');
  return real(args.map(a=>a==='https://github.com/meotest/meow-games.git'?repo:a),cwd);
}
try{
  assert.throws(()=>publish('someone-else',fake),/Different GitHub/);
  assert(publish('meotest',fake).endsWith('/main'));
  const main=real(['rev-parse','main'],repo);
  mode='public';
  assert.throws(()=>publish('meotest',fake),/private/);
  mode='private';
  assert(publish('meotest',fake).endsWith('/meow-v2/Moonlight-Express-V2'));
  assert.strictEqual(real(['rev-parse','main'],repo),main);
  assert.strictEqual(real(['rev-parse','main:dist/frontend.zip'],repo),real(['rev-parse','meow-v2:Moonlight-Express-V2/dist/frontend.zip'],repo));
  assert.throws(()=>publish('meotest',fake),/already exists/);
  console.log('Private export dry-run OK. No network calls.');
}finally{fs.rmSync(home,{force:true,recursive:true})}
