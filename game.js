var ja=class{constructor(){this._handlers=new Map,this._any=new Set}on(t,e){let n=this._handlers.get(t);return n||(n=new Set,this._handlers.set(t,n)),n.add(e),()=>n.delete(e)}once(t,e){let n=this.on(t,s=>{n(),e(s)});return n}onAny(t){return this._any.add(t),()=>this._any.delete(t)}emit(t,e){let n=this._handlers.get(t);if(n)for(let s of[...n])s(e);if(this._any.size)for(let s of[...this._any])s(t,e)}clear(){this._handlers.clear(),this._any.clear()}};var ae={gridW:35,gridH:25,centerPlazaRadius:.29,maxTurns:200,draftPicksPerPlayer:7,moveDurationMs:300};var zr=typeof window<"u"&&(window.location.hostname==="localhost"||window.location.hostname==="127.0.0.1"||window.location.search.includes("dev=1"));function Vr(i={}){return{...ae,...i}}var Qa=class{constructor(t=1){this._next=t}next(){return this._next++}reset(t=1){this._next=t}};function iy(i){let t=0;for(let e=0;e<i.length;e++)t=Math.imul(31,t)+i.charCodeAt(e),t=t>>>0;return t}function jc(i){let t=typeof i=="string"?iy(i):i>>>0;return function(){t=t+1831565813>>>0;let n=Math.imul(t^t>>>15,t|1);return n=(n^n>>>7)>>>0,n/4294967296}}var to=class{constructor(t=Date.now()){this.reseed(t)}reseed(t){this.seed=t,this._next=jc(t)}next(){return this._next()}range(t,e){return t+this._next()*(e-t)}int(t,e){return Math.floor(t+this._next()*(e-t+1))}pick(t){return t[Math.floor(this._next()*t.length)]}shuffle(t){for(let e=t.length-1;e>0;e--){let n=Math.floor(this._next()*(e+1));[t[e],t[n]]=[t[n],t[e]]}return t}};var eo=[{value:"easy",label:"Easy"},{value:"normal",label:"Normal"},{value:"hard",label:"Hard"}],$n="normal",Qc="easy",xi={easy:{plans:!1,weighs:!1,draft:"balanced"},normal:{plans:!0,weighs:!1,draft:"balanced"},hard:{plans:!0,weighs:!0,draft:"strongest"}},Pe={kill:12,finishing:1.5,threat:.15,crowd:.4,outnumbered:3,death:25,heal:.9,urgentHeal:1.5,reanimate:14,levelUp:14,approach:2.6,engage:1.5,center:14,powerup:4,company:.15};var no=class{constructor({seed:t}={}){this.settings=Vr(),this.rng=new to(t??Date.now()),this.ids=new Qa(1),this.world=null,this.units=[],this.unitById=new Map,this.unitAtTileKey=new Map,this.phase="draft",this.gameMode="pvp",this.turnCount=0,this.round=1,this.currentPlayer=1,this.initiativeOrder=[],this.currentTurnIndex=0,this.hasMoved=!1,this.hasAttacked=!1,this.lastMove=null,this.deadCorpseCount=0,this.deathOrderSeq=0,this.powerups=new Map,this.powerupSpawnedTurnsLeft={30:!1,20:!1,10:!1},this.draft=sy(),this.story=null,this.localPlayerNumber=1,this.playerNames={1:"Player 1",2:"Player 2"},this.aiDifficulty=$n,this.aiDraftPreference="auto"}get world_(){return this.world}tileKey(t,e){return e*this.world.w+t}addUnit(t){return this.units.push(t),this.unitById.set(t.id,t),t.hp>0&&this.unitAtTileKey.set(this.tileKey(t.x,t.y),t),t}getUnitById(t){return this.unitById.get(t)||null}getUnitAtTile(t,e){let n=this.unitAtTileKey.get(this.tileKey(t,e));return n&&n.hp>0?n:null}updateUnitTileIndex(t,e,n){if(e!=null&&n!=null){let s=this.tileKey(e,n);this.unitAtTileKey.get(s)===t&&this.unitAtTileKey.delete(s)}t.hp>0&&this.unitAtTileKey.set(this.tileKey(t.x,t.y),t)}removeUnitFromTileIndex(t){let e=this.tileKey(t.x,t.y);this.unitAtTileKey.get(e)===t&&this.unitAtTileKey.delete(e)}removeUnit(t){let e=this.units.indexOf(t);e>=0&&this.units.splice(e,1),this.unitById.delete(t.id),this.removeUnitFromTileIndex(t)}rebuildIndexes(){this.unitById.clear(),this.unitAtTileKey.clear();for(let t of this.units)this.unitById.set(t.id,t),t.hp>0&&this.unitAtTileKey.set(this.tileKey(t.x,t.y),t)}clearUnits(){this.units=[],this.unitById.clear(),this.unitAtTileKey.clear(),this.ids.reset(1),this.deadCorpseCount=0,this.deathOrderSeq=0}getLivingUnits(){return this.units.filter(t=>t.hp>0)}getLivingUnitsForPlayer(t){return this.units.filter(e=>e.hp>0&&e.player===t)}roundsLeft(){let t=this.settings.maxTurns-this.turnCount;return Math.ceil(t/Math.max(1,this.getLivingUnits().length))}getCoreLivingUnits(t){return this.units.filter(e=>e.hp>0&&e.player===t&&e.summonedBy==null)}getActiveUnit(){if(!this.initiativeOrder.length)return null;let t=this.initiativeOrder[this.currentTurnIndex];return this.getUnitById(t)}isHumanTurn(){return!(this.gameMode==="cvcpu"||(this.gameMode==="pvcpu"||this.gameMode==="story")&&this.currentPlayer!==1||this.gameMode==="online"&&this.currentPlayer!==this.localPlayerNumber)}isCPUPlayer(t){return this.gameMode==="pvcpu"&&t===2||this.gameMode==="story"&&t===2||this.gameMode==="cvcpu"}};function sy(){return{order:[],totalPicks:0,pickIndex:0,pickCountByPlayer:{1:0,2:0},availableClasses:new Set,classOrder:[],pendingClassKey:null,selectedClassKey:null,placementTiles:[]}}var et={PATH:0,GRASS:1,TREE:2,WATER:3,ROCK:4,BASE_TOP:5,BASE_BOTTOM:6,CENTER:7},cf={[et.PATH]:2976557,[et.GRASS]:2968109,[et.TREE]:1719578,[et.WATER]:1989278,[et.ROCK]:4872778,[et.BASE_TOP]:8014410,[et.BASE_BOTTOM]:4872826,[et.CENTER]:13940810};var $e=(i,t,e)=>e*i.w+t;function Ye(i,t,e){if(t<0||t>=i.w||e<0||e>=i.h)return!1;let n=i.type[e][t];return!(n===et.TREE||n===et.WATER||n===et.ROCK)}function hf(i,t,e,n,s){let r=n.x,a=n.y,o=n.x-e.x,l=n.y-e.y,c=Math.abs(o)>=Math.abs(l)?o>0?1:o<0?-1:0:0,h=Math.abs(l)>Math.abs(o)?l>0?1:l<0?-1:0:0;if(c===0&&h===0)return{newGx:r,newGy:a,collisionDamage:0};let u=0;for(let f=0;f<s;f++){let p=r+c,y=a+h,g=p<0||p>=i.w||y<0||y>=i.h,d=!Ye(i,p,y),m=t.some(x=>x.hp>0&&x.id!==n.id&&x.x===p&&x.y===y);if(g||d||m){let x=Math.max(1,u*3+Math.ceil((e.str||0)*.3));return{newGx:r,newGy:a,collisionDamage:x}}r=p,a=y,u++}return{newGx:r,newGy:a,collisionDamage:0}}function ry(i,t,e,n){let s=[],r=i,a=t,o=e,l=n,c=Math.abs(o-r),h=Math.abs(l-a),u=r<o?1:-1,f=a<l?1:-1,p=c-h;for(;s.push({x:r,y:a}),!(r===o&&a===l);){let y=2*p;y>-h&&(p-=h,r+=u),y<c&&(p+=c,a+=f)}return s}function Ce(i,t,e,n,s){let r=ry(t,e,n,s);for(let a=1;a<r.length-1;a++){let o=r[a];if(!Ye(i,o.x,o.y))return!1}return!0}function eh(i){return!!i?.tempDebuffs?.some(t=>t.agi>0)}function vi(i,t,e,n,s,r){r&&eh(r)?n=Math.max(0,n):n=Math.max(4,n);let a=new Map;a.set($e(i,t,e),0);let o=[{x:t,y:e,d:0}],l=0,c=[[0,1],[0,-1],[1,0],[-1,0]],h=s!=null&&r!=null,u=h?new Set(s.filter(f=>f.hp>0&&f.player!==r.player).map(f=>$e(i,f.x,f.y))):null;for(;l<o.length;){let{x:f,y:p,d:y}=o[l++];if(!(y>=n))for(let[g,d]of c){let m=f+g,x=p+d;if(!Ye(i,m,x)||h&&u.has($e(i,m,x)))continue;let _=$e(i,m,x);if(a.has(_))continue;let b=y+1;a.set(_,b),o.push({x:m,y:x,d:b})}}return a}function ks(i,t,e,n){let s=new Map,r=Math.max(0,t-n),a=Math.min(i.w-1,t+n),o=Math.max(0,e-n),l=Math.min(i.h-1,e+n);for(let c=o;c<=l;c++)for(let h=r;h<=a;h++){let u=Math.abs(h-t)+Math.abs(c-e);u>=1&&u<=n&&s.set($e(i,h,c),u)}return s}function ts(i,t,e,n,s,r,a){if(t===n&&e===s)return[{x:t,y:e}];let o=new Set(r.filter(p=>p.hp>0&&p.player!==a.player).map(p=>$e(i,p.x,p.y))),l=new Map,c=[{x:t,y:e}],h=0;l.set($e(i,t,e),null);let u=[[0,1],[0,-1],[1,0],[-1,0]],f=(p,y)=>Ye(i,p,y)&&!o.has($e(i,p,y));for(;h<c.length;){let{x:p,y}=c[h++];if(p===n&&y===s){let g=[],d={x:n,y:s};for(;d;)g.unshift(d),d=l.get($e(i,d.x,d.y));return g}for(let[g,d]of u){let m=p+g,x=y+d,_=$e(i,m,x);l.has(_)||f(m,x)&&(l.set(_,{x:p,y}),c.push({x:m,y:x}))}}return null}function uf(i,t,e,n,s,r){if(!n||n.length===0)return null;let a=$e(i,t,e),o=new Set;for(let y=0;y<n.length;y++){let g=n[y];g&&g.gx!=null&&g.gy!=null&&o.add($e(i,g.gx,g.gy))}if(o.size===0)return null;if(o.has(a))return{path:[{x:t,y:e}],target:{gx:t,gy:e}};let l=new Set(s.filter(y=>y.hp>0&&y.player!==r.player).map(y=>$e(i,y.x,y.y))),c=new Map,h=[{x:t,y:e}],u=0;c.set(a,null);let f=[[0,1],[0,-1],[1,0],[-1,0]],p=(y,g)=>Ye(i,y,g)&&!l.has($e(i,y,g));for(;u<h.length;){let{x:y,y:g}=h[u++],d=$e(i,y,g);if(o.has(d)){let m=[],x={x:y,y:g};for(;x;)m.unshift(x),x=c.get($e(i,x.x,x.y));return{path:m,target:{gx:y,gy:g}}}for(let m=0;m<f.length;m++){let x=y+f[m][0],_=g+f[m][1],b=$e(i,x,_);c.has(b)||p(x,_)&&(c.set(b,{x:y,y:g}),h.push({x,y:_}))}}return null}function ay(i){return{hw:i.w*.95/2,hh:i.h*.95/2}}function nh(i,t){let{hw:e,hh:n}=ay(i),s=Math.floor((t.x+e)/.95),r=Math.floor((t.z+n)/.95);return s<0||s>=i.w||r<0||r>=i.h?null:{gx:s,gy:r}}var fe=["knight","mage","monk","ghoul","lancer","hunter","assassin","berserker","witch","ninja","samurai","werewolf","paladin","exorcist","bandit","ranger","blacksmith","alchemist","vampire","necromancer","barbarian","cannibal","shaman","oracle","amazon"],Ue={knight:{name:"Knight",gender:"male",hp:27,maxHp:27,mp:5,maxMp:5,str:14,agi:8,vit:14,dex:10,luk:4,int:7,range:1},mage:{name:"Mage",gender:"female",hp:16,maxHp:16,mp:22,maxMp:22,str:3,agi:3,vit:5,dex:4,luk:13,int:17,range:1},monk:{name:"Monk",gender:"male",hp:24,maxHp:24,mp:13,maxMp:13,str:10,agi:10,vit:12,dex:9,luk:11,int:10,range:1},ghoul:{name:"Ghoul",gender:"male",hp:23,maxHp:23,mp:6,maxMp:6,str:12,agi:9,vit:9,dex:11,luk:9,int:5,range:1},lancer:{name:"Lancer",gender:"female",hp:22,maxHp:22,mp:7,maxMp:7,str:13,agi:11,vit:10,dex:7,luk:5,int:8,range:2},hunter:{name:"Hunter",gender:"female",hp:18,maxHp:18,mp:9,maxMp:9,str:7,agi:5,vit:7,dex:16,luk:12,int:5,range:8},assassin:{name:"Assassin",gender:"female",hp:20,maxHp:20,mp:10,maxMp:10,str:9,agi:14,vit:6,dex:14,luk:10,int:4,range:1},berserker:{name:"Berserker",gender:"male",hp:30,maxHp:30,mp:3,maxMp:3,str:15,agi:7,vit:13,dex:8,luk:6,int:1,range:1},witch:{name:"Witch",gender:"female",hp:16,maxHp:16,mp:24,maxMp:24,str:5,agi:6,vit:4,dex:5,luk:14,int:14,range:3},ninja:{name:"Ninja",gender:"female",hp:21,maxHp:21,mp:11,maxMp:11,str:8,agi:15,vit:7,dex:12,luk:8,int:9,range:1},samurai:{name:"Samurai",gender:"male",hp:24,maxHp:24,mp:8,maxMp:8,str:11,agi:12,vit:8,dex:13,luk:7,int:6,range:1},werewolf:{name:"Werewolf",gender:"male",hp:25,maxHp:25,mp:4,maxMp:4,str:14,agi:13,vit:11,dex:6,luk:6,int:3,range:1},paladin:{name:"Paladin",gender:"male",hp:26,maxHp:26,mp:12,maxMp:12,str:12,agi:8,vit:16,dex:8,luk:10,int:11,range:1},exorcist:{name:"Exorcist",gender:"male",hp:21,maxHp:21,mp:14,maxMp:14,str:7,agi:5,vit:9,dex:6,luk:15,int:13,range:1},bandit:{name:"Bandit",gender:"male",hp:20,maxHp:20,mp:6,maxMp:6,str:9,agi:14,vit:6,dex:14,luk:13,int:4,range:1},ranger:{name:"Ranger",gender:"female",hp:19,maxHp:19,mp:10,maxMp:10,str:8,agi:10,vit:8,dex:12,luk:7,int:6,range:5},blacksmith:{name:"Blacksmith",gender:"female",hp:25,maxHp:25,mp:8,maxMp:8,str:13,agi:8,vit:12,dex:11,luk:12,int:2,range:1},alchemist:{name:"Alchemist",gender:"female",hp:17,maxHp:17,mp:13,maxMp:13,str:6,agi:6,vit:10,dex:5,luk:8,int:11,range:5},vampire:{name:"Vampire",gender:"female",hp:18,maxHp:18,mp:16,maxMp:16,str:10,agi:12,vit:3,dex:4,luk:3,int:12,range:1},necromancer:{name:"Necromancer",gender:"male",hp:20,maxHp:20,mp:20,maxMp:20,str:4,agi:4,vit:7,dex:3,luk:11,int:15,range:1},barbarian:{name:"Barbarian",gender:"male",hp:40,maxHp:40,mp:4,maxMp:4,str:16,agi:4,vit:15,dex:6,luk:3,int:2,range:1},cannibal:{name:"Cannibal",gender:"male",hp:22,maxHp:22,mp:7,maxMp:7,str:6,agi:11,vit:2,dex:13,luk:9,int:7,range:4},shaman:{name:"Shaman",gender:"male",hp:17,maxHp:17,mp:21,maxMp:21,str:4,agi:3,vit:3,dex:3,luk:16,int:16,range:4},oracle:{name:"Oracle",gender:"female",hp:19,maxHp:19,mp:19,maxMp:19,str:5,agi:7,vit:4,dex:10,luk:14,int:10,range:3},amazon:{name:"Amazon",gender:"female",hp:23,maxHp:23,mp:5,maxMp:5,str:11,agi:9,vit:11,dex:7,luk:4,int:3,range:3}},oy=["hp","maxHp","mp","str","agi","vit","dex","luk","int"],df=(()=>{let i={};for(let t of fe){let e=Ue[t];if(!e)continue;let n=oy.map(r=>e[r]??0),s=n.reduce((r,a)=>r+a,0)/n.length;i[t]=n.reduce((r,a)=>r+(a-s)**2,0)/n.length}return i})();var bi={knight:{primary:6908265,secondary:9127187,hair:11696641,cape:3355443,belt:9127187},mage:{primary:16776656,secondary:3355443,hair:13353955,cape:4853326},monk:{primary:16777188,secondary:16119285,hair:2889744,belt:657930},ghoul:{primary:32896,secondary:6636321,hair:32896,skin:32896},lancer:{primary:3169502,secondary:16776656,hair:15854290,cape:14423100},hunter:{primary:8421376,secondary:9584654,hair:7898731,cape:16119285},assassin:{primary:986695,secondary:16119285,hair:2621751,belt:8948621},berserker:{primary:657930,secondary:986695,hair:657930,cape:1118481},witch:{primary:3025977,secondary:9181740,hair:15330292,cape:2499631},ninja:{primary:267292,secondary:137541,hair:791074},samurai:{primary:13882323,secondary:3556687,hair:2039842},werewolf:{primary:4408907,secondary:2378091,hair:12632256,belt:466741},paladin:{primary:16445630,secondary:16774638,hair:12887172,cape:4286945,belt:4286945},exorcist:{primary:3881787,secondary:3881787,hair:16775930,cape:8488329},bandit:{primary:9125425,secondary:6045747,hair:14423100,cape:6710937},ranger:{primary:16775930,secondary:10913299,hair:16035328,cape:11402348,belt:10913299},blacksmith:{primary:13874819,secondary:9849600,hair:11696641,apron:9849600},alchemist:{primary:16738740,secondary:11154282,hair:16711807,cape:8900331},vampire:{primary:16704468,secondary:16704468,hair:1250066,cape:1250066,apron:1250066},necromancer:{primary:405028,secondary:405028,hair:7434350,cape:405028,belt:11372065},barbarian:{primary:11497041,secondary:6045747,hair:6045747,belt:11098894,skin:11497041},cannibal:{primary:11497041,secondary:8421504,hair:6045747,cape:16753920,belt:16753920,skin:11497041},shaman:{primary:15659512,secondary:3958098,hair:2828854,belt:14275268},oracle:{primary:16775930,secondary:16775930,hair:6045747,cape:16777215,belt:15712004,horns:15712004},amazon:{primary:11497041,secondary:11497041,hair:0,cape:331790,belt:0,horns:0,skin:11497041,apron:331790}},ff={knight:"https://creator.nightcafe.studio/jobs/OlIWpAye2LeM5gPkAGEI/OlIWpAye2LeM5gPkAGEI--1--xc223.jpg",mage:"https://media.craiyon.com/2025-08-13/bLqz0LbwSIynOcUHty4Maw.webp",monk:"https://cdnb.artstation.com/p/assets/images/images/028/576/499/large/ahruna-art-oct17.jpg?1594859688",ghoul:"https://i.pinimg.com/736x/d3/cc/41/d3cc41778d05dec0371a69e29659f792.jpg",lancer:"https://i.redd.it/zolf64gpoa0c1.jpg",hunter:"https://coolvibe.com/wp-content/uploads/2011/02/hunter.jpg",assassin:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQk2-NBPpPOU7duYgN_k_9oFKZ5hJjU28qyoA&s",berserker:"https://entertainment.inquirer.net/files/2016/07/top_bg.jpg",witch:"https://i.pinimg.com/736x/f5/8e/82/f58e8287100f851f6ea288c7704a6cfc.jpg",ninja:"https://i.pinimg.com/474x/02/88/60/0288609778e53701b7e64051d7164922.jpg",samurai:"https://files.idyllic.app/files/static/3120390?width=256&optimizer=image",werewolf:"https://i.pinimg.com/736x/1f/95/27/1f9527c6255465547d664f19dd11967c.jpg",paladin:"https://upload-os-bbs.hoyolab.com/upload/2023/12/01/84522063/a6a130d65b61025d979eda3750b0abd4_2602645990799609868.jpg?x-oss-process=image%2Fresize%2Cs_1000%2Fauto-orient%2C0%2Finterlace%2C1%2Fformat%2Cwebp%2Fquality%2Cq_70",exorcist:"https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/bdc0afb9-e917-4267-b7e6-2155f9c5c14c/detuach-b1b79b16-7fed-4175-b1a2-ca3d1bc6166b.jpg/v1/fill/w_1024,h_1449,q_75,strp/my_priest_by_domyzu_detuach-fullview.jpg?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7InBhdGgiOiIvZi9iZGMwYWZiOS1lOTE3LTQyNjctYjdlNi0yMTU1ZjljNWMxNGMvZGV0dWFjaC1iMWI3OWIxNi03ZmVkLTQxNzUtYjFhMi1jYTNkMWJjNjE2NmIuanBnIiwiaGVpZ2h0IjoiPD0xNDQ5Iiwid2lkdGgiOiI8PTEwMjQifV1dLCJhdWQiOlsidXJuOnNlcnZpY2U6aW1hZ2Uud2F0ZXJtYXJrIl0sIndtayI6eyJwYXRoIjoiL3dtL2JkYzBhZmI5LWU5MTctNDI2Ny1iN2U2LTIxNTVmOWM1YzE0Yy9kb215enUtNC5wbmciLCJvcGFjaXR5Ijo5NSwicHJvcG9ydGlvbnMiOjAuNDUsImdyYXZpdHkiOiJjZW50ZXIifX0.5ueq8PhVPSB7hz65z6Cok8mX7IGeIrsQzCOaVFpt1pU",bandit:"https://i.pinimg.com/736x/6b/15/b0/6b15b06ae23f690e20968bc87c370831.jpg",ranger:"https://i.redd.it/2nfikbmqpwoa1.jpg",blacksmith:"https://images-ng.pixai.art/images/orig/489d970a-890e-4523-8f99-c0ba2d6bfeae",alchemist:"https://pics.craiyon.com/2023-07-11/ddbb35d3d2614541a9ad13181838257d.webp",vampire:"https://files.idyllic.app/files/static/2567599?width=256&optimizer=image",necromancer:"https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/c77f367a-4886-467a-b509-a194cf9a6aca/dbq4hoj-c2811e28-2314-49ac-9c57-b2f7ab1ee170.jpg/v1/fill/w_1024,h_1434,q_75,strp/necromancer_by_johnathanchong_dbq4hoj-fullview.jpg?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7ImhlaWdodCI6Ijw9MTQzNCIsInBhdGgiOiIvZi9jNzdmMzY3YS00ODg2LTQ2N2EtYjUwOS1hMTk0Y2Y5YTZhY2EvZGJxNGhvai1jMjgxMWUyOC0yMzE0LTQ5YWMtOWM1Ny1iMmY3YWIxZWUxNzAuanBnIiwid2lkdGgiOiI8PTEwMjQifV1dLCJhdWQiOlsidXJuOnNlcnZpY2U6aW1hZ2Uub3BlcmF0aW9ucyJdfQ.vBO5eVep2-eoiZnpDxMvlWBsJ0_zfdGT_IAaPdqEv2k",barbarian:"https://image.lexica.art/full_jpg/dd171d51-f518-4ae9-949b-23f5d7a157be",cannibal:"https://i.pinimg.com/736x/de/57/d1/de57d1e7aa4dd2d8f052d48b06831cbd.jpg",shaman:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSu5cA7pf80ttFS_7xoEh8PME-wMgL_TiyJm5_OwoAomCx4PziM53gx_1U&s=10",oracle:"https://images.stockcake.com/public/a/3/d/a3d08448-237f-4c23-8660-43b615c9e3c9_large/desert-oracle-enchantress-stockcake.jpg",amazon:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTTnWAK4nkfgm8v-Ab35e3lkKOPOGTJzprr1w&s"},pf={knight:[1,.51,.13,.23],mage:[1,.53,.24,.19],monk:[.707,.62,.45,.13],ghoul:[.766,.31,.18,.22],lancer:[1.157,.5,.19,.14],hunter:[.75,.52,.24,.26],assassin:[.708,.73,.18,.34],berserker:[.686,.55,.22,.19],witch:[.562,.49,.22,.18],ninja:[.723,.57,.18,.25],samurai:[1,.52,.31,.57],werewolf:[1.143,.69,.24,.33],paladin:[.705,.61,.19,.23],exorcist:[.707,.47,.15,.17],bandit:[.715,.53,.27,.3],ranger:[.654,.51,.15,.18],blacksmith:[.6,.54,.16,.28],alchemist:[1,.48,.13,.25],vampire:[1,.55,.29,.36],necromancer:[.714,.52,.16,.22],barbarian:[.667,.53,.17,.26],cannibal:[.753,.48,.17,.3],shaman:[1,.42,.22,.25],oracle:[.571,.53,.17,.24],amazon:[.567,.49,.23,.3]};var Mi={knight:[{name:"Brave",description:"Gain +1 STR and +1 VIT for 2 turns.",cost:3,target:"self",range:0,level:2,effectKey:"brave"},{name:"Dominate",description:"Steal 2 STR and 1 VIT from an enemy.",cost:6,target:"enemy",range:1,level:3,effectKey:"dominate"}],mage:[{name:"Arcane Bolt",description:"Deal INT-based damage to one enemy.",cost:6,target:"enemy",range:6,level:1,effectKey:"arcaneBolt",type:"spell"},{name:"Mana Drain",description:"Drain enemy MP based on INT.",cost:3,target:"enemy",range:6,level:2,effectKey:"manaDrain",type:"spell"}],monk:[{name:"Mantra",description:"Gain LUK based on INT for both ally and self for 2 turns.",cost:4,target:"ally",range:1,level:2,effectKey:"mantra"},{name:"Chakra",description:"Heal HP for both ally and self.",cost:8,target:"ally",range:4,level:3,effectKey:"chakra"}],ghoul:[{name:"Weaken",description:"Steal 1 VIT from an enemy.",cost:3,target:"enemy",range:1,level:2,effectKey:"weaken"},{name:"Feast",description:"Deal STR-based damage to enemy and heal self.",cost:4,target:"enemy",range:1,level:3,effectKey:"feast"}],lancer:[{name:"Impale",description:"Reduce target's AGI by 2 for 2 turns.",cost:4,target:"enemy",range:2,level:2,effectKey:"impale"},{name:"Pierce",description:"Deal STR-based damage through the defense.",cost:6,target:"enemy",range:2,level:3,effectKey:"pierce"}],hunter:[{name:"Focus",description:"Gain +3 DEX for 2 turns.",cost:3,target:"self",range:0,level:1,effectKey:"focus"},{name:"Snipe",description:"Deal long-ranged, DEX-based damage to one enemy.",cost:6,target:"enemy",range:12,level:2,effectKey:"snipe"}],assassin:[{name:"Cripple",description:"Steal 1 AGI from an enemy.",cost:4,target:"enemy",range:1,level:2,effectKey:"cripple"},{name:"Execute",description:"Deal AGI-based damage to one enemy.",cost:6,target:"enemy",range:1,level:3,effectKey:"execute"}],berserker:[{name:"Berserk",description:"Deal STR-based damage for -3 HP.",cost:0,hpCost:3,target:"enemy",range:1,level:2,effectKey:"berserk"},{name:"Bloodlust",description:"Gain STR and VIT based on lost HP for 1 turn.",cost:5,target:"self",range:0,level:3,effectKey:"bloodlust"}],witch:[{name:"Hex",description:"Steal 1 INT from an enemy.",cost:5,target:"enemy",range:4,level:1,effectKey:"hex",type:"spell"},{name:"Drain",description:"Deal INT-based damage to HP and MP and heal self.",cost:8,target:"enemy",range:4,level:2,effectKey:"drain",type:"spell"}],ninja:[{name:"Blind",description:"Steal 1 DEX from an enemy.",cost:4,target:"enemy",range:1,level:2,effectKey:"blind"},{name:"Shuriken",description:"Deal DEX-based ranged attack.",cost:6,target:"enemy",range:4,level:3,effectKey:"shuriken"}],samurai:[{name:"Iaido",description:"Gain +1 STR and +1 DEX for 2 turns.",cost:4,target:"self",range:0,level:2,effectKey:"iaido"},{name:"Chokuto",description:"Deal STR+DEX-based damage to one enemy.",cost:7,target:"enemy",range:1,level:3,effectKey:"chokuto"}],werewolf:[{name:"Bite",description:"Deal STR+AGI-based damage to one enemy.",cost:5,target:"enemy",range:1,level:2,effectKey:"bite"},{name:"Howl",description:"Gain +2 STR and +2 AGI for 2 turns.",cost:6,target:"self",range:0,level:3,effectKey:"howl"}],paladin:[{name:"Sacrifice",description:"Heal ally for -3 HP.",cost:1,hpCost:3,target:"ally",range:3,level:2,effectKey:"sacrifice"},{name:"Judgement",description:"Deal damage based on remaining HP.",cost:6,target:"enemy",range:1,level:3,effectKey:"judgement",type:"spell"}],exorcist:[{name:"Sanctuary",description:"Gain +1 ALL stats for both ally and self for 3 turns.",cost:4,target:"ally",range:4,level:1,effectKey:"sanctuary"},{name:"Exorcise",description:"Deal damage based on enemy lost HP.",cost:6,target:"enemy",range:3,level:2,effectKey:"exorcise",type:"spell"}],bandit:[{name:"Raid",description:"Steal 2 LUK from an enemy.",cost:3,target:"enemy",range:1,level:2,effectKey:"raid"},{name:"Ambush",description:"Deal LUK-based damage to one enemy.",cost:4,target:"enemy",range:1,level:3,effectKey:"ambush"}],ranger:[{name:"Wind walk",description:"Gain +3 AGI for 2 turns.",cost:5,target:"self",range:0,level:1,effectKey:"windWalk"},{name:"Power Shot",description:"Deal knockback damage to one enemy.",cost:7,target:"enemy",range:7,level:3,effectKey:"powerShot"}],blacksmith:[{name:"Forge",description:"Gain +2 STR for both ally and self for 2 turns.",cost:4,target:"ally",range:1,level:2,effectKey:"forge"},{name:"Fortify",description:"Gain +2 STR and +2 VIT for both ally and self for 2 turns.",cost:5,target:"ally",range:2,level:3,effectKey:"fortify"}],alchemist:[{name:"Poison",description:"Poison enemy for 2 turns.",cost:5,target:"enemy",range:5,level:1,effectKey:"poison"},{name:"Concoct",description:"Deal INT-based damage and add to 50% to LUK",cost:8,target:"enemy",range:7,level:2,effectKey:"concoct",type:"spell"}],vampire:[{name:"Gaze",description:"Steal AGI and VIT by 1 for 3 turns",cost:5,target:"enemy",range:4,level:1,effectKey:"gaze",type:"spell"},{name:"Blood Suck",description:"Absorb enemy HP based on your MP",cost:7,target:"enemy",range:1,level:3,effectKey:"bloodSuck"}],necromancer:[{name:"Debilitate",description:"Steal target's 3 HP and 3 VIT for 2 turns",cost:5,target:"enemy",range:5,level:1,effectKey:"debilitate",type:"spell"},{name:"Reanimate",description:"Resurrect dead unit to your control",cost:12,target:"self",range:0,level:2,effectKey:"reanimate"}],barbarian:[{name:"War Cry",description:"Gain VIT and LUK based on lost HP",cost:2,target:"self",range:0,level:1,effectKey:"warCry"},{name:"Bash",description:"Reduce target's AGI to 0 for 2 turns",cost:4,target:"enemy",range:1,level:2,effectKey:"bash"}],cannibal:[{name:"Gnaw",description:"Deal STR based damage to heal self",cost:3,target:"enemy",range:1,level:2,effectKey:"gnaw"},{name:"Infect",description:"Poison enemy for 3 turns",cost:4,target:"enemy",range:6,level:3,effectKey:"infect"}],shaman:[{name:"Vodoo",description:"Mirror damage for 2 turns",cost:4,target:"enemy",range:5,level:1,effectKey:"vodoo",type:"spell"},{name:"Malediction",description:"Deal INT+LUK-based damage to ALL stats for 2 turns",cost:6,target:"enemy",range:6,level:2,effectKey:"malediction",type:"spell"}],oracle:[{name:"Foresight",description:"Gain INT and DEX based on INT for 2 turns",cost:4,target:"ally",range:6,level:1,effectKey:"foresight"},{name:"Overheal",description:"Heal ally for 2 turns",cost:7,target:"ally",range:6,level:2,effectKey:"overheal"}],amazon:[{name:"Skewer",description:"Deal DEX-based damage to AGI for 2 turns ",cost:4,target:"enemy",range:3,level:2,effectKey:"skewer"},{name:"Rapid",description:"Double attack for 1 turn",cost:6,target:"self",range:0,level:3,effectKey:"rapid"}]},ly={brave:"Brave",dominate:"Dominate",arcaneBolt:"Arcane Bolt",manaDrain:"Mana Drain",mantra:"Mantra",chakra:"Chakra",weaken:"Weaken",feast:"Feast",impale:"Impale",pierce:"Pierce",focus:"Focus",snipe:"Snipe",execute:"Execute",cripple:"Cripple",berserk:"Berserk",bloodlust:"Bloodlust",hex:"Hex",drain:"Drain",shuriken:"Shuriken",blind:"Blind",iaido:"Iaido",chokuto:"Chokuto",bite:"Bite",howl:"Howl"},ih=new Map;function io(i){let t=ih.get(i);if(t!==void 0)return t;for(let e of Object.values(Mi)){let n=e.find(s=>s.effectKey===i);if(n)return t=n.name,ih.set(i,t),t}return t=ly[i]??i.replace(/([A-Z])/g," $1").replace(/^./,e=>e.toUpperCase()).trim(),ih.set(i,t),t}function Os(i,t){i.tempBuffs=_f(i.tempBuffs,t)}function so(i,t){i.tempDebuffs=_f(i.tempDebuffs,t)}function gf(i){i.tempBuffs=mf(i.tempBuffs),i.tempDebuffs=mf(i.tempDebuffs)}function Wn(i,t){let e=0;for(let n of i??[])e+=n[t]||0;return e}function Un(i){return!!i.tempBuffs?.some(t=>t.doubleAttack)}function yf(i){return i.tempBuffs?.find(t=>t.vodoo!=null)?.vodoo??null}function _f(i=[],t){return[...i.filter(e=>e.effectKey!==t.effectKey),t]}function mf(i=[]){return i.map(t=>({...t,duration:t.duration-1})).filter(t=>t.duration>0)}function wi(i){return i===1?{dx:0,dy:-1}:{dx:0,dy:1}}function Dn(i,t,e,n){let s=Math.sign(e-i),r=Math.sign(n-t);return s===0&&r===0?null:{dx:s,dy:r}}function es({id:i,player:t,classKey:e,x:n,y:s,level:r=1,tag:a=null}){let o=Ue[e],l=bi[e]||bi.knight;return{id:i,player:t,x:n,y:s,level:r,tag:a||null,facing:wi(t),name:o.name,class:e,hairColor:l.hair,hp:o.hp,maxHp:o.maxHp,mp:o.mp,maxMp:o.maxMp,str:o.str,agi:o.agi,vit:o.vit,dex:o.dex,luk:o.luk,int:o.int,range:o.range}}function Bt(i,t){return Math.max(0,(i[t]??0)+Wn(i.tempBuffs,t)-Wn(i.tempDebuffs,t))}function cy(i,t){let e=Wn(i.tempBuffs,t),n=Wn(i.tempDebuffs,t),s=String(i[t]??0);return e>0&&(s+=` <span class="stat-val-buff">+${e}</span>`),n>0&&(s+=` <span class="stat-val-debuff">-${n}</span>`),s}function hy(i){return i&&i.hp>0&&i.hp<=i.maxHp*.25}var uy=["str","agi","vit","dex","luk","int"];function dy(i){return{buffs:xf(i?.tempBuffs),debuffs:xf(i?.tempDebuffs)}}function xf(i=[]){return i.filter(t=>t.effectKey).map(t=>({name:io(t.effectKey),detail:fy(t)}))}function fy({poison:i,heal:t}){return i>0?`${i} dmg/turn`:t>0?`${t} HP/turn`:""}function Gr(i){if(!i)return null;let t={};for(let s of uy)t[s]=cy(i,s);let{buffs:e,debuffs:n}=dy(i);return{id:i.id,player:i.player,name:i.name,class:i.class,level:i.level,hp:i.hp,maxHp:i.maxHp,mp:i.mp,maxMp:i.maxMp,range:i.range,lowHp:hy(i),poison:Wn(i.tempDebuffs,"poison"),autoHeal:Wn(i.tempBuffs,"heal"),buffs:e,debuffs:n,statsHtml:t}}var sh=.95,rh=1.03,$r=1.12;function Qn(i,t){let e=t&&t.facing;if(!i||!e||e.dx===0&&e.dy===0)return 1;let n=i.x-t.x,s=i.y-t.y;if(n===0&&s===0)return 1;let r=Math.hypot(n,s),a=Math.hypot(e.dx,e.dy),o=n/r*(e.dx/a)+s/r*(e.dy/a);return o>=.5?sh:o<=-.5?$r:rh}function vf(i,t,e){let n=Bt(t,"agi")*.7+Bt(t,"luk")*.3,r=e.next()*Math.max(.001,n)<=Bt(i,"dex")*Qn(i,t),a=0;if(r){let o=Bt(i,"str")*.7+Bt(i,"dex")*.2+Bt(i,"int")*.1-(Bt(t,"vit")*.3+Bt(t,"luk")*.2);a=Math.max(1,Math.floor(o))}return{isHit:r,damage:a}}function bf(i,t,e){let n=[vf(i,t,e)];return Un(i)&&t.hp>0&&n.push(vf(i,t,e)),n}function py(i,t,e){if(!t||e<=0)return;let n=yf(t);if(n==null||n===t.id)return;let s=i.state.units.find(r=>r.id===n&&r.hp>0);s&&(s.hp=Math.max(0,s.hp-e),i.emit("floatingText",{gx:s.x,gy:s.y,text:String(e),kind:"vodoo"}),i.emit("unitStatsChanged",{unit:s}),s.hp<=0&&i.onDeath&&i.onDeath(s,t))}function Wr(i,t){let{attacker:e,victim:n}=t,s=t.amount;if(t.isHeal){let o=n.hp;return n.hp=Math.min(n.maxHp,n.hp+s),i.emit("unitHealed",{healer:e,target:n,amount:n.hp-o}),i.emit("floatingText",{gx:n.x,gy:n.y,text:`+${s}`,kind:"heal"}),i.emit("unitStatsChanged",{unit:n}),!0}let r=n===e,a=!0;if(t.preHit!==void 0)a=t.preHit;else if(!r&&!t.isSpell){let o=Bt(n,"agi")*.7+Bt(n,"luk")*.3;a=i.rng.next()*Math.max(.001,o)<=Bt(e,"dex")*Qn(e,n)}if(a){!r&&!t.ignoreFacing&&(s=Math.max(1,Math.round(s*Qn(e,n))));let o=n.hp;n.hp=Math.max(0,n.hp-s),i.emit("unitDamaged",{attacker:e,victim:n,amount:o-n.hp}),i.emit("floatingText",{gx:n.x,gy:n.y,text:String(s),kind:"damage"}),i.emit("unitStatsChanged",{unit:n,selfCost:!!t.selfCost}),py(i,n,s),n.hp<=0&&i.onDeath&&i.onDeath(n,e)}else i.emit("floatingText",{gx:n.x,gy:n.y,text:"MISS",kind:"miss"});return a}function Mf(i,t,e,n){let{state:s}=i,r=hf(s.world,s.units,t,e,n),a=e.x,o=e.y;e.x=r.newGx,e.y=r.newGy,s.updateUnitTileIndex(e,a,o),i.emit("unitKnockback",{unit:e,from:{gx:a,gy:o},to:{gx:r.newGx,gy:r.newGy}}),r.collisionDamage>0?(Wr(i,{attacker:t,victim:e,amount:r.collisionDamage,ignoreFacing:!0}),e.hp>0&&i.emit("powerupCheck",{unit:e})):e.hp>0&&i.emit("powerupCheck",{unit:e})}var wf={brave(i){let{u:t}=i,e=1;i.buff(t,{str:e,vit:e},3),i.statText(t.x,t.y,`+${e} STR, +${e} VIT`,!0)},dominate(i){let{u:t,t:e}=i;if(!e)return;let n=2,s=1;e.str=Math.max(1,(e.str||0)-n),t.str=(t.str||0)+n,e.vit=Math.max(1,(e.vit||0)-s),t.vit=(t.vit||0)+s,i.statText(e.x,e.y,`-${n} STR and -${s} VIT`,!1),i.statText(t.x,t.y,`+${n} STR and +${s} VIT`,!0)},mantra(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"int")*.3));i.buff(t,{int:s},3),i.statText(t.x,t.y,`+${s} LUK`,!0),i.buff(e,{luk:s},3),i.statText(e.x,e.y,`+${s} LUK`,!0)},weaken(i){let{u:t,t:e}=i;if(!e)return;let n=1;e.vit=Math.max(1,(e.vit||0)-n),t.vit=(t.vit||0)+n,i.statText(e.x,e.y,`-${n} VIT`,!1),i.statText(t.x,t.y,`+${n} VIT`,!0)},impale(i){let{t}=i;if(!t)return;let e=2;i.debuff(t,{agi:e},3),i.statText(t.x,t.y,`-${e} AGI`,!1)},focus(i){let{u:t}=i,e=3;i.buff(t,{dex:e},3),i.statText(t.x,t.y,`+${e} DEX`,!0)},cripple(i){let{u:t,t:e}=i;if(!e)return;let n=1;e.agi=Math.max(1,(e.agi||0)-n),t.agi=(t.agi||0)+n,i.statText(e.x,e.y,`-${n} AGI`,!1),i.statText(t.x,t.y,`+${n} AGI`,!0)},bloodlust(i){let{u:t}=i,e=Math.max(1,Math.floor((t.maxHp-t.hp)*.2));i.buff(t,{str:e,vit:e},2),i.statText(t.x,t.y,`+${e} STR, +${e} VIT`,!0)},hex(i){let{u:t,t:e}=i;if(!e)return;let n=1;e.int=Math.max(1,(e.int||0)-n),t.int=(t.int||0)+n,i.statText(e.x,e.y,`-${n} INT`,!1),i.statText(t.x,t.y,`+${n} INT`,!0)},blind(i){let{u:t,t:e}=i;if(!e)return;let n=1;e.dex=Math.max(1,(e.dex||0)-n),t.dex=(t.dex||0)+n,i.statText(e.x,e.y,`-${n} DEX`,!1),i.statText(t.x,t.y,`+${n} DEX`,!0)},iaido(i){let{u:t}=i,e=1;i.buff(t,{str:e,dex:e},3),i.statText(t.x,t.y,`+${e} STR, +${e} DEX`,!0)},howl(i){let{u:t}=i,e=2;i.buff(t,{str:e,agi:e},3),i.statText(t.x,t.y,`+${e} STR, +${e} AGI`,!0)},sanctuary(i){let{u:t,t:e}=i,n=1;i.buff(t,{str:n,vit:n,dex:n,agi:n,int:n,luk:n},4),i.buff(e,{str:n,vit:n,dex:n,agi:n,int:n,luk:n},4),t.hp<t.maxHp&&(t.hp+=n),e.hp<e.maxHp&&(e.hp+=n),i.statText(t.x,t.y,`+${n} ALL STATS`,!0),i.statText(e.x,e.y,`+${n} ALL STATS`,!0)},raid(i){let{u:t,t:e}=i,n=2;e.luk=Math.max(1,(e.luk||0)-n),t.luk=(t.luk||0)+n,i.statText(e.x,e.y,`-${n} LUK`,!1),i.statText(t.x,t.y,`+${n} LUK`,!0)},windWalk(i){let{u:t}=i,e=3;i.buff(t,{agi:e},3),i.statText(t.x,t.y,`+${e} AGI`,!0)},forge(i){let{u:t,t:e}=i,n=2;i.buff(t,{str:n},3),i.buff(e,{str:n},3),i.statText(t.x,t.y,`+${n} STR`,!0),i.statText(e.x,e.y,`+${n} STR`,!0)},fortify(i){let{u:t,t:e}=i,n=3;i.buff(t,{str:n,vit:n},3),i.buff(e,{str:n,vit:n},3),i.statText(t.x,t.y,`+${n} STR, +${n} VIT`,!0),i.statText(e.x,e.y,`+${n} STR, +${n} VIT`,!0)},gaze(i){let{u:t,t:e}=i;if(!e)return;let n=1;i.debuff(e,{agi:n,vit:n},4),i.buff(t,{agi:n,vit:n},4),i.statText(e.x,e.y,`-${n} AGI, -${n} VIT`,!1),i.statText(t.x,t.y,`+${n} AGI, +${n} VIT`,!0)},debilitate(i){let{u:t,t:e}=i;if(!e)return;let n=3;i.debuff(e,{hp:n,maxHp:n,vit:n},3),i.buff(t,{hp:n,maxHp:n,vit:n},3),i.statText(e.x,e.y,`-${n} HP, -${n} VIT`,!1),i.statText(t.x,t.y,`+${n} HP, +${n} VIT`,!0)},warCry(i){let{u:t}=i,e=Math.max(2,Math.ceil((t.maxHp-t.hp)*.3));i.buff(t,{vit:e,luk:e},3),i.statText(t.x,t.y,`+${e} VIT, +${e} LUK`,!0)},bash(i){let{t}=i;if(!t)return;let e=t.agi;i.debuff(t,{agi:e},3),i.statText(t.x,t.y,`-${e} AGI`,!1)},foresight(i){let{u:t,t:e,getEff:n}=i,s=Math.max(2,Math.floor(n(t,"int")*.2));i.buff(t,{int:s,dex:s,mp:s,maxMp:s},3),i.statText(t.x,t.y,`+${s} INT, +${s} DEX, +${s} MP`,!0),e&&(i.buff(e,{int:s,dex:s,mp:s,maxMp:s},3),i.statText(e.x,e.y,`+${s} INT, +${s} DEX, +${s} MP`,!0))},overheal(i){let{u:t,t:e,getEff:n}=i,s=Math.max(1,Math.floor(n(t,"int")*.3+n(t,"luk")*.2));i.buff(t,{heal:s},3),i.statText(t.x,t.y,"Auto heal for 2 turns",!0),e&&(i.buff(e,{heal:s},3),i.statText(e.x,e.y,"Auto heal for 2 turns",!0))},rapid(i){let{u:t}=i;i.buff(t,{doubleAttack:!0},2),i.statText(t.x,t.y,"Double attack for 1 turn",!0)}};var Sf={arcaneBolt(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"int")*.9-(n(e,"int")*.4+n(e,"luk")*.3)));i.damage(e,s,{spell:!0})},pierce(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.6));i.damage(e,s)},snipe(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"dex")*.8-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},execute(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"agi")*.8-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},berserk(i){let{u:t,t:e,getEff:n}=i;e&&(i.damage(e,Math.max(1,Math.floor(n(t,"str")*.8-n(e,"vit")*.3+n(e,"luk")*.2))),i.damage(t,3,{selfCost:!0}))},drain(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"int")*.6-(n(e,"int")*.4+n(e,"luk")*.3))),r=Math.max(1,Math.ceil(n(t,"int")*.3-(n(e,"int")*.4+n(e,"luk")*.3)));i.damage(e,s,{spell:!0}),i.damage(t,s+r,{heal:!0}),e.mp=Math.max(1,(e.mp||0)-r),i.statText(t.x,t.y,`+${s} HP and +${r} MP`,!0),i.statText(e.x,e.y,`-${s} HP and -${r} MP`,!1)},shuriken(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"dex")*.7-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},chokuto(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.4+n(t,"dex")*.4-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},bite(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.7+n(t,"agi")*.1-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},judgement(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(t.maxHp-t.hp-(n(e,"int")*.2+n(e,"luk")*.1)));i.damage(e,s,{spell:!0})},exorcise(i){let{t,getEff:e}=i;if(!t)return;let n=Math.max(1,Math.floor((t.maxHp-t.hp)*1.3-(e(t,"int")*.2+e(t,"luk")*.1)));i.damage(t,n,{spell:!0})},ambush(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"luk")*.8-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},feast(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.8-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)&&i.damage(t,s,{heal:!0})},concoct(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"int")*.8-(n(e,"int")*.4+n(e,"luk")*.2)));i.damage(e,s,{spell:!0});let r=Math.max(1,Math.floor(s*.5));t.luk=Math.max(1,(t.luk||0)+r),i.statText(t.x,t.y,`+${r} LUK`,!0)},bloodSuck(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(t.mp*.6+n(t,"int")*.6-(e.hp*.3+n(e,"luk")*.1)));i.damage(e,s,{spell:!0})&&i.damage(t,s,{heal:!0})},gnaw(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s,{spell:!0}),i.damage(t,s,{heal:!0})},malediction(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"int")*.4+n(t,"luk")*.3-(n(e,"int")*.3+n(e,"luk")*.2))),r=Math.max(1,Math.ceil(s*.3));i.debuff(e,{luk:r,int:r,str:r,vit:r,agi:r,dex:r},3),i.damage(e,s,{spell:!0}),i.statText(e.x,e.y,`-${r} ALL STATS`,!1)},skewer(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"dex")*.8-(n(e,"vit")*.3+n(e,"luk")*.2)));i.debuff(e,{agi:s},3),i.statText(e.x,e.y,`-${s} AGI`,!1)}};var Tf={chakra(i){let{u:t,t:e,getEff:n}=i;i.damage(t,Math.max(1,Math.floor(n(t,"int")*.3+n(t,"luk")*.15)),{heal:!0}),e&&i.damage(e,Math.max(1,Math.floor(n(t,"int")*.3+n(e,"luk")*.15)),{heal:!0})},sacrifice(i){let{u:t,t:e,getEff:n}=i,s=Math.max(1,Math.floor(n(t,"int")*.5));i.damage(e,s,{heal:!0}),i.damage(t,3,{selfCost:!0})},manaDrain(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(e,"int")*.3));e.mp=Math.max(1,(e.mp||0)-s),t.mp=(t.mp||0)+s,i.statText(e.x,e.y,`-${s} MP`,!1),i.statText(t.x,t.y,`+${s} MP`,!0)}};var Ef={poison(i){let{t,getEff:e}=i;if(!t)return;let n=Math.max(1,Math.floor(e(t,"luk")*.4-e(t,"luk")*.2));i.debuff(t,{poison:n},3),i.statText(t.x,t.y,`${n} poison for 2 turns`,!1)},infect(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"luk")*.4-n(e,"luk")*.1));i.debuff(e,{poison:s},4),i.statText(e.x,e.y,`${s} poison for 3 turns`,!1)},vodoo(i){let{u:t,t:e}=i;e&&(i.buff(t,{vodoo:e.id},3),i.statText(e.x,e.y,"Vodoo for 2 turns",!1))},powerShot(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"dex")*.6-(n(e,"vit")*.3+n(e,"luk")*.2)));if(i.damage(e,s)&&i.knockback){let a=Math.max(1,Math.floor(s*.2));i.knockback(t,e,a)}},reanimate(i){let{u:t,state:e}=i;if(!i.reanimate)return;let n=e.units,s=null,r=-1,a=null,o=-1,l=!1;for(let h=0;h<n.length;h++){let u=n[h];if(u.hp>0||u.isReanimated)continue;let f=u.deathOrder??0;f>=r&&(r=f,s=u),u.player===t.player&&(l=!0,f>=o&&(o=f,a=u))}let c=l?a:s;c&&i.reanimate(t,c)}};var my={...wf,...Sf,...Tf,...Ef};function ro(i){return my[i]||null}function sn(i,t){return t?(t.summonedSkills&&t.summonedSkills.length>0?t.summonedSkills:t.class&&Mi[t.class]?Mi[t.class]:[]).map(n=>({...n,disabled:n.disabled===!0||t.level<(n.level||1)||n.hpCost&&t.hp<n.hpCost||n.cost!=null&&t.mp<n.cost||n.effectKey==="reanimate"&&i.deadCorpseCount<=0})):[]}function Xr(i,t,e){let n=[],s=e.range||0,{world:r}=i,a=t.x,o=t.y;if(e.target==="self")return n.push({gx:a,gy:o,targetUnit:null}),n;for(let l of i.units)if(!(l.hp<=0||Math.abs(a-l.x)+Math.abs(o-l.y)>s)){if(e.target==="enemy"){if(l.player===t.player)continue}else if(e.target==="ally"&&l.player!==t.player)continue;s>=2&&!Ce(r,a,o,l.x,l.y)||n.push({gx:l.x,gy:l.y,targetUnit:l})}return n}function Af(i,t,e){let{world:n}=i,s=e.range||0,r=[];return e.target==="self"?(r.push({gx:t.x,gy:t.y}),r):(ks(n,t.x,t.y,s).forEach((o,l)=>{let c=l%n.w,h=l/n.w|0;s>=2&&!Ce(n,t.x,t.y,c,h)||r.push({gx:c,gy:h})}),r)}function Rf(i,t,e,n,s={}){let r=n.effectKey,a=ro(r),o=io(r);i.emit("floatingText",{gx:t.x,gy:t.y,text:o,kind:"skill-name"});let l={u:t,t:e,state:i.state,rng:i.rng,getEff:Bt,damage:(c,h,u={})=>Wr(i,{attacker:t,victim:c,amount:h,isHeal:u.heal,isSpell:u.spell,preHit:u.preHit,selfCost:u.selfCost}),buff:(c,h,u)=>Os(c,{...h,effectKey:r,duration:u}),debuff:(c,h,u)=>so(c,{...h,effectKey:r,duration:u}),statText:(c,h,u,f)=>i.emit("floatingText",{gx:c,gy:h,text:u,kind:f?"buff":"debuff"}),knockback:(c,h,u)=>Mf(i,c,h,u),reanimate:s.reanimate};a&&a(l),i.emit("unitStatsChanged",{unit:t}),e&&i.emit("unitStatsChanged",{unit:e}),i.emit("skillResolved",{unit:t,target:e,skill:n})}function ah({w:i,h:t,centerPlazaRadius:e,seed:n}){let s=Array.from({length:t},()=>Array(i).fill(!1)),r=Array.from({length:t},()=>Array(i).fill(0)),a=Array.from({length:t},()=>Array(i).fill(et.GRASS)),o=n!=null?jc(n):()=>Math.random(),l=Math.floor(i/2),c=Math.floor(t/2),h=l,u=0,f=l,p=t-1,y=2,g=3;function d(U,D,K,tt){for(let nt=D;nt<=K;nt++)if(!(nt<0||nt>=t))for(let B=-y;B<=y;B++){let Q=tt+B;Q<0||Q>=i||(s[nt][Q]=!0,a[nt][Q]=U,r[nt][Q]=1)}}d(et.BASE_TOP,u,u+g-1,h),d(et.BASE_BOTTOM,p-g+1,p,f),d(et.CENTER,c-1,c+1,l);let m=new Set,x=(U,D)=>Math.abs(U-l)<=2&&Math.abs(D-c)<=1,_=(U,D)=>{U<0||U>=i||D<0||D>=t||x(U,D)||m.add(D*i+U)},b=Math.floor(i/2),R=Math.floor(t/2),w=Math.min(i,t)*e,A=Math.max(60,(t+i)*2);for(let U=0;U<2;U++){let D=U===0?b-w:b+w,K=U===0?Math.PI/2:-Math.PI/2,tt=U===0?Math.PI*3/2:Math.PI/2;for(let nt=0;nt<=A;nt++){let B=nt/A,Q=K+B*(tt-K),ht=D+w*Math.cos(Q),I=R+w*Math.sin(Q),X=Math.round(ht),lt=Math.round(I);_(X,lt),_(X+1,lt),_(X-1,lt),_(X,lt+1),_(X,lt-1)}}let W=[[0,1],[0,-1],[1,0],[-1,0]];for(let U=0;U<1;U++){let D=[];m.forEach(K=>{let tt=K%i,nt=K/i|0;for(let[B,Q]of W){let ht=tt+B,I=nt+Q;if(ht<0||ht>=i||I<0||I>=t)continue;let X=I*i+ht;m.has(X)||D.push(X)}}),D.forEach(K=>m.add(K))}m.forEach(U=>{let D=U%i,K=U/i|0;a[K][D]===et.BASE_TOP||a[K][D]===et.BASE_BOTTOM||a[K][D]===et.CENTER||(s[K][D]=!0,a[K][D]=et.PATH,r[K][D]=1)});let v=Math.round(b-w*1.6),T=Math.round(b+w*1.6),O=Math.round(b-w),j=Math.round(b+w),J=1;for(let U=c-J;U<=c+J;U++)if(!(U<0||U>=t))for(let D=v;D<=T;D++)D<0||D>=i||(s[U][D]=!0,a[U][D]!==et.CENTER&&a[U][D]!==et.BASE_TOP&&a[U][D]!==et.BASE_BOTTOM&&(a[U][D]=et.PATH),r[U][D]=Math.max(r[U][D],1));function P(U,D,K,tt){let nt=Math.max(1,Math.min(U,D)),B=Math.min(t-2,Math.max(U,D)),Q=Math.max(1,Math.min(K,tt)),ht=Math.min(i-2,Math.max(K,tt));for(let I=nt;I<=B;I++)for(let X=Q;X<=ht;X++)a[I][X]===et.BASE_TOP||a[I][X]===et.BASE_BOTTOM||a[I][X]===et.CENTER||(s[I][X]=!0,a[I][X]=et.PATH,r[I][X]=1)}let F=3,H=3;P(u,u+F-1,O,h-1),P(u,u+F-1,h+1,j),P(p-H+1,p,O,f-1),P(p-H+1,p,f+1,j),d(et.BASE_TOP,u,u+g-1,h),d(et.BASE_BOTTOM,p-g+1,p,f),d(et.CENTER,c-1,c+1,l);for(let U=0;U<t;U++)for(let D=0;D<i;D++){if(s[U][D]||a[U][D]===et.BASE_TOP||a[U][D]===et.BASE_BOTTOM||a[U][D]===et.CENTER)continue;let K=Math.abs(D-h)<=4&&Math.abs(U-u)<=3,tt=Math.abs(D-f)<=4&&Math.abs(U-p)<=3,nt=K||tt,B=o();B<.55&&!nt?(a[U][D]=et.TREE,r[U][D]=1+Math.floor(o()*2)):B<.75||nt&&B<.5?(a[U][D]=et.WATER,r[U][D]=0):(a[U][D]=et.ROCK,r[U][D]=1+Math.floor(o()*2))}let Z=[];for(let U=0;U<t;U++)for(let D=0;D<i;D++)a[U][D]===et.CENTER&&Z.push({gx:D,gy:U});return{w:i,h:t,path:s,height:r,type:a,topBaseX:h,topBaseY:u,botBaseX:f,botBaseY:p,centerTiles:Z}}function Cf(i,t,e){let n=t===1?et.BASE_BOTTOM:et.BASE_TOP,s=[];for(let r=0;r<i.h;r++)for(let a=0;a<i.w;a++)i.type[r][a]===n&&(e&&e.has(r*i.w+a)||s.push({gx:a,gy:r}));return s}function Si(i){if(i.centerTiles&&i.centerTiles.length>0)return i.centerTiles;let t=[];for(let e=0;e<i.h;e++)for(let n=0;n<i.w;n++)i.type[e][n]===et.CENTER&&t.push({gx:n,gy:e});return t}function Ns(i,t){let e=t===1?et.BASE_TOP:et.BASE_BOTTOM,n=[];for(let s=0;s<i.h;s++)for(let r=0;r<i.w;r++)i.type[s][r]===e&&n.push({gx:r,gy:s});return n}function Pf(i,t){let e=Si(i);if(e.length===0)return t;let n=s=>Math.min(...e.map(r=>Math.abs(s.gx-r.gx)+Math.abs(s.gy-r.gy)));return[...t].sort((s,r)=>n(s)-n(r))}var Xn=fe.reduce((i,t)=>(i[t]={battles:0,kills:0,deaths:0,wins:0,losses:0},i),{});function If(){for(let i of fe){let t=Xn[i];t&&(t.battles=0,t.kills=0,t.deaths=0,t.wins=0,t.losses=0)}}function gy(i,t){if(!i||i.summonedBy==null||!Array.isArray(t))return i;let e=t.find(n=>n.id===i.summonedBy);return e??i}function Lf(i,t,e){if(!zr)return;let s=gy(i,e)?.class;if(fe.includes(s)&&Xn[s]&&Xn[s].kills++,t?.summonedBy!=null)return;let r=t?.class;fe.includes(r)&&Xn[r]&&Xn[r].deaths++}function Uf(i,t){if(!zr)return null;for(let n of i)!n||!Xn[n.class]||(Xn[n.class].battles++,t!=null&&(n.player===t?Xn[n.class].wins++:Xn[n.class].losses++));let e=fe.map(n=>{let s=Xn[n],r=s.wins+s.losses||1;return{class:n,battles:s.battles,kills:s.kills,deaths:s.deaths,wins:s.wins,losses:s.losses,winRate:s.wins+s.losses>0?(s.wins/r*100).toFixed(1)+"%":"-",lossRate:s.wins+s.losses>0?(s.losses/r*100).toFixed(1)+"%":"-"}});return console.table(e),e}function qr(i){return i.units.filter(t=>t.hp>0).sort((t,e)=>{let n=Bt(t,"agi"),s=Bt(e,"agi");return s!==n?s-n:Bt(e,"dex")-Bt(t,"dex")}).map(t=>t.id)}function yy(i,t,e){let{world:n}=i,s=new Set(i.units.filter(u=>u.hp>0).map(u=>u.y*n.w+u.x)),r=(u,f)=>u>=0&&u<n.w&&f>=0&&f<n.h,a=(u,f)=>r(u,f)&&Ye(n,u,f)&&!s.has(f*n.w+u),o=e??(t.player===1?Math.PI:0),l=t.x-Math.round(Math.cos(o)),c=t.y+Math.round(Math.sin(o));if(a(l,c))return{gx:l,gy:c};let h=[[0,1],[0,-1],[1,0],[-1,0]];for(let[u,f]of h){let p=t.x+u,y=t.y+f;if(a(p,y))return{gx:p,gy:y}}return null}function _y(i,t,e,n,s={}){let{state:r}=i,a=s.position&&s.position.gx!=null&&s.position.gy!=null?{gx:s.position.gx,gy:s.position.gy}:yy(r,t,s.facingAngle);if(!a)return null;let o=e.class&&fe.includes(e.class)?e.class:"knight",l=e.hairColor!=null?e.hairColor:(bi[o]||bi.knight).hair,c=s.ownerPlayer!=null?s.ownerPlayer:t.player,h={id:r.ids.next(),player:c,x:a.gx,y:a.gy,level:e.level!=null?e.level:1,name:e.name!=null?e.name:"Summoned",class:o,hairColor:l,hp:e.hp!=null?e.hp:10,maxHp:e.maxHp!=null?e.maxHp:10,mp:e.mp!=null?e.mp:5,maxMp:e.maxMp!=null?e.maxMp:5,str:e.str!=null?e.str:5,agi:e.agi!=null?e.agi:5,vit:e.vit!=null?e.vit:5,dex:e.dex!=null?e.dex:5,luk:e.luk!=null?e.luk:5,int:e.int!=null?e.int:5,range:e.range!=null?e.range:1};s.omitSummonedBy||(h.summonedBy=t.id),Array.isArray(n)&&n.length>0&&(h.summonedSkills=n),r.addUnit(h);let u=r.phase==="playing"&&r.initiativeOrder.length>0&&r.currentTurnIndex>=0&&r.currentTurnIndex<r.initiativeOrder.length?r.initiativeOrder[r.currentTurnIndex]:null;if(r.initiativeOrder=qr(r),u!=null){let f=r.initiativeOrder.indexOf(u);f>=0&&(r.currentTurnIndex=f)}return i.emit("unitSummoned",{unit:h,grayscale:!!s.useGrayscaleAppearance}),i.emit("initiativeChanged",{}),h}function Df(i,t,e){let{state:n}=i;if(n.units.indexOf(e)===-1)return null;n.removeUnit(e),n.deadCorpseCount=Math.max(0,n.deadCorpseCount-1),i.emit("unitRemoved",{unit:e});let r=e.class&&fe.includes(e.class)?e.class:"knight",a=e.hairColor!=null?e.hairColor:(bi[r]||bi.knight).hair,o=d=>Math.max(1,Math.floor((d||0)*6/7)),l={name:"Reanimated "+e.name,class:r,hairColor:a,level:e.level,hp:o(e.maxHp),maxHp:o(e.maxHp),mp:o(e.maxMp),maxMp:o(e.maxMp),str:o(e.str),agi:o(e.agi),vit:o(e.vit),dex:o(e.dex),luk:o(e.luk),int:o(e.int),range:e.range},c=e.summonedSkills&&e.summonedSkills.length>0?e.summonedSkills.slice():(Mi[r]||[]).slice(),h=new Set(n.units.filter(d=>d.hp>0).map(d=>d.y*n.world.w+d.x)),u=e.x,f=e.y,p=Ye(n.world,u,f)&&!h.has(f*n.world.w+u),y={useGrayscaleAppearance:!0,ownerPlayer:t.player,omitSummonedBy:!0};p&&(y.position={gx:u,gy:f});let g=_y(i,t,l,c,y);return g&&(g.isReanimated=!0),g}function Yr(i,t,e,n={}){let{state:s}=i;return s.removeUnitFromTileIndex(t),t.isReanimated||s.deadCorpseCount++,t.deathOrder=++s.deathOrderSeq,Lf(e,t,s.units),i.emit("floatingText",{gx:t.x,gy:t.y,text:"DEAD",kind:"damage"}),i.emit("unitDied",{unit:t,killer:e}),s.units.filter(o=>o.summonedBy===t.id&&o.hp>0).map(o=>o.id).forEach(o=>{let l=s.getUnitById(o);l&&(l.hp=0,Yr(i,l,null,{skipSync:!0}))}),s.phase==="playing"&&s.initiativeOrder.length>0&&t.id===s.initiativeOrder[s.currentTurnIndex]}function Of(i,t){return i.units.some(e=>e.player===t&&e.hp>0&&!e.summonedBy)}function Ti(i,t){return t&&i.units.find(e=>e.tag===t)||null}function kf(i,t){return!i||!t?.length?!1:t.some(e=>(e.x|0)===i.x&&(e.y|0)===i.y)}function oh(i,t){return t?.tiles?.length?t.tiles:t?.target==="enemyBase"&&i.world?Ns(i.world,1).map(e=>({x:e.gx,y:e.gy})):[]}function xy(i){return!Of(i,2)}function vy(i,t){let e=Ti(i,t.tag||"boss");return!e||e.hp<=0}function by(i,t){let e=Math.max(0,t.turns|0);return i.turnCount>=e}function My(i,t){let e=oh(i,t);if(e.length===0)return!1;let n=t.by==="all"?"all":"any",s;if(t.unitTag){let r=Ti(i,t.unitTag);s=r&&r.hp>0&&r.player===1?[r]:[]}else s=i.units.filter(r=>r.player===1&&r.hp>0&&!r.summonedBy);return s.length===0?!1:n==="all"?s.every(r=>kf(r,e)):s.some(r=>kf(r,e))}function Nf(i,t){if(!t||!t.type)return!1;switch(t.type){case"eliminate":return xy(i);case"boss":return vy(i,t);case"survive":return by(i,t);case"reach":return My(i,t);default:return!1}}function wy(i,t){let e=Ti(i,t.tag);return!e||e.hp<=0}function lh(i){let t=i.story;if(!t)return{outcome:null,title:null};let e=t.objectives||{win:[{type:"eliminate"}],lose:[]};if(!Of(i,1))return{outcome:"lose",title:"Defeat \u2014 your army has fallen."};for(let s of e.lose||[])if(s.type==="protect"&&wy(i,s))return{outcome:"lose",title:`Defeat \u2014 ${s.tag||"VIP"} was lost.`};return(e.win?.length?e.win:[{type:"eliminate"}]).every(s=>Nf(i,s))?{outcome:"win",title:"Victory!"}:{outcome:null,title:null}}function Ff(i){let t=i.story;if(!t)return[];let e=t.objectives||{},n=[];for(let s of e.win||[])if(s.type==="eliminate"){let r=i.units.filter(a=>a.player===2&&a.hp>0&&!a.summonedBy).length;n.push({text:`Defeat all enemies (${r} remaining)`,done:r===0})}else if(s.type==="boss"){let r=Ti(i,s.tag||"boss"),a=!r||r.hp<=0;n.push({text:a?"Boss defeated":`Defeat boss: ${r?.name||s.tag}`,done:a})}else if(s.type==="survive"){let r=s.turns|0;n.push({text:`Hold out for ${Math.max(0,Math.ceil((r-i.turnCount)/Math.max(1,i.getLivingUnits?.().length??1)))} more rounds`,done:i.turnCount>=r})}else if(s.type==="reach"){let r=s.unitTag?`Escort ${s.unitTag} to the objective`:s.target==="enemyBase"?"Reach the enemy base":"Reach the objective";n.push({text:r,done:Nf(i,s)})}for(let s of e.lose||[])if(s.type==="protect"){let r=Ti(i,s.tag),a=r&&r.hp>0;n.push({text:a?`Protect ${r.name||s.tag}`:`${s.tag||"VIP"} fallen`,done:!a,danger:!0})}return n}function Bf(i,t){if(t.level>=3)return;let e=t.maxHp>0?t.hp/t.maxHp:1;t.level+=1;let n=s=>Math.max(1,Math.ceil(s*1.1));t.maxHp=n(t.maxHp),t.maxMp=n(t.maxMp),t.hp=Math.max(1,Math.min(t.maxHp,Math.ceil(e*t.maxHp))),t.mp=Math.max(1,Math.min(t.maxMp,Math.ceil(e*t.maxMp))),t.str=n(t.str),t.agi=n(t.agi),t.vit=n(t.vit),t.dex=n(t.dex),t.luk=n(t.luk),t.int=n(t.int),t.range>3&&(t.range=n(t.range)),i.emit("levelUp",{unit:t,level:t.level}),i.emit("unitStatsChanged",{unit:t})}function Hf(i){let{state:t}=i,e=t.initiativeOrder.length;if(e===0)return;let n=t.getActiveUnit();if(n&&gf(n),n&&n.hp>0){let h=Math.ceil(Bt(n,"int")*.15);n.mp=Math.min(n.maxMp,n.mp+h),i.emit("unitStatsChanged",{unit:n})}if(n&&n.hp>0){let h=n.x,u=n.y;t.world.type[u][h]===et.CENTER&&n.level===1&&Bf(i,n);let f=n.player===1?et.BASE_TOP:et.BASE_BOTTOM;t.world.type[u][h]===f&&n.level===2&&Bf(i,n)}if(t.turnCount++,t.turnCount>=t.settings.maxTurns){Sy(i);return}let s=t.currentTurnIndex,r=(s+1)%e,a=0;for(;a<e;){let h=t.getUnitById(t.initiativeOrder[r]);if(h&&h.hp>0)break;r=(r+1)%e,a++}let o=e>0&&r<=s;t.currentTurnIndex=r;let l=t.getActiveUnit();for(let h=0;h<e;h++){let u=t.getActiveUnit();if(!u||u.hp<=0)break;let f=Wn(u.tempDebuffs,"poison");if(f<=0)break;if(u.hp=Math.max(0,u.hp-f),i.emit("floatingText",{gx:u.x,gy:u.y,text:String(f),kind:"poison"}),i.emit("unitStatsChanged",{unit:u}),u.hp<=0){Yr(i,u,null);let p=(t.currentTurnIndex+1)%e,y=0;for(;y<e;){let g=t.getUnitById(t.initiativeOrder[p]);if(g&&g.hp>0)break;p=(p+1)%e,y++}t.currentTurnIndex=p;continue}break}let c=t.getActiveUnit();if(c&&c.hp>0){let h=Wn(c.tempBuffs,"heal");if(h>0){let u=c.hp;c.hp=Math.min(c.maxHp,c.hp+h);let f=c.hp-u;f>0&&(i.emit("floatingText",{gx:c.x,gy:c.y,text:`+${f}`,kind:"heal"}),i.emit("unitStatsChanged",{unit:c}))}}return t.currentPlayer=c&&c.hp>0?c.player:1,t.hasMoved=!1,t.hasAttacked=!1,t.lastMove=null,o&&(t.round++,t.initiativeOrder=qr(t),t.currentTurnIndex=0),{unit:t.getActiveUnit(),currentPlayer:t.currentPlayer,turnCount:t.turnCount}}function zf(i){let{state:t}=i;if(t.phase!=="playing")return;if(t.story){let s=lh(t);s.outcome==="win"?ns(i,1,s.title,"win"):s.outcome==="lose"&&ns(i,2,s.title,"lose");return}let e=t.units.some(s=>s.player===1&&s.hp>0&&!s.summonedBy),n=t.units.some(s=>s.player===2&&s.hp>0&&!s.summonedBy);e?n||ns(i,1):ns(i,2)}function Sy(i){let{state:t}=i;if(t.story){let u=lh(t);u.outcome==="win"?ns(i,1,u.title||"Victory \u2014 you held out!","win"):ns(i,2,"Defeat \u2014 time ran out.","lose");return}let e=t.world,n=Si(e),s=new Set(n.map(u=>u.gy*e.w+u.gx)),r=u=>t.units.filter(f=>f.hp>0&&f.player===u&&!f.summonedBy&&s.has(f.y*e.w+f.x)).length,a=u=>t.units.filter(f=>f.hp>0&&f.player===u&&!f.summonedBy).reduce((f,p)=>f+p.hp,0),o=r(1),l=r(2),c=null,h="";if(o>l)c=1,h=`Time's up! ${Kr(t,1)} wins! (${o} vs ${l} units on center base)`;else if(l>o)c=2,h=`Time's up! ${Kr(t,2)} wins! (${l} vs ${o} units on center base)`;else{let u=a(1),f=a(2);u>f?(c=1,h=`Time's up! Draw on center \u2014 ${Kr(t,1)} wins on total HP (${u} vs ${f})`):f>u?(c=2,h=`Time's up! Draw on center \u2014 ${Kr(t,2)} wins on total HP (${f} vs ${u})`):h=`Draw! (equal units on center: ${o}, equal HP)`}ns(i,c,h)}function Kr(i,t){return i.playerNames[t]||`Player ${t}`}function ns(i,t,e,n){let{state:s}=i;if(s.phase==="gameover")return;s.phase="gameover";let r=Uf(s.units,t),a=n||null;a==null&&s.story&&(a=t===1?"win":"lose"),i.emit("gameOver",{winner:t,title:e??`${Kr(s,t)} wins!`,classRecord:r,outcome:a,stageId:s.story?.stageId||null})}var Vf=["red","yellow","purple","blue","green"],Gf={red:15022389,yellow:16635957,purple:9315498,blue:2001125,green:4431943},Ty={red:{str:4},yellow:{agi:4},purple:{int:4},blue:{dex:4}};function Ey(i){let{world:t}=i,e=Math.floor(t.h/2),n=[];for(let s=0;s<t.w;s++){let r=e;if(t.type[r][s]!==et.PATH||i.getUnitAtTile(s,r)!=null)continue;let a=i.tileKey(s,r);i.powerups.has(a)||n.push({gx:s,gy:r})}return n}function $f(i,t){let{state:e,rng:n}=i,s=Ey(e);if(s.length===0)return;let r=s[Math.floor(n.next()*s.length)],a=Vf[Math.floor(n.next()*Vf.length)],o=e.tileKey(r.gx,r.gy);e.powerups.set(o,{type:a}),i.emit("powerupSpawned",{key:o,type:a,gx:r.gx,gy:r.gy,turnsLeft:t})}function ch(i,t){let{state:e}=i,n=e.tileKey(t.x,t.y),s=e.powerups.get(n);if(s){if(e.powerups.delete(n),i.emit("powerupCollected",{key:n,type:s.type,unit:t,gx:t.x,gy:t.y}),s.type==="green")t.hp=Math.min(t.maxHp,t.hp+6),i.emit("floatingText",{gx:t.x,gy:t.y,text:"+6 HP",kind:"buff"});else{let r=Ty[s.type];Os(t,{...r,effectKey:`${s.type}Gem`,duration:3});let[[a,o]]=Object.entries(r);i.emit("floatingText",{gx:t.x,gy:t.y,text:`+${o} ${a.toUpperCase()}`,kind:"buff"})}i.emit("unitStatsChanged",{unit:t}),i.emit("buffAnimation",{unit:t})}}function Ay(i,t=[1,2]){let e=i;if(t.length===1)return Array(e).fill(t[0]);let n=[1];for(let s=0;s<Math.floor((e-1)/2);s++)n.push(2,2,1,1);return e%2===1?n.push(2):(n.push(2,2),n.push(1)),n}function En(i){return i.draft.order[i.draft.pickIndex]}function ao(i){let t=En(i);return i.draft.pickCountByPlayer[t]+1}function hh(i,t={}){let{state:e,rng:n}=i,s=t.picksPerPlayer!=null?t.picksPerPlayer:e.settings.draftPicksPerPlayer,r=t.players?.length?t.players:[1,2],a;t.classPool instanceof Set?a=[...t.classPool]:Array.isArray(t.classPool)?a=[...t.classPool]:a=[...fe],e.phase="draft",e.deathOrderSeq=0,e.deadCorpseCount=0,e.powerups.clear(),e.powerupSpawnedTurnsLeft={30:!1,20:!1,10:!1};let o=e.draft;o.order=Ay(s,r),o.totalPicks=o.order.length,o.pickIndex=0,o.pickCountByPlayer={1:0,2:0},o.availableClasses=new Set(a),o.classOrder=n.shuffle([...a]),o.pendingClassKey=null,o.selectedClassKey=null,o.placementTiles=[],i.emit("draftStarted",{player:En(e),pickCount:ao(e),picksPerPlayer:s})}function Wf(i,t){let{state:e}=i,n=e.draft;if(!n.availableClasses.has(t)||n.pendingClassKey)return!1;n.pendingClassKey=t;let s=En(e),r=new Set(e.units.map(o=>e.tileKey(o.x,o.y))),a=Cf(e.world,s,r);return n.placementTiles=Pf(e.world,a),i.emit("draftPickChosen",{player:s,classKey:t,placementTiles:n.placementTiles}),!0}function Xf(i,t,e){let{state:n}=i,s=n.draft;if(!s.pendingClassKey)return!1;let r=En(n),a=n.tileKey(t,e);if(!s.placementTiles.some(h=>n.tileKey(h.gx,h.gy)===a))return!1;let o=s.pendingClassKey,l=es({id:n.ids.next(),player:r,classKey:o,x:t,y:e});n.addUnit(l),i.emit("unitPlaced",{unit:l}),s.availableClasses.delete(o),s.pendingClassKey=null,s.placementTiles=[],s.pickCountByPlayer[r]++,s.pickIndex++;let c=s.totalPicks!=null?s.totalPicks:2*n.settings.draftPicksPerPlayer;return s.pickIndex>=c?(i.emit("draftComplete",{}),!0):(i.emit("draftTurnChanged",{player:En(n),pickCount:ao(n),picksPerPlayer:n.settings.draftPicksPerPlayer}),!0)}var oo=class{constructor(t,e){this.state=t,this.events=e,this.animator=null,this._chain=Promise.resolve(),this._deathAnims=[],this.ctx={state:t,rng:t.rng,emit:(n,s)=>e.emit(n,s),onDeath:(n,s)=>this._onDeath(n,s)},e.on("unitDied",({unit:n})=>{this._deathAnims.push(this._anim("animateDeath",n))}),e.on("powerupCheck",({unit:n})=>{n&&n.hp>0&&ch(this.ctx,n)})}setAnimator(t){this.animator=t}_onDeath(t,e){Yr(this.ctx,t,e)}async _anim(t,...e){if(this.animator&&typeof this.animator[t]=="function")try{await this.animator[t](...e)}catch(n){console.error(`[animator] ${t}`,n)}}async _awaitDeathAnims(){if(this._deathAnims.length===0)return;let t=this._deathAnims;this._deathAnims=[],await Promise.all(t)}async _resolveDeathsAndCheckGameOver(){await this._awaitDeathAnims(),zf(this.ctx)}dispatch(t){let e=()=>this._apply(t);return this._chain=this._chain.then(e,e),this._chain}async _apply(t){switch(t.type){case"move":return this._move(t);case"undoMove":return this._undoMove(t);case"attack":return this._attack(t);case"skill":return this._skill(t);case"endTurn":return this._endTurn(t);case"draftPick":return this._draftPick(t);case"draftPlace":return this._draftPlace(t);default:console.warn("[dispatch] unknown intent",t)}}async _move(t){let{state:e}=this,n=e.getUnitById(t.unitId);if(!n||n.hp<=0||e.hasMoved||n.id!==e.initiativeOrder[e.currentTurnIndex])return;let s=ts(e.world,n.x,n.y,t.toGx,t.toGy,e.units,n);if(!s||s.length<=1)return;let r=n.x,a=n.y,o=n.facing;await this._anim("animateMove",n,s);let l=s[s.length-1],c=s[s.length-2];n.x=l.x,n.y=l.y,n.facing=Dn(c.x,c.y,l.x,l.y)||n.facing,e.updateUnitTileIndex(n,r,a),e.hasMoved=!0;let h=e.powerups.size;ch(this.ctx,n);let u=!e.hasAttacked&&e.powerups.size===h;e.lastMove=u?{unitId:n.id,gx:r,gy:a,facing:o}:null,this.events.emit("unitMoved",{unit:n,from:{gx:r,gy:a},to:{gx:n.x,gy:n.y},path:s}),e.story&&await this._resolveDeathsAndCheckGameOver(),e.phase==="playing"&&this._finishAction(n)}async _undoMove(t){let{state:e}=this,n=e.lastMove,s=e.getUnitById(t.unitId);if(!s||!n||n.unitId!==s.id||e.hasAttacked||s.id!==e.initiativeOrder[e.currentTurnIndex])return;let r={gx:s.x,gy:s.y};s.x=n.gx,s.y=n.gy,s.facing=n.facing,e.updateUnitTileIndex(s,r.gx,r.gy),e.hasMoved=!1,e.lastMove=null,this.events.emit("moveUndone",{unit:s,from:r}),this.events.emit("actionResolved",{unit:s})}async _attack(t){let{state:e}=this,n=e.getUnitById(t.unitId),s=e.getUnitById(t.targetId);if(!n||n.hp<=0||!s||s.hp<=0||e.hasAttacked||n.id!==e.initiativeOrder[e.currentTurnIndex])return;n.facing=Dn(n.x,n.y,s.x,s.y)||n.facing;let r=t.strikes||bf(n,s,e.rng);e.hasAttacked=!0,e.lastMove=null,this.events.emit("unitAttack",{attacker:n,target:s,strikes:r}),await this._anim("animateAttack",n,s,r,a=>{if(s.hp<=0)return;let o=r[a];o&&Wr(this.ctx,{attacker:n,victim:s,amount:o.damage,preHit:o.isHit})}),await this._resolveDeathsAndCheckGameOver(),await this._finishAction(n)}async _skill(t){let{state:e}=this,n=e.getUnitById(t.unitId);if(!n||n.hp<=0||e.hasAttacked||n.id!==e.initiativeOrder[e.currentTurnIndex])return;let r=sn(e,n)[t.skillIndex];if(!r||r.disabled)return;let a=t.targetId!=null?e.getUnitById(t.targetId):null;if(r.target==="enemy"&&(!a||a.hp<=0))return;a&&(a.x!==n.x||a.y!==n.y)&&(n.facing=Dn(n.x,n.y,a.x,a.y)||n.facing),n.mp=Math.max(0,n.mp-(r.cost||0)),e.hasAttacked=!0,e.lastMove=null,this.events.emit("unitSkill",{unit:n,target:a,skill:r});let o=!1,l=()=>{o||(o=!0,Rf(this.ctx,n,a,r,{reanimate:(c,h)=>Df(this.ctx,c,h)}))};await this._anim("animateSkill",n,a,r,l),l(),await this._resolveDeathsAndCheckGameOver(),await this._finishAction(n)}async _endTurn(t){let{state:e}=this;if(e.phase!=="playing"||t&&t.unitId!=null&&t.unitId!==e.initiativeOrder[e.currentTurnIndex])return;let n=e.getActiveUnit();n&&t?.facing&&(n.facing=t.facing,this.events.emit("unitFacingChanged",{unit:n})),await this._doEndTurn()}async _doEndTurn(){let{state:t}=this,e=Hf(this.ctx);await this._resolveDeathsAndCheckGameOver(),t.phase==="playing"&&(this._maybeSpawnPowerups(),e&&this.events.emit("turnChanged",e),this.events.emit("afterEndTurn",{unit:t.getActiveUnit()}))}async _finishAction(t){let{state:e}=this;e.phase==="playing"&&(t.hp<=0?await this._doEndTurn():e.hasMoved&&e.hasAttacked?this.events.emit("turnEndRequested",{unit:t}):this.events.emit("actionResolved",{unit:t}))}_maybeSpawnPowerups(){let{state:t}=this,e=t.settings.maxTurns-t.turnCount;for(let n of[30,20,10])e<=n&&!t.powerupSpawnedTurnsLeft[n]&&($f(this.ctx,e),t.powerupSpawnedTurnsLeft[n]=!0)}_draftPick(t){Wf(this.ctx,t.classKey)}_draftPlace(t){Xf(this.ctx,t.gx,t.gy)}startPlaying(){let{state:t}=this;t.phase="playing",t.turnCount=0,t.round=1,t.lastMove=null,t.initiativeOrder=qr(t),t.currentTurnIndex=0,t.hasMoved=!1,t.hasAttacked=!1;let e=t.getActiveUnit();t.currentPlayer=e?e.player:1,this.events.emit("playingStarted",{unit:e,currentPlayer:t.currentPlayer}),this.events.emit("turnChanged",{unit:e,currentPlayer:t.currentPlayer,turnCount:0})}get currentDraftPlayer(){return En(this.state)}};var Ry=new Set(Object.values(et)),Cy=new Set(fe),Py=new Set([et.TREE,et.WATER,et.ROCK]),uh=5,dh=50;function lo(i){if(!i||typeof i!="object")return{ok:!1,error:"Map is not an object."};if(i.version!==1)return{ok:!1,error:`Unsupported map version: ${i.version}`};let t=i.w|0,e=i.h|0;if(t<uh||t>dh||e<uh||e>dh)return{ok:!1,error:`Map size must be ${uh}\u2013${dh} (got ${t}\xD7${e}).`};if(!Array.isArray(i.type)||i.type.length!==e)return{ok:!1,error:"type must be an array of h rows."};if(!Array.isArray(i.height)||i.height.length!==e)return{ok:!1,error:"height must be an array of h rows."};for(let n=0;n<e;n++){let s=i.type[n],r=i.height[n];if(!Array.isArray(s)||s.length!==t)return{ok:!1,error:`type row ${n} must have length ${t}.`};if(!Array.isArray(r)||r.length!==t)return{ok:!1,error:`height row ${n} must have length ${t}.`};for(let a=0;a<t;a++){let o=s[a],l=r[a];if(!Ry.has(o))return{ok:!1,error:`Invalid tile type at (${a},${n}): ${o}`};if(l!==0&&l!==1&&l!==2)return{ok:!1,error:`Invalid height at (${a},${n}): ${l}`}}}if(i.units!=null){if(!Array.isArray(i.units))return{ok:!1,error:"units must be an array."};for(let n=0;n<i.units.length;n++){let s=i.units[n];if(!s||typeof s!="object")return{ok:!1,error:`units[${n}] is invalid.`};if(s.player!==1&&s.player!==2)return{ok:!1,error:`units[${n}].player must be 1 or 2.`};if(!Cy.has(s.class))return{ok:!1,error:`units[${n}].class is unknown: ${s.class}`};let r=s.level!=null?s.level|0:1;if(r<1||r>3)return{ok:!1,error:`units[${n}].level must be 1\u20133.`};let a=s.x|0,o=s.y|0;if(a<0||a>=t||o<0||o>=e)return{ok:!1,error:`units[${n}] position (${a},${o}) out of bounds.`};if(s.tag!=null&&typeof s.tag!="string")return{ok:!1,error:`units[${n}].tag must be a string.`}}}return{ok:!0}}function fh(i,t,e="Untitled"){let n=Array.from({length:t},()=>Array(i).fill(et.GRASS)),s=Array.from({length:t},()=>Array(i).fill(0));return{version:1,name:e,w:i,h:t,type:n,height:s,units:[]}}function ph(i,t=[],e="Untitled"){let n=i.type.map(a=>a.slice()),s=i.height.map(a=>a.slice()),r=t.map(a=>{let o={player:a.player,class:a.class,level:a.level!=null?a.level:1,x:a.x,y:a.y,facing:a.facing?{dx:a.facing.dx,dy:a.facing.dy}:wi(a.player)};return a.tag&&(o.tag=a.tag),o});return{version:1,name:e||"Untitled",w:i.w,h:i.h,type:n,height:s,units:r}}function is(i){let t=lo(i);if(!t.ok)throw new Error(t.error);let{w:e,h:n}=i,s=i.type.map(x=>x.slice()),r=i.height.map(x=>x.slice()),a=Array.from({length:n},()=>Array(e).fill(!1)),o=[],l=0,c=0,h=0,u=0,f=0,p=0;for(let x=0;x<n;x++)for(let _=0;_<e;_++){let b=s[x][_];a[x][_]=!Py.has(b),b===et.CENTER&&o.push({gx:_,gy:x}),b===et.BASE_TOP&&(l+=_,c+=x,h++),b===et.BASE_BOTTOM&&(u+=_,f+=x,p++)}let y=h>0?Math.round(l/h):Math.floor(e/2),g=h>0?Math.round(c/h):0,d=p>0?Math.round(u/p):Math.floor(e/2),m=p>0?Math.round(f/p):n-1;return{w:e,h:n,path:a,height:r,type:s,topBaseX:y,topBaseY:g,botBaseX:d,botBaseY:m,centerTiles:o}}function co(i){let t=lo(i);if(!t.ok)throw new Error(t.error);return(i.units||[]).map(e=>{let n={player:e.player,class:e.class,level:e.level!=null?e.level|0:1,x:e.x|0,y:e.y|0,facing:e.facing&&(e.facing.dx!=null||e.facing.dy!=null)?{dx:e.facing.dx|0,dy:e.facing.dy|0}:wi(e.player)};return e.tag&&(n.tag=e.tag),n})}var Iy=i=>i<.5?2*i*i:1-(-2*i+2)**2/2,uo=i=>1-(1-i)*(1-i),Ei=i=>i,ho=class{constructor(){this._tweens=new Set,this._running=!1,this._raf=null,this._lastTime=0,this.timeScale=1,this.onFrame=null}get active(){return this._tweens.size>0}add({duration:t,onUpdate:e,onComplete:n,ease:s=Iy}){let r={elapsed:0,duration:Math.max(0,t),onUpdate:e,onComplete:n,ease:s,done:!1,cancel:()=>{this._tweens.delete(r)}};return this._tweens.add(r),this._ensureRunning(),r}during(t,e,n){return this.add({duration:t,onUpdate:e,onComplete:n,ease:Ei})}_ensureRunning(){this._running||(this._running=!0,this._lastTime=performance.now(),this._raf=requestAnimationFrame(this._tick))}_tick=t=>{let e=Math.max(0,t-this._lastTime)*this.timeScale;this._lastTime=t;for(let n of[...this._tweens]){n.elapsed+=e;let s=n.duration===0?1:Math.min(1,n.elapsed/n.duration),r=n.ease(s);try{n.onUpdate(r,s)}catch(a){console.error("[tween] onUpdate error",a)}if(s>=1&&(this._tweens.delete(n),n.onComplete))try{n.onComplete()}catch(a){console.error("[tween] onComplete error",a)}}this.onFrame&&this.onFrame(),this._tweens.size>0?this._raf=requestAnimationFrame(this._tick):(this._running=!1,this._raf=null)};clear(){this._tweens.clear(),this._raf&&cancelAnimationFrame(this._raf),this._running=!1,this._raf=null}};var Vu="160";var Ly=0,qf=1,Uy=2;var S0=1,Dy=2,ri=3,Ni=0,pn=1,De=2;var Di=0,lr=1,Yf=2,Kf=3,Zf=4,ky=5,cs=100,Oy=101,Ny=102,Jf=103,jf=104,Fy=200,By=201,Hy=202,zy=203,Zh=204,Jh=205,Vy=206,Gy=207,$y=208,Wy=209,Xy=210,qy=211,Yy=212,Ky=213,Zy=214,Jy=0,jy=1,Qy=2,Go=3,t_=4,e_=5,n_=6,i_=7,T0=0,s_=1,r_=2,ki=0,a_=1,o_=2,l_=3,c_=4,h_=5,u_=6;var E0=300,ur=301,dr=302,jh=303,Qh=304,gl=306,tu=1e3,Fn=1001,eu=1002,We=1003,Qf=1004;var mh=1005;var un=1006,d_=1007;var ms=1008;var Oi=1009,f_=1010,p_=1011,Gu=1012,A0=1013,Li=1014,Ui=1015,ha=1016,R0=1017,C0=1018,ds=1020,m_=1021,Bn=1023,g_=1024,y_=1025,fs=1026,fr=1027,__=1028,P0=1029,x_=1030,I0=1031,L0=1033,gh=33776,yh=33777,_h=33778,xh=33779,tp=35840,ep=35841,np=35842,ip=35843,U0=36196,sp=37492,rp=37496,ap=37808,op=37809,lp=37810,cp=37811,hp=37812,up=37813,dp=37814,fp=37815,pp=37816,mp=37817,gp=37818,yp=37819,_p=37820,xp=37821,vh=36492,vp=36494,bp=36495,v_=36283,Mp=36284,wp=36285,Sp=36286;var $o=2300,Wo=2301,bh=2302,Tp=2400,Ep=2401,Ap=2402;var D0=3e3,ps=3001,b_=3200,M_=3201,w_=0,S_=1,dn="",Ae="srgb",Ve="srgb-linear",$u="display-p3",yl="display-p3-linear",Xo="linear",pe="srgb",qo="rec709",Yo="p3";var Fs=7680,k0=7681;var O0=517;var Rp=519,T_=512,E_=513,A_=514,N0=515,R_=516,C_=517,P_=518,I_=519,nu=35044,_l=35048;var Cp="300 es",iu=1035,oi=2e3,Ko=2001,Fi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},Ke=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Mh=Math.PI/180,su=180/Math.PI;function li(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ke[i&255]+Ke[i>>8&255]+Ke[i>>16&255]+Ke[i>>24&255]+"-"+Ke[t&255]+Ke[t>>8&255]+"-"+Ke[t>>16&15|64]+Ke[t>>24&255]+"-"+Ke[e&63|128]+Ke[e>>8&255]+"-"+Ke[e>>16&255]+Ke[e>>24&255]+Ke[n&255]+Ke[n>>8&255]+Ke[n>>16&255]+Ke[n>>24&255]).toLowerCase()}function Je(i,t,e){return Math.max(t,Math.min(e,i))}function L_(i,t){return(i%t+t)%t}function wh(i,t,e){return(1-e)*i+e*t}function Pp(i){return(i&i-1)===0&&i!==0}function ru(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function ai(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function oe(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var ct=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Je(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},qt=class i{constructor(t,e,n,s,r,a,o,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],p=n[5],y=n[8],g=s[0],d=s[3],m=s[6],x=s[1],_=s[4],b=s[7],R=s[2],w=s[5],A=s[8];return r[0]=a*g+o*x+l*R,r[3]=a*d+o*_+l*w,r[6]=a*m+o*b+l*A,r[1]=c*g+h*x+u*R,r[4]=c*d+h*_+u*w,r[7]=c*m+h*b+u*A,r[2]=f*g+p*x+y*R,r[5]=f*d+p*_+y*w,r[8]=f*m+p*b+y*A,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,f=o*l-h*r,p=c*r-a*l,y=e*u+n*f+s*p;if(y===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/y;return t[0]=u*g,t[1]=(s*c-h*n)*g,t[2]=(o*n-s*a)*g,t[3]=f*g,t[4]=(h*e-s*l)*g,t[5]=(s*r-o*e)*g,t[6]=p*g,t[7]=(n*l-c*e)*g,t[8]=(a*e-n*r)*g,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Sh.makeScale(t,e)),this}rotate(t){return this.premultiply(Sh.makeRotation(-t)),this}translate(t,e){return this.premultiply(Sh.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Sh=new qt;function F0(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Zo(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function U_(){let i=Zo("canvas");return i.style.display="block",i}var Ip={};function ra(i){i in Ip||(Ip[i]=!0,console.warn(i))}var Lp=new qt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),Up=new qt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),fo={[Ve]:{transfer:Xo,primaries:qo,toReference:i=>i,fromReference:i=>i},[Ae]:{transfer:pe,primaries:qo,toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[yl]:{transfer:Xo,primaries:Yo,toReference:i=>i.applyMatrix3(Up),fromReference:i=>i.applyMatrix3(Lp)},[$u]:{transfer:pe,primaries:Yo,toReference:i=>i.convertSRGBToLinear().applyMatrix3(Up),fromReference:i=>i.applyMatrix3(Lp).convertLinearToSRGB()}},D_=new Set([Ve,yl]),se={enabled:!0,_workingColorSpace:Ve,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!D_.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,t,e){if(this.enabled===!1||t===e||!t||!e)return i;let n=fo[t].toReference,s=fo[e].fromReference;return s(n(i))},fromWorkingColorSpace:function(i,t){return this.convert(i,this._workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this._workingColorSpace)},getPrimaries:function(i){return fo[i].primaries},getTransfer:function(i){return i===dn?Xo:fo[i].transfer}};function cr(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Th(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Bs,Jo=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Bs===void 0&&(Bs=Zo("canvas")),Bs.width=t.width,Bs.height=t.height;let n=Bs.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Bs}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Zo("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=cr(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(cr(e[n]/255)*255):e[n]=cr(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},k_=0,jo=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:k_++}),this.uuid=li(),this.data=t,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Eh(s[a].image)):r.push(Eh(s[a]))}else r=Eh(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Eh(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Jo.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var O_=0,gn=class i extends Fi{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Fn,s=Fn,r=un,a=ms,o=Bn,l=Oi,c=i.DEFAULT_ANISOTROPY,h=dn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:O_++}),this.uuid=li(),this.name="",this.source=new jo(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ct(0,0),this.repeat=new ct(1,1),this.center=new ct(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new qt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof h=="string"?this.colorSpace=h:(ra("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=h===ps?Ae:dn),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==E0)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case tu:t.x=t.x-Math.floor(t.x);break;case Fn:t.x=t.x<0?0:1;break;case eu:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case tu:t.y=t.y-Math.floor(t.y);break;case Fn:t.y=t.y<0?0:1;break;case eu:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return ra("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===Ae?ps:D0}set encoding(t){ra("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=t===ps?Ae:dn}};gn.DEFAULT_IMAGE=null;gn.DEFAULT_MAPPING=E0;gn.DEFAULT_ANISOTROPY=1;var te=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],p=l[5],y=l[9],g=l[2],d=l[6],m=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-g)<.01&&Math.abs(y-d)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+g)<.1&&Math.abs(y+d)<.1&&Math.abs(c+p+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let _=(c+1)/2,b=(p+1)/2,R=(m+1)/2,w=(h+f)/4,A=(u+g)/4,W=(y+d)/4;return _>b&&_>R?_<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(_),s=w/n,r=A/n):b>R?b<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),n=w/s,r=W/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=A/r,s=W/r),this.set(n,s,r,e),this}let x=Math.sqrt((d-y)*(d-y)+(u-g)*(u-g)+(f-h)*(f-h));return Math.abs(x)<.001&&(x=1),this.x=(d-y)/x,this.y=(u-g)/x,this.z=(f-h)/x,this.w=Math.acos((c+p+m-1)/2),this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},au=class extends Fi{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new te(0,0,t,e),this.scissorTest=!1,this.viewport=new te(0,0,t,e);let s={width:t,height:e,depth:1};n.encoding!==void 0&&(ra("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===ps?Ae:dn),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:un,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new gn(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(t,e,n=1){(this.width!==t||this.height!==e||this.depth!==n)&&(this.width=t,this.height=e,this.depth=n,this.texture.image.width=t,this.texture.image.height=e,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.texture=t.texture.clone(),this.texture.isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new jo(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},ci=class extends au{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Qo=class extends gn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=We,this.minFilter=We,this.wrapR=Fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ou=class extends gn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=We,this.minFilter=We,this.wrapR=Fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Bi=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],f=r[a+0],p=r[a+1],y=r[a+2],g=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=f,t[e+1]=p,t[e+2]=y,t[e+3]=g;return}if(u!==g||l!==f||c!==p||h!==y){let d=1-o,m=l*f+c*p+h*y+u*g,x=m>=0?1:-1,_=1-m*m;if(_>Number.EPSILON){let R=Math.sqrt(_),w=Math.atan2(R,m*x);d=Math.sin(d*w)/R,o=Math.sin(o*w)/R}let b=o*x;if(l=l*d+f*b,c=c*d+p*b,h=h*d+y*b,u=u*d+g*b,d===1-o){let R=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=R,c*=R,h*=R,u*=R}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],f=r[a+1],p=r[a+2],y=r[a+3];return t[e]=o*y+h*u+l*p-c*f,t[e+1]=l*y+h*f+c*u-o*p,t[e+2]=c*y+h*p+o*f-l*u,t[e+3]=h*y-o*u-l*f-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),f=l(n/2),p=l(s/2),y=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*p*y,this._y=c*p*u-f*h*y,this._z=c*h*y+f*p*u,this._w=c*h*u-f*p*y;break;case"YXZ":this._x=f*h*u+c*p*y,this._y=c*p*u-f*h*y,this._z=c*h*y-f*p*u,this._w=c*h*u+f*p*y;break;case"ZXY":this._x=f*h*u-c*p*y,this._y=c*p*u+f*h*y,this._z=c*h*y+f*p*u,this._w=c*h*u-f*p*y;break;case"ZYX":this._x=f*h*u-c*p*y,this._y=c*p*u+f*h*y,this._z=c*h*y-f*p*u,this._w=c*h*u+f*p*y;break;case"YZX":this._x=f*h*u+c*p*y,this._y=c*p*u+f*h*y,this._z=c*h*y-f*p*u,this._w=c*h*u-f*p*y;break;case"XZY":this._x=f*h*u-c*p*y,this._y=c*p*u-f*h*y,this._z=c*h*y+f*p*u,this._w=c*h*u+f*p*y;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=n+o+u;if(f>0){let p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(n>o&&n>u){let p=2*Math.sqrt(1+n-o-u);this._w=(h-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>u){let p=2*Math.sqrt(1+o-n-u);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+u-n-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Je(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*t._w+n*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let p=1-e;return this._w=p*a+e*this._w,this._x=p*n+e*this._x,this._y=p*s+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=a*u+this._w*f,this._x=n*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=Math.random(),e=Math.sqrt(1-t),n=Math.sqrt(t),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(e*Math.cos(s),n*Math.sin(r),n*Math.cos(r),e*Math.sin(s))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},C=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Dp.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Dp.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Ah.copy(this).projectOnVector(t),this.sub(Ah)}reflect(t){return this.sub(Ah.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Je(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=(Math.random()-.5)*2,e=Math.random()*Math.PI*2,n=Math.sqrt(1-t**2);return this.x=n*Math.cos(e),this.y=n*Math.sin(e),this.z=t,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ah=new C,Dp=new Bi,hi=class{constructor(t=new C(1/0,1/0,1/0),e=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(kn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(kn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=kn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,kn):kn.fromBufferAttribute(r,a),kn.applyMatrix4(t.matrixWorld),this.expandByPoint(kn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),po.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),po.copy(n.boundingBox)),po.applyMatrix4(t.matrixWorld),this.union(po)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return!(t.x<this.min.x||t.x>this.max.x||t.y<this.min.y||t.y>this.max.y||t.z<this.min.z||t.z>this.max.z)}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return!(t.max.x<this.min.x||t.min.x>this.max.x||t.max.y<this.min.y||t.min.y>this.max.y||t.max.z<this.min.z||t.min.z>this.max.z)}intersectsSphere(t){return this.clampPoint(t.center,kn),kn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Zr),mo.subVectors(this.max,Zr),Hs.subVectors(t.a,Zr),zs.subVectors(t.b,Zr),Vs.subVectors(t.c,Zr),Ai.subVectors(zs,Hs),Ri.subVectors(Vs,zs),ss.subVectors(Hs,Vs);let e=[0,-Ai.z,Ai.y,0,-Ri.z,Ri.y,0,-ss.z,ss.y,Ai.z,0,-Ai.x,Ri.z,0,-Ri.x,ss.z,0,-ss.x,-Ai.y,Ai.x,0,-Ri.y,Ri.x,0,-ss.y,ss.x,0];return!Rh(e,Hs,zs,Vs,mo)||(e=[1,0,0,0,1,0,0,0,1],!Rh(e,Hs,zs,Vs,mo))?!1:(go.crossVectors(Ai,Ri),e=[go.x,go.y,go.z],Rh(e,Hs,zs,Vs,mo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,kn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(kn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ti[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ti[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ti[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ti[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ti[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ti[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ti[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ti[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ti),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},ti=[new C,new C,new C,new C,new C,new C,new C,new C],kn=new C,po=new hi,Hs=new C,zs=new C,Vs=new C,Ai=new C,Ri=new C,ss=new C,Zr=new C,mo=new C,go=new C,rs=new C;function Rh(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){rs.fromArray(i,r);let o=s.x*Math.abs(rs.x)+s.y*Math.abs(rs.y)+s.z*Math.abs(rs.z),l=t.dot(rs),c=e.dot(rs),h=n.dot(rs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var N_=new hi,Jr=new C,Ch=new C,ui=class{constructor(t=new C,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):N_.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Jr.subVectors(t,this.center);let e=Jr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Jr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ch.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Jr.copy(t.center).add(Ch)),this.expandByPoint(Jr.copy(t.center).sub(Ch))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},ei=new C,Ph=new C,yo=new C,Ci=new C,Ih=new C,_o=new C,Lh=new C,tl=class{constructor(t=new C,e=new C(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ei)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=ei.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ei.copy(this.origin).addScaledVector(this.direction,e),ei.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Ph.copy(t).add(e).multiplyScalar(.5),yo.copy(e).sub(t).normalize(),Ci.copy(this.origin).sub(Ph);let r=t.distanceTo(e)*.5,a=-this.direction.dot(yo),o=Ci.dot(this.direction),l=-Ci.dot(yo),c=Ci.lengthSq(),h=Math.abs(1-a*a),u,f,p,y;if(h>0)if(u=a*l-o,f=a*o-l,y=r*h,u>=0)if(f>=-y)if(f<=y){let g=1/h;u*=g,f*=g,p=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),p=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),p=-u*u+f*(f+2*l)+c;else f<=-y?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),p=-u*u+f*(f+2*l)+c):f<=y?(u=0,f=Math.min(Math.max(-r,-l),r),p=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),p=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),p=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Ph).addScaledVector(yo,f),p}intersectSphere(t,e){ei.subVectors(t.center,this.origin);let n=ei.dot(this.direction),s=ei.dot(ei)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,a=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,a=(t.min.y-f.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(o=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,ei)!==null}intersectTriangle(t,e,n,s,r){Ih.subVectors(e,t),_o.subVectors(n,t),Lh.crossVectors(Ih,_o);let a=this.direction.dot(Lh),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Ci.subVectors(this.origin,t);let l=o*this.direction.dot(_o.crossVectors(Ci,_o));if(l<0)return null;let c=o*this.direction.dot(Ih.cross(Ci));if(c<0||l+c>a)return null;let h=-o*Ci.dot(Lh);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},me=class i{constructor(t,e,n,s,r,a,o,l,c,h,u,f,p,y,g,d){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,u,f,p,y,g,d)}set(t,e,n,s,r,a,o,l,c,h,u,f,p,y,g,d){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=f,m[3]=p,m[7]=y,m[11]=g,m[15]=d,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/Gs.setFromMatrixColumn(t,0).length(),r=1/Gs.setFromMatrixColumn(t,1).length(),a=1/Gs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let f=a*h,p=a*u,y=o*h,g=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=p+y*c,e[5]=f-g*c,e[9]=-o*l,e[2]=g-f*c,e[6]=y+p*c,e[10]=a*l}else if(t.order==="YXZ"){let f=l*h,p=l*u,y=c*h,g=c*u;e[0]=f+g*o,e[4]=y*o-p,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=p*o-y,e[6]=g+f*o,e[10]=a*l}else if(t.order==="ZXY"){let f=l*h,p=l*u,y=c*h,g=c*u;e[0]=f-g*o,e[4]=-a*u,e[8]=y+p*o,e[1]=p+y*o,e[5]=a*h,e[9]=g-f*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let f=a*h,p=a*u,y=o*h,g=o*u;e[0]=l*h,e[4]=y*c-p,e[8]=f*c+g,e[1]=l*u,e[5]=g*c+f,e[9]=p*c-y,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let f=a*l,p=a*c,y=o*l,g=o*c;e[0]=l*h,e[4]=g-f*u,e[8]=y*u+p,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=p*u+y,e[10]=f-g*u}else if(t.order==="XZY"){let f=a*l,p=a*c,y=o*l,g=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+g,e[5]=a*h,e[9]=p*u-y,e[2]=y*u-p,e[6]=o*h,e[10]=g*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(F_,t,B_)}lookAt(t,e,n){let s=this.elements;return Mn.subVectors(t,e),Mn.lengthSq()===0&&(Mn.z=1),Mn.normalize(),Pi.crossVectors(n,Mn),Pi.lengthSq()===0&&(Math.abs(n.z)===1?Mn.x+=1e-4:Mn.z+=1e-4,Mn.normalize(),Pi.crossVectors(n,Mn)),Pi.normalize(),xo.crossVectors(Mn,Pi),s[0]=Pi.x,s[4]=xo.x,s[8]=Mn.x,s[1]=Pi.y,s[5]=xo.y,s[9]=Mn.y,s[2]=Pi.z,s[6]=xo.z,s[10]=Mn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],p=n[13],y=n[2],g=n[6],d=n[10],m=n[14],x=n[3],_=n[7],b=n[11],R=n[15],w=s[0],A=s[4],W=s[8],v=s[12],T=s[1],O=s[5],j=s[9],J=s[13],P=s[2],F=s[6],H=s[10],Z=s[14],U=s[3],D=s[7],K=s[11],tt=s[15];return r[0]=a*w+o*T+l*P+c*U,r[4]=a*A+o*O+l*F+c*D,r[8]=a*W+o*j+l*H+c*K,r[12]=a*v+o*J+l*Z+c*tt,r[1]=h*w+u*T+f*P+p*U,r[5]=h*A+u*O+f*F+p*D,r[9]=h*W+u*j+f*H+p*K,r[13]=h*v+u*J+f*Z+p*tt,r[2]=y*w+g*T+d*P+m*U,r[6]=y*A+g*O+d*F+m*D,r[10]=y*W+g*j+d*H+m*K,r[14]=y*v+g*J+d*Z+m*tt,r[3]=x*w+_*T+b*P+R*U,r[7]=x*A+_*O+b*F+R*D,r[11]=x*W+_*j+b*H+R*K,r[15]=x*v+_*J+b*Z+R*tt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],p=t[14],y=t[3],g=t[7],d=t[11],m=t[15];return y*(+r*l*u-s*c*u-r*o*f+n*c*f+s*o*p-n*l*p)+g*(+e*l*p-e*c*f+r*a*f-s*a*p+s*c*h-r*l*h)+d*(+e*c*u-e*o*p-r*a*u+n*a*p+r*o*h-n*c*h)+m*(-s*o*h-e*l*u+e*o*f+s*a*u-n*a*f+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],p=t[11],y=t[12],g=t[13],d=t[14],m=t[15],x=u*d*c-g*f*c+g*l*p-o*d*p-u*l*m+o*f*m,_=y*f*c-h*d*c-y*l*p+a*d*p+h*l*m-a*f*m,b=h*g*c-y*u*c+y*o*p-a*g*p-h*o*m+a*u*m,R=y*u*l-h*g*l-y*o*f+a*g*f+h*o*d-a*u*d,w=e*x+n*_+s*b+r*R;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/w;return t[0]=x*A,t[1]=(g*f*r-u*d*r-g*s*p+n*d*p+u*s*m-n*f*m)*A,t[2]=(o*d*r-g*l*r+g*s*c-n*d*c-o*s*m+n*l*m)*A,t[3]=(u*l*r-o*f*r-u*s*c+n*f*c+o*s*p-n*l*p)*A,t[4]=_*A,t[5]=(h*d*r-y*f*r+y*s*p-e*d*p-h*s*m+e*f*m)*A,t[6]=(y*l*r-a*d*r-y*s*c+e*d*c+a*s*m-e*l*m)*A,t[7]=(a*f*r-h*l*r+h*s*c-e*f*c-a*s*p+e*l*p)*A,t[8]=b*A,t[9]=(y*u*r-h*g*r-y*n*p+e*g*p+h*n*m-e*u*m)*A,t[10]=(a*g*r-y*o*r+y*n*c-e*g*c-a*n*m+e*o*m)*A,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*p-e*o*p)*A,t[12]=R*A,t[13]=(h*g*s-y*u*s+y*n*f-e*g*f-h*n*d+e*u*d)*A,t[14]=(y*o*s-a*g*s-y*n*l+e*g*l+a*n*d-e*o*d)*A,t[15]=(a*u*s-h*o*s+h*n*l-e*u*l-a*n*f+e*o*f)*A,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,f=r*c,p=r*h,y=r*u,g=a*h,d=a*u,m=o*u,x=l*c,_=l*h,b=l*u,R=n.x,w=n.y,A=n.z;return s[0]=(1-(g+m))*R,s[1]=(p+b)*R,s[2]=(y-_)*R,s[3]=0,s[4]=(p-b)*w,s[5]=(1-(f+m))*w,s[6]=(d+x)*w,s[7]=0,s[8]=(y+_)*A,s[9]=(d-x)*A,s[10]=(1-(f+g))*A,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=Gs.set(s[0],s[1],s[2]).length(),a=Gs.set(s[4],s[5],s[6]).length(),o=Gs.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],On.copy(this);let c=1/r,h=1/a,u=1/o;return On.elements[0]*=c,On.elements[1]*=c,On.elements[2]*=c,On.elements[4]*=h,On.elements[5]*=h,On.elements[6]*=h,On.elements[8]*=u,On.elements[9]*=u,On.elements[10]*=u,e.setFromRotationMatrix(On),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=oi){let l=this.elements,c=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),f=(n+s)/(n-s),p,y;if(o===oi)p=-(a+r)/(a-r),y=-2*a*r/(a-r);else if(o===Ko)p=-a/(a-r),y=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=y,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=oi){let l=this.elements,c=1/(e-t),h=1/(n-s),u=1/(a-r),f=(e+t)*c,p=(n+s)*h,y,g;if(o===oi)y=(a+r)*u,g=-2*u;else if(o===Ko)y=r*u,g=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=g,l[14]=-y,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Gs=new C,On=new me,F_=new C(0,0,0),B_=new C(1,1,1),Pi=new C,xo=new C,Mn=new C,kp=new me,Op=new Bi,el=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(Je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Je(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Je(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Je(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Je(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Je(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return kp.makeRotationFromQuaternion(t),this.setFromRotationMatrix(kp,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Op.setFromEuler(this),this.setFromQuaternion(Op,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};el.DEFAULT_ORDER="XYZ";var ua=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},H_=0,Np=new C,$s=new Bi,ni=new me,vo=new C,jr=new C,z_=new C,V_=new Bi,Fp=new C(1,0,0),Bp=new C(0,1,0),Hp=new C(0,0,1),G_={type:"added"},$_={type:"removed"},Rn=class i extends Fi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:H_++}),this.uuid=li(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new C,e=new el,n=new Bi,s=new C(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new me},normalMatrix:{value:new qt}}),this.matrix=new me,this.matrixWorld=new me,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ua,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return $s.setFromAxisAngle(t,e),this.quaternion.multiply($s),this}rotateOnWorldAxis(t,e){return $s.setFromAxisAngle(t,e),this.quaternion.premultiply($s),this}rotateX(t){return this.rotateOnAxis(Fp,t)}rotateY(t){return this.rotateOnAxis(Bp,t)}rotateZ(t){return this.rotateOnAxis(Hp,t)}translateOnAxis(t,e){return Np.copy(t).applyQuaternion(this.quaternion),this.position.add(Np.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Fp,t)}translateY(t){return this.translateOnAxis(Bp,t)}translateZ(t){return this.translateOnAxis(Hp,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ni.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?vo.copy(t):vo.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),jr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ni.lookAt(jr,vo,this.up):ni.lookAt(vo,jr,this.up),this.quaternion.setFromRotationMatrix(ni),s&&(ni.extractRotation(s.matrixWorld),$s.setFromRotationMatrix(ni),this.quaternion.premultiply($s.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.parent!==null&&t.parent.remove(t),t.parent=this,this.children.push(t),t.dispatchEvent(G_)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent($_)),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ni.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ni.multiply(t.parent.matrixWorld)),t.applyMatrix4(ni),this.add(t),t.updateWorldMatrix(!1,!0),this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(jr,t,z_),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(jr,V_,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++){let r=e[n];(r.matrixWorldAutoUpdate===!0||t===!0)&&r.updateMatrixWorld(t)}}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),e===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++){let o=s[r];o.matrixWorldAutoUpdate===!0&&o.updateWorldMatrix(!1,!0)}}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),f=a(t.skeletons),p=a(t.animations),y=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),p.length>0&&(n.animations=p),y.length>0&&(n.nodes=y)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Rn.DEFAULT_UP=new C(0,1,0);Rn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Rn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Nn=new C,ii=new C,Uh=new C,si=new C,Ws=new C,Xs=new C,zp=new C,Dh=new C,kh=new C,Oh=new C,bo=!1,us=class i{constructor(t=new C,e=new C,n=new C){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Nn.subVectors(t,e),s.cross(Nn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Nn.subVectors(s,e),ii.subVectors(n,e),Uh.subVectors(t,e);let a=Nn.dot(Nn),o=Nn.dot(ii),l=Nn.dot(Uh),c=ii.dot(ii),h=ii.dot(Uh),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let f=1/u,p=(c*l-o*h)*f,y=(a*h-o*l)*f;return r.set(1-p-y,y,p)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,si)===null?!1:si.x>=0&&si.y>=0&&si.x+si.y<=1}static getUV(t,e,n,s,r,a,o,l){return bo===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),bo=!0),this.getInterpolation(t,e,n,s,r,a,o,l)}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,si)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,si.x),l.addScaledVector(a,si.y),l.addScaledVector(o,si.z),l)}static isFrontFacing(t,e,n,s){return Nn.subVectors(n,e),ii.subVectors(t,e),Nn.cross(ii).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Nn.subVectors(this.c,this.b),ii.subVectors(this.a,this.b),Nn.cross(ii).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getUV(t,e,n,s,r){return bo===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),bo=!0),i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;Ws.subVectors(s,n),Xs.subVectors(r,n),Dh.subVectors(t,n);let l=Ws.dot(Dh),c=Xs.dot(Dh);if(l<=0&&c<=0)return e.copy(n);kh.subVectors(t,s);let h=Ws.dot(kh),u=Xs.dot(kh);if(h>=0&&u<=h)return e.copy(s);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(Ws,a);Oh.subVectors(t,r);let p=Ws.dot(Oh),y=Xs.dot(Oh);if(y>=0&&p<=y)return e.copy(r);let g=p*c-l*y;if(g<=0&&c>=0&&y<=0)return o=c/(c-y),e.copy(n).addScaledVector(Xs,o);let d=h*y-p*u;if(d<=0&&u-h>=0&&p-y>=0)return zp.subVectors(r,s),o=(u-h)/(u-h+(p-y)),e.copy(s).addScaledVector(zp,o);let m=1/(d+g+f);return a=g*m,o=f*m,e.copy(n).addScaledVector(Ws,a).addScaledVector(Xs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},B0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ii={h:0,s:0,l:0},Mo={h:0,s:0,l:0};function Nh(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Nt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ae){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,se.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=se.workingColorSpace){return this.r=t,this.g=e,this.b=n,se.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=se.workingColorSpace){if(t=L_(t,1),e=Je(e,0,1),n=Je(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Nh(a,r,t+1/3),this.g=Nh(a,r,t),this.b=Nh(a,r,t-1/3)}return se.toWorkingColorSpace(this,s),this}setStyle(t,e=Ae){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ae){let n=B0[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=cr(t.r),this.g=cr(t.g),this.b=cr(t.b),this}copyLinearToSRGB(t){return this.r=Th(t.r),this.g=Th(t.g),this.b=Th(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ae){return se.fromWorkingColorSpace(Ze.copy(this),t),Math.round(Je(Ze.r*255,0,255))*65536+Math.round(Je(Ze.g*255,0,255))*256+Math.round(Je(Ze.b*255,0,255))}getHexString(t=Ae){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=se.workingColorSpace){se.fromWorkingColorSpace(Ze.copy(this),e);let n=Ze.r,s=Ze.g,r=Ze.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=se.workingColorSpace){return se.fromWorkingColorSpace(Ze.copy(this),e),t.r=Ze.r,t.g=Ze.g,t.b=Ze.b,t}getStyle(t=Ae){se.fromWorkingColorSpace(Ze.copy(this),t);let e=Ze.r,n=Ze.g,s=Ze.b;return t!==Ae?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Ii),this.setHSL(Ii.h+t,Ii.s+e,Ii.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Ii),t.getHSL(Mo);let n=wh(Ii.h,Mo.h,e),s=wh(Ii.s,Mo.s,e),r=wh(Ii.l,Mo.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ze=new Nt;Nt.NAMES=B0;var W_=0,gs=class extends Fi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:W_++}),this.uuid=li(),this.name="",this.type="Material",this.blending=lr,this.side=Ni,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Zh,this.blendDst=Jh,this.blendEquation=cs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Nt(0,0,0),this.blendAlpha=0,this.depthFunc=Go,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Rp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Fs,this.stencilZFail=Fs,this.stencilZPass=Fs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==lr&&(n.blending=this.blending),this.side!==Ni&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Zh&&(n.blendSrc=this.blendSrc),this.blendDst!==Jh&&(n.blendDst=this.blendDst),this.blendEquation!==cs&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Go&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Rp&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Fs&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Fs&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Fs&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},di=class extends gs{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Nt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=T0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Ie=new C,wo=new ct,mn=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=nu,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=Ui,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)wo.fromBufferAttribute(this,e),wo.applyMatrix3(t),this.setXY(e,wo.x,wo.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.applyMatrix3(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.applyMatrix4(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.applyNormalMatrix(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.transformDirection(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=ai(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=oe(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ai(e,this.array)),e}setX(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ai(e,this.array)),e}setY(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ai(e,this.array)),e}setZ(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ai(e,this.array)),e}setW(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array),s=oe(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array),s=oe(s,this.array),r=oe(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==nu&&(t.usage=this.usage),t}};var nl=class extends mn{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var il=class extends mn{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ze=class extends mn{constructor(t,e,n){super(new Float32Array(t),e,n)}};var X_=0,An=new me,Fh=new Rn,qs=new C,wn=new hi,Qr=new hi,He=new C,yn=class i extends Fi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:X_++}),this.uuid=li(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(F0(t)?il:nl)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new qt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return An.makeRotationFromQuaternion(t),this.applyMatrix4(An),this}rotateX(t){return An.makeRotationX(t),this.applyMatrix4(An),this}rotateY(t){return An.makeRotationY(t),this.applyMatrix4(An),this}rotateZ(t){return An.makeRotationZ(t),this.applyMatrix4(An),this}translate(t,e,n){return An.makeTranslation(t,e,n),this.applyMatrix4(An),this}scale(t,e,n){return An.makeScale(t,e,n),this.applyMatrix4(An),this}lookAt(t){return Fh.lookAt(t),Fh.updateMatrix(),this.applyMatrix4(Fh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(qs).negate(),this.translate(qs.x,qs.y,qs.z),this}setFromPoints(t){let e=[];for(let n=0,s=t.length;n<s;n++){let r=t[n];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new ze(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new hi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];wn.setFromBufferAttribute(r),this.morphTargetsRelative?(He.addVectors(this.boundingBox.min,wn.min),this.boundingBox.expandByPoint(He),He.addVectors(this.boundingBox.max,wn.max),this.boundingBox.expandByPoint(He)):(this.boundingBox.expandByPoint(wn.min),this.boundingBox.expandByPoint(wn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ui);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new C,1/0);return}if(t){let n=this.boundingSphere.center;if(wn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Qr.setFromBufferAttribute(o),this.morphTargetsRelative?(He.addVectors(wn.min,Qr.min),wn.expandByPoint(He),He.addVectors(wn.max,Qr.max),wn.expandByPoint(He)):(wn.expandByPoint(Qr.min),wn.expandByPoint(Qr.max))}wn.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)He.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(He));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)He.fromBufferAttribute(o,c),l&&(qs.fromBufferAttribute(t,c),He.add(qs)),s=Math.max(s,n.distanceToSquared(He))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.array,s=e.position.array,r=e.normal.array,a=e.uv.array,o=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new mn(new Float32Array(4*o),4));let l=this.getAttribute("tangent").array,c=[],h=[];for(let T=0;T<o;T++)c[T]=new C,h[T]=new C;let u=new C,f=new C,p=new C,y=new ct,g=new ct,d=new ct,m=new C,x=new C;function _(T,O,j){u.fromArray(s,T*3),f.fromArray(s,O*3),p.fromArray(s,j*3),y.fromArray(a,T*2),g.fromArray(a,O*2),d.fromArray(a,j*2),f.sub(u),p.sub(u),g.sub(y),d.sub(y);let J=1/(g.x*d.y-d.x*g.y);isFinite(J)&&(m.copy(f).multiplyScalar(d.y).addScaledVector(p,-g.y).multiplyScalar(J),x.copy(p).multiplyScalar(g.x).addScaledVector(f,-d.x).multiplyScalar(J),c[T].add(m),c[O].add(m),c[j].add(m),h[T].add(x),h[O].add(x),h[j].add(x))}let b=this.groups;b.length===0&&(b=[{start:0,count:n.length}]);for(let T=0,O=b.length;T<O;++T){let j=b[T],J=j.start,P=j.count;for(let F=J,H=J+P;F<H;F+=3)_(n[F+0],n[F+1],n[F+2])}let R=new C,w=new C,A=new C,W=new C;function v(T){A.fromArray(r,T*3),W.copy(A);let O=c[T];R.copy(O),R.sub(A.multiplyScalar(A.dot(O))).normalize(),w.crossVectors(W,O);let J=w.dot(h[T])<0?-1:1;l[T*4]=R.x,l[T*4+1]=R.y,l[T*4+2]=R.z,l[T*4+3]=J}for(let T=0,O=b.length;T<O;++T){let j=b[T],J=j.start,P=j.count;for(let F=J,H=J+P;F<H;F+=3)v(n[F+0]),v(n[F+1]),v(n[F+2])}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new mn(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,p=n.count;f<p;f++)n.setXYZ(f,0,0,0);let s=new C,r=new C,a=new C,o=new C,l=new C,c=new C,h=new C,u=new C;if(t)for(let f=0,p=t.count;f<p;f+=3){let y=t.getX(f+0),g=t.getX(f+1),d=t.getX(f+2);s.fromBufferAttribute(e,y),r.fromBufferAttribute(e,g),a.fromBufferAttribute(e,d),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,y),l.fromBufferAttribute(n,g),c.fromBufferAttribute(n,d),o.add(h),l.add(h),c.add(h),n.setXYZ(y,o.x,o.y,o.z),n.setXYZ(g,l.x,l.y,l.z),n.setXYZ(d,c.x,c.y,c.z)}else for(let f=0,p=e.count;f<p;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)He.fromBufferAttribute(t,e),He.normalize(),t.setXYZ(e,He.x,He.y,He.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h),p=0,y=0;for(let g=0,d=l.length;g<d;g++){o.isInterleavedBufferAttribute?p=l[g]*o.data.stride+o.offset:p=l[g]*h;for(let m=0;m<h;m++)f[y++]=c[p++]}return new mn(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let f=c[h],p=t(f,n);l.push(p)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let p=c[u];h.push(p.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,p=u.length;f<p;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Vp=new me,as=new tl,So=new ui,Gp=new C,Ys=new C,Ks=new C,Zs=new C,Bh=new C,To=new C,Eo=new ct,Ao=new ct,Ro=new ct,$p=new C,Wp=new C,Xp=new C,Co=new C,Po=new C,ee=class extends Rn{constructor(t=new yn,e=new di){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){To.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(Bh.fromBufferAttribute(u,t),a?To.addScaledVector(Bh,h):To.addScaledVector(Bh.sub(e),h))}e.add(To)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),So.copy(n.boundingSphere),So.applyMatrix4(r),as.copy(t.ray).recast(t.near),!(So.containsPoint(as.origin)===!1&&(as.intersectSphere(So,Gp)===null||as.origin.distanceToSquared(Gp)>(t.far-t.near)**2))&&(Vp.copy(r).invert(),as.copy(t.ray).applyMatrix4(Vp),!(n.boundingBox!==null&&as.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,as)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let y=0,g=f.length;y<g;y++){let d=f[y],m=a[d.materialIndex],x=Math.max(d.start,p.start),_=Math.min(o.count,Math.min(d.start+d.count,p.start+p.count));for(let b=x,R=_;b<R;b+=3){let w=o.getX(b),A=o.getX(b+1),W=o.getX(b+2);s=Io(this,m,t,n,c,h,u,w,A,W),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=d.materialIndex,e.push(s))}}else{let y=Math.max(0,p.start),g=Math.min(o.count,p.start+p.count);for(let d=y,m=g;d<m;d+=3){let x=o.getX(d),_=o.getX(d+1),b=o.getX(d+2);s=Io(this,a,t,n,c,h,u,x,_,b),s&&(s.faceIndex=Math.floor(d/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let y=0,g=f.length;y<g;y++){let d=f[y],m=a[d.materialIndex],x=Math.max(d.start,p.start),_=Math.min(l.count,Math.min(d.start+d.count,p.start+p.count));for(let b=x,R=_;b<R;b+=3){let w=b,A=b+1,W=b+2;s=Io(this,m,t,n,c,h,u,w,A,W),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=d.materialIndex,e.push(s))}}else{let y=Math.max(0,p.start),g=Math.min(l.count,p.start+p.count);for(let d=y,m=g;d<m;d+=3){let x=d,_=d+1,b=d+2;s=Io(this,a,t,n,c,h,u,x,_,b),s&&(s.faceIndex=Math.floor(d/3),e.push(s))}}}};function q_(i,t,e,n,s,r,a,o){let l;if(t.side===pn?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===Ni,o),l===null)return null;Po.copy(o),Po.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Po);return c<e.near||c>e.far?null:{distance:c,point:Po.clone(),object:i}}function Io(i,t,e,n,s,r,a,o,l,c){i.getVertexPosition(o,Ys),i.getVertexPosition(l,Ks),i.getVertexPosition(c,Zs);let h=q_(i,t,e,n,Ys,Ks,Zs,Co);if(h){s&&(Eo.fromBufferAttribute(s,o),Ao.fromBufferAttribute(s,l),Ro.fromBufferAttribute(s,c),h.uv=us.getInterpolation(Co,Ys,Ks,Zs,Eo,Ao,Ro,new ct)),r&&(Eo.fromBufferAttribute(r,o),Ao.fromBufferAttribute(r,l),Ro.fromBufferAttribute(r,c),h.uv1=us.getInterpolation(Co,Ys,Ks,Zs,Eo,Ao,Ro,new ct),h.uv2=h.uv1),a&&($p.fromBufferAttribute(a,o),Wp.fromBufferAttribute(a,l),Xp.fromBufferAttribute(a,c),h.normal=us.getInterpolation(Co,Ys,Ks,Zs,$p,Wp,Xp,new C),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new C,materialIndex:0};us.getNormal(Ys,Ks,Zs,u.normal),h.face=u}return h}var da=class i extends yn{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],f=0,p=0;y("z","y","x",-1,-1,n,e,t,a,r,0),y("z","y","x",1,-1,n,e,-t,a,r,1),y("x","z","y",1,1,t,n,e,s,a,2),y("x","z","y",1,-1,t,n,-e,s,a,3),y("x","y","z",1,-1,t,e,n,s,r,4),y("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new ze(c,3)),this.setAttribute("normal",new ze(h,3)),this.setAttribute("uv",new ze(u,2));function y(g,d,m,x,_,b,R,w,A,W,v){let T=b/A,O=R/W,j=b/2,J=R/2,P=w/2,F=A+1,H=W+1,Z=0,U=0,D=new C;for(let K=0;K<H;K++){let tt=K*O-J;for(let nt=0;nt<F;nt++){let B=nt*T-j;D[g]=B*x,D[d]=tt*_,D[m]=P,c.push(D.x,D.y,D.z),D[g]=0,D[d]=0,D[m]=w>0?1:-1,h.push(D.x,D.y,D.z),u.push(nt/A),u.push(1-K/W),Z+=1}}for(let K=0;K<W;K++)for(let tt=0;tt<A;tt++){let nt=f+tt+F*K,B=f+tt+F*(K+1),Q=f+(tt+1)+F*(K+1),ht=f+(tt+1)+F*K;l.push(nt,B,ht),l.push(B,Q,ht),U+=6}o.addGroup(p,U,v),p+=U,f+=Z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function pr(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function an(i){let t={};for(let e=0;e<i.length;e++){let n=pr(i[e]);for(let s in n)t[s]=n[s]}return t}function Y_(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function H0(i){return i.getRenderTarget()===null?i.outputColorSpace:se.workingColorSpace}var K_={clone:pr,merge:an},Z_=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,J_=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,_e=class extends gs{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Z_,this.fragmentShader=J_,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=pr(t.uniforms),this.uniformsGroups=Y_(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},sl=class extends Rn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new me,this.projectionMatrix=new me,this.projectionMatrixInverse=new me,this.coordinateSystem=oi}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},on=class extends sl{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=su*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Mh*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return su*2*Math.atan(Math.tan(Mh*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Mh*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Js=-90,js=1,lu=class extends Rn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new on(Js,js,t,e);s.layers=this.layers,this.add(s);let r=new on(Js,js,t,e);r.layers=this.layers,this.add(r);let a=new on(Js,js,t,e);a.layers=this.layers,this.add(a);let o=new on(Js,js,t,e);o.layers=this.layers,this.add(o);let l=new on(Js,js,t,e);l.layers=this.layers,this.add(l);let c=new on(Js,js,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===oi)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ko)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),y=t.xr.enabled;t.xr.enabled=!1;let g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=g,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,f,p),t.xr.enabled=y,n.texture.needsPMREMUpdate=!0}},rl=class extends gn{constructor(t,e,n,s,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:ur,super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},cu=class extends ci{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];e.encoding!==void 0&&(ra("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),e.colorSpace=e.encoding===ps?Ae:dn),this.texture=new rl(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:un}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new da(5,5,5),r=new _e({name:"CubemapFromEquirect",uniforms:pr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:pn,blending:Di});r.uniforms.tEquirect.value=e;let a=new ee(s,r),o=e.minFilter;return e.minFilter===ms&&(e.minFilter=un),new lu(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},Hh=new C,j_=new C,Q_=new qt,Sn=class{constructor(t=new C(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Hh.subVectors(n,e).cross(j_.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(Hh),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Q_.getNormalMatrix(t),s=this.coplanarPoint(Hh).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},os=new ui,Lo=new C,al=class{constructor(t=new Sn,e=new Sn,n=new Sn,s=new Sn,r=new Sn,a=new Sn){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=oi){let n=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],u=s[6],f=s[7],p=s[8],y=s[9],g=s[10],d=s[11],m=s[12],x=s[13],_=s[14],b=s[15];if(n[0].setComponents(l-r,f-c,d-p,b-m).normalize(),n[1].setComponents(l+r,f+c,d+p,b+m).normalize(),n[2].setComponents(l+a,f+h,d+y,b+x).normalize(),n[3].setComponents(l-a,f-h,d-y,b-x).normalize(),n[4].setComponents(l-o,f-u,d-g,b-_).normalize(),e===oi)n[5].setComponents(l+o,f+u,d+g,b+_).normalize();else if(e===Ko)n[5].setComponents(o,u,g,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),os.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),os.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(os)}intersectsSprite(t){return os.center.set(0,0,0),os.radius=.7071067811865476,os.applyMatrix4(t.matrixWorld),this.intersectsSphere(os)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Lo.x=s.normal.x>0?t.max.x:t.min.x,Lo.y=s.normal.y>0?t.max.y:t.min.y,Lo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Lo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function z0(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function tx(i,t){let e=t.isWebGL2,n=new WeakMap;function s(c,h){let u=c.array,f=c.usage,p=u.byteLength,y=i.createBuffer();i.bindBuffer(h,y),i.bufferData(h,u,f),c.onUploadCallback();let g;if(u instanceof Float32Array)g=i.FLOAT;else if(u instanceof Uint16Array)if(c.isFloat16BufferAttribute)if(e)g=i.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else g=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)g=i.SHORT;else if(u instanceof Uint32Array)g=i.UNSIGNED_INT;else if(u instanceof Int32Array)g=i.INT;else if(u instanceof Int8Array)g=i.BYTE;else if(u instanceof Uint8Array)g=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)g=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:y,type:g,bytesPerElement:u.BYTES_PER_ELEMENT,version:c.version,size:p}}function r(c,h,u){let f=h.array,p=h._updateRange,y=h.updateRanges;if(i.bindBuffer(u,c),p.count===-1&&y.length===0&&i.bufferSubData(u,0,f),y.length!==0){for(let g=0,d=y.length;g<d;g++){let m=y[g];e?i.bufferSubData(u,m.start*f.BYTES_PER_ELEMENT,f,m.start,m.count):i.bufferSubData(u,m.start*f.BYTES_PER_ELEMENT,f.subarray(m.start,m.start+m.count))}h.clearUpdateRanges()}p.count!==-1&&(e?i.bufferSubData(u,p.offset*f.BYTES_PER_ELEMENT,f,p.offset,p.count):i.bufferSubData(u,p.offset*f.BYTES_PER_ELEMENT,f.subarray(p.offset,p.offset+p.count)),p.count=-1),h.onUploadCallback()}function a(c){return c.isInterleavedBufferAttribute&&(c=c.data),n.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);let h=n.get(c);h&&(i.deleteBuffer(h.buffer),n.delete(c))}function l(c,h){if(c.isGLBufferAttribute){let f=n.get(c);(!f||f.version<c.version)&&n.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}c.isInterleavedBufferAttribute&&(c=c.data);let u=n.get(c);if(u===void 0)n.set(c,s(c,h));else if(u.version<c.version){if(u.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(u.buffer,c,h),u.version=c.version}}return{get:a,remove:o,update:l}}var fa=class i extends yn{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=t/o,f=e/l,p=[],y=[],g=[],d=[];for(let m=0;m<h;m++){let x=m*f-a;for(let _=0;_<c;_++){let b=_*u-r;y.push(b,-x,0),g.push(0,0,1),d.push(_/o),d.push(1-m/l)}}for(let m=0;m<l;m++)for(let x=0;x<o;x++){let _=x+c*m,b=x+c*(m+1),R=x+1+c*(m+1),w=x+1+c*m;p.push(_,b,w),p.push(b,R,w)}this.setIndex(p),this.setAttribute("position",new ze(y,3)),this.setAttribute("normal",new ze(g,3)),this.setAttribute("uv",new ze(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},ex=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,nx=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,ix=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,sx=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,rx=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,ax=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ox=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,lx=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,cx=`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,hx=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,ux=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,dx=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,fx=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,px=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,mx=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,gx=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#pragma unroll_loop_start
	for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
		plane = clippingPlanes[ i ];
		if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
	}
	#pragma unroll_loop_end
	#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
		bool clipped = true;
		#pragma unroll_loop_start
		for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
		}
		#pragma unroll_loop_end
		if ( clipped ) discard;
	#endif
#endif`,yx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,_x=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,xx=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,vx=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,bx=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Mx=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,wx=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,Sx=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Tx=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Ex=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Ax=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Rx=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Cx=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Px=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ix="gl_FragColor = linearToOutputTexel( gl_FragColor );",Lx=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,Ux=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Dx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,kx=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Ox=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Nx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Fx=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Bx=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Hx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,zx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Vx=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Gx=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,$x=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Wx=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Xx=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,qx=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Yx=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Kx=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Zx=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Jx=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,jx=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Qx=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,tv=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,ev=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,nv=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,iv=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,sv=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,rv=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,av=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,ov=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,lv=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,cv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,hv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,uv=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,dv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,fv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,pv=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,mv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,gv=`#ifdef USE_MORPHTARGETS
	uniform float morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,yv=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,_v=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,xv=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,vv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,bv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Mv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,wv=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Sv=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Tv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Ev=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Av=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Rv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Cv=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Pv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Iv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Lv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Uv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Dv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,kv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Ov=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
		vec3 lightToPosition = shadowCoord.xyz;
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );		dp += shadowBias;
		vec3 bd3D = normalize( lightToPosition );
		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
			return (
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
			) * ( 1.0 / 9.0 );
		#else
			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
		#endif
	}
#endif`,Nv=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Fv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Bv=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Hv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,zv=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Vv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Gv=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,$v=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Wv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Xv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,qv=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 OptimizedCineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color *= toneMappingExposure;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	return color;
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Yv=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Kv=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
		vec3 refractedRayExit = position + transmissionRay;
		vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
		vec2 refractionCoords = ndcPos.xy / ndcPos.w;
		refractionCoords += 1.0;
		refractionCoords /= 2.0;
		vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
		vec3 transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Zv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Jv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,jv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Qv=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,t2=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,e2=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,n2=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,i2=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,s2=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,r2=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,a2=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,o2=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,l2=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,c2=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,h2=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,u2=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,d2=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,f2=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,p2=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,m2=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,g2=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,y2=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_2=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,x2=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,v2=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,b2=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,M2=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,w2=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,S2=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,T2=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,E2=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,A2=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,R2=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,C2=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,P2=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,I2=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,L2=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,U2=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,zt={alphahash_fragment:ex,alphahash_pars_fragment:nx,alphamap_fragment:ix,alphamap_pars_fragment:sx,alphatest_fragment:rx,alphatest_pars_fragment:ax,aomap_fragment:ox,aomap_pars_fragment:lx,batching_pars_vertex:cx,batching_vertex:hx,begin_vertex:ux,beginnormal_vertex:dx,bsdfs:fx,iridescence_fragment:px,bumpmap_pars_fragment:mx,clipping_planes_fragment:gx,clipping_planes_pars_fragment:yx,clipping_planes_pars_vertex:_x,clipping_planes_vertex:xx,color_fragment:vx,color_pars_fragment:bx,color_pars_vertex:Mx,color_vertex:wx,common:Sx,cube_uv_reflection_fragment:Tx,defaultnormal_vertex:Ex,displacementmap_pars_vertex:Ax,displacementmap_vertex:Rx,emissivemap_fragment:Cx,emissivemap_pars_fragment:Px,colorspace_fragment:Ix,colorspace_pars_fragment:Lx,envmap_fragment:Ux,envmap_common_pars_fragment:Dx,envmap_pars_fragment:kx,envmap_pars_vertex:Ox,envmap_physical_pars_fragment:Yx,envmap_vertex:Nx,fog_vertex:Fx,fog_pars_vertex:Bx,fog_fragment:Hx,fog_pars_fragment:zx,gradientmap_pars_fragment:Vx,lightmap_fragment:Gx,lightmap_pars_fragment:$x,lights_lambert_fragment:Wx,lights_lambert_pars_fragment:Xx,lights_pars_begin:qx,lights_toon_fragment:Kx,lights_toon_pars_fragment:Zx,lights_phong_fragment:Jx,lights_phong_pars_fragment:jx,lights_physical_fragment:Qx,lights_physical_pars_fragment:tv,lights_fragment_begin:ev,lights_fragment_maps:nv,lights_fragment_end:iv,logdepthbuf_fragment:sv,logdepthbuf_pars_fragment:rv,logdepthbuf_pars_vertex:av,logdepthbuf_vertex:ov,map_fragment:lv,map_pars_fragment:cv,map_particle_fragment:hv,map_particle_pars_fragment:uv,metalnessmap_fragment:dv,metalnessmap_pars_fragment:fv,morphcolor_vertex:pv,morphnormal_vertex:mv,morphtarget_pars_vertex:gv,morphtarget_vertex:yv,normal_fragment_begin:_v,normal_fragment_maps:xv,normal_pars_fragment:vv,normal_pars_vertex:bv,normal_vertex:Mv,normalmap_pars_fragment:wv,clearcoat_normal_fragment_begin:Sv,clearcoat_normal_fragment_maps:Tv,clearcoat_pars_fragment:Ev,iridescence_pars_fragment:Av,opaque_fragment:Rv,packing:Cv,premultiplied_alpha_fragment:Pv,project_vertex:Iv,dithering_fragment:Lv,dithering_pars_fragment:Uv,roughnessmap_fragment:Dv,roughnessmap_pars_fragment:kv,shadowmap_pars_fragment:Ov,shadowmap_pars_vertex:Nv,shadowmap_vertex:Fv,shadowmask_pars_fragment:Bv,skinbase_vertex:Hv,skinning_pars_vertex:zv,skinning_vertex:Vv,skinnormal_vertex:Gv,specularmap_fragment:$v,specularmap_pars_fragment:Wv,tonemapping_fragment:Xv,tonemapping_pars_fragment:qv,transmission_fragment:Yv,transmission_pars_fragment:Kv,uv_pars_fragment:Zv,uv_pars_vertex:Jv,uv_vertex:jv,worldpos_vertex:Qv,background_vert:t2,background_frag:e2,backgroundCube_vert:n2,backgroundCube_frag:i2,cube_vert:s2,cube_frag:r2,depth_vert:a2,depth_frag:o2,distanceRGBA_vert:l2,distanceRGBA_frag:c2,equirect_vert:h2,equirect_frag:u2,linedashed_vert:d2,linedashed_frag:f2,meshbasic_vert:p2,meshbasic_frag:m2,meshlambert_vert:g2,meshlambert_frag:y2,meshmatcap_vert:_2,meshmatcap_frag:x2,meshnormal_vert:v2,meshnormal_frag:b2,meshphong_vert:M2,meshphong_frag:w2,meshphysical_vert:S2,meshphysical_frag:T2,meshtoon_vert:E2,meshtoon_frag:A2,points_vert:R2,points_frag:C2,shadow_vert:P2,shadow_frag:I2,sprite_vert:L2,sprite_frag:U2},dt={common:{diffuse:{value:new Nt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new qt},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new qt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new qt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new qt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new qt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new qt},normalScale:{value:new ct(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new qt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new qt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new qt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new qt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Nt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Nt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0},uvTransform:{value:new qt}},sprite:{diffuse:{value:new Nt(16777215)},opacity:{value:1},center:{value:new ct(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new qt},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0}}},qn={basic:{uniforms:an([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.fog]),vertexShader:zt.meshbasic_vert,fragmentShader:zt.meshbasic_frag},lambert:{uniforms:an([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,dt.lights,{emissive:{value:new Nt(0)}}]),vertexShader:zt.meshlambert_vert,fragmentShader:zt.meshlambert_frag},phong:{uniforms:an([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,dt.lights,{emissive:{value:new Nt(0)},specular:{value:new Nt(1118481)},shininess:{value:30}}]),vertexShader:zt.meshphong_vert,fragmentShader:zt.meshphong_frag},standard:{uniforms:an([dt.common,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.roughnessmap,dt.metalnessmap,dt.fog,dt.lights,{emissive:{value:new Nt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:zt.meshphysical_vert,fragmentShader:zt.meshphysical_frag},toon:{uniforms:an([dt.common,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.gradientmap,dt.fog,dt.lights,{emissive:{value:new Nt(0)}}]),vertexShader:zt.meshtoon_vert,fragmentShader:zt.meshtoon_frag},matcap:{uniforms:an([dt.common,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,{matcap:{value:null}}]),vertexShader:zt.meshmatcap_vert,fragmentShader:zt.meshmatcap_frag},points:{uniforms:an([dt.points,dt.fog]),vertexShader:zt.points_vert,fragmentShader:zt.points_frag},dashed:{uniforms:an([dt.common,dt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:zt.linedashed_vert,fragmentShader:zt.linedashed_frag},depth:{uniforms:an([dt.common,dt.displacementmap]),vertexShader:zt.depth_vert,fragmentShader:zt.depth_frag},normal:{uniforms:an([dt.common,dt.bumpmap,dt.normalmap,dt.displacementmap,{opacity:{value:1}}]),vertexShader:zt.meshnormal_vert,fragmentShader:zt.meshnormal_frag},sprite:{uniforms:an([dt.sprite,dt.fog]),vertexShader:zt.sprite_vert,fragmentShader:zt.sprite_frag},background:{uniforms:{uvTransform:{value:new qt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:zt.background_vert,fragmentShader:zt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:zt.backgroundCube_vert,fragmentShader:zt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:zt.cube_vert,fragmentShader:zt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:zt.equirect_vert,fragmentShader:zt.equirect_frag},distanceRGBA:{uniforms:an([dt.common,dt.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:zt.distanceRGBA_vert,fragmentShader:zt.distanceRGBA_frag},shadow:{uniforms:an([dt.lights,dt.fog,{color:{value:new Nt(0)},opacity:{value:1}}]),vertexShader:zt.shadow_vert,fragmentShader:zt.shadow_frag}};qn.physical={uniforms:an([qn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new qt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new qt},clearcoatNormalScale:{value:new ct(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new qt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new qt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new qt},sheen:{value:0},sheenColor:{value:new Nt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new qt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new qt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new qt},transmissionSamplerSize:{value:new ct},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new qt},attenuationDistance:{value:0},attenuationColor:{value:new Nt(0)},specularColor:{value:new Nt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new qt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new qt},anisotropyVector:{value:new ct},anisotropyMap:{value:null},anisotropyMapTransform:{value:new qt}}]),vertexShader:zt.meshphysical_vert,fragmentShader:zt.meshphysical_frag};var Uo={r:0,b:0,g:0};function D2(i,t,e,n,s,r,a){let o=new Nt(0),l=r===!0?0:1,c,h,u=null,f=0,p=null;function y(d,m){let x=!1,_=m.isScene===!0?m.background:null;_&&_.isTexture&&(_=(m.backgroundBlurriness>0?e:t).get(_)),_===null?g(o,l):_&&_.isColor&&(g(_,1),x=!0);let b=i.xr.getEnvironmentBlendMode();b==="additive"?n.buffers.color.setClear(0,0,0,1,a):b==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||x)&&i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil),_&&(_.isCubeTexture||_.mapping===gl)?(h===void 0&&(h=new ee(new da(1,1,1),new _e({name:"BackgroundCubeMaterial",uniforms:pr(qn.backgroundCube.uniforms),vertexShader:qn.backgroundCube.vertexShader,fragmentShader:qn.backgroundCube.fragmentShader,side:pn,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(R,w,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),h.material.uniforms.envMap.value=_,h.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=m.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,h.material.toneMapped=se.getTransfer(_.colorSpace)!==pe,(u!==_||f!==_.version||p!==i.toneMapping)&&(h.material.needsUpdate=!0,u=_,f=_.version,p=i.toneMapping),h.layers.enableAll(),d.unshift(h,h.geometry,h.material,0,0,null)):_&&_.isTexture&&(c===void 0&&(c=new ee(new fa(2,2),new _e({name:"BackgroundMaterial",uniforms:pr(qn.background.uniforms),vertexShader:qn.background.vertexShader,fragmentShader:qn.background.fragmentShader,side:Ni,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=_,c.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,c.material.toneMapped=se.getTransfer(_.colorSpace)!==pe,_.matrixAutoUpdate===!0&&_.updateMatrix(),c.material.uniforms.uvTransform.value.copy(_.matrix),(u!==_||f!==_.version||p!==i.toneMapping)&&(c.material.needsUpdate=!0,u=_,f=_.version,p=i.toneMapping),c.layers.enableAll(),d.unshift(c,c.geometry,c.material,0,0,null))}function g(d,m){d.getRGB(Uo,H0(i)),n.buffers.color.setClear(Uo.r,Uo.g,Uo.b,m,a)}return{getClearColor:function(){return o},setClearColor:function(d,m=1){o.set(d),l=m,g(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(d){l=d,g(o,l)},render:y}}function k2(i,t,e,n){let s=i.getParameter(i.MAX_VERTEX_ATTRIBS),r=n.isWebGL2?null:t.get("OES_vertex_array_object"),a=n.isWebGL2||r!==null,o={},l=d(null),c=l,h=!1;function u(P,F,H,Z,U){let D=!1;if(a){let K=g(Z,H,F);c!==K&&(c=K,p(c.object)),D=m(P,Z,H,U),D&&x(P,Z,H,U)}else{let K=F.wireframe===!0;(c.geometry!==Z.id||c.program!==H.id||c.wireframe!==K)&&(c.geometry=Z.id,c.program=H.id,c.wireframe=K,D=!0)}U!==null&&e.update(U,i.ELEMENT_ARRAY_BUFFER),(D||h)&&(h=!1,W(P,F,H,Z),U!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(U).buffer))}function f(){return n.isWebGL2?i.createVertexArray():r.createVertexArrayOES()}function p(P){return n.isWebGL2?i.bindVertexArray(P):r.bindVertexArrayOES(P)}function y(P){return n.isWebGL2?i.deleteVertexArray(P):r.deleteVertexArrayOES(P)}function g(P,F,H){let Z=H.wireframe===!0,U=o[P.id];U===void 0&&(U={},o[P.id]=U);let D=U[F.id];D===void 0&&(D={},U[F.id]=D);let K=D[Z];return K===void 0&&(K=d(f()),D[Z]=K),K}function d(P){let F=[],H=[],Z=[];for(let U=0;U<s;U++)F[U]=0,H[U]=0,Z[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:H,attributeDivisors:Z,object:P,attributes:{},index:null}}function m(P,F,H,Z){let U=c.attributes,D=F.attributes,K=0,tt=H.getAttributes();for(let nt in tt)if(tt[nt].location>=0){let Q=U[nt],ht=D[nt];if(ht===void 0&&(nt==="instanceMatrix"&&P.instanceMatrix&&(ht=P.instanceMatrix),nt==="instanceColor"&&P.instanceColor&&(ht=P.instanceColor)),Q===void 0||Q.attribute!==ht||ht&&Q.data!==ht.data)return!0;K++}return c.attributesNum!==K||c.index!==Z}function x(P,F,H,Z){let U={},D=F.attributes,K=0,tt=H.getAttributes();for(let nt in tt)if(tt[nt].location>=0){let Q=D[nt];Q===void 0&&(nt==="instanceMatrix"&&P.instanceMatrix&&(Q=P.instanceMatrix),nt==="instanceColor"&&P.instanceColor&&(Q=P.instanceColor));let ht={};ht.attribute=Q,Q&&Q.data&&(ht.data=Q.data),U[nt]=ht,K++}c.attributes=U,c.attributesNum=K,c.index=Z}function _(){let P=c.newAttributes;for(let F=0,H=P.length;F<H;F++)P[F]=0}function b(P){R(P,0)}function R(P,F){let H=c.newAttributes,Z=c.enabledAttributes,U=c.attributeDivisors;H[P]=1,Z[P]===0&&(i.enableVertexAttribArray(P),Z[P]=1),U[P]!==F&&((n.isWebGL2?i:t.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](P,F),U[P]=F)}function w(){let P=c.newAttributes,F=c.enabledAttributes;for(let H=0,Z=F.length;H<Z;H++)F[H]!==P[H]&&(i.disableVertexAttribArray(H),F[H]=0)}function A(P,F,H,Z,U,D,K){K===!0?i.vertexAttribIPointer(P,F,H,U,D):i.vertexAttribPointer(P,F,H,Z,U,D)}function W(P,F,H,Z){if(n.isWebGL2===!1&&(P.isInstancedMesh||Z.isInstancedBufferGeometry)&&t.get("ANGLE_instanced_arrays")===null)return;_();let U=Z.attributes,D=H.getAttributes(),K=F.defaultAttributeValues;for(let tt in D){let nt=D[tt];if(nt.location>=0){let B=U[tt];if(B===void 0&&(tt==="instanceMatrix"&&P.instanceMatrix&&(B=P.instanceMatrix),tt==="instanceColor"&&P.instanceColor&&(B=P.instanceColor)),B!==void 0){let Q=B.normalized,ht=B.itemSize,I=e.get(B);if(I===void 0)continue;let X=I.buffer,lt=I.type,ft=I.bytesPerElement,bt=n.isWebGL2===!0&&(lt===i.INT||lt===i.UNSIGNED_INT||B.gpuType===A0);if(B.isInterleavedBufferAttribute){let Kt=B.data,z=Kt.stride,tn=B.offset;if(Kt.isInstancedInterleavedBuffer){for(let Et=0;Et<nt.locationSize;Et++)R(nt.location+Et,Kt.meshPerAttribute);P.isInstancedMesh!==!0&&Z._maxInstanceCount===void 0&&(Z._maxInstanceCount=Kt.meshPerAttribute*Kt.count)}else for(let Et=0;Et<nt.locationSize;Et++)b(nt.location+Et);i.bindBuffer(i.ARRAY_BUFFER,X);for(let Et=0;Et<nt.locationSize;Et++)A(nt.location+Et,ht/nt.locationSize,lt,Q,z*ft,(tn+ht/nt.locationSize*Et)*ft,bt)}else{if(B.isInstancedBufferAttribute){for(let Kt=0;Kt<nt.locationSize;Kt++)R(nt.location+Kt,B.meshPerAttribute);P.isInstancedMesh!==!0&&Z._maxInstanceCount===void 0&&(Z._maxInstanceCount=B.meshPerAttribute*B.count)}else for(let Kt=0;Kt<nt.locationSize;Kt++)b(nt.location+Kt);i.bindBuffer(i.ARRAY_BUFFER,X);for(let Kt=0;Kt<nt.locationSize;Kt++)A(nt.location+Kt,ht/nt.locationSize,lt,Q,ht*ft,ht/nt.locationSize*Kt*ft,bt)}}else if(K!==void 0){let Q=K[tt];if(Q!==void 0)switch(Q.length){case 2:i.vertexAttrib2fv(nt.location,Q);break;case 3:i.vertexAttrib3fv(nt.location,Q);break;case 4:i.vertexAttrib4fv(nt.location,Q);break;default:i.vertexAttrib1fv(nt.location,Q)}}}}w()}function v(){j();for(let P in o){let F=o[P];for(let H in F){let Z=F[H];for(let U in Z)y(Z[U].object),delete Z[U];delete F[H]}delete o[P]}}function T(P){if(o[P.id]===void 0)return;let F=o[P.id];for(let H in F){let Z=F[H];for(let U in Z)y(Z[U].object),delete Z[U];delete F[H]}delete o[P.id]}function O(P){for(let F in o){let H=o[F];if(H[P.id]===void 0)continue;let Z=H[P.id];for(let U in Z)y(Z[U].object),delete Z[U];delete H[P.id]}}function j(){J(),h=!0,c!==l&&(c=l,p(c.object))}function J(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:u,reset:j,resetDefaultState:J,dispose:v,releaseStatesOfGeometry:T,releaseStatesOfProgram:O,initAttributes:_,enableAttribute:b,disableUnusedAttributes:w}}function O2(i,t,e,n){let s=n.isWebGL2,r;function a(h){r=h}function o(h,u){i.drawArrays(r,h,u),e.update(u,r,1)}function l(h,u,f){if(f===0)return;let p,y;if(s)p=i,y="drawArraysInstanced";else if(p=t.get("ANGLE_instanced_arrays"),y="drawArraysInstancedANGLE",p===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}p[y](r,h,u,f),e.update(u,r,f)}function c(h,u,f){if(f===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let y=0;y<f;y++)this.render(h[y],u[y]);else{p.multiDrawArraysWEBGL(r,h,0,u,0,f);let y=0;for(let g=0;g<f;g++)y+=u[g];e.update(y,r,1)}}this.setMode=a,this.render=o,this.renderInstances=l,this.renderMultiDraw=c}function N2(i,t,e){let n;function s(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let A=t.get("EXT_texture_filter_anisotropic");n=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let a=typeof WebGL2RenderingContext<"u"&&i.constructor.name==="WebGL2RenderingContext",o=e.precision!==void 0?e.precision:"highp",l=r(o);l!==o&&(console.warn("THREE.WebGLRenderer:",o,"not supported, using",l,"instead."),o=l);let c=a||t.has("WEBGL_draw_buffers"),h=e.logarithmicDepthBuffer===!0,u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),f=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_TEXTURE_SIZE),y=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),d=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),m=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),_=f>0,b=a||t.has("OES_texture_float"),R=_&&b,w=a?i.getParameter(i.MAX_SAMPLES):0;return{isWebGL2:a,drawBuffers:c,getMaxAnisotropy:s,getMaxPrecision:r,precision:o,logarithmicDepthBuffer:h,maxTextures:u,maxVertexTextures:f,maxTextureSize:p,maxCubemapSize:y,maxAttributes:g,maxVertexUniforms:d,maxVaryings:m,maxFragmentUniforms:x,vertexTextures:_,floatFragmentTextures:b,floatVertexTextures:R,maxSamples:w}}function F2(i){let t=this,e=null,n=0,s=!1,r=!1,a=new Sn,o=new qt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let p=u.length!==0||f||n!==0||s;return s=f,n=u.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,p){let y=u.clippingPlanes,g=u.clipIntersection,d=u.clipShadows,m=i.get(u);if(!s||y===null||y.length===0||r&&!d)r?h(null):c();else{let x=r?0:n,_=x*4,b=m.clippingState||null;l.value=b,b=h(y,f,_,p);for(let R=0;R!==_;++R)b[R]=e[R];m.clippingState=b,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,p,y){let g=u!==null?u.length:0,d=null;if(g!==0){if(d=l.value,y!==!0||d===null){let m=p+g*4,x=f.matrixWorldInverse;o.getNormalMatrix(x),(d===null||d.length<m)&&(d=new Float32Array(m));for(let _=0,b=p;_!==g;++_,b+=4)a.copy(u[_]).applyMatrix4(x,o),a.normal.toArray(d,b),d[b+3]=a.constant}l.value=d,l.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,d}}function B2(i){let t=new WeakMap;function e(a,o){return o===jh?a.mapping=ur:o===Qh&&(a.mapping=dr),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===jh||o===Qh)if(t.has(a)){let l=t.get(a).texture;return e(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new cu(l.height/2);return c.fromEquirectangularTexture(i,a),t.set(a,c),a.addEventListener("dispose",s),e(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var hu=class extends sl{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},rr=4,qp=[.125,.215,.35,.446,.526,.582],hs=20,zh=new hu,Yp=new Nt,Vh=null,Gh=0,$h=0,ls=(1+Math.sqrt(5))/2,Qs=1/ls,Kp=[new C(1,1,1),new C(-1,1,1),new C(1,1,-1),new C(-1,1,-1),new C(0,ls,Qs),new C(0,ls,-Qs),new C(Qs,0,ls),new C(-Qs,0,ls),new C(ls,Qs,0),new C(-ls,Qs,0)],ol=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){Vh=this._renderer.getRenderTarget(),Gh=this._renderer.getActiveCubeFace(),$h=this._renderer.getActiveMipmapLevel(),this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=jp(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Jp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Vh,Gh,$h),t.scissorTest=!1,Do(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ur||t.mapping===dr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Vh=this._renderer.getRenderTarget(),Gh=this._renderer.getActiveCubeFace(),$h=this._renderer.getActiveMipmapLevel();let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:un,minFilter:un,generateMipmaps:!1,type:ha,format:Bn,colorSpace:Ve,depthBuffer:!1},s=Zp(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Zp(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=H2(r)),this._blurMaterial=z2(r,t,e)}return s}_compileMaterial(t){let e=new ee(this._lodPlanes[0],t);this._renderer.compile(e,zh)}_sceneToCubeUV(t,e,n,s){let o=new on(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,f=h.toneMapping;h.getClearColor(Yp),h.toneMapping=ki,h.autoClear=!1;let p=new di({name:"PMREM.Background",side:pn,depthWrite:!1,depthTest:!1}),y=new ee(new da,p),g=!1,d=t.background;d?d.isColor&&(p.color.copy(d),t.background=null,g=!0):(p.color.copy(Yp),g=!0);for(let m=0;m<6;m++){let x=m%3;x===0?(o.up.set(0,l[m],0),o.lookAt(c[m],0,0)):x===1?(o.up.set(0,0,l[m]),o.lookAt(0,c[m],0)):(o.up.set(0,l[m],0),o.lookAt(0,0,c[m]));let _=this._cubeSize;Do(s,x*_,m>2?_:0,_,_),h.setRenderTarget(s),g&&h.render(y,o),h.render(t,o)}y.geometry.dispose(),y.material.dispose(),h.toneMapping=f,h.autoClear=u,t.background=d}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===ur||t.mapping===dr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=jp()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Jp());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new ee(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;Do(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,zh)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){let r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=Kp[(s-1)%Kp.length];this._blur(t,s-1,s,r,a)}e.autoClear=n}_blur(t,e,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new ee(this._lodPlanes[s],c),f=c.uniforms,p=this._sizeLods[n]-1,y=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*hs-1),g=r/y,d=isFinite(r)?1+Math.floor(h*g):hs;d>hs&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${d} samples when the maximum is set to ${hs}`);let m=[],x=0;for(let A=0;A<hs;++A){let W=A/g,v=Math.exp(-W*W/2);m.push(v),A===0?x+=v:A<d&&(x+=2*v)}for(let A=0;A<m.length;A++)m[A]=m[A]/x;f.envMap.value=t.texture,f.samples.value=d,f.weights.value=m,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:_}=this;f.dTheta.value=y,f.mipInt.value=_-n;let b=this._sizeLods[s],R=3*b*(s>_-rr?s-_+rr:0),w=4*(this._cubeSize-b);Do(e,R,w,3*b,2*b),l.setRenderTarget(e),l.render(u,zh)}};function H2(i){let t=[],e=[],n=[],s=i,r=i-rr+1+qp.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>i-rr?l=qp[a-i+rr-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],p=6,y=6,g=3,d=2,m=1,x=new Float32Array(g*y*p),_=new Float32Array(d*y*p),b=new Float32Array(m*y*p);for(let w=0;w<p;w++){let A=w%3*2/3-1,W=w>2?0:-1,v=[A,W,0,A+2/3,W,0,A+2/3,W+1,0,A,W,0,A+2/3,W+1,0,A,W+1,0];x.set(v,g*y*w),_.set(f,d*y*w);let T=[w,w,w,w,w,w];b.set(T,m*y*w)}let R=new yn;R.setAttribute("position",new mn(x,g)),R.setAttribute("uv",new mn(_,d)),R.setAttribute("faceIndex",new mn(b,m)),t.push(R),s>rr&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Zp(i,t,e){let n=new ci(i,t,e);return n.texture.mapping=gl,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Do(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function z2(i,t,e){let n=new Float32Array(hs),s=new C(0,1,0);return new _e({name:"SphericalGaussianBlur",defines:{n:hs,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Wu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Di,depthTest:!1,depthWrite:!1})}function Jp(){return new _e({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Wu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Di,depthTest:!1,depthWrite:!1})}function jp(){return new _e({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Wu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Di,depthTest:!1,depthWrite:!1})}function Wu(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function V2(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===jh||l===Qh,h=l===ur||l===dr;if(c||h)if(o.isRenderTargetTexture&&o.needsPMREMUpdate===!0){o.needsPMREMUpdate=!1;let u=t.get(o);return e===null&&(e=new ol(i)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),t.set(o,u),u.texture}else{if(t.has(o))return t.get(o).texture;{let u=o.image;if(c&&u&&u.height>0||h&&u&&s(u)){e===null&&(e=new ol(i));let f=c?e.fromEquirectangular(o):e.fromCubemap(o);return t.set(o,f),o.addEventListener("dispose",r),f.texture}else return null}}}return o}function s(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function G2(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(n){n.isWebGL2?(e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance")):(e("WEBGL_depth_texture"),e("OES_texture_float"),e("OES_texture_half_float"),e("OES_texture_half_float_linear"),e("OES_standard_derivatives"),e("OES_element_index_uint"),e("OES_vertex_array_object"),e("ANGLE_instanced_arrays")),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture")},get:function(n){let s=e(n);return s===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function $2(i,t,e,n){let s={},r=new WeakMap;function a(u){let f=u.target;f.index!==null&&t.remove(f.index);for(let y in f.attributes)t.remove(f.attributes[y]);for(let y in f.morphAttributes){let g=f.morphAttributes[y];for(let d=0,m=g.length;d<m;d++)t.remove(g[d])}f.removeEventListener("dispose",a),delete s[f.id];let p=r.get(f);p&&(t.remove(p),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function o(u,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,e.memory.geometries++),f}function l(u){let f=u.attributes;for(let y in f)t.update(f[y],i.ARRAY_BUFFER);let p=u.morphAttributes;for(let y in p){let g=p[y];for(let d=0,m=g.length;d<m;d++)t.update(g[d],i.ARRAY_BUFFER)}}function c(u){let f=[],p=u.index,y=u.attributes.position,g=0;if(p!==null){let x=p.array;g=p.version;for(let _=0,b=x.length;_<b;_+=3){let R=x[_+0],w=x[_+1],A=x[_+2];f.push(R,w,w,A,A,R)}}else if(y!==void 0){let x=y.array;g=y.version;for(let _=0,b=x.length/3-1;_<b;_+=3){let R=_+0,w=_+1,A=_+2;f.push(R,w,w,A,A,R)}}else return;let d=new(F0(f)?il:nl)(f,1);d.version=g;let m=r.get(u);m&&t.remove(m),r.set(u,d)}function h(u){let f=r.get(u);if(f){let p=u.index;p!==null&&f.version<p.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function W2(i,t,e,n){let s=n.isWebGL2,r;function a(p){r=p}let o,l;function c(p){o=p.type,l=p.bytesPerElement}function h(p,y){i.drawElements(r,y,o,p*l),e.update(y,r,1)}function u(p,y,g){if(g===0)return;let d,m;if(s)d=i,m="drawElementsInstanced";else if(d=t.get("ANGLE_instanced_arrays"),m="drawElementsInstancedANGLE",d===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}d[m](r,y,o,p*l,g),e.update(y,r,g)}function f(p,y,g){if(g===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let m=0;m<g;m++)this.render(p[m]/l,y[m]);else{d.multiDrawElementsWEBGL(r,y,0,o,p,0,g);let m=0;for(let x=0;x<g;x++)m+=y[x];e.update(m,r,1)}}this.setMode=a,this.setIndex=c,this.render=h,this.renderInstances=u,this.renderMultiDraw=f}function X2(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function q2(i,t){return i[0]-t[0]}function Y2(i,t){return Math.abs(t[1])-Math.abs(i[1])}function K2(i,t,e){let n={},s=new Float32Array(8),r=new WeakMap,a=new te,o=[];for(let c=0;c<8;c++)o[c]=[c,0];function l(c,h,u){let f=c.morphTargetInfluences;if(t.isWebGL2===!0){let p=h.morphAttributes.position||h.morphAttributes.normal||h.morphAttributes.color,y=p!==void 0?p.length:0,g=r.get(h);if(g===void 0||g.count!==y){let P=function(){j.dispose(),r.delete(h),h.removeEventListener("dispose",P)};g!==void 0&&g.texture.dispose();let x=h.morphAttributes.position!==void 0,_=h.morphAttributes.normal!==void 0,b=h.morphAttributes.color!==void 0,R=h.morphAttributes.position||[],w=h.morphAttributes.normal||[],A=h.morphAttributes.color||[],W=0;x===!0&&(W=1),_===!0&&(W=2),b===!0&&(W=3);let v=h.attributes.position.count*W,T=1;v>t.maxTextureSize&&(T=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let O=new Float32Array(v*T*4*y),j=new Qo(O,v,T,y);j.type=Ui,j.needsUpdate=!0;let J=W*4;for(let F=0;F<y;F++){let H=R[F],Z=w[F],U=A[F],D=v*T*4*F;for(let K=0;K<H.count;K++){let tt=K*J;x===!0&&(a.fromBufferAttribute(H,K),O[D+tt+0]=a.x,O[D+tt+1]=a.y,O[D+tt+2]=a.z,O[D+tt+3]=0),_===!0&&(a.fromBufferAttribute(Z,K),O[D+tt+4]=a.x,O[D+tt+5]=a.y,O[D+tt+6]=a.z,O[D+tt+7]=0),b===!0&&(a.fromBufferAttribute(U,K),O[D+tt+8]=a.x,O[D+tt+9]=a.y,O[D+tt+10]=a.z,O[D+tt+11]=U.itemSize===4?a.w:1)}}g={count:y,texture:j,size:new ct(v,T)},r.set(h,g),h.addEventListener("dispose",P)}let d=0;for(let x=0;x<f.length;x++)d+=f[x];let m=h.morphTargetsRelative?1:1-d;u.getUniforms().setValue(i,"morphTargetBaseInfluence",m),u.getUniforms().setValue(i,"morphTargetInfluences",f),u.getUniforms().setValue(i,"morphTargetsTexture",g.texture,e),u.getUniforms().setValue(i,"morphTargetsTextureSize",g.size)}else{let p=f===void 0?0:f.length,y=n[h.id];if(y===void 0||y.length!==p){y=[];for(let _=0;_<p;_++)y[_]=[_,0];n[h.id]=y}for(let _=0;_<p;_++){let b=y[_];b[0]=_,b[1]=f[_]}y.sort(Y2);for(let _=0;_<8;_++)_<p&&y[_][1]?(o[_][0]=y[_][0],o[_][1]=y[_][1]):(o[_][0]=Number.MAX_SAFE_INTEGER,o[_][1]=0);o.sort(q2);let g=h.morphAttributes.position,d=h.morphAttributes.normal,m=0;for(let _=0;_<8;_++){let b=o[_],R=b[0],w=b[1];R!==Number.MAX_SAFE_INTEGER&&w?(g&&h.getAttribute("morphTarget"+_)!==g[R]&&h.setAttribute("morphTarget"+_,g[R]),d&&h.getAttribute("morphNormal"+_)!==d[R]&&h.setAttribute("morphNormal"+_,d[R]),s[_]=w,m+=w):(g&&h.hasAttribute("morphTarget"+_)===!0&&h.deleteAttribute("morphTarget"+_),d&&h.hasAttribute("morphNormal"+_)===!0&&h.deleteAttribute("morphNormal"+_),s[_]=0)}let x=h.morphTargetsRelative?1:1-m;u.getUniforms().setValue(i,"morphTargetBaseInfluence",x),u.getUniforms().setValue(i,"morphTargetInfluences",s)}}return{update:l}}function Z2(i,t,e,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=t.get(l,h);if(s.get(u)!==c&&(t.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return u}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}var ll=class extends gn{constructor(t,e,n,s,r,a,o,l,c,h){if(h=h!==void 0?h:fs,h!==fs&&h!==fr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===fs&&(n=Li),n===void 0&&h===fr&&(n=ds),super(null,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:We,this.minFilter=l!==void 0?l:We,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},V0=new gn,G0=new ll(1,1);G0.compareFunction=N0;var $0=new Qo,W0=new ou,X0=new rl,Qp=[],t0=[],e0=new Float32Array(16),n0=new Float32Array(9),i0=new Float32Array(4);function xr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Qp[s];if(r===void 0&&(r=new Float32Array(s),Qp[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function ke(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Oe(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function xl(i,t){let e=t0[t];e===void 0&&(e=new Int32Array(t),t0[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function J2(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function j2(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ke(e,t))return;i.uniform2fv(this.addr,t),Oe(e,t)}}function Q2(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ke(e,t))return;i.uniform3fv(this.addr,t),Oe(e,t)}}function tb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ke(e,t))return;i.uniform4fv(this.addr,t),Oe(e,t)}}function eb(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ke(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Oe(e,t)}else{if(ke(e,n))return;i0.set(n),i.uniformMatrix2fv(this.addr,!1,i0),Oe(e,n)}}function nb(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ke(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Oe(e,t)}else{if(ke(e,n))return;n0.set(n),i.uniformMatrix3fv(this.addr,!1,n0),Oe(e,n)}}function ib(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ke(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Oe(e,t)}else{if(ke(e,n))return;e0.set(n),i.uniformMatrix4fv(this.addr,!1,e0),Oe(e,n)}}function sb(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function rb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ke(e,t))return;i.uniform2iv(this.addr,t),Oe(e,t)}}function ab(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ke(e,t))return;i.uniform3iv(this.addr,t),Oe(e,t)}}function ob(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ke(e,t))return;i.uniform4iv(this.addr,t),Oe(e,t)}}function lb(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function cb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ke(e,t))return;i.uniform2uiv(this.addr,t),Oe(e,t)}}function hb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ke(e,t))return;i.uniform3uiv(this.addr,t),Oe(e,t)}}function ub(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ke(e,t))return;i.uniform4uiv(this.addr,t),Oe(e,t)}}function db(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r=this.type===i.SAMPLER_2D_SHADOW?G0:V0;e.setTexture2D(t||r,s)}function fb(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||W0,s)}function pb(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||X0,s)}function mb(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||$0,s)}function gb(i){switch(i){case 5126:return J2;case 35664:return j2;case 35665:return Q2;case 35666:return tb;case 35674:return eb;case 35675:return nb;case 35676:return ib;case 5124:case 35670:return sb;case 35667:case 35671:return rb;case 35668:case 35672:return ab;case 35669:case 35673:return ob;case 5125:return lb;case 36294:return cb;case 36295:return hb;case 36296:return ub;case 35678:case 36198:case 36298:case 36306:case 35682:return db;case 35679:case 36299:case 36307:return fb;case 35680:case 36300:case 36308:case 36293:return pb;case 36289:case 36303:case 36311:case 36292:return mb}}function yb(i,t){i.uniform1fv(this.addr,t)}function _b(i,t){let e=xr(t,this.size,2);i.uniform2fv(this.addr,e)}function xb(i,t){let e=xr(t,this.size,3);i.uniform3fv(this.addr,e)}function vb(i,t){let e=xr(t,this.size,4);i.uniform4fv(this.addr,e)}function bb(i,t){let e=xr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Mb(i,t){let e=xr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function wb(i,t){let e=xr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Sb(i,t){i.uniform1iv(this.addr,t)}function Tb(i,t){i.uniform2iv(this.addr,t)}function Eb(i,t){i.uniform3iv(this.addr,t)}function Ab(i,t){i.uniform4iv(this.addr,t)}function Rb(i,t){i.uniform1uiv(this.addr,t)}function Cb(i,t){i.uniform2uiv(this.addr,t)}function Pb(i,t){i.uniform3uiv(this.addr,t)}function Ib(i,t){i.uniform4uiv(this.addr,t)}function Lb(i,t,e){let n=this.cache,s=t.length,r=xl(e,s);ke(n,r)||(i.uniform1iv(this.addr,r),Oe(n,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||V0,r[a])}function Ub(i,t,e){let n=this.cache,s=t.length,r=xl(e,s);ke(n,r)||(i.uniform1iv(this.addr,r),Oe(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||W0,r[a])}function Db(i,t,e){let n=this.cache,s=t.length,r=xl(e,s);ke(n,r)||(i.uniform1iv(this.addr,r),Oe(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||X0,r[a])}function kb(i,t,e){let n=this.cache,s=t.length,r=xl(e,s);ke(n,r)||(i.uniform1iv(this.addr,r),Oe(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||$0,r[a])}function Ob(i){switch(i){case 5126:return yb;case 35664:return _b;case 35665:return xb;case 35666:return vb;case 35674:return bb;case 35675:return Mb;case 35676:return wb;case 5124:case 35670:return Sb;case 35667:case 35671:return Tb;case 35668:case 35672:return Eb;case 35669:case 35673:return Ab;case 5125:return Rb;case 36294:return Cb;case 36295:return Pb;case 36296:return Ib;case 35678:case 36198:case 36298:case 36306:case 35682:return Lb;case 35679:case 36299:case 36307:return Ub;case 35680:case 36300:case 36308:case 36293:return Db;case 36289:case 36303:case 36311:case 36292:return kb}}var uu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=gb(e.type)}},du=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Ob(e.type)}},fu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},Wh=/(\w+)(\])?(\[|\.)?/g;function s0(i,t){i.seq.push(t),i.map[t.id]=t}function Nb(i,t,e){let n=i.name,s=n.length;for(Wh.lastIndex=0;;){let r=Wh.exec(n),a=Wh.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){s0(e,c===void 0?new uu(o,i,t):new du(o,i,t));break}else{let u=e.map[o];u===void 0&&(u=new fu(o),s0(e,u)),e=u}}}var hr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);Nb(r,a,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function r0(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var Fb=37297,Bb=0;function Hb(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}function zb(i){let t=se.getPrimaries(se.workingColorSpace),e=se.getPrimaries(i),n;switch(t===e?n="":t===Yo&&e===qo?n="LinearDisplayP3ToLinearSRGB":t===qo&&e===Yo&&(n="LinearSRGBToLinearDisplayP3"),i){case Ve:case yl:return[n,"LinearTransferOETF"];case Ae:case $u:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",i),[n,"LinearTransferOETF"]}}function a0(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+Hb(i.getShaderSource(t),a)}else return s}function Vb(i,t){let e=zb(t);return`vec4 ${i}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function Gb(i,t){let e;switch(t){case a_:e="Linear";break;case o_:e="Reinhard";break;case l_:e="OptimizedCineon";break;case c_:e="ACESFilmic";break;case u_:e="AgX";break;case h_:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function $b(i){return[i.extensionDerivatives||i.envMapCubeUVHeight||i.bumpMap||i.normalMapTangentSpace||i.clearcoatNormalMap||i.flatShading||i.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(i.extensionFragDepth||i.logarithmicDepthBuffer)&&i.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",i.extensionDrawBuffers&&i.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(i.extensionShaderTextureLOD||i.envMap||i.transmission)&&i.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(ar).join(`
`)}function Wb(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(ar).join(`
`)}function Xb(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function qb(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function ar(i){return i!==""}function o0(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function l0(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Yb=/^[ \t]*#include +<([\w\d./]+)>/gm;function pu(i){return i.replace(Yb,Zb)}var Kb=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function Zb(i,t){let e=zt[t];if(e===void 0){let n=Kb.get(t);if(n!==void 0)e=zt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return pu(e)}var Jb=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function c0(i){return i.replace(Jb,jb)}function jb(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function h0(i){let t="precision "+i.precision+` float;
precision `+i.precision+" int;";return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Qb(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===S0?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Dy?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===ri&&(t="SHADOWMAP_TYPE_VSM"),t}function tM(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case ur:case dr:t="ENVMAP_TYPE_CUBE";break;case gl:t="ENVMAP_TYPE_CUBE_UV";break}return t}function eM(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case dr:t="ENVMAP_MODE_REFRACTION";break}return t}function nM(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case T0:t="ENVMAP_BLENDING_MULTIPLY";break;case s_:t="ENVMAP_BLENDING_MIX";break;case r_:t="ENVMAP_BLENDING_ADD";break}return t}function iM(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function sM(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=Qb(e),c=tM(e),h=eM(e),u=nM(e),f=iM(e),p=e.isWebGL2?"":$b(e),y=Wb(e),g=Xb(r),d=s.createProgram(),m,x,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ar).join(`
`),m.length>0&&(m+=`
`),x=[p,"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ar).join(`
`),x.length>0&&(x+=`
`)):(m=[h0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors&&e.isWebGL2?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ar).join(`
`),x=[p,h0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ki?"#define TONE_MAPPING":"",e.toneMapping!==ki?zt.tonemapping_pars_fragment:"",e.toneMapping!==ki?Gb("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",zt.colorspace_pars_fragment,Vb("linearToOutputTexel",e.outputColorSpace),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ar).join(`
`)),a=pu(a),a=o0(a,e),a=l0(a,e),o=pu(o),o=o0(o,e),o=l0(o,e),a=c0(a),o=c0(o),e.isWebGL2&&e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,m=[y,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,x=["precision mediump sampler2DArray;","#define varying in",e.glslVersion===Cp?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Cp?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);let b=_+m+a,R=_+x+o,w=r0(s,s.VERTEX_SHADER,b),A=r0(s,s.FRAGMENT_SHADER,R);s.attachShader(d,w),s.attachShader(d,A),e.index0AttributeName!==void 0?s.bindAttribLocation(d,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(d,0,"position"),s.linkProgram(d);function W(j){if(i.debug.checkShaderErrors){let J=s.getProgramInfoLog(d).trim(),P=s.getShaderInfoLog(w).trim(),F=s.getShaderInfoLog(A).trim(),H=!0,Z=!0;if(s.getProgramParameter(d,s.LINK_STATUS)===!1)if(H=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,d,w,A);else{let U=a0(s,w,"vertex"),D=a0(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(d,s.VALIDATE_STATUS)+`

Program Info Log: `+J+`
`+U+`
`+D)}else J!==""?console.warn("THREE.WebGLProgram: Program Info Log:",J):(P===""||F==="")&&(Z=!1);Z&&(j.diagnostics={runnable:H,programLog:J,vertexShader:{log:P,prefix:m},fragmentShader:{log:F,prefix:x}})}s.deleteShader(w),s.deleteShader(A),v=new hr(s,d),T=qb(s,d)}let v;this.getUniforms=function(){return v===void 0&&W(this),v};let T;this.getAttributes=function(){return T===void 0&&W(this),T};let O=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return O===!1&&(O=s.getProgramParameter(d,Fb)),O},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(d),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Bb++,this.cacheKey=t,this.usedTimes=1,this.program=d,this.vertexShader=w,this.fragmentShader=A,this}var rM=0,mu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new gu(t),e.set(t,n)),n}},gu=class{constructor(t){this.id=rM++,this.code=t,this.usedTimes=0}};function aM(i,t,e,n,s,r,a){let o=new ua,l=new mu,c=[],h=s.isWebGL2,u=s.logarithmicDepthBuffer,f=s.vertexTextures,p=s.precision,y={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(v){return v===0?"uv":`uv${v}`}function d(v,T,O,j,J){let P=j.fog,F=J.geometry,H=v.isMeshStandardMaterial?j.environment:null,Z=(v.isMeshStandardMaterial?e:t).get(v.envMap||H),U=Z&&Z.mapping===gl?Z.image.height:null,D=y[v.type];v.precision!==null&&(p=s.getMaxPrecision(v.precision),p!==v.precision&&console.warn("THREE.WebGLProgram.getParameters:",v.precision,"not supported, using",p,"instead."));let K=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,tt=K!==void 0?K.length:0,nt=0;F.morphAttributes.position!==void 0&&(nt=1),F.morphAttributes.normal!==void 0&&(nt=2),F.morphAttributes.color!==void 0&&(nt=3);let B,Q,ht,I;if(D){let en=qn[D];B=en.vertexShader,Q=en.fragmentShader}else B=v.vertexShader,Q=v.fragmentShader,l.update(v),ht=l.getVertexShaderID(v),I=l.getFragmentShaderID(v);let X=i.getRenderTarget(),lt=J.isInstancedMesh===!0,ft=J.isBatchedMesh===!0,bt=!!v.map,Kt=!!v.matcap,z=!!Z,tn=!!v.aoMap,Et=!!v.lightMap,kt=!!v.bumpMap,Mt=!!v.normalMap,be=!!v.displacementMap,Vt=!!v.emissiveMap,E=!!v.metalnessMap,M=!!v.roughnessMap,G=v.anisotropy>0,rt=v.clearcoat>0,st=v.iridescence>0,at=v.sheen>0,wt=v.transmission>0,gt=G&&!!v.anisotropyMap,xt=rt&&!!v.clearcoatMap,Pt=rt&&!!v.clearcoatNormalMap,Gt=rt&&!!v.clearcoatRoughnessMap,it=st&&!!v.iridescenceMap,ie=st&&!!v.iridescenceThicknessMap,Yt=at&&!!v.sheenColorMap,Dt=at&&!!v.sheenRoughnessMap,Tt=!!v.specularMap,vt=!!v.specularColorMap,Ht=!!v.specularIntensityMap,ne=wt&&!!v.transmissionMap,Te=wt&&!!v.thicknessMap,Wt=!!v.gradientMap,ut=!!v.alphaMap,L=v.alphaTest>0,pt=!!v.alphaHash,mt=!!v.extensions,It=!!F.attributes.uv1,At=!!F.attributes.uv2,he=!!F.attributes.uv3,ue=ki;return v.toneMapped&&(X===null||X.isXRRenderTarget===!0)&&(ue=i.toneMapping),{isWebGL2:h,shaderID:D,shaderType:v.type,shaderName:v.name,vertexShader:B,fragmentShader:Q,defines:v.defines,customVertexShaderID:ht,customFragmentShaderID:I,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:p,batching:ft,instancing:lt,instancingColor:lt&&J.instanceColor!==null,supportsVertexTextures:f,outputColorSpace:X===null?i.outputColorSpace:X.isXRRenderTarget===!0?X.texture.colorSpace:Ve,map:bt,matcap:Kt,envMap:z,envMapMode:z&&Z.mapping,envMapCubeUVHeight:U,aoMap:tn,lightMap:Et,bumpMap:kt,normalMap:Mt,displacementMap:f&&be,emissiveMap:Vt,normalMapObjectSpace:Mt&&v.normalMapType===S_,normalMapTangentSpace:Mt&&v.normalMapType===w_,metalnessMap:E,roughnessMap:M,anisotropy:G,anisotropyMap:gt,clearcoat:rt,clearcoatMap:xt,clearcoatNormalMap:Pt,clearcoatRoughnessMap:Gt,iridescence:st,iridescenceMap:it,iridescenceThicknessMap:ie,sheen:at,sheenColorMap:Yt,sheenRoughnessMap:Dt,specularMap:Tt,specularColorMap:vt,specularIntensityMap:Ht,transmission:wt,transmissionMap:ne,thicknessMap:Te,gradientMap:Wt,opaque:v.transparent===!1&&v.blending===lr,alphaMap:ut,alphaTest:L,alphaHash:pt,combine:v.combine,mapUv:bt&&g(v.map.channel),aoMapUv:tn&&g(v.aoMap.channel),lightMapUv:Et&&g(v.lightMap.channel),bumpMapUv:kt&&g(v.bumpMap.channel),normalMapUv:Mt&&g(v.normalMap.channel),displacementMapUv:be&&g(v.displacementMap.channel),emissiveMapUv:Vt&&g(v.emissiveMap.channel),metalnessMapUv:E&&g(v.metalnessMap.channel),roughnessMapUv:M&&g(v.roughnessMap.channel),anisotropyMapUv:gt&&g(v.anisotropyMap.channel),clearcoatMapUv:xt&&g(v.clearcoatMap.channel),clearcoatNormalMapUv:Pt&&g(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Gt&&g(v.clearcoatRoughnessMap.channel),iridescenceMapUv:it&&g(v.iridescenceMap.channel),iridescenceThicknessMapUv:ie&&g(v.iridescenceThicknessMap.channel),sheenColorMapUv:Yt&&g(v.sheenColorMap.channel),sheenRoughnessMapUv:Dt&&g(v.sheenRoughnessMap.channel),specularMapUv:Tt&&g(v.specularMap.channel),specularColorMapUv:vt&&g(v.specularColorMap.channel),specularIntensityMapUv:Ht&&g(v.specularIntensityMap.channel),transmissionMapUv:ne&&g(v.transmissionMap.channel),thicknessMapUv:Te&&g(v.thicknessMap.channel),alphaMapUv:ut&&g(v.alphaMap.channel),vertexTangents:!!F.attributes.tangent&&(Mt||G),vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,vertexUv1s:It,vertexUv2s:At,vertexUv3s:he,pointsUvs:J.isPoints===!0&&!!F.attributes.uv&&(bt||ut),fog:!!P,useFog:v.fog===!0,fogExp2:P&&P.isFogExp2,flatShading:v.flatShading===!0,sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:u,skinning:J.isSkinnedMesh===!0,morphTargets:F.morphAttributes.position!==void 0,morphNormals:F.morphAttributes.normal!==void 0,morphColors:F.morphAttributes.color!==void 0,morphTargetsCount:tt,morphTextureStride:nt,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:v.dithering,shadowMapEnabled:i.shadowMap.enabled&&O.length>0,shadowMapType:i.shadowMap.type,toneMapping:ue,useLegacyLights:i._useLegacyLights,decodeVideoTexture:bt&&v.map.isVideoTexture===!0&&se.getTransfer(v.map.colorSpace)===pe,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===De,flipSided:v.side===pn,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionDerivatives:mt&&v.extensions.derivatives===!0,extensionFragDepth:mt&&v.extensions.fragDepth===!0,extensionDrawBuffers:mt&&v.extensions.drawBuffers===!0,extensionShaderTextureLOD:mt&&v.extensions.shaderTextureLOD===!0,extensionClipCullDistance:mt&&v.extensions.clipCullDistance&&n.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:h||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:h||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:h||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()}}function m(v){let T=[];if(v.shaderID?T.push(v.shaderID):(T.push(v.customVertexShaderID),T.push(v.customFragmentShaderID)),v.defines!==void 0)for(let O in v.defines)T.push(O),T.push(v.defines[O]);return v.isRawShaderMaterial===!1&&(x(T,v),_(T,v),T.push(i.outputColorSpace)),T.push(v.customProgramCacheKey),T.join()}function x(v,T){v.push(T.precision),v.push(T.outputColorSpace),v.push(T.envMapMode),v.push(T.envMapCubeUVHeight),v.push(T.mapUv),v.push(T.alphaMapUv),v.push(T.lightMapUv),v.push(T.aoMapUv),v.push(T.bumpMapUv),v.push(T.normalMapUv),v.push(T.displacementMapUv),v.push(T.emissiveMapUv),v.push(T.metalnessMapUv),v.push(T.roughnessMapUv),v.push(T.anisotropyMapUv),v.push(T.clearcoatMapUv),v.push(T.clearcoatNormalMapUv),v.push(T.clearcoatRoughnessMapUv),v.push(T.iridescenceMapUv),v.push(T.iridescenceThicknessMapUv),v.push(T.sheenColorMapUv),v.push(T.sheenRoughnessMapUv),v.push(T.specularMapUv),v.push(T.specularColorMapUv),v.push(T.specularIntensityMapUv),v.push(T.transmissionMapUv),v.push(T.thicknessMapUv),v.push(T.combine),v.push(T.fogExp2),v.push(T.sizeAttenuation),v.push(T.morphTargetsCount),v.push(T.morphAttributeCount),v.push(T.numDirLights),v.push(T.numPointLights),v.push(T.numSpotLights),v.push(T.numSpotLightMaps),v.push(T.numHemiLights),v.push(T.numRectAreaLights),v.push(T.numDirLightShadows),v.push(T.numPointLightShadows),v.push(T.numSpotLightShadows),v.push(T.numSpotLightShadowsWithMaps),v.push(T.numLightProbes),v.push(T.shadowMapType),v.push(T.toneMapping),v.push(T.numClippingPlanes),v.push(T.numClipIntersection),v.push(T.depthPacking)}function _(v,T){o.disableAll(),T.isWebGL2&&o.enable(0),T.supportsVertexTextures&&o.enable(1),T.instancing&&o.enable(2),T.instancingColor&&o.enable(3),T.matcap&&o.enable(4),T.envMap&&o.enable(5),T.normalMapObjectSpace&&o.enable(6),T.normalMapTangentSpace&&o.enable(7),T.clearcoat&&o.enable(8),T.iridescence&&o.enable(9),T.alphaTest&&o.enable(10),T.vertexColors&&o.enable(11),T.vertexAlphas&&o.enable(12),T.vertexUv1s&&o.enable(13),T.vertexUv2s&&o.enable(14),T.vertexUv3s&&o.enable(15),T.vertexTangents&&o.enable(16),T.anisotropy&&o.enable(17),T.alphaHash&&o.enable(18),T.batching&&o.enable(19),v.push(o.mask),o.disableAll(),T.fog&&o.enable(0),T.useFog&&o.enable(1),T.flatShading&&o.enable(2),T.logarithmicDepthBuffer&&o.enable(3),T.skinning&&o.enable(4),T.morphTargets&&o.enable(5),T.morphNormals&&o.enable(6),T.morphColors&&o.enable(7),T.premultipliedAlpha&&o.enable(8),T.shadowMapEnabled&&o.enable(9),T.useLegacyLights&&o.enable(10),T.doubleSided&&o.enable(11),T.flipSided&&o.enable(12),T.useDepthPacking&&o.enable(13),T.dithering&&o.enable(14),T.transmission&&o.enable(15),T.sheen&&o.enable(16),T.opaque&&o.enable(17),T.pointsUvs&&o.enable(18),T.decodeVideoTexture&&o.enable(19),v.push(o.mask)}function b(v){let T=y[v.type],O;if(T){let j=qn[T];O=K_.clone(j.uniforms)}else O=v.uniforms;return O}function R(v,T){let O;for(let j=0,J=c.length;j<J;j++){let P=c[j];if(P.cacheKey===T){O=P,++O.usedTimes;break}}return O===void 0&&(O=new sM(i,T,v,r),c.push(O)),O}function w(v){if(--v.usedTimes===0){let T=c.indexOf(v);c[T]=c[c.length-1],c.pop(),v.destroy()}}function A(v){l.remove(v)}function W(){l.dispose()}return{getParameters:d,getProgramCacheKey:m,getUniforms:b,acquireProgram:R,releaseProgram:w,releaseShaderCache:A,programs:c,dispose:W}}function oM(){let i=new WeakMap;function t(r){let a=i.get(r);return a===void 0&&(a={},i.set(r,a)),a}function e(r){i.delete(r)}function n(r,a,o){i.get(r)[a]=o}function s(){i=new WeakMap}return{get:t,remove:e,update:n,dispose:s}}function lM(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function u0(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function d0(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(u,f,p,y,g,d){let m=i[t];return m===void 0?(m={id:u.id,object:u,geometry:f,material:p,groupOrder:y,renderOrder:u.renderOrder,z:g,group:d},i[t]=m):(m.id=u.id,m.object=u,m.geometry=f,m.material=p,m.groupOrder=y,m.renderOrder=u.renderOrder,m.z=g,m.group=d),t++,m}function o(u,f,p,y,g,d){let m=a(u,f,p,y,g,d);p.transmission>0?n.push(m):p.transparent===!0?s.push(m):e.push(m)}function l(u,f,p,y,g,d){let m=a(u,f,p,y,g,d);p.transmission>0?n.unshift(m):p.transparent===!0?s.unshift(m):e.unshift(m)}function c(u,f){e.length>1&&e.sort(u||lM),n.length>1&&n.sort(f||u0),s.length>1&&s.sort(f||u0)}function h(){for(let u=t,f=i.length;u<f;u++){let p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function cM(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new d0,i.set(n,[a])):s>=r.length?(a=new d0,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function hM(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new C,color:new Nt};break;case"SpotLight":e={position:new C,direction:new C,color:new Nt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new C,color:new Nt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new C,skyColor:new Nt,groundColor:new Nt};break;case"RectAreaLight":e={color:new Nt,position:new C,halfWidth:new C,halfHeight:new C};break}return i[t.id]=e,e}}}function uM(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct};break;case"SpotLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct};break;case"PointLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var dM=0;function fM(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function pM(i,t){let e=new hM,n=uM(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)s.probe.push(new C);let r=new C,a=new me,o=new me;function l(h,u){let f=0,p=0,y=0;for(let j=0;j<9;j++)s.probe[j].set(0,0,0);let g=0,d=0,m=0,x=0,_=0,b=0,R=0,w=0,A=0,W=0,v=0;h.sort(fM);let T=u===!0?Math.PI:1;for(let j=0,J=h.length;j<J;j++){let P=h[j],F=P.color,H=P.intensity,Z=P.distance,U=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)f+=F.r*H*T,p+=F.g*H*T,y+=F.b*H*T;else if(P.isLightProbe){for(let D=0;D<9;D++)s.probe[D].addScaledVector(P.sh.coefficients[D],H);v++}else if(P.isDirectionalLight){let D=e.get(P);if(D.color.copy(P.color).multiplyScalar(P.intensity*T),P.castShadow){let K=P.shadow,tt=n.get(P);tt.shadowBias=K.bias,tt.shadowNormalBias=K.normalBias,tt.shadowRadius=K.radius,tt.shadowMapSize=K.mapSize,s.directionalShadow[g]=tt,s.directionalShadowMap[g]=U,s.directionalShadowMatrix[g]=P.shadow.matrix,b++}s.directional[g]=D,g++}else if(P.isSpotLight){let D=e.get(P);D.position.setFromMatrixPosition(P.matrixWorld),D.color.copy(F).multiplyScalar(H*T),D.distance=Z,D.coneCos=Math.cos(P.angle),D.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),D.decay=P.decay,s.spot[m]=D;let K=P.shadow;if(P.map&&(s.spotLightMap[A]=P.map,A++,K.updateMatrices(P),P.castShadow&&W++),s.spotLightMatrix[m]=K.matrix,P.castShadow){let tt=n.get(P);tt.shadowBias=K.bias,tt.shadowNormalBias=K.normalBias,tt.shadowRadius=K.radius,tt.shadowMapSize=K.mapSize,s.spotShadow[m]=tt,s.spotShadowMap[m]=U,w++}m++}else if(P.isRectAreaLight){let D=e.get(P);D.color.copy(F).multiplyScalar(H),D.halfWidth.set(P.width*.5,0,0),D.halfHeight.set(0,P.height*.5,0),s.rectArea[x]=D,x++}else if(P.isPointLight){let D=e.get(P);if(D.color.copy(P.color).multiplyScalar(P.intensity*T),D.distance=P.distance,D.decay=P.decay,P.castShadow){let K=P.shadow,tt=n.get(P);tt.shadowBias=K.bias,tt.shadowNormalBias=K.normalBias,tt.shadowRadius=K.radius,tt.shadowMapSize=K.mapSize,tt.shadowCameraNear=K.camera.near,tt.shadowCameraFar=K.camera.far,s.pointShadow[d]=tt,s.pointShadowMap[d]=U,s.pointShadowMatrix[d]=P.shadow.matrix,R++}s.point[d]=D,d++}else if(P.isHemisphereLight){let D=e.get(P);D.skyColor.copy(P.color).multiplyScalar(H*T),D.groundColor.copy(P.groundColor).multiplyScalar(H*T),s.hemi[_]=D,_++}}x>0&&(t.isWebGL2?i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=dt.LTC_FLOAT_1,s.rectAreaLTC2=dt.LTC_FLOAT_2):(s.rectAreaLTC1=dt.LTC_HALF_1,s.rectAreaLTC2=dt.LTC_HALF_2):i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=dt.LTC_FLOAT_1,s.rectAreaLTC2=dt.LTC_FLOAT_2):i.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=dt.LTC_HALF_1,s.rectAreaLTC2=dt.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=f,s.ambient[1]=p,s.ambient[2]=y;let O=s.hash;(O.directionalLength!==g||O.pointLength!==d||O.spotLength!==m||O.rectAreaLength!==x||O.hemiLength!==_||O.numDirectionalShadows!==b||O.numPointShadows!==R||O.numSpotShadows!==w||O.numSpotMaps!==A||O.numLightProbes!==v)&&(s.directional.length=g,s.spot.length=m,s.rectArea.length=x,s.point.length=d,s.hemi.length=_,s.directionalShadow.length=b,s.directionalShadowMap.length=b,s.pointShadow.length=R,s.pointShadowMap.length=R,s.spotShadow.length=w,s.spotShadowMap.length=w,s.directionalShadowMatrix.length=b,s.pointShadowMatrix.length=R,s.spotLightMatrix.length=w+A-W,s.spotLightMap.length=A,s.numSpotLightShadowsWithMaps=W,s.numLightProbes=v,O.directionalLength=g,O.pointLength=d,O.spotLength=m,O.rectAreaLength=x,O.hemiLength=_,O.numDirectionalShadows=b,O.numPointShadows=R,O.numSpotShadows=w,O.numSpotMaps=A,O.numLightProbes=v,s.version=dM++)}function c(h,u){let f=0,p=0,y=0,g=0,d=0,m=u.matrixWorldInverse;for(let x=0,_=h.length;x<_;x++){let b=h[x];if(b.isDirectionalLight){let R=s.directional[f];R.direction.setFromMatrixPosition(b.matrixWorld),r.setFromMatrixPosition(b.target.matrixWorld),R.direction.sub(r),R.direction.transformDirection(m),f++}else if(b.isSpotLight){let R=s.spot[y];R.position.setFromMatrixPosition(b.matrixWorld),R.position.applyMatrix4(m),R.direction.setFromMatrixPosition(b.matrixWorld),r.setFromMatrixPosition(b.target.matrixWorld),R.direction.sub(r),R.direction.transformDirection(m),y++}else if(b.isRectAreaLight){let R=s.rectArea[g];R.position.setFromMatrixPosition(b.matrixWorld),R.position.applyMatrix4(m),o.identity(),a.copy(b.matrixWorld),a.premultiply(m),o.extractRotation(a),R.halfWidth.set(b.width*.5,0,0),R.halfHeight.set(0,b.height*.5,0),R.halfWidth.applyMatrix4(o),R.halfHeight.applyMatrix4(o),g++}else if(b.isPointLight){let R=s.point[p];R.position.setFromMatrixPosition(b.matrixWorld),R.position.applyMatrix4(m),p++}else if(b.isHemisphereLight){let R=s.hemi[d];R.direction.setFromMatrixPosition(b.matrixWorld),R.direction.transformDirection(m),d++}}}return{setup:l,setupView:c,state:s}}function f0(i,t){let e=new pM(i,t),n=[],s=[];function r(){n.length=0,s.length=0}function a(u){n.push(u)}function o(u){s.push(u)}function l(u){e.setup(n,u)}function c(u){e.setupView(n,u)}return{init:r,state:{lightsArray:n,shadowsArray:s,lights:e},setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function mM(i,t){let e=new WeakMap;function n(r,a=0){let o=e.get(r),l;return o===void 0?(l=new f0(i,t),e.set(r,[l])):a>=o.length?(l=new f0(i,t),o.push(l)):l=o[a],l}function s(){e=new WeakMap}return{get:n,dispose:s}}var yu=class extends gs{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=b_,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},_u=class extends gs{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},gM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,yM=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function _M(i,t,e){let n=new al,s=new ct,r=new ct,a=new te,o=new yu({depthPacking:M_}),l=new _u,c={},h=e.maxTextureSize,u={[Ni]:pn,[pn]:Ni,[De]:De},f=new _e({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ct},radius:{value:4}},vertexShader:gM,fragmentShader:yM}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let y=new yn;y.setAttribute("position",new mn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new ee(y,f),d=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=S0;let m=this.type;this.render=function(w,A,W){if(d.enabled===!1||d.autoUpdate===!1&&d.needsUpdate===!1||w.length===0)return;let v=i.getRenderTarget(),T=i.getActiveCubeFace(),O=i.getActiveMipmapLevel(),j=i.state;j.setBlending(Di),j.buffers.color.setClear(1,1,1,1),j.buffers.depth.setTest(!0),j.setScissorTest(!1);let J=m!==ri&&this.type===ri,P=m===ri&&this.type!==ri;for(let F=0,H=w.length;F<H;F++){let Z=w[F],U=Z.shadow;if(U===void 0){console.warn("THREE.WebGLShadowMap:",Z,"has no shadow.");continue}if(U.autoUpdate===!1&&U.needsUpdate===!1)continue;s.copy(U.mapSize);let D=U.getFrameExtents();if(s.multiply(D),r.copy(U.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/D.x),s.x=r.x*D.x,U.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/D.y),s.y=r.y*D.y,U.mapSize.y=r.y)),U.map===null||J===!0||P===!0){let tt=this.type!==ri?{minFilter:We,magFilter:We}:{};U.map!==null&&U.map.dispose(),U.map=new ci(s.x,s.y,tt),U.map.texture.name=Z.name+".shadowMap",U.camera.updateProjectionMatrix()}i.setRenderTarget(U.map),i.clear();let K=U.getViewportCount();for(let tt=0;tt<K;tt++){let nt=U.getViewport(tt);a.set(r.x*nt.x,r.y*nt.y,r.x*nt.z,r.y*nt.w),j.viewport(a),U.updateMatrices(Z,tt),n=U.getFrustum(),b(A,W,U.camera,Z,this.type)}U.isPointLightShadow!==!0&&this.type===ri&&x(U,W),U.needsUpdate=!1}m=this.type,d.needsUpdate=!1,i.setRenderTarget(v,T,O)};function x(w,A){let W=t.update(g);f.defines.VSM_SAMPLES!==w.blurSamples&&(f.defines.VSM_SAMPLES=w.blurSamples,p.defines.VSM_SAMPLES=w.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new ci(s.x,s.y)),f.uniforms.shadow_pass.value=w.map.texture,f.uniforms.resolution.value=w.mapSize,f.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(A,null,W,f,g,null),p.uniforms.shadow_pass.value=w.mapPass.texture,p.uniforms.resolution.value=w.mapSize,p.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(A,null,W,p,g,null)}function _(w,A,W,v){let T=null,O=W.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(O!==void 0)T=O;else if(T=W.isPointLight===!0?l:o,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){let j=T.uuid,J=A.uuid,P=c[j];P===void 0&&(P={},c[j]=P);let F=P[J];F===void 0&&(F=T.clone(),P[J]=F,A.addEventListener("dispose",R)),T=F}if(T.visible=A.visible,T.wireframe=A.wireframe,v===ri?T.side=A.shadowSide!==null?A.shadowSide:A.side:T.side=A.shadowSide!==null?A.shadowSide:u[A.side],T.alphaMap=A.alphaMap,T.alphaTest=A.alphaTest,T.map=A.map,T.clipShadows=A.clipShadows,T.clippingPlanes=A.clippingPlanes,T.clipIntersection=A.clipIntersection,T.displacementMap=A.displacementMap,T.displacementScale=A.displacementScale,T.displacementBias=A.displacementBias,T.wireframeLinewidth=A.wireframeLinewidth,T.linewidth=A.linewidth,W.isPointLight===!0&&T.isMeshDistanceMaterial===!0){let j=i.properties.get(T);j.light=W}return T}function b(w,A,W,v,T){if(w.visible===!1)return;if(w.layers.test(A.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&T===ri)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,w.matrixWorld);let J=t.update(w),P=w.material;if(Array.isArray(P)){let F=J.groups;for(let H=0,Z=F.length;H<Z;H++){let U=F[H],D=P[U.materialIndex];if(D&&D.visible){let K=_(w,D,v,T);w.onBeforeShadow(i,w,A,W,J,K,U),i.renderBufferDirect(W,null,J,K,w,U),w.onAfterShadow(i,w,A,W,J,K,U)}}}else if(P.visible){let F=_(w,P,v,T);w.onBeforeShadow(i,w,A,W,J,F,null),i.renderBufferDirect(W,null,J,F,w,null),w.onAfterShadow(i,w,A,W,J,F,null)}}let j=w.children;for(let J=0,P=j.length;J<P;J++)b(j[J],A,W,v,T)}function R(w){w.target.removeEventListener("dispose",R);for(let W in c){let v=c[W],T=w.target.uuid;T in v&&(v[T].dispose(),delete v[T])}}}function xM(i,t,e){let n=e.isWebGL2;function s(){let L=!1,pt=new te,mt=null,It=new te(0,0,0,0);return{setMask:function(At){mt!==At&&!L&&(i.colorMask(At,At,At,At),mt=At)},setLocked:function(At){L=At},setClear:function(At,he,ue,Fe,en){en===!0&&(At*=Fe,he*=Fe,ue*=Fe),pt.set(At,he,ue,Fe),It.equals(pt)===!1&&(i.clearColor(At,he,ue,Fe),It.copy(pt))},reset:function(){L=!1,mt=null,It.set(-1,0,0,0)}}}function r(){let L=!1,pt=null,mt=null,It=null;return{setTest:function(At){At?ft(i.DEPTH_TEST):bt(i.DEPTH_TEST)},setMask:function(At){pt!==At&&!L&&(i.depthMask(At),pt=At)},setFunc:function(At){if(mt!==At){switch(At){case Jy:i.depthFunc(i.NEVER);break;case jy:i.depthFunc(i.ALWAYS);break;case Qy:i.depthFunc(i.LESS);break;case Go:i.depthFunc(i.LEQUAL);break;case t_:i.depthFunc(i.EQUAL);break;case e_:i.depthFunc(i.GEQUAL);break;case n_:i.depthFunc(i.GREATER);break;case i_:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}mt=At}},setLocked:function(At){L=At},setClear:function(At){It!==At&&(i.clearDepth(At),It=At)},reset:function(){L=!1,pt=null,mt=null,It=null}}}function a(){let L=!1,pt=null,mt=null,It=null,At=null,he=null,ue=null,Fe=null,en=null;return{setTest:function(de){L||(de?ft(i.STENCIL_TEST):bt(i.STENCIL_TEST))},setMask:function(de){pt!==de&&!L&&(i.stencilMask(de),pt=de)},setFunc:function(de,nn,Gn){(mt!==de||It!==nn||At!==Gn)&&(i.stencilFunc(de,nn,Gn),mt=de,It=nn,At=Gn)},setOp:function(de,nn,Gn){(he!==de||ue!==nn||Fe!==Gn)&&(i.stencilOp(de,nn,Gn),he=de,ue=nn,Fe=Gn)},setLocked:function(de){L=de},setClear:function(de){en!==de&&(i.clearStencil(de),en=de)},reset:function(){L=!1,pt=null,mt=null,It=null,At=null,he=null,ue=null,Fe=null,en=null}}}let o=new s,l=new r,c=new a,h=new WeakMap,u=new WeakMap,f={},p={},y=new WeakMap,g=[],d=null,m=!1,x=null,_=null,b=null,R=null,w=null,A=null,W=null,v=new Nt(0,0,0),T=0,O=!1,j=null,J=null,P=null,F=null,H=null,Z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),U=!1,D=0,K=i.getParameter(i.VERSION);K.indexOf("WebGL")!==-1?(D=parseFloat(/^WebGL (\d)/.exec(K)[1]),U=D>=1):K.indexOf("OpenGL ES")!==-1&&(D=parseFloat(/^OpenGL ES (\d)/.exec(K)[1]),U=D>=2);let tt=null,nt={},B=i.getParameter(i.SCISSOR_BOX),Q=i.getParameter(i.VIEWPORT),ht=new te().fromArray(B),I=new te().fromArray(Q);function X(L,pt,mt,It){let At=new Uint8Array(4),he=i.createTexture();i.bindTexture(L,he),i.texParameteri(L,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(L,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ue=0;ue<mt;ue++)n&&(L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY)?i.texImage3D(pt,0,i.RGBA,1,1,It,0,i.RGBA,i.UNSIGNED_BYTE,At):i.texImage2D(pt+ue,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,At);return he}let lt={};lt[i.TEXTURE_2D]=X(i.TEXTURE_2D,i.TEXTURE_2D,1),lt[i.TEXTURE_CUBE_MAP]=X(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(lt[i.TEXTURE_2D_ARRAY]=X(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),lt[i.TEXTURE_3D]=X(i.TEXTURE_3D,i.TEXTURE_3D,1,1)),o.setClear(0,0,0,1),l.setClear(1),c.setClear(0),ft(i.DEPTH_TEST),l.setFunc(Go),Vt(!1),E(qf),ft(i.CULL_FACE),Mt(Di);function ft(L){f[L]!==!0&&(i.enable(L),f[L]=!0)}function bt(L){f[L]!==!1&&(i.disable(L),f[L]=!1)}function Kt(L,pt){return p[L]!==pt?(i.bindFramebuffer(L,pt),p[L]=pt,n&&(L===i.DRAW_FRAMEBUFFER&&(p[i.FRAMEBUFFER]=pt),L===i.FRAMEBUFFER&&(p[i.DRAW_FRAMEBUFFER]=pt)),!0):!1}function z(L,pt){let mt=g,It=!1;if(L)if(mt=y.get(pt),mt===void 0&&(mt=[],y.set(pt,mt)),L.isWebGLMultipleRenderTargets){let At=L.texture;if(mt.length!==At.length||mt[0]!==i.COLOR_ATTACHMENT0){for(let he=0,ue=At.length;he<ue;he++)mt[he]=i.COLOR_ATTACHMENT0+he;mt.length=At.length,It=!0}}else mt[0]!==i.COLOR_ATTACHMENT0&&(mt[0]=i.COLOR_ATTACHMENT0,It=!0);else mt[0]!==i.BACK&&(mt[0]=i.BACK,It=!0);It&&(e.isWebGL2?i.drawBuffers(mt):t.get("WEBGL_draw_buffers").drawBuffersWEBGL(mt))}function tn(L){return d!==L?(i.useProgram(L),d=L,!0):!1}let Et={[cs]:i.FUNC_ADD,[Oy]:i.FUNC_SUBTRACT,[Ny]:i.FUNC_REVERSE_SUBTRACT};if(n)Et[Jf]=i.MIN,Et[jf]=i.MAX;else{let L=t.get("EXT_blend_minmax");L!==null&&(Et[Jf]=L.MIN_EXT,Et[jf]=L.MAX_EXT)}let kt={[Fy]:i.ZERO,[By]:i.ONE,[Hy]:i.SRC_COLOR,[Zh]:i.SRC_ALPHA,[Xy]:i.SRC_ALPHA_SATURATE,[$y]:i.DST_COLOR,[Vy]:i.DST_ALPHA,[zy]:i.ONE_MINUS_SRC_COLOR,[Jh]:i.ONE_MINUS_SRC_ALPHA,[Wy]:i.ONE_MINUS_DST_COLOR,[Gy]:i.ONE_MINUS_DST_ALPHA,[qy]:i.CONSTANT_COLOR,[Yy]:i.ONE_MINUS_CONSTANT_COLOR,[Ky]:i.CONSTANT_ALPHA,[Zy]:i.ONE_MINUS_CONSTANT_ALPHA};function Mt(L,pt,mt,It,At,he,ue,Fe,en,de){if(L===Di){m===!0&&(bt(i.BLEND),m=!1);return}if(m===!1&&(ft(i.BLEND),m=!0),L!==ky){if(L!==x||de!==O){if((_!==cs||w!==cs)&&(i.blendEquation(i.FUNC_ADD),_=cs,w=cs),de)switch(L){case lr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Yf:i.blendFunc(i.ONE,i.ONE);break;case Kf:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Zf:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}else switch(L){case lr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Yf:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Kf:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Zf:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}b=null,R=null,A=null,W=null,v.set(0,0,0),T=0,x=L,O=de}return}At=At||pt,he=he||mt,ue=ue||It,(pt!==_||At!==w)&&(i.blendEquationSeparate(Et[pt],Et[At]),_=pt,w=At),(mt!==b||It!==R||he!==A||ue!==W)&&(i.blendFuncSeparate(kt[mt],kt[It],kt[he],kt[ue]),b=mt,R=It,A=he,W=ue),(Fe.equals(v)===!1||en!==T)&&(i.blendColor(Fe.r,Fe.g,Fe.b,en),v.copy(Fe),T=en),x=L,O=!1}function be(L,pt){L.side===De?bt(i.CULL_FACE):ft(i.CULL_FACE);let mt=L.side===pn;pt&&(mt=!mt),Vt(mt),L.blending===lr&&L.transparent===!1?Mt(Di):Mt(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),l.setFunc(L.depthFunc),l.setTest(L.depthTest),l.setMask(L.depthWrite),o.setMask(L.colorWrite);let It=L.stencilWrite;c.setTest(It),It&&(c.setMask(L.stencilWriteMask),c.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),c.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),G(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?ft(i.SAMPLE_ALPHA_TO_COVERAGE):bt(i.SAMPLE_ALPHA_TO_COVERAGE)}function Vt(L){j!==L&&(L?i.frontFace(i.CW):i.frontFace(i.CCW),j=L)}function E(L){L!==Ly?(ft(i.CULL_FACE),L!==J&&(L===qf?i.cullFace(i.BACK):L===Uy?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):bt(i.CULL_FACE),J=L}function M(L){L!==P&&(U&&i.lineWidth(L),P=L)}function G(L,pt,mt){L?(ft(i.POLYGON_OFFSET_FILL),(F!==pt||H!==mt)&&(i.polygonOffset(pt,mt),F=pt,H=mt)):bt(i.POLYGON_OFFSET_FILL)}function rt(L){L?ft(i.SCISSOR_TEST):bt(i.SCISSOR_TEST)}function st(L){L===void 0&&(L=i.TEXTURE0+Z-1),tt!==L&&(i.activeTexture(L),tt=L)}function at(L,pt,mt){mt===void 0&&(tt===null?mt=i.TEXTURE0+Z-1:mt=tt);let It=nt[mt];It===void 0&&(It={type:void 0,texture:void 0},nt[mt]=It),(It.type!==L||It.texture!==pt)&&(tt!==mt&&(i.activeTexture(mt),tt=mt),i.bindTexture(L,pt||lt[L]),It.type=L,It.texture=pt)}function wt(){let L=nt[tt];L!==void 0&&L.type!==void 0&&(i.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function gt(){try{i.compressedTexImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function xt(){try{i.compressedTexImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Pt(){try{i.texSubImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Gt(){try{i.texSubImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function it(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ie(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Yt(){try{i.texStorage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Dt(){try{i.texStorage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Tt(){try{i.texImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function vt(){try{i.texImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Ht(L){ht.equals(L)===!1&&(i.scissor(L.x,L.y,L.z,L.w),ht.copy(L))}function ne(L){I.equals(L)===!1&&(i.viewport(L.x,L.y,L.z,L.w),I.copy(L))}function Te(L,pt){let mt=u.get(pt);mt===void 0&&(mt=new WeakMap,u.set(pt,mt));let It=mt.get(L);It===void 0&&(It=i.getUniformBlockIndex(pt,L.name),mt.set(L,It))}function Wt(L,pt){let It=u.get(pt).get(L);h.get(pt)!==It&&(i.uniformBlockBinding(pt,It,L.__bindingPointIndex),h.set(pt,It))}function ut(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),n===!0&&(i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null)),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),f={},tt=null,nt={},p={},y=new WeakMap,g=[],d=null,m=!1,x=null,_=null,b=null,R=null,w=null,A=null,W=null,v=new Nt(0,0,0),T=0,O=!1,j=null,J=null,P=null,F=null,H=null,ht.set(0,0,i.canvas.width,i.canvas.height),I.set(0,0,i.canvas.width,i.canvas.height),o.reset(),l.reset(),c.reset()}return{buffers:{color:o,depth:l,stencil:c},enable:ft,disable:bt,bindFramebuffer:Kt,drawBuffers:z,useProgram:tn,setBlending:Mt,setMaterial:be,setFlipSided:Vt,setCullFace:E,setLineWidth:M,setPolygonOffset:G,setScissorTest:rt,activeTexture:st,bindTexture:at,unbindTexture:wt,compressedTexImage2D:gt,compressedTexImage3D:xt,texImage2D:Tt,texImage3D:vt,updateUBOMapping:Te,uniformBlockBinding:Wt,texStorage2D:Yt,texStorage3D:Dt,texSubImage2D:Pt,texSubImage3D:Gt,compressedTexSubImage2D:it,compressedTexSubImage3D:ie,scissor:Ht,viewport:ne,reset:ut}}function vM(i,t,e,n,s,r,a){let o=s.isWebGL2,l=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new WeakMap,u,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(E,M){return p?new OffscreenCanvas(E,M):Zo("canvas")}function g(E,M,G,rt){let st=1;if((E.width>rt||E.height>rt)&&(st=rt/Math.max(E.width,E.height)),st<1||M===!0)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap){let at=M?ru:Math.floor,wt=at(st*E.width),gt=at(st*E.height);u===void 0&&(u=y(wt,gt));let xt=G?y(wt,gt):u;return xt.width=wt,xt.height=gt,xt.getContext("2d").drawImage(E,0,0,wt,gt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+E.width+"x"+E.height+") to ("+wt+"x"+gt+")."),xt}else return"data"in E&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+E.width+"x"+E.height+")."),E;return E}function d(E){return Pp(E.width)&&Pp(E.height)}function m(E){return o?!1:E.wrapS!==Fn||E.wrapT!==Fn||E.minFilter!==We&&E.minFilter!==un}function x(E,M){return E.generateMipmaps&&M&&E.minFilter!==We&&E.minFilter!==un}function _(E){i.generateMipmap(E)}function b(E,M,G,rt,st=!1){if(o===!1)return M;if(E!==null){if(i[E]!==void 0)return i[E];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let at=M;if(M===i.RED&&(G===i.FLOAT&&(at=i.R32F),G===i.HALF_FLOAT&&(at=i.R16F),G===i.UNSIGNED_BYTE&&(at=i.R8)),M===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&(at=i.R8UI),G===i.UNSIGNED_SHORT&&(at=i.R16UI),G===i.UNSIGNED_INT&&(at=i.R32UI),G===i.BYTE&&(at=i.R8I),G===i.SHORT&&(at=i.R16I),G===i.INT&&(at=i.R32I)),M===i.RG&&(G===i.FLOAT&&(at=i.RG32F),G===i.HALF_FLOAT&&(at=i.RG16F),G===i.UNSIGNED_BYTE&&(at=i.RG8)),M===i.RGBA){let wt=st?Xo:se.getTransfer(rt);G===i.FLOAT&&(at=i.RGBA32F),G===i.HALF_FLOAT&&(at=i.RGBA16F),G===i.UNSIGNED_BYTE&&(at=wt===pe?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT_4_4_4_4&&(at=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&(at=i.RGB5_A1)}return(at===i.R16F||at===i.R32F||at===i.RG16F||at===i.RG32F||at===i.RGBA16F||at===i.RGBA32F)&&t.get("EXT_color_buffer_float"),at}function R(E,M,G){return x(E,G)===!0||E.isFramebufferTexture&&E.minFilter!==We&&E.minFilter!==un?Math.log2(Math.max(M.width,M.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?M.mipmaps.length:1}function w(E){return E===We||E===Qf||E===mh?i.NEAREST:i.LINEAR}function A(E){let M=E.target;M.removeEventListener("dispose",A),v(M),M.isVideoTexture&&h.delete(M)}function W(E){let M=E.target;M.removeEventListener("dispose",W),O(M)}function v(E){let M=n.get(E);if(M.__webglInit===void 0)return;let G=E.source,rt=f.get(G);if(rt){let st=rt[M.__cacheKey];st.usedTimes--,st.usedTimes===0&&T(E),Object.keys(rt).length===0&&f.delete(G)}n.remove(E)}function T(E){let M=n.get(E);i.deleteTexture(M.__webglTexture);let G=E.source,rt=f.get(G);delete rt[M.__cacheKey],a.memory.textures--}function O(E){let M=E.texture,G=n.get(E),rt=n.get(M);if(rt.__webglTexture!==void 0&&(i.deleteTexture(rt.__webglTexture),a.memory.textures--),E.depthTexture&&E.depthTexture.dispose(),E.isWebGLCubeRenderTarget)for(let st=0;st<6;st++){if(Array.isArray(G.__webglFramebuffer[st]))for(let at=0;at<G.__webglFramebuffer[st].length;at++)i.deleteFramebuffer(G.__webglFramebuffer[st][at]);else i.deleteFramebuffer(G.__webglFramebuffer[st]);G.__webglDepthbuffer&&i.deleteRenderbuffer(G.__webglDepthbuffer[st])}else{if(Array.isArray(G.__webglFramebuffer))for(let st=0;st<G.__webglFramebuffer.length;st++)i.deleteFramebuffer(G.__webglFramebuffer[st]);else i.deleteFramebuffer(G.__webglFramebuffer);if(G.__webglDepthbuffer&&i.deleteRenderbuffer(G.__webglDepthbuffer),G.__webglMultisampledFramebuffer&&i.deleteFramebuffer(G.__webglMultisampledFramebuffer),G.__webglColorRenderbuffer)for(let st=0;st<G.__webglColorRenderbuffer.length;st++)G.__webglColorRenderbuffer[st]&&i.deleteRenderbuffer(G.__webglColorRenderbuffer[st]);G.__webglDepthRenderbuffer&&i.deleteRenderbuffer(G.__webglDepthRenderbuffer)}if(E.isWebGLMultipleRenderTargets)for(let st=0,at=M.length;st<at;st++){let wt=n.get(M[st]);wt.__webglTexture&&(i.deleteTexture(wt.__webglTexture),a.memory.textures--),n.remove(M[st])}n.remove(M),n.remove(E)}let j=0;function J(){j=0}function P(){let E=j;return E>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+s.maxTextures),j+=1,E}function F(E){let M=[];return M.push(E.wrapS),M.push(E.wrapT),M.push(E.wrapR||0),M.push(E.magFilter),M.push(E.minFilter),M.push(E.anisotropy),M.push(E.internalFormat),M.push(E.format),M.push(E.type),M.push(E.generateMipmaps),M.push(E.premultiplyAlpha),M.push(E.flipY),M.push(E.unpackAlignment),M.push(E.colorSpace),M.join()}function H(E,M){let G=n.get(E);if(E.isVideoTexture&&be(E),E.isRenderTargetTexture===!1&&E.version>0&&G.__version!==E.version){let rt=E.image;if(rt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(rt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{ht(G,E,M);return}}e.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+M)}function Z(E,M){let G=n.get(E);if(E.version>0&&G.__version!==E.version){ht(G,E,M);return}e.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+M)}function U(E,M){let G=n.get(E);if(E.version>0&&G.__version!==E.version){ht(G,E,M);return}e.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+M)}function D(E,M){let G=n.get(E);if(E.version>0&&G.__version!==E.version){I(G,E,M);return}e.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+M)}let K={[tu]:i.REPEAT,[Fn]:i.CLAMP_TO_EDGE,[eu]:i.MIRRORED_REPEAT},tt={[We]:i.NEAREST,[Qf]:i.NEAREST_MIPMAP_NEAREST,[mh]:i.NEAREST_MIPMAP_LINEAR,[un]:i.LINEAR,[d_]:i.LINEAR_MIPMAP_NEAREST,[ms]:i.LINEAR_MIPMAP_LINEAR},nt={[T_]:i.NEVER,[I_]:i.ALWAYS,[E_]:i.LESS,[N0]:i.LEQUAL,[A_]:i.EQUAL,[P_]:i.GEQUAL,[R_]:i.GREATER,[C_]:i.NOTEQUAL};function B(E,M,G){if(G?(i.texParameteri(E,i.TEXTURE_WRAP_S,K[M.wrapS]),i.texParameteri(E,i.TEXTURE_WRAP_T,K[M.wrapT]),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,K[M.wrapR]),i.texParameteri(E,i.TEXTURE_MAG_FILTER,tt[M.magFilter]),i.texParameteri(E,i.TEXTURE_MIN_FILTER,tt[M.minFilter])):(i.texParameteri(E,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(E,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,i.CLAMP_TO_EDGE),(M.wrapS!==Fn||M.wrapT!==Fn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),i.texParameteri(E,i.TEXTURE_MAG_FILTER,w(M.magFilter)),i.texParameteri(E,i.TEXTURE_MIN_FILTER,w(M.minFilter)),M.minFilter!==We&&M.minFilter!==un&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),M.compareFunction&&(i.texParameteri(E,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(E,i.TEXTURE_COMPARE_FUNC,nt[M.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){let rt=t.get("EXT_texture_filter_anisotropic");if(M.magFilter===We||M.minFilter!==mh&&M.minFilter!==ms||M.type===Ui&&t.has("OES_texture_float_linear")===!1||o===!1&&M.type===ha&&t.has("OES_texture_half_float_linear")===!1)return;(M.anisotropy>1||n.get(M).__currentAnisotropy)&&(i.texParameterf(E,rt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy)}}function Q(E,M){let G=!1;E.__webglInit===void 0&&(E.__webglInit=!0,M.addEventListener("dispose",A));let rt=M.source,st=f.get(rt);st===void 0&&(st={},f.set(rt,st));let at=F(M);if(at!==E.__cacheKey){st[at]===void 0&&(st[at]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,G=!0),st[at].usedTimes++;let wt=st[E.__cacheKey];wt!==void 0&&(st[E.__cacheKey].usedTimes--,wt.usedTimes===0&&T(M)),E.__cacheKey=at,E.__webglTexture=st[at].texture}return G}function ht(E,M,G){let rt=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(rt=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(rt=i.TEXTURE_3D);let st=Q(E,M),at=M.source;e.bindTexture(rt,E.__webglTexture,i.TEXTURE0+G);let wt=n.get(at);if(at.version!==wt.__version||st===!0){e.activeTexture(i.TEXTURE0+G);let gt=se.getPrimaries(se.workingColorSpace),xt=M.colorSpace===dn?null:se.getPrimaries(M.colorSpace),Pt=M.colorSpace===dn||gt===xt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Pt);let Gt=m(M)&&d(M.image)===!1,it=g(M.image,Gt,!1,s.maxTextureSize);it=Vt(M,it);let ie=d(it)||o,Yt=r.convert(M.format,M.colorSpace),Dt=r.convert(M.type),Tt=b(M.internalFormat,Yt,Dt,M.colorSpace,M.isVideoTexture);B(rt,M,ie);let vt,Ht=M.mipmaps,ne=o&&M.isVideoTexture!==!0&&Tt!==U0,Te=wt.__version===void 0||st===!0,Wt=R(M,it,ie);if(M.isDepthTexture)Tt=i.DEPTH_COMPONENT,o?M.type===Ui?Tt=i.DEPTH_COMPONENT32F:M.type===Li?Tt=i.DEPTH_COMPONENT24:M.type===ds?Tt=i.DEPTH24_STENCIL8:Tt=i.DEPTH_COMPONENT16:M.type===Ui&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),M.format===fs&&Tt===i.DEPTH_COMPONENT&&M.type!==Gu&&M.type!==Li&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),M.type=Li,Dt=r.convert(M.type)),M.format===fr&&Tt===i.DEPTH_COMPONENT&&(Tt=i.DEPTH_STENCIL,M.type!==ds&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),M.type=ds,Dt=r.convert(M.type))),Te&&(ne?e.texStorage2D(i.TEXTURE_2D,1,Tt,it.width,it.height):e.texImage2D(i.TEXTURE_2D,0,Tt,it.width,it.height,0,Yt,Dt,null));else if(M.isDataTexture)if(Ht.length>0&&ie){ne&&Te&&e.texStorage2D(i.TEXTURE_2D,Wt,Tt,Ht[0].width,Ht[0].height);for(let ut=0,L=Ht.length;ut<L;ut++)vt=Ht[ut],ne?e.texSubImage2D(i.TEXTURE_2D,ut,0,0,vt.width,vt.height,Yt,Dt,vt.data):e.texImage2D(i.TEXTURE_2D,ut,Tt,vt.width,vt.height,0,Yt,Dt,vt.data);M.generateMipmaps=!1}else ne?(Te&&e.texStorage2D(i.TEXTURE_2D,Wt,Tt,it.width,it.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,it.width,it.height,Yt,Dt,it.data)):e.texImage2D(i.TEXTURE_2D,0,Tt,it.width,it.height,0,Yt,Dt,it.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){ne&&Te&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Wt,Tt,Ht[0].width,Ht[0].height,it.depth);for(let ut=0,L=Ht.length;ut<L;ut++)vt=Ht[ut],M.format!==Bn?Yt!==null?ne?e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,0,vt.width,vt.height,it.depth,Yt,vt.data,0,0):e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ut,Tt,vt.width,vt.height,it.depth,0,vt.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ne?e.texSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,0,vt.width,vt.height,it.depth,Yt,Dt,vt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,ut,Tt,vt.width,vt.height,it.depth,0,Yt,Dt,vt.data)}else{ne&&Te&&e.texStorage2D(i.TEXTURE_2D,Wt,Tt,Ht[0].width,Ht[0].height);for(let ut=0,L=Ht.length;ut<L;ut++)vt=Ht[ut],M.format!==Bn?Yt!==null?ne?e.compressedTexSubImage2D(i.TEXTURE_2D,ut,0,0,vt.width,vt.height,Yt,vt.data):e.compressedTexImage2D(i.TEXTURE_2D,ut,Tt,vt.width,vt.height,0,vt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ne?e.texSubImage2D(i.TEXTURE_2D,ut,0,0,vt.width,vt.height,Yt,Dt,vt.data):e.texImage2D(i.TEXTURE_2D,ut,Tt,vt.width,vt.height,0,Yt,Dt,vt.data)}else if(M.isDataArrayTexture)ne?(Te&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Wt,Tt,it.width,it.height,it.depth),e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,it.width,it.height,it.depth,Yt,Dt,it.data)):e.texImage3D(i.TEXTURE_2D_ARRAY,0,Tt,it.width,it.height,it.depth,0,Yt,Dt,it.data);else if(M.isData3DTexture)ne?(Te&&e.texStorage3D(i.TEXTURE_3D,Wt,Tt,it.width,it.height,it.depth),e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,it.width,it.height,it.depth,Yt,Dt,it.data)):e.texImage3D(i.TEXTURE_3D,0,Tt,it.width,it.height,it.depth,0,Yt,Dt,it.data);else if(M.isFramebufferTexture){if(Te)if(ne)e.texStorage2D(i.TEXTURE_2D,Wt,Tt,it.width,it.height);else{let ut=it.width,L=it.height;for(let pt=0;pt<Wt;pt++)e.texImage2D(i.TEXTURE_2D,pt,Tt,ut,L,0,Yt,Dt,null),ut>>=1,L>>=1}}else if(Ht.length>0&&ie){ne&&Te&&e.texStorage2D(i.TEXTURE_2D,Wt,Tt,Ht[0].width,Ht[0].height);for(let ut=0,L=Ht.length;ut<L;ut++)vt=Ht[ut],ne?e.texSubImage2D(i.TEXTURE_2D,ut,0,0,Yt,Dt,vt):e.texImage2D(i.TEXTURE_2D,ut,Tt,Yt,Dt,vt);M.generateMipmaps=!1}else ne?(Te&&e.texStorage2D(i.TEXTURE_2D,Wt,Tt,it.width,it.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,Yt,Dt,it)):e.texImage2D(i.TEXTURE_2D,0,Tt,Yt,Dt,it);x(M,ie)&&_(rt),wt.__version=at.version,M.onUpdate&&M.onUpdate(M)}E.__version=M.version}function I(E,M,G){if(M.image.length!==6)return;let rt=Q(E,M),st=M.source;e.bindTexture(i.TEXTURE_CUBE_MAP,E.__webglTexture,i.TEXTURE0+G);let at=n.get(st);if(st.version!==at.__version||rt===!0){e.activeTexture(i.TEXTURE0+G);let wt=se.getPrimaries(se.workingColorSpace),gt=M.colorSpace===dn?null:se.getPrimaries(M.colorSpace),xt=M.colorSpace===dn||wt===gt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,xt);let Pt=M.isCompressedTexture||M.image[0].isCompressedTexture,Gt=M.image[0]&&M.image[0].isDataTexture,it=[];for(let ut=0;ut<6;ut++)!Pt&&!Gt?it[ut]=g(M.image[ut],!1,!0,s.maxCubemapSize):it[ut]=Gt?M.image[ut].image:M.image[ut],it[ut]=Vt(M,it[ut]);let ie=it[0],Yt=d(ie)||o,Dt=r.convert(M.format,M.colorSpace),Tt=r.convert(M.type),vt=b(M.internalFormat,Dt,Tt,M.colorSpace),Ht=o&&M.isVideoTexture!==!0,ne=at.__version===void 0||rt===!0,Te=R(M,ie,Yt);B(i.TEXTURE_CUBE_MAP,M,Yt);let Wt;if(Pt){Ht&&ne&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Te,vt,ie.width,ie.height);for(let ut=0;ut<6;ut++){Wt=it[ut].mipmaps;for(let L=0;L<Wt.length;L++){let pt=Wt[L];M.format!==Bn?Dt!==null?Ht?e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,L,0,0,pt.width,pt.height,Dt,pt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,L,vt,pt.width,pt.height,0,pt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ht?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,L,0,0,pt.width,pt.height,Dt,Tt,pt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,L,vt,pt.width,pt.height,0,Dt,Tt,pt.data)}}}else{Wt=M.mipmaps,Ht&&ne&&(Wt.length>0&&Te++,e.texStorage2D(i.TEXTURE_CUBE_MAP,Te,vt,it[0].width,it[0].height));for(let ut=0;ut<6;ut++)if(Gt){Ht?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,it[ut].width,it[ut].height,Dt,Tt,it[ut].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,vt,it[ut].width,it[ut].height,0,Dt,Tt,it[ut].data);for(let L=0;L<Wt.length;L++){let mt=Wt[L].image[ut].image;Ht?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,L+1,0,0,mt.width,mt.height,Dt,Tt,mt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,L+1,vt,mt.width,mt.height,0,Dt,Tt,mt.data)}}else{Ht?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,Dt,Tt,it[ut]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,vt,Dt,Tt,it[ut]);for(let L=0;L<Wt.length;L++){let pt=Wt[L];Ht?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,L+1,0,0,Dt,Tt,pt.image[ut]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,L+1,vt,Dt,Tt,pt.image[ut])}}}x(M,Yt)&&_(i.TEXTURE_CUBE_MAP),at.__version=st.version,M.onUpdate&&M.onUpdate(M)}E.__version=M.version}function X(E,M,G,rt,st,at){let wt=r.convert(G.format,G.colorSpace),gt=r.convert(G.type),xt=b(G.internalFormat,wt,gt,G.colorSpace);if(!n.get(M).__hasExternalTextures){let Gt=Math.max(1,M.width>>at),it=Math.max(1,M.height>>at);st===i.TEXTURE_3D||st===i.TEXTURE_2D_ARRAY?e.texImage3D(st,at,xt,Gt,it,M.depth,0,wt,gt,null):e.texImage2D(st,at,xt,Gt,it,0,wt,gt,null)}e.bindFramebuffer(i.FRAMEBUFFER,E),Mt(M)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,rt,st,n.get(G).__webglTexture,0,kt(M)):(st===i.TEXTURE_2D||st>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&st<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,rt,st,n.get(G).__webglTexture,at),e.bindFramebuffer(i.FRAMEBUFFER,null)}function lt(E,M,G){if(i.bindRenderbuffer(i.RENDERBUFFER,E),M.depthBuffer&&!M.stencilBuffer){let rt=o===!0?i.DEPTH_COMPONENT24:i.DEPTH_COMPONENT16;if(G||Mt(M)){let st=M.depthTexture;st&&st.isDepthTexture&&(st.type===Ui?rt=i.DEPTH_COMPONENT32F:st.type===Li&&(rt=i.DEPTH_COMPONENT24));let at=kt(M);Mt(M)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,at,rt,M.width,M.height):i.renderbufferStorageMultisample(i.RENDERBUFFER,at,rt,M.width,M.height)}else i.renderbufferStorage(i.RENDERBUFFER,rt,M.width,M.height);i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.RENDERBUFFER,E)}else if(M.depthBuffer&&M.stencilBuffer){let rt=kt(M);G&&Mt(M)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,rt,i.DEPTH24_STENCIL8,M.width,M.height):Mt(M)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,rt,i.DEPTH24_STENCIL8,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,i.DEPTH_STENCIL,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.RENDERBUFFER,E)}else{let rt=M.isWebGLMultipleRenderTargets===!0?M.texture:[M.texture];for(let st=0;st<rt.length;st++){let at=rt[st],wt=r.convert(at.format,at.colorSpace),gt=r.convert(at.type),xt=b(at.internalFormat,wt,gt,at.colorSpace),Pt=kt(M);G&&Mt(M)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Pt,xt,M.width,M.height):Mt(M)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Pt,xt,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,xt,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function ft(E,M){if(M&&M.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,E),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(M.depthTexture).__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),H(M.depthTexture,0);let rt=n.get(M.depthTexture).__webglTexture,st=kt(M);if(M.depthTexture.format===fs)Mt(M)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,rt,0,st):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,rt,0);else if(M.depthTexture.format===fr)Mt(M)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,rt,0,st):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,rt,0);else throw new Error("Unknown depthTexture format")}function bt(E){let M=n.get(E),G=E.isWebGLCubeRenderTarget===!0;if(E.depthTexture&&!M.__autoAllocateDepthBuffer){if(G)throw new Error("target.depthTexture not supported in Cube render targets");ft(M.__webglFramebuffer,E)}else if(G){M.__webglDepthbuffer=[];for(let rt=0;rt<6;rt++)e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[rt]),M.__webglDepthbuffer[rt]=i.createRenderbuffer(),lt(M.__webglDepthbuffer[rt],E,!1)}else e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer=i.createRenderbuffer(),lt(M.__webglDepthbuffer,E,!1);e.bindFramebuffer(i.FRAMEBUFFER,null)}function Kt(E,M,G){let rt=n.get(E);M!==void 0&&X(rt.__webglFramebuffer,E,E.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&bt(E)}function z(E){let M=E.texture,G=n.get(E),rt=n.get(M);E.addEventListener("dispose",W),E.isWebGLMultipleRenderTargets!==!0&&(rt.__webglTexture===void 0&&(rt.__webglTexture=i.createTexture()),rt.__version=M.version,a.memory.textures++);let st=E.isWebGLCubeRenderTarget===!0,at=E.isWebGLMultipleRenderTargets===!0,wt=d(E)||o;if(st){G.__webglFramebuffer=[];for(let gt=0;gt<6;gt++)if(o&&M.mipmaps&&M.mipmaps.length>0){G.__webglFramebuffer[gt]=[];for(let xt=0;xt<M.mipmaps.length;xt++)G.__webglFramebuffer[gt][xt]=i.createFramebuffer()}else G.__webglFramebuffer[gt]=i.createFramebuffer()}else{if(o&&M.mipmaps&&M.mipmaps.length>0){G.__webglFramebuffer=[];for(let gt=0;gt<M.mipmaps.length;gt++)G.__webglFramebuffer[gt]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(at)if(s.drawBuffers){let gt=E.texture;for(let xt=0,Pt=gt.length;xt<Pt;xt++){let Gt=n.get(gt[xt]);Gt.__webglTexture===void 0&&(Gt.__webglTexture=i.createTexture(),a.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(o&&E.samples>0&&Mt(E)===!1){let gt=at?M:[M];G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let xt=0;xt<gt.length;xt++){let Pt=gt[xt];G.__webglColorRenderbuffer[xt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[xt]);let Gt=r.convert(Pt.format,Pt.colorSpace),it=r.convert(Pt.type),ie=b(Pt.internalFormat,Gt,it,Pt.colorSpace,E.isXRRenderTarget===!0),Yt=kt(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,Yt,ie,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+xt,i.RENDERBUFFER,G.__webglColorRenderbuffer[xt])}i.bindRenderbuffer(i.RENDERBUFFER,null),E.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),lt(G.__webglDepthRenderbuffer,E,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(st){e.bindTexture(i.TEXTURE_CUBE_MAP,rt.__webglTexture),B(i.TEXTURE_CUBE_MAP,M,wt);for(let gt=0;gt<6;gt++)if(o&&M.mipmaps&&M.mipmaps.length>0)for(let xt=0;xt<M.mipmaps.length;xt++)X(G.__webglFramebuffer[gt][xt],E,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,xt);else X(G.__webglFramebuffer[gt],E,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0);x(M,wt)&&_(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(at){let gt=E.texture;for(let xt=0,Pt=gt.length;xt<Pt;xt++){let Gt=gt[xt],it=n.get(Gt);e.bindTexture(i.TEXTURE_2D,it.__webglTexture),B(i.TEXTURE_2D,Gt,wt),X(G.__webglFramebuffer,E,Gt,i.COLOR_ATTACHMENT0+xt,i.TEXTURE_2D,0),x(Gt,wt)&&_(i.TEXTURE_2D)}e.unbindTexture()}else{let gt=i.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(o?gt=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),e.bindTexture(gt,rt.__webglTexture),B(gt,M,wt),o&&M.mipmaps&&M.mipmaps.length>0)for(let xt=0;xt<M.mipmaps.length;xt++)X(G.__webglFramebuffer[xt],E,M,i.COLOR_ATTACHMENT0,gt,xt);else X(G.__webglFramebuffer,E,M,i.COLOR_ATTACHMENT0,gt,0);x(M,wt)&&_(gt),e.unbindTexture()}E.depthBuffer&&bt(E)}function tn(E){let M=d(E)||o,G=E.isWebGLMultipleRenderTargets===!0?E.texture:[E.texture];for(let rt=0,st=G.length;rt<st;rt++){let at=G[rt];if(x(at,M)){let wt=E.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,gt=n.get(at).__webglTexture;e.bindTexture(wt,gt),_(wt),e.unbindTexture()}}}function Et(E){if(o&&E.samples>0&&Mt(E)===!1){let M=E.isWebGLMultipleRenderTargets?E.texture:[E.texture],G=E.width,rt=E.height,st=i.COLOR_BUFFER_BIT,at=[],wt=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,gt=n.get(E),xt=E.isWebGLMultipleRenderTargets===!0;if(xt)for(let Pt=0;Pt<M.length;Pt++)e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,gt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,gt.__webglFramebuffer);for(let Pt=0;Pt<M.length;Pt++){at.push(i.COLOR_ATTACHMENT0+Pt),E.depthBuffer&&at.push(wt);let Gt=gt.__ignoreDepthValues!==void 0?gt.__ignoreDepthValues:!1;if(Gt===!1&&(E.depthBuffer&&(st|=i.DEPTH_BUFFER_BIT),E.stencilBuffer&&(st|=i.STENCIL_BUFFER_BIT)),xt&&i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,gt.__webglColorRenderbuffer[Pt]),Gt===!0&&(i.invalidateFramebuffer(i.READ_FRAMEBUFFER,[wt]),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[wt])),xt){let it=n.get(M[Pt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,it,0)}i.blitFramebuffer(0,0,G,rt,0,0,G,rt,st,i.NEAREST),c&&i.invalidateFramebuffer(i.READ_FRAMEBUFFER,at)}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),xt)for(let Pt=0;Pt<M.length;Pt++){e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pt,i.RENDERBUFFER,gt.__webglColorRenderbuffer[Pt]);let Gt=n.get(M[Pt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pt,i.TEXTURE_2D,Gt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,gt.__webglMultisampledFramebuffer)}}function kt(E){return Math.min(s.maxSamples,E.samples)}function Mt(E){let M=n.get(E);return o&&E.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function be(E){let M=a.render.frame;h.get(E)!==M&&(h.set(E,M),E.update())}function Vt(E,M){let G=E.colorSpace,rt=E.format,st=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||E.format===iu||G!==Ve&&G!==dn&&(se.getTransfer(G)===pe?o===!1?t.has("EXT_sRGB")===!0&&rt===Bn?(E.format=iu,E.minFilter=un,E.generateMipmaps=!1):M=Jo.sRGBToLinear(M):(rt!==Bn||st!==Oi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",G)),M}this.allocateTextureUnit=P,this.resetTextureUnits=J,this.setTexture2D=H,this.setTexture2DArray=Z,this.setTexture3D=U,this.setTextureCube=D,this.rebindTextures=Kt,this.setupRenderTarget=z,this.updateRenderTargetMipmap=tn,this.updateMultisampleRenderTarget=Et,this.setupDepthRenderbuffer=bt,this.setupFrameBufferTexture=X,this.useMultisampledRTT=Mt}function bM(i,t,e){let n=e.isWebGL2;function s(r,a=dn){let o,l=se.getTransfer(a);if(r===Oi)return i.UNSIGNED_BYTE;if(r===R0)return i.UNSIGNED_SHORT_4_4_4_4;if(r===C0)return i.UNSIGNED_SHORT_5_5_5_1;if(r===f_)return i.BYTE;if(r===p_)return i.SHORT;if(r===Gu)return i.UNSIGNED_SHORT;if(r===A0)return i.INT;if(r===Li)return i.UNSIGNED_INT;if(r===Ui)return i.FLOAT;if(r===ha)return n?i.HALF_FLOAT:(o=t.get("OES_texture_half_float"),o!==null?o.HALF_FLOAT_OES:null);if(r===m_)return i.ALPHA;if(r===Bn)return i.RGBA;if(r===g_)return i.LUMINANCE;if(r===y_)return i.LUMINANCE_ALPHA;if(r===fs)return i.DEPTH_COMPONENT;if(r===fr)return i.DEPTH_STENCIL;if(r===iu)return o=t.get("EXT_sRGB"),o!==null?o.SRGB_ALPHA_EXT:null;if(r===__)return i.RED;if(r===P0)return i.RED_INTEGER;if(r===x_)return i.RG;if(r===I0)return i.RG_INTEGER;if(r===L0)return i.RGBA_INTEGER;if(r===gh||r===yh||r===_h||r===xh)if(l===pe)if(o=t.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(r===gh)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===yh)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===_h)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===xh)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=t.get("WEBGL_compressed_texture_s3tc"),o!==null){if(r===gh)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===yh)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===_h)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===xh)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===tp||r===ep||r===np||r===ip)if(o=t.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(r===tp)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===ep)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===np)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===ip)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===U0)return o=t.get("WEBGL_compressed_texture_etc1"),o!==null?o.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===sp||r===rp)if(o=t.get("WEBGL_compressed_texture_etc"),o!==null){if(r===sp)return l===pe?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(r===rp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===ap||r===op||r===lp||r===cp||r===hp||r===up||r===dp||r===fp||r===pp||r===mp||r===gp||r===yp||r===_p||r===xp)if(o=t.get("WEBGL_compressed_texture_astc"),o!==null){if(r===ap)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===op)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===lp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===cp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===hp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===up)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===dp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===fp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===pp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===mp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===gp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===yp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===_p)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===xp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===vh||r===vp||r===bp)if(o=t.get("EXT_texture_compression_bptc"),o!==null){if(r===vh)return l===pe?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===vp)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===bp)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===v_||r===Mp||r===wp||r===Sp)if(o=t.get("EXT_texture_compression_rgtc"),o!==null){if(r===vh)return o.COMPRESSED_RED_RGTC1_EXT;if(r===Mp)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===wp)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===Sp)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===ds?n?i.UNSIGNED_INT_24_8:(o=t.get("WEBGL_depth_texture"),o!==null?o.UNSIGNED_INT_24_8_WEBGL:null):i[r]!==void 0?i[r]:null}return{convert:s}}var xu=class extends on{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},fn=class extends Rn{constructor(){super(),this.isGroup=!0,this.type="Group"}},MM={type:"move"},aa=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new fn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new fn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new C,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new C),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new fn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new C,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new C),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let g of t.hand.values()){let d=e.getJointPose(g,n),m=this._getHandJoint(c,g);d!==null&&(m.matrix.fromArray(d.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=d.radius),m.visible=d!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),p=.02,y=.005;c.inputState.pinching&&f>p+y?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=p-y&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(MM)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new fn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},vu=class extends Fi{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,p=null,y=null,g=e.getContextAttributes(),d=null,m=null,x=[],_=[],b=new ct,R=null,w=new on;w.layers.enable(1),w.viewport=new te;let A=new on;A.layers.enable(2),A.viewport=new te;let W=[w,A],v=new xu;v.layers.enable(1),v.layers.enable(2);let T=null,O=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(B){let Q=x[B];return Q===void 0&&(Q=new aa,x[B]=Q),Q.getTargetRaySpace()},this.getControllerGrip=function(B){let Q=x[B];return Q===void 0&&(Q=new aa,x[B]=Q),Q.getGripSpace()},this.getHand=function(B){let Q=x[B];return Q===void 0&&(Q=new aa,x[B]=Q),Q.getHandSpace()};function j(B){let Q=_.indexOf(B.inputSource);if(Q===-1)return;let ht=x[Q];ht!==void 0&&(ht.update(B.inputSource,B.frame,c||a),ht.dispatchEvent({type:B.type,data:B.inputSource}))}function J(){s.removeEventListener("select",j),s.removeEventListener("selectstart",j),s.removeEventListener("selectend",j),s.removeEventListener("squeeze",j),s.removeEventListener("squeezestart",j),s.removeEventListener("squeezeend",j),s.removeEventListener("end",J),s.removeEventListener("inputsourceschange",P);for(let B=0;B<x.length;B++){let Q=_[B];Q!==null&&(_[B]=null,x[B].disconnect(Q))}T=null,O=null,t.setRenderTarget(d),p=null,f=null,u=null,s=null,m=null,nt.stop(),n.isPresenting=!1,t.setPixelRatio(R),t.setSize(b.width,b.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(B){r=B,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(B){o=B,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(B){c=B},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return u},this.getFrame=function(){return y},this.getSession=function(){return s},this.setSession=async function(B){if(s=B,s!==null){if(d=t.getRenderTarget(),s.addEventListener("select",j),s.addEventListener("selectstart",j),s.addEventListener("selectend",j),s.addEventListener("squeeze",j),s.addEventListener("squeezestart",j),s.addEventListener("squeezeend",j),s.addEventListener("end",J),s.addEventListener("inputsourceschange",P),g.xrCompatible!==!0&&await e.makeXRCompatible(),R=t.getPixelRatio(),t.getSize(b),s.renderState.layers===void 0||t.capabilities.isWebGL2===!1){let Q={antialias:s.renderState.layers===void 0?g.antialias:!0,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,e,Q),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),m=new ci(p.framebufferWidth,p.framebufferHeight,{format:Bn,type:Oi,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let Q=null,ht=null,I=null;g.depth&&(I=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Q=g.stencil?fr:fs,ht=g.stencil?ds:Li);let X={colorFormat:e.RGBA8,depthFormat:I,scaleFactor:r};u=new XRWebGLBinding(s,e),f=u.createProjectionLayer(X),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),m=new ci(f.textureWidth,f.textureHeight,{format:Bn,type:Oi,depthTexture:new ll(f.textureWidth,f.textureHeight,ht,void 0,void 0,void 0,void 0,void 0,void 0,Q),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0});let lt=t.properties.get(m);lt.__ignoreDepthValues=f.ignoreDepthValues}m.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),nt.setContext(s),nt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function P(B){for(let Q=0;Q<B.removed.length;Q++){let ht=B.removed[Q],I=_.indexOf(ht);I>=0&&(_[I]=null,x[I].disconnect(ht))}for(let Q=0;Q<B.added.length;Q++){let ht=B.added[Q],I=_.indexOf(ht);if(I===-1){for(let lt=0;lt<x.length;lt++)if(lt>=_.length){_.push(ht),I=lt;break}else if(_[lt]===null){_[lt]=ht,I=lt;break}if(I===-1)break}let X=x[I];X&&X.connect(ht)}}let F=new C,H=new C;function Z(B,Q,ht){F.setFromMatrixPosition(Q.matrixWorld),H.setFromMatrixPosition(ht.matrixWorld);let I=F.distanceTo(H),X=Q.projectionMatrix.elements,lt=ht.projectionMatrix.elements,ft=X[14]/(X[10]-1),bt=X[14]/(X[10]+1),Kt=(X[9]+1)/X[5],z=(X[9]-1)/X[5],tn=(X[8]-1)/X[0],Et=(lt[8]+1)/lt[0],kt=ft*tn,Mt=ft*Et,be=I/(-tn+Et),Vt=be*-tn;Q.matrixWorld.decompose(B.position,B.quaternion,B.scale),B.translateX(Vt),B.translateZ(be),B.matrixWorld.compose(B.position,B.quaternion,B.scale),B.matrixWorldInverse.copy(B.matrixWorld).invert();let E=ft+be,M=bt+be,G=kt-Vt,rt=Mt+(I-Vt),st=Kt*bt/M*E,at=z*bt/M*E;B.projectionMatrix.makePerspective(G,rt,st,at,E,M),B.projectionMatrixInverse.copy(B.projectionMatrix).invert()}function U(B,Q){Q===null?B.matrixWorld.copy(B.matrix):B.matrixWorld.multiplyMatrices(Q.matrixWorld,B.matrix),B.matrixWorldInverse.copy(B.matrixWorld).invert()}this.updateCamera=function(B){if(s===null)return;v.near=A.near=w.near=B.near,v.far=A.far=w.far=B.far,(T!==v.near||O!==v.far)&&(s.updateRenderState({depthNear:v.near,depthFar:v.far}),T=v.near,O=v.far);let Q=B.parent,ht=v.cameras;U(v,Q);for(let I=0;I<ht.length;I++)U(ht[I],Q);ht.length===2?Z(v,w,A):v.projectionMatrix.copy(w.projectionMatrix),D(B,v,Q)};function D(B,Q,ht){ht===null?B.matrix.copy(Q.matrixWorld):(B.matrix.copy(ht.matrixWorld),B.matrix.invert(),B.matrix.multiply(Q.matrixWorld)),B.matrix.decompose(B.position,B.quaternion,B.scale),B.updateMatrixWorld(!0),B.projectionMatrix.copy(Q.projectionMatrix),B.projectionMatrixInverse.copy(Q.projectionMatrixInverse),B.isPerspectiveCamera&&(B.fov=su*2*Math.atan(1/B.projectionMatrix.elements[5]),B.zoom=1)}this.getCamera=function(){return v},this.getFoveation=function(){if(!(f===null&&p===null))return l},this.setFoveation=function(B){l=B,f!==null&&(f.fixedFoveation=B),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=B)};let K=null;function tt(B,Q){if(h=Q.getViewerPose(c||a),y=Q,h!==null){let ht=h.views;p!==null&&(t.setRenderTargetFramebuffer(m,p.framebuffer),t.setRenderTarget(m));let I=!1;ht.length!==v.cameras.length&&(v.cameras.length=0,I=!0);for(let X=0;X<ht.length;X++){let lt=ht[X],ft=null;if(p!==null)ft=p.getViewport(lt);else{let Kt=u.getViewSubImage(f,lt);ft=Kt.viewport,X===0&&(t.setRenderTargetTextures(m,Kt.colorTexture,f.ignoreDepthValues?void 0:Kt.depthStencilTexture),t.setRenderTarget(m))}let bt=W[X];bt===void 0&&(bt=new on,bt.layers.enable(X),bt.viewport=new te,W[X]=bt),bt.matrix.fromArray(lt.transform.matrix),bt.matrix.decompose(bt.position,bt.quaternion,bt.scale),bt.projectionMatrix.fromArray(lt.projectionMatrix),bt.projectionMatrixInverse.copy(bt.projectionMatrix).invert(),bt.viewport.set(ft.x,ft.y,ft.width,ft.height),X===0&&(v.matrix.copy(bt.matrix),v.matrix.decompose(v.position,v.quaternion,v.scale)),I===!0&&v.cameras.push(bt)}}for(let ht=0;ht<x.length;ht++){let I=_[ht],X=x[ht];I!==null&&X!==void 0&&X.update(I,Q,c||a)}K&&K(B,Q),Q.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Q}),y=null}let nt=new z0;nt.setAnimationLoop(tt),this.setAnimationLoop=function(B){K=B},this.dispose=function(){}}};function wM(i,t){function e(d,m){d.matrixAutoUpdate===!0&&d.updateMatrix(),m.value.copy(d.matrix)}function n(d,m){m.color.getRGB(d.fogColor.value,H0(i)),m.isFog?(d.fogNear.value=m.near,d.fogFar.value=m.far):m.isFogExp2&&(d.fogDensity.value=m.density)}function s(d,m,x,_,b){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(d,m):m.isMeshToonMaterial?(r(d,m),u(d,m)):m.isMeshPhongMaterial?(r(d,m),h(d,m)):m.isMeshStandardMaterial?(r(d,m),f(d,m),m.isMeshPhysicalMaterial&&p(d,m,b)):m.isMeshMatcapMaterial?(r(d,m),y(d,m)):m.isMeshDepthMaterial?r(d,m):m.isMeshDistanceMaterial?(r(d,m),g(d,m)):m.isMeshNormalMaterial?r(d,m):m.isLineBasicMaterial?(a(d,m),m.isLineDashedMaterial&&o(d,m)):m.isPointsMaterial?l(d,m,x,_):m.isSpriteMaterial?c(d,m):m.isShadowMaterial?(d.color.value.copy(m.color),d.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(d,m){d.opacity.value=m.opacity,m.color&&d.diffuse.value.copy(m.color),m.emissive&&d.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(d.map.value=m.map,e(m.map,d.mapTransform)),m.alphaMap&&(d.alphaMap.value=m.alphaMap,e(m.alphaMap,d.alphaMapTransform)),m.bumpMap&&(d.bumpMap.value=m.bumpMap,e(m.bumpMap,d.bumpMapTransform),d.bumpScale.value=m.bumpScale,m.side===pn&&(d.bumpScale.value*=-1)),m.normalMap&&(d.normalMap.value=m.normalMap,e(m.normalMap,d.normalMapTransform),d.normalScale.value.copy(m.normalScale),m.side===pn&&d.normalScale.value.negate()),m.displacementMap&&(d.displacementMap.value=m.displacementMap,e(m.displacementMap,d.displacementMapTransform),d.displacementScale.value=m.displacementScale,d.displacementBias.value=m.displacementBias),m.emissiveMap&&(d.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,d.emissiveMapTransform)),m.specularMap&&(d.specularMap.value=m.specularMap,e(m.specularMap,d.specularMapTransform)),m.alphaTest>0&&(d.alphaTest.value=m.alphaTest);let x=t.get(m).envMap;if(x&&(d.envMap.value=x,d.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,d.reflectivity.value=m.reflectivity,d.ior.value=m.ior,d.refractionRatio.value=m.refractionRatio),m.lightMap){d.lightMap.value=m.lightMap;let _=i._useLegacyLights===!0?Math.PI:1;d.lightMapIntensity.value=m.lightMapIntensity*_,e(m.lightMap,d.lightMapTransform)}m.aoMap&&(d.aoMap.value=m.aoMap,d.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,d.aoMapTransform))}function a(d,m){d.diffuse.value.copy(m.color),d.opacity.value=m.opacity,m.map&&(d.map.value=m.map,e(m.map,d.mapTransform))}function o(d,m){d.dashSize.value=m.dashSize,d.totalSize.value=m.dashSize+m.gapSize,d.scale.value=m.scale}function l(d,m,x,_){d.diffuse.value.copy(m.color),d.opacity.value=m.opacity,d.size.value=m.size*x,d.scale.value=_*.5,m.map&&(d.map.value=m.map,e(m.map,d.uvTransform)),m.alphaMap&&(d.alphaMap.value=m.alphaMap,e(m.alphaMap,d.alphaMapTransform)),m.alphaTest>0&&(d.alphaTest.value=m.alphaTest)}function c(d,m){d.diffuse.value.copy(m.color),d.opacity.value=m.opacity,d.rotation.value=m.rotation,m.map&&(d.map.value=m.map,e(m.map,d.mapTransform)),m.alphaMap&&(d.alphaMap.value=m.alphaMap,e(m.alphaMap,d.alphaMapTransform)),m.alphaTest>0&&(d.alphaTest.value=m.alphaTest)}function h(d,m){d.specular.value.copy(m.specular),d.shininess.value=Math.max(m.shininess,1e-4)}function u(d,m){m.gradientMap&&(d.gradientMap.value=m.gradientMap)}function f(d,m){d.metalness.value=m.metalness,m.metalnessMap&&(d.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,d.metalnessMapTransform)),d.roughness.value=m.roughness,m.roughnessMap&&(d.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,d.roughnessMapTransform)),t.get(m).envMap&&(d.envMapIntensity.value=m.envMapIntensity)}function p(d,m,x){d.ior.value=m.ior,m.sheen>0&&(d.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),d.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(d.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,d.sheenColorMapTransform)),m.sheenRoughnessMap&&(d.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,d.sheenRoughnessMapTransform))),m.clearcoat>0&&(d.clearcoat.value=m.clearcoat,d.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(d.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,d.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(d.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,d.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(d.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,d.clearcoatNormalMapTransform),d.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===pn&&d.clearcoatNormalScale.value.negate())),m.iridescence>0&&(d.iridescence.value=m.iridescence,d.iridescenceIOR.value=m.iridescenceIOR,d.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],d.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(d.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,d.iridescenceMapTransform)),m.iridescenceThicknessMap&&(d.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,d.iridescenceThicknessMapTransform))),m.transmission>0&&(d.transmission.value=m.transmission,d.transmissionSamplerMap.value=x.texture,d.transmissionSamplerSize.value.set(x.width,x.height),m.transmissionMap&&(d.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,d.transmissionMapTransform)),d.thickness.value=m.thickness,m.thicknessMap&&(d.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,d.thicknessMapTransform)),d.attenuationDistance.value=m.attenuationDistance,d.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(d.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(d.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,d.anisotropyMapTransform))),d.specularIntensity.value=m.specularIntensity,d.specularColor.value.copy(m.specularColor),m.specularColorMap&&(d.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,d.specularColorMapTransform)),m.specularIntensityMap&&(d.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,d.specularIntensityMapTransform))}function y(d,m){m.matcap&&(d.matcap.value=m.matcap)}function g(d,m){let x=t.get(m).light;d.referencePosition.value.setFromMatrixPosition(x.matrixWorld),d.nearDistance.value=x.shadow.camera.near,d.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function SM(i,t,e,n){let s={},r={},a=[],o=e.isWebGL2?i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS):0;function l(x,_){let b=_.program;n.uniformBlockBinding(x,b)}function c(x,_){let b=s[x.id];b===void 0&&(y(x),b=h(x),s[x.id]=b,x.addEventListener("dispose",d));let R=_.program;n.updateUBOMapping(x,R);let w=t.render.frame;r[x.id]!==w&&(f(x),r[x.id]=w)}function h(x){let _=u();x.__bindingPointIndex=_;let b=i.createBuffer(),R=x.__size,w=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,b),i.bufferData(i.UNIFORM_BUFFER,R,w),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,_,b),b}function u(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(x){let _=s[x.id],b=x.uniforms,R=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,_);for(let w=0,A=b.length;w<A;w++){let W=Array.isArray(b[w])?b[w]:[b[w]];for(let v=0,T=W.length;v<T;v++){let O=W[v];if(p(O,w,v,R)===!0){let j=O.__offset,J=Array.isArray(O.value)?O.value:[O.value],P=0;for(let F=0;F<J.length;F++){let H=J[F],Z=g(H);typeof H=="number"||typeof H=="boolean"?(O.__data[0]=H,i.bufferSubData(i.UNIFORM_BUFFER,j+P,O.__data)):H.isMatrix3?(O.__data[0]=H.elements[0],O.__data[1]=H.elements[1],O.__data[2]=H.elements[2],O.__data[3]=0,O.__data[4]=H.elements[3],O.__data[5]=H.elements[4],O.__data[6]=H.elements[5],O.__data[7]=0,O.__data[8]=H.elements[6],O.__data[9]=H.elements[7],O.__data[10]=H.elements[8],O.__data[11]=0):(H.toArray(O.__data,P),P+=Z.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,j,O.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(x,_,b,R){let w=x.value,A=_+"_"+b;if(R[A]===void 0)return typeof w=="number"||typeof w=="boolean"?R[A]=w:R[A]=w.clone(),!0;{let W=R[A];if(typeof w=="number"||typeof w=="boolean"){if(W!==w)return R[A]=w,!0}else if(W.equals(w)===!1)return W.copy(w),!0}return!1}function y(x){let _=x.uniforms,b=0,R=16;for(let A=0,W=_.length;A<W;A++){let v=Array.isArray(_[A])?_[A]:[_[A]];for(let T=0,O=v.length;T<O;T++){let j=v[T],J=Array.isArray(j.value)?j.value:[j.value];for(let P=0,F=J.length;P<F;P++){let H=J[P],Z=g(H),U=b%R;U!==0&&R-U<Z.boundary&&(b+=R-U),j.__data=new Float32Array(Z.storage/Float32Array.BYTES_PER_ELEMENT),j.__offset=b,b+=Z.storage}}}let w=b%R;return w>0&&(b+=R-w),x.__size=b,x.__cache={},this}function g(x){let _={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(_.boundary=4,_.storage=4):x.isVector2?(_.boundary=8,_.storage=8):x.isVector3||x.isColor?(_.boundary=16,_.storage=12):x.isVector4?(_.boundary=16,_.storage=16):x.isMatrix3?(_.boundary=48,_.storage=48):x.isMatrix4?(_.boundary=64,_.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),_}function d(x){let _=x.target;_.removeEventListener("dispose",d);let b=a.indexOf(_.__bindingPointIndex);a.splice(b,1),i.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function m(){for(let x in s)i.deleteBuffer(s[x]);a=[],s={},r={}}return{bind:l,update:c,dispose:m}}var pa=class{constructor(t={}){let{canvas:e=U_(),context:n=null,depth:s=!0,stencil:r=!0,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1}=t;this.isWebGLRenderer=!0;let f;n!==null?f=n.getContextAttributes().alpha:f=a;let p=new Uint32Array(4),y=new Int32Array(4),g=null,d=null,m=[],x=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ae,this._useLegacyLights=!1,this.toneMapping=ki,this.toneMappingExposure=1;let _=this,b=!1,R=0,w=0,A=null,W=-1,v=null,T=new te,O=new te,j=null,J=new Nt(0),P=0,F=e.width,H=e.height,Z=1,U=null,D=null,K=new te(0,0,F,H),tt=new te(0,0,F,H),nt=!1,B=new al,Q=!1,ht=!1,I=null,X=new me,lt=new ct,ft=new C,bt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function Kt(){return A===null?Z:1}let z=n;function tn(S,N){for(let $=0;$<S.length;$++){let q=S[$],V=e.getContext(q,N);if(V!==null)return V}return null}try{let S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Vu}`),e.addEventListener("webglcontextlost",ut,!1),e.addEventListener("webglcontextrestored",L,!1),e.addEventListener("webglcontextcreationerror",pt,!1),z===null){let N=["webgl2","webgl","experimental-webgl"];if(_.isWebGL1Renderer===!0&&N.shift(),z=tn(N,S),z===null)throw tn(N)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&z instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),z.getShaderPrecisionFormat===void 0&&(z.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(S){throw console.error("THREE.WebGLRenderer: "+S.message),S}let Et,kt,Mt,be,Vt,E,M,G,rt,st,at,wt,gt,xt,Pt,Gt,it,ie,Yt,Dt,Tt,vt,Ht,ne;function Te(){Et=new G2(z),kt=new N2(z,Et,t),Et.init(kt),vt=new bM(z,Et,kt),Mt=new xM(z,Et,kt),be=new X2(z),Vt=new oM,E=new vM(z,Et,Mt,Vt,kt,vt,be),M=new B2(_),G=new V2(_),rt=new tx(z,kt),Ht=new k2(z,Et,rt,kt),st=new $2(z,rt,be,Ht),at=new Z2(z,st,rt,be),Yt=new K2(z,kt,E),Gt=new F2(Vt),wt=new aM(_,M,G,Et,kt,Ht,Gt),gt=new wM(_,Vt),xt=new cM,Pt=new mM(Et,kt),ie=new D2(_,M,G,Mt,at,f,l),it=new _M(_,at,kt),ne=new SM(z,be,kt,Mt),Dt=new O2(z,Et,be,kt),Tt=new W2(z,Et,be,kt),be.programs=wt.programs,_.capabilities=kt,_.extensions=Et,_.properties=Vt,_.renderLists=xt,_.shadowMap=it,_.state=Mt,_.info=be}Te();let Wt=new vu(_,z);this.xr=Wt,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let S=Et.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=Et.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return Z},this.setPixelRatio=function(S){S!==void 0&&(Z=S,this.setSize(F,H,!1))},this.getSize=function(S){return S.set(F,H)},this.setSize=function(S,N,$=!0){if(Wt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}F=S,H=N,e.width=Math.floor(S*Z),e.height=Math.floor(N*Z),$===!0&&(e.style.width=S+"px",e.style.height=N+"px"),this.setViewport(0,0,S,N)},this.getDrawingBufferSize=function(S){return S.set(F*Z,H*Z).floor()},this.setDrawingBufferSize=function(S,N,$){F=S,H=N,Z=$,e.width=Math.floor(S*$),e.height=Math.floor(N*$),this.setViewport(0,0,S,N)},this.getCurrentViewport=function(S){return S.copy(T)},this.getViewport=function(S){return S.copy(K)},this.setViewport=function(S,N,$,q){S.isVector4?K.set(S.x,S.y,S.z,S.w):K.set(S,N,$,q),Mt.viewport(T.copy(K).multiplyScalar(Z).floor())},this.getScissor=function(S){return S.copy(tt)},this.setScissor=function(S,N,$,q){S.isVector4?tt.set(S.x,S.y,S.z,S.w):tt.set(S,N,$,q),Mt.scissor(O.copy(tt).multiplyScalar(Z).floor())},this.getScissorTest=function(){return nt},this.setScissorTest=function(S){Mt.setScissorTest(nt=S)},this.setOpaqueSort=function(S){U=S},this.setTransparentSort=function(S){D=S},this.getClearColor=function(S){return S.copy(ie.getClearColor())},this.setClearColor=function(){ie.setClearColor.apply(ie,arguments)},this.getClearAlpha=function(){return ie.getClearAlpha()},this.setClearAlpha=function(){ie.setClearAlpha.apply(ie,arguments)},this.clear=function(S=!0,N=!0,$=!0){let q=0;if(S){let V=!1;if(A!==null){let yt=A.texture.format;V=yt===L0||yt===I0||yt===P0}if(V){let yt=A.texture.type,St=yt===Oi||yt===Li||yt===Gu||yt===ds||yt===R0||yt===C0,Ct=ie.getClearColor(),Lt=ie.getClearAlpha(),$t=Ct.r,Ot=Ct.g,Ft=Ct.b;St?(p[0]=$t,p[1]=Ot,p[2]=Ft,p[3]=Lt,z.clearBufferuiv(z.COLOR,0,p)):(y[0]=$t,y[1]=Ot,y[2]=Ft,y[3]=Lt,z.clearBufferiv(z.COLOR,0,y))}else q|=z.COLOR_BUFFER_BIT}N&&(q|=z.DEPTH_BUFFER_BIT),$&&(q|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ut,!1),e.removeEventListener("webglcontextrestored",L,!1),e.removeEventListener("webglcontextcreationerror",pt,!1),xt.dispose(),Pt.dispose(),Vt.dispose(),M.dispose(),G.dispose(),at.dispose(),Ht.dispose(),ne.dispose(),wt.dispose(),Wt.dispose(),Wt.removeEventListener("sessionstart",en),Wt.removeEventListener("sessionend",de),I&&(I.dispose(),I=null),nn.stop()};function ut(S){S.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),b=!0}function L(){console.log("THREE.WebGLRenderer: Context Restored."),b=!1;let S=be.autoReset,N=it.enabled,$=it.autoUpdate,q=it.needsUpdate,V=it.type;Te(),be.autoReset=S,it.enabled=N,it.autoUpdate=$,it.needsUpdate=q,it.type=V}function pt(S){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function mt(S){let N=S.target;N.removeEventListener("dispose",mt),It(N)}function It(S){At(S),Vt.remove(S)}function At(S){let N=Vt.get(S).programs;N!==void 0&&(N.forEach(function($){wt.releaseProgram($)}),S.isShaderMaterial&&wt.releaseShaderCache(S))}this.renderBufferDirect=function(S,N,$,q,V,yt){N===null&&(N=bt);let St=V.isMesh&&V.matrixWorld.determinant()<0,Ct=Q1(S,N,$,q,V);Mt.setMaterial(q,St);let Lt=$.index,$t=1;if(q.wireframe===!0){if(Lt=st.getWireframeAttribute($),Lt===void 0)return;$t=2}let Ot=$.drawRange,Ft=$.attributes.position,Re=Ot.start*$t,bn=(Ot.start+Ot.count)*$t;yt!==null&&(Re=Math.max(Re,yt.start*$t),bn=Math.min(bn,(yt.start+yt.count)*$t)),Lt!==null?(Re=Math.max(Re,0),bn=Math.min(bn,Lt.count)):Ft!=null&&(Re=Math.max(Re,0),bn=Math.min(bn,Ft.count));let Be=bn-Re;if(Be<0||Be===1/0)return;Ht.setup(V,q,Ct,$,Lt);let jn,Me=Dt;if(Lt!==null&&(jn=rt.get(Lt),Me=Tt,Me.setIndex(jn)),V.isMesh)q.wireframe===!0?(Mt.setLineWidth(q.wireframeLinewidth*Kt()),Me.setMode(z.LINES)):Me.setMode(z.TRIANGLES);else if(V.isLine){let Xt=q.linewidth;Xt===void 0&&(Xt=1),Mt.setLineWidth(Xt*Kt()),V.isLineSegments?Me.setMode(z.LINES):V.isLineLoop?Me.setMode(z.LINE_LOOP):Me.setMode(z.LINE_STRIP)}else V.isPoints?Me.setMode(z.POINTS):V.isSprite&&Me.setMode(z.TRIANGLES);if(V.isBatchedMesh)Me.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else if(V.isInstancedMesh)Me.renderInstances(Re,Be,V.count);else if($.isInstancedBufferGeometry){let Xt=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,Yc=Math.min($.instanceCount,Xt);Me.renderInstances(Re,Be,Yc)}else Me.render(Re,Be)};function he(S,N,$){S.transparent===!0&&S.side===De&&S.forceSinglePass===!1?(S.side=pn,S.needsUpdate=!0,Ja(S,N,$),S.side=Ni,S.needsUpdate=!0,Ja(S,N,$),S.side=De):Ja(S,N,$)}this.compile=function(S,N,$=null){$===null&&($=S),d=Pt.get($),d.init(),x.push(d),$.traverseVisible(function(V){V.isLight&&V.layers.test(N.layers)&&(d.pushLight(V),V.castShadow&&d.pushShadow(V))}),S!==$&&S.traverseVisible(function(V){V.isLight&&V.layers.test(N.layers)&&(d.pushLight(V),V.castShadow&&d.pushShadow(V))}),d.setupLights(_._useLegacyLights);let q=new Set;return S.traverse(function(V){let yt=V.material;if(yt)if(Array.isArray(yt))for(let St=0;St<yt.length;St++){let Ct=yt[St];he(Ct,$,V),q.add(Ct)}else he(yt,$,V),q.add(yt)}),x.pop(),d=null,q},this.compileAsync=function(S,N,$=null){let q=this.compile(S,N,$);return new Promise(V=>{function yt(){if(q.forEach(function(St){Vt.get(St).currentProgram.isReady()&&q.delete(St)}),q.size===0){V(S);return}setTimeout(yt,10)}Et.get("KHR_parallel_shader_compile")!==null?yt():setTimeout(yt,10)})};let ue=null;function Fe(S){ue&&ue(S)}function en(){nn.stop()}function de(){nn.start()}let nn=new z0;nn.setAnimationLoop(Fe),typeof self<"u"&&nn.setContext(self),this.setAnimationLoop=function(S){ue=S,Wt.setAnimationLoop(S),S===null?nn.stop():nn.start()},Wt.addEventListener("sessionstart",en),Wt.addEventListener("sessionend",de),this.render=function(S,N){if(N!==void 0&&N.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(b===!0)return;S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),Wt.enabled===!0&&Wt.isPresenting===!0&&(Wt.cameraAutoUpdate===!0&&Wt.updateCamera(N),N=Wt.getCamera()),S.isScene===!0&&S.onBeforeRender(_,S,N,A),d=Pt.get(S,x.length),d.init(),x.push(d),X.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),B.setFromProjectionMatrix(X),ht=this.localClippingEnabled,Q=Gt.init(this.clippingPlanes,ht),g=xt.get(S,m.length),g.init(),m.push(g),Gn(S,N,0,_.sortObjects),g.finish(),_.sortObjects===!0&&g.sort(U,D),this.info.render.frame++,Q===!0&&Gt.beginShadows();let $=d.state.shadowsArray;if(it.render($,S,N),Q===!0&&Gt.endShadows(),this.info.autoReset===!0&&this.info.reset(),ie.render(g,S),d.setupLights(_._useLegacyLights),N.isArrayCamera){let q=N.cameras;for(let V=0,yt=q.length;V<yt;V++){let St=q[V];nf(g,S,St,St.viewport)}}else nf(g,S,N);A!==null&&(E.updateMultisampleRenderTarget(A),E.updateRenderTargetMipmap(A)),S.isScene===!0&&S.onAfterRender(_,S,N),Ht.resetDefaultState(),W=-1,v=null,x.pop(),x.length>0?d=x[x.length-1]:d=null,m.pop(),m.length>0?g=m[m.length-1]:g=null};function Gn(S,N,$,q){if(S.visible===!1)return;if(S.layers.test(N.layers)){if(S.isGroup)$=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(N);else if(S.isLight)d.pushLight(S),S.castShadow&&d.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||B.intersectsSprite(S)){q&&ft.setFromMatrixPosition(S.matrixWorld).applyMatrix4(X);let St=at.update(S),Ct=S.material;Ct.visible&&g.push(S,St,Ct,$,ft.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||B.intersectsObject(S))){let St=at.update(S),Ct=S.material;if(q&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),ft.copy(S.boundingSphere.center)):(St.boundingSphere===null&&St.computeBoundingSphere(),ft.copy(St.boundingSphere.center)),ft.applyMatrix4(S.matrixWorld).applyMatrix4(X)),Array.isArray(Ct)){let Lt=St.groups;for(let $t=0,Ot=Lt.length;$t<Ot;$t++){let Ft=Lt[$t],Re=Ct[Ft.materialIndex];Re&&Re.visible&&g.push(S,St,Re,$,ft.z,Ft)}}else Ct.visible&&g.push(S,St,Ct,$,ft.z,null)}}let yt=S.children;for(let St=0,Ct=yt.length;St<Ct;St++)Gn(yt[St],N,$,q)}function nf(S,N,$,q){let V=S.opaque,yt=S.transmissive,St=S.transparent;d.setupLightsView($),Q===!0&&Gt.setGlobalState(_.clippingPlanes,$),yt.length>0&&j1(V,yt,N,$),q&&Mt.viewport(T.copy(q)),V.length>0&&Za(V,N,$),yt.length>0&&Za(yt,N,$),St.length>0&&Za(St,N,$),Mt.buffers.depth.setTest(!0),Mt.buffers.depth.setMask(!0),Mt.buffers.color.setMask(!0),Mt.setPolygonOffset(!1)}function j1(S,N,$,q){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;let yt=kt.isWebGL2;I===null&&(I=new ci(1,1,{generateMipmaps:!0,type:Et.has("EXT_color_buffer_half_float")?ha:Oi,minFilter:ms,samples:yt?4:0})),_.getDrawingBufferSize(lt),yt?I.setSize(lt.x,lt.y):I.setSize(ru(lt.x),ru(lt.y));let St=_.getRenderTarget();_.setRenderTarget(I),_.getClearColor(J),P=_.getClearAlpha(),P<1&&_.setClearColor(16777215,.5),_.clear();let Ct=_.toneMapping;_.toneMapping=ki,Za(S,$,q),E.updateMultisampleRenderTarget(I),E.updateRenderTargetMipmap(I);let Lt=!1;for(let $t=0,Ot=N.length;$t<Ot;$t++){let Ft=N[$t],Re=Ft.object,bn=Ft.geometry,Be=Ft.material,jn=Ft.group;if(Be.side===De&&Re.layers.test(q.layers)){let Me=Be.side;Be.side=pn,Be.needsUpdate=!0,sf(Re,$,q,bn,Be,jn),Be.side=Me,Be.needsUpdate=!0,Lt=!0}}Lt===!0&&(E.updateMultisampleRenderTarget(I),E.updateRenderTargetMipmap(I)),_.setRenderTarget(St),_.setClearColor(J,P),_.toneMapping=Ct}function Za(S,N,$){let q=N.isScene===!0?N.overrideMaterial:null;for(let V=0,yt=S.length;V<yt;V++){let St=S[V],Ct=St.object,Lt=St.geometry,$t=q===null?St.material:q,Ot=St.group;Ct.layers.test($.layers)&&sf(Ct,N,$,Lt,$t,Ot)}}function sf(S,N,$,q,V,yt){S.onBeforeRender(_,N,$,q,V,yt),S.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),V.onBeforeRender(_,N,$,q,S,yt),V.transparent===!0&&V.side===De&&V.forceSinglePass===!1?(V.side=pn,V.needsUpdate=!0,_.renderBufferDirect($,N,q,V,S,yt),V.side=Ni,V.needsUpdate=!0,_.renderBufferDirect($,N,q,V,S,yt),V.side=De):_.renderBufferDirect($,N,q,V,S,yt),S.onAfterRender(_,N,$,q,V,yt)}function Ja(S,N,$){N.isScene!==!0&&(N=bt);let q=Vt.get(S),V=d.state.lights,yt=d.state.shadowsArray,St=V.state.version,Ct=wt.getParameters(S,V.state,yt,N,$),Lt=wt.getProgramCacheKey(Ct),$t=q.programs;q.environment=S.isMeshStandardMaterial?N.environment:null,q.fog=N.fog,q.envMap=(S.isMeshStandardMaterial?G:M).get(S.envMap||q.environment),$t===void 0&&(S.addEventListener("dispose",mt),$t=new Map,q.programs=$t);let Ot=$t.get(Lt);if(Ot!==void 0){if(q.currentProgram===Ot&&q.lightsStateVersion===St)return af(S,Ct),Ot}else Ct.uniforms=wt.getUniforms(S),S.onBuild($,Ct,_),S.onBeforeCompile(Ct,_),Ot=wt.acquireProgram(Ct,Lt),$t.set(Lt,Ot),q.uniforms=Ct.uniforms;let Ft=q.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Ft.clippingPlanes=Gt.uniform),af(S,Ct),q.needsLights=ey(S),q.lightsStateVersion=St,q.needsLights&&(Ft.ambientLightColor.value=V.state.ambient,Ft.lightProbe.value=V.state.probe,Ft.directionalLights.value=V.state.directional,Ft.directionalLightShadows.value=V.state.directionalShadow,Ft.spotLights.value=V.state.spot,Ft.spotLightShadows.value=V.state.spotShadow,Ft.rectAreaLights.value=V.state.rectArea,Ft.ltc_1.value=V.state.rectAreaLTC1,Ft.ltc_2.value=V.state.rectAreaLTC2,Ft.pointLights.value=V.state.point,Ft.pointLightShadows.value=V.state.pointShadow,Ft.hemisphereLights.value=V.state.hemi,Ft.directionalShadowMap.value=V.state.directionalShadowMap,Ft.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Ft.spotShadowMap.value=V.state.spotShadowMap,Ft.spotLightMatrix.value=V.state.spotLightMatrix,Ft.spotLightMap.value=V.state.spotLightMap,Ft.pointShadowMap.value=V.state.pointShadowMap,Ft.pointShadowMatrix.value=V.state.pointShadowMatrix),q.currentProgram=Ot,q.uniformsList=null,Ot}function rf(S){if(S.uniformsList===null){let N=S.currentProgram.getUniforms();S.uniformsList=hr.seqWithValue(N.seq,S.uniforms)}return S.uniformsList}function af(S,N){let $=Vt.get(S);$.outputColorSpace=N.outputColorSpace,$.batching=N.batching,$.instancing=N.instancing,$.instancingColor=N.instancingColor,$.skinning=N.skinning,$.morphTargets=N.morphTargets,$.morphNormals=N.morphNormals,$.morphColors=N.morphColors,$.morphTargetsCount=N.morphTargetsCount,$.numClippingPlanes=N.numClippingPlanes,$.numIntersection=N.numClipIntersection,$.vertexAlphas=N.vertexAlphas,$.vertexTangents=N.vertexTangents,$.toneMapping=N.toneMapping}function Q1(S,N,$,q,V){N.isScene!==!0&&(N=bt),E.resetTextureUnits();let yt=N.fog,St=q.isMeshStandardMaterial?N.environment:null,Ct=A===null?_.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Ve,Lt=(q.isMeshStandardMaterial?G:M).get(q.envMap||St),$t=q.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,Ot=!!$.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),Ft=!!$.morphAttributes.position,Re=!!$.morphAttributes.normal,bn=!!$.morphAttributes.color,Be=ki;q.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Be=_.toneMapping);let jn=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,Me=jn!==void 0?jn.length:0,Xt=Vt.get(q),Yc=d.state.lights;if(Q===!0&&(ht===!0||S!==v)){let Tn=S===v&&q.id===W;Gt.setState(q,S,Tn)}let Ee=!1;q.version===Xt.__version?(Xt.needsLights&&Xt.lightsStateVersion!==Yc.state.version||Xt.outputColorSpace!==Ct||V.isBatchedMesh&&Xt.batching===!1||!V.isBatchedMesh&&Xt.batching===!0||V.isInstancedMesh&&Xt.instancing===!1||!V.isInstancedMesh&&Xt.instancing===!0||V.isSkinnedMesh&&Xt.skinning===!1||!V.isSkinnedMesh&&Xt.skinning===!0||V.isInstancedMesh&&Xt.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Xt.instancingColor===!1&&V.instanceColor!==null||Xt.envMap!==Lt||q.fog===!0&&Xt.fog!==yt||Xt.numClippingPlanes!==void 0&&(Xt.numClippingPlanes!==Gt.numPlanes||Xt.numIntersection!==Gt.numIntersection)||Xt.vertexAlphas!==$t||Xt.vertexTangents!==Ot||Xt.morphTargets!==Ft||Xt.morphNormals!==Re||Xt.morphColors!==bn||Xt.toneMapping!==Be||kt.isWebGL2===!0&&Xt.morphTargetsCount!==Me)&&(Ee=!0):(Ee=!0,Xt.__version=q.version);let ji=Xt.currentProgram;Ee===!0&&(ji=Ja(q,N,V));let of=!1,Hr=!1,Kc=!1,qe=ji.getUniforms(),Qi=Xt.uniforms;if(Mt.useProgram(ji.program)&&(of=!0,Hr=!0,Kc=!0),q.id!==W&&(W=q.id,Hr=!0),of||v!==S){qe.setValue(z,"projectionMatrix",S.projectionMatrix),qe.setValue(z,"viewMatrix",S.matrixWorldInverse);let Tn=qe.map.cameraPosition;Tn!==void 0&&Tn.setValue(z,ft.setFromMatrixPosition(S.matrixWorld)),kt.logarithmicDepthBuffer&&qe.setValue(z,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&qe.setValue(z,"isOrthographic",S.isOrthographicCamera===!0),v!==S&&(v=S,Hr=!0,Kc=!0)}if(V.isSkinnedMesh){qe.setOptional(z,V,"bindMatrix"),qe.setOptional(z,V,"bindMatrixInverse");let Tn=V.skeleton;Tn&&(kt.floatVertexTextures?(Tn.boneTexture===null&&Tn.computeBoneTexture(),qe.setValue(z,"boneTexture",Tn.boneTexture,E)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}V.isBatchedMesh&&(qe.setOptional(z,V,"batchingTexture"),qe.setValue(z,"batchingTexture",V._matricesTexture,E));let Zc=$.morphAttributes;if((Zc.position!==void 0||Zc.normal!==void 0||Zc.color!==void 0&&kt.isWebGL2===!0)&&Yt.update(V,$,ji),(Hr||Xt.receiveShadow!==V.receiveShadow)&&(Xt.receiveShadow=V.receiveShadow,qe.setValue(z,"receiveShadow",V.receiveShadow)),q.isMeshGouraudMaterial&&q.envMap!==null&&(Qi.envMap.value=Lt,Qi.flipEnvMap.value=Lt.isCubeTexture&&Lt.isRenderTargetTexture===!1?-1:1),Hr&&(qe.setValue(z,"toneMappingExposure",_.toneMappingExposure),Xt.needsLights&&ty(Qi,Kc),yt&&q.fog===!0&&gt.refreshFogUniforms(Qi,yt),gt.refreshMaterialUniforms(Qi,q,Z,H,I),hr.upload(z,rf(Xt),Qi,E)),q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(hr.upload(z,rf(Xt),Qi,E),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&qe.setValue(z,"center",V.center),qe.setValue(z,"modelViewMatrix",V.modelViewMatrix),qe.setValue(z,"normalMatrix",V.normalMatrix),qe.setValue(z,"modelMatrix",V.matrixWorld),q.isShaderMaterial||q.isRawShaderMaterial){let Tn=q.uniformsGroups;for(let Jc=0,ny=Tn.length;Jc<ny;Jc++)if(kt.isWebGL2){let lf=Tn[Jc];ne.update(lf,ji),ne.bind(lf,ji)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return ji}function ty(S,N){S.ambientLightColor.needsUpdate=N,S.lightProbe.needsUpdate=N,S.directionalLights.needsUpdate=N,S.directionalLightShadows.needsUpdate=N,S.pointLights.needsUpdate=N,S.pointLightShadows.needsUpdate=N,S.spotLights.needsUpdate=N,S.spotLightShadows.needsUpdate=N,S.rectAreaLights.needsUpdate=N,S.hemisphereLights.needsUpdate=N}function ey(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return w},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(S,N,$){Vt.get(S.texture).__webglTexture=N,Vt.get(S.depthTexture).__webglTexture=$;let q=Vt.get(S);q.__hasExternalTextures=!0,q.__hasExternalTextures&&(q.__autoAllocateDepthBuffer=$===void 0,q.__autoAllocateDepthBuffer||Et.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),q.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(S,N){let $=Vt.get(S);$.__webglFramebuffer=N,$.__useDefaultFramebuffer=N===void 0},this.setRenderTarget=function(S,N=0,$=0){A=S,R=N,w=$;let q=!0,V=null,yt=!1,St=!1;if(S){let Lt=Vt.get(S);Lt.__useDefaultFramebuffer!==void 0?(Mt.bindFramebuffer(z.FRAMEBUFFER,null),q=!1):Lt.__webglFramebuffer===void 0?E.setupRenderTarget(S):Lt.__hasExternalTextures&&E.rebindTextures(S,Vt.get(S.texture).__webglTexture,Vt.get(S.depthTexture).__webglTexture);let $t=S.texture;($t.isData3DTexture||$t.isDataArrayTexture||$t.isCompressedArrayTexture)&&(St=!0);let Ot=Vt.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Ot[N])?V=Ot[N][$]:V=Ot[N],yt=!0):kt.isWebGL2&&S.samples>0&&E.useMultisampledRTT(S)===!1?V=Vt.get(S).__webglMultisampledFramebuffer:Array.isArray(Ot)?V=Ot[$]:V=Ot,T.copy(S.viewport),O.copy(S.scissor),j=S.scissorTest}else T.copy(K).multiplyScalar(Z).floor(),O.copy(tt).multiplyScalar(Z).floor(),j=nt;if(Mt.bindFramebuffer(z.FRAMEBUFFER,V)&&kt.drawBuffers&&q&&Mt.drawBuffers(S,V),Mt.viewport(T),Mt.scissor(O),Mt.setScissorTest(j),yt){let Lt=Vt.get(S.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+N,Lt.__webglTexture,$)}else if(St){let Lt=Vt.get(S.texture),$t=N||0;z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,Lt.__webglTexture,$||0,$t)}W=-1},this.readRenderTargetPixels=function(S,N,$,q,V,yt,St){if(!(S&&S.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ct=Vt.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&St!==void 0&&(Ct=Ct[St]),Ct){Mt.bindFramebuffer(z.FRAMEBUFFER,Ct);try{let Lt=S.texture,$t=Lt.format,Ot=Lt.type;if($t!==Bn&&vt.convert($t)!==z.getParameter(z.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}let Ft=Ot===ha&&(Et.has("EXT_color_buffer_half_float")||kt.isWebGL2&&Et.has("EXT_color_buffer_float"));if(Ot!==Oi&&vt.convert(Ot)!==z.getParameter(z.IMPLEMENTATION_COLOR_READ_TYPE)&&!(Ot===Ui&&(kt.isWebGL2||Et.has("OES_texture_float")||Et.has("WEBGL_color_buffer_float")))&&!Ft){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=S.width-q&&$>=0&&$<=S.height-V&&z.readPixels(N,$,q,V,vt.convert($t),vt.convert(Ot),yt)}finally{let Lt=A!==null?Vt.get(A).__webglFramebuffer:null;Mt.bindFramebuffer(z.FRAMEBUFFER,Lt)}}},this.copyFramebufferToTexture=function(S,N,$=0){let q=Math.pow(2,-$),V=Math.floor(N.image.width*q),yt=Math.floor(N.image.height*q);E.setTexture2D(N,0),z.copyTexSubImage2D(z.TEXTURE_2D,$,0,0,S.x,S.y,V,yt),Mt.unbindTexture()},this.copyTextureToTexture=function(S,N,$,q=0){let V=N.image.width,yt=N.image.height,St=vt.convert($.format),Ct=vt.convert($.type);E.setTexture2D($,0),z.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,$.flipY),z.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,$.premultiplyAlpha),z.pixelStorei(z.UNPACK_ALIGNMENT,$.unpackAlignment),N.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,q,S.x,S.y,V,yt,St,Ct,N.image.data):N.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,q,S.x,S.y,N.mipmaps[0].width,N.mipmaps[0].height,St,N.mipmaps[0].data):z.texSubImage2D(z.TEXTURE_2D,q,S.x,S.y,St,Ct,N.image),q===0&&$.generateMipmaps&&z.generateMipmap(z.TEXTURE_2D),Mt.unbindTexture()},this.copyTextureToTexture3D=function(S,N,$,q,V=0){if(_.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}let yt=S.max.x-S.min.x+1,St=S.max.y-S.min.y+1,Ct=S.max.z-S.min.z+1,Lt=vt.convert(q.format),$t=vt.convert(q.type),Ot;if(q.isData3DTexture)E.setTexture3D(q,0),Ot=z.TEXTURE_3D;else if(q.isDataArrayTexture||q.isCompressedArrayTexture)E.setTexture2DArray(q,0),Ot=z.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}z.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,q.flipY),z.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,q.premultiplyAlpha),z.pixelStorei(z.UNPACK_ALIGNMENT,q.unpackAlignment);let Ft=z.getParameter(z.UNPACK_ROW_LENGTH),Re=z.getParameter(z.UNPACK_IMAGE_HEIGHT),bn=z.getParameter(z.UNPACK_SKIP_PIXELS),Be=z.getParameter(z.UNPACK_SKIP_ROWS),jn=z.getParameter(z.UNPACK_SKIP_IMAGES),Me=$.isCompressedTexture?$.mipmaps[V]:$.image;z.pixelStorei(z.UNPACK_ROW_LENGTH,Me.width),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,Me.height),z.pixelStorei(z.UNPACK_SKIP_PIXELS,S.min.x),z.pixelStorei(z.UNPACK_SKIP_ROWS,S.min.y),z.pixelStorei(z.UNPACK_SKIP_IMAGES,S.min.z),$.isDataTexture||$.isData3DTexture?z.texSubImage3D(Ot,V,N.x,N.y,N.z,yt,St,Ct,Lt,$t,Me.data):$.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),z.compressedTexSubImage3D(Ot,V,N.x,N.y,N.z,yt,St,Ct,Lt,Me.data)):z.texSubImage3D(Ot,V,N.x,N.y,N.z,yt,St,Ct,Lt,$t,Me),z.pixelStorei(z.UNPACK_ROW_LENGTH,Ft),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,Re),z.pixelStorei(z.UNPACK_SKIP_PIXELS,bn),z.pixelStorei(z.UNPACK_SKIP_ROWS,Be),z.pixelStorei(z.UNPACK_SKIP_IMAGES,jn),V===0&&q.generateMipmaps&&z.generateMipmap(Ot),Mt.unbindTexture()},this.initTexture=function(S){S.isCubeTexture?E.setTextureCube(S,0):S.isData3DTexture?E.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?E.setTexture2DArray(S,0):E.setTexture2D(S,0),Mt.unbindTexture()},this.resetState=function(){R=0,w=0,A=null,Mt.reset(),Ht.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return oi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=t===$u?"display-p3":"srgb",e.unpackColorSpace=se.workingColorSpace===yl?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===Ae?ps:D0}set outputEncoding(t){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=t===ps?Ae:Ve}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(t){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=t}},bu=class extends pa{};bu.prototype.isWebGL1Renderer=!0;var cl=class extends Rn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e}},Mu=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=nu,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.version=0,this.uuid=li()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.InterleavedBuffer: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=li()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=li()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},rn=new C,hl=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)rn.fromBufferAttribute(this,e),rn.applyMatrix4(t),this.setXYZ(e,rn.x,rn.y,rn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)rn.fromBufferAttribute(this,e),rn.applyNormalMatrix(t),this.setXYZ(e,rn.x,rn.y,rn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)rn.fromBufferAttribute(this,e),rn.transformDirection(t),this.setXYZ(e,rn.x,rn.y,rn.z);return this}setX(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=ai(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=ai(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=ai(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=ai(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array),s=oe(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array),s=oe(s,this.array),r=oe(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new mn(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},ma=class extends gs{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Nt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},tr,ta=new C,er=new C,nr=new C,ir=new ct,ea=new ct,q0=new me,ko=new C,na=new C,Oo=new C,p0=new ct,Xh=new ct,m0=new ct,ul=class extends Rn{constructor(t=new ma){if(super(),this.isSprite=!0,this.type="Sprite",tr===void 0){tr=new yn;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Mu(e,5);tr.setIndex([0,1,2,0,2,3]),tr.setAttribute("position",new hl(n,3,0,!1)),tr.setAttribute("uv",new hl(n,2,3,!1))}this.geometry=tr,this.material=t,this.center=new ct(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),er.setFromMatrixScale(this.matrixWorld),q0.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),nr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&er.multiplyScalar(-nr.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;No(ko.set(-.5,-.5,0),nr,a,er,s,r),No(na.set(.5,-.5,0),nr,a,er,s,r),No(Oo.set(.5,.5,0),nr,a,er,s,r),p0.set(0,0),Xh.set(1,0),m0.set(1,1);let o=t.ray.intersectTriangle(ko,na,Oo,!1,ta);if(o===null&&(No(na.set(-.5,.5,0),nr,a,er,s,r),Xh.set(0,1),o=t.ray.intersectTriangle(ko,Oo,na,!1,ta),o===null))return;let l=t.ray.origin.distanceTo(ta);l<t.near||l>t.far||e.push({distance:l,point:ta.clone(),uv:us.getInterpolation(ta,ko,na,Oo,p0,Xh,m0,new ct),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function No(i,t,e,n,s,r){ir.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(ea.x=r*ir.x-s*ir.y,ea.y=s*ir.x+r*ir.y):ea.copy(ir),i.copy(t),i.x+=ea.x,i.y+=ea.y,i.applyMatrix4(q0)}var je=class extends mn{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},sr=new me,g0=new me,Fo=[],y0=new hi,TM=new me,ia=new ee,sa=new ui,mr=class extends ee{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new je(new Float32Array(n*16),16),this.instanceColor=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,TM)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new hi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,sr),y0.copy(t.boundingBox).applyMatrix4(sr),this.boundingBox.union(y0)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ui),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,sr),sa.copy(t.boundingSphere).applyMatrix4(sr),this.boundingSphere.union(sa)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}raycast(t,e){let n=this.matrixWorld,s=this.count;if(ia.geometry=this.geometry,ia.material=this.material,ia.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),sa.copy(this.boundingSphere),sa.applyMatrix4(n),t.ray.intersectsSphere(sa)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,sr),g0.multiplyMatrices(n,sr),ia.matrixWorld=g0,ia.raycast(t,Fo);for(let a=0,o=Fo.length;a<o;a++){let l=Fo[a];l.instanceId=r,l.object=this,e.push(l)}Fo.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new je(new Float32Array(this.instanceMatrix.count*3),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}};var fi=class extends gn{constructor(t,e,n,s,r,a,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Cn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let n=this.getLengths(),s=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let h=n[s],f=n[s+1]-h,p=(a-h)/f;return(s+p)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new ct:new C);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){let n=new C,s=[],r=[],a=[],o=new C,l=new me;for(let p=0;p<=t;p++){let y=p/t;s[p]=this.getTangentAt(y,new C)}r[0]=new C,a[0]=new C;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let p=1;p<=t;p++){if(r[p]=r[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(s[p-1],s[p]),o.length()>Number.EPSILON){o.normalize();let y=Math.acos(Je(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(o,y))}a[p].crossVectors(s[p],r[p])}if(e===!0){let p=Math.acos(Je(r[0].dot(r[t]),-1,1));p/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(p=-p);for(let y=1;y<=t;y++)r[y].applyMatrix4(l.makeRotationAxis(s[y],p*y)),a[y].crossVectors(s[y],r[y])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},ga=class extends Cn{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e){let n=e||new ct,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,p=c-this.aY;l=f*h-p*u+this.aX,c=f*u+p*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},wu=class extends ga{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Xu(){let i=0,t=0,e=0,n=0;function s(r,a,o,l){i=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let f=(a-r)/c-(o-r)/(c+h)+(o-a)/h,p=(o-a)/h-(l-a)/(h+u)+(l-o)/u;f*=h,p*=h,s(a,o,f,p)},calc:function(r){let a=r*r,o=a*r;return i+t*r+e*a+n*o}}}var Bo=new C,qh=new Xu,Yh=new Xu,Kh=new Xu,Su=class extends Cn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new C){let n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(Bo.subVectors(s[0],s[1]).add(s[0]),c=Bo);let u=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Bo.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Bo),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,y=Math.pow(c.distanceToSquared(u),p),g=Math.pow(u.distanceToSquared(f),p),d=Math.pow(f.distanceToSquared(h),p);g<1e-4&&(g=1),y<1e-4&&(y=g),d<1e-4&&(d=g),qh.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,y,g,d),Yh.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,y,g,d),Kh.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,y,g,d)}else this.curveType==="catmullrom"&&(qh.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),Yh.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),Kh.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(qh.calc(l),Yh.calc(l),Kh.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new C().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function _0(i,t,e,n,s){let r=(n-t)*.5,a=(s-e)*.5,o=i*i,l=i*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*i+e}function EM(i,t){let e=1-i;return e*e*t}function AM(i,t){return 2*(1-i)*i*t}function RM(i,t){return i*i*t}function oa(i,t,e,n){return EM(i,t)+AM(i,e)+RM(i,n)}function CM(i,t){let e=1-i;return e*e*e*t}function PM(i,t){let e=1-i;return 3*e*e*i*t}function IM(i,t){return 3*(1-i)*i*i*t}function LM(i,t){return i*i*i*t}function la(i,t,e,n,s){return CM(i,t)+PM(i,e)+IM(i,n)+LM(i,s)}var dl=class extends Cn{constructor(t=new ct,e=new ct,n=new ct,s=new ct){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new ct){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(la(t,s.x,r.x,a.x,o.x),la(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Tu=class extends Cn{constructor(t=new C,e=new C,n=new C,s=new C){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new C){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(la(t,s.x,r.x,a.x,o.x),la(t,s.y,r.y,a.y,o.y),la(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},fl=class extends Cn{constructor(t=new ct,e=new ct){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ct){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ct){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Eu=class extends Cn{constructor(t=new C,e=new C){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new C){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new C){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},pl=class extends Cn{constructor(t=new ct,e=new ct,n=new ct){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new ct){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(oa(t,s.x,r.x,a.x),oa(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Au=class extends Cn{constructor(t=new C,e=new C,n=new C){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new C){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(oa(t,s.x,r.x,a.x),oa(t,s.y,r.y,a.y),oa(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ml=class extends Cn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ct){let n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(_0(o,l.x,c.x,h.x,u.x),_0(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new ct().fromArray(s))}return this}},x0=Object.freeze({__proto__:null,ArcCurve:wu,CatmullRomCurve3:Su,CubicBezierCurve:dl,CubicBezierCurve3:Tu,EllipseCurve:ga,LineCurve:fl,LineCurve3:Eu,QuadraticBezierCurve:pl,QuadraticBezierCurve3:Au,SplineCurve:ml}),Ru=class extends Cn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new x0[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new x0[s.type]().fromJSON(s))}return this}},Hi=class extends Ru{constructor(t){super(),this.type="Path",this.currentPoint=new ct,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new fl(this.currentPoint.clone(),new ct(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new pl(this.currentPoint.clone(),new ct(t,e),new ct(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,a){let o=new dl(this.currentPoint.clone(),new ct(t,e),new ct(n,s),new ct(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new ml(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,s,r,a),this}absarc(t,e,n,s,r,a){return this.absellipse(t,e,n,n,s,r,a),this}ellipse(t,e,n,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,r,a,o,l),this}absellipse(t,e,n,s,r,a,o,l){let c=new ga(t,e,n,s,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}};var ys=class extends Hi{constructor(t){super(t),this.uuid=li(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new Hi().fromJSON(s))}return this}},UM={triangulate:function(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=Y0(i,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c,h,u,f,p;if(n&&(r=FM(i,t,r,e)),i.length>80*e){o=c=i[0],l=h=i[1];for(let y=e;y<s;y+=e)u=i[y],f=i[y+1],u<o&&(o=u),f<l&&(l=f),u>c&&(c=u),f>h&&(h=f);p=Math.max(c-o,h-l),p=p!==0?32767/p:0}return ya(r,a,e,o,l,p,0),a}};function Y0(i,t,e,n,s){let r,a;if(s===KM(i,t,e,n)>0)for(r=t;r<e;r+=n)a=v0(r,i[r],i[r+1],a);else for(r=e-n;r>=t;r-=n)a=v0(r,i[r],i[r+1],a);return a&&vl(a,a.next)&&(xa(a),a=a.next),a}function _s(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(vl(e,e.next)||we(e.prev,e,e.next)===0)){if(xa(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function ya(i,t,e,n,s,r,a){if(!i)return;!a&&r&&GM(i,n,s,r);let o=i,l,c;for(;i.prev!==i.next;){if(l=i.prev,c=i.next,r?kM(i,n,s,r):DM(i)){t.push(l.i/e|0),t.push(i.i/e|0),t.push(c.i/e|0),xa(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=OM(_s(i),t,e),ya(i,t,e,n,s,r,2)):a===2&&NM(i,t,e,n,s,r):ya(_s(i),t,e,n,s,r,1);break}}}function DM(i){let t=i.prev,e=i,n=i.next;if(we(t,e,n)>=0)return!1;let s=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=s<r?s<a?s:a:r<a?r:a,u=o<l?o<c?o:c:l<c?l:c,f=s>r?s>a?s:a:r>a?r:a,p=o>l?o>c?o:c:l>c?l:c,y=n.next;for(;y!==t;){if(y.x>=h&&y.x<=f&&y.y>=u&&y.y<=p&&or(s,o,r,l,a,c,y.x,y.y)&&we(y.prev,y,y.next)>=0)return!1;y=y.next}return!0}function kM(i,t,e,n){let s=i.prev,r=i,a=i.next;if(we(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,f=a.y,p=o<l?o<c?o:c:l<c?l:c,y=h<u?h<f?h:f:u<f?u:f,g=o>l?o>c?o:c:l>c?l:c,d=h>u?h>f?h:f:u>f?u:f,m=Cu(p,y,t,e,n),x=Cu(g,d,t,e,n),_=i.prevZ,b=i.nextZ;for(;_&&_.z>=m&&b&&b.z<=x;){if(_.x>=p&&_.x<=g&&_.y>=y&&_.y<=d&&_!==s&&_!==a&&or(o,h,l,u,c,f,_.x,_.y)&&we(_.prev,_,_.next)>=0||(_=_.prevZ,b.x>=p&&b.x<=g&&b.y>=y&&b.y<=d&&b!==s&&b!==a&&or(o,h,l,u,c,f,b.x,b.y)&&we(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;_&&_.z>=m;){if(_.x>=p&&_.x<=g&&_.y>=y&&_.y<=d&&_!==s&&_!==a&&or(o,h,l,u,c,f,_.x,_.y)&&we(_.prev,_,_.next)>=0)return!1;_=_.prevZ}for(;b&&b.z<=x;){if(b.x>=p&&b.x<=g&&b.y>=y&&b.y<=d&&b!==s&&b!==a&&or(o,h,l,u,c,f,b.x,b.y)&&we(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function OM(i,t,e){let n=i;do{let s=n.prev,r=n.next.next;!vl(s,r)&&K0(s,n,n.next,r)&&_a(s,r)&&_a(r,s)&&(t.push(s.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),xa(n),xa(n.next),n=i=r),n=n.next}while(n!==i);return _s(n)}function NM(i,t,e,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&XM(a,o)){let l=Z0(a,o);a=_s(a,a.next),l=_s(l,l.next),ya(a,t,e,n,s,r,0),ya(l,t,e,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function FM(i,t,e,n){let s=[],r,a,o,l,c;for(r=0,a=t.length;r<a;r++)o=t[r]*n,l=r<a-1?t[r+1]*n:i.length,c=Y0(i,o,l,n,!1),c===c.next&&(c.steiner=!0),s.push(WM(c));for(s.sort(BM),r=0;r<s.length;r++)e=HM(s[r],e);return e}function BM(i,t){return i.x-t.x}function HM(i,t){let e=zM(i,t);if(!e)return t;let n=Z0(e,i);return _s(n,n.next),_s(e,e.next)}function zM(i,t){let e=t,n=-1/0,s,r=i.x,a=i.y;do{if(a<=e.y&&a>=e.next.y&&e.next.y!==e.y){let f=e.x+(a-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=r&&f>n&&(n=f,s=e.x<e.next.x?e:e.next,f===r))return s}e=e.next}while(e!==t);if(!s)return null;let o=s,l=s.x,c=s.y,h=1/0,u;e=s;do r>=e.x&&e.x>=l&&r!==e.x&&or(a<c?r:n,a,l,c,a<c?n:r,a,e.x,e.y)&&(u=Math.abs(a-e.y)/(r-e.x),_a(e,i)&&(u<h||u===h&&(e.x>s.x||e.x===s.x&&VM(s,e)))&&(s=e,h=u)),e=e.next;while(e!==o);return s}function VM(i,t){return we(i.prev,i,t.prev)<0&&we(t.next,i,i.next)<0}function GM(i,t,e,n){let s=i;do s.z===0&&(s.z=Cu(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,$M(s)}function $M(i){let t,e,n,s,r,a,o,l,c=1;do{for(e=i,i=null,r=null,a=0;e;){for(a++,n=e,o=0,t=0;t<c&&(o++,n=n.nextZ,!!n);t++);for(l=c;o>0||l>0&&n;)o!==0&&(l===0||!n||e.z<=n.z)?(s=e,e=e.nextZ,o--):(s=n,n=n.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;e=n}r.nextZ=null,c*=2}while(a>1);return i}function Cu(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function WM(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function or(i,t,e,n,s,r,a,o){return(s-a)*(t-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(n-o)}function XM(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!qM(i,t)&&(_a(i,t)&&_a(t,i)&&YM(i,t)&&(we(i.prev,i,t.prev)||we(i,t.prev,t))||vl(i,t)&&we(i.prev,i,i.next)>0&&we(t.prev,t,t.next)>0)}function we(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function vl(i,t){return i.x===t.x&&i.y===t.y}function K0(i,t,e,n){let s=zo(we(i,t,e)),r=zo(we(i,t,n)),a=zo(we(e,n,i)),o=zo(we(e,n,t));return!!(s!==r&&a!==o||s===0&&Ho(i,e,t)||r===0&&Ho(i,n,t)||a===0&&Ho(e,i,n)||o===0&&Ho(e,t,n))}function Ho(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function zo(i){return i>0?1:i<0?-1:0}function qM(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&K0(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function _a(i,t){return we(i.prev,i,i.next)<0?we(i,t,i.next)>=0&&we(i,i.prev,t)>=0:we(i,t,i.prev)<0||we(i,i.next,t)<0}function YM(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function Z0(i,t){let e=new Pu(i.i,i.x,i.y),n=new Pu(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function v0(i,t,e,n){let s=new Pu(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function xa(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Pu(i,t,e){this.i=i,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function KM(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var ca=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];b0(t),M0(n,t);let a=t.length;e.forEach(b0);for(let l=0;l<e.length;l++)s.push(a),a+=e[l].length,M0(n,e[l]);let o=UM.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function b0(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function M0(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var gr=class i extends yn{constructor(t=new ys([new ct(0,.5),new ct(-.5,-.5),new ct(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let n=[],s=[],r=[],a=[],o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new ze(s,3)),this.setAttribute("normal",new ze(r,3)),this.setAttribute("uv",new ze(a,2));function c(h){let u=s.length/3,f=h.extractPoints(e),p=f.shape,y=f.holes;ca.isClockWise(p)===!1&&(p=p.reverse());for(let d=0,m=y.length;d<m;d++){let x=y[d];ca.isClockWise(x)===!0&&(y[d]=x.reverse())}let g=ca.triangulateShape(p,y);for(let d=0,m=y.length;d<m;d++){let x=y[d];p=p.concat(x)}for(let d=0,m=p.length;d<m;d++){let x=p[d];s.push(x.x,x.y,0),r.push(0,0,1),a.push(x.x,x.y)}for(let d=0,m=g.length;d<m;d++){let x=g[d],_=x[0]+u,b=x[1]+u,R=x[2]+u;n.push(_,b,R),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return ZM(e,t)}static fromJSON(t,e){let n=[];for(let s=0,r=t.shapes.length;s<r;s++){let a=e[t.shapes[s]];n.push(a)}return new i(n,t.curveSegments)}};function ZM(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,n=i.length;e<n;e++){let s=i[e];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t}function Vo(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function JM(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var yr=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Iu=class extends yr{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Tp,endingEnd:Tp}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Ep:r=t,o=2*e-n;break;case Ap:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Ep:a=t,l=2*n-e;break;case Ap:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,p=this._weightNext,y=(n-e)/(s-e),g=y*y,d=g*y,m=-f*d+2*f*g-f*y,x=(1+f)*d+(-1.5-2*f)*g+(-.5+f)*y+1,_=(-1-p)*d+(1.5+p)*g+.5*y,b=p*d-p*g;for(let R=0;R!==o;++R)r[R]=m*a[h+R]+x*a[c+R]+_*a[l+R]+b*a[u+R];return r}},Lu=class extends yr{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(s-e),u=1-h;for(let f=0;f!==o;++f)r[f]=a[c+f]*u+a[l+f]*h;return r}},Uu=class extends yr{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Hn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Vo(e,this.TimeBufferType),this.values=Vo(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Vo(t.times,Array),values:Vo(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Uu(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Lu(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Iu(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case $o:e=this.InterpolantFactoryMethodDiscrete;break;case Wo:e=this.InterpolantFactoryMethodLinear;break;case bh:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return $o;case this.InterpolantFactoryMethodLinear:return Wo;case this.InterpolantFactoryMethodSmooth:return bh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&JM(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===bh,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let u=o*n,f=u-n,p=u+n;for(let y=0;y!==n;++y){let g=e[u+y];if(g!==e[f+y]||g!==e[p+y]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,f=a*n;for(let p=0;p!==n;++p)e[f+p]=e[u+p]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};Hn.prototype.TimeBufferType=Float32Array;Hn.prototype.ValueBufferType=Float32Array;Hn.prototype.DefaultInterpolation=Wo;var xs=class extends Hn{};xs.prototype.ValueTypeName="bool";xs.prototype.ValueBufferType=Array;xs.prototype.DefaultInterpolation=$o;xs.prototype.InterpolantFactoryMethodLinear=void 0;xs.prototype.InterpolantFactoryMethodSmooth=void 0;var Du=class extends Hn{};Du.prototype.ValueTypeName="color";var ku=class extends Hn{};ku.prototype.ValueTypeName="number";var Ou=class extends yr{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)Bi.slerpFlat(r,0,a,c-o,a,c,l);return r}},va=class extends Hn{InterpolantFactoryMethodLinear(t){return new Ou(this.times,this.values,this.getValueSize(),t)}};va.prototype.ValueTypeName="quaternion";va.prototype.DefaultInterpolation=Wo;va.prototype.InterpolantFactoryMethodSmooth=void 0;var vs=class extends Hn{};vs.prototype.ValueTypeName="string";vs.prototype.ValueBufferType=Array;vs.prototype.DefaultInterpolation=$o;vs.prototype.InterpolantFactoryMethodLinear=void 0;vs.prototype.InterpolantFactoryMethodSmooth=void 0;var Nu=class extends Hn{};Nu.prototype.ValueTypeName="vector";var Fu=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let p=c[u],y=c[u+1];if(p.global&&(p.lastIndex=0),p.test(h))return y}return null}}},jM=new Fu,Bu=class{constructor(t){this.manager=t!==void 0?t:jM,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Bu.DEFAULT_MATERIAL_NAME="__DEFAULT";var Yn=class extends yn{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var qu="\\[\\]\\.:\\/",QM=new RegExp("["+qu+"]","g"),Yu="[^"+qu+"]",tw="[^"+qu.replace("\\.","")+"]",ew=/((?:WC+[\/:])*)/.source.replace("WC",Yu),nw=/(WCOD+)?/.source.replace("WCOD",tw),iw=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Yu),sw=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Yu),rw=new RegExp("^"+ew+nw+iw+sw+"$"),aw=["material","materials","bones","map"],Hu=class{constructor(t,e,n){let s=n||ye.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ye=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(QM,"")}static parseTrackName(t){let e=rw.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);aw.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ye.Composite=Hu;ye.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ye.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ye.prototype.GetterByBindingType=[ye.prototype._getValue_direct,ye.prototype._getValue_array,ye.prototype._getValue_arrayElement,ye.prototype._getValue_toArray];ye.prototype.SetterByBindingTypeAndVersioning=[[ye.prototype._setValue_direct,ye.prototype._setValue_direct_setNeedsUpdate,ye.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ye.prototype._setValue_array,ye.prototype._setValue_array_setNeedsUpdate,ye.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ye.prototype._setValue_arrayElement,ye.prototype._setValue_arrayElement_setNeedsUpdate,ye.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ye.prototype._setValue_fromArray,ye.prototype._setValue_fromArray_setNeedsUpdate,ye.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var d3=new Float32Array(1);var _r=class{constructor(t,e,n=0,s=1/0){this.ray=new tl(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new ua,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}intersectObject(t,e=!0,n=[]){return zu(t,this,n,e),n.sort(w0),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)zu(t[s],this,n,e);return n.sort(w0),n}};function w0(i,t){return i.distance-t.distance}function zu(i,t,e,n){if(i.layers.test(t.layers)&&i.raycast(t,e),n===!0){let s=i.children;for(let r=0,a=s.length;r<a;r++)zu(s[r],t,e,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Vu}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Vu);var ow=/\/src\/[^/]*$/.test(import.meta.url),lw=new URL(ow?"../assets/":"./assets/",import.meta.url).href;function vr(i){return lw+i}var bl=new Map,Ml=new Map;function br(i){if(!bl.has(i)){let t=new Image;t.src=vr(`sprites/${i}`);let e=t.decode().then(()=>t);e.catch(()=>bl.delete(i)),bl.set(i,e)}return bl.get(i)}function Ku(i){return i.colorSpace=dn,i.premultiplyAlpha=!0,i.magFilter=un,i.minFilter=ms,i.generateMipmaps=!0,i.needsUpdate=!0,i}var cw=Math.min(window.screen.width,window.screen.height)*Math.min(window.devicePixelRatio,1.5)<700;function hw(i){let t=document.createElement("canvas");t.width=Math.ceil(i.naturalWidth/2),t.height=Math.ceil(i.naturalHeight/2);let e=t.getContext("2d");return e.imageSmoothingQuality="high",e.drawImage(i,0,0,t.width,t.height),t}function Mr(i,{adaptive:t=!1}={}){if(!Ml.has(i)){let e=br(i).then(n=>{let s=Ku(new gn(t&&cw?hw(n):n));return s.flipY=!1,s});e.catch(()=>Ml.delete(i)),Ml.set(i,e)}return Ml.get(i)}var Kn=`
  vec4 billboard(vec3 anchor, vec2 local) {
    vec4 view = viewMatrix * vec4(anchor, 1.0);
    // World up seen from the camera: y is how much of a vertical line is visible.
    vec3 up = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
    vec4 clip = projectionMatrix * vec4(view.xy + local, view.zw);
    float rise = local.y / max(abs(up.y), 0.3);
    vec4 upright = projectionMatrix * vec4(view.xyz + up * rise, 1.0);
    clip.z = upright.z / upright.w * clip.w;
    return clip;
  }
`,wl=`
  vec4 groundShadow(vec3 anchor, vec2 local) {
    vec3 right = vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]);
    right = normalize(right);
    vec3 away = vec3(right.z, 0.0, -right.x);
    vec3 fall = away * 0.42 - right * 0.4;
    vec3 p = anchor + right * local.x + fall * local.y;
    p.y += 0.018;
    return projectionMatrix * viewMatrix * vec4(p, 1.0);
  }
`,Sl=`
  varying float vFogDepth;
`,Tl=`
  varying float vFogDepth;
  uniform vec3 uFogColor;
  uniform vec2 uFogRange;
  vec3 applyFog(vec3 c) {
    return mix(c, uFogColor, smoothstep(uFogRange.x, uFogRange.y, vFogDepth));
  }
`;var El=24,Xe={uTime:{value:0},uFogColor:{value:new Nt},uFogRange:{value:new ct(38,100)},uFocus:{value:Array.from({length:El},()=>new te)},uAspect:{value:1}};var wr={grass:[0,512,192,128],grassEdge:[288,0,192,192],grassInner:[384,512,128,128],dirt:[192,512,192,128],waterEdge:[0,320,192,192],waterInner:[0,640,128,128],water:[128,640,128,128],stoneRed:[256,640,128,128],stoneBlue:[384,640,128,128],stoneGold:[0,768,128,128],wallTurf:[192,320,128,192],wallEarth:[320,320,128,192],flowers:[0,0,288,320]},ba=[1024,552],J0={oak:[[752,4,188,186],[360,4,188,200],[4,234,188,186]],darkOak:[[200,234,188,186],[556,4,188,200]],pine:[[182,4,170,208],[4,4,170,222]],bush:[[4,428,64,64],[76,428,64,64],[148,428,64,64],[220,428,64,64],[640,234,64,116],[712,234,58,114],[904,234,110,102],[292,428,64,64],[364,428,64,64],[436,428,64,64]],boulder:[[396,234,128,182],[532,234,100,126],[778,234,118,108]],rock:[[756,428,116,60],[4,500,58,48],[508,428,110,62],[880,428,64,60],[626,428,122,60]],mushroom:[[114,500,42,42],[952,428,38,52],[70,500,36,46]]};var Al=64*3,ln=64/2,uw=64*.3125,j0={[et.BASE_TOP]:"stoneRed",[et.BASE_BOTTOM]:"stoneBlue",[et.CENTER]:"stoneGold"};function Pn(i,t,e=0){let n=Math.imul(i+1,374761393)^Math.imul(t+1,668265263)^Math.imul(e+1,1274126177);return n=Math.imul(n^n>>>13,1274126177),((n^n>>>16)>>>0)/4294967296}function Ma(i,t,e,n){let s=i/e,r=t/e,a=Math.floor(s),o=Math.floor(r),l=p=>p*p*(3-2*p),c=l(s-a),h=l(r-o),u=Pn(a,o,n)*(1-c)+Pn(a+1,o,n)*c,f=Pn(a,o+1,n)*(1-c)+Pn(a+1,o+1,n)*c;return u*(1-h)+f*h}function dw(i,t,e){let n=i.type[e][t];return n===et.WATER?"water":j0[n]?j0[n]:n===et.PATH&&Ma(t,e,3.2,7)>.66?"dirt":"grass"}function Rl(i,t,e=dw){let n=document.createElement("canvas");n.width=i.w*64,n.height=i.h*64+Al;let s=n.getContext("2d");s.imageSmoothingEnabled=!1;let r=Array.from({length:i.h},(h,u)=>Array.from({length:i.w},(f,p)=>e(i,p,u))),a=(h,u,f)=>u<0||u>=i.h||h<0||h>=i.w?f:r[u][h],o=(h,u,f,p,y,g=64,d=g)=>s.drawImage(t,wr[h][0]+u,wr[h][1]+f,g,d,p,y,g,d),l=(h,u,f,p=0)=>{let[,,y,g]=wr[h],d=y/64,m=g/64,x=Math.floor(Pn(u,f,p)*d*m);o(h,x%d*64,Math.floor(x/d)*64,u*64,f*64)},c=(h,u,f,p,y,g,d=0)=>{for(let m=0;m<2;m++)for(let x=0;x<2;x++){let _=x?1:-1,b=m?1:-1,R=y(f+_,p),w=y(f,p+b),A=y(f+_,p+b);if(R&&w&&A){g&&g(x,m);continue}let W=R&&w?u:h,v=R&&w?1-x:R?1:x*2,T=R&&w?1-m:w?1:m*2,O=R===w,j=O||!R?-_*d:0,J=O||!w?-b*d:0;o(W,v*64+x*ln+j,T*64+m*ln+J,f*64+x*ln,p*64+m*ln,ln)}};for(let h=0;h<i.h;h++)for(let u=0;u<i.w;u++){let f=r[h][u];f==="dirt"?l("dirt",u,h):f.startsWith("stone")?o(f,u%2*64,h%2*64,u*64,h*64):f==="grass"&&l("dirt",u,h)}for(let h=0;h<i.h;h++)for(let u=0;u<i.w;u++){if(r[h][u]!=="grass")continue;l("grass",u,h,1);let f=(y,g)=>a(y,g,"grass")!=="dirt";[-1,0,1].some(y=>[-1,0,1].some(g=>!f(u+g,h+y)))&&(l("dirt",u,h),c("grassEdge","grassInner",u,h,f,(y,g)=>o("grass",y*ln,g*ln,u*64+y*ln,h*64+g*ln,ln)))}for(let h=0;h<i.h;h++)for(let u=0;u<i.w;u++){if(r[h][u]!=="water")continue;let f=(y,g)=>a(y,g,"water")==="water",p=[(u+h)%2*64,h%2*64];c("waterEdge","waterInner",u,h,f,(y,g)=>o("water",p[0]+y*ln,p[1]+g*ln,u*64+y*ln,h*64+g*ln,ln),uw)}fw(s,i,r,o);for(let h=0;h<i.w;h+=2)s.drawImage(t,...wr.wallTurf,h*64,i.h*64,64*2,Al);return n}function fw(i,t,e,n){let[,,s,r]=wr.flowers,a=64/2,o=64/32;for(let l=0;l<t.h;l++)for(let c=0;c<t.w;c++){let h=c*64,u=l*64,f=t.type[l][c];if(e[l][c]==="grass"&&Ma(c,l,2.4,21)>.58){let g=Math.floor(Ma(c,l,5,33)*(r/a));for(let d=0;d<3;d++){let m=Math.floor(Pn(c,l,40+d)*(s/a));n("flowers",m*a,g*a,h+Math.floor(Pn(c,l,50+d)*a),u+Math.floor(Pn(c,l,60+d)*a),a)}}!t.path[l][c]&&f!==et.WATER&&(i.fillStyle="rgba(14, 26, 44, 0.3)",i.fillRect(h,u,64,64));let p=t.height[l][c],y=(g,d)=>d>=0&&d<t.h&&g>=0&&g<t.w&&t.height[d][g]>p;i.fillStyle="rgba(12, 18, 36, 0.28)",y(c,l-1)&&i.fillRect(h,u,64,4*o),y(c-1,l)&&i.fillRect(h,u,4*o,64),y(c+1,l)&&i.fillRect(h+64-3*o,u,3*o,64),t.path[l][c]&&(i.fillStyle="rgba(10, 20, 20, 0.16)",i.fillRect(h,u,64,o),i.fillRect(h,u+o,o,64-o))}}var pw=-1.6,mw=64/.95;function Sr(i,t,e){return .35+i.height[e][t]*.175}var gw=`
  attribute vec2 px;
  attribute vec2 look; // x = brightness, y = 1 on water
  varying vec2 vPx;
  varying vec2 vLook;
  varying vec2 vGround;
  ${Sl}
  void main() {
    vPx = px;
    vLook = look;
    vGround = position.xz;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vFogDepth = -view.z;
    gl_Position = projectionMatrix * view;
  }
`,yw=`
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform float uTime;
  varying vec2 vPx;
  varying vec2 vLook;
  varying vec2 vGround;
  ${Tl}
  void main() {
    vec3 c = texture2D(uMap, vPx / uSize).rgb;
    if (vLook.y > 0.5 && c.b > c.r + 0.12) {
      // Water: let the surface drift sideways and small glints wander across.
      float sway = sin(vPx.y * ${(13.4/64).toFixed(3)} + uTime * 1.7) * ${(64*.045).toFixed(2)};
      vec2 tile = floor(vPx / ${64}.0) * ${64}.0;
      vec2 px = vec2(clamp(vPx.x + sway, tile.x + 1.0, tile.x + ${63}.0), vPx.y);
      vec3 w = texture2D(uMap, px / uSize).rgb;
      if (w.b > w.r + 0.12) c = w;
      vec2 p = vPx * ${(32/64).toFixed(3)};
      float glint = sin(p.x * 0.31 + uTime * 0.9) * sin(p.y * 0.83 - uTime * 0.6) * sin((p.x + p.y) * 0.17 + uTime * 0.4);
      c += smoothstep(0.62, 0.86, glint) * vec3(0.2, 0.23, 0.22);
    }
    // Slow cloud shadows keep the field from looking flat.
    float cloud = sin(vGround.x * 0.21 + uTime * 0.05) + sin(vGround.y * 0.27 - uTime * 0.04) + sin((vGround.x + vGround.y) * 0.13 + 1.7);
    c *= vLook.x * (1.0 - 0.13 * smoothstep(0.7, 1.7, cloud));
    gl_FragColor = vec4(applyFog(c), 1.0);
  }
`;function Q0(i,t){let e=[],n=[],s=[],r=[],a=i.w*.95/2,o=i.h*.95/2,l=(m,x,_,b=0)=>{let R=e.length/3;m.forEach((w,A)=>{e.push(...w),n.push(...x[A]),s.push(_,b)}),r.push(R,R+1,R+2,R,R+2,R+3)};for(let m=0;m<i.h;m++)for(let x=0;x<i.w;x++){let _=Sr(i,x,m),b=x*.95-a,R=b+.95,w=m*.95-o,A=w+.95,W=x*64,v=W+64,T=m*64,O=T+64,j=i.type[m][x]===et.WATER?1:0;l([[b,_,A],[R,_,A],[R,_,w],[b,_,w]],[[W,O],[v,O],[v,T],[W,T]],1,j);let J=(P,F,H,Z,U)=>{let K=P>=0&&P<i.w&&F>=0&&F<i.h?Sr(i,P,F):pw;if(K>=_-1e-4)return;let tt=(x+m)%2*64,nt=i.h*64+.5,B=Math.min(nt+(_-K)*mw,i.h*64+Al-.5);l([[H[0],K,H[1]],[Z[0],K,Z[1]],[Z[0],_,Z[1]],[H[0],_,H[1]]],[[tt,B],[tt+64,B],[tt+64,nt],[tt,nt]],U)};J(x,m+1,[b,A],[R,A],.92),J(x,m-1,[R,w],[b,w],.62),J(x+1,m,[R,A],[R,w],.76),J(x-1,m,[b,w],[b,A],.7)}let c=new yn;c.setAttribute("position",new ze(e,3)),c.setAttribute("px",new ze(n,2)),c.setAttribute("look",new ze(s,2)),c.setIndex(r);let h=Rl(i,t),u=Ku(new fi(h));u.flipY=!1,u.anisotropy=4;let{uTime:f,uFogColor:p,uFogRange:y}=Xe,g=new _e({vertexShader:gw,fragmentShader:yw,uniforms:{uMap:{value:u},uSize:{value:new ct(h.width,h.height)},uTime:f,uFogColor:p,uFogRange:y}});g.addEventListener("dispose",()=>u.dispose());let d=new ee(c,g);return d.userData.boardGround=!0,d}function zn(i=1){let t=[],e=[];for(let s=0;s<=i;s++)if(t.push(-.5,s/i,0,.5,s/i,0),s){let r=(s-1)*2;e.push(r,r+1,r+3,r,r+3,r+2)}let n=new yn;return n.setAttribute("position",new ze(t,3)),n.setIndex(e),n}var Cl={transparent:!0,depthWrite:!1,stencilWrite:!0,stencilRef:1,stencilFunc:O0,stencilZPass:k0};var tm=.95/64,_w=1,xw=(i,t)=>i[Math.floor(t*i.length)%i.length];function Zu(i,t,e){let n=i.type[e][t],s=l=>Pn(t,e,100+l),r=(l,c)=>(s(l)-.5)*c,a=[],o=(l,c,h,u=0,f=0,p=0)=>a.push({rect:xw(J0[l],s(c)),scale:h,dx:u,dz:f,sway:p,flip:s(c+50)>.5});if(n===et.TREE){let l=Ma(t,e,4.5,11),c=l>.54?"pine":l>.42?"darkOak":"oak";s(1)<.72?(o(c,2,.52+s(3)*.13,r(4,.24),r(5,.2),1),s(6)<.3&&o("bush",7,.55,s(8)<.5?-.32:.32,.3,.6)):(o("bush",9,.85,r(10,.2),r(11,.1),.7),s(12)<.55&&o("bush",13,.6,s(14)<.5?-.28:.28,.28,.7),s(15)<.18&&o("mushroom",16,.7,r(17,.5),.36))}else n===et.ROCK&&(s(1)<.6?(o("boulder",2,.48+s(3)*.12,r(4,.2),r(5,.16)),s(6)<.7&&o("rock",7,.5,s(8)<.5?-.28:.28,.3)):(o("rock",9,.8,r(10,.16),-.08),o("rock",11,.55,s(12)<.5?-.24:.24,.26),s(13)<.4&&o("bush",14,.5,s(12)<.5?.26:-.26,.24,.5)));return a}var em=`
  attribute vec3 aAnchor;
  attribute vec4 aRect;  // atlas pixels: x, y, w, h
  attribute vec4 aLook;  // size scale (negative = mirrored), sway, phase, shade
  uniform float uTime;
  varying vec2 vPx;
  ${Sl}

  // Quad corner in world units; the canopy leans further than the trunk.
  vec2 propLocal() {
    float s = abs(aLook.x) * ${tm.toFixed(6)};
    vec2 local = vec2(position.x * aRect.z, position.y * aRect.w) * s;
    float gust = sin(uTime * 1.3 + aLook.z) + 0.5 * sin(uTime * 2.9 + aLook.z * 1.7);
    local.x += gust * aLook.y * 0.028 * position.y * position.y;
    vPx = aRect.xy + vec2(aLook.x < 0.0 ? 0.5 - position.x : position.x + 0.5, 1.0 - position.y) * aRect.zw;
    return local;
  }
`,vw=`
  ${em}
  ${Kn}
  uniform vec4 uFocus[${El}];
  uniform float uAspect;
  varying float vShade;
  varying vec3 vVeil; // offset from the hidden unit in hole radii, z = 1 when hiding one
  void main() {
    vShade = aLook.w;
    gl_Position = billboard(aAnchor, propLocal());
    float depth = -(viewMatrix * vec4(aAnchor, 1.0)).z;
    vFogDepth = depth;
    // Find the unit this prop hides most, if any. Runs per vertex, so it is cheap.
    vec4 foot = projectionMatrix * viewMatrix * vec4(aAnchor, 1.0);
    vec2 middle = foot.xy / foot.w + vec2(0.0, 0.5 * aRect.w * abs(aLook.x) * ${tm.toFixed(6)} * projectionMatrix[1][1] / foot.w);
    vec2 square = vec2(uAspect, 1.0);
    vVeil = vec3(0.0);
    float nearest = 1e9;
    for (int i = 0; i < ${El}; i++) {
      vec4 unit = uFocus[i];
      if (unit.w <= 0.0 || depth > unit.z - 0.25) continue;
      float d = length((middle - unit.xy) * square);
      if (d < nearest) {
        nearest = d;
        vVeil = vec3((gl_Position.xy / gl_Position.w - unit.xy) * square / unit.w, 1.0);
      }
    }
  }
`,bw=`
  uniform sampler2D uMap;
  varying vec2 vPx;
  varying float vShade;
  varying vec3 vVeil;
  ${Tl}
  void main() {
    vec4 c = texture2D(uMap, vPx / vec2(${ba[0]}.0, ${ba[1]}.0), -0.5);
    if (c.a < 0.5) discard;
    if (vVeil.z > 0.5) {
      float hole = 1.0 - smoothstep(0.55, 1.0, length(vVeil.xy));
      vec2 cell = mod(floor(gl_FragCoord.xy), 2.0);
      float dither = (cell.x + cell.y * 2.0 + 0.5) * 0.25;
      if (hole * 0.8 > dither) discard;
    }
    gl_FragColor = vec4(applyFog(c.rgb / c.a * vShade), 1.0);
  }
`,Mw=`
  ${em}
  ${wl}
  void main() {
    vec2 local = propLocal();
    gl_Position = groundShadow(aAnchor, local);
    vFogDepth = gl_Position.w;
  }
`,ww=`
  uniform sampler2D uMap;
  varying vec2 vPx;
  void main() {
    if (texture2D(uMap, vPx / vec2(${ba[0]}.0, ${ba[1]}.0)).a < 0.5) discard;
    gl_FragColor = vec4(0.04, 0.06, 0.16, 0.34);
  }
`;function nm(i,t){let e=[],n=[],s=[],r=i.w*.95/2,a=i.h*.95/2;for(let _=0;_<i.h;_++)for(let b=0;b<i.w;b++)if(!i.path[_][b])for(let R of Zu(i,b,_))e.push((b+.5+R.dx)*.95-r,Sr(i,b,_),(_+.5+R.dz)*.95-a),n.push(...R.rect),s.push(R.flip?-R.scale:R.scale,R.sway,Pn(b,_,90)*6.283+b*.35,.9+Pn(b,_,91)*.14);let o=new fn,l=e.length/3;if(!l)return o;let c=zn(),h=new Yn;h.instanceCount=l,h.setIndex(c.index),h.setAttribute("position",c.attributes.position),h.setAttribute("aAnchor",new je(new Float32Array(e),3)),h.setAttribute("aRect",new je(new Float32Array(n),4)),h.setAttribute("aLook",new je(new Float32Array(s),4));let{uTime:u,uFogColor:f,uFogRange:p,uFocus:y,uAspect:g}=Xe,d={value:t},m=new ee(h,new _e({vertexShader:vw,fragmentShader:bw,uniforms:{uMap:d,uTime:u,uFogColor:f,uFogRange:p,uFocus:y,uAspect:g}})),x=new ee(h,new _e({vertexShader:Mw,fragmentShader:ww,uniforms:{uMap:d,uTime:u},side:De,...Cl}));x.renderOrder=_w;for(let _ of[m,x])_.frustumCulled=!1,_.raycast=()=>{},o.add(_);return o}function im(i){return i.w*.95/2}function sm(i){return i.h*.95/2}async function rm(){let[i,t]=await Promise.all([br("terrain.webp"),Mr("props.webp")]);return{tiles:i,props:t}}function am(i,t){let e=new fn;return e.add(Q0(i,t.tiles),nm(i,t.props)),e}var Sw=12900588,Tw=[38,100],Ew=1e3/30,Aw=500,om=window.matchMedia("(prefers-reduced-motion: reduce)");function Rw(){let i=document.createElement("canvas");i.width=4,i.height=512;let t=i.getContext("2d"),e=t.createLinearGradient(0,0,0,512);e.addColorStop(0,"#5b92cc"),e.addColorStop(.48,"#92bfe6"),e.addColorStop(.82,"#c2d9ef"),e.addColorStop(1,"#dce8f4"),t.fillStyle=e,t.fillRect(0,0,4,512);let n=new fi(i);return n.colorSpace=Ae,n}function Cw(i){i.traverse(t=>{t.geometry&&t.geometry.dispose(),t.material&&t.material.dispose()})}var Pl=class{constructor(t,e){this.container=t,this._useWorld(e),this.scene=new cl,this.scene.background=Rw(),Xe.uFogColor.value.setHex(Sw,Ve),Xe.uFogRange.value.set(...Tw),this.camera=new on(50,t.clientWidth/t.clientHeight,.1,200),this.renderer=new pa({antialias:!1,stencil:!0,powerPreference:"high-performance"}),this.renderer.setSize(t.clientWidth,t.clientHeight),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5)),t.appendChild(this.renderer.domElement),this.needsRender=!0,this.lastInteractionTime=0,this.lastFrameTime=0,this._frameCount=0,this._loopActive=!1,this._cameraActive=!1,this._tweensActive=!1,this.frameHooks=[],this.pulseMaterials=[],this.tilesGroup=new fn,this.scene.add(this.tilesGroup),this._art=null,rm().then(n=>{this._art=n,this._rebuildTerrain()}).catch(n=>console.error("[terrain] art failed to load",n)),this._resize=this._resize.bind(this),this._animate=this._animate.bind(this),window.addEventListener("resize",this._resize),this._resize()}_useWorld(t){this.world=t,this.hw=im(t),this.hh=sm(t)}worldPos(t,e,n){let s=n||new C;return s.set(t*.95-this.hw+.95/2,this.surfaceY(t,e),e*.95-this.hh+.95/2),s}surfaceY(t,e){return Sr(this.world,t,e)}markDirty(){this.needsRender=!0,this._loopActive||this.start()}setPresentationActive({camera:t=this._cameraActive,tweens:e=this._tweensActive}={}){this._cameraActive=t,this._tweensActive=e,(t||e)&&this.markDirty()}requestRender(){this.lastInteractionTime=performance.now(),this.markDirty()}setWorld(t){this._useWorld(t),this._rebuildTerrain()}_rebuildTerrain(){this._art&&(this.scene.remove(this.tilesGroup),Cw(this.tilesGroup),this.tilesGroup=am(this.world,this._art),this.scene.add(this.tilesGroup),this.requestRender())}_resize(){let t=this.container.clientWidth,e=this.container.clientHeight;this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),Xe.uAspect.value=this.camera.aspect,this.renderer.setSize(t,e),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5)),this.requestRender()}start(){this._loopActive||(this._loopActive=!0,requestAnimationFrame(this._animate))}_animate(t){if(requestAnimationFrame(this._animate),this._frameCount++,!(this._cameraActive||this._tweensActive)&&!this.needsRender){let n=t-this.lastInteractionTime>Aw;if(n&&(om.matches||t-this.lastFrameTime<Ew-2)||!n&&this._frameCount%2!==0)return}this.lastFrameTime=t,this._render(t)}_render(t){Xe.uTime.value=t/1e3%3600,this.camera.updateMatrixWorld();for(let s of this.frameHooks)s(t);let e=.6+.4*Math.sin(t*.004),n=this.pulseMaterials;for(let s=0;s<n.length;s++)n[s].opacity=(s%2===0?.4:.7)*e;this._drawShaken(t),this.needsRender=!1}shake(t,e=220){this._shake={strength:Math.min(.22,t),start:performance.now(),duration:e}}_drawShaken(t){let e=this._shake,n=e?1-(t-e.start)/e.duration:0;if(n<=0||om.matches){this._shake=null,this.renderer.render(this.scene,this.camera);return}let s=this.camera.position,r=s.x,a=s.y,o=s.z,l=e.strength*Math.min(1,n)**2;s.set(r+Math.sin(t*.09)*l,a+Math.sin(t*.13+1)*l*.7,o+Math.cos(t*.11)*l),this.renderer.render(this.scene,this.camera),s.set(r,a,o)}};var lm=[3120639,8015359],cm={knight:[3844351,16751135],mage:[9449727,65456],monk:[16754688,16770560],ghoul:[65458,16722492],lancer:[2063359,16761856],hunter:[16753152,16730650],assassin:[10493951,16728024],berserker:[16718362,3112447],witch:[16716868,3524863],ninja:[46335,16719706],samurai:[16727967,4902143],werewolf:[3833087,4190463],paladin:[16761370,2068479],exorcist:[13644031,16765471],bandit:[16727314,16756736],ranger:[2096970,12779290],blacksmith:[16742912,16764928],alchemist:[16723888,7077674],vampire:[16714298,9379839],necromancer:[1245066,16763946],barbarian:[16747050,16726554],cannibal:[11075346,16742930],shaman:[1237247,2817960],oracle:[16764703,16747039],amazon:[1245120,16753706]},Pw={style:"slash",weight:1},Iw={mage:{style:"blow"},monk:{style:"blow",weight:.85},bandit:{weight:.85},barbarian:{weight:1.3},knight:{weight:1.15},ghoul:{style:"claw"},lancer:{style:"stab"},hunter:{projectile:"arrow"},assassin:{weight:.8},berserker:{weight:1.4},witch:{projectile:"orb"},ninja:{weight:.8},werewolf:{style:"claw"},exorcist:{style:"blow",weight:1.2},ranger:{projectile:"arrow"},blacksmith:{style:"blow",weight:1.25},alchemist:{projectile:"potion",arc:.9,spin:9,bubbles:!0},vampire:{style:"claw"},necromancer:{style:"blow"},cannibal:{projectile:"dart",drive:!0,speed:17},shaman:{projectile:"orb"},oracle:{projectile:"orb"},amazon:{projectile:"spear",arc:.45,drive:!0,speed:11}};function Sa(i){let[t,e]=cm[i]??lm;return{...Pw,color:t,accent:e,...Iw[i]}}var Ju=2097018,Lw={brave:{kind:"aura",color:16747034},dominate:{kind:"strike",windUp:"hop",steal:!0},arcaneBolt:{kind:"bolt",stage:"spell"},manaDrain:{kind:"bolt",steal:!0},mantra:{kind:"aura",color:16762911},chakra:{kind:"aura",heal:!0,color:Ju},weaken:{kind:"strike",windUp:"prowl",style:"claw",steal:!0},feast:{kind:"strike",stage:"skill",windUp:"prowl",style:"claw",steal:!0},impale:{kind:"strike",windUp:"pump"},pierce:{kind:"strike",stage:"skill",windUp:"pump"},focus:{kind:"aura",color:16761370},snipe:{kind:"bolt",stage:"skill",windUp:"aim",role:"attack",projectile:"arrow"},cripple:{kind:"strike",windUp:"hop",steal:!0},execute:{kind:"strike",stage:"skill",windUp:"hop"},berserk:{kind:"strike",stage:"skill",windUp:"spin"},bloodlust:{kind:"aura",color:16718382},hex:{kind:"bolt",steal:!0},drain:{kind:"bolt",stage:"spell",steal:!0},blind:{kind:"strike",windUp:"spin",steal:!0},shuriken:{kind:"bolt",stage:"skill",windUp:"spin",role:"attack",style:"slash",projectile:"shuriken",spin:26},iaido:{kind:"aura",color:3847423},chokuto:{kind:"strike",stage:"skill",windUp:"hop"},bite:{kind:"strike",stage:"skill",windUp:"prowl",style:"claw"},howl:{kind:"aura",color:5926399},sacrifice:{kind:"holy",heal:!0,color:Ju},judgement:{kind:"strike",stage:"spell"},sanctuary:{kind:"holy",color:16769066},exorcise:{kind:"holy",stage:"spell"},raid:{kind:"strike",windUp:"hop",steal:!0},ambush:{kind:"strike",stage:"skill",windUp:"hop"},windWalk:{kind:"aura",color:2817976},powerShot:{kind:"bolt",stage:"skill",windUp:"aim",role:"attack",projectile:"arrow"},forge:{kind:"aura",color:16742930},fortify:{kind:"aura",color:16753178},poison:{kind:"bolt",role:"attack",projectile:"potion",arc:.9,spin:9,bubbles:!0,color:7077658},concoct:{kind:"bolt",stage:"spell",role:"attack",projectile:"potion",arc:.9,spin:9,bubbles:!0},gaze:{kind:"bolt",steal:!0},bloodSuck:{kind:"strike",stage:"skill",windUp:"prowl",style:"claw",steal:!0},debilitate:{kind:"bolt",steal:!0},reanimate:{kind:"holy",color:1245066},warCry:{kind:"aura",color:16734746},bash:{kind:"strike",windUp:"hop",style:"blow"},gnaw:{kind:"strike",stage:"skill",windUp:"prowl",style:"claw",steal:!0},infect:{kind:"bolt",role:"attack",projectile:"dart",drive:!0,speed:17,bubbles:!0,color:7077658},vodoo:{kind:"bolt"},malediction:{kind:"bolt",stage:"spell"},foresight:{kind:"aura",color:2802943},overheal:{kind:"aura",heal:!0,color:Ju},skewer:{kind:"bolt",stage:"skill",windUp:"pump",role:"attack",projectile:"spear",arc:.45,drive:!0,speed:14},rapid:{kind:"aura",color:16769055}};function Il(i,t){let[e,n]=cm[t]??lm,s=Lw[i?.effectKey]??Uw(i);return{stage:"support",color:e,accent:s.color?e:n,...s}}function Uw(i){return i?.target!=="enemy"?{kind:"aura",color:16762911}:(i.range||1)>2?{kind:"bolt"}:{kind:"strike",windUp:"hop"}}var hm={1:{color:11128063,strength:.3},2:{color:16752688,strength:.85},3:{color:11820287,strength:1.05}};var ju=[512,1448],um={slash:[[292,4,144,144],[4,236,144,144],[156,236,144,144],[308,236,144,144],[4,388,144,144],[156,388,144,144],[308,388,144,144]],claw:[[244,932,96,96],[348,932,96,96],[4,1052,96,96],[108,1052,96,96],[212,1052,96,96],[316,1052,96,96]],hit:[[4,812,112,112],[124,812,112,112],[244,812,112,112],[364,812,112,112],[4,932,112,112],[124,932,112,112]],stab:[[4,1156,144,56],[156,1156,144,56],[308,1156,144,56],[4,1220,144,56],[156,1220,144,56],[308,1220,144,56]],ripple:[[4,540,128,128],[140,540,128,128],[276,540,128,128],[4,676,128,128],[140,676,128,128],[276,676,128,128]],sigil:[[92,4,192,192]],orb:[[4,1284,56,56],[68,1284,56,56],[132,1284,56,56],[196,1284,56,56]],twinkle:[[228,1348,36,36],[272,1348,36,36],[316,1348,36,36],[360,1348,36,36],[404,1348,36,36]],plus:[[220,1412,24,24]],puff:[[260,1284,56,56],[324,1284,56,56],[388,1284,56,56],[452,1284,56,56],[4,1348,56,56],[68,1348,56,56]],pillar:[[4,4,80,224]],bubble:[[448,1348,28,28],[4,1412,28,28],[40,1412,28,28],[76,1412,28,28],[112,1412,28,28]],gem:[[132,1348,40,48]],cursor:[[180,1348,40,36]],chevron:[[420,1052,60,68]],dart:[[452,1412,28,12]],arrow:[[340,1412,56,12]],dagger:[[404,1412,40,12]],spear:[[252,1412,80,12]],shuriken:[[148,1412,28,28]],potion:[[184,1412,28,26]]};var re=(i,t,e)=>i+(t-i)*e,Tr=i=>i<0?0:i>1?1:i,le=i=>1-(1-i)**3,Ta=i=>i**3,Qt=i=>Math.sin(Tr(i)*Math.PI),bs=(i,t=1.5,e=4.5)=>Math.exp(-e*i)*Math.cos(i*t*Math.PI*2)*(1-i),Jt=(i,t,e)=>Tr((i-t)/(e-t));var Ll=160,dm=.95/32/2,Qu=Math.PI*2,zi=.62,Aa=.6,kw=`
  attribute vec3 aAnchor;
  attribute vec4 aRect;
  attribute vec4 aShape;  // width, height (world units), roll, 1 = lies on the ground
  attribute vec4 aColor;  // rgb + opacity
  attribute vec2 aKind;   // 1 = glow ramp / 0 = item in its own colors; height above the ground
  varying vec2 vPx;
  varying vec2 vEdge;
  varying vec4 vColor;
  varying float vGlow;
  varying float vBlur; // mip levels that blur this sprite into its own halo
  ${Kn}
  void main() {
    vPx = aRect.xy + vec2(position.x + 0.5, 1.0 - position.y) * aRect.zw;
    vEdge = vec2(position.x * 2.0, position.y * 2.0 - 1.0);
    vColor = aColor;
    vGlow = aKind.x;
    vBlur = clamp(log2(min(aRect.z, aRect.w)) - 3.7, 0.0, 3.0);
    vec2 local = vec2(position.x, position.y - 0.5) * aShape.xy;
    float c = cos(aShape.z), s = sin(aShape.z);
    local = vec2(local.x * c - local.y * s, local.x * s + local.y * c);
    if (aShape.w > 0.5) {
      gl_Position = projectionMatrix * viewMatrix * vec4(aAnchor + vec3(local.x, 0.0, -local.y), 1.0);
    } else {
      // Height is measured up the screen, like the hero sprites, so an effect at
      // chest height meets the chest from any camera angle.
      gl_Position = billboard(aAnchor, local + vec2(0.0, aKind.y));
      gl_Position.z -= 0.0005 * gl_Position.w; // win ties against the unit it hits
    }
  }
`,Ow=`
  uniform sampler2D uMap;
  varying vec2 vPx;
  varying vec2 vEdge;
  varying vec4 vColor;
  varying float vGlow;
  varying float vBlur;
  void main() {
    vec2 uv = vPx / vec2(${ju[0]}.0, ${ju[1]}.0);
    vec4 t = texture2D(uMap, uv);
    // Light is drawn like a neon tube: full color with a barely paler core, and the
    // same shape blurred (a smaller mip level) as the glow around it.
    vec2 rim = smoothstep(1.0, 0.8, abs(vEdge));
    float halo = texture2D(uMap, uv, vBlur).a * rim.x * rim.y * 0.4 * vGlow;
    if (max(t.a, halo) < 0.02) discard;
    float ramp = t.r / max(t.a, 0.02);
    vec3 tube = vColor.rgb * (0.62 + 0.38 * ramp);
    tube = mix(tube, vec3(1.0), smoothstep(0.8, 1.0, ramp) * 0.42);
    float body = t.a * 0.92, soft = halo * (1.0 - body);
    vec4 light = vec4(tube * body + vColor.rgb * soft, body * 0.94 + soft * 0.55);
    gl_FragColor = mix(vec4(t.rgb * vColor.rgb, t.a), light, vGlow) * vColor.a; // premultiplied
  }
`,td=new Set(["slash","claw","hit","stab","ripple","sigil","orb","twinkle","plus","puff","pillar","bubble","cursor","chevron"]),Ul=class{constructor(t,e){this.view=t,this.tween=e,this._free=Array.from({length:Ll},(o,l)=>Ll-1-l),this._color=new Nt;let n=zn(),s=new Yn;s.instanceCount=0,s.setIndex(n.index),s.setAttribute("position",n.attributes.position);let r=(o,l)=>{let c=new je(new Float32Array(Ll*l),l);return c.setUsage(_l),s.setAttribute(o,c),c};this._attrs={anchor:r("aAnchor",3),rect:r("aRect",4),shape:r("aShape",4),color:r("aColor",4),kind:r("aKind",2)},this._geo=s,this._live=0;let a=new _e({vertexShader:kw,fragmentShader:Ow,uniforms:{uMap:{value:null}},transparent:!0,premultipliedAlpha:!0,depthWrite:!1,side:De});this.mesh=new ee(s,a),this.mesh.frustumCulled=!1,this.mesh.visible=!1,this.mesh.renderOrder=10,this.mesh.raycast=()=>{},t.scene.add(this.mesh),Mr("fx.webp").then(o=>{a.uniforms.uMap.value=o,this._ready=!0,this._refresh()}).catch(o=>console.error("[effects] art failed to load",o))}_refresh(){this.mesh.visible=!!this._ready&&this._live>0,this._geo.instanceCount=this.mesh.visible?Ll:0}sprite(t,{color:e=16777215}={}){let n=this._free.pop();if(n==null)return null;this._live++,this._refresh();let{anchor:s,rect:r,shape:a,color:o,kind:l}=this._attrs,c=um[t];this._color.setHex(e,Ve);let{r:h,g:u,b:f}=this._color,p=td.has(t)?1:0;return{set:(y,g,d,{up:m=0,scale:x=1,stretch:_=1,roll:b=0,alpha:R=1,t:w=0,flat:A=!1}={})=>{let W=c[Math.min(c.length-1,Math.floor(w*c.length))];s.setXYZ(n,y,g,d),l.setXY(n,p,m),r.setXYZW(n,...W),a.setXYZW(n,W[2]*dm*x,W[3]*dm*x*_,b,A?1:0),o.setXYZW(n,h,u,f,R),s.needsUpdate=l.needsUpdate=r.needsUpdate=a.needsUpdate=o.needsUpdate=!0},free:()=>{a.setXYZW(n,0,0,0,0),a.needsUpdate=!0,this._free.push(n),this._live--,this._refresh()}}}play(t,e,n,{color:s,delay:r=0}={}){let a=td.has(t)&&t!=="puff"?.6:1,o=()=>{let l=this.sprite(t,{color:s});if(!l)return;let c=h=>{let u=n(h);l.set(u.x,u.y,u.z,{t:h,...u,alpha:(u.alpha??1)*a})};c(0),this.tween.add({duration:e,ease:Ei,onUpdate:c,onComplete:l.free})};r>0?this.tween.add({duration:r,onUpdate(){},onComplete:o}):o()}screenAngle(t,e){let n=this.view.camera.matrixWorldInverse.elements;return Math.atan2(n[1]*t+n[9]*e,n[0]*t+n[8]*e)}slash(t,e,n,{color:s,claw:r=!1,mirrored:a=!1,scale:o=1}){let l=this.screenAngle(e,n)+(a?Math.PI:0),c=r?"claw":"slash";this.play(c,r?260:240,()=>({x:t.x,y:t.y,z:t.z,up:zi,roll:r?a?Math.PI/2:0:l,scale:o*(r?.95:.85),stretch:a&&!r?-1:1,alpha:Aa}),{color:s})}stab(t,e,n,{color:s}){let r=this.screenAngle(e,n);this.play("stab",260,()=>({x:t.x,y:t.y,z:t.z,up:zi,roll:r,scale:.95,alpha:Aa}),{color:s})}lightBlow(t,e,n,s,{color:r,accent:a,scale:o=1}){let l=this.screenAngle(n,s),c=(h,u,f,p,y)=>this.play(h,f,g=>({x:e.x,y:e.y,z:e.z,up:zi,...p,alpha:Math.min(1,(1-g)*3)}),{color:y,delay:u});if(t==="claw")for(let[h,u]of[-.35,.95].entries())c("claw",h*85,300,{roll:u,scale:(1.2+h*.2)*o},h?a:r);else if(t==="stab")for(let[h,u]of[.14,0].entries())c("stab",h*80,280,{roll:l+u,scale:(1.1+h*.3)*o,stretch:.6},h?r:a);else c("slash",0,280,{roll:l+.5,scale:1.15*o},r),c("slash",85,300,{roll:l+Math.PI-.5,scale:1.25*o,stretch:-1},a);this.shards(e,l,{colors:[r,a],reach:o})}shards(t,e,{colors:n,count:s=4,reach:r=1}){let a=this.view.camera.matrixWorldInverse.elements;for(let o=0;o<s;o++){let l=e+((o+Math.random())/s-.5)*2.2,c=r*(.8+Math.random()*.7);this.play("stab",260+Math.random()*160,h=>{let u=.25+c*uo(h),f=Math.cos(l)*u;return{x:t.x+a[0]*f,y:t.y,z:t.z+a[8]*f,up:zi+Math.sin(l)*u,roll:l,scale:.42*(1-.4*h),alpha:1-h*h,t:.35}},{color:n[o%n.length],delay:40})}}glint(t,{color:e,up:n=.75}){this.play("twinkle",300,s=>({x:t.x,y:t.y,z:t.z,up:n,roll:-s*1.2,scale:1.4,alpha:1-s*s}),{color:e})}impact(t,{color:e,scale:n=1,alpha:s=1}){let r=Math.random()*Qu;this.play("hit",300,()=>({x:t.x,y:t.y,z:t.z,up:zi,roll:r,scale:.8*n,alpha:s}),{color:e}),this.burst(t,{color:e,count:4,spread:.55})}burst(t,{color:e=16777215,count:n=6,spread:s=.7,sprite:r="twinkle"}={}){for(let a=0;a<n;a++){let o=Math.random()*Qu,l=s*(.5+Math.random()*.7),c=.5+Math.random()*.5;this.play(r,380+Math.random()*160,h=>({x:t.x+Math.cos(o)*l*h,z:t.z+Math.sin(o)*l*h,y:t.y,up:zi+c*h-1.1*h*h,scale:.5,alpha:1-h*h}),{color:e})}}dust(t,e=1){for(let n of[-1,1])this.play("puff",340,s=>({x:t.x+n*(.12+s*.2),y:t.y,z:t.z,up:.1+s*.12,scale:.6*e,alpha:.7}),{color:14272676})}sigil(t,e,n){this.play("sigil",e,s=>({x:t.x,y:t.y+.03,z:t.z,flat:!0,roll:s*1.6,scale:.42+.16*uo(Math.min(1,s*3)),alpha:Math.min(1,s*6,(1-s)*4)}),{color:n}),this.rise(t,{color:n,count:7,duration:e})}rise(t,{color:e=16777215,count:n=8,duration:s=600,sprite:r="twinkle",radius:a=.42}={}){for(let o=0;o<n;o++){let l=o/n*Qu+Math.random(),c=a*(.5+Math.random()*.5);this.play(r,s*.6,h=>({x:t.x+Math.cos(l)*c,z:t.z+Math.sin(l)*c,y:t.y,up:.1+h*1.25,scale:r==="plus"?.75:.55,alpha:Math.min(1,(1-h)*2.5)}),{color:e,delay:o/n*s*.4})}}ripple(t,{color:e=16777215,scale:n=1,closing:s=!1}={}){this.play("ripple",380,r=>({x:t.x,y:t.y+.03,z:t.z,flat:!0,scale:.8*n,t:s?1-r:r}),{color:e})}empower(t,e){this._strands(t,e,{rising:!0}),this._arrows(t,e[0],1),this.ripple(t,{color:e[1],scale:1.1})}afflict(t,e){this._strands(t,e,{rising:!1}),this._arrows(t,e[0],-1),this.ripple(t,{color:e[1],scale:1.2,closing:!0})}mend(t,e){this._strands(t,e,{rising:!0,sprite:"plus"}),this.pillar(t,{color:e[0],duration:900})}_strands(t,e,{rising:n,sprite:s="twinkle",scale:r=.75,count:a=12}){for(let o=0;o<a;o++){let l=o%2,c=l*Math.PI-(o>>1)*.55;this.play(l?"twinkle":s,700,h=>{let u=n?h:1-h,f=n?.46-.16*h:.52-.34*h,p=c+h*5.5;return{x:t.x+Math.cos(p)*f,y:t.y,z:t.z+Math.sin(p)*f,up:.08+u*1.35,scale:r,alpha:Math.min(1,h*8,(1-h)*3)}},{color:e[l],delay:o*42})}}_arrows(t,e,n){let s=this.view.camera.matrixWorldInverse.elements;for(let[r,a]of[-.36,.36].entries())this.play("chevron",620,o=>({x:t.x+s[0]*a,y:t.y,z:t.z+s[8]*a,up:.72+n*(uo(o)-.5)*.9,roll:n*Math.PI/2,scale:.42,alpha:Math.min(1,o*6,(1-o)*3)*.9}),{color:e,delay:r*150})}stream(t,e,n,{count:s=9,duration:r=430}={}){for(let a=0;a<s;a++){let o=.25+.45*(a*.37%1),l=(a%3-1)*.3;this.play(a%3?"twinkle":"orb",r,c=>{let h=c*c*(3-2*c),u=4*c*(1-c),f=e.x-t.x,p=e.z-t.z;return{x:t.x+f*h-p*l*u*.4,y:t.y+(e.y-t.y)*h,z:t.z+p*h+f*l*u*.4,up:zi+o*u,scale:a%3?.85:.55,alpha:Math.min(1,c*6,(1-c)*5)}},{color:n[a%2],delay:a*36})}return new Promise(a=>{this.tween.add({duration:r,onUpdate(){},onComplete:a})})}pillar(t,{color:e=16762911,duration:n=700}={}){this.play("pillar",n,s=>({x:t.x,y:t.y,z:t.z,up:1.5,scale:.9,alpha:Math.min(1,s*5,(1-s)*2.5)*.7}),{color:e}),this.ripple(t,{color:e})}projectile(t,e,n,{color:s,speed:r=13,arc:a=0,spin:o=0,scale:l=1,comet:c,glow:h=1,onMove:u=null}){let f=n.x-e.x,p=n.y-e.y,y=n.z-e.z,g=Math.max(160,Math.hypot(f,y)/r*1e3),d=this.screenAngle(f,y),m=Math.sign(Math.cos(d))||1,x=this.sprite("stab",{color:c[0]}),_=this.sprite("orb",{color:c[1]}),b=this.sprite(t,{color:td.has(t)?s:void 0}),R=h*.6,w=re(.16,.08,h),A=f/(Math.hypot(f,y)||1),W=y/(Math.hypot(f,y)||1),v=0;return new Promise(T=>{this.tween.add({duration:g,ease:Ei,onUpdate:O=>{let j=e.x+f*O,J=e.y+p*O,P=e.z+y*O,F=zi+a*4*O*(1-O);u?.(j,J,P,F,O);let H=d+a*(1-2*O)*m;b?.set(j,J,P,{up:F,t:O*3%1,roll:o?O*o:H,scale:.9*l});let Z=Math.min(1,O*5);_?.set(j,J,P,{up:F,t:O*5%1,scale:1.3+.1*Math.sin(O*40),alpha:.6*R}),x?.set(j-A*.75*Z,J,P-W*.75*Z,{up:F,t:.35,roll:H,scale:.4+.75*Z,stretch:.9,alpha:R}),O-v>w&&(v=O,this.play("twinkle",260,U=>({x:j,y:J,z:P,up:F,scale:.6*l*(1-U*.5),alpha:1-U}),{color:c[1]}))},onComplete:()=>{for(let O of[b,_,x])O?.free();T()}})})}};var Dl={knight:{size:[512,2440],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:97,h:128,ox:-51,oy:120,at:[0,855,97,855,194,855,291,855,388,855,0,983,97,983,194,983,291,983]},null,{w:77,h:108,ox:-40,oy:98,at:[356,1903,433,1903,0,2011,77,2011,154,2011,231,2011,308,2011,385,2011,0,2119]},{w:103,h:126,ox:-36,oy:118,at:[388,983,0,1111,103,1111,206,1111,309,1111,0,1237,103,1237,206,1237,309,1237]}],slash:[{w:220,h:155,ox:-90,oy:147,at:[0,0,220,0,0,155,220,155,0,310,220,310]},null,{w:219,h:130,ox:-89,oy:99,at:[0,465,219,465,0,595,219,595,0,725,219,725]},{w:232,h:108,ox:-66,oy:98,at:[0,1363,232,1363,0,1471,232,1471,0,1579,232,1579]}],spellcast:[{w:108,h:106,ox:-54,oy:100,at:[77,2119,185,2119,293,2119,401,2119,0,2227,108,2227,216,2227]},null,{w:108,h:108,ox:-54,oy:98,at:[0,1687,108,1687,216,1687,324,1687,0,1795,108,1795,216,1795]},{w:74,h:106,ox:-42,oy:98,at:[324,2227,398,2227,0,2333,74,2333,148,2333,222,2333,296,2333]}],hurt:[{w:89,h:108,ox:-34,oy:98,at:[324,1795,413,1795,0,1903,89,1903,178,1903,267,1903]}]}},mage:{size:[512,1384],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"thrust",death:"hurt"},anims:{walk:[{w:74,h:120,ox:-32,oy:110,at:[276,123,350,123,424,123,0,246,74,246,148,246,222,246,296,246,370,246]},null,{w:74,h:108,ox:-32,oy:100,at:[360,1058,434,1058,0,1167,74,1167,148,1167,222,1167,296,1167,370,1167,0,1275]},{w:90,h:118,ox:-36,oy:112,at:[0,602,90,602,180,602,270,602,360,602,0,720,90,720,180,720,270,720]}],thrust:[{w:92,h:123,ox:-32,oy:113,at:[0,0,92,0,184,0,276,0,368,0,0,123,92,123,184,123]},null,{w:90,h:109,ox:-38,oy:100,at:[104,948,194,948,284,948,374,948,0,1058,90,1058,180,1058,270,1058]},{w:114,h:118,ox:-34,oy:112,at:[0,366,114,366,228,366,342,366,0,484,114,484,228,484,342,484]}],hurt:[{w:104,h:110,ox:-48,oy:100,at:[360,720,0,838,104,838,208,838,312,838,0,948]}]}},monk:{size:[2048,344],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:112,ox:-34,oy:104,at:[1566,115,1634,115,1702,115,1770,115,1838,115,1906,115,1974,115,0,230,68,230]},null,{w:68,h:114,ox:-34,oy:106,at:[198,115,266,115,334,115,402,115,470,115,538,115,606,115,674,115,742,115]},{w:66,h:115,ox:-36,oy:109,at:[1610,0,1676,0,1742,0,1808,0,1874,0,1940,0,0,115,66,115,132,115]}],thrust:[{w:68,h:112,ox:-34,oy:102,at:[136,230,204,230,272,230,340,230,408,230,476,230,544,230,612,230]},null,{w:68,h:112,ox:-34,oy:106,at:[680,230,748,230,816,230,884,230,952,230,1020,230,1088,230,1156,230]},{w:78,h:115,ox:-34,oy:109,at:[0,0,78,0,156,0,234,0,312,0,390,0,468,0,546,0]}],spellcast:[{w:108,h:108,ox:-54,oy:102,at:[1224,230,1332,230,1440,230,1548,230,1656,230,1764,230,1872,230]},null,{w:108,h:112,ox:-54,oy:106,at:[810,115,918,115,1026,115,1134,115,1242,115,1350,115,1458,115]},{w:74,h:115,ox:-42,oy:109,at:[1092,0,1166,0,1240,0,1314,0,1388,0,1462,0,1536,0]}],hurt:[{w:78,h:115,ox:-34,oy:103,at:[624,0,702,0,780,0,858,0,936,0,1014,0]}]}},ghoul:{size:[1024,632],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:107,ox:-34,oy:99,at:[468,0,536,0,604,0,672,0,740,0,808,0,876,0,944,0,0,108]},null,{w:68,h:106,ox:-34,oy:98,at:[68,108,136,108,204,108,272,108,340,108,408,108,476,108,544,108,612,108]},{w:66,h:104,ox:-36,oy:98,at:[600,424,666,424,732,424,798,424,864,424,930,424,0,528,66,528,132,528]}],slash:[{w:88,h:105,ox:-34,oy:97,at:[680,108,768,108,856,108,0,215,88,215,176,215]},null,{w:90,h:104,ox:-34,oy:98,at:[0,320,90,320,180,320,270,320,360,320,450,320]},{w:82,h:104,ox:-30,oy:98,at:[540,320,622,320,704,320,786,320,868,320,0,424]}],spellcast:[{w:108,h:103,ox:-54,oy:97,at:[198,528,306,528,414,528,522,528,630,528,738,528,846,528]},null,{w:108,h:104,ox:-54,oy:98,at:[264,215,372,215,480,215,588,215,696,215,804,215,912,215]},{w:74,h:104,ox:-42,oy:98,at:[82,424,156,424,230,424,304,424,378,424,452,424,526,424]}],hurt:[{w:78,h:108,ox:-34,oy:98,at:[0,0,78,0,156,0,234,0,312,0,390,0]}]}},lancer:{size:[2048,896],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"spellcast",death:"hurt"},anims:{walk:[{w:173,h:118,ox:-74,oy:108,at:[895,222,1068,222,1241,222,1414,222,1587,222,1760,222,0,431,173,431,346,431]},null,{w:181,h:116,ox:-83,oy:106,at:[519,431,700,431,881,431,1062,431,1243,431,1424,431,1605,431,1786,431,0,549]},{w:193,h:114,ox:-94,oy:106,at:[1075,665,1268,665,1461,665,1654,665,1847,665,0,779,193,779,386,779,579,779]}],thrust:[{w:179,h:222,ox:-105,oy:212,at:[0,0,179,0,358,0,537,0,716,0,895,0,1074,0,1253,0]},null,{w:179,h:209,ox:-74,oy:135,at:[1432,0,1611,0,1790,0,0,222,179,222,358,222,537,222,716,222]},{w:215,h:114,ox:-70,oy:106,at:[1309,549,1524,549,1739,549,0,665,215,665,430,665,645,665,860,665]}],spellcast:[{w:96,h:111,ox:-48,oy:105,at:[1276,779,1372,779,1468,779,1564,779,1660,779,1756,779,1852,779]},null,{w:96,h:116,ox:-48,oy:106,at:[181,549,277,549,373,549,469,549,565,549,661,549,757,549]},{w:72,h:114,ox:-40,oy:106,at:[772,779,844,779,916,779,988,779,1060,779,1132,779,1204,779]}],hurt:[{w:76,h:116,ox:-32,oy:106,at:[853,549,929,549,1005,549,1081,549,1157,549,1233,549]}]}},hunter:{size:[2048,624],roles:{walk:"walk",attack:"shoot",strike:"shoot",cast:"spellcast",death:"hurt"},anims:{walk:[{w:120,h:111,ox:-38,oy:101,at:[101,280,221,280,341,280,461,280,581,280,701,280,821,280,941,280,1061,280]},null,{w:106,h:108,ox:-44,oy:100,at:[1877,280,0,407,106,407,212,407,318,407,424,407,530,407,636,407,742,407]},{w:122,h:106,ox:-52,oy:100,at:[848,407,970,407,1092,407,1214,407,1336,407,1458,407,1580,407,1702,407,1824,407]}],shoot:[{w:103,h:145,ox:-56,oy:135,at:[0,0,103,0,206,0,309,0,412,0,515,0,618,0,721,0,824,0,927,0,1030,0,1133,0,1236,0]},null,{w:101,h:127,ox:-49,oy:119,at:[784,145,885,145,986,145,1087,145,1188,145,1289,145,1390,145,1491,145,1592,145,1693,145,1794,145,1895,145,0,280]},{w:112,h:135,ox:-44,oy:129,at:[1339,0,1451,0,1563,0,1675,0,1787,0,1899,0,0,145,112,145,224,145,336,145,448,145,560,145,672,145]}],spellcast:[{w:96,h:105,ox:-48,oy:99,at:[1122,515,1218,515,1314,515,1410,515,1506,515,1602,515,1698,515]},null,{w:96,h:106,ox:-48,oy:100,at:[1946,407,0,515,96,515,192,515,288,515,384,515,480,515]},{w:78,h:106,ox:-40,oy:100,at:[576,515,654,515,732,515,810,515,888,515,966,515,1044,515]}],hurt:[{w:116,h:110,ox:-48,oy:100,at:[1181,280,1297,280,1413,280,1529,280,1645,280,1761,280]}]}},assassin:{size:[512,1416],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:111,ox:-34,oy:101,at:[384,339,0,451,68,451,136,451,204,451,272,451,340,451,408,451,0,562]},null,{w:68,h:108,ox:-34,oy:100,at:[68,562,136,562,204,562,272,562,340,562,408,562,0,673,68,673,136,673]},{w:77,h:106,ox:-34,oy:100,at:[388,887,0,993,77,993,154,993,231,993,308,993,385,993,0,1099,77,1099]}],slash:[{w:100,h:113,ox:-34,oy:105,at:[0,0,100,0,200,0,300,0,400,0,0,113]},null,{w:101,h:106,ox:-34,oy:100,at:[204,673,305,673,406,673,0,781,101,781,202,781]},{w:97,h:106,ox:-30,oy:100,at:[303,781,400,781,0,887,97,887,194,887,291,887]}],spellcast:[{w:96,h:105,ox:-48,oy:99,at:[216,1205,312,1205,408,1205,0,1311,96,1311,192,1311,288,1311]},null,{w:96,h:112,ox:-48,oy:106,at:[190,226,286,226,382,226,0,339,96,339,192,339,288,339]},{w:72,h:106,ox:-40,oy:100,at:[154,1099,226,1099,298,1099,370,1099,0,1205,72,1205,144,1205]}],hurt:[{w:95,h:113,ox:-34,oy:103,at:[100,113,195,113,290,113,385,113,0,226,95,226]}]}},berserker:{size:[1024,1536],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"spellcast",death:"hurt"},anims:{walk:[{w:99,h:147,ox:-34,oy:137,at:[740,736,839,736,0,885,99,885,198,885,297,885,396,885,495,885,594,885]},null,{w:99,h:147,ox:-65,oy:137,at:[693,885,792,885,891,885,0,1032,99,1032,198,1032,297,1032,396,1032,495,1032]},{w:101,h:131,ox:-68,oy:123,at:[594,1032,695,1032,796,1032,897,1032,0,1179,101,1179,202,1179,303,1179,404,1179]}],thrust:[{w:99,h:178,ox:-34,oy:168,at:[800,0,899,0,0,232,99,232,198,232,297,232,396,232,495,232]},null,{w:100,h:232,ox:-65,oy:168,at:[0,0,100,0,200,0,300,0,400,0,500,0,600,0,700,0]},{w:218,h:163,ox:-88,oy:154,at:[594,232,0,410,218,410,436,410,654,410,0,573,218,573,436,573]}],spellcast:[{w:108,h:118,ox:-54,oy:110,at:[0,1310,108,1310,216,1310,324,1310,432,1310,540,1310,648,1310]},null,{w:108,h:108,ox:-54,oy:100,at:[756,1310,864,1310,0,1428,108,1428,216,1428,324,1428,432,1428]},{w:74,h:120,ox:-42,oy:112,at:[505,1179,579,1179,653,1179,727,1179,801,1179,875,1179,949,1179]}],hurt:[{w:185,h:149,ox:-58,oy:133,at:[654,573,839,573,0,736,185,736,370,736,555,736]}]}},witch:{size:[512,1120],roles:{walk:"walk",attack:"spellcast",strike:"spellcast",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:126,ox:-34,oy:116,at:[0,126,68,126,136,126,204,126,272,126,340,126,408,126,0,252,68,252]},null,{w:68,h:124,ox:-34,oy:114,at:[136,252,204,252,272,252,340,252,408,252,0,378,68,378,136,378,204,378]},{w:64,h:124,ox:-34,oy:114,at:[272,378,336,378,400,378,0,502,64,502,128,502,192,502,256,502,320,502]}],spellcast:[{w:96,h:121,ox:-48,oy:113,at:[144,870,240,870,336,870,0,992,96,992,192,992,288,992]},null,{w:96,h:122,ox:-48,oy:114,at:[384,502,0,626,96,626,192,626,288,626,384,626,0,748]},{w:72,h:122,ox:-40,oy:114,at:[96,748,168,748,240,748,312,748,384,748,0,870,72,870]}],hurt:[{w:78,h:126,ox:-34,oy:114,at:[0,0,78,0,156,0,234,0,312,0,390,0]}]}},ninja:{size:[512,1744],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:64,h:126,ox:-32,oy:116,at:[0,0,64,0,128,0,192,0,256,0,320,0,384,0,448,0,0,126]},null,{w:69,h:116,ox:-32,oy:108,at:[194,252,263,252,332,252,401,252,0,372,69,372,138,372,207,372,276,372]},{w:88,h:114,ox:-34,oy:108,at:[288,1174,376,1174,0,1288,88,1288,176,1288,264,1288,352,1288,0,1402,88,1402]}],slash:[{w:153,h:115,ox:-53,oy:107,at:[345,372,0,488,153,488,306,488,0,603,153,603]},null,{w:155,h:114,ox:-54,oy:108,at:[306,603,0,718,155,718,310,718,0,832,155,832]},{w:119,h:114,ox:-28,oy:108,at:[310,832,0,946,119,946,238,946,357,946,0,1060]}],spellcast:[{w:96,h:111,ox:-48,oy:105,at:[216,1516,312,1516,408,1516,0,1630,96,1630,192,1630,288,1630]},null,{w:96,h:114,ox:-48,oy:108,at:[119,1060,215,1060,311,1060,407,1060,0,1174,96,1174,192,1174]},{w:72,h:114,ox:-40,oy:108,at:[176,1402,248,1402,320,1402,392,1402,0,1516,72,1516,144,1516]}],hurt:[{w:97,h:120,ox:-32,oy:108,at:[64,126,161,126,258,126,355,126,0,252,97,252]}]}},samurai:{size:[1024,936],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:79,h:109,ox:-42,oy:101,at:[390,388,469,388,548,388,627,388,706,388,785,388,864,388,943,388,0,499]},null,{w:78,h:109,ox:-41,oy:101,at:[79,499,157,499,235,499,313,499,391,499,469,499,547,499,625,499,703,499]},{w:117,h:107,ox:-36,oy:101,at:[781,499,898,499,0,608,117,608,234,608,351,608,468,608,585,608,702,608]}],slash:[{w:153,h:150,ox:-59,oy:142,at:[0,0,153,0,306,0,459,0,612,0,765,0]},null,{w:153,h:123,ox:-59,oy:101,at:[0,150,153,150,306,150,459,150,612,150,765,150]},{w:146,h:115,ox:-35,oy:101,at:[0,273,146,273,292,273,438,273,584,273,730,273]}],spellcast:[{w:108,h:105,ox:-54,oy:99,at:[148,822,256,822,364,822,472,822,580,822,688,822,796,822]},null,{w:108,h:107,ox:-54,oy:101,at:[819,608,0,715,108,715,216,715,324,715,432,715,540,715]},{w:74,h:107,ox:-42,oy:101,at:[648,715,722,715,796,715,870,715,944,715,0,822,74,822]}],hurt:[{w:78,h:111,ox:-34,oy:101,at:[876,273,0,388,78,388,156,388,234,388,312,388]}]}},werewolf:{size:[1024,824],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:84,h:121,ox:-42,oy:112,at:[0,0,84,0,168,0,252,0,336,0,420,0,504,0,588,0,672,0]},null,{w:84,h:113,ox:-42,oy:103,at:[600,479,684,479,768,479,852,479,936,479,0,595,84,595,168,595,252,595]},{w:84,h:120,ox:-52,oy:112,at:[0,241,84,241,168,241,252,241,336,241,420,241,504,241,588,241,672,241]}],slash:[{w:94,h:118,ox:-40,oy:110,at:[756,241,850,241,0,361,94,361,188,361,282,361]},null,{w:98,h:111,ox:-42,oy:103,at:[108,708,206,708,304,708,402,708,500,708,598,708]},{w:105,h:120,ox:-53,oy:112,at:[756,0,861,0,0,121,105,121,210,121,315,121]}],spellcast:[{w:108,h:116,ox:-54,oy:110,at:[376,361,484,361,592,361,700,361,808,361,916,361,0,479]},null,{w:108,h:111,ox:-54,oy:103,at:[336,595,444,595,552,595,660,595,768,595,876,595,0,708]},{w:86,h:120,ox:-54,oy:112,at:[420,121,506,121,592,121,678,121,764,121,850,121,936,121]}],hurt:[{w:82,h:115,ox:-36,oy:103,at:[108,479,190,479,272,479,354,479,436,479,518,479]}]}},paladin:{size:[1024,888],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:84,h:109,ox:-50,oy:101,at:[940,450,0,560,84,560,168,560,252,560,336,560,420,560,504,560,588,560]},null,{w:84,h:110,ox:-50,oy:100,at:[184,450,268,450,352,450,436,450,520,450,604,450,688,450,772,450,856,450]},{w:109,h:108,ox:-48,oy:100,at:[672,560,781,560,890,560,0,669,109,669,218,669,327,669,436,669,545,669]}],slash:[{w:158,h:117,ox:-56,oy:109,at:[0,0,158,0,316,0,474,0,632,0,790,0]},null,{w:146,h:110,ox:-62,oy:100,at:[0,230,146,230,292,230,438,230,584,230,730,230]},{w:148,h:113,ox:-48,oy:103,at:[0,117,148,117,296,117,444,117,592,117,740,117]}],spellcast:[{w:108,h:105,ox:-54,oy:99,at:[148,777,256,777,364,777,472,777,580,777,688,777,796,777]},null,{w:108,h:110,ox:-54,oy:100,at:[876,230,0,340,108,340,216,340,324,340,432,340,540,340]},{w:74,h:108,ox:-42,oy:100,at:[654,669,728,669,802,669,876,669,950,669,0,777,74,777]}],hurt:[{w:92,h:110,ox:-48,oy:100,at:[648,340,740,340,832,340,924,340,0,450,92,450]}]}},exorcist:{size:[1024,1248],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"thrust",death:"hurt"},anims:{walk:[{w:103,h:135,ox:-34,oy:127,at:[684,691,787,691,890,691,0,848,103,848,206,848,309,848,412,848,515,848]},null,{w:103,h:135,ox:-69,oy:127,at:[618,848,721,848,824,848,0,983,103,983,206,983,309,983,412,983,515,983]},{w:94,h:123,ox:-62,oy:117,at:[618,983,712,983,806,983,900,983,0,1118,94,1118,188,1118,282,1118,376,1118]}],thrust:[{w:104,h:165,ox:-35,oy:155,at:[0,206,104,206,208,206,312,206,416,206,520,206,624,206,728,206]},null,{w:116,h:206,ox:-69,oy:155,at:[0,0,116,0,232,0,348,0,464,0,580,0,696,0,812,0]},{w:194,h:160,ox:-76,oy:144,at:[0,371,194,371,388,371,582,371,776,371,0,531,194,531,388,531]}],hurt:[{w:171,h:157,ox:-57,oy:123,at:[582,531,753,531,0,691,171,691,342,691,513,691]}]}},bandit:{size:[512,1560],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:112,ox:-34,oy:102,at:[340,343,408,343,0,456,68,456,136,456,204,456,272,456,340,456,408,456]},null,{w:68,h:113,ox:-34,oy:103,at:[190,230,258,230,326,230,394,230,0,343,68,343,136,343,204,343,272,343]},{w:79,h:109,ox:-36,oy:101,at:[97,1010,176,1010,255,1010,334,1010,413,1010,0,1119,79,1119,158,1119,237,1119]}],slash:[{w:100,h:115,ox:-34,oy:105,at:[0,0,100,0,200,0,300,0,400,0,0,115]},null,{w:101,h:111,ox:-34,oy:103,at:[324,679,0,790,101,790,202,790,303,790,404,790]},{w:97,h:109,ox:-30,oy:101,at:[0,901,97,901,194,901,291,901,388,901,0,1010]}],spellcast:[{w:108,h:108,ox:-54,oy:100,at:[370,1228,0,1337,108,1337,216,1337,324,1337,0,1445,108,1445]},null,{w:108,h:111,ox:-54,oy:103,at:[0,568,108,568,216,568,324,568,0,679,108,679,216,679]},{w:74,h:109,ox:-42,oy:101,at:[316,1119,390,1119,0,1228,74,1228,148,1228,222,1228,296,1228]}],hurt:[{w:95,h:113,ox:-34,oy:103,at:[100,115,195,115,290,115,385,115,0,230,95,230]}]}},ranger:{size:[1024,1216],roles:{walk:"walk",attack:"shoot",strike:"shoot",cast:"spellcast",death:"hurt"},anims:{walk:[{w:111,h:120,ox:-38,oy:110,at:[770,278,881,278,0,411,111,411,222,411,333,411,444,411,555,411,666,411]},null,{w:93,h:106,ox:-37,oy:98,at:[136,1003,229,1003,322,1003,415,1003,508,1003,601,1003,694,1003,787,1003,880,1003]},{w:110,h:118,ox:-42,oy:112,at:[0,651,110,651,220,651,330,651,440,651,550,651,660,651,770,651,880,651]}],shoot:[{w:98,h:139,ox:-52,oy:129,at:[0,0,98,0,196,0,294,0,392,0,490,0,588,0,686,0,784,0,882,0,0,139,98,139,196,139]},null,{w:92,h:120,ox:-44,oy:112,at:[777,411,869,411,0,531,92,531,184,531,276,531,368,531,460,531,552,531,644,531,736,531,828,531,920,531]},{w:110,h:133,ox:-42,oy:127,at:[294,139,404,139,514,139,624,139,734,139,844,139,0,278,110,278,220,278,330,278,440,278,550,278,660,278]}],spellcast:[{w:96,h:116,ox:-48,oy:110,at:[546,769,642,769,738,769,834,769,0,887,96,887,192,887]},null,{w:96,h:104,ox:-48,oy:98,at:[0,1111,96,1111,192,1111,288,1111,384,1111,480,1111,576,1111]},{w:78,h:118,ox:-40,oy:112,at:[0,769,78,769,156,769,234,769,312,769,390,769,468,769]}],hurt:[{w:136,h:108,ox:-68,oy:98,at:[288,887,424,887,560,887,696,887,832,887,0,1003]}]}},blacksmith:{size:[512,1728],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:75,h:110,ox:-32,oy:100,at:[420,127,0,254,75,254,150,254,225,254,300,254,375,254,0,364,75,364]},null,{w:64,h:106,ox:-32,oy:98,at:[306,474,370,474,434,474,0,582,64,582,128,582,192,582,256,582,320,582]},{w:89,h:104,ox:-34,oy:98,at:[192,1312,281,1312,370,1312,0,1416,89,1416,178,1416,267,1416,356,1416,0,1520]}],slash:[{w:140,h:127,ox:-52,oy:119,at:[0,0,140,0,280,0,0,127,140,127,280,127]},null,{w:156,h:104,ox:-59,oy:98,at:[0,688,156,688,312,688,0,792,156,792,312,792]},{w:121,h:104,ox:-28,oy:98,at:[0,896,121,896,242,896,363,896,0,1e3,121,1e3]}],spellcast:[{w:96,h:104,ox:-48,oy:98,at:[242,1e3,338,1e3,0,1104,96,1104,192,1104,288,1104,384,1104]},null,{w:96,h:104,ox:-48,oy:98,at:[0,1208,96,1208,192,1208,288,1208,384,1208,0,1312,96,1312]},{w:72,h:104,ox:-40,oy:98,at:[89,1520,161,1520,233,1520,305,1520,377,1520,0,1624,72,1624]}],hurt:[{w:102,h:108,ox:-58,oy:98,at:[150,364,252,364,354,364,0,474,102,474,204,474]}]}},alchemist:{size:[512,1288],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:64,h:111,ox:-32,oy:101,at:[0,0,64,0,128,0,192,0,256,0,320,0,384,0,448,0,0,111]},null,{w:64,h:108,ox:-32,oy:100,at:[78,222,142,222,206,222,270,222,334,222,398,222,0,332,64,332,128,332]},{w:62,h:104,ox:-34,oy:98,at:[360,1074,422,1074,0,1178,62,1178,124,1178,186,1178,248,1178,310,1178,372,1178]}],slash:[{w:86,h:107,ox:-32,oy:99,at:[192,332,278,332,364,332,0,440,86,440,172,440]},null,{w:88,h:106,ox:-32,oy:100,at:[0,653,88,653,176,653,264,653,352,653,0,759]},{w:80,h:104,ox:-28,oy:98,at:[288,865,368,865,0,970,80,970,160,970,240,970]}],spellcast:[{w:96,h:105,ox:-48,oy:99,at:[88,759,184,759,280,759,376,759,0,865,96,865,192,865]},null,{w:96,h:106,ox:-48,oy:100,at:[258,440,354,440,0,547,96,547,192,547,288,547,384,547]},{w:72,h:104,ox:-40,oy:98,at:[320,970,392,970,0,1074,72,1074,144,1074,216,1074,288,1074]}],hurt:[{w:78,h:110,ox:-34,oy:100,at:[64,111,142,111,220,111,298,111,376,111,0,222]}]}},vampire:{size:[2048,624],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:136,h:126,ox:-68,oy:116,at:[0,0,136,0,272,0,408,0,544,0,680,0,816,0,952,0,1088,0]},null,{w:136,h:126,ox:-68,oy:116,at:[1224,0,1360,0,1496,0,1632,0,1768,0,1904,0,0,126,136,126,272,126]},{w:96,h:124,ox:-68,oy:116,at:[103,500,199,500,295,500,391,500,487,500,583,500,679,500,775,500,871,500]}],slash:[{w:136,h:126,ox:-68,oy:116,at:[408,126,544,126,680,126,816,126,952,126,1088,126]},null,{w:136,h:124,ox:-68,oy:116,at:[0,252,136,252,272,252,408,252,544,252,680,252]},{w:118,h:124,ox:-66,oy:116,at:[680,376,798,376,916,376,1034,376,1152,376,1270,376]}],spellcast:[{w:136,h:124,ox:-68,oy:116,at:[816,252,952,252,1088,252,1224,252,1360,252,1496,252,1632,252]},null,{w:136,h:124,ox:-68,oy:116,at:[1768,252,1904,252,0,376,136,376,272,376,408,376,544,376]},{w:103,h:124,ox:-66,oy:116,at:[1388,376,1491,376,1594,376,1697,376,1800,376,1903,376,0,500]}],hurt:[{w:136,h:126,ox:-68,oy:116,at:[1224,126,1360,126,1496,126,1632,126,1768,126,1904,126]}]}},necromancer:{size:[512,1880],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"thrust",death:"hurt"},anims:{walk:[{w:81,h:137,ox:-37,oy:129,at:[0,1468,81,1468,162,1468,243,1468,324,1468,405,1468,0,1605,81,1605,162,1605]},null,{w:78,h:137,ox:-36,oy:129,at:[243,1605,321,1605,399,1605,0,1742,78,1742,156,1742,234,1742,312,1742,390,1742]},{w:127,h:145,ox:-63,oy:139,at:[170,477,297,477,0,626,127,626,254,626,381,626,0,771,127,771,254,771]}],thrust:[{w:85,h:149,ox:-37,oy:139,at:[0,328,85,328,170,328,255,328,340,328,425,328,0,477,85,477]},null,{w:120,h:164,ox:-64,oy:129,at:[0,0,120,0,240,0,360,0,0,164,120,164,240,164,360,164]},{w:160,h:137,ox:-58,oy:131,at:[125,1055,285,1055,0,1194,160,1194,320,1194,0,1331,160,1331,320,1331]}],hurt:[{w:125,h:139,ox:-64,oy:129,at:[381,771,0,916,125,916,250,916,375,916,0,1055]}]}},barbarian:{size:[1024,936],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:72,h:111,ox:-36,oy:101,at:[80,387,152,387,224,387,296,387,368,387,440,387,512,387,584,387,656,387]},null,{w:81,h:110,ox:-43,oy:100,at:[728,387,809,387,890,387,0,499,81,499,162,499,243,499,324,499,405,499]},{w:115,h:109,ox:-36,oy:101,at:[486,499,601,499,716,499,831,499,0,609,115,609,230,609,345,609,460,609]}],slash:[{w:145,h:150,ox:-57,oy:140,at:[0,0,145,0,290,0,435,0,580,0,725,0]},null,{w:145,h:120,ox:-57,oy:100,at:[870,0,0,150,145,150,290,150,435,150,580,150]},{w:146,h:117,ox:-37,oy:101,at:[725,150,871,150,0,270,146,270,292,270,438,270]}],spellcast:[{w:108,h:107,ox:-54,oy:99,at:[830,718,0,827,108,827,216,827,324,827,432,827,540,827]},null,{w:108,h:108,ox:-54,oy:100,at:[74,718,182,718,290,718,398,718,506,718,614,718,722,718]},{w:74,h:109,ox:-42,oy:101,at:[575,609,649,609,723,609,797,609,871,609,945,609,0,718]}],hurt:[{w:80,h:112,ox:-36,oy:100,at:[584,270,664,270,744,270,824,270,904,270,0,387]}]}},cannibal:{size:[1024,1288],roles:{walk:"walk",attack:"shoot",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:96,h:118,ox:-38,oy:110,at:[780,133,876,133,0,251,96,251,192,251,288,251,384,251,480,251,576,251]},null,{w:102,h:117,ox:-34,oy:109,at:[672,251,774,251,876,251,0,369,102,369,204,369,306,369,408,369,510,369]},{w:134,h:112,ox:-66,oy:106,at:[216,832,350,832,484,832,618,832,752,832,886,832,0,946,134,946,268,946]}],shoot:[{w:75,h:133,ox:-36,oy:123,at:[0,0,75,0,150,0,225,0,300,0,375,0,450,0,525,0,600,0,675,0,750,0,825,0,900,0]},null,{w:74,h:115,ox:-42,oy:109,at:[450,602,524,602,598,602,672,602,746,602,820,602,894,602,0,717,74,717,148,717,222,717,296,717,370,717]},{w:106,h:112,ox:-42,oy:106,at:[402,946,508,946,614,946,720,946,826,946,0,1058,106,1058,212,1058,318,1058,424,1058,530,1058,636,1058,742,1058]}],slash:[{w:88,h:116,ox:-34,oy:108,at:[612,369,700,369,788,369,876,369,0,486,88,486]},null,{w:90,h:115,ox:-34,oy:109,at:[932,486,0,602,90,602,180,602,270,602,360,602]},{w:82,h:112,ox:-30,oy:106,at:[848,1058,930,1058,0,1170,82,1170,164,1170,246,1170]}],spellcast:[{w:108,h:114,ox:-54,oy:108,at:[444,717,552,717,660,717,768,717,876,717,0,832,108,832]},null,{w:108,h:115,ox:-54,oy:109,at:[176,486,284,486,392,486,500,486,608,486,716,486,824,486]},{w:74,h:112,ox:-42,oy:106,at:[328,1170,402,1170,476,1170,550,1170,624,1170,698,1170,772,1170]}],hurt:[{w:130,h:118,ox:-62,oy:108,at:[0,133,130,133,260,133,390,133,520,133,650,133]}]}},shaman:{size:[1024,648],roles:{walk:"walk",attack:"spellcast",strike:"spellcast",cast:"spellcast",death:"hurt"},anims:{walk:[{w:85,h:115,ox:-51,oy:107,at:[364,412,449,412,534,412,619,412,704,412,789,412,874,412,0,527,85,527]},null,{w:83,h:116,ox:-34,oy:108,at:[0,296,83,296,166,296,249,296,332,296,415,296,498,296,581,296,664,296]},{w:77,h:114,ox:-36,oy:108,at:[170,527,247,527,324,527,401,527,478,527,555,527,632,527,709,527,786,527]}],spellcast:[{w:108,h:148,ox:-54,oy:142,at:[0,0,108,0,216,0,324,0,432,0,540,0,648,0]},null,{w:108,h:148,ox:-54,oy:142,at:[756,0,864,0,0,148,108,148,216,148,324,148,432,148]},{w:91,h:115,ox:-42,oy:109,at:[747,296,838,296,929,296,0,412,91,412,182,412,273,412]}],hurt:[{w:78,h:120,ox:-34,oy:108,at:[540,148,618,148,696,148,774,148,852,148,930,148]}]}},oracle:{size:[512,984],roles:{walk:"walk",attack:"spellcast",strike:"spellcast",cast:"spellcast",death:"hurt"},anims:{walk:[{w:64,h:113,ox:-32,oy:103,at:[0,0,64,0,128,0,192,0,256,0,320,0,384,0,448,0,0,113]},null,{w:64,h:108,ox:-32,oy:100,at:[76,226,140,226,204,226,268,226,332,226,396,226,0,336,64,336,128,336]},{w:62,h:107,ox:-34,oy:101,at:[0,658,62,658,124,658,186,658,248,658,310,658,372,658,434,658,0,765]}],spellcast:[{w:96,h:107,ox:-48,oy:101,at:[192,336,288,336,384,336,0,444,96,444,192,444,288,444]},null,{w:96,h:106,ox:-48,oy:100,at:[62,765,158,765,254,765,350,765,0,872,96,872,192,872]},{w:79,h:107,ox:-42,oy:101,at:[384,444,0,551,79,551,158,551,237,551,316,551,395,551]}],hurt:[{w:76,h:110,ox:-32,oy:100,at:[64,113,140,113,216,113,292,113,368,113,0,226]}]}},amazon:{size:[1024,1160],roles:{walk:"walk",attack:"shoot",strike:"shoot",cast:"spellcast",death:"hurt"},anims:{walk:[{w:112,h:116,ox:-57,oy:106,at:[744,127,856,127,0,247,112,247,224,247,336,247,448,247,560,247,672,247]},null,{w:112,h:116,ox:-47,oy:108,at:[784,247,896,247,0,363,112,363,224,363,336,363,448,363,560,363,672,363]},{w:131,h:112,ox:-64,oy:106,at:[576,595,707,595,838,595,0,709,131,709,262,709,393,709,524,709,655,709]}],shoot:[{w:70,h:127,ox:-34,oy:117,at:[0,0,70,0,140,0,210,0,280,0,350,0,420,0,490,0,560,0,630,0,700,0,770,0,840,0]},null,{w:84,h:116,ox:-54,oy:108,at:[784,363,868,363,0,479,84,479,168,479,252,479,336,479,420,479,504,479,588,479,672,479,756,479,840,479]},{w:107,h:112,ox:-62,oy:106,at:[786,709,893,709,0,821,107,821,214,821,321,821,428,821,535,821,642,821,749,821,856,821,0,933,107,933]}],spellcast:[{w:96,h:110,ox:-48,oy:104,at:[718,933,814,933,910,933,0,1045,96,1045,192,1045,288,1045]},null,{w:96,h:114,ox:-48,oy:108,at:[924,479,0,595,96,595,192,595,288,595,384,595,480,595]},{w:72,h:112,ox:-40,oy:106,at:[214,933,286,933,358,933,430,933,502,933,574,933,646,933]}],hurt:[{w:124,h:120,ox:-59,oy:108,at:[0,127,124,127,248,127,372,127,496,127,620,127]}]}}};var Nw=.95/32/2*.86,fm=52*2,kl=i=>(i*2).toFixed(1),Ms={UP:0,LEFT:1,DOWN:2,RIGHT:3},Ol=Math.PI*2,Fw={slash:[5,3,1.6,1.4,2.6,5],thrust:[2,2.4,2.8,2,1.4,4,2.4,2],shoot:[1,1.2,1.4,1.4,1.4,1.6,1.8,2,2.4,1,1.4,1.6,1.4],spellcast:[1.4,1.6,1.8,2,2.4,4.2,1.6],hurt:[2,1.6,1.4,1.6,2,6]},Ra={slash:.5,thrust:.5,shoot:.72,spellcast:.55},pm=8,Bw=1.7,Hw=9,mm="4.2",zw=Object.fromEntries(Object.entries(Fw).map(([i,t])=>{let e=t.reduce((s,r)=>s+r,0),n=0;return[i,t.map(s=>n+=s/e)]}));function Vw(i,t){let e=zw[i],n=e.findIndex(s=>t<s);return n<0?e.length-1:n}var gm=`
  uniform vec4 uRect;   // atlas cell in pixels
  uniform vec2 uOff;    // cell's top-left corner relative to the feet, pixels
  uniform float uSide;  // -1 mirrors the art
  uniform vec4 uPose;   // stretch x, stretch y, bend, lift (world units)
  uniform vec3 uIdle;   // resting amount, phase, how labored
  uniform float uTime;
  varying vec2 vPx;
  varying float vRise;  // pixels above the feet
  vec2 figureLocal() {
    vPx = uRect.xy + vec2(position.x + 0.5, 1.0 - position.y) * uRect.zw;
    vec2 p = vec2((uOff.x + (position.x + 0.5) * uRect.z) * uSide, uOff.y - (1.0 - position.y) * uRect.w);
    vRise = p.y;
    // Resting units shift their weight from foot to foot and swell with each breath.
    float t = uTime + uIdle.y * 3.0;
    float sway = (sin(t * 1.6) * 0.6 + sin(t * 0.65 + uIdle.y) * 0.4) * uIdle.x;
    float breath = sin(t * ${mm}) * uIdle.x;
    p.y *= uPose.y * (1.0 + breath * (0.011 + 0.012 * uIdle.z));
    p.x *= uPose.x;
    // Bend like a sapling: feet planted, the curve growing towards the head.
    float h = max(p.y, 0.0) / ${fm.toFixed(1)};
    float curve = h < 1.0 ? h * h : 2.0 * h - 1.0;
    p.x += (uPose.z + sway * 0.035) * curve * ${fm.toFixed(1)};
    return p * ${Nw.toFixed(6)};
  }
`,ym=`
  ${gm}
  ${Kn}
  void main() {
    vec3 anchor = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    gl_Position = billboard(anchor, figureLocal() + vec2(0.0, uPose.w));
  }
`,_m=`
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform vec4 uTint;     // color + amount: hit flash, buffs, wounds
  uniform vec2 uFade;     // greyscale, opacity
  uniform vec3 uIdle;
  uniform vec4 uOutline;  // color + strength
  uniform float uTime;
  varying vec2 vPx;
  varying float vRise;
  void main() {
    // The chest rises and falls, carrying shoulders, arms and head with it.
    vec2 px = vPx;
    float breath = 0.5 + 0.5 * sin((uTime + uIdle.y * 3.0) * ${mm});
    px.y += (breath - 1.0) * uIdle.x * (1.3 + uIdle.z * 1.4) * ${kl(1)} * smoothstep(${kl(17)}, ${kl(30)}, vRise);
    vec4 c = texture2D(uMap, px / uSize, -0.5); // favor the sharper mip level
    if (uOutline.a > 0.0 && c.a < 0.5) {
      vec2 s = uSize;
      float o = ${kl(1)};
      float near = max(
        max(texture2D(uMap, (px + vec2(1.0, 0.0) * o) / s).a, texture2D(uMap, (px - vec2(1.0, 0.0) * o) / s).a),
        max(texture2D(uMap, (px + vec2(0.0, 1.0) * o) / s).a, texture2D(uMap, (px - vec2(0.0, 1.0) * o) / s).a));
      float k = step(0.5, near) * uOutline.a * (0.7 + 0.3 * sin(uTime * 4.0));
      c = mix(c, vec4(uOutline.rgb, 1.0), k * (1.0 - c.a));
    }
    if (c.a < 0.08) discard;
    vec3 rgb = c.rgb / c.a;
    rgb = mix(rgb, vec3(dot(rgb, vec3(0.3, 0.59, 0.11)) * 0.8), uFade.x);
    rgb = mix(rgb, uTint.rgb, uTint.a);
    float a = c.a * uFade.y;
    gl_FragColor = vec4(rgb * a, a);
  }
`,Gw=`
  ${gm}
  ${wl}
  void main() {
    // Airborne units leave a smaller shadow, right below them.
    vec3 anchor = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    gl_Position = groundShadow(anchor, figureLocal() * (1.0 - clamp(uPose.w * 0.35, 0.0, 0.45)));
  }
`,$w=`
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform vec2 uFade;
  varying vec2 vPx;
  varying float vRise;
  void main() {
    if (texture2D(uMap, vPx / uSize).a < 0.5) discard;
    gl_FragColor = vec4(0.04, 0.06, 0.16, 0.36 * uFade.y);
  }
`,Nl=zn(10);Nl.boundingSphere=new ui(new C(0,.8,0),3);var xm=i=>Mr(`heroes/${i}.webp`,{adaptive:!0});function vm(i){Dl[i]&&xm(i).catch(()=>{})}var Fl=class{constructor(t,e=6){this.pool=Array.from({length:e},()=>{let n={uMap:{value:null},uSize:{value:new ct},uRect:{value:new te},uOff:{value:new ct},uSide:{value:1},uPose:{value:new te},uTint:{value:new te},uFade:{value:new ct},uIdle:{value:new C},uOutline:{value:new te},uTime:Xe.uTime},s=new ee(Nl,new _e({vertexShader:ym,fragmentShader:_m,uniforms:n,transparent:!0,premultipliedAlpha:!0,depthWrite:!1,side:De}));return s.visible=!1,s.renderOrder=4,s.raycast=()=>{},t.add(s),s}),this._next=0}capture(t,e){let n=this.pool[this._next];this._next=(this._next+1)%this.pool.length;let s=t.uniforms,r=n.material.uniforms;r.uMap.value=s.uMap.value,r.uSide.value=s.uSide.value;for(let a of["uSize","uRect","uOff","uPose"])r[a].value.copy(s[a].value);return r.uTint.value.set((e>>16&255)/255,(e>>8&255)/255,(e&255)/255,.65),t.body.getWorldPosition(n.position),n.visible=!!r.uMap.value,a=>{r.uFade.value.y=a,a<=0&&(n.visible=!1)}}},Bl=class extends fn{constructor(t){super();let e=Dl[t]?t:"knight";this.art=Dl[e],this.facingYaw=0,this._dir=Ms.DOWN,this._anim="walk",this._frame=0,this._shown="",this._stretch=[1,1],this._lean=0,this._sway=0,this._idle=1,this._clock=0;let n=Math.random()*Ol;this.uniforms={uMap:{value:null},uSize:{value:new ct(...this.art.size)},uRect:{value:new te},uOff:{value:new ct},uSide:{value:1},uPose:{value:new te(1,1,0,0)},uTint:{value:new te(1,1,1,0)},uFade:{value:new ct(0,1)},uIdle:{value:new C(1,n,0)},uOutline:{value:new te(1,1,1,0)},uTime:Xe.uTime},this.body=new ee(Nl,new _e({vertexShader:ym,fragmentShader:_m,uniforms:this.uniforms,transparent:!0,premultipliedAlpha:!0,side:De})),this.body.renderOrder=5,this.shadow=new ee(Nl,new _e({vertexShader:Gw,fragmentShader:$w,uniforms:this.uniforms,side:De,...Cl})),this.shadow.renderOrder=1;for(let s of[this.body,this.shadow])s.visible=!1,s.raycast=()=>{},this.add(s);this.ready=xm(e).then(s=>{this.uniforms.uMap.value=s,this.body.visible=this.shadow.visible=!0}).catch(s=>console.error(`[sprites] ${e} failed to load`,s))}animFor(t){return this.art.roles[t]}stand(){this._anim="walk",this._frame=0}walk(t){this._anim="walk";let e=t/Bw;return this._frame=1+Math.floor(e*pm)%pm,e*2%1}pose(t,e){this._anim=this.animFor(t),this._frame=Vw(this._anim,e)}setFacing(t){this.facingYaw=t}stretch(t,e){this._stretch[0]=t,this._stretch[1]=e}set lean(t){this._lean=t}set sway(t){this._sway=t}nudge(t,e){this.body.position.set(t,0,e),this.shadow.position.set(t,0,e)}set lift(t){this.uniforms.uPose.value.w=t}tint(t,e){this.uniforms.uTint.value.set((t>>16&255)/255,(t>>8&255)/255,(t&255)/255,e)}outline(t,e){this.uniforms.uOutline.value.set((t>>16&255)/255,(t>>8&255)/255,(t&255)/255,e)}set grey(t){this.uniforms.uFade.value.x=t}set opacity(t){this.uniforms.uFade.value.y=t}idle(t,e=0){this._idle=t,this.uniforms.uIdle.value.z=e}update(t){let e=this.uniforms.uIdle.value,n=Xe.uTime.value;e.x+=(this._idle-e.x)*Math.min(1,Math.max(0,n-this._clock)*Hw),this._clock=n;let s=this.art.anims[this._anim];s.length>1&&(this._dir=this._viewDirection(t));let r=s.length>1&&this._dir===Ms.LEFT,a=s.length<2?0:r?Ms.RIGHT:this._dir,o=this.facingYaw-t,l=this.uniforms.uPose.value;l.x=this._stretch[0],l.y=this._stretch[1]*(1-.22*Math.abs(this._lean*Math.cos(o))),l.z=this._lean*Math.sin(o)+this._sway,this.uniforms.uSide.value=r?-1:1;let c=`${this._anim}${a}:${this._frame}`;if(c===this._shown)return;this._shown=c;let h=s[a];this.uniforms.uRect.value.set(h.at[this._frame*2],h.at[this._frame*2+1],h.w,h.h),this.uniforms.uOff.value.set(h.ox,h.oy)}_viewDirection(t){let e=this.facingYaw-t,n=a=>Math.abs(((e-a)%Ol+Ol+Math.PI)%Ol-Math.PI),s={[Ms.DOWN]:n(0),[Ms.RIGHT]:n(Math.PI/2),[Ms.UP]:n(Math.PI),[Ms.LEFT]:n(-Math.PI/2)},r=this._dir;for(let a of[0,1,2,3])s[a]<s[r]-.12&&(r=a);return r}dispose(){this.body.material.dispose(),this.shadow.material.dispose()}};var bm=64,Ww=`
  attribute vec4 aAnchor; // feet position, height off the ground
  attribute vec4 aLook;   // color, strength
  attribute float aPhase;
  varying vec2 vUv;
  varying vec4 vLook;
  varying float vPhase;
  ${Kn}
  void main() {
    vUv = vec2(position.x * 2.0, position.y);
    vLook = aLook;
    vPhase = aPhase;
    vec2 local = vec2(position.x * 1.7, position.y * 2.1 - 0.36 + aAnchor.w);
    gl_Position = billboard(aAnchor.xyz, local);
    // Nudged forward so the ground at the feet doesn't cut it off; units draw later
    // and still cover it.
    gl_Position.z = billboard(aAnchor.xyz, vec2(local.x, max(local.y, 0.0))).z - 0.0007 * gl_Position.w;
  }
`,Xw=`
  uniform float uTime;
  varying vec2 vUv;
  varying vec4 vLook;
  varying float vPhase;
  void main() {
    float t = uTime + vPhase;
    float x = vUv.x, y = vUv.y;
    // Tongues of light climb and drift inside a soft, body-shaped glow.
    float drift = x + 0.09 * sin(y * 7.0 - t * 2.2) + 0.05 * sin(y * 15.0 - t * 3.7);
    float body = exp(-drift * drift * 7.0) * smoothstep(0.06, 0.24, y) * pow(1.0 - y, 1.3);
    float wisps = 0.5 + 0.5 * sin(drift * 13.0 + 1.6 * sin(y * 6.0 - t * 2.6) + vPhase);
    float pool = exp(-(x * x * 6.0 + pow((y - 0.165) * 13.0, 2.0)));
    float pulse = 0.86 + 0.14 * sin(t * 1.9);
    float a = (body * (0.5 + 0.7 * wisps * y) + pool * 0.4) * vLook.a * pulse;
    a = min(a, 1.0);
    gl_FragColor = vec4(vLook.rgb * a, a * 0.7); // partly covering, so the hue survives on green grass
  }
`,Hl=class{constructor(t){let e=zn(),n=new Yn;n.setIndex(e.index),n.setAttribute("position",e.attributes.position);let s=(a,o)=>{let l=new je(new Float32Array(bm*o),o);return l.setUsage(_l),n.setAttribute(a,l),l};this._anchor=s("aAnchor",4),this._look=s("aLook",4),this._phase=s("aPhase",1),n.instanceCount=0,this._geo=n,this._color=new Nt;let r=new ee(n,new _e({vertexShader:Ww,fragmentShader:Xw,uniforms:{uTime:Xe.uTime},transparent:!0,premultipliedAlpha:!0,depthWrite:!1}));r.frustumCulled=!1,r.renderOrder=3,r.raycast=()=>{},t.add(r)}update(t){let e=0;for(let[n,s]of t){let r=hm[s.level];if(!r||s.dying||e===bm)continue;let{x:a,y:o,z:l}=s.position;this._anchor.setXYZW(e,a+s.body.position.x,o,l+s.body.position.z,s.uniforms.uPose.value.w),this._color.setHex(r.color,Ve),this._look.setXYZW(e,this._color.r,this._color.g,this._color.b,r.strength),this._phase.setX(e,n*1.7%6.283),e++}this._geo.instanceCount=e,this._anchor.needsUpdate=this._look.needsUpdate=this._phase.needsUpdate=!0}};var qw=260,Yw=420,nd=.62,Kw=8,Zw=11,Jw=`
  varying vec2 vNdc;
  void main() {
    vNdc = vec2(position.x * 2.0, position.y * 2.0 - 1.0);
    gl_Position = vec4(vNdc, 0.0, 1.0);
  }
`,jw=`
  uniform vec4 uLights[3]; // xy = screen position, z = radius, w = strength
  uniform vec3 uColor;   // around the attacker and the shot
  uniform vec3 uAccent;  // around the target
  uniform float uDark;
  uniform float uAspect;
  varying vec2 vNdc;
  void main() {
    float lit = 0.0;
    vec3 glow = vec3(0.0);
    for (int i = 0; i < 3; i++) {
      vec4 light = uLights[i];
      if (light.w <= 0.0) continue;
      vec2 d = (vNdc - light.xy) * vec2(uAspect, 1.2) / light.z;
      float r = dot(d, d);
      lit = max(lit, light.w * (1.0 - smoothstep(0.12, 1.0, r)));
      glow += (i < 2 ? uColor : uAccent) * light.w * exp(-r * 3.2);
    }
    float a = uDark * (1.0 - min(lit, 1.0));
    gl_FragColor = vec4(vec3(0.02, 0.025, 0.1) * a + min(glow, 1.4) * min(uDark * 2.0, 1.0) * ${(.26*.6).toFixed(3)}, a);
  }
`,wm=26,Sm=4,Qw={spell:{darkness:.74,sparks:wm+Sm+1},skill:{darkness:.42,sparks:9},support:{darkness:.3,sparks:14}},tS=`
  attribute vec4 aSeed; // angle, two random numbers, kind: 0 = mote, 1 = arc, 2 = core
  uniform vec3 uAnchor;
  uniform float uUp;
  uniform float uAge;    // seconds since the casting began
  uniform float uCharge; // 0..1
  varying vec2 vUv;      // -1..1 across the quad
  varying vec2 vCells;   // art pixels across the quad, so the light matches the sprites
  varying vec3 vLook;    // kind, brightness, arc shape
  varying float vAccent; // share of the accent color
  ${Kn}
  float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  void main() {
    vec2 q = vec2(position.x, position.y - 0.5);
    vUv = q * 2.0;
    vec2 local, size;
    float bright;
    if (aSeed.w < 0.5) {
      // Motes fall inwards on a spiral, faster and longer the closer they get.
      float life = fract(uAge * (0.95 + aSeed.y * 0.8) + aSeed.z);
      float a = aSeed.x + life * 1.7;
      vec2 dir = vec2(cos(a), sin(a));
      float r = mix(1.35, 0.06, life * life) * (0.7 + 0.45 * aSeed.y);
      size = vec2(0.07, mix(0.1, 0.4, life));
      local = dir * r * vec2(1.0, 0.85) + dir * q.y * size.y + vec2(-dir.y, dir.x) * q.x * size.x;
      bright = smoothstep(0.0, 0.2, life) * (1.0 - smoothstep(0.88, 1.0, life)) * smoothstep(0.0, 0.2, uCharge);
    } else if (aSeed.w < 1.5) {
      // Arcs crackle out of the core, jumping to a new place several times a second.
      float beat = floor(uAge * 12.0 + aSeed.y * 9.0);
      float h = hash(beat + aSeed.z * 57.0);
      float a = h * 6.283 + aSeed.x;
      vec2 dir = vec2(cos(a), sin(a));
      size = vec2(0.36, 0.45 + 0.6 * hash(beat * 1.7 + aSeed.y));
      local = dir * position.y * size.y + vec2(-dir.y, dir.x) * q.x * size.x;
      bright = step(0.42, hash(beat * 2.3 + aSeed.x)) * smoothstep(0.2, 0.6, uCharge);
      vLook.z = beat + aSeed.x;
    } else {
      size = vec2(mix(0.15, 0.95, uCharge) * (1.0 + 0.07 * sin(uAge * 34.0)));
      local = q * size;
      bright = smoothstep(0.0, 0.15, uCharge);
    }
    vLook.x = aSeed.w;
    vAccent = aSeed.w < 1.5 ? step(0.55, fract(aSeed.z * 7.0)) : 0.0;
    vLook.y = bright;
    vCells = max(floor(size * 60.0), 4.0);
    gl_Position = billboard(uAnchor, local + vec2(0.0, uUp));
    gl_Position.z -= 0.0008 * gl_Position.w;
  }
`,eS=`
  uniform vec3 uColor;
  uniform vec3 uAccent;
  varying vec2 vUv;
  varying vec2 vCells;
  varying vec3 vLook;
  varying float vAccent;
  float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  void main() {
    if (vLook.y < 0.01) discard;
    vec2 p = (floor((vUv * 0.5 + 0.5) * vCells) + 0.5) / vCells * 2.0 - 1.0;
    float heat;
    if (vLook.x < 0.5) heat = 1.0 - dot(p, p);
    else if (vLook.x < 1.5) {
      float along = (p.y * 0.5 + 0.5) * 6.0, i = floor(along);
      float bend = mix(hash(i + vLook.z), hash(i + 1.0 + vLook.z), along - i) * 2.0 - 1.0;
      float off = abs(p.x - bend * 0.7 * (1.0 - p.y * p.y));
      heat = (1.0 - smoothstep(0.04, 0.3, off)) * (1.0 - 0.6 * (p.y * 0.5 + 0.5));
    } else {
      float r = length(p);
      heat = pow(max(1.0 - r, 0.0), 1.6) * 1.5;
    }
    heat *= vLook.y;
    if (heat <= 0.02) discard;
    vec3 hue = mix(uColor, uAccent, vAccent);
    vec3 c = mix(hue, vec3(1.0), smoothstep(0.95, 1.5, heat) * 0.5); // neon: only the very core pales
    float a = min(heat * 1.15, 1.0);
    gl_FragColor = vec4(c * a, a * 0.7) * ${.6.toFixed(2)};
  }
`,Mm=i=>new _e({transparent:!0,premultipliedAlpha:!0,depthWrite:!1,side:De,...i}),zl=class{constructor(t,e){this.view=t,this.tween=e,this._darkness=0,this._fade=null,this.lights=[2.1,1.7,1.9].map(n=>({at:new C,up:nd,radius:n,strength:0})),this._point=new C,this._up=new C,this.shade=this._addShade(),this.sparks=this._addSparks(),t.frameHooks.push(()=>{this.shade.visible&&this._placeLights()})}_addShade(){let t=new ee(zn(),Mm({vertexShader:Jw,fragmentShader:jw,depthTest:!1,uniforms:{uLights:{value:this.lights.map(()=>new te)},uColor:{value:new Nt},uAccent:{value:new Nt},uDark:{value:0},uAspect:{value:1}}}));return t.renderOrder=Kw,this._add(t)}_addSparks(){let t=zn(),e=new Yn,n=[];for(let r=0;r<wm;r++)n.push(Math.random()*6.283,Math.random(),Math.random(),0);for(let r=0;r<Sm;r++)n.push(Math.random()*6.283,Math.random(),Math.random(),1);n.push(0,0,0,2),e.setIndex(t.index),e.setAttribute("position",t.attributes.position),e.setAttribute("aSeed",new je(new Float32Array(n),4));let s=new ee(e,Mm({vertexShader:tS,fragmentShader:eS,uniforms:{uAnchor:{value:new C},uUp:{value:nd},uAge:{value:0},uCharge:{value:0},uColor:this.shade.material.uniforms.uColor,uAccent:this.shade.material.uniforms.uAccent}}));return s.renderOrder=Zw,this._add(s)}_add(t){return t.visible=!1,t.frustumCulled=!1,t.raycast=()=>{},this.view.scene.add(t),t}_placeLights(){let{camera:t,container:e}=this.view,{uLights:n,uAspect:s}=this.shade.material.uniforms;s.value=e.clientWidth/Math.max(1,e.clientHeight),this._up.setFromMatrixColumn(t.matrixWorld,1),this.lights.forEach((r,a)=>{let o=this._point.copy(r.at).addScaledVector(this._up,r.up),l=o.distanceTo(t.position);o.project(t),n.value[a].set(o.x,o.y,r.radius*t.projectionMatrix.elements[5]/l,r.strength)})}_dimTo(t,e){this._fade?.cancel();let n=this._darkness;this.shade.visible=!0,this.view.container.style.setProperty("--darkness",t),this._fade=this.tween.add({duration:e,ease:Ei,onUpdate:s=>{this._darkness=re(n,t,s),this.shade.material.uniforms.uDark.value=this._darkness},onComplete:()=>{t||(this.shade.visible=!1)}})}begin({kind:t,caster:e,target:n,hands:s,up:r=nd,color:a,accent:o}){let[l,c,h]=this.lights,{darkness:u,sparks:f}=Qw[t],{uniforms:p}=this.sparks.material;return l.at=e,h.at=n,l.strength=c.strength=h.strength=0,p.uColor.value.setHex(a,Ve),p.uAccent.value.setHex(o,Ve),p.uUp.value=r,p.uCharge.value=0,this.sparks.geometry.instanceCount=f,this._dimTo(u,qw),{kind:t,charge:(y,g)=>{this.sparks.visible=!0,p.uAnchor.value.addVectors(e,s),p.uCharge.value=le(y),p.uAge.value=g,l.strength=.55+.4*y+.05*Math.sin(g*31),h.strength=.5*Tr(y*2)},release:()=>{this.sparks.visible=!1},fly:(y,g,d,m,x)=>{c.at.set(y,g,d),c.up=m,c.strength=1,l.strength=re(.95,.5,x),h.strength=re(.5,.85,x)},land:()=>{c.strength=0,h.strength=1},end:()=>{this.sparks.visible=!1,this._dimTo(0,Yw)}}}};var nS={draw:0,step:0,side:0,turn:0,lift:0,lean:0,sway:0,wide:1,tall:1},Ca=i=>({...nS,...i}),Er=i=>i*i*(3-2*i),Tm={hop:{glint:-.4,at(i){let t=Qt(Jt(i,0,.3)),e=Jt(i,.2,.56),n=le(Jt(i,.42,.85));return Ca({draw:Math.max(.3*t,n),step:.16*t-.5*Er(e),lift:.24*Qt(e),lean:.45*t-.5*n,wide:1+.06*t-.08*Qt(e)+.14*n,tall:1-.1*t+.1*Qt(e)-.19*n})}},spin:{glint:-.4,at(i){let t=Qt(Jt(i,0,.26)),e=Jt(i,.16,.74),n=le(Jt(i,.68,.94));return Ca({draw:Math.max(.6*Er(e),n),step:-.36*Er(e),turn:Er(e),lift:.3*Qt(e),lean:.3*t-.46*n,wide:1+.12*t-.1*Qt(e)+.12*n,tall:1-.15*t+.12*Qt(e)-.16*n})}},prowl:{glint:.2,at(i){let t=le(Jt(i,0,.3)),e=le(Jt(i,.6,.95)),n=Math.sin(Jt(i,.08,.8)*Math.PI*3)*(1-.3*i);return Ca({draw:.35*t+.65*e,step:-.38*Er(Jt(i,.2,.9)),side:.2*n,lift:.05*Math.abs(n),lean:.12*t-.5*e,sway:.24*n,wide:1+.1*t+.05*e,tall:1-.14*t-.07*e})}},pump:{glint:.45,at(i){let t=i<.44?re(0,.65,Qt(Jt(i,0,.44))):le(Jt(i,.44,.86)),e=Qt(Jt(i,.44,.72)),n=Qt(Jt(i,.26,.52));return Ca({draw:t,step:.14*n-.46*t,lift:.14*e,lean:.34*n-.52*t,wide:1+.1*t,tall:1-.13*t+.06*e})}},aim:{glint:.3,at(i){let t=Jt(i,.04,.38),e=Qt(Jt(i,.3,.68)),n=le(Jt(i,.34,.88));return Ca({draw:n,step:-.36*Er(t),lift:.24*Qt(t),lean:.22*Qt(t)-.36*n,wide:1+.13*e-.04*n,tall:1-.17*e+.06*n})}}};var iS=90,sS=155,rS=85,aS=75,oS=210,lS=230,cS=115,Em={slash:460,thrust:460,shoot:660,spellcast:560},Vl=680,Gl={spell:1050,skill:520,support:600},hS=1.4,Am=340,uS=4,Rm=.75,Cm=700,dS=460,fS=340,pS=280,mS=760,gS=420,Pm={1:3368703,2:13382451},Im={1:8102901,2:15628943},yS=.035,id=.35,_S=1.5,xS={1:.95*.72,2:.95*1.72},vS=.6,bS=.72;function MS(i){return i===1?Math.PI:0}function Lm(i){let t=i.facing;return t&&(t.dx!==0||t.dy!==0)?Math.atan2(t.dx,t.dy):MS(i.player)}var wS=i=>i<.25?.8*le(i/.25):re(.8,1,Jt(i,.86,1));function SS(i){let t=Math.min(.5,.5/i),e=1-t;return n=>n<t?n*n/(2*t)/e:n>1-t?1-(1-n)*(1-n)/(2*t)/e:(n-t/2)/e}var $l=class{constructor(t,e,n,s,r){this.view=t,this.state=e,this.bus=n,this.tween=s,this.fx=r,this.afterimages=new Fl(t.scene),this.spells=new zl(t,s),this.auras=new Hl(t.scene),this.figures=new Map,this.cameraFollow=null,this.borders=this._makeBorders(),this.view.scene.add(this.borders),this._pointer=null,this._arrow=null,this._facingMode=!1,this._lastHp=new Map,this._blow=null,this._scratch=new C,this.view.frameHooks.push(a=>this._onFrame(a)),this._subscribe()}_subscribe(){let t=this.bus;t.on("draftPickChosen",({classKey:e})=>vm(e)),t.on("unitPlaced",({unit:e})=>{this.addUnit(e),this.updateBorders()}),t.on("unitSummoned",({unit:e,grayscale:n})=>{this.addUnit(e,n);let s=this.figures.get(e.id),r=e.summonedBy!=null?this.figures.get(e.summonedBy):null;r&&s.setFacing(r.facingYaw),this.fx.pillar(s.position,{color:1245066}),this.updateBorders(),this.updatePointer()}),t.on("unitRemoved",({unit:e})=>this.removeUnit(e)),t.on("unitStatsChanged",({unit:e,selfCost:n})=>{let s=this._lastHp.get(e.id),r=s!=null&&e.hp<s&&e.hp>0;this._lastHp.set(e.id,e.hp),this.updateLowHp(e),r&&!n&&this.animateDamageFlinch(e,(s-e.hp)/Math.max(1,e.maxHp))}),t.on("unitKnockback",({unit:e,to:n})=>this.animateKnockback(e,n)),t.on("unitFacingChanged",({unit:e})=>this.syncFacing(e)),t.on("unitMoved",()=>{this.updateBorders(),this.updatePointer()}),t.on("moveUndone",({unit:e})=>this.animateReturn(e)),t.on("buffAnimation",({unit:e})=>this.animatePulse(e)),t.on("levelUp",({unit:e})=>this.animateLevelUp(e)),t.on("floatingText",e=>this._reactToText(e)),t.on("turnChanged",()=>this.updatePointer()),t.on("playingStarted",()=>{this.updateBorders(),this.updatePointer()}),t.on("actionResolved",()=>this.updatePointer()),t.on("initiativeChanged",()=>this.updatePointer()),t.on("gameOver",()=>this.updatePointer()),t.on("worldRebuilt",()=>this.clear())}_reactToText({gx:t,gy:e,kind:n}){let s=this.state.getUnitAtTile(t,e),r=s&&this.figures.get(s.id);if(!r)return;let a=r.position;n==="miss"?this.animateDodge(r):n==="heal"?this.fx.rise(a,{sprite:"plus",color:2097018,count:7}):n==="buff"?this.fx.rise(a,{color:16762911,count:6}):n==="debuff"?this.fx.rise(a,{sprite:"bubble",color:11546879,count:5}):n==="poison"?this.fx.rise(a,{sprite:"bubble",color:7077658,count:7}):n==="vodoo"&&this.fx.impact(a,{color:12595455})}_onFrame(t){let e=this.view.camera,n=e.matrixWorld.elements,s=Math.atan2(n[8],n[10]);for(let a of this.figures.values())a.update(s);this.auras.update(this.figures);let r=this._pointer&&this.figures.get(this._pointer.unitId);if(r){let{x:a,y:o,z:l}=r.position;this._pointer.sprite?.set(a,o,l,{up:_S+.05*Math.sin(t*.006),scale:.8})}if(this._arrow?.sprite){let a=this.figures.get(this._arrow.unitId);if(a){let o=Math.sin(a.facingYaw),l=Math.cos(a.facingYaw),c=.95*(.72+.05*Math.sin(t*.008));this._arrow.sprite.set(a.position.x+o*c,a.position.y+.04,a.position.z+l*c,{flat:!0,roll:Math.atan2(-l,o),scale:.75})}}this._updateFocus(e)}_updateFocus(t){let e=Xe.uFocus.value,n=this._scratch,s=0;for(let r of this.figures.values()){if(s===e.length)break;n.setFromMatrixColumn(t.matrixWorld,1).multiplyScalar(vS).add(r.position);let a=-n.applyMatrix4(t.matrixWorldInverse).z;a<=0||(n.applyMatrix4(t.projectionMatrix),e[s++].set(n.x,n.y,a,bS*t.projectionMatrix.elements[5]/a))}for(;s<e.length;)e[s++].w=0}addUnit(t,e=!1){this.figures.has(t.id)&&this.removeUnit(t);let n=new Bl(t.class);n.position.copy(this.view.worldPos(t.x,t.y)),n.setFacing(Lm(t)),n.busy=0,n.level=t.level||1,e&&(n.grey=.85),this.view.scene.add(n),this.figures.set(t.id,n),this._lastHp.set(t.id,t.hp),this.updateLowHp(t),n.ready.then(()=>this.view.requestRender())}removeUnit(t){let e=typeof t=="object"?t.id:t,n=this.figures.get(e);if(n){for(let s of["_pointer","_arrow"])this[s]?.unitId===e&&this._dropMarker(s);this.view.scene.remove(n),n.dispose(),this.figures.delete(e),this._lastHp.delete(e),this.updateBorders()}}clear(){for(let t of Array.from(this.figures.keys()))this.removeUnit(t)}updateLowHp(t){let e=this.figures.get(t.id);if(!e||e.dying)return;let n=t.maxHp>0?t.hp/t.maxHp:1;e.severity=t.hp>0&&n<id?(id-n)/id:0,e.busy||this._rest(e),this.view.requestRender()}_rest(t){let e=t.severity||0;t.stand(),t.lift=0,t.stretch(1+e*.03,1-e*.05),t.lean=e*.12,t.sway=0,t.nudge(0,0),t.tint(8000544,e*.28),t.idle(1,e)}syncFacing(t){this.figures.get(t.id)?.setFacing(Lm(t)),this.view.requestRender()}setFacingMode(t){this._facingMode=!!t,this.updatePointer()}showFacingArrow(t){this.figures.has(t)&&(this._dropMarker("_arrow"),this._arrow={unitId:t,sprite:this.fx.sprite("chevron",{color:4500223})},this.view.requestRender())}setFacingPreview(t,e){let n=this.figures.get(t);!n||!e||(n.setFacing(Math.atan2(e.dx,e.dy)),this.view.requestRender())}hideFacingArrow(){this._dropMarker("_arrow"),this.view.requestRender()}_dropMarker(t){this[t]?.sprite?.free(),this[t]=null}_makeBorders(){let t=.95/2,e=t-yS,n=o=>[[-o,-o],[o,-o],[o,o],[-o,o]].map(([l,c])=>new ct(l,c)),s=new ys(n(t));s.holes.push(new Hi(n(e)));let r=new gr(s);r.rotateX(-Math.PI/2);let a=new mr(r,new di({transparent:!0,opacity:.85}),64);return a.count=0,a.frustumCulled=!1,a.raycast=()=>{},a}updateBorders(t=null){let e=this.state.units.filter(a=>a.hp>0&&a.id!==t),n=new me,s=new Nt,r=new C;this.borders.count=Math.min(e.length,this.borders.instanceMatrix.count);for(let a=0;a<this.borders.count;a++){let o=e[a];this.view.worldPos(o.x,o.y,r),this.borders.setMatrixAt(a,n.makeTranslation(r.x,r.y+.014,r.z)),this.borders.setColorAt(a,s.setHex(Pm[o.player]??Pm[1]))}this.borders.instanceMatrix.needsUpdate=!0,this.borders.instanceColor&&(this.borders.instanceColor.needsUpdate=!0),this.view.requestRender()}updatePointer(){let{state:t}=this,n=t.phase==="playing"&&t.initiativeOrder.length>0&&!this._facingMode?t.getActiveUnit():null,s=n&&n.hp>0?this.figures.get(n.id):null;if(this._pointer&&this.figures.get(this._pointer.unitId)?.outline(0,0),this._dropMarker("_pointer"),s){let r=Im[n.player]??Im[1];this._pointer={unitId:n.id,sprite:this.fx.sprite("cursor",{color:r})},s.outline(r,1)}this.view.requestRender()}_run(t,e,n=Ei){return new Promise(s=>{this.tween.add({duration:t,ease:n,onUpdate:r=>{e(r),this.view.requestRender()},onComplete:s})})}async _perform(t,e){t.busy++,t.idle(0);try{await e()}finally{t.busy--,!t.busy&&!t.dying&&this._rest(t),this.view.requestRender()}}_aim(t,e){let n=this.view.worldPos(e.x,e.y),s=n.x-t.position.x,r=n.z-t.position.z,a=Math.hypot(s,r);return a>.001&&t.setFacing(Math.atan2(s,r)),{to:n,dist:a,dx:a?s/a:0,dz:a?r/a:1}}_posOf(t){return this.figures.get(t.id)?.position??this.view.worldPos(t.x,t.y)}_afterimage(t,e=16777215,n=.35){let s=this.afterimages.capture(t,e);this._run(210,r=>s(n*(1-r)))}async _leap(t,e,n,s,r,a,o=null){let l=0;await this._run(s,c=>{t.position.lerpVectors(e,n,c),t.lift=Qt(c)*r,a?.(c),o!=null&&c>(l+.5)/3&&(l++,this._afterimage(t,o))}),t.lift=0}_strikeFx({style:t,color:e,accent:n,weight:s,skilled:r},a,o,l){let c=this._posOf(a),h=l%2===1;if(r)this.fx.lightBlow(t,c,o.dx,o.dz,{color:e,accent:n,scale:.85+.15*s});else if(t==="claw")this.fx.slash(c,o.dx,o.dz,{color:e,claw:!0,mirrored:h,scale:1.2});else if(t==="stab"){let u=Math.min(.35,o.dist*.2);this.fx.stab(new C(c.x-o.dx*u,c.y,c.z-o.dz*u),o.dx,o.dz,{color:e})}else t==="slash"&&this.fx.slash(c,o.dx,o.dz,{color:e,mirrored:h,scale:1.1*s});this.fx.impact(c,{color:e,scale:(t==="blow"?1.35:1)*s,alpha:r?1:Aa}),(r||t==="blow"||s>1.2)&&this.fx.ripple(c,{color:r?n:e,scale:s}),this.view.shake((r?.065:.045)*s**2)}_land(t,e,{color:n,flash:s},r){this._blow={dx:t.dx,dz:t.dz,weight:e,color:n,flash:s},r?.(),this._blow=null}async _melee(t,e,{style:n,color:s,accent:r,weight:a=1,range:o=1,strikes:l=1,windUp:c=null,stage:h=null,onStrike:u}){let f=!!h&&h.kind!=="support",p="strike",y=Ra[t.animFor(p)]??.5,g=t.position.clone(),d=this._aim(t,e),m=new C(d.dx,0,d.dz),x=o>=2,_=Math.max(0,d.dist-xS[x?2:1]),b=g.clone().addScaledVector(m,_),R=g.clone().addScaledVector(m,x?-.14:-.24),w=c?.7:.35,A=c?-.5:-.3;c?(await this._coil(t,c,{role:p,reach:y*w,aim:d,color:s,accent:r,stage:h}),this._release(t,h,"blowReleased"),R.copy(t.position)):await this._run(iS*a,v=>{let T=le(v);t.position.lerpVectors(g,R,T),t.pose(p,y*w*v),t.lean=A*T,t.stretch(1+.1*T,1-.15*T)});let W=x?.05:.2+_*.16;await this._leap(t,R,b,(sS+_*55)*(x?.7:1)*a,W,v=>{t.pose(p,y*re(w,.85,v)),t.lean=re(A,-.5,le(v)),t.stretch(re(1.1,.95,v),re(.85,1.1,le(v)))},s);for(let v=0;v<l;v++)v>0&&await this._run(cS*a,T=>{t.pose(p,y*re(.4,.85,T)),t.lean=re(.2,-.45,le(T)),t.stretch(1+.05*Qt(T),1-.06*Qt(T))}),await this._whip(t,p,y,a,x),h?.land(),this._strikeFx({style:n,color:s,accent:r,weight:a,skilled:f},e,d,v),this._land(d,a,{color:s,flash:h?.3:.16},()=>u?.(v)),await this._followThrough(t,p,y,a*(h?1.25:1),v<l-1?.45:1);await this._leap(t,b,g,lS*(x?.7:1),x?.04:.17,v=>{t.walk(v*.8),t.lean=-.18*Qt(v);let T=Jt(v,.8,1);t.stretch(1+.09*T,1-.1*T)}),t.position.copy(g)}_whip(t,e,n,s,r=!1){return this._run(rS*s,a=>{let o=Ta(a);t.pose(e,n*re(.85,1.02,a)),t.lean=re(-.5,r?.62:.55,o),t.stretch(re(.95,r?1.12:1.08,o),re(1.1,.9,o))})}async _followThrough(t,e,n,s,r=1){await this._run(aS*s*r,()=>t.pose(e,n*1.02)),await this._run(oS*s*r,a=>{t.pose(e,re(n*1.02,1,a*r));let o=bs(a,.9,2.6);t.lean=.55*o,t.stretch(1+.08*o,1-.1*o)})}_windUp(t,e,n){if(!e)return this._run(t,n);let s=Gl[e.kind];return this._run(s,r=>{e.charge(r,r*s/1e3),n(wS(r),r)})}async _coil(t,e,{role:n,reach:s,aim:r,color:a,accent:o,stage:l}){let c=t.position.clone(),h=t.facingYaw,{at:u,glint:f}=Tm[e],p=Gl[l.kind],y=0,g=!1;this.fx.dust(c,.9),await this._run(p,d=>{let m=u(d);t.position.set(c.x+r.dx*m.step-r.dz*m.side,c.y,c.z+r.dz*m.step+r.dx*m.side),t.setFacing(h+m.turn*Math.PI*2),t.pose(n,s*m.draw),t.lift=m.lift,t.lean=m.lean,t.sway=m.sway,t.stretch(m.wide,m.tall),this._shiver(t,.02*Jt(d,.8,.9),d),l.charge(d,d*p/1e3),d>(y+1)*.2&&y<3&&(y++,this._afterimage(t,a,.22)),d>.78&&!g&&(g=!0,this.fx.glint(this._scratch.set(r.dx*f,0,r.dz*f).add(t.position).clone(),{color:o}))}),t.setFacing(h)}_strain(t,e,n){let s=Jt(e,0,.35)*(1-Ta(Jt(e,.88,1)));t.lift=s*(n+.05*Math.sin(e*9)),this._shiver(t,.018*s*e,e)}_shiver(t,e,n){t.nudge(e*Math.sin(n*190),e*Math.cos(n*230))}async _shoot(t,e,n,s,r,a,o=null){let l=this._aim(t,e),c=t.position.clone(),{color:h,accent:u}=n,f=o?.kind==="skill",p=o?.kind==="spell",y=t.animFor(s),g=Ra[y]??.5,d=y==="shoot"&&!n.drive?-.42:.55,m=n.arc||y!=="shoot"?-.45:-.2;f?await this._coil(t,n.windUp,{role:s,reach:g,aim:l,color:h,accent:u,stage:o}):await this._windUp(r*g*Rm,o,(w,A)=>{t.pose(s,g*w);let W=le(w),v=d>0?Ta(Jt(w,.82,1)):0;t.lean=re(m*W,d,v),t.stretch(1-.04*W+.1*v,1+.06*W-.14*v),o&&this._strain(t,A,.14)}),o&&this._release(t,o,p?"spellReleased":n.role&&"shotReleased");let x=t.position.clone(),_=this._scratch.set(l.dx*.35,0,l.dz*.35).add(x).clone(),b=this.fx.projectile(n.projectile||"orb",_,l.to,{...n,scale:p?1.6:f?1.25:1,comet:[h,u],glow:o?1:.45,onMove:o?.fly});d<0&&this.fx.dust(t.position,.8);let R=this._run(r*(1-g)+120,w=>{t.position.lerpVectors(x,c,le(w)),t.pose(s,re(g,1,w));let A=bs(w,1.1,3.2);t.lean=d*A,t.stretch(1+.07*A,1-.09*A),d<0&&t.nudge(-l.dx*.16*A,-l.dz*.16*A)});if(await b,o?.land(),this.fx.impact(l.to,{color:h,scale:p||f?1.2:1,alpha:o?1:Aa}),f)this.fx.lightBlow(n.style??"stab",this._posOf(e),l.dx,l.dz,{color:h,accent:u}),this.fx.ripple(l.to,{color:u,scale:1.2});else if(p){this.fx.ripple(l.to,{color:u,scale:1.4});for(let w of[h,u])this.fx.burst(l.to,{color:w,count:3,spread:.9})}n.bubbles&&(this.fx.burst(l.to,{color:h,count:7,sprite:"bubble"}),this.fx.ripple(l.to,{color:h})),this.view.shake(p||f?.07:.03),this._land(l,p||f?1.1:.8,{color:h,flash:o?.3:.16},a),await R}async _cast(t,e,n,s=null){let r=Ra[t.animFor("cast")]??.5;await this._windUp(Vl*r*Rm,s,o=>{t.pose("cast",r*o);let l=le(o),c=Ta(Jt(o,.84,1));t.lift=re(.3*l+.02*Math.sin(o*20),0,c),t.lean=re(-.2*l,.3,c),t.stretch(re(1-.06*l,1.16,c),re(1+.1*l,.82,c))}),t.lift=0,s&&this._release(t,s,s.kind==="spell"&&"spellReleased"),this.fx.ripple(t.position,{color:e,scale:.8}),this.view.shake(.03);let a=n();await this._run(Vl*(1-r)*(s?.kind==="support"?hS:1),o=>{t.pose("cast",re(r,1,o));let l=bs(o,1.2,3.4);t.lean=.3*l,t.stretch(1+.16*l,1-.18*l)}),await a}async _gather(t,e){let n=Ra[t.animFor("cast")]??.5;await this._windUp(0,e,(s,r)=>{t.pose("cast",n*s),this._strain(t,r,.14)}),this._release(t,e,"spellReleased")}_release(t,e,n){t.lift=0,t.nudge(0,0),e.release(),n&&this.bus.emit(n,{})}_stageFor(t,e,n){if(this.tween.timeScale>uS)return null;let s=new C;if(e){let r=this._aim(t,e);(n.kind==="strike"||n.kind==="bolt")&&s.set(r.dx*.35,0,r.dz*.35)}return this.spells.begin({kind:n.stage,caster:t.position,target:e?this._posOf(e):t.position,hands:s,up:n.kind==="holy"?1.5:.7,color:n.color,accent:n.accent})}async animateMove(t,e){let n=this.figures.get(t.id);if(!n||e.length<2)return;this.updateBorders(t.id);let s=e.map(l=>this.view.worldPos(l.x,l.y)),r=e.length-1,a=(this.state.settings.moveDurationMs||300)*r;n.stretch(1,1),n.lean=0;let o=0;await this._perform(n,()=>this._run(a,l=>{let c=Math.min(r-1e-6,l*r),h=Math.floor(c),u=s[h],f=s[h+1];n.position.lerpVectors(u,f,c-h),n.setFacing(Math.atan2(f.x-u.x,f.z-u.z));let p=n.walk(c);p<o&&this.bus.emit("footstep",{unit:t}),o=p,n.lift=Qt(p)*.06*Tr(3*Math.min(c,r-c)),this.cameraFollow&&this.cameraFollow(n.position)},SS(r))),n.position.copy(s[r]),this.updateBorders()}animateReturn(t){let e=this.figures.get(t.id);if(!e)return;let n=e.position.clone(),s=this.view.worldPos(t.x,t.y);this.syncFacing(t),this.updateBorders(),this._perform(e,()=>this._run(160,r=>e.position.lerpVectors(n,s,le(r))))}async animateAttack(t,e,n,s){let r=this.figures.get(t.id);if(!r)return;let a=Sa(t.class),o=t.range??1,l=Math.max(1,n?.length||1);await this._perform(r,async()=>{if(o>2){let c=Em[r.animFor("attack")];for(let h=0;h<l;h++)await this._shoot(r,e,a,"attack",c,()=>s?.(h))}else await this._melee(r,e,{...a,range:o,strikes:l,onStrike:s})})}async animateSkill(t,e,n,s){let r=this.figures.get(t.id);if(!r){s?.();return}let a=Il(n,t.class),o=Sa(t.class),l=!e||e.x===t.x&&e.y===t.y,c=this._stageFor(r,l?null:e,a);try{await this._perform(r,()=>this._playSkill(r,t,e,{skill:n,look:a,basic:o,onSelf:l,stage:c,onHit:s}))}finally{c?.end()}}async _playSkill(t,e,n,{skill:s,look:r,basic:a,onSelf:o,stage:l,onHit:c}){let h=[r.color,r.accent],u=()=>{c?.(),r.stage==="support"&&this._mark(n,r,!0),r.steal&&l&&this.fx.stream(this._posOf(n),t.position,h)};if(r.kind==="strike"&&!o){let p=l&&r.windUp;l&&!p?await this._gather(t,l):this.fx.rise(t.position,{color:r.color,count:6,duration:l?Gl[l.kind]:320}),await this._melee(t,n,{style:r.style||a.style,color:r.color,accent:r.accent,weight:a.weight*1.15,range:Math.min(2,e.range??1),windUp:p,stage:l,onStrike:u});return}if(r.windUp||this.fx.sigil(t.position.clone(),(l?Gl[l.kind]:Vl)+200,r.color),r.kind==="bolt"&&!o){let p=r.role||"cast";await this._shoot(t,n,r,p,r.role?Em[t.animFor(p)]:Vl,u,l),l&&(r.steal||r.stage==="support")&&await this._run(Am,()=>{});return}o||this._aim(t,n);let f=!o&&s?.target==="ally";await this._cast(t,r.color,async()=>{f&&l&&await this.fx.stream(t.position,this._posOf(n),h),l?.land();for(let p of f?[e,n]:[o?e:n])r.kind==="holy"&&!r.heal&&this.fx.pillar(this._posOf(p),{color:r.color}),r.stage==="support"?this._mark(p,r):this.fx.rise(this._posOf(p),{color:r.accent,count:9});c?.(),l&&await this._run(Am,()=>{})},l)}_mark(t,e,n=!1){let s=this._posOf(t),r=[e.color,e.accent];n?this.fx.afflict(s,r):e.heal?this.fx.mend(s,r):this.fx.empower(s,r);let a=this.figures.get(t.id);a&&this._run(Cm,o=>{a.dying||a.tint(e.color,.18*Qt(o))}).then(()=>{!a.busy&&!a.dying&&this._rest(a)})}animateDeath(t){let e=this.figures.get(t.id);if(!e)return this.updateBorders(),this.updatePointer(),Promise.resolve();let n=this.state.getUnitById(t.id);if(!n||n.hp>0)return Promise.resolve();let s=this._blow??{dx:0,dz:0,weight:1};e.dying=!0,e.busy++,e.outline(0,0),e.idle(0),e.sway=0;let r=!1;return this._run(mS,a=>{let o=Jt(a,0,.5);e.pose("death",a),e.nudge(s.dx*.4*le(o),s.dz*.4*le(o)),e.lift=Qt(o)*.34;let l=a<.5?0:bs(Jt(a,.5,1),1.4,4);e.stretch(1+.16*l,1-.2*l+.08*Qt(o)),e.lean=-.3*Qt(o),e.tint(s.color??16777215,Math.max(0,.4-a*2.5)),!r&&a>=.5&&(r=!0,this.fx.dust(e.position,1.4),this.view.shake(.05))}).then(()=>this._run(gS,a=>{e.grey=a,e.opacity=1-a})).then(()=>{this.removeUnit(t),this.updatePointer()})}animateDamageFlinch(t,e){let n=this.figures.get(t.id);if(!n||n.dying)return;let s=this._blow,r=Math.min(1.2,.5+e*1.5)*(s?.weight??.8),a=new C().setFromMatrixColumn(this.view.camera.matrixWorld,0),o=s?s.dx*a.x+s.dz*a.z:Math.random()-.5;this._perform(n,()=>this._run(dS,l=>{if(n.dying)return;let c=s?.3*r*(l<.16?le(l/.16):1-le(Jt(l,.3,1))):0,h=bs(l,1.8,3.6);n.nudge((s?.dx??0)*c,(s?.dz??0)*c),n.lift=Qt(Jt(l,0,.5))*.14*r,n.sway=(Math.abs(o)>.2?Math.sign(o):o*2)*.55*r*h,n.stretch(1+.16*r*h,1-.18*r*h),l<.18?n.tint(s?.color??16734826,s?.flash??.3):n.tint(13639728,.45*Math.min(1,r)*(1-l))}))}animateDodge(t){if(t.busy||t.dying)return;let e=new C().setFromMatrixColumn(this.view.camera.matrixWorld,0),n=!1;this._perform(t,()=>this._run(fS,s=>{let r=s<.35?le(s/.35):1-le(Jt(s,.5,1));t.nudge(e.x*r*.42,e.z*r*.42),t.sway=r*.35,t.lift=Qt(Jt(s,0,.5))*.12,t.stretch(1+.05*r,1-.08*r),!n&&s>.08&&(n=!0,this._afterimage(t,14674687,.6))}))}animateKnockback(t,e){let n=this.figures.get(t.id);if(!n)return;let s=n.position.clone(),r=this.view.worldPos(e.gx,e.gy);this.updateBorders(),this._perform(n,()=>this._run(pS,a=>{n.position.lerpVectors(s,r,le(a))}).then(()=>{n.position.copy(r),this.fx.dust(r,1.2)}))}animatePulse(t){let e=this.figures.get(t.id);!e||e.dying||(this.fx.ripple(e.position,{color:16762911}),this._perform(e,()=>this._run(Cm,n=>this._hop(e,n,.42))))}_hop(t,e,n){let s=Qt(Jt(e,0,.22)),r=Jt(e,.18,.68),a=Jt(e,.68,1),o=e>.68?bs(a,1.2,3.4):0;return t.lift=Qt(r)*n,t.stretch(1+.12*s-.07*Qt(r)+.13*o,1-.16*s+.11*Qt(r)-.16*o),r}animateLevelUp(t){let e=this.figures.get(t.id);if(!e||e.dying)return;e.level=t.level,this.fx.pillar(e.position,{duration:1e3}),this.fx.rise(e.position,{color:16765471,count:14,duration:900});let n=e.facingYaw;this._perform(e,()=>this._run(1e3,s=>{let r=this._hop(e,s,.75);e.setFacing(n+le(r)*Math.PI*2),r>.2&&e.pose("cast",Math.min(.85,r)),e.tint(16762911,.3*Qt(s))}).then(()=>e.setFacing(n)))}};var Um=.82,sd=.93,Wl={move:{glow:3381759,square:6730751},attack:{glow:11543074,square:14698568},skill:{glow:8926122,square:11563224},placement:{glow:2271812,square:5953146},facing:{glow:2263244,square:4500223}},TS=16769697,ES=16765503;function AS(){let i=document.createElement("canvas");i.width=i.height=32;let t=i.getContext("2d");t.fillStyle="rgba(255,255,255,0.28)",t.fillRect(0,0,32,32),t.strokeStyle="#fff",t.lineWidth=5;for(let n=-32;n<=32;n+=16)t.beginPath(),t.moveTo(n,36),t.lineTo(n+40,-4),t.stroke();let e=new fi(i);return e.colorSpace=Ae,e}function RS(){let i=document.createElement("canvas");i.width=16,i.height=24;let t=i.getContext("2d"),e=(s,r,a,o,l)=>{t.fillStyle=s,t.fillRect(r,a,o,l)};e("#14162b",1,0,4,24),e("#14162b",4,1,12,12),e("#b98b52",2,1,2,22),e("#ffd23f",5,2,10,5),e("#e2a127",5,7,10,5),e("#fff1b8",5,2,10,1),t.clearRect(13,5,3,4),e("#14162b",12,5,1,4);let n=new fi(i);return n.colorSpace=Ae,n.magFilter=We,n}var Xl=class{constructor(t){this.view=t,this.danger=this._layer(1,{color:14694960,opacity:.4,map:AS()}),this.glow=this._layer(sd),this.square=this._layer(Um),this.targetGlow=this._layer(sd,{color:Wl.attack.glow}),this.targetSquare=this._layer(Um,{color:Wl.attack.square}),this.pointer=this._pointer(),this.rally=this._layer(sd,{color:ES,opacity:.42}),this.flag=this._flag(),this.materials=[this.glow,this.square,this.targetGlow,this.targetSquare].map(e=>e.material)}_layer(t,e={}){let n=new fa(t,t);n.rotateX(-Math.PI/2);let s=new mr(n,new di({transparent:!0,depthWrite:!1,...e}),128);return s.count=0,s.frustumCulled=!1,s.raycast=()=>{},this.view.scene.add(s),s}_pointer(){let n=o=>[[-o,-o],[o,-o],[o,o],[-o,o]].map(([l,c])=>new ct(l,c)),s=new ys(n(.49));s.holes.push(new Hi(n(.42)));let r=new gr(s);r.rotateX(-Math.PI/2);let a=new ee(r,new di({color:TS,transparent:!0,depthWrite:!1}));return a.visible=!1,a.raycast=()=>{},this.view.scene.add(a),a}_flag(){let t=new ul(new ma({map:RS(),alphaTest:.5,depthTest:!1}));return t.renderOrder=7,t.center.set(.16,0),t.scale.set(.8,1.2,1),t.visible=!1,t.raycast=()=>{},this.view.scene.add(t),t}_fill(t,e,n){let s=new C,r=new me;t.instanceMatrix.count<e.length&&(t.instanceMatrix=new je(new Float32Array(e.length*2*16),16)),t.count=e.length,e.forEach(({gx:a,gy:o},l)=>{this.view.worldPos(a,o,s),t.setMatrixAt(l,r.makeTranslation(s.x,s.y+n,s.z))}),t.instanceMatrix.needsUpdate=!0}_changed(){this.view.pulseMaterials=this.glow.count+this.targetGlow.count?this.materials:[],this.view.requestRender()}clear(){this.glow.count=this.square.count=this.targetGlow.count=this.targetSquare.count=0,this._changed()}show(t,e,n=[]){let s=Wl[e]||Wl.move;this.glow.material.color.setHex(s.glow),this.square.material.color.setHex(s.square),this._fill(this.glow,t,.01),this._fill(this.square,t,.016),this._fill(this.targetGlow,n,.018),this._fill(this.targetSquare,n,.02),this._changed()}showDanger(t){this._fill(this.danger,t,.007),this._changed()}showRally({spot:t=null,tiles:e=[]}={}){this._fill(this.rally,e,.012),this.flag.visible=!!t,t&&this.view.worldPos(t.gx,t.gy,this.flag.position),this._changed()}point(t){this.pointer.visible=!!t,t&&(this.view.worldPos(t.gx,t.gy,this.pointer.position),this.pointer.position.y+=.024),this.view.requestRender()}};var CS=1.22,PS=11,IS=.75,LS=520;function Dm(i,t){i.classList.remove(t),requestAnimationFrame(()=>i.classList.add(t))}var ql=class{constructor(t,e,n,s){this.view=t,this.units=e,this.state=n,this.layer=document.createElement("div"),this.layer.id="unit-tags",this.layer.setAttribute("aria-hidden","true"),t.container.appendChild(this.layer),this._tags=new Map,this._anchor=null,this._point=new C,this._up=new C,t.frameHooks.push(()=>this._place()),s.on("unitStatsChanged",({unit:r})=>this._refresh(r)),s.on("levelUp",({unit:r})=>this._refresh(r))}follow(t,e){this._anchor=t!=null&&e?{unitId:t,el:e}:null,this.view.requestRender()}preview(t,e){for(let[n,s]of this._tags){let r=this.state.getUnitById(n),a=n===t&&r;s.el.classList.toggle("previewed",!!a),s.fill.style.transform=`scaleX(${(a?e:r?.hp??0)/Math.max(1,r?.maxHp??1)})`}}_create(t){let e=this.state.getUnitById(t),n=document.createElement("div");n.className=`unit-tag player-${e?.player??1}`,n.innerHTML='<span class="unit-tag-badge"><b></b></span><span class="unit-tag-bar"><i class="loss"></i><i class="fill"></i></span>',this.layer.appendChild(n);let s={el:n,badge:n.querySelector("b"),loss:n.querySelector(".loss"),fill:n.querySelector(".fill"),x:NaN,y:NaN};return this._tags.set(t,s),e&&this._refresh(e),s}_refresh(t){let e=this._tags.get(t?.id);if(!e)return;t.hp<e.hp&&Dm(e.el,"hit"),t.level>e.level&&Dm(e.el,"raised"),e.hp=t.hp,e.level=t.level;let n=`scaleX(${Math.max(0,t.hp)/Math.max(1,t.maxHp)})`;e.fill.style.transform=n,e.loss.style.transform=n,e.badge.textContent=t.level,e.el.classList.toggle("low",t.hp>0&&t.hp<=t.maxHp*.25),e.el.classList.toggle("blessed",!!t.tempBuffs?.length),e.el.classList.toggle("cursed",!!t.tempDebuffs?.length)}_place(){let{camera:t,container:e}=this.view,n=e.clientWidth,s=e.clientHeight,r=this.state.phase==="playing";this.layer.hidden=!r;for(let[a,o]of this._tags){let l=this.units.figures.get(a);(!l||l.dying)&&(o.el.remove(),this._tags.delete(a))}if(r){this._up.setFromMatrixColumn(t.matrixWorld,1);for(let[a,o]of this.units.figures){if(o.dying)continue;let l=this._tags.get(a)??this._create(a),c=this._point.copy(o.position).addScaledVector(this._up,CS),h=Math.max(IS,Math.min(1,PS/c.distanceTo(t.position)));c.project(t);let u=Math.round((c.x*.5+.5)*n*2)/2,f=Math.round((.5-c.y*.5)*s*2)/2;(u!==l.x||f!==l.y||h!==l.scale)&&(l.x=u,l.y=f,l.scale=h,l.el.style.transform=`translate(${u}px, ${f}px) translate(-50%, -100%) scale(${h.toFixed(3)})`)}this._anchor&&this._placeAnchor(n,s)}}_placeAnchor(t,e){let{unitId:n,el:s}=this._anchor,r=this._tags.get(n);if(!r)return;let{offsetWidth:a,offsetHeight:o}=s,l=46,c=10,h=e<LS?82:108,f=r.x+l+a+c<t?r.x+l:r.x-l-a,p=Math.max(c,Math.min(Math.max(h-10,r.y-o*.25),e-o-h));s.style.transform=`translate(${Math.max(c,f).toFixed(0)}px, ${p.toFixed(0)}px)`}};var Yl=class{constructor(t,e,n){this.view=t,this.fx=n,this.byKey=new Map,e.on("powerupSpawned",({gx:s,gy:r,type:a})=>this.add(s,r,a)),e.on("powerupCollected",({gx:s,gy:r})=>this.remove(s,r)),e.on("worldRebuilt",()=>this.clear()),t.frameHooks.push(s=>this._float(s))}_key(t,e){return e*this.view.world.w+t}add(t,e,n){let s=Gf[n];this.remove(t,e);let r=this.view.worldPos(t,e);this.byKey.set(this._key(t,e),{pos:r,phase:t*1.3+e,gem:this.fx.sprite("gem",{color:s}),glow:this.fx.sprite("sigil",{color:s})}),this.fx.pillar(r,{color:s}),this.view.requestRender()}_float(t){for(let{pos:e,phase:n,gem:s,glow:r}of this.byKey.values()){let a=t*.001;s?.set(e.x,e.y,e.z,{up:.55+Math.sin(a*2.4+n)*.07,scale:.85}),r?.set(e.x,e.y+.02,e.z,{flat:!0,roll:a*.7,scale:.32,alpha:.75+.25*Math.sin(a*3+n)})}}remove(t,e){let n=this._key(t,e),s=this.byKey.get(n);s&&(s.gem?.free(),s.glow?.free(),this.fx.burst(s.pos,{count:8}),this.byKey.delete(n),this.view.requestRender())}clear(){for(let{gem:t,glow:e}of this.byKey.values())t?.free(),e?.free();this.byKey.clear()}};var Kl=class{constructor(t){this.view=t,this.layer=document.createElement("div"),this.layer.id="combat-text-layer",t.container.appendChild(this.layer)}_spawn(t,e,n,s,r){let a=document.createElement("div");a.className=n,a.textContent=e,a.style.position="absolute",this.layer.appendChild(a);let o=this.view,l=performance.now(),c=0,h=o.worldPos(0,0),u=new C,f=()=>{t(h),h.addScaledVector(u.setFromMatrixColumn(o.camera.matrixWorld,1),s),h.project(o.camera);let y=o.container.clientWidth,g=o.container.clientHeight;a.style.left=(h.x*.5+.5)*y+"px",a.style.top=(1-(h.y*.5+.5))*g+"px"},p=()=>{c%2===0&&f(),c++,performance.now()-l<r?requestAnimationFrame(p):a.remove()};requestAnimationFrame(p)}showCombat(t,e,n,s,r){let a="combat-text-float "+(s?"miss":"damage")+(r?" "+r:""),o=r==="skill-name"?1.75:1.3;this._spawn(l=>this.view.worldPos(t,e,l),n,a,o,1400)}showLevelUp(t,e,n){let s="combat-text-float "+(n||"levelup");this._spawn(r=>this.view.worldPos(t,e,r),"LEVEL UP!",s,1.5,1500)}};function km(i,t,e){let n=new Pl(i,t.world),s=new ho;s.onFrame=()=>n.setPresentationActive({camera:n._cameraActive,tweens:s.active});let r=new Ul(n,s),a=new $l(n,t,e,s,r),o=new Xl(n),l=new ql(n,a,t,e),c=new Yl(n,e,r),h=new Kl(n);return e.on("floatingText",({gx:u,gy:f,text:p,kind:y})=>{let g=y==="miss",d=y==="damage"||y==="miss"?void 0:y;h.showCombat(u,f,p,g,d)}),e.on("levelUp",({unit:u})=>{let f=u.level>=3?"levelup level3":u.level>=2?"levelup level2":"levelup";h.showLevelUp(u.x,u.y,f)}),n.start(),{view:n,tween:s,units:a,highlights:o,tags:l,powerups:c,floatingText:h,animator:a}}var rd=17,US=12,DS=520,kS=.003,OS=400,NS=1.8*1.8,FS=1,BS=40,HS=-Math.PI*.4,zS=Math.PI*.4,Om=.004,Zl=class{constructor(t,e){this.view=t,this.tween=e,this.camera=t.camera,this.target=new C;let{clientWidth:n,clientHeight:s}=t.container,r=Math.min(n,s)<DS?US:rd;this.offset=new C(12,38,16).normalize().multiplyScalar(r),this.followEnabled=!0,this._cameraTween=null,this._zoomDir=new C,this._orbitOffset=new C,this._panPlane=new Sn(new C(0,1,0),0),this._panHit=new C,this._panPrev=new C,this._raycaster=new _r,this._endTarget=new C,this._endPosition=new C,this._camScratch=new C,this._startTarget=new C,this._startPosition=new C,this._lastCenterKey=null;let a=t.world;this.target.copy(t.worldPos(a.w/2|0,a.h/2|0)),this.camera.position.copy(this.target).add(this.offset),this.camera.lookAt(this.target)}disableFollow(){this.followEnabled=!1}_setCameraActive(t){this.view.setPresentationActive({camera:t,tweens:this.tween.active})}_cancelCameraTween(){this._cameraTween&&(this._cameraTween.cancel(),this._cameraTween=null),this._setCameraActive(!1)}_orbitDir(t){return t.copy(this.camera.position).sub(this.target),t.lengthSq()<.01&&t.copy(this.offset),t.normalize()}zoom(t,e=.005){let n=this.camera.position.distanceTo(this.target),s=Math.max(FS,Math.min(BS,n+t*e));this._orbitDir(this._zoomDir),this.camera.position.copy(this.target).add(this._zoomDir.multiplyScalar(s)),this.camera.lookAt(this.target),this.view.requestRender()}rotate(t,e){this._orbitOffset.copy(this.camera.position).sub(this.target);let n=this._orbitOffset.length();if(n<.001)return;let s=Math.atan2(this._orbitOffset.x,this._orbitOffset.z),r=Math.asin(Math.max(-1,Math.min(1,this._orbitOffset.y/n)));s-=t*Om,r+=e*Om,r=Math.max(HS,Math.min(zS,r)),this._orbitOffset.x=n*Math.cos(r)*Math.sin(s),this._orbitOffset.y=n*Math.sin(r),this._orbitOffset.z=n*Math.cos(r)*Math.cos(s),this.camera.position.copy(this.target).add(this._orbitOffset),this.camera.lookAt(this.target),this.view.requestRender()}panFromNdc(t,e,n=1){this._panPlane.setFromNormalAndCoplanarPoint(new C(0,1,0),new C(0,this.target.y,0)),this._raycaster.setFromCamera(new ct(t.x,t.y),this.camera),this._raycaster.ray.intersectPlane(this._panPlane,this._panPrev),this._raycaster.setFromCamera(new ct(e.x,e.y),this.camera),this._raycaster.ray.intersectPlane(this._panPlane,this._panHit);let s=this._panPrev.sub(this._panHit).multiplyScalar(n);this.target.add(s),this.camera.position.add(s),this.camera.lookAt(this.target),this.view.requestRender()}follow(t){if(!this.followEnabled)return;let e=this.camera.position.distanceTo(this.target);e<.1&&(e=rd),this._orbitDir(this._zoomDir),this.target.lerp(t,kS),this._camScratch.copy(this._zoomDir).multiplyScalar(e),this.camera.position.copy(this.target).add(this._camScratch),this.camera.lookAt(this.target)}centerOn(t,e,n=!1){let s=`${t},${e}`;if(this.view.worldPos(t,e,this._endTarget),this.target.distanceToSquared(this._endTarget)<NS&&this._lastCenterKey===s&&!this._cameraTween)return;this._lastCenterKey=s,this.followEnabled=!0;let a=this.camera.position.distanceTo(this.target);if(a<.1&&(a=rd),this._orbitDir(this._zoomDir),this._endPosition.copy(this._endTarget).add(this._camScratch.copy(this._zoomDir).multiplyScalar(a)),n){this._cancelCameraTween(),this.target.copy(this._endTarget),this.camera.position.copy(this._endPosition),this.camera.lookAt(this.target),this.view.markDirty();return}this._cancelCameraTween(),this._startTarget.copy(this.target),this._startPosition.copy(this.camera.position),this._setCameraActive(!0),this.view.requestRender(),this._cameraTween=this.tween.add({duration:OS,ease:o=>o*(2-o),onUpdate:o=>{this.target.lerpVectors(this._startTarget,this._endTarget,o),this.camera.position.lerpVectors(this._startPosition,this._endPosition,o),this.camera.lookAt(this.target),this.view.markDirty()},onComplete:()=>{this._cameraTween=null,this._setCameraActive(!1),this.view.markDirty()}})}};function cn(i,t,e){let n=i.getBoundingClientRect();return{x:(t-n.left)/n.width*2-1,y:-((e-n.top)/n.height)*2+1}}function VS(i,t){return t.object.userData.boardGround?nh(i,t.point):null}var GS=(.35+.35*.35)/2+.35/2;function Jl(i){let t=new _r,e=new ct,n=new Sn(new C(0,1,0),-GS),s=new C;return function(a,o){if(e.set(a,o),t.setFromCamera(e,i.camera),t.ray.intersectPlane(n,s)){let h=nh(i.world,s);if(h)return h}let l=t.intersectObjects(i.tilesGroup.children,!0),c=null;for(let h of l){let u=VS(i.world,h);if(u){if(i.world.path[u.gy][u.gx])return u;c||(c=u)}}return c}}var $S=.25,WS=.03,jl=.5,Nm=.35,Ql=.8,Fm=new Set(["arcaneBolt","feast","pierce","snipe","berserk","drain","shuriken","chokuto","bite","execute","judgement","exorcise","ambush","powerShot","concoct","bloodSuck","gnaw","malediction"]),Bm=new Set(["chakra","sacrifice"]),tc=new Set(["brave","focus","bloodlust","iaido","howl","mantra","sanctuary","windWalk","forge","fortify","warCry","foresight","overheal","rapid","vodoo"]),ec=new Set(["impale","poison","gaze","debilitate","bash","infect","skewer"]),nc=new Set(["dominate","manaDrain","weaken","cripple","hex","blind","raid"]),Hm=new Set(["reanimate"]);function ge(i,t,e,n){return Math.abs(i-e)+Math.abs(t-n)}function Ar(i){return i.settings.maxTurns-i.turnCount}function ws(i){return i.turnCount<i.settings.maxTurns/2}function _n(i){return i.maxHp>0?i.hp/i.maxHp:1}function ad(i){return i.maxHp>0&&_n(i)<WS}function pi(i){return i.maxHp>0&&_n(i)<$S}function Zn(i,t){return i.units.filter(e=>e.hp>0&&e.player!==t.player)}function Rr(i,t){return i.units.filter(e=>e.hp>0&&e.player===t.player&&e.id!==t.id)}function Pa(i,t=null){let e=new Set;for(let n of i.units)n.hp<=0||n.id===t||e.add(i.tileKey(n.x,n.y));return e}function In(i){let t=Bt(i,"agi");return eh(i)?Math.max(0,t):Math.max(4,t)}function Ss(i,t){let{world:e}=i,n=In(t),s=vi(e,t.x,t.y,n,i.units,t),r=Pa(i,t.id),a=[];return s.forEach((o,l)=>{o===0||r.has(l)||a.push({gx:l%e.w,gy:l/e.w|0,dist:o})}),a}function od(i,t,{skipSkills:e=!1}={}){let n=t.range!=null?t.range:1;if(e)return n;let s=sn(i,t).filter(a=>!a.disabled&&t.mp>=a.cost&&a.target==="enemy"),r=s.length?Math.max(...s.map(a=>a.range||0)):0;return Math.max(n,r)}function zm(i,t,e){return e?!1:i.level>=2&&t>=2}function ic(i,t){let e=Bt(i,"str")*.7+Bt(i,"dex")*.2+Bt(i,"int")*.1-(Bt(t,"vit")*.3+Bt(t,"luk")*.2);return Math.max(1,Math.floor(e))}function mi(i,t){let e=Bt(t,"agi")*.7+Bt(t,"luk")*.3,n=Bt(i,"dex");return Math.min(1,n/Math.max(.001,e))}function Vi(i,t,e){return Qn({x:i,y:t},e)}function XS(i,t){let e=ic(i,t);return Un(i)&&(e*=2),e*Qn(i,t)}function qS(i,t){return XS(i,t)>=t.hp}function ld(i,t){return qS(i,t)&&mi(i,t)>=Ql}function Ia(i,t,e,n,s){let r=[];for(let a of n){let o=ge(t,e,a.x,a.y);o>0&&o<=s&&Ce(i,t,e,a.x,a.y)&&r.push({target:a,dist:o})}return r}function Vm(i,t,e,n){let s=new Map;for(let r of t){let a=r.gy*i.w+r.gx;s.set(a,Ia(i,r.gx,r.gy,e,n))}return s}function Gm(i,t,e){let n=Zn(i,t),s=od(i,t,e);return[{gx:t.x,gy:t.y},...Ss(i,t)].some(r=>Ia(i.world,r.gx,r.gy,n,s).length>0)}function sc(i,t,e){if(!i||i.length<=1)return null;for(let n=i.length-1;n>=1;n--){let s=i[n];if(t.has(s.y*e.w+s.x))return{gx:s.x,gy:s.y}}return null}function La(i,t,e,n){if(!i||i.length<=1)return null;let s=Math.min(t,i.length-1);for(let r=s;r>=1;r--){let a=i[r];if(!e.has(a.y*n.w+a.x))return{gx:a.x,gy:a.y}}return null}function cd(i,t){if(!t.length||!i.length)return null;let e=null,n=1/0;for(let s of i){let r=1/0;for(let a of t)r=Math.min(r,ge(s.gx,s.gy,a.gx,a.gy));r<n&&(n=r,e=s)}return e}function rc(i,t,e,n,s=null){let r=0;for(let a of n){let o=ge(t,e,a.x,a.y);if(o===0)continue;let l=a.range!=null?a.range:1;if(o<=l&&Ce(i,t,e,a.x,a.y)){let h=s?Qn(a,{x:t,y:e,facing:s}):1;r+=2*h;continue}let c=l+Math.max(1,Bt(a,"agi"));o<=c&&(r+=1)}return r}function ac(i,t,e,n=null){if(!t.length)return null;if(!e.length)return t[0];let s=null,r=1/0,a=-1;for(let o of t){let l=n?Dn(n.x,n.y,o.gx,o.gy)||n.facing:null,c=rc(i,o.gx,o.gy,e,l),h=1/0;for(let u of e)h=Math.min(h,ge(o.gx,o.gy,u.x,u.y));(c<r||c===r&&h>a)&&(r=c,a=h,s=o)}return s}function $m(i,t,e){let{world:n}=i,s=new Set;for(let r of t){let a=r.range!=null?r.range:1;for(let o of e){let l=ge(r.x,r.y,o.x,o.y);if(l>0&&l<=a&&Ce(n,r.x,r.y,o.x,o.y)){s.add(r.id);break}}}return s}function Wm(i,t,e,n){if(!i.length)return null;if(!e.length)return i[0];let s=_n(t)>=.6,r=null,a=-1/0;for(let o of i){let l=1/0;for(let u of e)l=Math.min(l,ge(o.gx,o.gy,u.x,u.y));let c=n.length?1/0:999;for(let u of n)c=Math.min(c,ge(o.gx,o.gy,u.x,u.y));let h=s?c<l?l-1e3:l:l-c;h>a&&(a=h,r=o)}return r}function Xm(i,t,e,n){if(!t.length)return null;let s=null,r=-1;for(let a of i){let o=1/0;for(let c of t)o=Math.min(o,ge(a.gx,a.gy,c.x,c.y));let l=!1;for(let c of t){let h=ge(a.gx,a.gy,c.x,c.y);if(h>0&&h<=e&&Ce(n,a.gx,a.gy,c.x,c.y)){l=!0;break}}l&&o>r&&(r=o,s=a)}return s}function qm(i){let t=[];return i.powerups.forEach((e,n)=>{t.push({gx:n%i.world.w,gy:n/i.world.w|0})}),t}function Ym(i,t,e,n){let{world:s}=i;for(let r of n)for(let a of e){let o=a.range!=null?a.range:1,l=ge(a.x,a.y,r.x,r.y);if(l>0&&l<=o&&Ce(s,a.x,a.y,r.x,r.y))return!0}return!1}function Cr(i,t,e){let n=uf(i.world,t.x,t.y,e,i.units,t);return!n||n.path.length<=1?null:n}function Le(i,t,e){return{type:"move",unitId:i.id,toGx:t,toGy:e}}var Km=[{dx:0,dy:1},{dx:0,dy:-1},{dx:1,dy:0},{dx:-1,dy:0}];function hd(i,t){let{world:e}=i;return Km.filter(({dx:n,dy:s})=>{let r=t.x+n,a=t.y+s;return r>=0&&r<e.w&&a>=0&&a<e.h}).map(({dx:n,dy:s})=>({dx:n,dy:s}))}function ud(i,t){let{world:e}=i,n=[];for(let{dx:s,dy:r}of Km){let a=t.x+s,o=t.y+r;if(!(a<0||a>=e.w||o<0||o>=e.h)){if(i.getUnitAtTile(a,o)){n.push({gx:a,gy:o});continue}Ye(e,a,o)&&n.push({gx:a,gy:o})}}return n}function YS(i,t){return ud(i,t).map(({gx:e,gy:n})=>({dx:e-t.x,dy:n-t.y,gx:e,gy:n}))}function KS(i,t,e){let{world:n}=i,s=null,r=1/0,a=3;for(let o of e){if(!o||o.hp<=0)continue;let l=ge(t.x,t.y,o.x,o.y);if(l===0)continue;let c=o.range!=null?o.range:1,h=Ce(n,t.x,t.y,o.x,o.y),u=l<=c&&h?0:h?1:2;u>a||(u<a||l<r)&&(s=o,r=l,a=u)}return s}function ZS(i,t,e){if(!e.length||!t)return i.facing;let n=Dn(i.x,i.y,t.x,t.y);if(n&&e.some(c=>c.dx===n.dx&&c.dy===n.dy))return n;let s=t.x-i.x,r=t.y-i.y,a=Math.hypot(s,r)||1,o=e[0],l=-1/0;for(let c of e){let h=s/a*c.dx+r/a*c.dy;h>l&&(l=h,o=c)}return o}function JS(i,t,e){let n=YS(i,t).map(({dx:r,dy:a})=>({dx:r,dy:a}));if(n.length||(n=hd(i,t)),!n.length)return t.facing;let s=KS(i,t,e);return s?ZS(t,s,n):t.facing}function jS(i,t=null){let e={type:"endTurn",unitId:i.id};return t&&(e.facing=t),e}function Ne(i,t){let e=i.units.filter(n=>n.player!==t.player&&n.hp>0);return jS(t,JS(i,t,e))}function Ua(i,t){return{type:"attack",unitId:i.id,targetId:t.id}}function Da(i,t,e){return{type:"skill",unitId:i.id,skillIndex:t,targetId:e?.id??i.id}}function QS(i,t,e){let n=Zn(i,t),s=null,r=0;for(let a of e)for(let{target:o}of Ia(i.world,a.gx,a.gy,n,t.range??1)){let l=ic(t,o)*mi(t,o)*Vi(a.gx,a.gy,o);l>r&&(s=a,r=l)}return s}function Gi(i,t,e,n,s){let{world:r}=i;if(!e.length||!n.length)return null;if(!i.hasAttacked){let c=new Set(e.map(u=>i.tileKey(u.gx,u.gy))),h=QS(i,t,n.filter(u=>c.has(i.tileKey(u.gx,u.gy))));if(h)return Le(t,h.gx,h.gy)}let a=In(t),o=Cr(i,t,e);if(o){let c=La(o.path,a,s,r);if(c&&(c.gx!==t.x||c.gy!==t.y))return Le(t,c.gx,c.gy)}let l=cd(n,e);return l&&(l.gx!==t.x||l.gy!==t.y)?Le(t,l.gx,l.gy):null}function Zm(i,t,e){let{world:n}=i,s=Si(n),r=Ns(n,t.player),a=s.filter(l=>!e.has(i.tileKey(l.gx,l.gy))),o=r.filter(l=>!e.has(i.tileKey(l.gx,l.gy)));return{centerTiles:s,enemyBaseTiles:r,centerTargets:a.length?a:s,baseTargets:o.length?o:r}}function dd(i,t,e,n,s){let{world:r}=i;if(!n.length||!s.length)return null;let a=In(t),o=new Set;for(let u of i.units)u.hp>0&&o.add(i.tileKey(u.x,u.y));let l=new Set(s.map(u=>i.tileKey(u.gx,u.gy)));function c(u,f){let p=null,y=e;for(let g=-y;g<=y;g++)for(let d=-y;d<=y;d++){if(d===0&&g===0||Math.abs(d)+Math.abs(g)>y)continue;let m=u.x+d,x=u.y+g;if(m<0||m>=r.w||x<0||x>=r.h||!Ye(r,m,x)||!Ce(r,m,x,u.x,u.y)||o.has(i.tileKey(m,x)))continue;let _=ts(r,t.x,t.y,m,x,i.units,t),b=_?_.length-1:1/0;_&&_.length>1&&(!f||b<=a)&&(!p||_.length<p.length)&&(p=_)}return p}let h=[];for(let u of n){let f=c(u,!0);f&&h.push({enemy:u,path:f})}if(h.length){let u=h.filter(d=>pi(d.enemy)),f=u.length?u:h;f.sort((d,m)=>u.length?d.enemy.hp-m.enemy.hp||d.path.length-m.path.length:d.path.length-m.path.length||d.enemy.hp-m.enemy.hp);let p=f[0].enemy,y=s.filter(d=>{let m=ge(d.gx,d.gy,p.x,p.y);return m>0&&m<=e&&Ce(r,d.gx,d.gy,p.x,p.y)});if(y.length){y.sort((m,x)=>Vi(x.gx,x.gy,p)-Vi(m.gx,m.gy,p)||(m.dist||0)-(x.dist||0));let d=y[0];if(d.gx!==t.x||d.gy!==t.y)return Le(t,d.gx,d.gy)}let g=sc(f[0].path,l,r);if(g&&(g.gx!==t.x||g.gy!==t.y))return Le(t,g.gx,g.gy)}return null}function Jm(i,t,e){if(!e.length)return null;let n=i.units.filter(a=>a.hp>0&&a.player===t);if(!n.length)return e[0];let s=e[0],r=-1;for(let a of e){let o=1/0;for(let l of n)o=Math.min(o,ge(a.gx,a.gy,l.x,l.y));o>r&&(r=o,s=a)}return s}var fd={str:.45,dex:.35,vit:.3,luk:.25,agi:.2,int:.1},tT=.5,eT=.12,eg=4,ng=Object.keys(fd);function Pr(i,t){let e=Un(i)?2:1;return{damage:ic(i,t)*e,chance:mi(i,t),heal:0,selfHeal:0,selfCost:0,status:0,effects:[]}}function $i(i,t,e,n=eg){let s=ro(e.effectKey),r={damage:0,chance:1,heal:0,selfHeal:0,selfCost:0,status:0,effects:[]};if(!s)return r;let a={...i,mp:i.mp-(e.cost||0)},o=t===i||!t?a:{...t},{effectKey:l}=e,c=(h,u)=>(f,p,y)=>{u(f,{...p,effectKey:l,duration:y}),r.effects.push({on:f===a?i:t,kind:h,stats:p})};return s({u:a,t:o,state:{units:[]},getEff:Bt,statText(){},buff:c("buff",Os),debuff:c("debuff",so),damage(h,u,f={}){return f.heal?r[h===a?"selfHeal":"heal"]+=Math.min(u,h.maxHp-h.hp):h===a?r.selfCost+=u:(r.damage+=u,f.spell||(r.chance=mi(i,t))),!0}}),r.status=jm(i,a,n),o!==a&&(r.status+=jm(t,o,n)*(t.player===i.player?1:-1)),r}function ig(i,t,e){let n=Pr(i,t);n.range=i.range??1;for(let s of e){let r=$i(i,t,s);r.damage*r.chance>n.damage*n.chance&&(n={...r,range:s.range})}return n}function ka(i,t){return Un(t)?[]:sn(i,t).map((e,n)=>({...e,index:n})).filter(e=>!e.disabled)}function jm(i,t,e){let n=i.int>i.str?tT:fd.int,s=o=>o==="int"?n:fd[o],r=0;for(let o of ng)r+=(t[o]-i[o])*s(o)*Math.min(eg,e);r+=t.hp-i.hp+(t.mp-i.mp)*eT;let a=o=>tg(t[o],s,e,i)-tg(i[o],s,e,i);return r+=a("tempBuffs")-a("tempDebuffs"),r+=Qm(t.tempBuffs,i)-Qm(i.tempBuffs,i),r}function Qm(i=[],t){let e=i.reduce((n,s)=>n+(s.heal||0)*Math.max(0,s.duration-1),0);return Math.min(t.maxHp-t.hp,e)}function tg(i=[],t,e,n){let s=0;for(let r of i){let a=r.poison||0;for(let o of ng)a+=Math.min(r[o]||0,Math.max(8,n[o]))*t(o);s+=a*Math.min(Math.max(0,r.duration-1),e)}return s}var pd={[$r]:{label:"From behind",tone:"good"},[rh]:{label:"From the side",tone:"good"},[sh]:{label:"Head on",tone:"bad"}};function sg(i,t,e,n=null){let s=n?$i(t,e,n):Pr(t,e),a=e.player!==t.player&&s.damage>0?Qn(t,e):1,o=s.damage>0?Math.max(1,Math.round(s.damage*a)):0,l=Math.round(e===t?s.selfHeal-s.selfCost:s.heal),c=Math.max(0,Math.min(e.maxHp,e.hp-o+Math.max(0,l))),h=[];return pd[a]&&h.push({...pd[a],label:`${pd[a].label} ${a>1?"+":"\u2212"}${Math.abs(Math.round((a-1)*100))}%`}),!n&&Un(t)&&h.push({label:"Strikes twice",tone:"good"}),o>0&&s.selfHeal>0&&h.push({label:`Heals you ${Math.round(s.selfHeal)}`,tone:"good"}),s.selfCost>0&&e!==t&&h.push({label:`Costs you ${s.selfCost} HP`,tone:"bad"}),{targetId:e.id,verb:n?`Use ${n.name}`:"Attack",title:n?n.name:"Attack",targetName:e===t?"yourself":e.name,damage:o,heal:l,hit:o>0?Math.round(Math.min(1,s.chance*(n?.type==="spell"?1:a))*100):null,hp:e.hp,hpAfter:c,defeats:o>=e.hp,description:n&&!o&&!l?n.description:"",cost:n?n.hpCost?`${n.hpCost} HP`:`${n.cost||0} MP`:"",notes:h}}var rg=5,nT=.004;function ag(i){for(;i>Math.PI;)i-=2*Math.PI;for(;i<-Math.PI;)i+=2*Math.PI;return i}function og(i,t,e,n){if(!n.length)return i.facing;let s=Dn(i.x,i.y,t,e);return s&&n.some(r=>r.dx===s.dx&&r.dy===s.dy)?s:iT(null,i,t,e,n)}function iT(i,t,e,n,s){if(!s.length)return t.facing;let r;if(i){let l=i.worldPos(t.x,t.y),c=i.worldPos(e,n),h=c.x-l.x,u=c.z-l.z;r=h*h+u*u>1e-6?Math.atan2(h,u):Math.atan2(t.facing.dx,t.facing.dy)}else{let l=e-t.x,c=n-t.y;r=l!==0||c!==0?Math.atan2(l,c):Math.atan2(t.facing.dx,t.facing.dy)}let a=s[0],o=Math.abs(ag(r-Math.atan2(a.dx,a.dy)));for(let l=1;l<s.length;l++){let c=s[l],h=Math.abs(ag(r-Math.atan2(c.dx,c.dy)));h<o&&(o=h,a=c)}return a}var oc=class{constructor({view:t,state:e,controller:n,camera:s,highlights:r,bus:a,dispatch:o,units:l,rally:c,choosesFacing:h=()=>!1}){this.view=t,this.state=e,this.controller=n,this.dispatch=o||(u=>n.dispatch(u)),this.camera=s,this.highlights=r,this.units=l,this.rally=c,this.choosesFacing=h,this.bus=a,this.container=t.container,this.pickTile=Jl(t),this.selectedUnitId=null,this.mode="move",this.skillIndex=-1,this.rangeKeys=new Set,this.targets=new Map,this.focused=null,this.cursor=null,this._hoverFrame=null,this._allowedFacings=[],this.busy=!1,this.enabled=!0,this._isPanning=!1,this._isRotating=!1,this._ctrlOnDown=!1,this._prevNdc=null,this._downPixel={x:0,y:0},this._isTouch=!1,this._pinchDist=null,this._pinchAngle=null,this._bind(),this._subscribe()}_key(t,e){return e*this.state.world.w+t}_subscribe(){let t=()=>this.onTurnRefreshed();this.bus.on("turnChanged",()=>{this._exitFacingMode(),t()}),this.bus.on("playingStarted",t),this.bus.on("actionResolved",t),this.bus.on("rallyChanged",()=>{(this.mode==="rally"?!this.rally.plan:this.rally.controls())&&t()}),this.bus.on("turnEndRequested",()=>{this.state.phase!=="playing"||!this.state.isHumanTurn()||this._finishTurn()})}onTurnRefreshed(){if(this.mode==="facing")return;this.clearSelection();let t=this._activeHumanUnit();t&&this.selectUnitForMove(t)}selectUnitForMove(t){this._begin(t,"move");let{world:e}=this.state,n=[];this.state.hasMoved||vi(e,t.x,t.y,Bt(t,"agi"),this.state.units,t).forEach((r,a)=>{r!==0&&(n.push({gx:a%e.w,gy:a/e.w|0}),this.rangeKeys.add(a))}),this.state.hasAttacked||this._addTargets(this._enemiesInReach(t)),this.highlights.show(n,"move",this._targetTiles()),this._emitSelection()}enterAttackMode(){let t=this._activeHumanUnit();if(!t||this.state.hasAttacked)return;this._begin(t,"attack");let{world:e}=this.state,n=[];ks(e,t.x,t.y,t.range??1).forEach((s,r)=>{let a=r%e.w,o=r/e.w|0;Ce(e,t.x,t.y,a,o)&&(n.push({gx:a,gy:o}),this.rangeKeys.add(r))}),this._addTargets(this._enemiesInReach(t)),this.highlights.show(n,"attack",this._targetTiles()),this._emitSelection()}enterSkillMode(t){let e=this._activeHumanUnit();if(!e||this.state.hasAttacked)return;let n=sn(this.state,e)[t];if(!n||n.disabled)return;this._begin(e,"skill",t);let s=Xr(this.state,e,n);this._addTargets(s.map(r=>r.targetUnit??e)),this.rangeKeys=new Set(this.targets.keys()),this.highlights.show(Af(this.state,e,n),"skill"),this._emitSelection(),n.target==="self"&&this.focusTarget(e)}enterRallyMode(){let t=this._activeHumanUnit();!t||this.busy||this.mode==="facing"||(this._begin(t,"rally"),this.highlights.clear(),this.rally.begin(t.player),this._emitSelection())}_begin(t,e,n=-1){this.selectedUnitId=t.id,this.mode=e,this.skillIndex=n,this.rangeKeys=new Set,this.targets=new Map,this.focusTarget(null),e!=="rally"&&this.rally.cancelPlan(),this._closeTappedCard()}_addTargets(t){for(let e of t)this.targets.set(this._key(e.x,e.y),e)}_targetTiles(){return[...this.targets.values()].map(t=>({gx:t.x,gy:t.y}))}_enemiesInReach(t){let{world:e}=this.state;return this.state.getLivingUnits().filter(n=>n.player!==t.player&&Math.abs(n.x-t.x)+Math.abs(n.y-t.y)<=(t.range??1)&&Ce(e,t.x,t.y,n.x,n.y))}focusTarget(t){if((this.focused?.id??null)===(t?.id??null))return;this.focused=t;let e=t&&this._activeHumanUnit(),n=e&&this.mode==="skill"?sn(this.state,e)[this.skillIndex]:null;this.bus.emit("actionPreview",{preview:e?sg(this.state,e,t,n):null})}async commitFocused(){let t=this._activeHumanUnit(),e=this.focused;if(!t||!e||this.busy||this.state.hasAttacked)return;let{mode:n,skillIndex:s}=this;this.focusTarget(null),n==="skill"?await this._dispatch({type:"skill",unitId:t.id,targetId:e===t?null:e.id,skillIndex:s}):await this._dispatch({type:"attack",unitId:t.id,targetId:e.id})}cancel(){let t=this._activeHumanUnit();return this.focused&&this.mode==="move"?(this.focusTarget(null),!0):!t||!["attack","skill","rally"].includes(this.mode)?!1:(this.selectUnitForMove(t),!0)}async undoMove(){let t=this._activeHumanUnit();!t||!this.state.lastMove||this.busy||(this.focusTarget(null),await this._dispatch({type:"undoMove",unitId:t.id}))}endTurn(){!this._activeHumanUnit()||this.mode==="facing"||this.busy||this._finishTurn()}_finishTurn(){let t=this._activeHumanUnit();t&&(this.focusTarget(null),this.choosesFacing()?this.enterFacingMode():this._confirmEndTurn(t,Ne(this.state,t).facing))}enterFacingMode(){let t=this._activeHumanUnit();if(!t)return;this._begin(t,"facing"),this._allowedFacings=hd(this.state,t);let e=ud(this.state,t);if(this.rangeKeys=new Set(e.map(n=>this._key(n.gx,n.gy))),this.highlights.show(e,"facing"),this.units){this.units.setFacingMode(!0),this.units.showFacingArrow(t.id);let n=Ne(this.state,t).facing||t.facing;this._facing=n,this.units.setFacingPreview(t.id,n)}this._emitSelection()}_exitFacingMode(){this.mode==="facing"&&(this.units&&(this.units.hideFacingArrow(),this.units.setFacingMode(!1)),this._allowedFacings=[])}clearSelection(){this._exitFacingMode(),this.selectedUnitId=null,this.mode="move",this.skillIndex=-1,this.rangeKeys=new Set,this.targets=new Map,this.focusTarget(null),this.rally.cancelPlan(),this._closeTappedCard(),this.highlights.clear(),this._emitSelection()}_closeTappedCard(){this.cursor||this.bus.emit("previewUnit",{unit:null})}_activeHumanUnit(){let t=this.state;if(t.phase!=="playing"||!t.isHumanTurn()||this.rally.controls())return null;let e=t.getActiveUnit();return e&&e.hp>0?e:null}_emitSelection(){let t=this.selectedUnitId!=null?this.state.getUnitById(this.selectedUnitId):null;this.bus.emit("selectionChanged",{unit:t,mode:this.mode,skillIndex:this.skillIndex,targets:this.targets.size})}_updateFacingFromPointer(t,e){if(!this._activeHumanUnit()||this.mode!=="facing"||!this._allowedFacings.length)return;let s=cn(this.container,t,e),r=this.pickTile(s.x,s.y);r&&this.turnToward(r.gx,r.gy)}turnToward(t,e){let n=this._activeHumanUnit();!n||this.mode!=="facing"||(this._facing=og(n,t,e,this._allowedFacings),this.units?.setFacingPreview(n.id,this._facing))}confirmFacing(){let t=this._activeHumanUnit();t&&this.mode==="facing"&&this._confirmEndTurn(t,this._facing)}pointAt(t){if(t?.gx===this.cursor?.gx&&t?.gy===this.cursor?.gy||(this.cursor=t,this.highlights.point(t),!t||this.state.phase!=="playing"||this.busy||this.mode==="facing"))return;let e=this.targets.get(this._key(t.gx,t.gy));e?this.focusTarget(e):this.focused&&!this._isSelfSkill()&&this.focusTarget(null),this.bus.emit("previewUnit",{unit:this._otherUnitAt(t)})}_isSelfSkill(){return this.mode==="skill"&&this.focused?.id===this.selectedUnitId}_otherUnitAt({gx:t,gy:e}){let n=this.state.getUnitAtTile(t,e);return n&&n!==this.state.getActiveUnit()?n:null}async activateTile(t,e){if(this.busy)return;let n=this.state;if(n.phase==="draft"){if(n.gameMode==="online"&&this.controller.currentDraftPlayer!==n.localPlayerNumber)return;let o=n.draft;o&&o.pendingClassKey&&o.placementTiles&&o.placementTiles.some(l=>l.gx===t&&l.gy===e)&&(this.busy=!0,await this.dispatch({type:"draftPlace",gx:t,gy:e}),this.busy=!1);return}if(n.phase!=="playing"||n.gameMode==="cvcpu")return;let s=this._activeHumanUnit();if(this.mode==="facing"&&s){let o=og(s,t,e,this._allowedFacings);await this._confirmEndTurn(s,o);return}if(this.mode==="rally"){let o=this.rally.plan?.spot;o?.gx===t&&o?.gy===e?this.rally.confirm():this.rally.aim(t,e);return}let r=s&&this.targets.get(this._key(t,e));if(r){this.focused?.id===r.id?await this.commitFocused():this.focusTarget(r);return}if(this.mode==="attack"||this.mode==="skill")return;this.focusTarget(null);let a=this._otherUnitAt({gx:t,gy:e});this.bus.emit("previewUnit",{unit:a}),!(a||!s)&&(t===s.x&&e===s.y?this.selectUnitForMove(s):this.selectedUnitId===s.id&&!n.hasMoved&&this.rangeKeys.has(this._key(t,e))&&await this._dispatch({type:"move",unitId:s.id,toGx:t,toGy:e}))}async _confirmEndTurn(t,e){this.busy=!0,this._exitFacingMode(),this.highlights.clear(),this.rangeKeys=new Set,this.targets=new Map,this.mode="move";try{await this.dispatch({type:"endTurn",unitId:t.id,facing:e||t.facing})}finally{this.busy=!1}}async _dispatch(t){this.busy=!0,this.highlights.clear(),this.rangeKeys=new Set,this.targets=new Map;try{await this.dispatch(t)}finally{this.busy=!1}}_bind(){let t=this.container;t.style.cursor="grab",this._onPointerDown=this._onPointerDown.bind(this),this._onPointerMove=this._onPointerMove.bind(this),this._onPointerUp=this._onPointerUp.bind(this),this._onWheel=this._onWheel.bind(this),this._onTouchStart=this._onTouchStart.bind(this),this._onTouchMove=this._onTouchMove.bind(this),this._onTouchEnd=this._onTouchEnd.bind(this),window.addEventListener("pointerdown",this._onPointerDown),window.addEventListener("pointermove",this._onPointerMove),window.addEventListener("pointerup",this._onPointerUp),window.addEventListener("wheel",this._onWheel,{passive:!1}),t.addEventListener("touchstart",this._onTouchStart,{passive:!1}),t.addEventListener("touchmove",this._onTouchMove,{passive:!1}),t.addEventListener("touchend",this._onTouchEnd,{passive:!1}),t.addEventListener("touchcancel",this._onTouchEnd,{passive:!1})}_isUiTarget(t){let e=t&&(t.nodeType===1?t:t.parentElement);return!!(e&&e.closest("app-root, button, input, select, textarea, a"))}_onPointerDown(t){this.enabled&&t.pointerType!=="touch"&&(this._isUiTarget(t.target)||(this._downPixel={x:t.clientX,y:t.clientY},this._isTouch=!1,this._ctrlOnDown=t.ctrlKey,this._prevNdc=cn(this.container,t.clientX,t.clientY),this.container.style.cursor="grabbing"))}_onPointerMove(t){if(this.enabled&&t.pointerType!=="touch"){if(this.mode==="facing"&&!this._isPanning&&!this._isRotating){this._updateFacingFromPointer(t.clientX,t.clientY);return}this._prevNdc?this._drag(t.clientX,t.clientY,t.ctrlKey):this._hover(t)}}_hover({clientX:t,clientY:e,target:n}){this._isUiTarget(n)||(cancelAnimationFrame(this._hoverFrame),this._hoverFrame=requestAnimationFrame(()=>{let s=cn(this.container,t,e);this.pointAt(this.pickTile(s.x,s.y))}))}_drag(t,e,n){if(this._prevNdc==null)return;let s=t-this._downPixel.x,r=e-this._downPixel.y;if(!this._isPanning&&!this._isRotating&&(Math.abs(s)>rg||Math.abs(r)>rg)&&(n||this._ctrlOnDown?this._isRotating=!0:this._isPanning=!0,this.camera.disableFollow()),this._isRotating)this.camera.rotate(s,r),this._downPixel={x:t,y:e};else if(this._isPanning){let a=cn(this.container,t,e);this.camera.panFromNdc(this._prevNdc,a,(this._isTouch,1)),this._prevNdc=a}}_onPointerUp(t){this.enabled&&t.pointerType!=="touch"&&this._endDrag(t.clientX,t.clientY)}_endDrag(t,e){if(this._prevNdc!=null&&!this._isPanning&&!this._isRotating){let n=cn(this.container,t,e),s=this.pickTile(n.x,n.y);s&&this.activateTile(s.gx,s.gy)}this._prevNdc=null,this._isPanning=!1,this._isRotating=!1,this._ctrlOnDown=!1,this.container.style.cursor="grab"}_onWheel(t){this.enabled&&(this._isUiTarget(t.target)||(t.preventDefault(),this.camera.disableFollow(),this.camera.zoom(t.deltaY)))}_touchCoords(t){return t.touches&&t.touches.length>0?{x:t.touches[0].clientX,y:t.touches[0].clientY}:t.changedTouches&&t.changedTouches.length>0?{x:t.changedTouches[0].clientX,y:t.changedTouches[0].clientY}:{x:0,y:0}}_touchDistance(t){return!t||t.length<2?0:Math.hypot(t[1].clientX-t[0].clientX,t[1].clientY-t[0].clientY)}_touchAngle(t){return Math.atan2(t[1].clientY-t[0].clientY,t[1].clientX-t[0].clientX)}_normalizeAngleDelta(t){for(;t>Math.PI;)t-=2*Math.PI;for(;t<-Math.PI;)t+=2*Math.PI;return t}_beginTwoFingerTouch(t){this._pinchDist=this._touchDistance(t),this._pinchAngle=this._touchAngle(t),this._prevNdc=null,this._isPanning=!1,this._isRotating=!1}_onTouchStart(t){if(!this.enabled||this._isUiTarget(t.target))return;if(t.touches.length===2){this._beginTwoFingerTouch(t.touches);return}if(t.touches.length!==1)return;this._pinchDist=null,this._pinchAngle=null;let e=this._touchCoords(t);this._downPixel={x:e.x,y:e.y},this._isTouch=!0,this._ctrlOnDown=!1,this._prevNdc=cn(this.container,e.x,e.y)}_onTouchMove(t){if(!this.enabled||this._isUiTarget(t.target))return;if(t.touches.length===2){if(t.preventDefault(),this._pinchDist==null){this._beginTwoFingerTouch(t.touches);return}let n=this._touchDistance(t.touches),s=this._touchAngle(t.touches);if(this._pinchDist!=null&&this._pinchDist>0&&(this.camera.disableFollow(),this.camera.zoom(-(n-this._pinchDist),.15)),this._pinchAngle!=null){let r=this._normalizeAngleDelta(s-this._pinchAngle);Math.abs(r)>.001&&(this.camera.disableFollow(),this.camera.rotate(-r/nT,0))}this._pinchDist=n,this._pinchAngle=s;return}if(t.touches.length!==1)return;t.preventDefault();let e=this._touchCoords(t);if(this.mode==="facing"&&!this._isPanning&&!this._isRotating){this._updateFacingFromPointer(e.x,e.y);return}this._drag(e.x,e.y,!1)}_onTouchEnd(t){if(!this.enabled)return;if(t.touches.length===1){this._pinchDist=null,this._pinchAngle=null;let n=t.touches[0];this._downPixel={x:n.clientX,y:n.clientY},this._isTouch=!0,this._prevNdc=cn(this.container,n.clientX,n.clientY);return}if(t.touches.length<2&&(this._pinchDist=null,this._pinchAngle=null),t.touches.length>=1)return;let e=this._touchCoords(t);this._isTouch=!1,this._endDrag(e.x,e.y)}};var sT=99,md=new WeakMap;function Wi(i,t){md.has(i)||md.set(i,new Map);let e=md.get(i),n=t.map(a=>a.gy*i.w+a.gx).join();if(e.has(n))return e.get(n);let s=new Float64Array(i.w*i.h).fill(1/0),r=t.map(a=>a.gy*i.w+a.gx);for(let a of r)s[a]=0;for(let a=0;a<r.length;a++){let o=r[a],l=o%i.w,c=o/i.w|0;for(let[h,u]of[[l+1,c],[l-1,c],[l,c+1],[l,c-1]]){let f=u*i.w+h;!Ye(i,h,u)||s[f]!==1/0||(s[f]=s[o]+1,r.push(f))}}return e.size>32&&e.clear(),e.set(n,s),s}function Ts(i,t,e,n){let s=e[i.tileKey(n.gx,n.gy)];return s===1/0?sT:s/Math.max(1,In(t))}function rT(i,t,e){let{world:n}=i,s=ig(t,e,ka(i,t).filter(l=>l.target==="enemy")),r=In(t),a=vi(n,t.x,t.y,r,i.units,t),{range:o}=s;return{enemy:t,damage:s.damage*s.chance,strikes(l,c){let h=ge(l,c,t.x,t.y);return h>r+o?!1:h<=o&&Ce(n,l,c,t.x,t.y)?!0:o>1?r>0:[[1,0],[-1,0],[0,1],[0,-1]].some(([u,f])=>Ye(n,l+u,c+f)&&a.has((c+f)*n.w+l+u))}}}var lc=class{constructor(t,e,n){this.state=t,this.unit=e,this.aims=n,this.caution=ws(t)?n.caution:0,this.enemies=Zn(t,e),this.allies=Rr(t,e),this.moves=Math.max(1,In(e)),this.threats=this.enemies.map(r=>rT(t,r,e));for(let r of this.threats){let a=this.allies.filter(o=>r.strikes(o.x,o.y)).length;r.expected=r.damage/(1+Pe.crowd*a)}let s=ka(t,e);this.reach=Math.max(e.range??1,...s.filter(r=>r.target==="enemy").map(r=>r.range)),this.supportRange=Math.max(0,...s.filter(r=>r.target==="ally").map(r=>r.range)),this.growth=this._growthField(),this.center=this._centerField(),this._tiles=new Map}_growthField(){let{state:t,unit:e,aims:n}=this;if(e.level>=n.growTo)return null;let s=e.level===1?Si(t.world):Ns(t.world,e.player);return s.length?Wi(t.world,s):null}_centerField(){let{state:t,aims:e}=this,n=e.holdCenter?Si(t.world):[];if(!n.length)return null;let s=Ar(t)/Math.max(1,t.getLivingUnits().length);return this.urgency=Math.min(1,Math.max(.08,(3.5-s)/2)),Wi(t.world,n)}levelsUp(t){return!!this.growth&&this.growth[this.state.tileKey(t.gx,t.gy)]===0}danger(t,e=null,n=0){let s=this._tile(t),r=0,a=0;for(let u of s.threats)u.enemy!==e&&(r+=u.expected,a++);let o=Math.max(1,this.unit.hp+n),l=Math.min(1,Math.max(0,(r/o-.6)/.8)),c=Math.max(0,a-1-s.backers),h=Math.min(r,o)*Pe.threat+l*Pe.death+c*Pe.outnumbered;return{expected:r,cost:h*this.caution}}value(t,e=null,n=0){return this._tile(t).base-this.danger(t,e,n).cost}_tile(t){let e=this.state.tileKey(t.gx,t.gy),n=this._tiles.get(e);return n||(n={base:this._baseValue(t,e),threats:this.threats.filter(s=>s.strikes(t.gx,t.gy)),backers:this.allies.filter(s=>this._backs(s,t)).length},this._tiles.set(e,n)),n}_backs(t,e){return ge(t.x,t.y,e.gx,e.gy)<=In(t)+(t.range??1)}_baseValue(t,e){let{state:n,unit:s,growth:r,center:a}=this,o=this.aims.position(t);if(r&&(o+=this.levelsUp(t)?Pe.levelUp:-Pe.approach*Math.min(8,Ts(n,s,r,t))),a&&(o+=this.urgency*(a[e]===0?Pe.center:-Pe.center*.25*Math.min(8,Ts(n,s,a,t)))),n.powerups.has(e)&&(o+=Pe.powerup),this.enemies.length){let l=Math.min(...this.enemies.map(c=>ge(t.gx,t.gy,c.x,c.y)));o-=Pe.engage*Math.max(0,l-this.reach-this.moves)/this.moves,o+=.05*Math.min(l,this.reach)}if(this.supportRange&&this.allies.length){let l=Math.min(...this.allies.map(c=>ge(t.gx,t.gy,c.x,c.y)));o-=Pe.company*Math.max(0,l-this.supportRange)}return o}};var aT=240,oT=200,cc=class{constructor({state:t,bus:e,dispatch:n,speed:s}){Object.assign(this,{state:t,bus:e,dispatch:n,speed:s}),this.orders=new Map,this.plan=null,this._unitId=null,e.on("playingStarted",()=>this._beginTurn()),e.on("turnChanged",()=>this._beginTurn()),e.on("gameOver",()=>this.reset()),e.on("unitDied",({unit:r})=>{this.orders.get(r.player)?.members.delete(r.id)&&this._membersChanged(r.player)})}controls(){return this._unitId!=null&&this.state.getActiveUnit()?.id===this._unitId}reset(){this.orders.clear(),this.plan=null,this._unitId=null,this._changed()}begin(t){let e=this.orders.get(t),n=new Set(e?.members??this._units(t).map(s=>s.id));this.plan={player:t,spot:e?.spot??null,members:n},this._changed()}aim(t,e){!this.plan||!Ye(this.state.world,t,e)||(this.plan.spot={gx:t,gy:e},this._changed())}confirm(){let{plan:t,state:e}=this;if(!t?.spot||!t.members.size||(this.plan=null,this.orders.set(t.player,{spot:t.spot,members:t.members}),this._finishIfDone(t.player)))return;let n=e.getActiveUnit();this._follows(n)&&!e.hasMoved&&!e.hasAttacked?this._carryOut(n):this._changed()}cancelPlan(){this.plan&&(this.plan=null,this._changed())}toggle(t,e){let n=this.plan?.player===t,s=(n?this.plan:this.orders.get(t))?.members;s&&(s.delete(e)||s.add(e),n?this._changed():this._membersChanged(t))}stop(t){this.orders.delete(t)&&this._changed()}_membersChanged(t){this.orders.get(t).members.size?this._finishIfDone(t)||this._changed():this.stop(t)}_changed(){this.bus.emit("rallyChanged",{})}views(){let{gameMode:t,localPlayerNumber:e}=this.state;return[1,2].filter(n=>t==="online"?n===e:!this.state.isCPUPlayer(n)).filter(n=>this._current(n)).map(n=>this._view(n))}_current(t){return this.plan?.player===t?this.plan:this.orders.get(t)}_view(t){let{spot:e,members:n}=this._current(t),s=e&&this._area({spot:e,members:n}),r=this._units(t).map(a=>({id:a.id,class:a.class,name:a.name,joined:n.has(a.id),arrived:!!s&&n.has(a.id)&&s.holds(a)}));return{player:t,planning:this.plan?.player===t,started:this.orders.has(t),spot:e,tiles:s?.tiles??[],units:r}}_units(t){return this.state.getLivingUnitsForPlayer(t)}_follows(t){return!!t&&t.hp>0&&this.state.isHumanTurn()&&!!this.orders.get(t.player)?.members.has(t.id)}_beginTurn(){this._unitId=null;let t=this.state.getActiveUnit();this._follows(t)&&!this._finishIfDone(t.player)&&this._carryOut(t)}async _carryOut(t){let{player:e}=t,n=this.state.turnCount,s={...this.orders.get(e)},r=()=>this.controls()&&this.state.phase==="playing"&&this.state.turnCount===n;if(this._unitId=t.id,this._changed(),await this._beat(),!r())return;let a=this._step(t,s);a&&(await this.dispatch(Le(t,a.gx,a.gy)),this._finishIfDone(e),await this._beat(),!r())||(await this.dispatch(Ne(this.state,t)),r()&&(this._unitId=null,this._changed()))}_finishIfDone(t){let e=this.orders.get(t);if(!e)return!1;let{holds:n}=this._area(e);return this._units(t).some(s=>e.members.has(s.id)&&!n(s))?!1:(this.orders.delete(t),this.bus.emit("rallyDone",{player:t}),this._changed(),!0)}_area({spot:t,members:e}){let{state:n}=this,{world:s}=n,r=Wi(s,[t]),a=new Set(n.getLivingUnits().filter(u=>!e.has(u.id)).map(u=>n.tileKey(u.x,u.y))),o=[...r.keys()].filter(u=>r[u]!==1/0&&!a.has(u)).sort((u,f)=>r[u]-r[f]),l=r[o[Math.min(o.length,Math.max(1,e.size))-1]]??0,c=o.filter(u=>r[u]<=l).map(u=>({gx:u%s.w,gy:u/s.w|0}));return{field:r,tiles:c,holds:u=>{let f=r[n.tileKey(u.x,u.y)];return f<=l||f===1/0}}}_step(t,e){let{state:n}=this,{field:s,tiles:r,holds:a}=this._area(e);if(a(t))return null;let o=Pa(n,t.id),l=r.filter(p=>!o.has(n.tileKey(p.gx,p.gy))),c=Cr(n,t,l),h=c&&La(c.path,In(t),o,n.world);if(h)return h;let u=p=>s[n.tileKey(p.gx,p.gy)],[f]=Ss(n,t).sort((p,y)=>u(p)-u(y)||p.dist-y.dist);return f&&u(f)<s[n.tileKey(t.x,t.y)]?f:null}async _beat(){let t=e=>new Promise(n=>setTimeout(n,e));for(;this.speed()<=0;)await t(oT);await t(aT/this.speed())}};var lT=Symbol.for("preact-signals");function gd(){if(Es>1)Es--;else{var i,t=!1;for(function(){var s=uc;for(uc=void 0;s!==void 0;)s.S.v===s.v&&(s.S.i=s.i),s=s.o}();Oa!==void 0;){var e=Oa;for(Oa=void 0,hc++;e!==void 0;){var n=e.u;if(e.u=void 0,e.f&=-3,!(8&e.f)&&dg(e))try{e.c()}catch(s){t||(i=s,t=!0)}e=n}}if(hc=0,Es--,t)throw i}}var xe=void 0;function fc(i){var t=xe;xe=void 0;try{return i()}finally{xe=t}}var lg,Oa=void 0,Es=0,hc=0;var cg=0,uc=void 0,dc=0;function hg(i){if(xe!==void 0){var t=i.n;if(t===void 0||t.t!==xe)return t={i:0,S:i,p:xe.s,n:void 0,t:xe,e:void 0,x:void 0,r:t},xe.s!==void 0&&(xe.s.n=t),xe.s=t,i.n=t,32&xe.f&&i.S(t),t;if(t.i===-1)return t.i=0,t.n!==void 0&&(t.n.p=t.p,t.p!==void 0&&(t.p.n=t.n),t.p=xe.s,t.n=void 0,xe.s.n=t,xe.s=t),t}}function hn(i,t){this.v=i,this.i=0,this.n=void 0,this.t=void 0,this.l=0,this.W=t?.watched,this.Z=t?.unwatched,this.name=t?.name}hn.prototype.brand=lT;hn.prototype.h=function(){return!0};hn.prototype.S=function(i){var t=this,e=this.t;e!==i&&i.e===void 0&&(i.x=e,this.t=i,e!==void 0?e.e=i:fc(function(){var n;(n=t.W)==null||n.call(t)}))};hn.prototype.U=function(i){var t=this;if(this.t!==void 0){var e=i.e,n=i.x;e!==void 0&&(e.x=n,i.e=void 0),n!==void 0&&(n.e=e,i.x=void 0),i===this.t&&(this.t=n,n===void 0&&fc(function(){var s;(s=t.Z)==null||s.call(t)}))}};hn.prototype.subscribe=function(i){var t=this;return As(function(){var e=t.value;fc(function(){return i(e)})},{name:"sub"})};hn.prototype.valueOf=function(){return this.value};hn.prototype.toString=function(){return this.value+""};hn.prototype.toJSON=function(){return this.value};hn.prototype.peek=function(){var i=this;return fc(function(){return i.value})};Object.defineProperty(hn.prototype,"value",{get:function(){var i=hg(this);return i!==void 0&&(i.i=this.i),this.v},set:function(i){if(i!==this.v){if(hc>100)throw new Error("Cycle detected");(function(e){Es!==0&&hc===0&&e.l!==cg&&(e.l=cg,uc={S:e,v:e.v,i:e.i,o:uc})})(this),this.v=i,this.i++,dc++,Es++;try{for(var t=this.t;t!==void 0;t=t.x)t.t.N()}finally{gd()}}}});function ug(i,t){return new hn(i,t)}function dg(i){for(var t=i.s;t!==void 0;t=t.n)if(t.S.i!==t.i||!t.S.h()||t.S.i!==t.i)return!0;return!1}function fg(i){for(var t=i.s;t!==void 0;t=t.n){var e=t.S.n;if(e!==void 0&&(t.r=e),t.S.n=t,t.i=-1,t.n===void 0){i.s=t;break}}}function pg(i){for(var t=i.s,e=void 0;t!==void 0;){var n=t.p;t.i===-1?(t.S.U(t),n!==void 0&&(n.n=t.n),t.n!==void 0&&(t.n.p=n)):e=t,t.S.n=t.r,t.r!==void 0&&(t.r=void 0),t=n}i.s=e}function Ir(i,t){hn.call(this,void 0,t),this.x=i,this.s=void 0,this.g=dc-1,this.f=4}Ir.prototype=new hn;Ir.prototype.h=function(){if(this.f&=-3,1&this.f)return!1;if((36&this.f)==32||(this.f&=-5,this.g===dc))return!0;if(this.g=dc,this.f|=1,this.i>0&&!dg(this))return this.f&=-2,!0;var i=xe;try{fg(this),xe=this;var t=this.x();(16&this.f||this.v!==t||this.i===0)&&(this.v=t,this.f&=-17,this.i++)}catch(e){this.v=e,this.f|=16,this.i++}return xe=i,pg(this),this.f&=-2,!0};Ir.prototype.S=function(i){if(this.t===void 0){this.f|=36;for(var t=this.s;t!==void 0;t=t.n)t.S.S(t)}hn.prototype.S.call(this,i)};Ir.prototype.U=function(i){if(this.t!==void 0&&(hn.prototype.U.call(this,i),this.t===void 0)){this.f&=-33;for(var t=this.s;t!==void 0;t=t.n)t.S.U(t)}};Ir.prototype.N=function(){if(!(2&this.f)){this.f|=6;for(var i=this.t;i!==void 0;i=i.x)i.t.N()}};Object.defineProperty(Ir.prototype,"value",{get:function(){if(1&this.f)throw new Error("Cycle detected");var i=hg(this);if(this.h(),i!==void 0&&(i.i=this.i),16&this.f)throw this.v;return this.v}});function mg(i){var t=i.m;if(i.m=void 0,typeof t=="function"){Es++;var e=xe;xe=void 0;try{t()}catch(n){throw i.f&=-2,i.f|=8,yd(i),n}finally{xe=e,gd()}}}function yd(i){for(var t=i.s;t!==void 0;t=t.n)t.S.U(t);i.x=void 0,i.s=void 0,mg(i)}function cT(i){if(xe!==this)throw new Error("Out-of-order effect");pg(this),xe=i,this.f&=-2,8&this.f&&yd(this),gd()}function Lr(i,t){this.x=i,this.m=void 0,this.s=void 0,this.u=void 0,this.f=32,this.name=t?.name,lg&&lg.push(this)}Lr.prototype.c=function(){var i=this.S();try{if(8&this.f||this.x===void 0)return;var t=this.x();typeof t=="function"&&(this.m=t)}finally{i()}};Lr.prototype.S=function(){if(1&this.f)throw new Error("Cycle detected");this.f|=1,this.f&=-9,mg(this),fg(this),Es++;var i=xe;return xe=this,cT.bind(this,i)};Lr.prototype.N=function(){2&this.f||(this.f|=2,this.u=Oa,Oa=this)};Lr.prototype.d=function(){this.f|=8,1&this.f||yd(this)};Lr.prototype.dispose=function(){this.d()};function As(i,t){var e=new Lr(i,t);try{e.c()}catch(s){throw e.d(),s}var n=e.d.bind(e);return n[Symbol.dispose]=n,n}var pc=globalThis,gc=pc.ShadowRoot&&(pc.ShadyCSS===void 0||pc.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,yg=Symbol(),gg=new WeakMap,mc=class{constructor(t,e,n){if(this._$cssResult$=!0,n!==yg)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(gc&&t===void 0){let n=e!==void 0&&e.length===1;n&&(t=gg.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),n&&gg.set(e,t))}return t}toString(){return this.cssText}},_g=i=>new mc(typeof i=="string"?i:i+"",void 0,yg);var xg=(i,t)=>{if(gc)i.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let n=document.createElement("style"),s=pc.litNonce;s!==void 0&&n.setAttribute("nonce",s),n.textContent=e.cssText,i.appendChild(n)}},_d=gc?i=>i:i=>i instanceof CSSStyleSheet?(t=>{let e="";for(let n of t.cssRules)e+=n.cssText;return _g(e)})(i):i;var{is:hT,defineProperty:uT,getOwnPropertyDescriptor:dT,getOwnPropertyNames:fT,getOwnPropertySymbols:pT,getPrototypeOf:mT}=Object,yc=globalThis,vg=yc.trustedTypes,gT=vg?vg.emptyScript:"",yT=yc.reactiveElementPolyfillSupport,Na=(i,t)=>i,xd={toAttribute(i,t){switch(t){case Boolean:i=i?gT:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,t){let e=i;switch(t){case Boolean:e=i!==null;break;case Number:e=i===null?null:Number(i);break;case Object:case Array:try{e=JSON.parse(i)}catch{e=null}}return e}},Mg=(i,t)=>!hT(i,t),bg={attribute:!0,type:String,converter:xd,reflect:!1,useDefault:!1,hasChanged:Mg};Symbol.metadata??=Symbol("metadata"),yc.litPropertyMetadata??=new WeakMap;var gi=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=bg){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let n=Symbol(),s=this.getPropertyDescriptor(t,n,e);s!==void 0&&uT(this.prototype,t,s)}}static getPropertyDescriptor(t,e,n){let{get:s,set:r}=dT(this.prototype,t)??{get(){return this[e]},set(a){this[e]=a}};return{get:s,set(a){let o=s?.call(this);r?.call(this,a),this.requestUpdate(t,o,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??bg}static _$Ei(){if(this.hasOwnProperty(Na("elementProperties")))return;let t=mT(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Na("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Na("properties"))){let e=this.properties,n=[...fT(e),...pT(e)];for(let s of n)this.createProperty(s,e[s])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[n,s]of e)this.elementProperties.set(n,s)}this._$Eh=new Map;for(let[e,n]of this.elementProperties){let s=this._$Eu(e,n);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let n=new Set(t.flat(1/0).reverse());for(let s of n)e.unshift(_d(s))}else t!==void 0&&e.push(_d(t));return e}static _$Eu(t,e){let n=e.attribute;return n===!1?void 0:typeof n=="string"?n:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let n of e.keys())this.hasOwnProperty(n)&&(t.set(n,this[n]),delete this[n]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return xg(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,n){this._$AK(t,n)}_$ET(t,e){let n=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,n);if(s!==void 0&&n.reflect===!0){let r=(n.converter?.toAttribute!==void 0?n.converter:xd).toAttribute(e,n.type);this._$Em=t,r==null?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(t,e){let n=this.constructor,s=n._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let r=n.getPropertyOptions(s),a=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:xd;this._$Em=s;let o=a.fromAttribute(e,r.type);this[s]=o??this._$Ej?.get(s)??o,this._$Em=null}}requestUpdate(t,e,n,s=!1,r){if(t!==void 0){let a=this.constructor;if(s===!1&&(r=this[t]),n??=a.getPropertyOptions(t),!((n.hasChanged??Mg)(r,e)||n.useDefault&&n.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(a._$Eu(t,n))))return;this.C(t,e,n)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:n,reflect:s,wrapped:r},a){n&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,a??e??this[t]),r!==!0||a!==void 0)||(this._$AL.has(t)||(this.hasUpdated||n||(e=void 0),this._$AL.set(t,e)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,r]of this._$Ep)this[s]=r;this._$Ep=void 0}let n=this.constructor.elementProperties;if(n.size>0)for(let[s,r]of n){let{wrapped:a}=r,o=this[s];a!==!0||this._$AL.has(s)||o===void 0||this.C(s,void 0,r,o)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(n=>n.hostUpdate?.()),this.update(e)):this._$EM()}catch(n){throw t=!1,this._$EM(),n}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};gi.elementStyles=[],gi.shadowRootOptions={mode:"open"},gi[Na("elementProperties")]=new Map,gi[Na("finalized")]=new Map,yT?.({ReactiveElement:gi}),(yc.reactiveElementVersions??=[]).push("2.1.2");var bd=globalThis,wg=i=>i,_c=bd.trustedTypes,Sg=_c?_c.createPolicy("lit-html",{createHTML:i=>i}):void 0,Md="$lit$",yi=`lit$${Math.random().toFixed(9).slice(2)}$`,wd="?"+yi,_T=`<${wd}>`,Ps=document,Ba=()=>Ps.createComment(""),Ha=i=>i===null||typeof i!="object"&&typeof i!="function",Sd=Array.isArray,Pg=i=>Sd(i)||typeof i?.[Symbol.iterator]=="function",vd=`[ 	
\f\r]`,Fa=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Tg=/-->/g,Eg=/>/g,Rs=RegExp(`>|${vd}(?:([^\\s"'>=/]+)(${vd}*=${vd}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ag=/'/g,Rg=/"/g,Ig=/^(?:script|style|textarea|title)$/i,Td=i=>(t,...e)=>({_$litType$:i,strings:t,values:e}),k=Td(1),Se=Td(2),qC=Td(3),Vn=Symbol.for("lit-noChange"),ce=Symbol.for("lit-nothing"),Cg=new WeakMap,Cs=Ps.createTreeWalker(Ps,129);function Lg(i,t){if(!Sd(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return Sg!==void 0?Sg.createHTML(t):t}var Ug=(i,t)=>{let e=i.length-1,n=[],s,r=t===2?"<svg>":t===3?"<math>":"",a=Fa;for(let o=0;o<e;o++){let l=i[o],c,h,u=-1,f=0;for(;f<l.length&&(a.lastIndex=f,h=a.exec(l),h!==null);)f=a.lastIndex,a===Fa?h[1]==="!--"?a=Tg:h[1]!==void 0?a=Eg:h[2]!==void 0?(Ig.test(h[2])&&(s=RegExp("</"+h[2],"g")),a=Rs):h[3]!==void 0&&(a=Rs):a===Rs?h[0]===">"?(a=s??Fa,u=-1):h[1]===void 0?u=-2:(u=a.lastIndex-h[2].length,c=h[1],a=h[3]===void 0?Rs:h[3]==='"'?Rg:Ag):a===Rg||a===Ag?a=Rs:a===Tg||a===Eg?a=Fa:(a=Rs,s=void 0);let p=a===Rs&&i[o+1].startsWith("/>")?" ":"";r+=a===Fa?l+_T:u>=0?(n.push(c),l.slice(0,u)+Md+l.slice(u)+yi+p):l+yi+(u===-2?o:p)}return[Lg(i,r+(i[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),n]},za=class i{constructor({strings:t,_$litType$:e},n){let s;this.parts=[];let r=0,a=0,o=t.length-1,l=this.parts,[c,h]=Ug(t,e);if(this.el=i.createElement(c,n),Cs.currentNode=this.el.content,e===2||e===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(s=Cs.nextNode())!==null&&l.length<o;){if(s.nodeType===1){if(s.hasAttributes())for(let u of s.getAttributeNames())if(u.endsWith(Md)){let f=h[a++],p=s.getAttribute(u).split(yi),y=/([.?@])?(.*)/.exec(f);l.push({type:1,index:r,name:y[2],strings:p,ctor:y[1]==="."?vc:y[1]==="?"?bc:y[1]==="@"?Mc:Ls}),s.removeAttribute(u)}else u.startsWith(yi)&&(l.push({type:6,index:r}),s.removeAttribute(u));if(Ig.test(s.tagName)){let u=s.textContent.split(yi),f=u.length-1;if(f>0){s.textContent=_c?_c.emptyScript:"";for(let p=0;p<f;p++)s.append(u[p],Ba()),Cs.nextNode(),l.push({type:2,index:++r});s.append(u[f],Ba())}}}else if(s.nodeType===8)if(s.data===wd)l.push({type:2,index:r});else{let u=-1;for(;(u=s.data.indexOf(yi,u+1))!==-1;)l.push({type:7,index:r}),u+=yi.length-1}r++}}static createElement(t,e){let n=Ps.createElement("template");return n.innerHTML=t,n}};function Is(i,t,e=i,n){if(t===Vn)return t;let s=n!==void 0?e._$Co?.[n]:e._$Cl,r=Ha(t)?void 0:t._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),r===void 0?s=void 0:(s=new r(i),s._$AT(i,e,n)),n!==void 0?(e._$Co??=[])[n]=s:e._$Cl=s),s!==void 0&&(t=Is(i,s._$AS(i,t.values),s,n)),t}var xc=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:n}=this._$AD,s=(t?.creationScope??Ps).importNode(e,!0);Cs.currentNode=s;let r=Cs.nextNode(),a=0,o=0,l=n[0];for(;l!==void 0;){if(a===l.index){let c;l.type===2?c=new Ur(r,r.nextSibling,this,t):l.type===1?c=new l.ctor(r,l.name,l.strings,this,t):l.type===6&&(c=new wc(r,this,t)),this._$AV.push(c),l=n[++o]}a!==l?.index&&(r=Cs.nextNode(),a++)}return Cs.currentNode=Ps,s}p(t){let e=0;for(let n of this._$AV)n!==void 0&&(n.strings!==void 0?(n._$AI(t,n,e),e+=n.strings.length-2):n._$AI(t[e])),e++}},Ur=class i{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,n,s){this.type=2,this._$AH=ce,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=n,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=Is(this,t,e),Ha(t)?t===ce||t==null||t===""?(this._$AH!==ce&&this._$AR(),this._$AH=ce):t!==this._$AH&&t!==Vn&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Pg(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==ce&&Ha(this._$AH)?this._$AA.nextSibling.data=t:this.T(Ps.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:n}=t,s=typeof n=="number"?this._$AC(t):(n.el===void 0&&(n.el=za.createElement(Lg(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===s)this._$AH.p(e);else{let r=new xc(s,this),a=r.u(this.options);r.p(e),this.T(a),this._$AH=r}}_$AC(t){let e=Cg.get(t.strings);return e===void 0&&Cg.set(t.strings,e=new za(t)),e}k(t){Sd(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,n,s=0;for(let r of t)s===e.length?e.push(n=new i(this.O(Ba()),this.O(Ba()),this,this.options)):n=e[s],n._$AI(r),s++;s<e.length&&(this._$AR(n&&n._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let n=wg(t).nextSibling;wg(t).remove(),t=n}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},Ls=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,n,s,r){this.type=1,this._$AH=ce,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=r,n.length>2||n[0]!==""||n[1]!==""?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=ce}_$AI(t,e=this,n,s){let r=this.strings,a=!1;if(r===void 0)t=Is(this,t,e,0),a=!Ha(t)||t!==this._$AH&&t!==Vn,a&&(this._$AH=t);else{let o=t,l,c;for(t=r[0],l=0;l<r.length-1;l++)c=Is(this,o[n+l],e,l),c===Vn&&(c=this._$AH[l]),a||=!Ha(c)||c!==this._$AH[l],c===ce?t=ce:t!==ce&&(t+=(c??"")+r[l+1]),this._$AH[l]=c}a&&!s&&this.j(t)}j(t){t===ce?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},vc=class extends Ls{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===ce?void 0:t}},bc=class extends Ls{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==ce)}},Mc=class extends Ls{constructor(t,e,n,s,r){super(t,e,n,s,r),this.type=5}_$AI(t,e=this){if((t=Is(this,t,e,0)??ce)===Vn)return;let n=this._$AH,s=t===ce&&n!==ce||t.capture!==n.capture||t.once!==n.once||t.passive!==n.passive,r=t!==ce&&(n===ce||s);s&&this.element.removeEventListener(this.name,this,n),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},wc=class{constructor(t,e,n){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(t){Is(this,t)}},Dg={M:Md,P:yi,A:wd,C:1,L:Ug,R:xc,D:Pg,V:Is,I:Ur,H:Ls,N:bc,U:Mc,B:vc,F:wc},xT=bd.litHtmlPolyfillSupport;xT?.(za,Ur),(bd.litHtmlVersions??=[]).push("3.3.3");var kg=(i,t,e)=>{let n=e?.renderBefore??t,s=n._$litPart$;if(s===void 0){let r=e?.renderBefore??null;n._$litPart$=s=new Ur(t.insertBefore(Ba(),r),r,void 0,e??{})}return s._$AI(i),s};var Ed=globalThis,Ut=class extends gi{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=kg(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Vn}};Ut._$litElement$=!0,Ut.finalized=!0,Ed.litElementHydrateSupport?.({LitElement:Ut});var vT=Ed.litElementPolyfillSupport;vT?.({LitElement:Ut});(Ed.litElementVersions??=[]).push("4.2.2");var Og="tactics.story.unlocked",Ng="tactics.story.difficulty",Fg="tactics.story.stars";function Ad(){try{return JSON.parse(localStorage.getItem(Fg)||"{}")}catch{return{}}}function Bg(i,t){let e=Ad();e[i]=[...new Set([...e[i]||[],...t])];try{localStorage.setItem(Fg,JSON.stringify(e))}catch{}return e}function Hg(){try{let i=localStorage.getItem(Ng);return xi[i]?i:Qc}catch{return Qc}}function zg(i){try{localStorage.setItem(Ng,i)}catch{}return i}function Rd(){try{let i=localStorage.getItem(Og),t=Number(i);return!Number.isFinite(t)||t<0?0:Math.floor(t)}catch{return 0}}function bT(i){let t=Math.max(0,Math.floor(Number(i)||0)),e=Rd();if(t<=e)return e;try{localStorage.setItem(Og,String(t))}catch{}return t}function Vg(i){return bT((i|0)+1)}var $g="tactics.preferences",Gg={volume:.6,speed:1,chooseFacing:!1,tips:!0,seenTips:[]};function Wg(){try{return{...Gg,...JSON.parse(localStorage.getItem($g)||"{}")}}catch{return{...Gg}}}function Xg(i){try{localStorage.setItem($g,JSON.stringify(i))}catch{}return i}var ot=ug(MT());function MT(){return{screen:"mode-select",phase:"draft",gameMode:"pvp",unlockedStageIndex:0,storyDifficulty:Hg(),stars:Ad(),preferences:Wg(),currentPlayer:1,turnCount:0,maxTurns:200,turnsLeft:null,round:1,roundsLeft:null,turnOrder:[],isHumanTurn:!0,canUndo:!1,rallies:[],rallying:!1,skipping:!1,danger:!1,banner:null,log:[],cursorText:"",selectedUnit:null,previewUnit:null,actionPreview:null,skillsOpen:!1,availableSkills:[],actionState:{attackMode:!1,skillMode:!1,choosingFacing:!1,hasMoved:!1,hasAttacked:!1},draft:null,battleStart:!1,gameOver:null,menuOpen:!1,online:null,rotate:!1,editor:null,story:null}}function Rt(i){ot.value={...ot.value,...i}}function jt(i=Ut){return class extends i{_disposeEffect=null;connectedCallback(){super.connectedCallback(),this._startEffect()}disconnectedCallback(){super.disconnectedCallback(),this._disposeEffect&&(this._disposeEffect(),this._disposeEffect=null)}_startEffect(){this._disposeEffect=As(()=>{ot.value,this.requestUpdate()})}}}var qg=i=>!!i.objectives?.win?.some(t=>t.type==="survive");function Cd(i){return i.maxPlayerUnits+(i.map.units?.length??0)}function Pd(i){return Math.ceil(i.maxTurns/Cd(i))}var Yg=i=>Math.max(2,Math.round(Pd(i)*.7));function Va(i){return[{id:"clear",label:"Clear the stage"},{id:"together",label:"Bring everyone home"},{id:"healthy",label:"Finish with half your squad\u2019s health or more"},qg(i)?{id:"swift",label:"Defeat at least half of the enemies"}:{id:"swift",label:`Win in ${Yg(i)} rounds or fewer`},{id:"daring",label:"Clear it on Normal or Hard"}]}function Kg(i,t,e){let n=t.units.filter(a=>a.player===1),s=a=>n.reduce((o,l)=>o+Math.max(0,l[a]),0),r=t.getLivingUnitsForPlayer(2).length+e[2];return["clear",e[1]===0&&"together",s("hp")*2>=s("maxHp")&&"healthy",(qg(i)?e[2]*2>=r:t.round<=Yg(i))&&"swift",t.aiDifficulty!=="easy"&&"daring"].filter(Boolean)}var Zg={version:1,name:"Humble Beginnings",w:23,h:17,type:[[2,2,2,2,2,1,1,1,2,3,3,3,3,3,2,1,1,1,2,2,2,2,2],[2,2,2,2,1,1,1,1,2,3,3,3,3,3,2,1,1,1,1,2,2,2,2],[2,2,2,4,1,1,1,1,2,3,3,3,3,3,2,1,1,1,1,4,2,2,2],[2,2,2,1,1,4,4,1,1,2,7,7,7,2,1,1,4,4,1,1,2,2,2],[2,2,4,1,1,1,1,1,1,1,7,7,7,1,1,1,1,1,1,1,4,2,2],[2,4,1,1,1,1,1,1,1,4,7,7,7,2,1,1,1,1,1,1,1,4,2],[2,2,4,1,1,1,2,2,2,2,3,3,3,4,2,2,2,1,1,1,4,2,2],[2,4,4,1,1,4,1,1,2,4,3,3,3,2,2,1,1,4,1,1,4,4,2],[2,2,4,1,1,1,1,1,1,4,3,3,3,2,1,1,1,1,1,1,4,2,2],[2,4,4,1,1,1,1,1,1,2,3,3,3,4,1,1,1,1,1,1,4,4,2],[2,2,4,1,1,4,2,1,1,2,3,3,3,4,1,1,2,4,1,1,4,2,2],[2,2,2,1,1,2,4,1,1,4,3,3,3,2,1,1,4,2,1,1,2,2,2],[2,2,1,1,1,2,1,1,1,2,3,3,3,4,1,1,1,2,1,1,1,2,2],[2,1,1,1,2,2,1,1,1,4,3,3,3,2,1,1,1,2,2,1,1,1,2],[4,1,1,2,2,2,1,1,2,4,3,3,3,2,2,1,1,2,2,2,1,1,4],[2,2,1,5,5,5,5,1,2,2,3,3,3,4,2,1,6,6,6,6,1,2,2],[4,2,2,5,5,5,5,2,2,2,3,3,3,2,2,2,6,6,6,6,2,2,4]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"bandit",level:1,x:4,y:15,facing:{dx:1,dy:0}},{player:2,class:"hunter",level:1,x:5,y:15,facing:{dx:1,dy:0}},{player:2,class:"ghoul",level:1,x:4,y:16,facing:{dx:1,dy:0}},{player:2,class:"assassin",level:1,x:5,y:16,facing:{dx:1,dy:0},tag:"boss"}]};var Jg={version:1,name:"Marshland",w:23,h:17,type:[[2,2,2,4,1,1,1,1,1,1,1,2,4,3,0,3,3,1,1,4,2,2,2],[2,2,2,4,1,1,1,3,1,1,3,1,2,3,0,0,3,1,3,1,4,2,2],[2,2,4,1,1,3,3,1,1,3,1,3,3,1,3,0,0,0,0,1,1,4,2],[2,2,1,1,3,3,1,4,3,1,1,3,0,0,0,3,0,3,0,1,1,4,2],[4,4,1,3,3,1,1,3,0,0,0,0,0,3,0,0,0,3,0,3,1,1,4],[1,1,1,3,1,3,1,3,0,3,3,3,0,3,4,3,0,0,0,0,1,1,1],[1,1,1,0,0,0,0,0,0,3,3,3,0,0,3,3,1,1,0,0,0,1,1],[5,5,1,0,3,4,3,1,0,0,7,7,7,0,0,3,1,3,0,3,0,6,6],[5,5,3,0,3,3,1,3,1,0,7,7,7,3,3,4,3,1,0,0,3,6,6],[5,5,0,0,1,3,1,1,1,0,7,7,7,4,3,3,1,4,3,0,3,6,6],[5,5,0,3,3,3,3,1,3,0,0,3,0,3,4,3,3,3,0,0,3,6,6],[1,1,0,0,0,1,4,3,3,0,3,3,0,3,3,0,0,0,0,3,1,1,1],[1,1,1,3,0,0,3,1,1,0,0,3,0,3,0,0,3,3,0,1,3,1,4],[4,1,1,1,3,0,0,0,3,1,3,0,0,3,0,0,0,0,0,3,1,4,2],[2,4,1,1,1,3,0,0,4,3,1,3,0,0,0,1,3,4,3,3,1,4,2],[2,2,4,4,1,1,3,0,0,0,0,2,4,0,3,3,3,3,1,1,4,2,2],[2,2,2,4,1,1,1,1,1,0,3,3,2,2,3,1,1,1,1,4,2,2,2]],height:[[2,2,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,2,2],[2,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,2],[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,1,1],[2,2,0,1,0,0,0,0,0,1,2,2,2,1,0,0,0,0,0,0,1,2,2],[2,2,0,1,0,0,0,0,0,1,2,2,2,0,0,0,0,0,0,0,0,2,2],[2,2,1,1,0,0,0,0,0,1,2,2,2,0,0,0,0,0,0,0,0,2,2],[2,2,1,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,2,2],[1,1,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,1],[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[1,1,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,1,1],[2,1,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,1,2,2]],units:[{player:2,class:"witch",level:1,x:0,y:7,facing:{dx:1,dy:0}},{player:2,class:"shaman",level:1,x:1,y:7,facing:{dx:1,dy:0}},{player:2,class:"necromancer",level:1,x:0,y:8,facing:{dx:1,dy:0}},{player:2,class:"cannibal",level:1,x:1,y:8,facing:{dx:1,dy:0}},{player:2,class:"vampire",level:1,x:0,y:9,facing:{dx:1,dy:0}}]};var jg={version:1,name:"Ashen Woods",w:21,h:15,type:[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,5,1,1,1,1,1,1,1,1,1,1],[1,2,1,2,1,1,5,4,1,1,2,1,1,1,1,1,1,1,2,1,2],[2,1,1,1,2,1,1,2,5,1,1,1,5,2,1,4,2,1,1,1,4],[2,1,1,1,5,1,1,1,2,1,1,2,1,1,1,1,5,1,2,1,1],[2,1,1,1,2,1,1,2,1,2,2,2,1,1,1,2,1,1,1,2,2],[2,2,2,2,2,2,1,1,1,7,7,7,2,1,1,2,2,2,2,2,2],[2,2,2,2,2,2,1,1,1,7,7,7,1,1,1,2,2,2,2,2,2],[2,4,2,4,2,2,1,1,1,1,1,2,1,2,1,2,2,2,2,2,2],[2,1,1,2,1,1,1,4,4,1,1,1,1,1,2,1,1,2,1,2,4],[1,1,2,1,2,2,4,1,1,1,1,1,1,2,1,1,1,1,2,2,1],[1,1,2,1,2,1,2,2,4,2,1,1,1,1,1,1,1,1,2,1,1],[1,1,1,2,1,2,2,2,1,1,2,1,1,1,1,2,1,1,1,1,1],[1,1,1,1,1,1,1,1,6,6,6,6,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,6,6,6,6,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"hunter",level:1,x:4,y:4,facing:{dx:0,dy:1}},{player:2,class:"bandit",level:1,x:16,y:4,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:8,y:3,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:12,y:3,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:6,y:2,facing:{dx:0,dy:1}},{player:2,class:"berserker",level:3,x:10,y:1,facing:{dx:0,dy:1},tag:"boss"}]};var Qg={version:1,name:"Broken Bridge",w:19,h:15,type:[[1,1,1,1,1,1,5,1,1,1,1,1,5,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,5,1,1,1,1,1,1,1,1,1],[1,1,1,5,1,1,1,1,1,1,1,1,1,1,1,5,1,1,1],[1,1,1,1,5,1,1,1,1,1,1,1,1,1,5,1,1,1,1],[3,3,3,3,0,3,3,3,3,3,3,3,3,3,0,3,3,3,3],[3,3,3,3,0,3,3,3,3,3,3,3,3,3,0,3,3,3,3],[1,1,1,1,1,1,1,1,7,7,7,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,7,7,7,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[2,2,2,1,1,1,1,2,2,1,2,2,1,1,4,2,4,4,1],[1,1,1,2,1,1,1,1,1,1,1,2,1,1,1,1,1,1,1],[1,1,1,2,1,1,1,2,4,1,1,1,1,1,4,1,1,4,2],[1,1,1,1,4,1,4,1,2,2,1,2,1,1,1,1,2,1,1],[1,1,1,1,1,1,6,6,6,6,6,6,1,1,1,1,1,1,1],[1,1,1,1,1,1,6,6,6,6,6,6,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"lancer",level:1,x:4,y:3,facing:{dx:0,dy:1}},{player:2,class:"lancer",level:1,x:14,y:3,facing:{dx:0,dy:1}},{player:2,class:"werewolf",level:1,x:3,y:2,facing:{dx:0,dy:1}},{player:2,class:"werewolf",level:1,x:15,y:2,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:9,y:1,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:6,y:0,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:12,y:0,facing:{dx:0,dy:1}}]};var t1={version:1,name:"The Long March",w:25,h:17,type:[[1,1,1,1,1,1,1,1,1,1,5,5,5,5,5,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,5,5,5,5,5,1,1,1,1,1,1,1,1,1,1],[2,1,1,1,1,1,1,2,1,1,2,1,1,1,2,1,1,1,1,1,1,1,1,1,1],[1,2,1,1,1,1,4,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,2,2,1,1,4,1,1,1,1,1,1,2,1,1,2,1,1,2,1,1,1,1,2],[3,3,3,3,3,3,4,3,3,3,3,3,3,3,3,3,3,1,1,1,1,1,1,1,1],[1,2,1,1,1,1,2,1,1,1,1,1,1,1,1,2,1,1,1,1,2,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,2,7,7,7,1,2,2,1,2,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,2,1,1,7,7,7,1,1,1,1,4,1,1,2,2,1,1],[1,1,1,1,1,1,1,1,1,1,1,2,2,1,1,1,2,2,4,1,1,1,1,1,1],[1,1,1,2,1,1,1,1,3,3,3,3,3,3,3,3,3,3,4,3,3,3,3,3,3],[1,1,1,1,1,1,2,1,1,1,1,1,1,1,2,1,2,1,4,1,1,1,1,1,1],[1,1,1,1,1,1,2,1,1,1,1,1,1,1,1,1,1,1,1,2,1,1,1,1,1],[2,1,1,1,2,1,2,1,2,1,1,1,1,1,1,2,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,1,1],[1,1,1,1,1,1,1,1,1,1,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"ranger",level:1,x:5,y:3,facing:{dx:0,dy:1}},{player:2,class:"ranger",level:1,x:19,y:3,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:10,y:6,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:14,y:6,facing:{dx:0,dy:1}},{player:2,class:"paladin",level:1,x:12,y:2,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:8,y:2,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:16,y:2,facing:{dx:0,dy:1}}]};var e1={version:1,name:"Envoy's Road",w:23,h:15,type:[[1,1,1,1,1,1,1,1,1,5,5,5,5,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,5,5,5,5,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[2,2,2,2,2,1,1,2,1,2,1,1,1,1,1,1,1,2,2,2,2,2,2],[2,2,2,2,2,1,1,2,1,1,1,4,1,1,1,4,1,1,2,2,2,2,2],[2,2,2,2,2,1,1,1,1,1,2,2,4,1,1,1,1,1,2,2,2,2,2],[2,2,2,2,2,2,2,1,1,1,7,7,7,1,1,2,1,1,2,2,2,2,2],[2,2,2,2,2,2,1,1,4,1,7,7,7,2,1,1,1,2,2,2,2,2,2],[2,2,2,2,2,1,1,1,1,4,1,1,1,2,1,1,1,1,2,2,2,2,2],[2,2,2,2,2,2,1,1,1,2,1,1,2,1,1,1,1,4,2,2,2,2,2],[2,2,2,2,2,1,1,2,1,1,1,1,4,1,4,1,1,1,2,2,2,2,2],[2,2,2,2,2,1,1,2,1,2,1,1,1,1,1,1,1,1,2,2,2,2,2],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,1,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:1,class:"oracle",level:2,x:11,y:12,facing:{dx:0,dy:-1},tag:"envoy"},{player:2,class:"assassin",level:1,x:6,y:8,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:16,y:8,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:9,y:5,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:13,y:5,facing:{dx:0,dy:1}},{player:2,class:"lancer",level:1,x:11,y:3,facing:{dx:0,dy:1}},{player:2,class:"ninja",level:1,x:8,y:2,facing:{dx:0,dy:1}}]};var n1={version:1,name:"Warlord's Gate",w:25,h:17,type:[[1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,0,4,0,4,0,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,0,0,0,0,5,4,0,4,0,0,0,0,1,1,1,1,1,1,1],[1,1,1,1,1,1,0,0,0,4,4,4,4,4,4,4,0,0,1,1,1,1,1,1,1],[1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1],[1,1,1,1,1,1,4,4,4,4,4,0,0,0,4,4,4,4,4,1,1,1,1,1,1],[1,2,1,1,1,1,4,1,1,5,2,0,0,0,1,5,1,1,4,1,2,1,1,1,1],[1,1,1,1,1,1,4,1,1,1,0,7,7,7,2,1,1,1,4,1,1,1,1,1,1],[1,2,2,1,2,2,4,1,1,1,0,7,7,7,1,1,1,1,4,1,1,1,1,1,1],[1,1,1,1,1,1,4,1,1,1,0,0,0,0,1,2,1,1,2,2,1,1,1,1,2],[1,1,1,1,1,1,1,1,2,1,2,0,0,2,1,1,1,1,1,1,1,1,1,1,2],[1,1,1,1,1,1,2,1,1,1,0,0,0,0,1,1,1,1,1,2,1,1,1,1,1],[1,1,1,1,1,2,1,1,1,1,0,0,0,0,2,1,1,1,1,2,1,1,1,1,1],[1,2,1,1,1,2,1,1,1,1,2,0,0,0,1,2,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,2,1,2,0,0,0,1,1,2,1,2,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,2,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,1,1,2,2,2,0,0,0,2,2,2,1,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"knight",level:1,x:9,y:6,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:15,y:6,facing:{dx:0,dy:1}},{player:2,class:"lancer",level:1,x:12,y:6,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:7,y:3,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:17,y:3,facing:{dx:0,dy:1}},{player:2,class:"samurai",level:1,x:10,y:2,facing:{dx:0,dy:1}},{player:2,class:"samurai",level:1,x:14,y:2,facing:{dx:0,dy:1}},{player:2,class:"barbarian",level:3,x:12,y:1,facing:{dx:0,dy:1},tag:"boss"}]};var i1={version:1,name:"Sunken Keep",w:23,h:17,type:[[1,1,1,1,1,1,1,1,1,7,7,7,7,7,1,1,1,1,1,2,2,4,1],[1,1,1,1,1,1,1,4,2,0,0,0,0,0,2,2,1,1,1,2,4,1,1],[1,2,1,1,1,1,1,4,4,2,2,2,2,2,4,4,1,2,1,1,1,1,1],[1,1,1,1,1,2,1,2,1,1,1,0,2,1,2,1,2,1,2,1,1,2,1],[2,1,2,4,1,1,2,1,1,2,1,0,1,1,1,1,1,1,1,1,2,1,1],[4,1,1,1,1,2,1,1,3,3,3,0,3,3,3,2,2,1,1,2,1,2,1],[1,2,1,2,1,1,1,2,3,2,1,0,1,2,3,2,2,2,1,1,1,2,1],[1,1,1,2,2,2,2,2,3,1,4,0,4,2,3,1,1,2,2,2,2,1,1],[4,1,2,1,1,1,1,1,0,0,0,0,0,0,0,2,1,1,1,1,2,1,1],[1,1,1,1,2,1,1,2,3,1,4,4,4,1,3,1,1,2,1,1,1,2,1],[1,4,2,4,1,4,1,2,3,2,2,0,1,1,3,2,1,2,2,2,1,1,1],[4,4,1,1,1,1,1,1,3,3,3,0,3,3,3,1,1,1,1,2,1,1,4],[2,2,1,2,4,1,1,1,1,0,0,0,0,0,1,1,1,1,1,1,2,2,2],[1,1,1,1,1,1,1,1,1,2,2,4,4,0,2,1,1,4,2,1,1,4,4],[1,1,1,1,1,1,2,1,1,0,0,0,0,0,1,4,2,1,1,1,1,1,4],[1,1,1,1,1,1,1,1,1,6,6,6,6,6,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,6,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"paladin",level:1,x:11,y:8,facing:{dx:0,dy:1}},{player:2,class:"monk",level:1,x:10,y:8,facing:{dx:0,dy:1}},{player:2,class:"monk",level:1,x:12,y:8,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:4,y:4,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:18,y:4,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:11,y:3,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:6,y:12,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:16,y:12,facing:{dx:0,dy:1}}]};var s1={version:1,name:"Final Vigil",w:21,h:17,type:[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,2,1,2,1,5,1,1,1,1,2,1,2,1,1,2],[1,4,1,1,1,1,5,1,1,4,1,1,1,1,5,2,2,1,2,1,2],[1,1,5,1,1,4,1,4,1,1,1,1,2,1,4,1,1,1,5,1,1],[1,4,1,1,1,1,1,2,1,1,1,1,1,1,1,1,2,1,1,1,1],[1,1,2,1,1,1,1,1,1,1,5,1,1,1,2,1,1,2,1,1,1],[1,1,2,1,1,1,1,4,1,7,7,7,1,1,1,1,4,1,1,1,1],[2,1,1,5,1,2,1,2,4,7,7,7,2,2,1,1,1,5,2,1,1],[1,1,1,1,1,1,1,1,1,0,0,0,1,1,1,1,1,1,1,1,1],[1,4,1,1,1,2,2,1,1,0,0,0,1,4,1,1,1,1,1,2,2],[1,1,1,1,1,1,1,0,0,4,0,4,0,0,1,1,1,1,1,1,1],[1,1,1,1,1,4,4,0,4,0,0,0,4,0,4,4,1,1,1,1,1],[1,1,1,1,1,1,1,0,2,4,4,4,2,0,1,1,1,1,1,1,1],[1,1,1,4,4,3,3,0,0,0,0,0,0,0,3,3,4,4,1,1,1],[1,1,2,4,3,3,3,6,6,6,6,6,6,6,3,3,3,2,2,1,1],[1,2,2,3,3,3,3,6,6,6,6,6,6,6,3,3,3,3,2,2,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,1,1,0,0,0,0,0,0,0,1,1,0,0,0,0,0],[0,0,0,0,1,0,0,1,1,1,1,1,1,1,0,0,1,0,0,0,0],[0,0,0,1,0,0,0,1,1,1,1,1,1,1,0,0,0,1,0,0,0],[0,0,1,0,0,0,0,2,2,2,2,2,2,2,0,0,0,0,1,0,0]],units:[{player:2,class:"werewolf",level:1,x:3,y:8,facing:{dx:0,dy:1}},{player:2,class:"werewolf",level:1,x:17,y:8,facing:{dx:0,dy:1}},{player:2,class:"berserker",level:1,x:10,y:6,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:6,y:3,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:14,y:3,facing:{dx:0,dy:1}},{player:2,class:"ranger",level:1,x:10,y:2,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:2,y:4,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:18,y:4,facing:{dx:0,dy:1}},{player:1,class:"shaman",level:2,x:10,y:12,facing:{dx:0,dy:-1},tag:"seer"}]};var r1={version:1,name:"The Iron Throne",w:27,h:19,type:[[1,4,4,4,4,4,4,4,0,0,0,0,0,0,0,0,0,0,0,4,4,4,4,4,4,1,1],[1,1,4,4,4,4,4,4,0,2,4,4,0,0,0,4,4,2,0,4,4,4,4,4,1,1,1],[1,1,1,1,4,4,4,4,0,0,4,4,0,0,0,4,4,0,0,4,4,4,1,1,1,1,1],[1,1,1,1,1,4,4,4,0,0,0,4,0,5,0,4,4,0,0,4,4,1,1,1,1,1,1],[1,1,1,1,1,1,5,4,0,0,0,2,4,4,4,2,0,0,0,4,5,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,4,1,0,4,0,0,4,0,0,4,0,0,4,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,4,1,0,4,0,0,4,0,0,5,0,0,4,2,2,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,0,0,0,0,7,7,7,0,4,0,5,2,2,2,1,1,1,1,1],[1,1,3,3,3,3,3,3,3,0,0,4,7,7,7,0,0,4,3,3,3,3,3,3,3,1,1],[1,1,1,1,1,1,1,1,2,4,4,4,0,0,0,0,0,0,1,1,1,2,1,1,1,1,2],[1,1,2,2,1,4,2,1,2,2,2,4,0,0,0,4,0,0,2,2,1,2,1,2,1,1,2],[1,4,2,1,1,1,1,1,2,2,2,2,0,4,2,2,0,2,2,1,1,2,1,1,1,1,2],[4,2,1,1,1,1,2,1,1,1,1,1,2,0,0,0,0,0,2,1,2,1,1,1,1,1,2],[2,2,2,1,4,1,2,2,1,1,2,1,0,0,0,0,0,0,1,1,1,2,1,1,1,1,1],[2,4,2,2,1,1,1,1,1,1,2,2,0,0,0,0,2,0,1,2,4,1,1,1,1,1,1],[4,4,4,4,2,2,1,2,1,1,1,1,0,0,0,0,0,0,2,4,1,1,1,1,1,2,2],[4,4,4,4,4,2,1,1,1,1,6,6,6,6,6,6,6,0,1,1,1,1,1,2,2,2,2],[4,4,4,4,2,1,1,1,1,1,6,6,6,6,6,6,6,0,1,1,1,1,1,2,2,2,2]],height:[[0,0,0,1,1,2,2,2,0,0,0,0,0,0,0,0,0,0,0,2,2,2,1,0,0,0,0],[0,0,0,0,1,2,2,2,0,0,2,2,0,0,0,2,2,0,0,2,2,1,0,0,0,0,0],[0,0,0,0,0,1,2,2,0,0,2,2,1,1,1,2,2,0,0,2,1,0,0,0,0,0,0],[0,0,0,0,0,0,1,2,0,0,0,2,2,2,2,2,2,0,0,1,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,1,0,0,0,2,2,2,2,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[2,2,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,2],[2,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,2]],units:[{player:2,class:"knight",level:1,x:8,y:8,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:18,y:8,facing:{dx:0,dy:1}},{player:2,class:"samurai",level:1,x:11,y:7,facing:{dx:0,dy:1}},{player:2,class:"samurai",level:1,x:15,y:7,facing:{dx:0,dy:1}},{player:2,class:"paladin",level:1,x:13,y:6,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:6,y:4,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:20,y:4,facing:{dx:0,dy:1}},{player:2,class:"ranger",level:1,x:9,y:2,facing:{dx:0,dy:1}},{player:2,class:"ranger",level:1,x:17,y:2,facing:{dx:0,dy:1}},{player:2,class:"necromancer",level:3,x:13,y:3,facing:{dx:0,dy:1},tag:"boss"}]};function Sc(i){let t=[...fe];if(i?.allow?.length){let e=new Set(i.allow);t=t.filter(n=>e.has(n))}if(i?.ban?.length){let e=new Set(i.ban);t=t.filter(n=>!e.has(n))}return new Set(t)}function Us(i){return Ln.find(t=>t.id===i)||null}function Tc(i){return Ln.findIndex(t=>t.id===i)}function a1(i,t=0){let e=[];for(let n of i?.win||[])if(n.type==="eliminate")e.push("Defeat all enemies");else if(n.type==="boss")e.push("Defeat the boss");else if(n.type==="survive")e.push(t?`Survive about ${Math.ceil(n.turns/t)} rounds`:"Survive until time runs out");else if(n.type==="reach")if(n.unitTag)e.push(`Escort ${n.unitTag} to the objective`);else if(n.target==="enemyBase")e.push("Reach the enemy base");else{let s=(n.tiles||[]).length;e.push(`Reach the objective (${s} tile${s===1?"":"s"})`)}for(let n of i?.lose||[])n.type==="protect"&&e.push(`Keep ${n.tag||"VIP"} alive`);return e.length===0&&e.push("Defeat all enemies"),e}var Ln=[{id:"river-walk",name:"River Walk",description:"Draft a small squad and clear the bandits holding the western camp.",map:Zg,maxPlayerUnits:4,classPool:{allow:["knight","mage","monk","hunter","lancer","assassin","ranger","paladin"]},maxTurns:80,objectives:{win:[{type:"eliminate"}],lose:[]}},{id:"marsh-land",name:"Marsh Land",description:"Push through the wetlands and seize the enemy base before your squad falls.",map:Jg,maxPlayerUnits:3,classPool:{allow:["witch","shaman","necromancer","alchemist","ghoul","vampire","cannibal","berserker"]},maxTurns:80,objectives:{win:[{type:"reach",target:"enemyBase"}],lose:[]}},{id:"ashen-woods",name:"Ashen Woods",description:"A bandit warlord hides in the burnt forest. Cut through the trees and take his head.",map:jg,maxPlayerUnits:4,classPool:{allow:["knight","monk","lancer","hunter","assassin","samurai","werewolf","ranger"]},maxTurns:60,objectives:{win:[{type:"boss",tag:"boss"}],lose:[]}},{id:"broken-bridge",name:"Broken Bridge",description:"Two bridges are all that hold the river. Dig in and hold out until the assault breaks.",map:Qg,maxPlayerUnits:4,classPool:{allow:["knight","paladin","monk","blacksmith","mage","ranger","hunter","amazon"]},maxTurns:60,objectives:{win:[{type:"survive",turns:60}],lose:[]}},{id:"the-long-march",name:"The Long March",description:"Fight across the flooded lowlands and seize the enemy base at the far end.",map:t1,maxPlayerUnits:4,classPool:{ban:["barbarian","necromancer","vampire","cannibal","ghoul"]},maxTurns:60,objectives:{win:[{type:"reach",target:"enemyBase"}],lose:[]}},{id:"envoys-road",name:"Envoy's Road",description:"Guide the envoy up the ambushed road to the enemy base. If she falls, all is lost.",map:e1,maxPlayerUnits:3,classPool:{allow:["knight","paladin","monk","lancer","samurai","werewolf","berserker","amazon"]},maxTurns:50,objectives:{win:[{type:"reach",target:"enemyBase",unitTag:"envoy"}],lose:[{type:"protect",tag:"envoy"}]}},{id:"warlords-gate",name:"Warlord's Gate",description:"Storm the fortress gate. Slay the warlord and leave none of his guard standing.",map:n1,maxPlayerUnits:6,classPool:{allow:["knight","mage","monk","lancer","hunter","assassin","paladin","samurai","ranger","ninja"]},maxTurns:70,objectives:{win:[{type:"boss",tag:"boss"},{type:"eliminate"}],lose:[]}},{id:"sunken-keep",name:"Sunken Keep",description:"A moat rings the shrine. Break the garrison and hold the central dais.",map:i1,maxPlayerUnits:4,classPool:{allow:["mage","witch","shaman","oracle","exorcist","alchemist","ranger","hunter","assassin","ninja"]},maxTurns:60,objectives:{win:[{type:"reach",tiles:[{x:9,y:0},{x:10,y:0},{x:11,y:0},{x:12,y:0},{x:13,y:0}]}],lose:[]}},{id:"final-vigil",name:"Final Vigil",description:"The seer must complete her rite. Hold the redoubt until it is done and keep her alive.",map:s1,maxPlayerUnits:4,classPool:{allow:["knight","paladin","monk","blacksmith","berserker","barbarian","samurai","amazon","lancer"]},maxTurns:80,objectives:{win:[{type:"survive",turns:80}],lose:[{type:"protect",tag:"seer"}]}},{id:"iron-throne",name:"The Iron Throne",description:"The last army guards the necromancer king. Destroy them all and end his reign.",map:r1,maxPlayerUnits:7,classPool:{},maxTurns:100,objectives:{win:[{type:"eliminate"},{type:"boss",tag:"boss"}],lose:[]}}];var Ec=class{constructor(t){this.byUnit=new Map,this.fallen={1:0,2:0},t.on("playingStarted",()=>{this.byUnit.clear(),this.fallen={1:0,2:0}}),t.on("unitDamaged",({attacker:e,victim:n,amount:s})=>{e&&e.player!==n.player&&(this._of(e).damage+=s)}),t.on("unitHealed",({healer:e,amount:n})=>{e&&(this._of(e).healing+=n)}),t.on("unitDied",({unit:e,killer:n})=>{e.summonedBy||(this.fallen[e.player]+=1),n&&n.player!==e.player&&(this._of(n).kills+=1)})}_of(t){return this.byUnit.has(t.id)||this.byUnit.set(t.id,{damage:0,kills:0,healing:0}),this.byUnit.get(t.id)}for(t){return this.byUnit.get(t.id)??{damage:0,kills:0,healing:0}}best(t){let e=s=>{let r=this.for(s);return r.damage+r.healing+r.kills*10},n=[...t].sort((s,r)=>e(r)-e(s))[0];return n&&e(n)>0?n:null}};var UT=6,DT=.25;function o1(i,t,e){let n=new Ec(t),s=()=>i.isHumanTurn()&&!e.controls(),r=()=>i.phase==="playing"?i.getActiveUnit():null,a=d=>d?sn(i,d).map((m,x)=>({index:x,name:m.name,cost:m.cost||0,hpCost:m.hpCost||0,level:m.level||1,range:m.range||0,description:m.description||"",disabled:!!m.disabled,locked:d.level<(m.level||1),target:m.target})):[],o=()=>{let{initiativeOrder:d,currentTurnIndex:m}=i;return[...d.slice(m),...d.slice(0,m)].map(x=>i.getUnitById(x)).filter(x=>x?.hp>0).map(x=>({id:x.id,class:x.class,name:x.name,player:x.player,level:x.level,low:x.hp<=x.maxHp*DT}))},l=()=>{let d=r(),m=i.phase==="playing";Rt({phase:i.phase,gameMode:i.gameMode,currentPlayer:i.currentPlayer,turnCount:i.turnCount,maxTurns:i.settings.maxTurns,turnsLeft:m?i.settings.maxTurns-i.turnCount:null,round:i.round,roundsLeft:m?i.roundsLeft():null,turnOrder:m?o():[],isHumanTurn:m&&s(),canUndo:m&&s()&&!!i.lastMove,rallies:m?e.views():[],rallying:m&&e.controls(),selectedUnit:Gr(d),availableSkills:a(d),story:i.story&&{stageId:i.story.stageId,stageIndex:i.story.stageIndex,name:Us(i.story.stageId)?.name,objectives:Ff(i)},actionState:{attackMode:!1,skillMode:!1,choosingFacing:!1,targets:0,hasMoved:i.hasMoved,hasAttacked:i.hasAttacked}})},c=d=>!(i.gameMode==="cvcpu"||(i.gameMode==="pvcpu"||i.gameMode==="story")&&d!==1||i.gameMode==="online"&&d!==i.localPlayerNumber),h=()=>{let d=i.draft;if(!d){Rt({draft:null});return}let m=En(i),x=_=>i.units.filter(b=>b.player===_).map(b=>b.class);Rt({phase:"draft",gameMode:i.gameMode,currentPlayer:m,draft:{player:m,pickCount:ao(i),pendingClassKey:d.pendingClassKey||null,availableClasses:d.availableClasses?Array.from(d.availableClasses):[],teams:{1:x(1),2:x(2)},drafts:{1:d.order.includes(1),2:d.order.includes(2)},picksPerPlayer:i.settings.draftPicksPerPlayer,isHumanTurn:c(m)}})};for(let d of["playingStarted","turnChanged","afterEndTurn","actionResolved","initiativeChanged","unitDied","rallyChanged"])t.on(d,l);t.on("unitMoved",()=>{i.story&&l()}),t.on("unitStatsChanged",({unit:d})=>{let m=r();d===m?Rt({selectedUnit:Gr(m),availableSkills:a(m)}):d.id===ot.value.previewUnit?.id&&u(d)}),t.on("selectionChanged",({unit:d,mode:m,targets:x})=>{Rt({selectedUnit:Gr(d||r()),availableSkills:a(d||r()),skillsOpen:!1,actionState:{...ot.value.actionState,attackMode:m==="attack",skillMode:m==="skill",choosingFacing:m==="facing",targets:x??0}})});let u=d=>Rt({previewUnit:d&&{...Gr(d),skills:a(d)}});t.on("previewUnit",({unit:d})=>{(d?.id??null)!==(ot.value.previewUnit?.id??null)&&u(d)}),t.on("unitDied",({unit:d})=>{d.id===ot.value.previewUnit?.id&&u(null)}),t.on("actionPreview",({preview:d})=>Rt({actionPreview:d}));let f=null,p=()=>{let d=s()?i.currentPlayer:0;if(d&&d!==f){let m=i.gameMode==="pvp"?`Player ${d}\u2019s turn`:"Your turn";Rt({banner:{text:m,player:i.currentPlayer,id:i.turnCount}})}f=d};t.on("playingStarted",()=>{f=null,p()}),t.on("turnChanged",p),t.on("rallyDone",({player:d})=>{Rt({banner:{text:"Everyone has gathered",player:d,id:`rally-${i.turnCount}`}}),y("Everyone in the rally has gathered.")});let y=d=>Rt({log:[...ot.value.log,{id:performance.now()+Math.random(),text:d}].slice(-UT)});t.on("turnChanged",({unit:d})=>{if(!d)return;let m=i.isHumanTurn()?e.controls()?"Rally":"Your turn":"Enemy turn";y(`Round ${i.round}. ${m}: ${d.name}, ${d.hp} of ${d.maxHp} HP.`)}),t.on("unitDamaged",({victim:d,amount:m})=>y(`${d.name} takes ${m} damage. ${d.hp} HP left.`)),t.on("unitHealed",({target:d,amount:m})=>{m>0&&y(`${d.name} recovers ${m} HP.`)}),t.on("unitDied",({unit:d})=>y(`${d.name} is defeated.`)),t.on("levelUp",({unit:d})=>y(`${d.name} reaches level ${d.level}.`)),t.on("floatingText",({kind:d,gx:m,gy:x})=>{let _=d==="miss"&&i.getUnitAtTile(m,x);_&&y(`The attack misses ${_.name}.`)}),t.on("draftStarted",()=>{Rt({banner:null,log:[],skipping:!1,danger:!1,actionPreview:null,previewUnit:null}),h()}),t.on("draftPickChosen",h),t.on("draftTurnChanged",h),t.on("unitPlaced",h),t.on("draftComplete",()=>Rt({draft:null}));let g=d=>({id:d.id,class:d.class,name:d.name,level:d.level,player:d.player,hp:Math.max(0,d.hp),maxHp:d.maxHp,...n.for(d)});t.on("gameOver",({winner:d,title:m,classRecord:x,outcome:_,stageId:b})=>{let R=i.units.filter(v=>!v.summonedBy),w=n.best(d!=null?R.filter(v=>v.player===d):R),A=null,W=null;if(b){let v=Us(b),T=ot.value.stars[b]||[],O=_==="win"?Kg(v,i,n.fallen):[],j=O.length?Bg(b,O):ot.value.stars;if(Rt({stars:j}),W={stageId:b,kept:j[b]||[],fresh:O.filter(J=>!T.includes(J))},_==="win"){let J=Tc(b);Vg(J),A=Ln[J+1]?J+1:null}}y(m||"The battle is over."),Rt({phase:"gameover",actionPreview:null,previewUnit:null,banner:null,skipping:!1,gameOver:{winner:d,title:m||(d?`Player ${d} wins!`:"Draw"),rounds:i.round,best:w&&g(w),teams:[1,2].map(v=>({player:v,units:R.filter(T=>T.player===v).map(g)})),stars:W,classRecord:x||null,outcome:_||null,stageId:b||null,nextStageIndex:A}})})}var Y={startMatch:i=>{},toModeSelect:()=>{},openStorySelect:()=>{},setStoryDifficulty:i=>{},startStage:i=>{},retryStage:()=>{},nextStage:()=>{},draftPick:i=>{},attack:()=>{},skill:i=>{},openSkills:()=>{},confirmAction:()=>{},undoMove:()=>{},endTurn:()=>{},confirmFacing:()=>{},cancel:()=>{},planRally:()=>{},startRally:()=>{},toggleRallyUnit:(i,t)=>{},stopRally:i=>{},toggleDanger:()=>{},followUnit:(i,t)=>{},previewDamage:(i,t)=>{},openMenu:()=>{},closeMenu:()=>{},restart:()=>{},quit:()=>{},setPreference:(i,t)=>{},cycleSpeed:()=>{},skipTurn:()=>{},playSound:i=>{},onlineStart:i=>{},onlineHost:i=>{},onlineHostConnect:i=>{},onlineJoin:(i,t)=>{},onlineCancel:()=>{},openEditor:()=>{},closeEditor:()=>{},editorSetTool:i=>{},editorSetTileType:i=>{},editorSetHeight:i=>{},editorSetUnitPlayer:i=>{},editorSetUnitClass:i=>{},editorSetUnitLevel:i=>{},editorSetUnitFacing:i=>{},editorSetName:i=>{},editorResize:(i,t)=>{},editorNew:()=>{},editorSave:()=>{},editorLoad:i=>{},editorError:i=>{}};var l1=[{value:"auto",label:"Match difficulty"},{value:"strongest",label:"Strongest (best win rates)"},{value:"balanced",label:"Balanced (lineup mix)"},{value:"tanky",label:"Tanky (HP + VIT)"},{value:"aggressive",label:"Aggressive (STR + AGI)"},{value:"scout",label:"Scout (high AGI)"},{value:"ranged",label:"Ranged (DEX + range)"},{value:"caster",label:"Caster (INT + MP)"},{value:"random",label:"Random"},{value:"custom",label:"Custom order"}],c1=[...fe],kT={tank:["knight","berserker","werewolf","ghoul","barbarian"],melee:["samurai","assassin","ninja","bandit","lancer"],support:["paladin","monk","blacksmith","exorcist","oracle"],ranged:["ranger","amazon","hunter","alchemist","cannibal"],caster:["mage","witch","vampire","necromancer","shaman"]},Ga={tank:2,melee:2,support:1,ranged:1,caster:1},Jn=(()=>{let i={};for(let[t,e]of Object.entries(kT))for(let n of e)i[n]=t;return i})(),Dr={tank:{name:"Tank",hint:"Tough front line"},melee:{name:"Fighter",hint:"Fast, hard-hitting at close range"},support:{name:"Support",hint:"Heals and strengthens allies"},ranged:{name:"Ranged",hint:"Attacks from a distance"},caster:{name:"Caster",hint:"Powerful skills, fragile body"}};function h1(i){let t=Math.max(1,i),e=Object.keys(Ga),n=e.reduce((l,c)=>l+(Ga[c]??0),0),s={},r=0;for(let l of e){let c=Math.floor(t*(Ga[l]??0)/n);s[l]=c,r+=c}let a=t-r,o=[...e].sort((l,c)=>s[l]!==s[c]?s[l]-s[c]:(Ga[c]??0)-(Ga[l]??0));for(let l=0;a>0&&l<o.length;l++)s[o[l]]++,a--;return s}var OT={attack:Se`<path d="M5 19l3-3M6.5 14.5l3 3M9 15 19 5V4h-1L8 14z"/>`,skill:Se`<path d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>`,rally:Se`<path d="M6 21V3.5M6 4.5h12l-3.2 4 3.2 4H6"/>`,goals:Se`<path d="m4 6.8 1.7 1.7L9 5.2M12.5 7H20M4 13.8l1.7 1.7L9 12.2M12.5 14H20M12.5 19.5H17"/>`,check:Se`<path d="m5 12.5 4.5 4.5L19 7.5"/>`,end:Se`<path d="M7 4h10M7 20h10M8 4c0 5 8 5 8 8s-8 3-8 8M16 4c0 5-8 5-8 8s8 3 8 8"/>`,undo:Se`<path d="M8 5 4 9l4 4M4 9h9.5a5 5 0 0 1 0 10H11"/>`,danger:Se`<path d="M12 4 21 20H3zM12 10v4.5M12 17.2v.3"/>`,menu:Se`<path d="M5 7h14M5 12h14M5 17h14"/>`,skip:Se`<path d="m5 6 7 6-7 6zM12 6l7 6-7 6z"/>`,lock:Se`<path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>`,star:Se`<path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8z"/>`,tank:Se`<path d="m12 3 7 2.6v5.6c0 4.4-3 7.8-7 9.8-4-2-7-5.4-7-9.8V5.6z"/>`,melee:Se`<path d="M5 19l3-3M6.5 14.5l3 3M9 15 19 5V4h-1L8 14z"/>`,support:Se`<path d="M12 5v14M5 12h14"/>`,ranged:Se`<path d="M6 4c8 1 13 6 14 14M6 4l14 14M4 20 15 9M4 16v4h4"/>`,caster:Se`<path d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>`,story:Se`<path d="M5 5.5c3-1 5-1 7 .5 2-1.5 4-1.5 7-.5V19c-3-1-5-1-7 .5-2-1.5-4-1.5-7-.5zM12 6v13.5"/>`,pvp:Se`<path d="M4 4l11 11M4 4v3l9 9M20 4 9 15M20 4v3l-9 9M6 14l4 4M18 14l-4 4M4 20l3-3M20 20l-3-3"/>`,pvcpu:Se`<path d="m12 3 7 2.6v5.6c0 4.4-3 7.8-7 9.8-4-2-7-5.4-7-9.8V5.6zM9 11l2.2 2.2L15.5 9"/>`,cvcpu:Se`<path d="M2.5 12C5 7.5 8.3 5.5 12 5.5s7 2 9.5 6.5c-2.5 4.5-5.8 6.5-9.5 6.5S5 16.5 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>`,online:Se`<path d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17"/>`};function ve(i,t=""){return k`<svg class="icon ${t}" viewBox="0 0 24 24" aria-hidden="true">${OT[i]}</svg>`}var u1=[{id:"story",title:"Story",desc:"Ten stages with their own maps and goals.",start:"Open the story map"},{id:"pvcpu",title:"Player vs CPU",desc:"Draft an army and fight the computer.",start:"Start battle"},{id:"pvp",title:"Player vs Player",desc:"Two players on this device.",start:"Start battle"},{id:"online",title:"Online match",desc:"Play a friend over the internet.",start:"Connect"},{id:"cvcpu",title:"CPU vs CPU",desc:"Watch two armies fight.",start:"Start watching"}],NT=[{value:"long",label:"Normal"},{value:"short",label:"Small"}],Id=class extends jt(Ut){createRenderRoot(){return this}constructor(){super(),this.mode="story",this.form={mapMode:"long",numUnits:ae.draftPicksPerPlayer,aiDifficulty:$n,aiDraftPreference:"auto",numGames:1,moveDurationMs:ae.moveDurationMs,gridW:ae.gridW,gridH:ae.gridH,centerPlazaRadius:ae.centerPlazaRadius,maxTurns:ae.maxTurns}}_setMode(t){this.mode=t,this.requestUpdate()}_upd(t,e){this.form={...this.form,[t]:e},this.requestUpdate()}_play(){if(this.mode==="story"){Y.openStorySelect();return}let t={mode:this.mode,...this.form};this.mode==="online"?Y.onlineStart(t):Y.startMatch(t)}_number(t,e,{min:n=1,max:s=999,step:r=1}={}){return k`
      <div class="field">
        <label for="mode-${t}">${e}</label>
        <input id="mode-${t}" type="number" inputmode="numeric" .value=${String(this.form[t])} min=${n} max=${s} step=${r}
          @input=${a=>this._upd(t,Number(a.target.value))}
          @change=${a=>this._upd(t,Math.min(s,Math.max(n,Number(a.target.value))))} />
      </div>`}_select(t,e,n){return k`
      <div class="field">
        <label for="mode-${t}">${e}</label>
        <select id="mode-${t}" @change=${s=>this._upd(t,s.target.value)}>
          ${n.map(({value:s,label:r})=>k`<option value=${s} ?selected=${this.form[t]===s}>${r}</option>`)}
        </select>
      </div>`}_segments(t,e,n){return k`
      <div class="field">
        <span id="mode-${t}-label">${e}</span>
        <div class="segments" role="group" aria-labelledby="mode-${t}-label">
          ${n.map(({value:s,label:r})=>k`
            <button type="button" aria-pressed=${this.form[t]===s} @click=${()=>this._upd(t,s)}>${r}</button>`)}
        </div>
      </div>`}_settings(){if(this.mode==="story")return k`<p>Travel the road from River Walk to the Iron Throne. Each stage has five stars to earn, and you choose how strong the enemy plays.</p>`;let t=this.mode==="pvcpu"||this.mode==="cvcpu";return k`
      ${t?"":this._segments("mapMode","Map size",NT)}
      ${t?this._segments("aiDifficulty","AI difficulty",eo):""}
      ${this._number("numUnits","Units per army",{max:12})}
      ${t?this._select("aiDraftPreference","How the AI drafts",l1):""}
      ${this.mode==="cvcpu"?this._number("numGames","Matches to play"):""}
      ${zr?k`
        <details>
          <summary>Developer settings</summary>
          ${this._number("moveDurationMs","Walk time per tile (ms)",{min:0,max:5e3,step:50})}
          ${this._number("gridW","Grid width",{min:5,max:50})}
          ${this._number("gridH","Grid height",{min:5,max:50})}
          ${this._number("centerPlazaRadius","Center size",{min:.1,max:.9,step:.01})}
          ${this._number("maxTurns","Unit turns before time runs out",{min:10})}
        </details>`:""}`}render(){if(ot.value.screen!=="mode-select")return k``;let t=u1.find(e=>e.id===this.mode);return k`
      <main id="mode-select">
        <h1 class="title">Tactics</h1>
        <div class="mode-body">
          <ul class="mode-list" aria-label="Game mode">
            ${u1.map(e=>k`
              <li><button type="button" class="panel mode-card ${e.id===this.mode?"on":""}" aria-pressed=${e.id===this.mode}
                @click=${()=>this._setMode(e.id)}>
                ${ve(e.id)}<span><strong>${e.title}</strong><small>${e.desc}</small></span>
              </button></li>`)}
          </ul>
          <section class="panel mode-setup" aria-label="${t.title} setup">
            <h2 class="title">${t.title}</h2>
            <div class="mode-fields">${this._settings()}</div>
            <button type="button" class="btn btn-gold mode-start" @click=${()=>this._play()}>${t.start}</button>
          </section>
        </div>
        <footer>
          <button type="button" class="link-btn" @click=${()=>Y.openEditor()}>Open the map maker</button>
          <a href=${vr("sprites/CREDITS.txt")} target="_blank" rel="noopener">Sprite art by the Liberated Pixel Cup artists</a>
        </footer>
      </main>`}};customElements.define("mode-select-screen",Id);var Ac={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},kr=i=>(...t)=>({_$litDirective$:i,values:t}),Xi=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,n){this._$Ct=t,this._$AM=e,this._$Ci=n}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var{I:FT}=Dg,d1=i=>i;var f1=()=>document.createComment(""),Or=(i,t,e)=>{let n=i._$AA.parentNode,s=t===void 0?i._$AB:t._$AA;if(e===void 0){let r=n.insertBefore(f1(),s),a=n.insertBefore(f1(),s);e=new FT(r,a,i,i.options)}else{let r=e._$AB.nextSibling,a=e._$AM,o=a!==i;if(o){let l;e._$AQ?.(i),e._$AM=i,e._$AP!==void 0&&(l=i._$AU)!==a._$AU&&e._$AP(l)}if(r!==s||o){let l=e._$AA;for(;l!==r;){let c=d1(l).nextSibling;d1(n).insertBefore(l,s),l=c}}}return e},qi=(i,t,e=i)=>(i._$AI(t,e),i),BT={},Rc=(i,t=BT)=>i._$AH=t,p1=i=>i._$AH,Cc=i=>{i._$AR(),i._$AA.remove()};var xn=kr(class extends Xi{constructor(){super(...arguments),this.key=ce}render(i,t){return this.key=i,t}update(i,[t,e]){return t!==this.key&&(Rc(i),this.key=t),e}});var m1=(i,t,e)=>{let n=new Map;for(let s=t;s<=e;s++)n.set(i[s],s);return n},Pc=kr(class extends Xi{constructor(i){if(super(i),i.type!==Ac.CHILD)throw Error("repeat() can only be used in text expressions")}dt(i,t,e){let n;e===void 0?e=t:t!==void 0&&(n=t);let s=[],r=[],a=0;for(let o of i)s[a]=n?n(o,a):a,r[a]=e(o,a),a++;return{values:r,keys:s}}render(i,t,e){return this.dt(i,t,e).values}update(i,[t,e,n]){let s=p1(i),{values:r,keys:a}=this.dt(t,e,n);if(!Array.isArray(s))return this.ut=a,r;let o=this.ut??=[],l=[],c,h,u=0,f=s.length-1,p=0,y=r.length-1;for(;u<=f&&p<=y;)if(s[u]===null)u++;else if(s[f]===null)f--;else if(o[u]===a[p])l[p]=qi(s[u],r[p]),u++,p++;else if(o[f]===a[y])l[y]=qi(s[f],r[y]),f--,y--;else if(o[u]===a[y])l[y]=qi(s[u],r[y]),Or(i,l[y+1],s[u]),u++,y--;else if(o[f]===a[p])l[p]=qi(s[f],r[p]),Or(i,s[u],s[f]),f--,p++;else if(c===void 0&&(c=m1(a,p,y),h=m1(o,u,f)),c.has(o[u]))if(c.has(o[f])){let g=h.get(a[p]),d=g!==void 0?s[g]:null;if(d===null){let m=Or(i,s[u]);qi(m,r[p]),l[p]=m}else l[p]=qi(d,r[p]),Or(i,s[u],d),s[g]=null;p++}else Cc(s[f]),f--;else Cc(s[u]),u++;for(;p<=y;){let g=Or(i,l[y+1]);qi(g,r[p]),l[p++]=g}for(;u<=f;){let g=s[u++];g!==null&&Cc(g)}return this.ut=a,Rc(i,l),Vn}});function Ic(i){return i?.objectives?.length?i.objectives:[{text:"Defeat every enemy"},{text:"Or hold the center when the rounds run out"}]}var g1=window.matchMedia("(prefers-reduced-motion: reduce)"),Lc="cubic-bezier(0.2, 1.35, 0.4, 1)",HT="cubic-bezier(0.2, 0.8, 0.3, 1)";function Ds(i,t,e){return!i||g1.matches?null:i.animate(t,{duration:200,easing:HT,...e})}function Yi(i,t={opacity:0,scale:.97}){if(!i||g1.matches)return;let{left:e,top:n,width:s}=i.getBoundingClientRect(),r=i.cloneNode(!0);r.removeAttribute("id"),r.setAttribute("aria-hidden","true"),r.inert=!0,Object.assign(r.style,{position:"fixed",inset:"auto",left:`${e}px`,top:`${n}px`,width:`${s}px`,margin:0,transform:"none",animation:"none",pointerEvents:"none"}),document.querySelector("app-root").appendChild(r),r.animate(t,{duration:130,easing:"ease-in",fill:"forwards"}).finished.finally(()=>r.remove())}function y1(i,t){let e=new Map([...i()].map(n=>[t(n),n.getBoundingClientRect()]));return()=>{for(let n of i()){let s=e.get(t(n)),r=n.getBoundingClientRect();if(!r.width)continue;if(!s?.width){Ds(n,[{opacity:0,scale:.6},{}],{duration:240,easing:Lc});continue}let a=s.left-r.left,o=s.top-r.top;Math.abs(a)+Math.abs(o)<1||Ds(n,[{transformOrigin:"0 0",transform:`translate(${a}px, ${o}px) scale(${s.width/r.width})`},{transformOrigin:"0 0",transform:"none"}],{duration:340,easing:Lc})}}}var zT=i=>{i.target.style.visibility="hidden"},VT=i=>{i.target.style.visibility=""};function Ge(i,t=""){let e=pf[i],n=e?`--aspect:${e[0]};--cx:${e[1]};--cy:${e[2]};--head:${e[3]}`:ce,s=(Ue[i]?.name||"").charAt(0);return k`
    <span class="class-portrait ${t}" data-initial=${s}>
      ${i?k`<img class=${e?"framed":""} style=${n} src=${ff[i]||""}
        alt="" referrerpolicy="no-referrer" @error=${zT} @load=${VT} />`:""}
    </span>`}function _1({player:i,units:t}){let e=n=>n.arrived?", arrived":"";return k`
    <div class="rally-units" role="group" aria-label="Units in the rally">
      ${t.map(n=>k`
        <button type="button" class="rally-unit player-${i} ${n.arrived?"arrived":""}" aria-pressed=${n.joined}
          aria-label="${n.name}${e(n)}" title=${n.name} @click=${()=>Y.toggleRallyUnit(i,n.id)}>
          ${Ge(n.class)}<span class="rally-check">${ve("check")}</span>
        </button>`)}
    </div>`}var Ud=i=>i.units.filter(t=>t.joined).length,GT=i=>i===1?"1 unit":`${i} units`;function x1(i){let t=Ud(i),e=t?i.spot?`${GT(t)} will gather at the flag.`:"Now pick a spot on the board.":"Choose at least one unit.";return k`
    <section class="panel rally-plan" aria-label="Plan a rally">
      <p>Choose who joins. <strong role="status">${e}</strong></p>
      ${_1(i)}
    </section>`}function v1(i){return k`
    <button type="button" class="btn action" @click=${()=>Y.cancel()}>Cancel</button>
    <button type="button" class="btn btn-gold action" ?disabled=${!i.spot||!Ud(i)} @click=${()=>Y.startRally()}>
      ${ve("rally")}<span>${i.started?"Update":"Start"}<span class="wide"> rally</span></span>
    </button>`}function b1(i,t,e){let n=i.units.filter(r=>r.arrived).length,s=Ud(i);return k`
    <section class="panel rally-status" aria-label="Rally">
      <header>
        <h2 class="title">Rally <small>${n} of ${s} arrived</small></h2>
        <button type="button" class="rally-toggle" aria-expanded=${t} aria-label="Rally, ${n} of ${s} arrived. Units" @click=${e}>
          ${ve("rally")}${n}/${s}
        </button>
        <button type="button" class="btn" @click=${()=>Y.stopRally(i.player)}>Stop</button>
      </header>
      <div class="rally-more ${t?"open":""}">
        ${_1(i)}
        <p>Changes apply from each unit’s next turn.</p>
      </div>
    </section>`}function Nr(i,t,e,n){return k`
    <span class="meter-label">${i}</span>
    <span class="meter meter-${t}"><i style="transform:scaleX(${n?Math.max(0,e)/n:0})"></i></span>
    <span class="meter-value">${xn(e,k`<b class="bump">${e}</b>`)}/${n}</span>`}function Uc(i){let t=n=>({name:s,detail:r})=>k`<li class="chip chip-${n}">${s}${r?k` <small>${r}</small>`:""}</li>`,e=[...(i.buffs??[]).map(t("good")),...(i.debuffs??[]).map(t("bad"))];return e.length?k`<ul class="chips">${e}</ul>`:""}function Ki(i){return k`<span class="crest player-${i}" aria-hidden="true"></span>`}var $T=3,Dd=class extends jt(Ut){static properties={_open:{state:!0}};createRenderRoot(){return this}constructor(){super(),this._open=null,window.addEventListener("pointerdown",t=>{this._open&&!t.target.closest?.(".hud-left")&&(this._open=null)})}_toggle(t){this._open=this._open===t?null:t}willUpdate(){let t=ot.value,e=t.turnOrder.map(s=>s.id).join(),n=e!==this._lastOrder&&!!this._lastOrder&&!t.skipping;this._lastOrder=e,this._slide=n?y1(()=>this.querySelectorAll(".order-unit"),s=>s.dataset.id):null}updated(){this._slide?.(),this._slide=null;let{round:t,phase:e}=ot.value;e==="playing"&&this._lastRound&&t>this._lastRound&&Ds(this.querySelector(".hud-round strong"),[{scale:1.35},{}],{duration:420,easing:Lc}),this._lastRound=e==="playing"?t:null}_goals(t){let e=Ic(t.story),n=this._open==="goals";return k`
      <button type="button" class="panel round-btn goals-btn ${e.some(s=>s.danger)?"warning":""}" aria-label="Goals"
        aria-expanded=${n} @click=${()=>this._toggle("goals")}>${ve("goals")}</button>
      <section class="panel hud-goals ${n?"open":""}" aria-label="Goals">
        <h2 class="title">${t.story?.name??"Battle"}</h2>
        <ul>
          ${e.map(s=>k`<li class="${s.done?"done":""} ${s.danger?"warning":""}">${s.text}</li>`)}
        </ul>
      </section>`}_order(t){let e=t.roundsLeft;return k`
      <section class="panel hud-order" aria-label="Turn order">
        <ol>
          ${Pc(t.turnOrder,n=>n.id,(n,s)=>k`
            <li data-id=${n.id} class="order-unit player-${n.player} ${s===0?"now":""} ${n.low?"low":""}"
              aria-label="${n.name}, ${n.player===1?"blue":"red"}${s===0?", acting now":""}">
              ${Ge(n.class)}${Ki(n.player)}
            </li>`)}
        </ol>
        <p class="hud-round ${e<=$T?"ending":""}">
          <strong>Round ${t.round}</strong>
          <span>${e===1?k`Last<span class="wide"> round</span>`:k`${e} <span class="wide">rounds </span>left`}</span>
        </p>
      </section>`}render(){let t=ot.value;if(t.screen!=="game"||t.phase==="gameover")return k``;let e=t.phase==="playing",{speed:n}=t.preferences;return k`
      <div id="hud">
        ${e?k`
          <div class="hud-left">
            ${this._goals(t)}
            ${t.rallies.filter(s=>!s.planning).map(s=>b1(s,this._open===`rally-${s.player}`,()=>this._toggle(`rally-${s.player}`)))}
          </div>
          ${this._order(t)}`:""}
        <div class="hud-buttons">
          ${e?k`
            <button type="button" class="panel round-btn" aria-label="Game speed ${n}×. Press to change." title="Game speed (F)"
              @click=${()=>Y.cycleSpeed()}>${xn(n,k`<span class="speed pop">${n}×</span>`)}</button>`:""}
          <button type="button" class="panel round-btn" aria-label="Menu" title="Menu (Esc)"
            @click=${()=>Y.openMenu()}>${ve("menu")}</button>
        </div>
      </div>`}};customElements.define("hud-bar",Dd);var $a=class extends Xi{constructor(t){if(super(t),this.it=ce,t.type!==Ac.CHILD)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(t){if(t===ce||t==null)return this._t=void 0,this.it=t;if(t===Vn)return t;if(typeof t!="string")throw Error(this.constructor.directiveName+"() called with a non-string value");if(t===this.it)return this._t;this.it=t;let e=[t];return e.raw=e,this._t={_$litType$:this.constructor.resultType,strings:e,values:[]}}};$a.directiveName="unsafeHTML",$a.resultType=1;var Dc=kr($a);var WT=["str","agi","vit","dex","luk","int"],XT=window.matchMedia("(max-height: 520px), (max-width: 900px)"),kc=i=>k`<span class="wide">${i}</span>`,kd=class extends jt(Ut){createRenderRoot(){return this}constructor(){super(),this._showStats=!XT.matches}willUpdate(){let t=ot.value;(!t.skillsOpen||!t.isHumanTurn)&&Yi(this.querySelector(".skill-list"),{opacity:0,translate:"0 8px"})}updated(){let t=ot.value,e=t.phase==="playing"?t.selectedUnit?.id:null;e!=null&&this._unitId!=null&&e!==this._unitId&&!t.skipping&&(Ds(this.querySelector(".unit-card-portrait"),[{opacity:0,translate:"-14px 0"},{}],{duration:240}),Ds(this.querySelector(".unit-card-body"),[{opacity:0,translate:"-8px 0"},{}],{duration:240,delay:40,fill:"backwards"})),this._unitId=e}_toggleStats(){this._showStats=!this._showStats,this.requestUpdate()}_unitCard(t){return k`
      <section class="panel unit-card player-${t.player} level-${t.level}" aria-label="Active unit">
        ${Ge(t.class,"unit-card-portrait")}
        <div class="unit-card-body">
          <h2 class="title">${t.name} <small>${kc("Level ")}<span class="narrow">Lv </span>${t.level}</small></h2>
          <div class="meters">
            ${Nr("HP",t.lowHp?"low":"hp",t.hp,t.maxHp)}
            ${Nr("MP","mp",t.mp,t.maxMp)}
          </div>
          ${Uc(t)}
          <button type="button" class="link-btn card-toggle" aria-label="Stats" aria-expanded=${this._showStats} @click=${()=>this._toggleStats()}>
            ${kc(this._showStats?"Hide stats":"Show stats")}
          </button>
          ${this._showStats?k`
            <dl class="stats">
              ${WT.map(e=>k`<div><dt>${e.toUpperCase()}</dt><dd>${Dc(t.statsHtml[e])}</dd></div>`)}
              <div><dt>Range</dt><dd>${t.range??1}</dd></div>
            </dl>`:""}
        </div>
      </section>`}_skillNote(t){if(t.locked)return`Unlocks at level ${t.level}`;let e=t.hpCost?`${t.hpCost} HP`:`${t.cost} MP`;return t.disabled?`Needs ${e}`:e}_skillList(t){return k`
      <div class="panel skill-list" id="skill-list" role="group" aria-label="Skills">
        ${t.map(e=>k`
          <button type="button" class="skill" ?disabled=${e.disabled} @click=${()=>Y.skill(e.index)}>
            <span class="skill-name">${e.name}</span>
            <span class="skill-cost">${e.locked?ve("lock"):""}${this._skillNote(e)}</span>
            <span class="skill-text">${e.description}</span>
          </button>`)}
      </div>`}_action(t,e,n,s,{on:r=!1,disabled:a=!1,expanded:o}={}){return k`
      <button type="button" class="btn action ${r?"on":""}" ?disabled=${a} aria-pressed=${r}
        aria-expanded=${o??ce} aria-keyshortcuts=${n} @click=${s}>
        ${ve(t)}<span>${e}</span><kbd>${n}</kbd>
      </button>`}_actions(t){let{attackMode:e,skillMode:n,choosingFacing:s,hasAttacked:r}=t.actionState;return s?k`
        <p class="action-hint wide">Choose where to face, then confirm.</p>
        <button type="button" class="btn btn-gold action" @click=${()=>Y.confirmFacing()}>Face this way</button>`:k`
      ${this._action("attack","Attack","1",()=>e?Y.cancel():Y.attack(),{on:e,disabled:r})}
      ${this._action("skill","Skill","2",()=>n?Y.cancel():Y.openSkills(),{on:n||t.skillsOpen,disabled:r||!t.availableSkills.length,expanded:t.skillsOpen})}
      ${this._action("rally","Rally","3",()=>Y.planRally())}
      ${t.canUndo?this._action("undo",k`Undo${kc(" move")}`,"Z",()=>Y.undoMove()):""}
      ${this._action("end","End turn","E",()=>Y.endTurn())}`}_waiting(t){let e=t.gameMode==="online";return k`
      <p class="action-hint ${e?"":"wide"}">${t.rallying?`${t.selectedUnit?.name} is on the way to the rally\u2026`:e?"Waiting for your opponent\u2026":t.selectedUnit?`${t.selectedUnit.name} is acting\u2026`:"Enemy turn"}</p>
      ${e?"":k`
        <button type="button" class="btn action" ?disabled=${t.skipping} @click=${()=>Y.skipTurn()}>
          ${ve("skip")}<span>Skip${kc(t.gameMode==="cvcpu"?" turn":" to my turn")}</span>
        </button>`}`}render(){let t=ot.value;if(t.screen!=="game"||t.phase!=="playing")return k``;let e=t.selectedUnit,n=t.rallies.find(s=>s.planning);return k`
      <div id="turn-menu">
        ${e?this._unitCard(e):""}
        <div class="action-area">
          ${t.skillsOpen&&t.isHumanTurn?this._skillList(t.availableSkills):""}
          ${n?x1(n):""}
          <section class="panel action-bar" aria-label="Actions">
            ${n?v1(n):t.isHumanTurn?this._actions(t):this._waiting(t)}
          </section>
        </div>
        <button type="button" class="panel danger-btn ${t.danger?"on":""}" aria-label="Enemy range" aria-pressed=${t.danger} aria-keyshortcuts="R"
          @click=${()=>Y.toggleDanger()}>
          ${ve("danger")}<span>Enemy range</span><kbd>R</kbd>
        </button>
      </div>`}};customElements.define("turn-menu",kd);var Od=class extends jt(Ut){createRenderRoot(){return this}willUpdate(){ot.value.actionPreview||Yi(this.querySelector(".action-preview"))}updated(){let t=ot.value.actionPreview;Y.followUnit(t?.targetId??null,this.querySelector(".action-preview")),Y.previewDamage(t?.targetId??null,t?.hpAfter)}_figure(t,e){return k`<div><strong>${t}</strong><span>${e}</span></div>`}render(){let t=ot.value.actionPreview;return t?k`${xn(`${t.targetId}:${t.title}`,k`
      <section class="panel action-preview" aria-live="polite">
        <h2 class="title">${t.title}<small> on ${t.targetName}</small></h2>
        <div class="figures">
          ${t.damage?this._figure(t.damage,"damage"):""}
          ${t.hit!=null?this._figure(`${t.hit}%`,"to hit"):""}
          ${t.heal>0?this._figure(`+${t.heal}`,"HP"):""}
          ${t.damage||t.heal>0?this._figure(k`${t.hp} <i aria-label="to">→</i> ${t.hpAfter}`,"HP"):""}
        </div>
        ${t.description?k`<p>${t.description}</p>`:""}
        ${t.notes.length||t.cost||t.defeats?k`
          <ul class="chips">
            ${t.defeats?k`<li class="chip chip-gold">Defeats it</li>`:""}
            ${t.notes.map(e=>k`<li class="chip chip-${e.tone}">${e.label}</li>`)}
            ${t.cost?k`<li class="chip">${t.cost}</li>`:""}
          </ul>`:""}
        <button type="button" class="btn btn-gold" @click=${()=>Y.confirmAction()}>${t.verb}</button>
      </section>`)}`:k``}};customElements.define("action-preview",Od);var qT=[["HP","hp"],["MP","mp"],["STR","str"],["AGI","agi"],["VIT","vit"],["DEX","dex"],["LUK","luk"],["INT","int"],["Range","range"]],Nd=class extends jt(Ut){createRenderRoot(){return this}constructor(){super(),this._selected=null,this._role=null}_set(t){Object.assign(this,t),this.requestUpdate()}_confirm(t){this._selected=null,Y.draftPick(t)}_teamName(t,e){return t.gameMode==="pvp"||t.gameMode==="cvcpu"?e===1?"Blue army":"Red army":e===1?"Your army":"Enemy army"}_team(t,e,n){let s=e.teams[n],r=e.drafts[n]?Math.max(0,e.picksPerPlayer-s.length):0,a=e.pendingClassKey&&e.player===n?e.pendingClassKey:null;return k`
      <section class="draft-team player-${n} ${e.player===n?"picking":""}" aria-label="${this._teamName(t,n)}">
        <h3>${Ki(n)}${this._teamName(t,n)}</h3>
        <ul>
          ${s.map(o=>k`<li title=${Ue[o].name} aria-label=${Ue[o].name}>${Ge(o)}</li>`)}
          ${a?k`<li class="placing" aria-label="${Ue[a].name}, being placed">${Ge(a)}</li>`:""}
          ${Array.from({length:r-(a?1:0)},()=>k`<li class="empty" aria-hidden="true"></li>`)}
        </ul>
      </section>`}_teams(t,e){return k`<div class="draft-teams">${this._team(t,e,1)}${this._team(t,e,2)}</div>`}_roleTag(t){let e=Jn[t];return e?k`<span class="role role-${e}">${ve(e)}${Dr[e].name}</span>`:""}_details(t,e){let n=Ue[t],s=Dr[Jn[t]];return k`
      <section class="draft-details" aria-live="polite" aria-label="${n.name} details">
        <header>
          ${Ge(t,"draft-details-portrait")}
          <div>
            <h2 class="title">${n.name}</h2>
            ${this._roleTag(t)}
            <p>${s?.hint}</p>
          </div>
        </header>
        <dl class="stats">${qT.map(([r,a])=>k`<div><dt>${r}</dt><dd>${n[a]}</dd></div>`)}</dl>
        <ul class="draft-skills">
          ${(Mi[t]||[]).map(r=>k`
            <li><strong>${r.name}</strong> <small>${r.hpCost?`${r.hpCost} HP`:`${r.cost} MP`}, level ${r.level}</small><span>${r.description}</span></li>`)}
        </ul>
        <button type="button" class="btn btn-gold" ?disabled=${!e.isHumanTurn} @click=${()=>this._confirm(t)}>Choose ${n.name}</button>
      </section>`}_picker(t,e){let n=Object.keys(Dr).filter(l=>e.availableClasses.some(c=>Jn[c]===l)),s=n.includes(this._role)?this._role:null,r=e.availableClasses.filter(l=>!s||Jn[l]===s),a=e.availableClasses.includes(this._selected)?this._selected:r[0],o=e.isHumanTurn?`${t.gameMode==="pvp"?`${this._teamName(t,e.player)}: c`:"C"}hoose unit ${e.pickCount} of ${e.picksPerPlayer}`:"The enemy is choosing\u2026";return k`
      <main class="panel draft-panel ${e.isHumanTurn?"":"waiting"}">
        ${this._teams(t,e)}
        <div class="draft-head">
          <h1 class="title" aria-live="polite">${o}</h1>
          <div class="segments" role="group" aria-label="Show">
            <button type="button" aria-pressed=${!s} @click=${()=>this._set({_role:null})}>All</button>
            ${n.map(l=>k`<button type="button" aria-pressed=${s===l} @click=${()=>this._set({_role:l,_selected:null})}>${Dr[l].name}</button>`)}
          </div>
        </div>
        <div class="draft-body">
          <div class="draft-grid" role="group" aria-label="Classes">
            ${r.map(l=>k`
              <button type="button" class="draft-card ${l===a?"on":""}" aria-pressed=${l===a} ?disabled=${!e.isHumanTurn}
                @click=${()=>this._set({_selected:l})} @dblclick=${()=>e.isHumanTurn&&this._confirm(l)}>
                ${Ge(l)}
                <span class="draft-card-name">${Ue[l].name}</span>
                <span class="draft-card-role" title=${Dr[Jn[l]]?.name}>${ve(Jn[l])}</span>
              </button>`)}
          </div>
          ${a?xn(a,this._details(a,e)):""}
        </div>
      </main>`}_placement(t,e){let{name:n}=Ue[e.pendingClassKey];return k`
      <section class="panel draft-placement">
        ${this._teams(t,e)}
        <p role="status">${e.isHumanTurn?k`Place <strong>${n}</strong> on one of the green tiles.`:k`The enemy is placing <strong>${n}</strong>…`}</p>
      </section>`}render(){let t=ot.value,e=t.draft;return t.screen!=="game"||t.phase!=="draft"||!e?k``:e.pendingClassKey?this._placement(t,e):this._picker(t,e)}};customElements.define("draft-panel",Nd);var YT=["str","agi","vit","dex","luk","int"],Fd=class extends jt(Ut){static properties={_fullFor:{state:!0}};createRenderRoot(){return this}willUpdate(){ot.value.previewUnit||Yi(this.querySelector(".unit-preview"),{opacity:0,translate:"14px 0"})}render(){let t=ot.value,e=t.previewUnit;if(!e||t.screen!=="game"||t.phase!=="playing")return k``;let n=this._fullFor===e.id;return k`${xn(e.id,k`
      <section class="panel unit-preview player-${e.player} ${n?"full":""}" aria-label="${e.name} details">
        <header>
          ${Ge(e.class,"unit-preview-portrait")}
          <div>
            <h2 class="title">${Ki(e.player)}${e.name} <small><span class="wide">Level </span><span class="narrow">Lv </span>${e.level}</small></h2>
            <div class="meters">
              ${Nr("HP",e.lowHp?"low":"hp",e.hp,e.maxHp)}
              ${Nr("MP","mp",e.mp,e.maxMp)}
            </div>
          </div>
        </header>
        <button type="button" class="card-toggle" aria-label="Skill details" aria-expanded=${n} @click=${()=>{this._fullFor=n?null:e.id}}></button>
        ${Uc(e)}
        <dl class="stats">
          ${YT.map(s=>k`<div><dt>${s.toUpperCase()}</dt><dd>${Dc(e.statsHtml[s])}</dd></div>`)}
          <div><dt>Range</dt><dd>${e.range??1}</dd></div>
        </dl>
        <ul class="unit-preview-skills">
          ${e.skills.map(s=>k`
            <li class="${s.locked?"locked":""}">
              <strong>${s.name}</strong> ${s.locked?`(level ${s.level})`:""}
              <span>${s.description}</span>
            </li>`)}
        </ul>
      </section>`)}`}};customElements.define("unit-preview",Fd);var Bd=class extends jt(Ut){createRenderRoot(){return this}updated(){let t=ot.value.banner?.id??null;t!=null&&t!==this._seen&&Y.playSound("turn"),this._seen=t}render(){let{banner:t,phase:e,screen:n}=ot.value;return!t||e!=="playing"||n!=="game"?k``:k`${xn(t.id,k`
      <div class="turn-banner player-${t.player}" aria-hidden="true"><span>${t.text}</span></div>`)}`}};customElements.define("turn-banner",Bd);var KT=[{id:"move",when:i=>!i.actionState.hasMoved&&!i.actionState.targets,text:i=>`${i.selectedUnit.name} can walk to any blue tile. Pick one to move.`},{id:"attack",when:i=>!i.actionState.hasAttacked&&i.actionState.targets>0,text:()=>"The red tile marks an enemy in reach. Point at it to see what an attack would do, then press it."},{id:"undo",when:i=>i.canUndo,text:()=>"Changed your mind? Undo move works until this unit attacks or uses a skill."},{id:"range",when:i=>i.turnCount>6,text:()=>"Enemy range shows every tile the enemies could strike next. Stay out of it, or go in together."},{id:"level",when:i=>i.turnCount>10&&i.selectedUnit.level===1&&i.gameMode!=="story",text:()=>"End a turn on the sandstone tiles in the center to reach level 2, then on the enemy base for level 3."},{id:"angle",when:i=>i.turnCount>14,text:()=>"Hits from the side or from behind do more damage. Try to get around an enemy."}],Hd=class extends jt(Ut){createRenderRoot(){return this}_dismiss(t){Yi(this.querySelector(".tip"),{opacity:0,translate:"0 10px"}),Y.setPreference("seenTips",[...ot.value.preferences.seenTips,t])}render(){let t=ot.value,{tips:e,seenTips:n}=t.preferences,r=e&&t.screen==="game"&&t.phase==="playing"&&t.isHumanTurn&&t.selectedUnit&&!t.actionPreview&&!t.skillsOpen&&!t.actionState.choosingFacing&&!t.rallies.some(a=>a.planning)&&KT.find(a=>!n.includes(a.id)&&a.when(t));return r?k`${xn(r.id,k`
      <aside class="panel tip" aria-label="Tip">
        <p>${r.text(t)}</p>
        <div>
          <button type="button" class="link-btn" @click=${()=>Y.setPreference("tips",!1)}>Turn off tips</button>
          <button type="button" class="btn" @click=${()=>this._dismiss(r.id)}>Got it</button>
        </div>
      </aside>`)}`:k``}};customElements.define("game-tips",Hd);var E1=[["Arrow keys","Move the cursor"],["Enter","Walk, attack or confirm"],["1","Attack"],["2","Skills"],["3","Rally units"],["Z","Undo move"],["E","End turn"],["R","Show enemy range"],["C","Back to the active unit"],["+ and \u2212","Zoom"],["Q and W","Rotate the board"],["F","Change game speed"],["Esc","Cancel, or open the menu"]],M1={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]},w1=.82,S1=120,T1=60,Oc=class{constructor({input:t,state:e,view:n,camera:s,actions:r,isPlaying:a,describe:o}){Object.assign(this,{input:t,state:e,view:n,camera:s,actions:r,isPlaying:a,describe:o}),this._point=new C,window.addEventListener("keydown",l=>this._onKey(l))}_onKey(t){if(t.ctrlKey||t.metaKey||t.altKey||!this.isPlaying())return;let e=document.activeElement;if(e?.closest?.("input, select, textarea, dialog"))return;let n=!!e?.closest?.("button, a");if(M1[t.key])n&&e.blur(),this._step(...M1[t.key]);else if((t.key==="Enter"||t.key===" ")&&!n)this._press();else if(!this._shortcut(t.key))return;t.preventDefault()}_shortcut(t){let{actions:e,camera:n}=this,s=this.state.phase==="playing"?this.state.getActiveUnit():null;switch(t.toLowerCase()){case"1":return e.attack(),this._toNearestTarget(),!0;case"2":return e.openSkills(),!0;case"3":return e.planRally(),!0;case"z":return e.undoMove(),!0;case"e":return e.endTurn(),!0;case"r":return e.toggleDanger(),!0;case"f":return e.cycleSpeed(),!0;case"c":return s&&(n.centerOn(s.x,s.y),this._moveTo(s.x,s.y)),!0;case"+":case"=":return n.zoom(-S1),!0;case"-":return n.zoom(S1),!0;case"q":return n.rotate(T1,0),!0;case"w":return n.rotate(-T1,0),!0;case"escape":return this.input.cancel()||e.openMenu(),!0;default:return!1}}_press(){this.input.mode==="facing"?this.input.confirmFacing():this.input.cursor&&this.input.activateTile(this.input.cursor.gx,this.input.cursor.gy)}_step(t,e){let n=this.view.camera.matrixWorld.elements,s=Math.abs(n[0])>=Math.abs(n[2])?[Math.sign(n[0]),0]:[0,Math.sign(n[2])],r=[-n[8],-n[10]],a=s[0]?[0,Math.sign(r[1])||1]:[Math.sign(r[0])||1,0],o=t*s[0]+e*a[0],l=t*s[1]+e*a[1],c=this.state.phase==="playing"?this.state.getActiveUnit():null;if(this.input.mode==="facing"&&c){this.input.turnToward(c.x+o,c.y+l);return}let h=this.input.cursor??this._start(c),{w:u,h:f}=this.state.world;this._moveTo(Math.min(u-1,Math.max(0,h.gx+o)),Math.min(f-1,Math.max(0,h.gy+l)))}_start(t){if(t)return{gx:t.x,gy:t.y};let[e]=this.state.draft?.placementTiles??[];return e??{gx:this.state.world.w>>1,gy:this.state.world.h>>1}}_toNearestTarget(){let t=this.state.getActiveUnit(),[e]=[...this.input.targets.values()].sort((n,s)=>Math.abs(n.x-t.x)+Math.abs(n.y-t.y)-Math.abs(s.x-t.x)-Math.abs(s.y-t.y));e&&this._moveTo(e.x,e.y)}_moveTo(t,e){this.input.pointAt({gx:t,gy:e}),this.describe({gx:t,gy:e});let n=this.view.worldPos(t,e,this._point).project(this.view.camera);(Math.abs(n.x)>w1||Math.abs(n.y)>w1)&&this.camera.centerOn(t,e)}};var ZT=window.matchMedia("(hover: hover) and (pointer: fine)"),zd=class extends jt(Ut){createRenderRoot(){return this}constructor(){super(),this._leaving=null}updated(){let t=this.querySelector("dialog"),e=ot.value.menuOpen;e&&!t.open?(this._leaving=null,t.showModal()):!e&&t.open&&t.close()}_leave(t){if(this._leaving!==t){this._leaving=t,this.requestUpdate();return}this._leaving=null,Y[t]()}render(){let t=ot.value,e=t.preferences,n=t.gameMode==="online",s=r=>a=>Y.setPreference(r,a.target.type==="checkbox"?a.target.checked:Number(a.target.value));return k`
      <dialog class="panel match-menu" aria-labelledby="match-menu-title" @close=${()=>Y.closeMenu()}>
        <h2 class="title" id="match-menu-title">${n?"Menu":"Paused"}</h2>
        <div class="match-menu-actions">
          <button type="button" class="btn btn-gold" @click=${()=>Y.closeMenu()}>Resume</button>
          ${n?"":k`
            <button type="button" class="btn" @click=${()=>this._leave("restart")}>${this._leaving==="restart"?"Restart now?":"Restart"}</button>`}
          <button type="button" class="btn btn-danger" @click=${()=>this._leave("quit")}>${this._leaving==="quit"?"Quit now?":"Quit battle"}</button>
        </div>
        <div class="match-menu-settings">
          <label for="pref-volume">Sound volume</label>
          <input id="pref-volume" type="range" min="0" max="1" step="0.1" .value=${String(e.volume)}
            @change=${r=>{s("volume")(r),Y.playSound("select")}} />
          <span id="pref-speed">Game speed</span>
          <div class="segments" role="group" aria-labelledby="pref-speed">
            ${[1,2].map(r=>k`
              <button type="button" aria-pressed=${e.speed===r} @click=${()=>Y.setPreference("speed",r)}>${r}×</button>`)}
          </div>
          <label for="pref-facing">Choose facing at the end of each turn</label>
          <input id="pref-facing" type="checkbox" .checked=${e.chooseFacing} @change=${s("chooseFacing")} />
          <label for="pref-tips">Show tips</label>
          <input id="pref-tips" type="checkbox" .checked=${e.tips} @change=${s("tips")} />
        </div>
        ${ZT.matches?k`
          <details>
            <summary>Keyboard shortcuts</summary>
            <dl class="shortcuts">${E1.map(([r,a])=>k`<div><dt>${r}</dt><dd>${a}</dd></div>`)}</dl>
          </details>`:""}
      </dialog>`}};customElements.define("match-menu",zd);var Vd=class extends jt(Ut){createRenderRoot(){return this}render(){let{log:t,cursorText:e}=ot.value;return k`
      <div class="sr-only" role="log" aria-label="Battle log">
        ${Pc(t,n=>n.id,n=>k`<p>${n.text}</p>`)}
      </div>
      <div class="sr-only" role="status">${e}</div>`}};customElements.define("game-announcer",Vd);function Nc(i,t,e=[]){return k`
    <span class="stars" role="img" aria-label="${t.length} of ${i.length} stars">
      ${i.map(({id:n},s)=>ve("star",`${t.includes(n)?"kept":""} ${e.includes(n)?`fresh fresh-${s}`:""}`))}
    </span>`}function Fc(i,t,e=[]){return k`
    <ul class="star-goals">
      ${i.map(({id:n,label:s})=>k`
        <li class="${t.includes(n)?"kept":""}">${ve("star",t.includes(n)?"kept":"")}
          <span>${s}${e.includes(n)?k` <strong>New</strong>`:""}</span></li>`)}
    </ul>`}var A1=[["battles","Battles"],["kills","Kills"],["deaths","Deaths"],["wins","Wins"],["losses","Losses"],["winRate","Win %"],["lossRate","Loss %"]],Gd=class extends jt(Ut){createRenderRoot(){return this}_best(t){let e=[[t.damage,"damage dealt"],[t.kills,t.kills===1?"defeat":"defeats"],[t.healing,"HP healed"]].filter(([n])=>n>0);return k`
      <section class="panel best-unit player-${t.player}" aria-label="Best unit">
        ${Ge(t.class,"best-unit-portrait")}
        <div>
          <p>Best unit</p>
          <h2 class="title">${t.name} <small>Level ${t.level}</small></h2>
          <ul class="figures">${e.map(([n,s])=>k`<li><strong>${n}</strong><span>${s}</span></li>`)}</ul>
        </div>
      </section>`}_team(t,{player:e,units:n}){return k`
      <table class="panel results player-${e}">
        <caption>${Ki(e)}${e===1?"Blue army":"Red army"}${t.winner===e?k` <strong>Winner</strong>`:""}</caption>
        <thead><tr><th scope="col">Unit</th><th scope="col">HP</th><th scope="col">Damage</th><th scope="col">Defeats</th><th scope="col">Healing</th></tr></thead>
        <tbody>
          ${n.map(s=>k`
            <tr class="${s.hp>0?"":"fallen"}">
              <th scope="row">${Ge(s.class)}<span>${s.name}<small>Level ${s.level}</small></span></th>
              <td>${s.hp>0?`${s.hp}/${s.maxHp}`:"Fallen"}</td><td>${s.damage}</td><td>${s.kills}</td><td>${s.healing}</td>
            </tr>`)}
        </tbody>
      </table>`}_classRecord(t){return k`
      <details class="panel class-record">
        <summary>Class record</summary>
        <table>
          <thead><tr><th scope="col">Class</th>${A1.map(([,e])=>k`<th scope="col">${e}</th>`)}</tr></thead>
          <tbody>${t.map(e=>k`<tr><th scope="row">${e.class}</th>${A1.map(([n])=>k`<td>${e[n]}</td>`)}</tr>`)}</tbody>
        </table>
      </details>`}_buttons(t){let e=t.nextStageIndex!=null;return k`
      <nav class="game-over-actions" aria-label="What next">
        ${e?k`<button type="button" class="btn btn-gold" @click=${()=>Y.nextStage()}>Next stage</button>`:""}
        ${ot.value.gameMode!=="online"?k`<button type="button" class="btn ${e?"":"btn-gold"}" @click=${()=>Y.restart()}>${t.outcome?"Try again":"Play again"}</button>`:""}
        ${t.outcome?k`<button type="button" class="btn" @click=${()=>Y.openStorySelect()}>Story map</button>`:""}
        <button type="button" class="btn" @click=${()=>Y.toModeSelect()}>Main menu</button>
      </nav>`}render(){let t=ot.value.gameOver;if(!t)return k``;let e=t.stars&&Us(t.stars.stageId),n=e&&Va(e);return k`
      <main id="game-over" class="${t.outcome?`story-${t.outcome}`:""}">
        <h1 class="title">${t.title}</h1>
        <p class="game-over-rounds">Decided in round ${t.rounds}</p>
        ${n?k`${Nc(n,t.stars.kept,t.stars.fresh)}`:""}
        <div class="game-over-top">
          ${t.best?this._best(t.best):""}
          ${n?k`<section class="panel star-panel" aria-label="Stage stars">${Fc(n,t.stars.kept,t.stars.fresh)}</section>`:""}
        </div>
        ${this._buttons(t)}
        <div class="game-over-teams">${t.teams.map(s=>this._team(t,s))}</div>
        ${t.classRecord?this._classRecord(t.classRecord):""}
      </main>`}};customElements.define("game-over-screen",Gd);var $d=class extends jt(Ut){createRenderRoot(){return this}render(){return ot.value.battleStart?k`<div class="battle-start" role="status"><span class="title">Battle start</span>
      <ul>${Ic(ot.value.story).map(t=>k`<li>${t.text}</li>`)}</ul></div>`:k``}};customElements.define("battle-start",$d);var R1="game-frame",JT=600,C1=document.documentElement,P1=window.matchMedia("(hover: none) and (pointer: coarse)").matches,Wd=typeof window.screen.orientation?.lock=="function",Bc=P1&&!!document.fullscreenEnabled,Fr=!1;function I1(){let{width:i,height:t}=window.screen;if(window.parent!==window||Wd||!P1||Math.min(i,t)>=JT)return!1;let e=document.createElement("iframe"),n=new URL(window.location.href);return n.searchParams.set("framed",""),Object.assign(e,{id:R1,title:document.title,src:n.href}),document.body.replaceChildren(e),!0}function L1(){let i=window.frameElement?.id===R1?window.frameElement:null,t=i&&window.parent.matchMedia("(orientation: portrait)"),e=()=>{let n=Fr&&t.matches;i.classList.toggle("sideways",n),C1.classList.toggle("sideways",n)};t?.addEventListener("change",e),As(()=>{let n=ot.value.screen==="game";n!==Fr&&(Fr=n,i?e():Fr?Wa():U1())})}async function Wa(){if(!(!Bc||!Fr)){try{document.fullscreenElement||await C1.requestFullscreen({navigationUI:"hide"})}catch{window.addEventListener("pointerup",Wa,{once:!0});return}Fr?Wd&&window.screen.orientation.lock("landscape").catch(()=>{}):U1()}}function U1(){window.removeEventListener("pointerup",Wa),document.fullscreenElement&&(Wd&&window.screen.orientation.unlock(),document.exitFullscreen().catch(()=>{}))}var Xd=class extends jt(Ut){createRenderRoot(){return this}render(){return ot.value.screen!=="game"?k``:k`
      <div id="rotate-overlay" role="status">
        <div class="rotate-overlay-icon" aria-hidden="true">↻</div>
        <p>${Bc?"The board needs the wider screen.":"Turn your phone sideways. The board needs the wider screen."}</p>
        ${Bc?k`<button type="button" class="btn btn-gold" @click=${Wa}>Play full screen</button>`:""}
      </div>
    `}};customElements.define("rotate-overlay",Xd);var qd=class extends jt(Ut){createRenderRoot(){return this}constructor(){super(),this._name="",this._reply="",this._offerIn=""}_upd(t,e){this[t]=e,this.requestUpdate()}async _copy(t){try{navigator.clipboard&&t&&await navigator.clipboard.writeText(t)}catch{}}render(){let t=ot.value.online;if(!t)return k``;let e=t.view||"menu";return k`
      <div id="online-connect-overlay" class="online-connect-overlay">
        <div class="online-connect-inner">
          <h2 class="online-connect-title">Online Match</h2>
          ${t.error?k`<p class="online-error">${t.error}</p>`:""}
          ${this._renderView(t,e)}
        </div>
      </div>`}_renderView(t,e){return e==="hosting"?this._renderHosting(t):e==="joining"?this._renderJoining():e==="joined"?this._renderJoined(t):this._renderMenu()}_renderMenu(){return k`
      <label for="online-player-name">Your name</label>
      <input id="online-player-name" type="text" .value=${this._name}
        placeholder="Enter your name"
        @input=${t=>this._upd("_name",t.target.value)} />
      <div class="online-connect-actions">
        <button type="button" @click=${()=>Y.onlineHost(this._name)}>Host game</button>
        <button type="button" @click=${()=>this._goJoin()}>Join game</button>
        <button type="button" @click=${()=>Y.onlineCancel()}>Cancel</button>
      </div>`}_goJoin(){ot.value={...ot.value,online:{view:"joining",error:""}}}_renderHosting(t){return k`
      <div class="online-section">
        <p class="online-instruction">1. Send this invite code to your opponent.</p>
        <textarea readonly .value=${t.offer||""}></textarea>
        <button type="button" @click=${()=>this._copy(t.offer)}>Copy invite code</button>
      </div>
      <div class="online-section">
        <p class="online-instruction">2. Paste their reply code and connect.</p>
        <textarea placeholder="Paste reply code here" .value=${this._reply}
          @input=${e=>this._upd("_reply",e.target.value)}></textarea>
        <button type="button" @click=${()=>Y.onlineHostConnect(this._reply)}>Connect</button>
        ${t.waiting?k`<p class="online-waiting">Connecting…</p>`:""}
      </div>
      <div class="online-connect-actions">
        <button type="button" @click=${()=>Y.onlineCancel()}>Cancel</button>
      </div>`}_renderJoining(){return k`
      <div class="online-section">
        <p class="online-instruction">Paste the invite code from the host.</p>
        <textarea placeholder="Paste invite code here" .value=${this._offerIn}
          @input=${t=>this._upd("_offerIn",t.target.value)}></textarea>
        <button type="button" @click=${()=>Y.onlineJoin(this._offerIn,this._name)}>Generate reply code</button>
      </div>
      <div class="online-connect-actions">
        <button type="button" @click=${()=>Y.onlineCancel()}>Cancel</button>
      </div>`}_renderJoined(t){return k`
      <div class="online-section" id="online-join-answer-section">
        <p class="online-instruction">Send this reply code back to the host.</p>
        <textarea readonly .value=${t.answer||""}></textarea>
        <button type="button" @click=${()=>this._copy(t.answer)}>Copy reply code</button>
        <p class="online-waiting">Waiting for the host to connect…</p>
      </div>
      <div class="online-connect-actions">
        <button type="button" @click=${()=>Y.onlineCancel()}>Cancel</button>
      </div>`}};customElements.define("online-connect",qd);var jT=[{id:et.GRASS,label:"Grass"},{id:et.PATH,label:"Path"},{id:et.TREE,label:"Tree"},{id:et.WATER,label:"Water"},{id:et.ROCK,label:"Rock"},{id:et.BASE_BOTTOM,label:"Base P1"},{id:et.BASE_TOP,label:"Base P2"},{id:et.CENTER,label:"Center"}],QT=[{label:"North",glyph:"\u2191",facing:{dx:0,dy:-1}},{label:"East",glyph:"\u2192",facing:{dx:1,dy:0}},{label:"South",glyph:"\u2193",facing:{dx:0,dy:1}},{label:"West",glyph:"\u2190",facing:{dx:-1,dy:0}}];function tE(i){return`#${(i>>>0).toString(16).padStart(6,"0")}`}var Yd=class extends jt(Ut){createRenderRoot(){return this}_ed(){return ot.value.editor||{}}_download(){Y.editorSave()}_onFile(t){let e=t.target.files&&t.target.files[0];if(t.target.value="",!e)return;let n=new FileReader;n.onload=()=>{try{let s=JSON.parse(String(n.result));Y.editorLoad(s)}catch(s){Y.editorError(s.message||"Failed to load map.")}},n.readAsText(e)}render(){if(ot.value.screen!=="editor")return k``;let t=this._ed(),e=t.tool||"terrain",n=t.tileType!=null?t.tileType:et.PATH,s=t.height!=null?t.height:1,r=t.unitPlayer||1,a=t.unitClass||"knight",o=t.unitLevel||1,l=t.unitFacing||(r===1?{dx:0,dy:-1}:{dx:0,dy:1}),c=t.w||35,h=t.h||25;return k`
      <aside id="map-editor-panel" aria-label="Map editor">
        <header class="me-header">
          <h2 class="me-title">Map Maker</h2>
          <button type="button" class="me-btn me-btn-ghost" @click=${()=>Y.closeEditor()}>Back</button>
        </header>

        <div class="me-field">
          <label for="me-name">Map name</label>
          <input id="me-name" type="text" .value=${t.mapName||"Untitled"}
            @input=${u=>Y.editorSetName(u.target.value)} />
        </div>

        <div class="me-row">
          <div class="me-field me-field-half">
            <label for="me-w">Width</label>
            <input id="me-w" type="number" min="5" max="50" .value=${String(c)}
              @change=${u=>Y.editorResize(Number(u.target.value),h)} />
          </div>
          <div class="me-field me-field-half">
            <label for="me-h">Height</label>
            <input id="me-h" type="number" min="5" max="50" .value=${String(h)}
              @change=${u=>Y.editorResize(c,Number(u.target.value))} />
          </div>
        </div>

        <section class="me-section">
          <h3 class="me-section-title">Terrain</h3>
          <div class="me-swatches" role="group" aria-label="Tile type">
            ${jT.map(u=>k`
              <button type="button"
                class="me-swatch ${e==="terrain"&&n===u.id?"selected":""}"
                title=${u.label}
                style="--swatch:${tE(cf[u.id])}"
                @click=${()=>Y.editorSetTileType(u.id)}>
                <span class="me-swatch-chip"></span>
                <span class="me-swatch-label">${u.label}</span>
              </button>
            `)}
          </div>
          <div class="me-field">
            <label>Height</label>
            <div class="me-height-row" role="group" aria-label="Tile height">
              ${[0,1,2].map(u=>k`
                <button type="button"
                  class="me-btn me-height-btn ${s===u?"selected":""}"
                  @click=${()=>Y.editorSetHeight(u)}>${u}</button>
              `)}
            </div>
          </div>
        </section>

        <section class="me-section">
          <h3 class="me-section-title">Units</h3>
          <div class="me-team-row" role="group" aria-label="Team">
            <button type="button"
              class="me-btn me-team-btn ${e==="unit"&&r===1?"selected":""}"
              @click=${()=>Y.editorSetUnitPlayer(1)}>Player 1</button>
            <button type="button"
              class="me-btn me-team-btn p2 ${e==="unit"&&r===2?"selected":""}"
              @click=${()=>Y.editorSetUnitPlayer(2)}>Player 2</button>
          </div>
          <div class="me-field">
            <label for="me-class">Class</label>
            <select id="me-class"
              @change=${u=>Y.editorSetUnitClass(u.target.value)}>
              ${fe.map(u=>k`
                <option value=${u} ?selected=${a===u}>${Ue[u].name}</option>
              `)}
            </select>
          </div>
          <div class="me-field">
            <label>Level</label>
            <div class="me-height-row" role="group" aria-label="Unit level">
              ${[1,2,3].map(u=>k`
                <button type="button"
                  class="me-btn me-height-btn ${e==="unit"&&o===u?"selected":""}"
                  @click=${()=>Y.editorSetUnitLevel(u)}>${u}</button>
              `)}
            </div>
          </div>
          <div class="me-field">
            <label>Facing</label>
            <div class="me-facing-grid" role="group" aria-label="Unit facing direction">
              ${QT.map(({label:u,glyph:f,facing:p})=>k`
                <button type="button"
                  class="me-btn me-facing-btn ${e==="unit"&&l.dx===p.dx&&l.dy===p.dy?"selected":""}"
                  title=${u}
                  aria-label=${u}
                  @click=${()=>Y.editorSetUnitFacing(p)}>${f}</button>
              `)}
            </div>
          </div>
          <button type="button"
            class="me-btn me-btn-block ${e==="erase"?"selected":""}"
            @click=${()=>Y.editorSetTool("erase")}>Erase unit</button>
          <p class="me-hint">${t.unitCount||0} unit(s) placed</p>
        </section>

        <section class="me-actions">
          <button type="button" class="me-btn me-btn-block" @click=${()=>Y.editorNew()}>New</button>
          <button type="button" class="me-btn me-btn-block me-btn-primary" @click=${()=>this._download()}>Save JSON</button>
          <label class="me-btn me-btn-block me-file-btn">
            Load JSON
            <input type="file" accept="application/json,.json" hidden @change=${u=>this._onFile(u)} />
          </label>
        </section>

        ${t.error?k`<p class="me-error">${t.error}</p>`:""}
        <p class="me-hint">Click to paint. Drag to pan. Shift+drag to brush. Ctrl+drag to rotate. Scroll to zoom.</p>
      </aside>
    `}};customElements.define("map-editor",Yd);var D1={w:48,h:27},Hc=[{stage:"river-walk",at:[5.5,22.8]},{stage:"marsh-land",at:[16.5,23.2],via:[[10.4,23.4]]},{stage:"ashen-woods",at:[27,22.8],via:[[21.5,24]]},{stage:"broken-bridge",at:[36.6,22.4],via:[[32,23.6]]},{stage:"the-long-march",at:[43.2,14.6],via:[[41.5,22.5],[44.8,21],[45.2,17.6]]},{stage:"envoys-road",at:[31.8,14.8],via:[[38,14.6]]},{stage:"warlords-gate",at:[21.5,14.6],via:[[26.6,15.2]]},{stage:"sunken-keep",at:[9,14.6],via:[[15.2,15.6]]},{stage:"final-vigil",at:[20,6.2],via:[[14.8,12.8],[15,8.6]]},{stage:"iron-throne",at:[37,6.8],via:[[26,7.6],[31.5,6.4]]}];function eE(i,t=.25){let e=[i[0]];for(let n=0;n<i.length-1;n++){let s=i[n],r=i[n+1],a=i[n-1]??s,o=i[n+2]??r,l=Math.max(1,Math.ceil(Math.hypot(r[0]-s[0],r[1]-s[1])/t));for(let c=1;c<=l;c++){let h=c/l;e.push([0,1].map(u=>.5*(2*s[u]+(r[u]-a[u])*h+(2*a[u]-5*s[u]+4*r[u]-o[u])*h*h+(3*s[u]-a[u]-3*r[u]+o[u])*h*h*h)))}}return e}function Kd(i){return eE(Hc.slice(0,i+1).flatMap(({at:t,via:e=[]})=>[...e,t]))}var nE={1:"#5b8cff",2:"#ef5a50"},Zi=28,Zd=class extends Ut{static properties={stage:{attribute:!1}};createRenderRoot(){return this}updated(t){t.has("stage")&&this._paint(this.stage)}async _paint(t){let[e,n]=await Promise.all([br("terrain.webp"),br("props.webp")]);if(t!==this.stage)return;let s=is(t.map),{w:r,h:a}=s,o=this.querySelector("canvas");o.width=r*Zi,o.height=a*Zi;let l=o.getContext("2d");l.imageSmoothingQuality="high",l.drawImage(Rl(s,e),0,0,r*64,a*64,0,0,o.width,o.height);for(let c=0;c<a;c++)for(let h=0;h<r;h++)s.path[c][h]||this._props(l,n,Zu(s,h,c),h,c);for(let c of t.map.units??[])this._crest(l,c)}_props(t,e,n,s,r){for(let{rect:[a,o,l,c],scale:h,dx:u,dz:f}of n){let p=h*Zi/64;t.drawImage(e,a,o,l,c,(s+.5+u)*Zi-l*p/2,(r+.8+f)*Zi-c*p,l*p,c*p)}}_crest(t,{x:e,y:n,player:s}){let r=(a,o)=>[(e+a)*Zi,(n+o)*Zi];if(t.fillStyle=nE[s],t.strokeStyle="#0d1022",t.lineWidth=4,t.beginPath(),s===1)t.arc(...r(.5,.5),Zi*.44,0,Math.PI*2);else for(let[a,o]of[[.5,-.05],[1.05,.5],[.5,1.05],[-.05,.5]])t.lineTo(...r(a,o));t.closePath(),t.stroke(),t.fill()}render(){return k`<canvas role="img" aria-label="Map of ${this.stage.name}"></canvas>`}};customElements.define("stage-preview",Zd);var{w:Xa,h:qa}=D1,iE=9.5,k1=i=>i.map(([t,e],n)=>`${n?"L":"M"}${t.toFixed(2)} ${e.toFixed(2)}`).join(""),Jd=class extends jt(Ut){createRenderRoot(){return this}constructor(){super(),this._picked=null}_stop(t,e,n,s,r){let a=e>s,[o,l]=Hc[e].at,c=Va(t),h=r[t.id]||[];return k`
      <li style="left:${o/Xa*100}%;top:${l/qa*100}%">
        <button type="button" class="stop ${e===n?"on":""} ${a?"locked":""}" aria-pressed=${e===n}
          aria-label="Stage ${e+1}, ${t.name}${a?", locked":`, ${h.length} of ${c.length} stars`}"
          @click=${()=>{this._picked=e,this.requestUpdate()}}>
          <span class="stop-mark">${a?ve("lock"):e+1}</span>
          <span class="stop-plate">
            <span class="stop-name">${t.name}</span>
            ${a?"":Nc(c,h)}
          </span>
        </button>
      </li>`}_road(t){let e=k1(Kd(t));return k`
      <svg viewBox="0 0 ${Xa} ${qa}" aria-hidden="true">
        <filter id="mist-edge" filterUnits="userSpaceOnUse" x="-9" y="-9" width=${Xa+18} height=${qa+18}><feGaussianBlur stdDeviation="1.5" /></filter>
        <mask id="mist"><rect width=${Xa} height=${qa} fill="#fff" />
          <path d=${e||"M0 0"} fill="none" stroke="#000" stroke-width=${iE} stroke-linecap="round" stroke-linejoin="round" filter="url(#mist-edge)" /></mask>
        <rect class="mist" width=${Xa} height=${qa} mask="url(#mist)" />
        <path class="trail" d=${k1(Kd(Hc.length-1))} />
        <path class="trail walked" d=${e} />
      </svg>`}updated(){let t=ot.value.screen==="story-select";if(t&&!this._shown){let e=this.querySelector(".story-map"),n=this.querySelector(".stop.on").parentElement;e.scrollLeft=n.offsetLeft-e.clientWidth/2}this._shown=t}_details(t,e,n){let s=Sc(t.classPool),r=Va(t),a=n[t.id]||[];return k`
      <section class="panel stage-details" aria-live="polite" aria-label="${t.name}">
        <stage-preview .stage=${t}></stage-preview>
        <h2 class="title">${t.name}</h2>
        <p>${t.description}</p>
        <ul class="stage-goals">${a1(t.objectives,Cd(t)).map(o=>k`<li>${o}</li>`)}</ul>
        <p class="stage-facts">Bring ${t.maxPlayerUnits} units. About ${Pd(t)} rounds.</p>
        ${Fc(r,a)}
        <h3>${s.size===fe.length?"Every class can join":"Classes you can bring"}</h3>
        ${s.size===fe.length?"":k`
          <ul class="stage-classes">${[...s].map(o=>k`<li title=${Ue[o].name} aria-label=${Ue[o].name}>${Ge(o)}</li>`)}</ul>`}
        <button type="button" class="btn btn-gold stage-play" ?disabled=${e} @click=${()=>Y.startStage(t.id)}>
          ${e?k`${ve("lock")}Clear the stage before it first`:"Play"}
        </button>
      </section>`}render(){let t=ot.value;if(t.screen!=="story-select")return this._picked=null,k``;let e=Math.min(t.unlockedStageIndex,Ln.length-1),n=this._picked??e,s=Ln.reduce((r,a)=>r+(t.stars[a.id]?.length??0),0);return k`
      <main id="story-select">
        <header>
          <button type="button" class="btn" @click=${()=>Y.toModeSelect()}>Main menu</button>
          <h1 class="title">Story</h1>
          <p class="star-total">${ve("star","kept")}${s} of ${Ln.length*5}</p>
          <div class="segments" role="group" aria-label="AI difficulty">
            ${eo.map(({value:r,label:a})=>k`
              <button type="button" aria-pressed=${t.storyDifficulty===r} @click=${()=>Y.setStoryDifficulty(r)}>${a}</button>`)}
          </div>
        </header>
        <div class="story-body">
          <div class="panel story-map">
            <div class="story-land">
              <img src=${vr("sprites/story-map.webp")} alt="" />
              ${this._road(e)}
              <ol>${Ln.map((r,a)=>this._stop(r,a,n,e,t.stars))}</ol>
            </div>
          </div>
          ${this._details(Ln[n],n>e,t.stars)}
        </div>
      </main>`}};customElements.define("story-select-screen",Jd);var jd=class extends jt(Ut){createRenderRoot(){return this}render(){return k`
      <mode-select-screen></mode-select-screen>
      <story-select-screen></story-select-screen>
      <hud-bar></hud-bar>
      <draft-panel></draft-panel>
      <unit-preview></unit-preview>
      <turn-menu></turn-menu>
      <game-tips></game-tips>
      <action-preview></action-preview>
      <turn-banner></turn-banner>
      <battle-start></battle-start>
      <game-over-screen></game-over-screen>
      <rotate-overlay></rotate-overlay>
      <online-connect></online-connect>
      <map-editor></map-editor>
      <match-menu></match-menu>
      <game-announcer></game-announcer>
    `}};customElements.define("app-root",jd);var sE=[{urls:"stun:stun.l.google.com:19302"}];function O1(i){return btoa(JSON.stringify(i))}function N1(i){return JSON.parse(atob(i.trim()))}var Ya=class{constructor(){this.pc=null,this.channel=null,this.onOpen=null,this.onMessage=null,this.onClose=null,this.onError=null}_newPc(){let t=new RTCPeerConnection({iceServers:sE});return t.onconnectionstatechange=()=>{["disconnected","failed","closed"].includes(t.connectionState)&&this.onClose&&this.onClose()},this.pc=t,t}_wireChannel(t){this.channel=t,t.onopen=()=>this.onOpen&&this.onOpen(),t.onclose=()=>this.onClose&&this.onClose(),t.onmessage=e=>{if(this.onMessage)try{this.onMessage(JSON.parse(e.data))}catch(n){this.onError&&this.onError(n)}}}_waitIceComplete(t){return new Promise(e=>{if(t.iceGatheringState==="complete")return e();let n=()=>{t.iceGatheringState==="complete"&&(t.removeEventListener("icegatheringstatechange",n),e())};t.addEventListener("icegatheringstatechange",n),setTimeout(e,4e3)})}async createOffer(){let t=this._newPc();this._wireChannel(t.createDataChannel("game",{ordered:!0}));let e=await t.createOffer();return await t.setLocalDescription(e),await this._waitIceComplete(t),O1(t.localDescription)}async acceptAnswer(t){await this.pc.setRemoteDescription(N1(t))}async acceptOffer(t){let e=this._newPc();e.ondatachannel=s=>this._wireChannel(s.channel),await e.setRemoteDescription(N1(t));let n=await e.createAnswer();return await e.setLocalDescription(n),await this._waitIceComplete(e),O1(e.localDescription)}send(t){this.channel&&this.channel.readyState==="open"&&this.channel.send(JSON.stringify(t))}close(){if(this.channel)try{this.channel.close()}catch{}if(this.pc)try{this.pc.close()}catch{}this.channel=null,this.pc=null}};var zc=class{constructor({transport:t,controller:e,localPlayerNumber:n}){this.transport=t,this.controller=e,this.localPlayerNumber=n,this._outSeq=0,this._seenRemote=new Set,this._queue=[],this._ready=!1,t.onMessage=s=>this._onMessage(s)}markReady(){this._ready=!0;for(let t of this._queue)this.controller.dispatch(t);this._queue.length=0}localDispatcher(){return{dispatch:t=>this.sendLocal(t)}}sendLocal(t){let e=++this._outSeq;return this.transport.send({kind:"intent",from:this.localPlayerNumber,seq:e,intent:t}),this.controller.dispatch(t)}_onMessage(t){if(!t||t.kind!=="intent")return;let e=`${t.from}:${t.seq}`;if(!this._seenRemote.has(e)){if(this._seenRemote.add(e),!this._ready){this._queue.push(t.intent);return}this.controller.dispatch(t.intent)}}};var vn=(i,t,e,n,s,r="triangle")=>({kind:"tone",at:i,from:t,to:e,length:n,volume:s,wave:r}),Ji=(i,t,e,n,s,r="bandpass")=>({kind:"noise",at:i,from:t,to:e,length:n,volume:s,filter:r}),_i=(i,t,e,n,s)=>i.map((r,a)=>vn(a*t,r,r,e,n,s)),rE={click:[vn(0,660,520,.05,.12)],select:[vn(0,520,780,.07,.12)],step:[Ji(0,420,180,.07,.1,"lowpass")],swing:[Ji(0,700,2600,.13,.16)],shot:[Ji(0,2600,900,.1,.14),vn(0,240,120,.09,.12)],hit:[Ji(0,1500,260,.12,.42,"lowpass"),vn(0,190,70,.14,.4)],heavyHit:[Ji(0,1100,120,.24,.55,"lowpass"),vn(0,130,42,.28,.55,"sine")],miss:[Ji(0,1800,3400,.16,.1)],spell:[vn(0,420,980,.32,.12,"sine"),vn(.05,634,1480,.3,.08,"sine")],charge:[vn(0,130,520,1,.11,"sine"),vn(.1,196,1040,.92,.05,"sine"),Ji(0,500,5200,1.02,.05)],heal:_i([523,659,784],.07,.22,.13,"sine"),buff:_i([440,587],.08,.18,.13),debuff:_i([392,294],.09,.22,.13),poison:[vn(0,230,150,.2,.14,"sawtooth")],pickup:_i([784,1047,1319],.055,.14,.12),death:[vn(0,210,48,.55,.32),Ji(.18,500,90,.35,.3,"lowpass")],levelUp:_i([523,659,784,1047],.09,.26,.16),turn:_i([587,880],.1,.22,.13),victory:[..._i([523,523,523,698,880],.15,.24,.17),..._i([784,880,1047],.2,.5,.17).map(i=>({...i,at:i.at+.85})),vn(.85,262,262,1.2,.12),vn(.85,330,330,1.2,.1)],defeat:_i([392,349,311,262],.26,.5,.16)},Vc=class{constructor(t=.6){this.volume=t,this.muted=!1,this._ctx=null,this._last=new Map;let e=()=>this._context()?.resume?.();for(let n of["pointerdown","keydown","touchend"])window.addEventListener(n,e,{once:!0})}setVolume(t){this.volume=t,this._out&&(this._out.gain.value=t)}play(t){let e=rE[t];if(!e||this.muted||this.volume<=0)return;let n=performance.now();if(n-(this._last.get(t)??-1/0)<35)return;this._last.set(t,n);let s=this._context();if(!(!s||s.state!=="running"))for(let r of e)this._play(s,r)}_context(){if(this._ctx)return this._ctx;let t=window.AudioContext||window.webkitAudioContext;if(!t)return null;this._ctx=new t,this._out=this._ctx.createGain(),this._out.gain.value=this.volume,this._out.connect(this._ctx.destination);let e=this._ctx.sampleRate;this._noise=this._ctx.createBuffer(1,e,e);let n=this._noise.getChannelData(0);for(let s=0;s<e;s++)n[s]=Math.random()*2-1;return this._ctx}_play(t,{kind:e,at:n,from:s,to:r,length:a,volume:o,wave:l,filter:c}){let h=t.currentTime+n,u=h+a,f=t.createGain();f.gain.setValueAtTime(1e-4,h),f.gain.exponentialRampToValueAtTime(o,h+Math.min(.012,a/4)),f.gain.exponentialRampToValueAtTime(1e-4,u),f.connect(this._out);let p,y;if(e==="tone")p=t.createOscillator(),p.type=l,y=p.frequency,p.connect(f);else{p=t.createBufferSource(),p.buffer=this._noise;let g=t.createBiquadFilter();g.type=c,y=g.frequency,p.connect(g).connect(f)}y.setValueAtTime(s,h),y.exponentialRampToValueAtTime(r,u),p.start(h),p.stop(u+.02)}};var aE={miss:"miss",heal:"heal",buff:"buff",debuff:"debuff",poison:"poison",vodoo:"debuff"};function F1(i,t,e){let n=null;i.on("footstep",()=>e.play("step")),i.on("unitAttack",({attacker:s})=>{n=s,e.play((s.range??1)>2?"shot":"swing")}),i.on("unitSkill",({unit:s,skill:r})=>{n=s,e.play(Il(r).stage==="spell"?"charge":"spell")}),i.on("spellReleased",()=>e.play("spell")),i.on("blowReleased",()=>e.play("swing")),i.on("shotReleased",()=>e.play("shot")),i.on("floatingText",({kind:s})=>{s==="damage"?e.play((Sa(n?.class)?.weight??1)>1.15?"heavyHit":"hit"):e.play(aE[s])}),i.on("powerupCollected",()=>e.play("pickup")),i.on("unitDied",()=>e.play("death")),i.on("levelUp",()=>e.play("levelUp")),i.on("gameOver",({winner:s,outcome:r})=>{let a=r==="lose"||t.gameMode==="pvcpu"&&s===2||t.gameMode==="online"&&s!==t.localPlayerNumber;e.play(a?"defeat":"victory")})}function oE(i,t){let{world:e}=i,n=t.range??1,s=new Set,r=new Set(i.getLivingUnits().filter(o=>o!==t).map(o=>i.tileKey(o.x,o.y)));return vi(e,t.x,t.y,Bt(t,"agi"),i.units,t).forEach((o,l)=>{if(r.has(l))return;let c=l%e.w,h=l/e.w|0;ks(e,c,h,n).forEach((u,f)=>{s.has(f)||(n===1||Ce(e,c,h,f%e.w,f/e.w|0))&&s.add(f)})}),s}function B1(i,t){let{world:e}=i,n=new Set;for(let s of t)for(let r of oE(i,s))n.add(r);return[...n].map(s=>({gx:s%e.w,gy:s/e.w|0})).filter(s=>e.path[s.gy][s.gx])}var lE={[et.PATH]:"Grass",[et.GRASS]:"Rough ground",[et.TREE]:"Tree",[et.WATER]:"Water",[et.ROCK]:"Rock",[et.BASE_TOP]:"Red base",[et.BASE_BOTTOM]:"Blue base",[et.CENTER]:"Center"};function H1(i,t,{gx:e,gy:n}){let s=`Column ${e+1}, row ${n+1}. ${lE[i.world.type[n][e]]??""}`;if(i.phase==="draft"){let c=i.draft.placementTiles?.some(h=>h.gx===e&&h.gy===n);return`${s}. ${c?"You can place your unit here.":""}`}let r=i.tileKey(e,n),a=i.getUnitAtTile(e,n),o=i.getActiveUnit(),l=[s];if(a){let c=a===o?"active unit":a.player===o?.player?"ally":"enemy";l.push(`${a.name}, ${c}, level ${a.level}, ${a.hp} of ${a.maxHp} HP`)}return t.mode==="rally"?l.push("Press Enter to rally here"):t.targets.has(r)?l.push("Press Enter to act on this target"):t.mode==="move"&&t.rangeKeys.has(r)&&!a&&l.push("Press Enter to walk here"),`${l.filter(Boolean).join(". ")}.`}var Qd={paladin:.643,werewolf:.637,bandit:.619,samurai:.616,lancer:.589,blacksmith:.575,ranger:.562,berserker:.559,cannibal:.549,assassin:.537,ninja:.535,knight:.534,monk:.533,exorcist:.493,amazon:.481,vampire:.464,ghoul:.462,mage:.45,hunter:.429,oracle:.419,alchemist:.412,barbarian:.411,shaman:.378,witch:.357,necromancer:.288};var cE=3,Gc=class{constructor({state:t,controller:e,bus:n,isCPU:s}){this.state=t,this.controller=e,this.bus=n,this.isCPU=s,this._busy=!1;let r=()=>this._maybeAct();n.on("draftStarted",r),n.on("draftPickChosen",r),n.on("draftTurnChanged",r),n.on("unitPlaced",r)}_maybeAct(){let t=this.state;if(t.phase!=="draft"||this._busy||this._draftComplete())return;let e=En(t);e==null||!this.isCPU(e)||(this._busy=!0,setTimeout(()=>this._act(e),400))}_draftComplete(){let t=this.state.draft,e=t.totalPicks!=null?t.totalPicks:2*this.state.settings.draftPicksPerPlayer;return t.pickIndex>=e}async _act(t){let e=this.state;try{if(e.phase!=="draft"||this._draftComplete()||En(e)!==t)return;let n=e.draft;if(n.pendingClassKey){let s=Jm(this.state,t,n.placementTiles);s&&await this.controller.dispatch({type:"draftPlace",gx:s.gx,gy:s.gy})}else{let s=this._pickClass(t);s&&await this.controller.dispatch({type:"draftPick",classKey:s})}}finally{this._busy=!1,this._maybeAct()}}_pickClass(t){let e=this.state.draft.availableClasses,n=fe.filter(g=>e.has(g));if(n.length===0)return null;let s=this.state.aiDraftPreference||"auto";s==="auto"&&(s=(xi[this.state.aiDifficulty]??xi[$n]).draft);let r=g=>Ue[g]||{};if(s==="random")return n[Math.floor(this.state.rng.next()*n.length)];if(s==="strongest"){let g=n.sort((d,m)=>(Qd[m]??0)-(Qd[d]??0));return g[Math.floor(this.state.rng.next()*Math.min(cE,g.length))]}if(s==="custom")return c1.find(g=>e.has(g))||n[0];let a=(g,d)=>{let m=n[0],x=g(m),_=d(m);for(let b=1;b<n.length;b++){let R=n[b],w=g(R),A=d(R);(w>x||w===x&&A>_)&&(m=R,x=w,_=A)}return m};if(s==="tanky")return a(g=>r(g).hp??0,g=>r(g).vit??0);if(s==="aggressive")return a(g=>r(g).str??0,g=>r(g).agi??0);if(s==="scout")return a(g=>r(g).agi??0,g=>r(g).dex??0);if(s==="ranged")return a(g=>r(g).range??0,g=>r(g).dex??0);if(s==="caster")return a(g=>r(g).int??0,g=>r(g).mp??0);let o=this.state.settings.draftPicksPerPlayer,l=h1(o),c={tank:0,melee:0,support:0,ranged:0,caster:0};for(let g of this.state.units){if(g.player!==t)continue;let d=Jn[g.class];d&&c[d]++}let h=g=>Math.max(0,(l[g]??0)-(c[g]??0)),u=g=>{let d=Jn[g];return{def:d!=null?h(d):0,hp:r(g).hp??0,negVar:-(df[g]??1/0)}},f=(g,d)=>g.def!==d.def?g.def>d.def:g.hp!==d.hp?g.hp>d.hp:g.negVar>d.negVar,p=n[0],y=u(p);for(let g=1;g<n.length;g++){let d=u(n[g]);f(d,y)&&(p=n[g],y=d)}return p}};function Br(i,t,e,n){let{effects:s,damage:r}=$i(t,e,n);if(!s.length||r>0)return!0;let a=s.filter(o=>o.on===e);return(a.length?a:s).some(hE)?!1:e.player!==t.player?!0:Gm(i,e,{skipSkills:s.some(o=>o.stats.doubleAttack)})}function hE({on:i,kind:t,stats:e}){let n=z1(e);return!!(t==="buff"?i.tempBuffs:i.tempDebuffs)?.some(s=>z1(s)===n)}function z1({effectKey:i,duration:t,...e}){return Object.keys(e).sort().join()}function V1(i,t,e=null){if(!t.length)return null;let n=t;if(e&&e.size){let o=t.filter(l=>e.has(l.target.id));o.length&&(n=o)}let s=n.filter(o=>ld(i,o.target));if(s.length)return s.sort((o,l)=>mi(i,l.target)-mi(i,o.target)||o.target.hp-l.target.hp||o.dist-l.dist),s[0].target;let r=o=>o.target.hp/(Vi(i.x,i.y,o.target)*Math.max(.05,mi(i,o.target)));return n.slice().sort((o,l)=>r(o)-r(l)||o.dist-l.dist)[0]?.target??null}function $c(i,t,e){return Xr(i,t,e).filter(n=>n.targetUnit).map(n=>n.targetUnit)}function uE(i,t,e){let{enemiesInRange:n,enemiesInRangeByTile:s,reachableTiles:r,hasLowHpEnemyInRange:a,hasLowHpEnemyReachable:o}=e,l=sn(i,t),c=a||!i.hasMoved&&o,h=null,u=null,f=-1,p=(g,d,m)=>{h=g,u=d,f=m};if(!c)for(let g=0;g<l.length;g++){let d=l[g];if(d.disabled||t.mp<d.cost||!Bm.has(d.effectKey))continue;let m=Xr(i,t,d).filter(x=>x.targetUnit&&_n(x.targetUnit)<jl);if(m.length){let x=m.sort((_,b)=>_.targetUnit.hp-b.targetUnit.hp)[0].targetUnit;p(d,x,g);break}}if(!h&&!c){let g=i.units.filter(d=>d.hp<=0&&!d.isReanimated);for(let d=0;d<l.length;d++){let m=l[d];if(!(m.disabled||t.mp<m.cost)&&!(m.effectKey==="reanimate"&&!g.length)&&Hm.has(m.effectKey)){p(m,t,d);break}}}if(!h&&!c){let g=l.map((d,m)=>({skill:d,index:m})).filter(({skill:d})=>!d.disabled&&tc.has(d.effectKey)).sort((d,m)=>(m.skill.level||1)-(d.skill.level||1));for(let{skill:d,index:m}of g){if(d.effectKey==="bloodlust"&&_n(t)>.8)continue;let _=(d.target==="self"?[t]:$c(i,t,d)).filter(b=>d.effectKey!=="overheal"||_n(b)<=.7).sort((b,R)=>b.hp-R.hp).find(b=>Br(i,t,b,d));if(_){p(d,_,m);break}}}if(!h){let g=null;for(let d=0;d<l.length;d++){let m=l[d];if(m.disabled||t.mp<m.cost||!Fm.has(m.effectKey)||m.effectKey==="feast"&&_n(t)>.7||m.effectKey==="berserk"&&_n(t)<.25||m.effectKey==="shuriken"&&n.length>0||m.effectKey==="judgement"&&_n(t)>.7)continue;let x=$c(i,t,m);if(!x.length)continue;let _=x.filter(w=>_n(w)<Nm),b=_.length?_:x,R=m.type==="spell"?b.reduce((w,A)=>{if(!w)return A;let W=Bt(A,"int")-Bt(w,"int");return W<0||W===0&&A.hp<w.hp?A:w},null):b.reduce((w,A)=>!w||A.hp<w.hp?A:w,null);R&&(!g||R.hp<g.target.hp||R.hp===g.target.hp&&(m.cost||0)<(g.skill.cost||0))&&(g={skill:m,index:d,target:R})}g&&p(g.skill,g.target,g.index)}if(!h&&!c)for(let g=0;g<l.length;g++){let d=l[g];if(d.disabled||t.mp<d.cost||!nc.has(d.effectKey))continue;let m=$c(i,t,d);if(m.length){p(d,m.reduce((x,_)=>!x||_.hp<x.hp?_:x,null),g);break}}if(!h&&!c)for(let g=0;g<l.length;g++){let d=l[g];if(d.disabled||t.mp<d.cost||!ec.has(d.effectKey))continue;let m=$c(i,t,d).filter(x=>Br(i,t,x,d));if(m.length){p(d,m.reduce((x,_)=>!x||_.hp<x.hp?_:x,null),g);break}}if(!h||!u||f<0)return null;let y=h.target==="self"?t:u;return Da(t,f,y)}function G1(i,t,e,n){let s=qm(i);return!s.length||!e.length?null:Gi(i,t,s,e,n)}function $1(i,t,e){let{reachableTiles:n,occupied:s,prioritizeEnemyBase:r,enemyBaseTiles:a,baseTargets:o,centerTargets:l}=e;if(!n.length)return null;if(r&&a.length&&!a.some(h=>h.gx===t.x&&h.gy===t.y)){let h=Gi(i,t,o,n,s);if(h)return h}return Gi(i,t,l,n,s)}function W1(i,t,e,n){if(!ws(i)||!pi(t)||!e.length)return null;let{world:s}=i,r=rc(s,t.x,t.y,n,t.facing);if(r<=0)return null;let a=ac(s,e,n,t);if(!a||a.gx===t.x&&a.gy===t.y)return null;let o=Dn(t.x,t.y,a.gx,a.gy)||t.facing;return rc(s,a.gx,a.gy,n,o)<r?Le(t,a.gx,a.gy):null}function dE(i,t,e){let{enemies:n,allies:s,reachableTiles:r,occupied:a,effRange:o,isRangedAi:l,centerTiles:c,centerTargets:h,baseTargets:u,enemyBaseTiles:f,prioritizeEnemyBase:p,tl:y}=e,{world:g}=i,d=In(t),m=new Set(r.map(w=>i.tileKey(w.gx,w.gy)));if(l&&n.length&&i.powerups.size>0){let w=G1(i,t,r,a);if(w)return w}if(y<=20&&c.length){if(c.some(v=>v.gx===t.x&&v.gy===t.y))return Ne(i,t);let A=Cr(i,t,h);if(A){let v=La(A.path,d,a,g);if(v)return Le(t,v.gx,v.gy)}let W=cd(r,h);return W?Le(t,W.gx,W.gy):Ne(i,t)}let x=W1(i,t,r,n);if(x)return x;let _=ws(i);if(!_||!pi(t)){let w=$1(i,t,e);if(w)return w}if(!_)return Ne(i,t);if(ad(t)&&y>20){let{enemiesInRangeByTile:w}=e,A=null,W=1/0;for(let T of r){let j=(w.get(i.tileKey(T.gx,T.gy))||[]).filter(P=>pi(P.target));if(!j.length)continue;let J=Math.min(...j.map(P=>P.target.hp));J<W&&(W=J,A=T)}if(A){let T=ts(g,t.x,t.y,A.gx,A.gy,i.units,t),O=T?sc(T,m,g):null;if(O)return Le(t,O.gx,O.gy)}let v=ac(g,r,n,t);return v?Le(t,v.gx,v.gy):Ne(i,t)}let b=l?Xm(r,n,o,g):null;if(b)return Le(t,b.gx,b.gy);let R=Wm(r,t,n,s);return R?Le(t,R.gx,R.gy):Ne(i,t)}function tf(i,t){let e=Zn(i,t),n=Rr(i,t),s=Ss(i,t),r=Pa(i,t.id),a=Un(t),o=od(i,t,{skipSkills:a}),l=t.range!=null?t.range:1,c=zm(t,o,a),h=Ar(i),u=t.level===2&&h>20,{centerTiles:f,enemyBaseTiles:p,centerTargets:y,baseTargets:g}=Zm(i,t,r),d=Ia(i.world,t.x,t.y,e,l),m=Vm(i.world,s,e,o),x=d.some(R=>pi(R.target)),_=x||s.some(R=>(m.get(i.tileKey(R.gx,R.gy))||[]).some(A=>pi(A.target))),b={enemies:e,allies:n,reachableTiles:s,occupied:r,effRange:o,attackRange:l,isRangedAi:c,centerTiles:f,centerTargets:y,baseTargets:g,enemyBaseTiles:p,prioritizeEnemyBase:u,tl:h,enemiesInRange:d,enemiesInRangeByTile:m,hasLowHpEnemyInRange:x,hasLowHpEnemyReachable:_};if(e.length===0){if(!i.hasMoved&&s.length){let w=Gi(i,t,u?g:y,s,r);if(w)return w}return Ne(i,t)}if(i.hasAttacked)return i.hasMoved?null:dE(i,t,b);if(d.length){let R=d.filter(w=>ld(t,w.target));if(R.length){let w=V1(t,R);if(w)return Ua(t,w)}}if(!a){let R=uE(i,t,b);if(R)return R}if(d.length){let R=Ym(i,t,e,n)?$m(i,e,n):null,w=V1(t,d,R);if(w)return Ua(t,w)}if(a&&!i.hasMoved){let R=dd(i,t,l,e,s);if(R)return R}if(!i.hasMoved){if(!_){let w=W1(i,t,s,e);if(w)return w}if(!_&&i.powerups.size>0){let w=G1(i,t,s,r);if(w)return w}if(h<=20&&f.length&&!f.some(A=>A.gx===t.x&&A.gy===t.y)){let W=Cr(i,t,y)?.path??null,v=Math.min(...f.map(J=>ge(t.x,t.y,J.gx,J.gy))),T=null,O=-1;for(let J of s){let P=i.tileKey(J.gx,J.gy);if(Math.min(...f.map(U=>ge(J.gx,J.gy,U.gx,U.gy)))>v||!(m.get(P)||[]).some(U=>pi(U.target)))continue;let Z=W?W.findIndex(U=>U.x===J.gx&&U.y===J.gy):0;Z>O&&(O=Z,T=J)}if(T){let J=ts(i.world,t.x,t.y,T.gx,T.gy,i.units,t),P=new Set(s.map(H=>i.tileKey(H.gx,H.gy))),F=J?sc(J,P,i.world):null;if(F)return Le(t,F.gx,F.gy)}let j=Gi(i,t,y,s,r);if(j)return j}if(h<=10&&f.length){let w=Gi(i,t,y,s,r);if(w)return w}if(h>20&&u&&p.length&&!p.some(A=>A.gx===t.x&&A.gy===t.y)){let A=Gi(i,t,g,s,r);if(A)return A}if(ws(i)&&h>20&&ad(t)){let w=ac(i.world,s,e,t);if(w)return Le(t,w.gx,w.gy)}let R=dd(i,t,o,e,s);if(R)return R;if(h>20&&(!ws(i)||!pi(t))){let w=$1(i,t,b);if(w)return w}}return Ne(i,t)}var X1={caution:1,holdCenter:!0,growTo:3,bounty:()=>0,focus:()=>1,position:()=>0},fE=40,pE=24,mE=8;function q1(i,t){if(!i.story||t.player!==2)return X1;let{win:e=[],lose:n=[]}=i.story.objectives||{},s={...X1,holdCenter:!1},r=Zn(i,t);for(let a of e)a.type==="survive"?s.caution=Math.min(s.caution,.6):a.type==="boss"&&t.tag===(a.tag||"boss")?(s.caution=2,s.growTo=1):a.type==="boss"?yE(i,t,Ti(i,a.tag||"boss"),s):a.type==="reach"&&_E(i,t,a,r,s);for(let a of n){let o=a.type==="protect"?Ti(i,a.tag):null;o?.hp>0&&gE(i,t,o,s)}return s}function gE(i,t,e,n){let{bounty:s,focus:r,position:a}=n,o=Wi(i.world,[{gx:e.x,gy:e.y}]);n.bounty=l=>s(l)+(l===e?fE:0),n.focus=l=>r(l)*(l===e?1.8:1),n.position=l=>a(l)-.8*Ts(i,t,o,l)}function yE(i,t,e,n){if(!e||e.hp<=0)return;let s=Wi(i.world,[{gx:e.x,gy:e.y}]),r=l=>Ts(i,l,s,{gx:l.x,gy:l.y})<=1.5,{focus:a,position:o}=n;n.growTo=Math.min(n.growTo,2),n.focus=l=>a(l)*(r(l)?1.3:1),n.position=l=>o(l)-1.5*Math.max(0,Ts(i,t,s,l)-1.5)}function _E(i,t,e,n,s){let r=oh(i,e).map(d=>({gx:d.x??d.gx,gy:d.y??d.gy})),a=e.unitTag?n.filter(d=>d.tag===e.unitTag):n;if(!r.length||!a.length)return;s.growTo=Math.min(s.growTo,2);let o=Wi(i.world,r),l=new Map(a.map(d=>[d,Ts(i,d,o,{gx:d.x,gy:d.y})])),c=a.reduce((d,m)=>l.get(m)<l.get(d)?m:d),h=1/(.5+l.get(c)),u=new Set(r.map(d=>i.tileKey(d.gx,d.gy))),{bounty:f,focus:p,position:y}=s,g=d=>l.has(d)?1/(.5+l.get(d)):0;s.bounty=d=>f(d)+pE*Math.min(1,g(d)),s.focus=d=>p(d)*(1+Math.min(1,g(d))),s.position=d=>{let m=l.get(c)<=1.5&&u.has(i.tileKey(d.gx,d.gy))?mE:0;return y(d)+m-.25*h*ge(d.gx,d.gy,c.x,c.y)}}var xE=.4;function Y1(i,t){let e=xi[i.aiDifficulty]??xi[$n];return e.plans?vE(i,t,e):tf(i,t)}function vE(i,t,{weighs:e}){let n={gx:t.x,gy:t.y},s=i.hasMoved?[n]:[n,...Ss(i,t)],r=new lc(i,t,q1(i,t)),a=K1(r,s);if(!i.hasAttacked){let o=wE(i,t,r.aims,r.danger(n).expected),l=d=>ME(r,s,n,o.filter(d)),c=d=>d&&d.value>a.value,h=o.some(d=>d.healed>0&&s.some(d.reaches));if(Ka(t)&&!h){let d=l(m=>m.damages);if(d)return ef(t,d,n)}let u=l(d=>d.sure||d.urgent);if(c(u))return ef(t,u,n);let f=tf(i,t),p=f?.type==="attack"||f?.type==="skill",y=e||r.levelsUp(a.tile);if(p&&(!y||bE(i,t,f)))return f;let g=l(d=>p?d.damages:y||d.basic);if(c(g))return ef(t,g,n)}return a.tile!==n?Le(t,a.tile.gx,a.tile.gy):Ne(i,t)}function bE(i,t,e){if(e.type!=="skill")return!1;let{effectKey:n}=sn(i,t)[e.skillIndex];return tc.has(n)||ec.has(n)||nc.has(n)}function ef(i,t,e){return t.tile===e?t.action.intent():Le(i,t.tile.gx,t.tile.gy)}function K1(i,t,e=null,n=0){let s=null;for(let r of t){let a=i.value(r,e,n);(!s||a>s.value+1e-6)&&(s={tile:r,value:a})}return s}function ME(i,t,e,n){let s=null,r=o=>{(!s||o.value>s.value)&&(s=o)},a=i.danger(e).expected;for(let o of n)for(let l of t){if(!o.reaches(l))continue;let{value:c,kills:h}=o.worth(l),u=h?o.target:null;if(l===e){r({action:o,tile:l,value:c+K1(i,t,u,o.healed).value});continue}if(o.heals&&i.caution){let f=i.danger(l).expected;if(f>a&&f>i.unit.hp*xE)continue}r({action:o,tile:l,value:c+i.value(l,u,o.healed)})}return s}var Ka=i=>_n(i)<jl;function wE(i,t,e,n){let{world:s}=i,r=Zn(i,t),a=Rr(i,t),o=Ar(i)/Math.max(1,i.getLivingUnits().length),l=[],c=(u,f)=>p=>{let y=ge(p.gx,p.gy,u.x,u.y);return y<=f&&(y<=1||Ce(s,p.gx,p.gy,u.x,u.y))},h=(u,f,p,y)=>{let{damage:g,chance:d,selfHeal:m,selfCost:x,status:_}=f,b=R=>g*Vi(R.gx,R.gy,u)>=u.hp;l.push({target:u,healed:m-x,reaches:c(u,p),...y,damages:g>0,urgent:m>x&&Ka(t),sure:g>0&&d>=Ql&&g*$r>=u.hp,worth(R){let w=Math.min(u.hp,g*Vi(R.gx,R.gy,u)),A=g>0&&b(R);return{value:d*w*e.focus(u)+(A?d*(Pe.kill+e.bounty(u)):0)+(g>0?(1-_n(u))*Pe.finishing:0)+m*Pe.heal-x*Pe.threat+_,kills:A&&d>=Ql}}})};for(let u of r)h(u,Pr(t,u),t.range??1,{basic:!0,intent:()=>Ua(t,u)});for(let u of ka(i,t))if(u.target==="enemy")for(let f of r){if(!Br(i,t,f,u))continue;let p=$i(t,f,u,o);u.effectKey==="vodoo"&&(p.status+=n),h(f,p,u.range,{intent:()=>Da(t,u.index,f)})}else{let f=u.target==="ally"?[t,...a]:[t];for(let p of f)Br(i,t,p,u)&&l.push(SE(i,t,p,u,o,c,r))}return l}function SE(i,t,e,n,s,r,a){let o=$i(t,e,n,s),l=(h,u)=>h*Pe.heal*(Ka(u)?Pe.urgentHeal:1),c=l(o.heal,e)+l(o.selfHeal-o.selfCost,t)+o.status;return n.effectKey==="reanimate"&&(c+=Pe.reanimate),n.effectKey==="rapid"&&(c+=Math.max(0,...a.map(h=>{let u=Pr(t,h);return u.damage*u.chance}))*.6),{target:e,healed:o.selfHeal-o.selfCost,heals:o.heal>0,urgent:o.heal>0&&Ka(e)||o.selfHeal>o.selfCost&&Ka(t),reaches:e===t?h=>h.gx===t.x&&h.gy===t.y:r(e,n.range),worth:()=>({value:c,kills:!1}),intent:()=>Da(t,n.index,e)}}var Z1=i=>`${i.turnCount}:${i.hasMoved}:${i.hasAttacked}`,TE=350,EE=200,Wc=class{constructor({state:t,controller:e,bus:n,isCPU:s,speed:r=()=>1}){this.state=t,this.controller=e,this.bus=n,this.isCPU=s,this.speed=r,this._busy=!1;let a=()=>this._maybeAct(),o=()=>this._endWithFacing();n.on("playingStarted",a),n.on("turnChanged",a),n.on("actionResolved",a),n.on("initiativeChanged",a),n.on("turnEndRequested",o)}async _endWithFacing(){let t=this.state;if(t.phase!=="playing"||!this.isCPU(t.currentPlayer)||!t.hasMoved||!t.hasAttacked)return;let e=t.getActiveUnit();if(!e||e.hp<=0){await this.controller.dispatch({type:"endTurn"});return}await this.controller.dispatch(Ne(t,e))}_maybeAct(){let t=this.state;t.phase!=="playing"||this._busy||this.isCPU(t.currentPlayer)&&(this._busy=!0,this._think())}_think(){let t=this.speed();t>0?setTimeout(()=>this._act(),TE/t):setTimeout(()=>this._think(),EE)}async _act(){let t=this.state;try{if(t.phase!=="playing"||!this.isCPU(t.currentPlayer))return;let e=t.getActiveUnit();if(!e||e.hp<=0){await this.controller.dispatch({type:"endTurn"});return}let n=Z1(t);await this.controller.dispatch(Y1(t,e)||Ne(t,e)),t.phase==="playing"&&Z1(t)===n&&await this.controller.dispatch(Ne(t,e))}finally{this._busy=!1,t.hasMoved&&t.hasAttacked||this._maybeAct()}}};var J1=5,AE=.004,Xc=new Set([et.TREE,et.WATER,et.ROCK]);function RE(i){for(;i>Math.PI;)i-=2*Math.PI;for(;i<-Math.PI;)i+=2*Math.PI;return i}var qc=class{constructor({view:t,state:e,camera:n,units:s,bus:r}){this.view=t,this.state=e,this.camera=n,this.units=s,this.bus=r,this.container=t.container,this.pickTile=Jl(t),this.enabled=!1,this.mapName="Untitled",this.tool="terrain",this.tileType=et.PATH,this.height=1,this.unitPlayer=1,this.unitClass="knight",this.unitLevel=1,this.unitFacing=wi(this.unitPlayer),this._painting=!1,this._wantPaint=!1,this._dirty=!1,this._lastPaintKey=-1,this._isPanning=!1,this._isRotating=!1,this._ctrlOnDown=!1,this._shiftOnDown=!1,this._prevNdc=null,this._downPixel={x:0,y:0},this._isTouch=!1,this._pinchDist=null,this._pinchAngle=null,this._bind()}setEnabled(t){this.enabled=!!t,t?this.container.style.cursor="grab":(this._painting=!1,this._wantPaint=!1,this._dirty=!1,this._prevNdc=null,this._isPanning=!1,this._isRotating=!1)}_syncUi(t={}){let e=ot.value.editor||{};Rt({editor:{...e,mapName:this.mapName,tool:this.tool,tileType:this.tileType,height:this.height,unitPlayer:this.unitPlayer,unitClass:this.unitClass,unitLevel:this.unitLevel,unitFacing:{...this.unitFacing},w:this.state.world?.w??0,h:this.state.world?.h??0,unitCount:this.state.units.length,...t}})}setTool(t){this.tool=t,this._syncUi()}setTileType(t){this.tileType=t,this.tool="terrain",this._syncUi()}setHeight(t){this.height=Math.max(0,Math.min(2,t|0)),this.tool="terrain",this._syncUi()}setUnitPlayer(t){this.unitPlayer=t===2?2:1,this.unitFacing=wi(this.unitPlayer),this.tool="unit",this._syncUi()}setUnitClass(t){this.unitClass=t,this.tool="unit",this._syncUi()}setUnitLevel(t){this.unitLevel=Math.max(1,Math.min(3,t|0)),this.tool="unit",this._syncUi()}setUnitFacing(t){let e=Math.sign(t?.dx||0),n=Math.sign(t?.dy||0);Math.abs(e)+Math.abs(n)===1&&(this.unitFacing={dx:e,dy:n},this.tool="unit",this._syncUi())}setMapName(t){this.mapName=String(t||"Untitled"),this._syncUi()}open(t=ae.gridW,e=ae.gridH){let n=fh(t,e,"Untitled");this.load(n),this.setEnabled(!0)}load(t){let e=lo(t);if(!e.ok)throw new Error(e.error);this.mapName=t.name||"Untitled",this.state.clearUnits(),this.units.clear();let n=is(t);this.state.world=n,this.view.setWorld(n),this.bus.emit("worldRebuilt",{});let s=co(t);for(let r of s){if(Xc.has(n.type[r.y][r.x])||this.state.getUnitAtTile(r.x,r.y))continue;let a=es({id:this.state.ids.next(),player:r.player,classKey:r.class,x:r.x,y:r.y,level:r.level,tag:r.tag||null});r.facing&&(a.facing={dx:r.facing.dx,dy:r.facing.dy}),this.state.addUnit(a),this.units.addUnit(a)}this.units.updateBorders(),this.view.requestRender(),this._syncUi({error:""})}serialize(){return ph(this.state.world,this.state.units,this.mapName)}newBlank(t,e){let n=fh(t||this.state.world.w,e||this.state.world.h,this.mapName);this.load(n)}resize(t,e){t=Math.max(5,Math.min(50,t|0)),e=Math.max(5,Math.min(50,e|0));let n=this.state.world;if(!n||n.w===t&&n.h===e){this._syncUi();return}let s=Array.from({length:e},(l,c)=>Array.from({length:t},(h,u)=>c<n.h&&u<n.w?n.type[c][u]:et.GRASS)),r=Array.from({length:e},(l,c)=>Array.from({length:t},(h,u)=>c<n.h&&u<n.w?n.height[c][u]:0)),a=this.state.units.filter(l=>l.x<t&&l.y<e),o={version:1,name:this.mapName,w:t,h:e,type:s,height:r,units:a.map(l=>{let c={player:l.player,class:l.class,level:l.level,x:l.x,y:l.y,facing:l.facing||wi(l.player)};return l.tag&&(c.tag=l.tag),c})};this.load(o)}_rebuildWorldMeta(){let t=this.state.world,e=ph(t,[],this.mapName),n=is(e);t.path=n.path,t.centerTiles=n.centerTiles,t.topBaseX=n.topBaseX,t.topBaseY=n.topBaseY,t.botBaseX=n.botBaseX,t.botBaseY=n.botBaseY}_flushTerrain(){if(this._dirty){this._rebuildWorldMeta(),this.view.setWorld(this.state.world),this.bus.emit("worldRebuilt",{}),this.units.clear();for(let t of this.state.units)this.units.addUnit(t);this.units.updateBorders(),this.view.requestRender(),this._dirty=!1,this._syncUi()}}applyTile(t,e){let n=this.state.world;if(!n||t<0||t>=n.w||e<0||e>=n.h)return;let s=e*n.w+t;if(s!==this._lastPaintKey){if(this._lastPaintKey=s,this.tool==="erase"){let r=this.state.getUnitAtTile(t,e);r&&(this.state.removeUnit(r),this.units.removeUnit(r),this._syncUi());return}if(this.tool==="unit"){if(Xc.has(n.type[e][t]))return;let r=this.state.getUnitAtTile(t,e);r&&(this.state.removeUnit(r),this.units.removeUnit(r));let a=es({id:this.state.ids.next(),player:this.unitPlayer,classKey:this.unitClass,x:t,y:e,level:this.unitLevel});a.facing={...this.unitFacing},this.state.addUnit(a),this.units.addUnit(a),this.units.updateBorders(),this.view.requestRender(),this._syncUi();return}if(n.type[e][t]=this.tileType,n.height[e][t]=this.height,n.path[e][t]=!Xc.has(this.tileType),this._dirty=!0,Xc.has(this.tileType)){let r=this.state.getUnitAtTile(t,e);r&&(this.state.removeUnit(r),this.units.removeUnit(r))}}}_bind(){this._onPointerDown=this._onPointerDown.bind(this),this._onPointerMove=this._onPointerMove.bind(this),this._onPointerUp=this._onPointerUp.bind(this),this._onWheel=this._onWheel.bind(this),this._onContextMenu=t=>{this.enabled&&(this._isUiTarget(t.target)||t.preventDefault())},this._onTouchStart=this._onTouchStart.bind(this),this._onTouchMove=this._onTouchMove.bind(this),this._onTouchEnd=this._onTouchEnd.bind(this),window.addEventListener("pointerdown",this._onPointerDown),window.addEventListener("pointermove",this._onPointerMove),window.addEventListener("pointerup",this._onPointerUp),window.addEventListener("wheel",this._onWheel,{passive:!1}),window.addEventListener("contextmenu",this._onContextMenu),this.container.addEventListener("touchstart",this._onTouchStart,{passive:!1}),this.container.addEventListener("touchmove",this._onTouchMove,{passive:!1}),this.container.addEventListener("touchend",this._onTouchEnd,{passive:!1}),this.container.addEventListener("touchcancel",this._onTouchEnd,{passive:!1})}_isUiTarget(t){let e=t&&(t.nodeType===1?t:t.parentElement);return!!(e&&e.closest("app-root, #map-editor-panel, #mode-select-overlay:not(.hidden), button, input, select, textarea, a"))}_onPointerDown(t){if(!this.enabled||t.pointerType==="touch"||this._isUiTarget(t.target))return;let e=t.button===1||t.button===2;this._downPixel={x:t.clientX,y:t.clientY},this._isTouch=!1,this._ctrlOnDown=t.ctrlKey,this._shiftOnDown=t.shiftKey,this._prevNdc=cn(this.container,t.clientX,t.clientY),this._wantPaint=t.button===0&&!t.ctrlKey&&!e,this._painting=this._wantPaint&&t.shiftKey,this._lastPaintKey=-1,e&&t.preventDefault(),this.container.style.cursor=this._painting?"crosshair":"grab"}_onPointerMove(t){!this.enabled||t.pointerType==="touch"||this._drag(t.clientX,t.clientY,t.ctrlKey,t.shiftKey)}_drag(t,e,n,s=!1){if(this._prevNdc==null)return;let r=t-this._downPixel.x,a=e-this._downPixel.y;if(!this._isPanning&&!this._isRotating&&!this._painting&&(Math.abs(r)>J1||Math.abs(a)>J1)&&(n||this._ctrlOnDown?(this._isRotating=!0,this._wantPaint=!1):this._wantPaint&&(s||this._shiftOnDown||this._painting)?this._painting=!0:(this._isPanning=!0,this._wantPaint=!1),this.camera.disableFollow()),this._isRotating)this.camera.rotate(r,a),this._downPixel={x:t,y:e},this.container.style.cursor="grabbing";else if(this._isPanning){let o=cn(this.container,t,e);this.camera.panFromNdc(this._prevNdc,o,1),this._prevNdc=o,this.container.style.cursor="grabbing"}else if(this._painting){let o=cn(this.container,t,e),l=this.pickTile(o.x,o.y);l&&this.applyTile(l.gx,l.gy),this.container.style.cursor="crosshair"}}_onPointerUp(t){!this.enabled||t.pointerType==="touch"||this._endDrag(t.clientX,t.clientY)}_endDrag(t,e){if(this._prevNdc!=null&&!this._isPanning&&!this._isRotating&&this._wantPaint){let n=cn(this.container,t,e),s=this.pickTile(n.x,n.y);s&&this.applyTile(s.gx,s.gy)}this._flushTerrain(),this._prevNdc=null,this._isPanning=!1,this._isRotating=!1,this._ctrlOnDown=!1,this._shiftOnDown=!1,this._painting=!1,this._wantPaint=!1,this._lastPaintKey=-1,this.container.style.cursor=(this.enabled,"grab")}_onWheel(t){this.enabled&&(this._isUiTarget(t.target)||(t.preventDefault(),this.camera.disableFollow(),this.camera.zoom(t.deltaY)))}_touchCoords(t){return t.touches&&t.touches.length>0?{x:t.touches[0].clientX,y:t.touches[0].clientY}:t.changedTouches&&t.changedTouches.length>0?{x:t.changedTouches[0].clientX,y:t.changedTouches[0].clientY}:{x:0,y:0}}_touchDistance(t){return!t||t.length<2?0:Math.hypot(t[1].clientX-t[0].clientX,t[1].clientY-t[0].clientY)}_touchAngle(t){return Math.atan2(t[1].clientY-t[0].clientY,t[1].clientX-t[0].clientX)}_beginTwoFingerTouch(t){this._pinchDist=this._touchDistance(t),this._pinchAngle=this._touchAngle(t),this._prevNdc=null,this._isPanning=!1,this._isRotating=!1,this._painting=!1}_onTouchStart(t){if(!this.enabled||this._isUiTarget(t.target))return;if(t.touches.length===2){this._beginTwoFingerTouch(t.touches);return}if(t.touches.length!==1)return;this._pinchDist=null,this._pinchAngle=null;let e=this._touchCoords(t);this._downPixel={x:e.x,y:e.y},this._isTouch=!0,this._ctrlOnDown=!1,this._shiftOnDown=!1,this._prevNdc=cn(this.container,e.x,e.y),this._wantPaint=!0,this._painting=!1,this._lastPaintKey=-1}_onTouchMove(t){if(!this.enabled||this._isUiTarget(t.target))return;if(t.touches.length===2){if(t.preventDefault(),this._pinchDist==null){this._beginTwoFingerTouch(t.touches);return}let n=this._touchDistance(t.touches),s=this._touchAngle(t.touches);if(this._pinchDist!=null&&this._pinchDist>0&&(this.camera.disableFollow(),this.camera.zoom(-(n-this._pinchDist),.15)),this._pinchAngle!=null){let r=RE(s-this._pinchAngle);Math.abs(r)>.001&&(this.camera.disableFollow(),this.camera.rotate(-r/AE,0))}this._pinchDist=n,this._pinchAngle=s;return}if(t.touches.length!==1)return;t.preventDefault();let e=this._touchCoords(t);this._drag(e.x,e.y,!1,!1)}_onTouchEnd(t){if(!this.enabled)return;if(t.touches.length===1){this._pinchDist=null,this._pinchAngle=null;let n=t.touches[0];this._downPixel={x:n.clientX,y:n.clientY},this._isTouch=!0,this._prevNdc=cn(this.container,n.clientX,n.clientY),this._wantPaint=!0,this._painting=!1,this._lastPaintKey=-1;return}if(t.touches.length<2&&(this._pinchDist=null,this._pinchAngle=null),t.touches.length>=1)return;let e=this._touchCoords(t);this._isTouch=!1,this._endDrag(e.x,e.y)}};var CE=14,PE=1600,IE=new Set([et.TREE,et.WATER,et.ROCK]);function LE(){if(I1())return;let i=document.getElementById("canvas-wrap"),t=new ja,e=new no({seed:Date.now()});e.world=ah({w:ae.gridW,h:ae.gridH,centerPlazaRadius:ae.centerPlazaRadius,seed:e.rng.next()*1e9});let n=new oo(e,t),s=km(i,e,t);n.setAnimator(s.animator);let r=new Zl(s.view,s.tween);s.units.cameraFollow=I=>r.follow(I);let a=I=>n.dispatch(I),o=I=>a(I),l=()=>ot.value.preferences,c=new cc({state:e,bus:t,dispatch:o,speed:()=>p()}),h=new oc({view:s.view,state:e,controller:n,camera:r,highlights:s.highlights,bus:t,dispatch:o,rally:c,units:s.units,choosesFacing:()=>l().chooseFacing}),u=new qc({view:s.view,state:e,camera:r,units:s.units,bus:t});o1(e,t,c);let f=new Vc(l().volume);F1(t,e,f);let p=()=>{let{menuOpen:I,gameMode:X,skipping:lt}=ot.value;return I&&X!=="online"?0:lt?CE:l().speed};As(()=>{s.tween.timeScale=p(),f.muted=ot.value.skipping,f.setVolume(l().volume)}),t.on("turnChanged",()=>{let I=e.isHumanTurn()&&!c.controls();ot.value.skipping&&(I||e.gameMode==="cvcpu")&&Rt({skipping:!1})});let y=()=>s.highlights.clear();t.on("draftStarted",y),t.on("draftTurnChanged",()=>{e.draft.pendingClassKey||y()}),t.on("draftPickChosen",({placementTiles:I})=>{if(!I?.length||(s.highlights.show(I,"placement"),!ot.value.draft?.isHumanTurn))return;let X=I[I.length>>1];r.centerOn(X.gx,X.gy)}),t.on("unitPlaced",y),t.on("draftComplete",y);let g=I=>e.isCPUPlayer(I);new Gc({state:e,controller:n,bus:t,isCPU:g}),new Wc({state:e,controller:n,bus:t,isCPU:g,speed:p});let d=({unit:I}={})=>{I&&r.centerOn(I.x,I.y)};t.on("turnChanged",d),t.on("playingStarted",d);let m=null;t.on("draftComplete",()=>{Rt({battleStart:!0,draft:null}),m=setTimeout(()=>{n.startPlaying(),Rt({battleStart:!1})},PE)});let x=()=>{let I=ot.value.danger&&e.phase==="playing",X=e.isHumanTurn()?e.currentPlayer:e.localPlayerNumber;s.highlights.showDanger(I?B1(e,e.getLivingUnits().filter(lt=>lt.player!==X)):[])};for(let I of["turnChanged","actionResolved","unitDied","worldRebuilt","gameOver"])t.on(I,x);let _=()=>{let I=e.phase==="playing"?c.views():[];s.highlights.showRally(I.find(X=>X.player===e.currentPlayer)??I[0])};for(let I of["rallyChanged","turnChanged","actionResolved","unitDied"])t.on(I,_);let b=null,R=1,w=0,A=null;function W(){A!=null&&(clearTimeout(A),A=null)}function v(){clearTimeout(m),c.reset(),Rt({menuOpen:!1,battleStart:!1,skipping:!1,actionPreview:null,previewUnit:null,danger:!1})}let T=null;function O(I,{continueSeries:X=!1}={}){W(),v(),T=I,u.setEnabled(!1),h.enabled=!0,e.gameMode=I.mode,e.story=null,e.aiDifficulty=I.aiDifficulty||$n,e.aiDraftPreference=I.aiDraftPreference||"auto";let lt=I.seed!=null?I.seed:Date.now()>>>0;I.mode==="cvcpu"?X||(b={...I},delete b.seed,R=Math.max(1,Number(I.numGames)||1),w=0,If()):(b=null,R=1,w=0);let ft=(I.mode==="pvp"||I.mode==="online")&&I.mapMode==="short";e.settings=Vr({gridW:ft?27:I.gridW||ae.gridW,gridH:ft?15:I.gridH||ae.gridH,centerPlazaRadius:ft?.35:I.centerPlazaRadius||ae.centerPlazaRadius,maxTurns:ft?100:I.maxTurns||ae.maxTurns,draftPicksPerPlayer:Math.min(I.numUnits||ae.draftPicksPerPlayer,12),moveDurationMs:I.moveDurationMs!=null?I.moveDurationMs:ae.moveDurationMs}),e.rng.reseed(lt),e.clearUnits(),e.world=ah({w:e.settings.gridW,h:e.settings.gridH,centerPlazaRadius:e.settings.centerPlazaRadius,seed:lt}),s.view.setWorld(e.world),t.emit("worldRebuilt",{}),h.clearSelection(),Rt({screen:"game",phase:"draft",gameMode:I.mode,gameOver:null,battleStart:!1,previewUnit:null,story:null}),hh(n.ctx)}function j(I){let X=e.world,lt=co(I);for(let ft of lt){if(IE.has(X.type[ft.y][ft.x])||e.getUnitAtTile(ft.x,ft.y))continue;let bt=es({id:e.ids.next(),player:ft.player,classKey:ft.class,x:ft.x,y:ft.y,level:ft.level,tag:ft.tag||null});ft.facing&&(bt.facing={dx:ft.facing.dx,dy:ft.facing.dy}),e.addUnit(bt),s.units.addUnit(bt)}s.units.updateBorders()}function J(I){let X=Us(I);if(!X)return;W(),v(),b=null,u.setEnabled(!1),h.enabled=!0,nt();let lt=Tc(X.id),ft=Date.now()>>>0;e.gameMode="story",e.story={stageId:X.id,stageIndex:lt,objectives:X.objectives||{win:[{type:"eliminate"}],lose:[]}},e.aiDifficulty=ot.value.storyDifficulty,e.aiDraftPreference="auto",e.playerNames={1:"You",2:"Enemy"},e.localPlayerNumber=1,e.settings=Vr({gridW:X.map.w,gridH:X.map.h,maxTurns:X.maxTurns||ae.maxTurns,draftPicksPerPlayer:X.maxPlayerUnits||ae.draftPicksPerPlayer,moveDurationMs:ae.moveDurationMs}),e.rng.reseed(ft),e.clearUnits(),s.units.clear(),e.world=is(X.map),s.view.setWorld(e.world),t.emit("worldRebuilt",{}),j(X.map),h.clearSelection();let bt=Sc(X.classPool);Rt({screen:"game",phase:"draft",gameMode:"story",gameOver:null,battleStart:!1,previewUnit:null,story:{stageId:X.id,stageIndex:lt,objectives:[]}}),hh(n.ctx,{players:[1],picksPerPlayer:X.maxPlayerUnits,classPool:bt}),r.centerOn(Math.floor(e.world.w/2),Math.floor(e.world.h/2))}t.on("gameOver",()=>{if(e.gameMode!=="cvcpu"||!b)return;if(w++,w<R){let X=ot.value.gameOver;X&&Rt({gameOver:{...X,classRecord:null}}),W(),A=setTimeout(()=>{A=null,O({...b},{continueSeries:!0})},2e3)}});function P(){W(),v(),b=null,R=1,w=0,e.phase="draft",e.story=null,u.setEnabled(!1),h.enabled=!0,h.clearSelection(),s.units.clear(),e.clearUnits(),Rt({screen:"mode-select",gameOver:null,battleStart:!1,draft:null,previewUnit:null,selectedUnit:null,editor:null,story:null})}function F(I){let X=new Blob([JSON.stringify(I,null,2)],{type:"application/json"}),lt=URL.createObjectURL(X),ft=document.createElement("a"),bt=String(I.name||"map").replace(/[^\w\-]+/g,"_").slice(0,40);ft.href=lt,ft.download=`${bt||"map"}.json`,ft.click(),URL.revokeObjectURL(lt)}let H=null,Z=null,U=0,D="",K="Player 1",tt="Player 2";function nt(){if(H&&H.transport)try{H.transport.close()}catch{}H=null,a=I=>n.dispatch(I)}function B(I,X){e.localPlayerNumber=I,e.playerNames={1:X[1]||"Player 1",2:X[2]||"Player 2"},a=lt=>H.netplay.sendLocal(lt),O({mode:"online",mapMode:Z.mapMode,numUnits:Z.numUnits,seed:U}),H.netplay.markReady(),Rt({online:null})}function Q(I,X){H.netplay=new zc({transport:H.transport,controller:n,localPlayerNumber:I}),B(I,X)}function ht(){ot.value.online&&Rt({online:{...ot.value.online,error:"Connection lost."}})}Y.onlineStart=I=>{Z=I,nt(),Rt({online:{view:"menu",error:""}})},Y.onlineCancel=()=>{nt(),Rt({online:null})},Y.onlineHost=async I=>{D=I||"Player 1",U=(Date.now()^Math.random()*4294967295)>>>0;let X=new Ya;H={transport:X,netplay:null},X.onOpen=()=>Q(1,{1:D,2:tt}),X.onClose=ht;try{let lt=await X.createOffer(),ft=btoa(JSON.stringify({sdp:lt,seed:U,cfg:Z,name:D}));Rt({online:{view:"hosting",offer:ft,error:""}})}catch(lt){Rt({online:{view:"menu",error:lt.message||"Failed to create offer."}})}},Y.onlineHostConnect=async I=>{if(!(!H||!H.transport))try{let{sdp:X,name:lt}=JSON.parse(atob(String(I).trim()));tt=lt||"Player 2";let ft=ot.value.online||{};Rt({online:{...ft,error:"",waiting:!0}}),await H.transport.acceptAnswer(X)}catch(X){let lt=ot.value.online||{};Rt({online:{...lt,waiting:!1,error:X.message||"Invalid reply code."}})}},Y.onlineJoin=async(I,X)=>{D=X||"Player 2";try{let lt=JSON.parse(atob(String(I).trim()));U=lt.seed,Z=lt.cfg||{mapMode:"long",numUnits:ae.draftPicksPerPlayer},K=lt.name||"Player 1";let ft=new Ya;H={transport:ft,netplay:null},ft.onOpen=()=>Q(2,{1:K,2:D}),ft.onClose=ht;let bt=await ft.acceptOffer(lt.sdp),Kt=btoa(JSON.stringify({sdp:bt,name:D}));Rt({online:{view:"joined",answer:Kt,error:""}})}catch(lt){Rt({online:{view:"joining",error:lt.message||"Invalid host code."}})}},Y.startMatch=I=>O(I),Y.toModeSelect=()=>{nt(),P()},Y.openStorySelect=()=>{nt(),v(),e.phase="draft",W(),b=null,u.setEnabled(!1),h.enabled=!0,h.clearSelection(),s.units.clear(),e.clearUnits(),e.story=null,Rt({screen:"story-select",gameOver:null,battleStart:!1,draft:null,previewUnit:null,selectedUnit:null,editor:null,story:null,unlockedStageIndex:Rd()})},Y.startStage=I=>J(I),Y.setStoryDifficulty=I=>Rt({storyDifficulty:zg(I)}),Y.retryStage=()=>{let I=e.story?.stageId||ot.value.gameOver?.stageId;I&&J(I)},Y.nextStage=()=>{let I=ot.value.gameOver,X=I?.nextStageIndex!=null?I.nextStageIndex:e.story?e.story.stageIndex+1:-1,lt=Ln[X];lt?J(lt.id):Y.openStorySelect()},Y.draftPick=I=>{e.gameMode==="online"&&n.currentDraftPlayer!==e.localPlayerNumber||o({type:"draftPick",classKey:I})},Y.attack=()=>h.enterAttackMode(),Y.skill=I=>h.enterSkillMode(I),Y.endTurn=()=>h.endTurn(),Y.confirmFacing=()=>h.confirmFacing(),Y.undoMove=()=>h.undoMove(),Y.confirmAction=()=>h.commitFocused(),Y.cancel=()=>h.cancel(),Y.planRally=()=>h.enterRallyMode(),Y.startRally=()=>c.confirm(),Y.toggleRallyUnit=(I,X)=>c.toggle(I,X),Y.stopRally=I=>c.stop(I),Y.openSkills=()=>{let{isHumanTurn:I,actionState:X,availableSkills:lt,skillsOpen:ft}=ot.value;I&&!X.hasAttacked&&lt.length&&Rt({skillsOpen:!ft})},Y.toggleDanger=()=>{Rt({danger:!ot.value.danger}),x()},Y.followUnit=(I,X)=>s.tags.follow(I,X),Y.previewDamage=(I,X)=>s.tags.preview(I,X),Y.setPreference=(I,X)=>Rt({preferences:Xg({...l(),[I]:X})}),Y.cycleSpeed=()=>Y.setPreference("speed",l().speed===2?1:2),Y.skipTurn=()=>Rt({skipping:!0}),Y.playSound=I=>f.play(I),Y.openMenu=()=>Rt({menuOpen:!0}),Y.closeMenu=()=>Rt({menuOpen:!1}),Y.restart=()=>e.story?J(e.story.stageId):O(T),Y.quit=()=>e.story?Y.openStorySelect():Y.toModeSelect(),new Oc({input:h,state:e,view:s.view,camera:r,actions:Y,isPlaying:()=>ot.value.screen==="game"&&!ot.value.menuOpen&&!ot.value.gameOver,describe:I=>Rt({cursorText:H1(e,h,I)})}),Y.openEditor=()=>{nt(),W(),b=null,e.story=null,h.clearSelection(),h.enabled=!1,s.units.clear(),e.clearUnits(),Rt({screen:"editor",gameOver:null,battleStart:!1,draft:null,previewUnit:null,selectedUnit:null,editor:{},story:null}),u.open(ae.gridW,ae.gridH),r.centerOn(Math.floor(e.world.w/2),Math.floor(e.world.h/2))},Y.closeEditor=()=>{u.setEnabled(!1),P()},Y.editorSetTool=I=>u.setTool(I),Y.editorSetTileType=I=>u.setTileType(I),Y.editorSetHeight=I=>u.setHeight(I),Y.editorSetUnitPlayer=I=>u.setUnitPlayer(I),Y.editorSetUnitClass=I=>u.setUnitClass(I),Y.editorSetUnitLevel=I=>u.setUnitLevel(I),Y.editorSetUnitFacing=I=>u.setUnitFacing(I),Y.editorSetName=I=>u.setMapName(I),Y.editorResize=(I,X)=>u.resize(I,X),Y.editorNew=()=>u.newBlank(),Y.editorSave=()=>F(u.serialize()),Y.editorLoad=I=>{try{u.load(I)}catch(X){Rt({editor:{...ot.value.editor||{},error:X.message||"Invalid map."}})}},Y.editorError=I=>{Rt({editor:{...ot.value.editor||{},error:I||"Error."}})},Rt({screen:"mode-select"}),L1()}LE();
/*! Bundled license information:

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2023 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/lit-html.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directive.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directive-helpers.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directives/keyed.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directives/repeat.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directives/unsafe-html.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
