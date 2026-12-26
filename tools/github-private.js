/* Publish only the sealed release, with the user's local GitHub CLI identity.
   The application never calls this tool. Run manually with your personal username. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawnSync}=require('node:child_process'),{createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
function check(test,message){if(!test)throw new Error(message)}
function run(bin,args,cwd=root){
  const r=spawnSync(bin,args,{cwd,encoding:'utf8',shell:false,
    env:{...process.env,GH_HOST:'github.com',GIT_TERMINAL_PROMPT:'0',GH_PROMPT_DISABLED:'1'}});
  if(r.error)throw r.error;
  if(r.status!==0){
    const e=Error(bin+' '+args[0]+' failed. '+(r.stderr||'').slice(0,380));e.status=r.status;throw e;
  }
  return r.stdout.trim();
}
function inspect(){
  const list=fs.readFileSync(path.join(root,'SHA256SUMS.txt'),'utf8');
  const entries=list.trimEnd().split(/\r?\n/).map(line=>{
    const parsed=/^([a-f0-9]{64})  ([A-Za-z0-9_./-]+)$/.exec(line);
    check(parsed,'Invalid file list');
    const [,hash,name]=parsed;
    check(!path.isAbsolute(name)&&!name.split('/').some(p=>['.','..','.git','.env',''].includes(p)),'Forbidden path');
    const full=path.resolve(root,name);
    check(fs.realpathSync(full)===full&&fs.statSync(full).isFile(),'Invalid release path '+name);
    check(createHash('sha256').update(fs.readFileSync(full)).digest('hex')===hash,'Changed release file '+name);
    return {name,hash};
  });
  check(entries.length>=100&&entries.some(p=>p.name==='dist/frontend.zip')&&entries.some(p=>p.name==='dist/math.zip'),'Incomplete release');
  return {list,entries};
}
function publish(owner,exec=run){
  check(/^[a-z0-9][a-z0-9-]{0,38}$/i.test(owner||''),'Usage: node tools/github-private.js YOUR_GITHUB_USERNAME');
  const gh=(...args)=>exec('gh',args,root);
  const who=gh('api','user','--jq','.login');
  check(owner.toLowerCase()===who.toLowerCase(),'Different GitHub account. Check gh auth status.');
  exec('git',['--version'],root);
  const {list,entries}=inspect();
  const repo=who+'/meow-games';
  const metadata=()=>JSON.parse(gh('api','repos/'+repo));
  let remote;
  try{remote=metadata()}catch(error){
    if(!/HTTP 404/.test(error.message))throw error;
    gh('repo','create',repo,'--private','--description','Meow Games | Moonlight Express');
    remote=metadata();
  }
  function verify(r){
    check(r.full_name===repo&&r.private===true&&r.visibility==='private'&&!r.archived&&!r.fork&&r.owner.login===who&&r.permissions?.push===true,'Expected your writable, private, non-fork repository.');
  }
  verify(remote);
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),'meow-games-'));
  const git=(...args)=>exec('git',['-c','credential.helper=','-c','credential.https://github.com.helper=!gh auth git-credential','-c','core.autocrlf=false',...args],folder);
  try{
    git('init','-q','-b','main');
    git('remote','add','origin','https://github.com/'+repo+'.git');
    const refs=git('ls-remote','--heads','origin');
    const branch=refs?'meow-v2':'main';
    check(!refs.split('\n').some(line=>line.endsWith('refs/heads/'+branch)),'Target branch already exists. No files changed.');
    if(refs){
      git('fetch','--depth','1','origin','HEAD');
      git('switch','-c',branch,'FETCH_HEAD');
    }
    const prefix=refs?'Moonlight-Express-V2':'';
    const dest=path.join(folder,prefix);
    if(prefix)fs.mkdirSync(dest);
    for(const {name,hash} of entries){
      const target=path.join(dest,name);
      fs.mkdirSync(path.dirname(target),{recursive:true});
      fs.copyFileSync(path.join(root,name),target,fs.constants.COPYFILE_EXCL);
      check(createHash('sha256').update(fs.readFileSync(target)).digest('hex')===hash,'Copy mismatch');
    }
    fs.writeFileSync(path.join(dest,'SHA256SUMS.txt'),list,{flag:'wx'});
    git('add','-f','--',prefix||'.');
    const staged=git('diff','--cached','--name-only').split('\n');
    check(staged.length===entries.length+1,'Unexpected staging area. No push.');
    git('-c','user.name=Meow Games','-c','user.email='+who+'@users.noreply.github.com','commit','-q','-m','Moonlight Express V2 | animation, wardrobe, math and QA');
    verify(metadata());
    const sha=git('rev-parse','HEAD');
    git('push','origin','HEAD:refs/heads/'+branch);
    const remoteHead=git('ls-remote','--heads','origin','refs/heads/'+branch).split(/\s+/)[0];
    check(remoteHead===sha,'Unable to verify the remote commit. Check GitHub.');
    return 'https://github.com/'+repo+'/tree/'+branch+(prefix?'/'+prefix:'');
  }finally{fs.rmSync(folder,{force:true,recursive:true})}
}
module.exports={publish,inspect};
if(require.main===module)try{console.log(publish(process.argv[2]))}catch(e){console.error(e.message);process.exitCode=1}

