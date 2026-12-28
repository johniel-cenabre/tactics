var Qa=class{constructor(){this._handlers=new Map,this._any=new Set}on(t,e){let n=this._handlers.get(t);return n||(n=new Set,this._handlers.set(t,n)),n.add(e),()=>n.delete(e)}once(t,e){let n=this.on(t,s=>{n(),e(s)});return n}onAny(t){return this._any.add(t),()=>this._any.delete(t)}emit(t,e){let n=this._handlers.get(t);if(n)for(let s of[...n])s(e);if(this._any.size)for(let s of[...this._any])s(t,e)}clear(){this._handlers.clear(),this._any.clear()}};var se={gridW:35,gridH:25,centerPlazaRadius:.29,maxTurns:200,draftPicksPerPlayer:7,moveDurationMs:300},df={gridW:27,gridH:15,centerPlazaRadius:.35,maxTurns:100},cy=20;function zr(i,t=se.maxTurns){return t+Math.max(0,i-se.draftPicksPerPlayer)*cy}var Vr=typeof window<"u"&&(window.location.hostname==="localhost"||window.location.hostname==="127.0.0.1"||window.location.search.includes("dev=1"));function Gr(i={}){return{...se,...i}}var to=class{constructor(t=1){this._next=t}next(){return this._next++}reset(t=1){this._next=t}};function hy(i){let t=0;for(let e=0;e<i.length;e++)t=Math.imul(31,t)+i.charCodeAt(e),t=t>>>0;return t}function nh(i){let t=typeof i=="string"?hy(i):i>>>0;return function(){t=t+1831565813>>>0;let n=Math.imul(t^t>>>15,t|1);return n=(n^n>>>7)>>>0,n/4294967296}}var eo=class{constructor(t=Date.now()){this.reseed(t)}reseed(t){this.seed=t,this._next=nh(t)}next(){return this._next()}range(t,e){return t+this._next()*(e-t)}int(t,e){return Math.floor(t+this._next()*(e-t+1))}pick(t){return t[Math.floor(this._next()*t.length)]}shuffle(t){for(let e=t.length-1;e>0;e--){let n=Math.floor(this._next()*(e+1));[t[e],t[n]]=[t[n],t[e]]}return t}};var no=[{value:"easy",label:"Easy"},{value:"normal",label:"Normal"},{value:"hard",label:"Hard"}],Wn="normal",ih="easy",vi={easy:{plans:!1,weighs:!1,draft:"balanced"},normal:{plans:!0,weighs:!1,draft:"balanced"},hard:{plans:!0,weighs:!0,draft:"strongest"}},Pe={kill:12,finishing:1.5,threat:.15,crowd:.4,outnumbered:3,death:25,heal:.9,urgentHeal:1.5,reanimate:14,levelUp:14,approach:2.6,engage:1.5,center:14,powerup:4,company:.15};var io=class{constructor({seed:t}={}){this.settings=Gr(),this.rng=new eo(t??Date.now()),this.ids=new to(1),this.world=null,this.units=[],this.unitById=new Map,this.unitAtTileKey=new Map,this.phase="draft",this.gameMode="pvp",this.turnCount=0,this.round=1,this.currentPlayer=1,this.initiativeOrder=[],this.currentTurnIndex=0,this.hasMoved=!1,this.hasAttacked=!1,this.lastMove=null,this.deadCorpseCount=0,this.deathOrderSeq=0,this.powerups=new Map,this.powerupSpawnedTurnsLeft={30:!1,20:!1,10:!1},this.draft=uy(),this.story=null,this.localPlayerNumber=1,this.playerNames={1:"Player 1",2:"Player 2"},this.aiDifficulty=Wn,this.aiDraftPreference="auto"}get world_(){return this.world}tileKey(t,e){return e*this.world.w+t}addUnit(t){return this.units.push(t),this.unitById.set(t.id,t),t.hp>0&&this.unitAtTileKey.set(this.tileKey(t.x,t.y),t),t}getUnitById(t){return this.unitById.get(t)||null}getUnitAtTile(t,e){let n=this.unitAtTileKey.get(this.tileKey(t,e));return n&&n.hp>0?n:null}updateUnitTileIndex(t,e,n){if(e!=null&&n!=null){let s=this.tileKey(e,n);this.unitAtTileKey.get(s)===t&&this.unitAtTileKey.delete(s)}t.hp>0&&this.unitAtTileKey.set(this.tileKey(t.x,t.y),t)}removeUnitFromTileIndex(t){let e=this.tileKey(t.x,t.y);this.unitAtTileKey.get(e)===t&&this.unitAtTileKey.delete(e)}removeUnit(t){let e=this.units.indexOf(t);e>=0&&this.units.splice(e,1),this.unitById.delete(t.id),this.removeUnitFromTileIndex(t)}rebuildIndexes(){this.unitById.clear(),this.unitAtTileKey.clear();for(let t of this.units)this.unitById.set(t.id,t),t.hp>0&&this.unitAtTileKey.set(this.tileKey(t.x,t.y),t)}clearUnits(){this.units=[],this.unitById.clear(),this.unitAtTileKey.clear(),this.ids.reset(1),this.deadCorpseCount=0,this.deathOrderSeq=0}getLivingUnits(){return this.units.filter(t=>t.hp>0)}getLivingUnitsForPlayer(t){return this.units.filter(e=>e.hp>0&&e.player===t)}roundsLeft(){let t=this.settings.maxTurns-this.turnCount;return Math.ceil(t/Math.max(1,this.getLivingUnits().length))}getCoreLivingUnits(t){return this.units.filter(e=>e.hp>0&&e.player===t&&e.summonedBy==null)}getActiveUnit(){if(!this.initiativeOrder.length)return null;let t=this.initiativeOrder[this.currentTurnIndex];return this.getUnitById(t)}isHumanTurn(){return!(this.gameMode==="cvcpu"||(this.gameMode==="pvcpu"||this.gameMode==="story")&&this.currentPlayer!==1||this.gameMode==="online"&&this.currentPlayer!==this.localPlayerNumber)}isCPUPlayer(t){return this.gameMode==="pvcpu"&&t===2||this.gameMode==="story"&&t===2||this.gameMode==="cvcpu"}};function uy(){return{order:[],totalPicks:0,pickIndex:0,pickCountByPlayer:{1:0,2:0},availableClasses:new Set,classOrder:[],pendingClassKey:null,selectedClassKey:null,placementTiles:[]}}var et={PATH:0,GRASS:1,TREE:2,WATER:3,ROCK:4,BASE_TOP:5,BASE_BOTTOM:6,CENTER:7},ff={[et.PATH]:2976557,[et.GRASS]:2968109,[et.TREE]:1719578,[et.WATER]:1989278,[et.ROCK]:4872778,[et.BASE_TOP]:8014410,[et.BASE_BOTTOM]:4872826,[et.CENTER]:13940810};var We=(i,t,e)=>e*i.w+t;function Ke(i,t,e){if(t<0||t>=i.w||e<0||e>=i.h)return!1;let n=i.type[e][t];return!(n===et.TREE||n===et.WATER||n===et.ROCK)}function pf(i,t,e,n,s){let r=n.x,a=n.y,o=n.x-e.x,l=n.y-e.y,c=Math.abs(o)>=Math.abs(l)?o>0?1:o<0?-1:0:0,h=Math.abs(l)>Math.abs(o)?l>0?1:l<0?-1:0:0;if(c===0&&h===0)return{newGx:r,newGy:a,collisionDamage:0};let u=0;for(let f=0;f<s;f++){let m=r+c,g=a+h,y=m<0||m>=i.w||g<0||g>=i.h,d=!Ke(i,m,g),p=t.some(x=>x.hp>0&&x.id!==n.id&&x.x===m&&x.y===g);if(y||d||p){let x=Math.max(1,u*3+Math.ceil((e.str||0)*.3));return{newGx:r,newGy:a,collisionDamage:x}}r=m,a=g,u++}return{newGx:r,newGy:a,collisionDamage:0}}function dy(i,t,e,n){let s=[],r=i,a=t,o=e,l=n,c=Math.abs(o-r),h=Math.abs(l-a),u=r<o?1:-1,f=a<l?1:-1,m=c-h;for(;s.push({x:r,y:a}),!(r===o&&a===l);){let g=2*m;g>-h&&(m-=h,r+=u),g<c&&(m+=c,a+=f)}return s}function Ce(i,t,e,n,s){let r=dy(t,e,n,s);for(let a=1;a<r.length-1;a++){let o=r[a];if(!Ke(i,o.x,o.y))return!1}return!0}function bi(i,t,e,n,s,r){let a=new Map;a.set(We(i,t,e),0);let o=[{x:t,y:e,d:0}],l=0,c=[[0,1],[0,-1],[1,0],[-1,0]],h=s!=null&&r!=null,u=h?new Set(s.filter(f=>f.hp>0&&f.player!==r.player).map(f=>We(i,f.x,f.y))):null;for(;l<o.length;){let{x:f,y:m,d:g}=o[l++];if(!(g>=n))for(let[y,d]of c){let p=f+y,x=m+d;if(!Ke(i,p,x)||h&&u.has(We(i,p,x)))continue;let _=We(i,p,x);if(a.has(_))continue;let b=g+1;a.set(_,b),o.push({x:p,y:x,d:b})}}return a}function Os(i,t,e,n){let s=new Map,r=Math.max(0,t-n),a=Math.min(i.w-1,t+n),o=Math.max(0,e-n),l=Math.min(i.h-1,e+n);for(let c=o;c<=l;c++)for(let h=r;h<=a;h++){let u=Math.abs(h-t)+Math.abs(c-e);u>=1&&u<=n&&s.set(We(i,h,c),u)}return s}function es(i,t,e,n,s,r,a){if(t===n&&e===s)return[{x:t,y:e}];let o=new Set(r.filter(m=>m.hp>0&&m.player!==a.player).map(m=>We(i,m.x,m.y))),l=new Map,c=[{x:t,y:e}],h=0;l.set(We(i,t,e),null);let u=[[0,1],[0,-1],[1,0],[-1,0]],f=(m,g)=>Ke(i,m,g)&&!o.has(We(i,m,g));for(;h<c.length;){let{x:m,y:g}=c[h++];if(m===n&&g===s){let y=[],d={x:n,y:s};for(;d;)y.unshift(d),d=l.get(We(i,d.x,d.y));return y}for(let[y,d]of u){let p=m+y,x=g+d,_=We(i,p,x);l.has(_)||f(p,x)&&(l.set(_,{x:m,y:g}),c.push({x:p,y:x}))}}return null}function mf(i,t,e,n,s,r){if(!n||n.length===0)return null;let a=We(i,t,e),o=new Set;for(let g=0;g<n.length;g++){let y=n[g];y&&y.gx!=null&&y.gy!=null&&o.add(We(i,y.gx,y.gy))}if(o.size===0)return null;if(o.has(a))return{path:[{x:t,y:e}],target:{gx:t,gy:e}};let l=new Set(s.filter(g=>g.hp>0&&g.player!==r.player).map(g=>We(i,g.x,g.y))),c=new Map,h=[{x:t,y:e}],u=0;c.set(a,null);let f=[[0,1],[0,-1],[1,0],[-1,0]],m=(g,y)=>Ke(i,g,y)&&!l.has(We(i,g,y));for(;u<h.length;){let{x:g,y}=h[u++],d=We(i,g,y);if(o.has(d)){let p=[],x={x:g,y};for(;x;)p.unshift(x),x=c.get(We(i,x.x,x.y));return{path:p,target:{gx:g,gy:y}}}for(let p=0;p<f.length;p++){let x=g+f[p][0],_=y+f[p][1],b=We(i,x,_);c.has(b)||m(x,_)&&(c.set(b,{x:g,y}),h.push({x,y:_}))}}return null}function fy(i){return{hw:i.w*.95/2,hh:i.h*.95/2}}function sh(i,t){let{hw:e,hh:n}=fy(i),s=Math.floor((t.x+e)/.95),r=Math.floor((t.z+n)/.95);return s<0||s>=i.w||r<0||r>=i.h?null:{gx:s,gy:r}}var fe=["knight","mage","monk","ghoul","lancer","hunter","assassin","berserker","witch","ninja","samurai","werewolf","paladin","exorcist","bandit","ranger","blacksmith","alchemist","vampire","necromancer","barbarian","cannibal","shaman","oracle","amazon"],Ue={knight:{name:"Knight",gender:"male",hp:27,maxHp:27,mp:5,maxMp:5,str:14,agi:8,vit:14,dex:10,luk:4,int:7,range:1},mage:{name:"Mage",gender:"female",hp:16,maxHp:16,mp:22,maxMp:22,str:3,agi:3,vit:5,dex:4,luk:13,int:17,range:1},monk:{name:"Monk",gender:"male",hp:24,maxHp:24,mp:13,maxMp:13,str:10,agi:10,vit:12,dex:9,luk:11,int:10,range:1},ghoul:{name:"Ghoul",gender:"male",hp:23,maxHp:23,mp:6,maxMp:6,str:12,agi:9,vit:9,dex:11,luk:9,int:5,range:1},lancer:{name:"Lancer",gender:"female",hp:22,maxHp:22,mp:7,maxMp:7,str:13,agi:11,vit:10,dex:7,luk:5,int:8,range:2},hunter:{name:"Hunter",gender:"female",hp:18,maxHp:18,mp:9,maxMp:9,str:7,agi:5,vit:7,dex:16,luk:12,int:5,range:8},assassin:{name:"Assassin",gender:"female",hp:20,maxHp:20,mp:10,maxMp:10,str:9,agi:14,vit:6,dex:14,luk:10,int:4,range:1},berserker:{name:"Berserker",gender:"male",hp:30,maxHp:30,mp:3,maxMp:3,str:15,agi:7,vit:13,dex:8,luk:6,int:1,range:1},witch:{name:"Witch",gender:"female",hp:16,maxHp:16,mp:24,maxMp:24,str:5,agi:6,vit:4,dex:5,luk:14,int:14,range:3},ninja:{name:"Ninja",gender:"female",hp:21,maxHp:21,mp:11,maxMp:11,str:8,agi:15,vit:7,dex:12,luk:8,int:9,range:1},samurai:{name:"Samurai",gender:"male",hp:24,maxHp:24,mp:8,maxMp:8,str:11,agi:12,vit:8,dex:13,luk:7,int:6,range:1},werewolf:{name:"Werewolf",gender:"male",hp:25,maxHp:25,mp:4,maxMp:4,str:14,agi:13,vit:11,dex:6,luk:6,int:3,range:1},paladin:{name:"Paladin",gender:"male",hp:26,maxHp:26,mp:12,maxMp:12,str:12,agi:8,vit:16,dex:8,luk:10,int:11,range:1},exorcist:{name:"Exorcist",gender:"male",hp:21,maxHp:21,mp:14,maxMp:14,str:7,agi:5,vit:9,dex:6,luk:15,int:13,range:1},bandit:{name:"Bandit",gender:"male",hp:20,maxHp:20,mp:6,maxMp:6,str:9,agi:14,vit:6,dex:14,luk:13,int:4,range:1},ranger:{name:"Ranger",gender:"female",hp:19,maxHp:19,mp:10,maxMp:10,str:8,agi:10,vit:8,dex:12,luk:7,int:6,range:5},blacksmith:{name:"Blacksmith",gender:"female",hp:25,maxHp:25,mp:8,maxMp:8,str:13,agi:8,vit:12,dex:11,luk:12,int:2,range:1},alchemist:{name:"Alchemist",gender:"female",hp:17,maxHp:17,mp:13,maxMp:13,str:6,agi:6,vit:10,dex:5,luk:8,int:11,range:5},vampire:{name:"Vampire",gender:"female",hp:18,maxHp:18,mp:16,maxMp:16,str:10,agi:12,vit:3,dex:4,luk:3,int:12,range:1},necromancer:{name:"Necromancer",gender:"male",hp:20,maxHp:20,mp:20,maxMp:20,str:4,agi:4,vit:7,dex:3,luk:11,int:15,range:1},barbarian:{name:"Barbarian",gender:"male",hp:40,maxHp:40,mp:4,maxMp:4,str:16,agi:4,vit:15,dex:6,luk:3,int:2,range:1},cannibal:{name:"Cannibal",gender:"male",hp:22,maxHp:22,mp:7,maxMp:7,str:6,agi:11,vit:2,dex:13,luk:9,int:7,range:4},shaman:{name:"Shaman",gender:"male",hp:17,maxHp:17,mp:21,maxMp:21,str:4,agi:3,vit:3,dex:3,luk:16,int:16,range:4},oracle:{name:"Oracle",gender:"female",hp:19,maxHp:19,mp:19,maxMp:19,str:5,agi:7,vit:4,dex:10,luk:14,int:10,range:3},amazon:{name:"Amazon",gender:"female",hp:23,maxHp:23,mp:5,maxMp:5,str:11,agi:9,vit:11,dex:7,luk:4,int:3,range:3}},py=["hp","maxHp","mp","str","agi","vit","dex","luk","int"],gf=(()=>{let i={};for(let t of fe){let e=Ue[t];if(!e)continue;let n=py.map(r=>e[r]??0),s=n.reduce((r,a)=>r+a,0)/n.length;i[t]=n.reduce((r,a)=>r+(a-s)**2,0)/n.length}return i})();var Mi={knight:{primary:6908265,secondary:9127187,hair:11696641,cape:3355443,belt:9127187},mage:{primary:16776656,secondary:3355443,hair:13353955,cape:4853326},monk:{primary:16777188,secondary:16119285,hair:2889744,belt:657930},ghoul:{primary:32896,secondary:6636321,hair:32896,skin:32896},lancer:{primary:3169502,secondary:16776656,hair:15854290,cape:14423100},hunter:{primary:8421376,secondary:9584654,hair:7898731,cape:16119285},assassin:{primary:986695,secondary:16119285,hair:2621751,belt:8948621},berserker:{primary:657930,secondary:986695,hair:657930,cape:1118481},witch:{primary:3025977,secondary:9181740,hair:15330292,cape:2499631},ninja:{primary:267292,secondary:137541,hair:791074},samurai:{primary:13882323,secondary:3556687,hair:2039842},werewolf:{primary:4408907,secondary:2378091,hair:12632256,belt:466741},paladin:{primary:16445630,secondary:16774638,hair:12887172,cape:4286945,belt:4286945},exorcist:{primary:3881787,secondary:3881787,hair:16775930,cape:8488329},bandit:{primary:9125425,secondary:6045747,hair:14423100,cape:6710937},ranger:{primary:16775930,secondary:10913299,hair:16035328,cape:11402348,belt:10913299},blacksmith:{primary:13874819,secondary:9849600,hair:11696641,apron:9849600},alchemist:{primary:16738740,secondary:11154282,hair:16711807,cape:8900331},vampire:{primary:16704468,secondary:16704468,hair:1250066,cape:1250066,apron:1250066},necromancer:{primary:405028,secondary:405028,hair:7434350,cape:405028,belt:11372065},barbarian:{primary:11497041,secondary:6045747,hair:6045747,belt:11098894,skin:11497041},cannibal:{primary:11497041,secondary:8421504,hair:6045747,cape:16753920,belt:16753920,skin:11497041},shaman:{primary:15659512,secondary:3958098,hair:2828854,belt:14275268},oracle:{primary:16775930,secondary:16775930,hair:6045747,cape:16777215,belt:15712004,horns:15712004},amazon:{primary:11497041,secondary:11497041,hair:0,cape:331790,belt:0,horns:0,skin:11497041,apron:331790}},yf={knight:"https://creator.nightcafe.studio/jobs/OlIWpAye2LeM5gPkAGEI/OlIWpAye2LeM5gPkAGEI--1--xc223.jpg",mage:"https://media.craiyon.com/2025-08-13/bLqz0LbwSIynOcUHty4Maw.webp",monk:"https://cdnb.artstation.com/p/assets/images/images/028/576/499/large/ahruna-art-oct17.jpg?1594859688",ghoul:"https://i.pinimg.com/736x/d3/cc/41/d3cc41778d05dec0371a69e29659f792.jpg",lancer:"https://i.redd.it/zolf64gpoa0c1.jpg",hunter:"https://coolvibe.com/wp-content/uploads/2011/02/hunter.jpg",assassin:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQk2-NBPpPOU7duYgN_k_9oFKZ5hJjU28qyoA&s",berserker:"https://entertainment.inquirer.net/files/2016/07/top_bg.jpg",witch:"https://i.pinimg.com/736x/f5/8e/82/f58e8287100f851f6ea288c7704a6cfc.jpg",ninja:"https://i.pinimg.com/474x/02/88/60/0288609778e53701b7e64051d7164922.jpg",samurai:"https://files.idyllic.app/files/static/3120390?width=256&optimizer=image",werewolf:"https://i.pinimg.com/736x/1f/95/27/1f9527c6255465547d664f19dd11967c.jpg",paladin:"https://upload-os-bbs.hoyolab.com/upload/2023/12/01/84522063/a6a130d65b61025d979eda3750b0abd4_2602645990799609868.jpg?x-oss-process=image%2Fresize%2Cs_1000%2Fauto-orient%2C0%2Finterlace%2C1%2Fformat%2Cwebp%2Fquality%2Cq_70",exorcist:"https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/bdc0afb9-e917-4267-b7e6-2155f9c5c14c/detuach-b1b79b16-7fed-4175-b1a2-ca3d1bc6166b.jpg/v1/fill/w_1024,h_1449,q_75,strp/my_priest_by_domyzu_detuach-fullview.jpg?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7InBhdGgiOiIvZi9iZGMwYWZiOS1lOTE3LTQyNjctYjdlNi0yMTU1ZjljNWMxNGMvZGV0dWFjaC1iMWI3OWIxNi03ZmVkLTQxNzUtYjFhMi1jYTNkMWJjNjE2NmIuanBnIiwiaGVpZ2h0IjoiPD0xNDQ5Iiwid2lkdGgiOiI8PTEwMjQifV1dLCJhdWQiOlsidXJuOnNlcnZpY2U6aW1hZ2Uud2F0ZXJtYXJrIl0sIndtayI6eyJwYXRoIjoiL3dtL2JkYzBhZmI5LWU5MTctNDI2Ny1iN2U2LTIxNTVmOWM1YzE0Yy9kb215enUtNC5wbmciLCJvcGFjaXR5Ijo5NSwicHJvcG9ydGlvbnMiOjAuNDUsImdyYXZpdHkiOiJjZW50ZXIifX0.5ueq8PhVPSB7hz65z6Cok8mX7IGeIrsQzCOaVFpt1pU",bandit:"https://i.pinimg.com/736x/6b/15/b0/6b15b06ae23f690e20968bc87c370831.jpg",ranger:"https://i.redd.it/2nfikbmqpwoa1.jpg",blacksmith:"https://images-ng.pixai.art/images/orig/489d970a-890e-4523-8f99-c0ba2d6bfeae",alchemist:"https://pics.craiyon.com/2023-07-11/ddbb35d3d2614541a9ad13181838257d.webp",vampire:"https://files.idyllic.app/files/static/2567599?width=256&optimizer=image",necromancer:"https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/c77f367a-4886-467a-b509-a194cf9a6aca/dbq4hoj-c2811e28-2314-49ac-9c57-b2f7ab1ee170.jpg/v1/fill/w_1024,h_1434,q_75,strp/necromancer_by_johnathanchong_dbq4hoj-fullview.jpg?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7ImhlaWdodCI6Ijw9MTQzNCIsInBhdGgiOiIvZi9jNzdmMzY3YS00ODg2LTQ2N2EtYjUwOS1hMTk0Y2Y5YTZhY2EvZGJxNGhvai1jMjgxMWUyOC0yMzE0LTQ5YWMtOWM1Ny1iMmY3YWIxZWUxNzAuanBnIiwid2lkdGgiOiI8PTEwMjQifV1dLCJhdWQiOlsidXJuOnNlcnZpY2U6aW1hZ2Uub3BlcmF0aW9ucyJdfQ.vBO5eVep2-eoiZnpDxMvlWBsJ0_zfdGT_IAaPdqEv2k",barbarian:"https://image.lexica.art/full_jpg/dd171d51-f518-4ae9-949b-23f5d7a157be",cannibal:"https://i.pinimg.com/736x/de/57/d1/de57d1e7aa4dd2d8f052d48b06831cbd.jpg",shaman:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSu5cA7pf80ttFS_7xoEh8PME-wMgL_TiyJm5_OwoAomCx4PziM53gx_1U&s=10",oracle:"https://images.stockcake.com/public/a/3/d/a3d08448-237f-4c23-8660-43b615c9e3c9_large/desert-oracle-enchantress-stockcake.jpg",amazon:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTTnWAK4nkfgm8v-Ab35e3lkKOPOGTJzprr1w&s"},_f={knight:[1,.51,.13,.23],mage:[1,.53,.24,.19],monk:[.707,.62,.45,.13],ghoul:[.766,.31,.18,.22],lancer:[1.157,.5,.19,.14],hunter:[.75,.52,.24,.26],assassin:[.708,.73,.18,.34],berserker:[.686,.55,.22,.19],witch:[.562,.49,.22,.18],ninja:[.723,.57,.18,.25],samurai:[1,.52,.31,.57],werewolf:[1.143,.69,.24,.33],paladin:[.705,.61,.19,.23],exorcist:[.707,.47,.15,.17],bandit:[.715,.53,.27,.3],ranger:[.654,.51,.15,.18],blacksmith:[.6,.54,.16,.28],alchemist:[1,.48,.13,.25],vampire:[1,.55,.29,.36],necromancer:[.714,.52,.16,.22],barbarian:[.667,.53,.17,.26],cannibal:[.753,.48,.17,.3],shaman:[1,.42,.22,.25],oracle:[.571,.53,.17,.24],amazon:[.567,.49,.23,.3]};var wi={knight:[{name:"Brave",description:"Gain +1 STR and +1 VIT for 2 turns.",cost:3,target:"self",range:0,level:2,effectKey:"brave"},{name:"Dominate",description:"Steal 2 STR and 1 VIT from an enemy.",cost:6,target:"enemy",range:1,level:3,effectKey:"dominate"}],mage:[{name:"Arcane Bolt",description:"Deal INT-based damage to one enemy.",cost:6,target:"enemy",range:6,level:1,effectKey:"arcaneBolt",type:"spell"},{name:"Mana Drain",description:"Drain enemy MP based on INT.",cost:3,target:"enemy",range:6,level:2,effectKey:"manaDrain",type:"spell"}],monk:[{name:"Mantra",description:"Gain LUK based on INT for both ally and self for 2 turns.",cost:4,target:"ally",range:1,level:2,effectKey:"mantra"},{name:"Chakra",description:"Heal HP for both ally and self.",cost:8,target:"ally",range:4,level:3,effectKey:"chakra"}],ghoul:[{name:"Weaken",description:"Steal 2 VIT from an enemy.",cost:3,target:"enemy",range:1,level:2,effectKey:"weaken"},{name:"Feast",description:"Deal STR-based damage to enemy and heal self.",cost:4,target:"enemy",range:1,level:3,effectKey:"feast"}],lancer:[{name:"Impale",description:"Reduce target's AGI by 2 for 2 turns.",cost:4,target:"enemy",range:2,level:2,effectKey:"impale"},{name:"Pierce",description:"Deal STR-based damage through the defense.",cost:6,target:"enemy",range:2,level:3,effectKey:"pierce"}],hunter:[{name:"Focus",description:"Gain +3 DEX for 2 turns.",cost:3,target:"self",range:0,level:1,effectKey:"focus"},{name:"Snipe",description:"Deal long-ranged, DEX-based damage to one enemy.",cost:6,target:"enemy",range:12,level:2,effectKey:"snipe"}],assassin:[{name:"Cripple",description:"Steal 1 AGI from an enemy.",cost:4,target:"enemy",range:1,level:2,effectKey:"cripple"},{name:"Execute",description:"Deal AGI-based damage to one enemy.",cost:6,target:"enemy",range:1,level:3,effectKey:"execute"}],berserker:[{name:"Berserk",description:"Deal STR-based damage for -3 HP.",cost:0,hpCost:3,target:"enemy",range:1,level:2,effectKey:"berserk"},{name:"Bloodlust",description:"Gain STR and VIT based on lost HP for 1 turn.",cost:5,target:"self",range:0,level:3,effectKey:"bloodlust"}],witch:[{name:"Hex",description:"Steal 2 INT from an enemy.",cost:5,target:"enemy",range:4,level:1,effectKey:"hex",type:"spell"},{name:"Drain",description:"Steal HP and MP from an enemy based on INT.",cost:8,target:"enemy",range:4,level:2,effectKey:"drain",type:"spell"}],ninja:[{name:"Blind",description:"Steal 1 DEX from an enemy.",cost:4,target:"enemy",range:1,level:2,effectKey:"blind"},{name:"Shuriken",description:"Deal DEX-based ranged attack.",cost:6,target:"enemy",range:4,level:3,effectKey:"shuriken"}],samurai:[{name:"Iaido",description:"Gain +1 STR and +1 DEX for 2 turns.",cost:4,target:"self",range:0,level:2,effectKey:"iaido"},{name:"Chokuto",description:"Deal STR+DEX-based damage to one enemy.",cost:7,target:"enemy",range:1,level:3,effectKey:"chokuto"}],werewolf:[{name:"Bite",description:"Deal STR+AGI-based damage to one enemy.",cost:5,target:"enemy",range:1,level:2,effectKey:"bite"},{name:"Howl",description:"Gain +2 STR and +2 AGI for 2 turns.",cost:6,target:"self",range:0,level:3,effectKey:"howl"}],paladin:[{name:"Sacrifice",description:"Heal ally for -3 HP.",cost:1,hpCost:3,target:"ally",range:3,level:2,effectKey:"sacrifice"},{name:"Judgement",description:"Deal damage based on remaining HP.",cost:6,target:"enemy",range:1,level:3,effectKey:"judgement",type:"spell"}],exorcist:[{name:"Sanctuary",description:"Gain +1 ALL stats for both ally and self for 3 turns.",cost:4,target:"ally",range:4,level:1,effectKey:"sanctuary"},{name:"Exorcise",description:"Deal damage based on enemy lost HP.",cost:6,target:"enemy",range:3,level:2,effectKey:"exorcise",type:"spell"}],bandit:[{name:"Raid",description:"Steal 2 LUK from an enemy.",cost:3,target:"enemy",range:1,level:2,effectKey:"raid"},{name:"Ambush",description:"Deal LUK-based damage to one enemy.",cost:4,target:"enemy",range:1,level:3,effectKey:"ambush"}],ranger:[{name:"Wind walk",description:"Gain +3 AGI for 2 turns.",cost:5,target:"self",range:0,level:1,effectKey:"windWalk"},{name:"Power Shot",description:"Deal knockback damage to one enemy.",cost:7,target:"enemy",range:7,level:3,effectKey:"powerShot"}],blacksmith:[{name:"Forge",description:"Gain +2 STR for both ally and self for 2 turns.",cost:4,target:"ally",range:1,level:2,effectKey:"forge"},{name:"Fortify",description:"Gain +3 STR and +3 VIT for both ally and self for 2 turns.",cost:5,target:"ally",range:2,level:3,effectKey:"fortify"}],alchemist:[{name:"Poison",description:"Poison enemy for 2 turns.",cost:5,target:"enemy",range:5,level:1,effectKey:"poison"},{name:"Concoct",description:"Deal INT-based damage and add to 50% to LUK",cost:8,target:"enemy",range:7,level:2,effectKey:"concoct",type:"spell"}],vampire:[{name:"Gaze",description:"Steal 2 AGI and 2 VIT for 3 turns",cost:5,target:"enemy",range:4,level:1,effectKey:"gaze",type:"spell"},{name:"Blood Suck",description:"Absorb enemy HP based on your MP",cost:7,target:"enemy",range:1,level:2,effectKey:"bloodSuck"}],necromancer:[{name:"Debilitate",description:"Steal target's 3 HP and 3 VIT for 2 turns",cost:5,target:"enemy",range:5,level:1,effectKey:"debilitate",type:"spell"},{name:"Reanimate",description:"Resurrect dead unit to your control",cost:12,target:"self",range:0,level:2,effectKey:"reanimate"}],barbarian:[{name:"War Cry",description:"Gain VIT and LUK based on lost HP",cost:2,target:"self",range:0,level:1,effectKey:"warCry"},{name:"Bash",description:"Reduce target's AGI to 0 for 2 turns",cost:4,target:"enemy",range:1,level:2,effectKey:"bash"}],cannibal:[{name:"Gnaw",description:"Deal STR based damage to heal self",cost:3,target:"enemy",range:1,level:2,effectKey:"gnaw"},{name:"Infect",description:"Poison enemy for 3 turns",cost:4,target:"enemy",range:6,level:3,effectKey:"infect"}],shaman:[{name:"Vodoo",description:"Mirror damage for 2 turns",cost:4,target:"enemy",range:5,level:1,effectKey:"vodoo",type:"spell"},{name:"Malediction",description:"Deal INT+LUK-based damage to ALL stats for 2 turns",cost:6,target:"enemy",range:6,level:2,effectKey:"malediction",type:"spell"}],oracle:[{name:"Foresight",description:"Gain INT, DEX and MP based on INT for 2 turns",cost:4,target:"ally",range:6,level:1,effectKey:"foresight"},{name:"Overheal",description:"Heal ally for 2 turns",cost:7,target:"ally",range:6,level:2,effectKey:"overheal"}],amazon:[{name:"Skewer",description:"Deal DEX-based damage to AGI for 2 turns ",cost:4,target:"enemy",range:3,level:2,effectKey:"skewer"},{name:"Rapid",description:"Double attack for 1 turn",cost:6,target:"self",range:0,level:3,effectKey:"rapid"}]},my={brave:"Brave",dominate:"Dominate",arcaneBolt:"Arcane Bolt",manaDrain:"Mana Drain",mantra:"Mantra",chakra:"Chakra",weaken:"Weaken",feast:"Feast",impale:"Impale",pierce:"Pierce",focus:"Focus",snipe:"Snipe",execute:"Execute",cripple:"Cripple",berserk:"Berserk",bloodlust:"Bloodlust",hex:"Hex",drain:"Drain",shuriken:"Shuriken",blind:"Blind",iaido:"Iaido",chokuto:"Chokuto",bite:"Bite",howl:"Howl"},rh=new Map;function so(i){let t=rh.get(i);if(t!==void 0)return t;for(let e of Object.values(wi)){let n=e.find(s=>s.effectKey===i);if(n)return t=n.name,rh.set(i,t),t}return t=my[i]??i.replace(/([A-Z])/g," $1").replace(/^./,e=>e.toUpperCase()).trim(),rh.set(i,t),t}var gy=[["hp","maxHp",1],["mp","maxMp",0]];function Ns(i,t){i.tempBuffs=Mf(i,i.tempBuffs,t,1)}function ro(i,t){i.tempDebuffs=Mf(i,i.tempDebuffs,t,-1)}function vf(i){i.hp<=0||(i.tempBuffs=xf(i,i.tempBuffs,1),i.tempDebuffs=xf(i,i.tempDebuffs,-1))}function dn(i,t){let e=0;for(let n of i??[])e+=n[t]||0;return e}function $r(i,t){return dn(i.tempBuffs,t)-dn(i.tempDebuffs,t)}function Dn(i){return!!i.tempBuffs?.some(t=>t.doubleAttack)}function bf(i){return i.tempBuffs?.find(t=>t.vodoo!=null)?.vodoo??null}function Mf(i,t=[],e,n){let s=t.find(r=>r.effectKey===e.effectKey);return[...t.filter(r=>r!==s),wf(i,s,e,n)]}function xf(i,t=[],e){let n=t.map(s=>({...s,duration:s.duration-1}));for(let s of n)s.duration<=0&&wf(i,s,{},e);return n.filter(s=>s.duration>0)}function wf(i,t={},e,n){let s={...e};for(let[r,a,o]of gy){if(!t[a]&&!e[a])continue;let l=i[r];i[a]+=n*((e[a]||0)-(t[a]||0)),i[r]=Math.max(o,l+n*((e[r]||0)-(t[r]||0))),s[r]=(t[r]||0)+n*(i[r]-l)}return s}function Si(i){return i===1?{dx:0,dy:-1}:{dx:0,dy:1}}function kn(i,t,e,n){let s=Math.sign(e-i),r=Math.sign(n-t);return s===0&&r===0?null:{dx:s,dy:r}}function ns({id:i,player:t,classKey:e,x:n,y:s,level:r=1,tag:a=null}){let o=Ue[e],l=Mi[e]||Mi.knight;return{id:i,player:t,x:n,y:s,level:r,tag:a||null,facing:Si(t),name:o.name,class:e,hairColor:l.hair,hp:o.hp,maxHp:o.maxHp,mp:o.mp,maxMp:o.maxMp,str:o.str,agi:o.agi,vit:o.vit,dex:o.dex,luk:o.luk,int:o.int,range:o.range}}function Qt(i,t){return Math.max(0,(i[t]??0)+dn(i.tempBuffs,t)-dn(i.tempDebuffs,t))}function He(i){let t=Qt(i,"agi");return t>0?4+Math.floor(t*.4):0}function xy(i,t){let e=dn(i.tempBuffs,t),n=dn(i.tempDebuffs,t),s=String(i[t]??0);return e>0&&(s+=` <span class="stat-val-buff">+${e}</span>`),n>0&&(s+=` <span class="stat-val-debuff">-${n}</span>`),s}function vy(i){return i&&i.hp>0&&i.hp<=i.maxHp*.25}var by=["str","agi","vit","dex","luk","int"];function My(i){return{buffs:Sf(i?.tempBuffs),debuffs:Sf(i?.tempDebuffs)}}function Sf(i=[]){return i.filter(t=>t.effectKey).map(t=>({name:so(t.effectKey),detail:wy(t)}))}function wy({poison:i,heal:t}){return i>0?`${i} dmg/turn`:t>0?`${t} HP/turn`:""}function Wr(i){if(!i)return null;let t={};for(let s of by)t[s]=xy(i,s);let{buffs:e,debuffs:n}=My(i);return{id:i.id,player:i.player,name:i.name,class:i.class,level:i.level,hp:i.hp,maxHp:i.maxHp,mp:i.mp,maxMp:i.maxMp,range:i.range,lowHp:vy(i),poison:dn(i.tempDebuffs,"poison"),autoHeal:dn(i.tempBuffs,"heal"),buffs:e,debuffs:n,statsHtml:t}}var ah=.95,oh=1.03,Xr=1.12;function Ti(i,t){let e=t&&t.facing;if(!i||!e||e.dx===0&&e.dy===0)return 1;let n=i.x-t.x,s=i.y-t.y;if(n===0&&s===0)return 1;let r=Math.hypot(n,s),a=Math.hypot(e.dx,e.dy),o=n/r*(e.dx/a)+s/r*(e.dy/a);return o>=.5?ah:o<=-.5?Xr:oh}function lh(i){return Math.max(.001,Qt(i,"agi")+Qt(i,"luk")*.3)}function Ef(i,t,e){return e.next()*lh(t)<=Qt(i,"dex")*Ti(i,t)}function Tf(i,t,e){let n=Ef(i,t,e),s=0;if(n){let r=Qt(i,"str")*.7+Qt(i,"dex")*.2+Qt(i,"int")*.1-(Qt(t,"vit")*.3+Qt(t,"luk")*.2);s=Math.max(1,Math.floor(r))}return{isHit:n,damage:s}}function Af(i,t,e){let n=[Tf(i,t,e)];return Dn(i)&&t.hp>0&&n.push(Tf(i,t,e)),n}function Sy(i,t,e){if(!t||e<=0)return;let n=bf(t);if(n==null||n===t.id)return;let s=i.state.units.find(r=>r.id===n&&r.hp>0);s&&(s.hp=Math.max(0,s.hp-e),i.emit("floatingText",{gx:s.x,gy:s.y,text:String(e),kind:"vodoo"}),i.emit("unitStatsChanged",{unit:s}),s.hp<=0&&i.onDeath&&i.onDeath(s,t))}function qr(i,t){let{attacker:e,victim:n}=t,s=t.amount;if(t.isHeal){let o=n.hp;return n.hp=Math.min(n.maxHp,n.hp+s),i.emit("unitHealed",{healer:e,target:n,amount:n.hp-o}),i.emit("floatingText",{gx:n.x,gy:n.y,text:`+${s}`,kind:"heal"}),i.emit("unitStatsChanged",{unit:n}),!0}let r=n===e,a=!0;if(t.preHit!==void 0?a=t.preHit:!r&&!t.isSpell&&(a=Ef(e,n,i.rng)),a){!r&&!t.ignoreFacing&&(s=Math.max(1,Math.round(s*Ti(e,n))));let o=n.hp;n.hp=Math.max(0,n.hp-s),i.emit("unitDamaged",{attacker:e,victim:n,amount:o-n.hp}),i.emit("floatingText",{gx:n.x,gy:n.y,text:String(s),kind:"damage"}),i.emit("unitStatsChanged",{unit:n,selfCost:!!t.selfCost}),Sy(i,n,s),n.hp<=0&&i.onDeath&&i.onDeath(n,e)}else i.emit("floatingText",{gx:n.x,gy:n.y,text:"MISS",kind:"miss"});return a}function Rf(i,t,e,n){let{state:s}=i,r=pf(s.world,s.units,t,e,n),a=e.x,o=e.y;e.x=r.newGx,e.y=r.newGy,s.updateUnitTileIndex(e,a,o),i.emit("unitKnockback",{unit:e,from:{gx:a,gy:o},to:{gx:r.newGx,gy:r.newGy}}),r.collisionDamage>0?(qr(i,{attacker:t,victim:e,amount:r.collisionDamage,ignoreFacing:!0}),e.hp>0&&i.emit("powerupCheck",{unit:e})):e.hp>0&&i.emit("powerupCheck",{unit:e})}var Cf={brave(i){let{u:t}=i,e=1;i.buff(t,{str:e,vit:e},3),i.statText(t.x,t.y,`+${e} STR, +${e} VIT`,!0)},dominate(i){let{u:t,t:e}=i;if(!e)return;let n=2,s=1;e.str=Math.max(1,(e.str||0)-n),t.str=(t.str||0)+n,e.vit=Math.max(1,(e.vit||0)-s),t.vit=(t.vit||0)+s,i.statText(e.x,e.y,`-${n} STR and -${s} VIT`,!1),i.statText(t.x,t.y,`+${n} STR and +${s} VIT`,!0)},mantra(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"int")*.3));i.buff(t,{int:s},3),i.statText(t.x,t.y,`+${s} LUK`,!0),i.buff(e,{luk:s},3),i.statText(e.x,e.y,`+${s} LUK`,!0)},weaken(i){let{u:t,t:e}=i;if(!e)return;let n=2;e.vit=Math.max(1,(e.vit||0)-n),t.vit=(t.vit||0)+n,i.statText(e.x,e.y,`-${n} VIT`,!1),i.statText(t.x,t.y,`+${n} VIT`,!0)},impale(i){let{t}=i;if(!t)return;let e=2;i.debuff(t,{agi:e},3),i.statText(t.x,t.y,`-${e} AGI`,!1)},focus(i){let{u:t}=i,e=3;i.buff(t,{dex:e},3),i.statText(t.x,t.y,`+${e} DEX`,!0)},cripple(i){let{u:t,t:e}=i;if(!e)return;let n=1;e.agi=Math.max(1,(e.agi||0)-n),t.agi=(t.agi||0)+n,i.statText(e.x,e.y,`-${n} AGI`,!1),i.statText(t.x,t.y,`+${n} AGI`,!0)},bloodlust(i){let{u:t}=i,e=Math.max(1,Math.floor((t.maxHp-t.hp)*.2));i.buff(t,{str:e,vit:e},2),i.statText(t.x,t.y,`+${e} STR, +${e} VIT`,!0)},hex(i){let{u:t,t:e}=i;if(!e)return;let n=2;e.int=Math.max(1,(e.int||0)-n),t.int=(t.int||0)+n,i.statText(e.x,e.y,`-${n} INT`,!1),i.statText(t.x,t.y,`+${n} INT`,!0)},blind(i){let{u:t,t:e}=i;if(!e)return;let n=1;e.dex=Math.max(1,(e.dex||0)-n),t.dex=(t.dex||0)+n,i.statText(e.x,e.y,`-${n} DEX`,!1),i.statText(t.x,t.y,`+${n} DEX`,!0)},iaido(i){let{u:t}=i,e=1;i.buff(t,{str:e,dex:e},3),i.statText(t.x,t.y,`+${e} STR, +${e} DEX`,!0)},howl(i){let{u:t}=i,e=2;i.buff(t,{str:e,agi:e},3),i.statText(t.x,t.y,`+${e} STR, +${e} AGI`,!0)},sanctuary(i){let{u:t,t:e}=i,n=1;i.buff(t,{str:n,vit:n,dex:n,agi:n,int:n,luk:n},4),i.buff(e,{str:n,vit:n,dex:n,agi:n,int:n,luk:n},4),t.hp<t.maxHp&&(t.hp+=n),e.hp<e.maxHp&&(e.hp+=n),i.statText(t.x,t.y,`+${n} ALL STATS`,!0),i.statText(e.x,e.y,`+${n} ALL STATS`,!0)},raid(i){let{u:t,t:e}=i,n=2;e.luk=Math.max(1,(e.luk||0)-n),t.luk=(t.luk||0)+n,i.statText(e.x,e.y,`-${n} LUK`,!1),i.statText(t.x,t.y,`+${n} LUK`,!0)},windWalk(i){let{u:t}=i,e=3;i.buff(t,{agi:e},3),i.statText(t.x,t.y,`+${e} AGI`,!0)},forge(i){let{u:t,t:e}=i,n=2;i.buff(t,{str:n},3),i.buff(e,{str:n},3),i.statText(t.x,t.y,`+${n} STR`,!0),i.statText(e.x,e.y,`+${n} STR`,!0)},fortify(i){let{u:t,t:e}=i,n=3;i.buff(t,{str:n,vit:n},3),i.buff(e,{str:n,vit:n},3),i.statText(t.x,t.y,`+${n} STR, +${n} VIT`,!0),i.statText(e.x,e.y,`+${n} STR, +${n} VIT`,!0)},gaze(i){let{u:t,t:e}=i;if(!e)return;let n=2;i.debuff(e,{agi:n,vit:n},4),i.buff(t,{agi:n,vit:n},4),i.statText(e.x,e.y,`-${n} AGI, -${n} VIT`,!1),i.statText(t.x,t.y,`+${n} AGI, +${n} VIT`,!0)},debilitate(i){let{u:t,t:e}=i;if(!e)return;let n=3;i.debuff(e,{hp:n,maxHp:n,vit:n},3),i.buff(t,{hp:n,maxHp:n,vit:n},3),i.statText(e.x,e.y,`-${n} HP, -${n} VIT`,!1),i.statText(t.x,t.y,`+${n} HP, +${n} VIT`,!0)},warCry(i){let{u:t}=i,e=Math.max(2,Math.ceil((t.maxHp-t.hp)*.3));i.buff(t,{vit:e,luk:e},3),i.statText(t.x,t.y,`+${e} VIT, +${e} LUK`,!0)},bash(i){let{t}=i;if(!t)return;let e=t.agi+dn(t.tempBuffs,"agi");i.debuff(t,{agi:e},3),i.statText(t.x,t.y,`-${e} AGI`,!1)},foresight(i){let{u:t,t:e,getEff:n}=i,s=Math.max(2,Math.floor(n(t,"int")*.2));i.buff(t,{int:s,dex:s,mp:s,maxMp:s},3),i.statText(t.x,t.y,`+${s} INT, +${s} DEX, +${s} MP`,!0),e&&(i.buff(e,{int:s,dex:s,mp:s,maxMp:s},3),i.statText(e.x,e.y,`+${s} INT, +${s} DEX, +${s} MP`,!0))},overheal(i){let{u:t,t:e,getEff:n}=i,s=Math.max(1,Math.floor(n(t,"int")*.3+n(t,"luk")*.2));i.buff(t,{heal:s},3),i.statText(t.x,t.y,"Auto heal for 2 turns",!0),e&&(i.buff(e,{heal:s},3),i.statText(e.x,e.y,"Auto heal for 2 turns",!0))},rapid(i){let{u:t}=i;i.buff(t,{doubleAttack:!0},2),i.statText(t.x,t.y,"Double attack for 1 turn",!0)}};var Pf={arcaneBolt(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"int")*.9-(n(e,"int")*.4+n(e,"luk")*.3)));i.damage(e,s,{spell:!0})},pierce(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.6));i.damage(e,s)},snipe(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"dex")*.8-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},execute(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"agi")*.8-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},berserk(i){let{u:t,t:e,getEff:n}=i;e&&(i.damage(e,Math.max(1,Math.floor(n(t,"str")-(n(e,"vit")*.3+n(e,"luk")*.2)))),i.damage(t,3,{selfCost:!0}))},drain(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=n(e,"int")*.4+n(e,"luk")*.3,r=Math.max(1,Math.ceil(n(t,"int")*.7-s)),a=Math.min(e.mp,Math.max(1,Math.ceil(n(t,"int")*.4-s)));i.damage(e,r,{spell:!0}),i.damage(t,r,{heal:!0}),e.mp-=a,t.mp=Math.min(t.maxMp,t.mp+a),i.statText(t.x,t.y,`+${r} HP and +${a} MP`,!0),i.statText(e.x,e.y,`-${r} HP and -${a} MP`,!1)},shuriken(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"dex")*.7-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},chokuto(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.4+n(t,"dex")*.4-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},bite(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.7+n(t,"agi")*.1-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},judgement(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(t.maxHp-t.hp-(n(e,"int")*.2+n(e,"luk")*.1)));i.damage(e,s,{spell:!0})},exorcise(i){let{t,getEff:e}=i;if(!t)return;let n=Math.max(1,Math.floor((t.maxHp-t.hp)*1.3-(e(t,"int")*.2+e(t,"luk")*.1)));i.damage(t,n,{spell:!0})},ambush(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"luk")*.8-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},feast(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.8-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)&&i.damage(t,s,{heal:!0})},concoct(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"int")*.8-(n(e,"int")*.4+n(e,"luk")*.2)));i.damage(e,s,{spell:!0});let r=Math.max(1,Math.floor(s*.5));t.luk=Math.max(1,(t.luk||0)+r),i.statText(t.x,t.y,`+${r} LUK`,!0)},bloodSuck(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(t.mp*.6+n(t,"int")*.6-(e.hp*.3+n(e,"luk")*.1)));i.damage(e,s,{spell:!0})&&i.damage(t,s,{heal:!0})},gnaw(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s,{spell:!0}),i.damage(t,s,{heal:!0})},malediction(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"int")*.4+n(t,"luk")*.3-(n(e,"int")*.3+n(e,"luk")*.2))),r=Math.max(1,Math.ceil(s*.3));i.debuff(e,{luk:r,int:r,str:r,vit:r,agi:r,dex:r},3),i.damage(e,s,{spell:!0}),i.statText(e.x,e.y,`-${r} ALL STATS`,!1)},skewer(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"dex")*.8-(n(e,"vit")*.3+n(e,"luk")*.2)));i.debuff(e,{agi:s},3),i.statText(e.x,e.y,`-${s} AGI`,!1)}};var If={chakra(i){let{u:t,t:e,getEff:n}=i;i.damage(t,Math.max(1,Math.floor(n(t,"int")*.3+n(t,"luk")*.15)),{heal:!0}),e&&i.damage(e,Math.max(1,Math.floor(n(t,"int")*.3+n(e,"luk")*.15)),{heal:!0})},sacrifice(i){let{u:t,t:e,getEff:n}=i,s=Math.max(1,Math.floor(n(t,"int")*.5));i.damage(e,s,{heal:!0}),i.damage(t,3,{selfCost:!0})},manaDrain(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(e,"int")*.3));e.mp=Math.max(1,(e.mp||0)-s),t.mp=(t.mp||0)+s,i.statText(e.x,e.y,`-${s} MP`,!1),i.statText(t.x,t.y,`+${s} MP`,!0)}};var Lf={poison(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"luk")*.4-n(e,"luk")*.1));i.debuff(e,{poison:s},3),i.statText(e.x,e.y,`${s} poison for 2 turns`,!1)},infect(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"luk")*.4-n(e,"luk")*.1));i.debuff(e,{poison:s},4),i.statText(e.x,e.y,`${s} poison for 3 turns`,!1)},vodoo(i){let{u:t,t:e}=i;e&&(i.buff(t,{vodoo:e.id},3),i.statText(e.x,e.y,"Vodoo for 2 turns",!1))},powerShot(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"dex")*.6-(n(e,"vit")*.3+n(e,"luk")*.2)));if(i.damage(e,s)&&i.knockback){let a=Math.max(1,Math.floor(s*.2));i.knockback(t,e,a)}},reanimate(i){let{u:t,state:e}=i;if(!i.reanimate)return;let n=e.units,s=null,r=-1,a=null,o=-1,l=!1;for(let h=0;h<n.length;h++){let u=n[h];if(u.hp>0||u.isReanimated)continue;let f=u.deathOrder??0;f>=r&&(r=f,s=u),u.player===t.player&&(l=!0,f>=o&&(o=f,a=u))}let c=l?a:s;c&&i.reanimate(t,c)}};var Ty={...Cf,...Pf,...If,...Lf};function ao(i){return Ty[i]||null}function rn(i,t){return t?(t.summonedSkills&&t.summonedSkills.length>0?t.summonedSkills:t.class&&wi[t.class]?wi[t.class]:[]).map(n=>({...n,disabled:n.disabled===!0||t.level<(n.level||1)||n.hpCost&&t.hp<n.hpCost||n.cost!=null&&t.mp<n.cost||n.effectKey==="reanimate"&&i.deadCorpseCount<=0})):[]}function Yr(i,t,e){let n=[],s=e.range||0,{world:r}=i,a=t.x,o=t.y;if(e.target==="self")return n.push({gx:a,gy:o,targetUnit:null}),n;for(let l of i.units)if(!(l.hp<=0||Math.abs(a-l.x)+Math.abs(o-l.y)>s)){if(e.target==="enemy"){if(l.player===t.player)continue}else if(e.target==="ally"&&l.player!==t.player)continue;s>=2&&!Ce(r,a,o,l.x,l.y)||n.push({gx:l.x,gy:l.y,targetUnit:l})}return n}function Uf(i,t,e){let{world:n}=i,s=e.range||0,r=[];return e.target==="self"?(r.push({gx:t.x,gy:t.y}),r):(Os(n,t.x,t.y,s).forEach((o,l)=>{let c=l%n.w,h=l/n.w|0;s>=2&&!Ce(n,t.x,t.y,c,h)||r.push({gx:c,gy:h})}),r)}function Df(i,t,e,n,s={}){let r=n.effectKey,a=ao(r),o=so(r);i.emit("floatingText",{gx:t.x,gy:t.y,text:o,kind:"skill-name"});let l={u:t,t:e,state:i.state,rng:i.rng,getEff:Qt,damage:(c,h,u={})=>qr(i,{attacker:t,victim:c,amount:h,isHeal:u.heal,isSpell:u.spell,preHit:u.preHit,selfCost:u.selfCost}),buff:(c,h,u)=>Ns(c,{...h,effectKey:r,duration:u}),debuff:(c,h,u)=>ro(c,{...h,effectKey:r,duration:u}),statText:(c,h,u,f)=>i.emit("floatingText",{gx:c,gy:h,text:u,kind:f?"buff":"debuff"}),knockback:(c,h,u)=>Rf(i,c,h,u),reanimate:s.reanimate};a&&a(l),i.emit("unitStatsChanged",{unit:t}),e&&i.emit("unitStatsChanged",{unit:e}),i.emit("skillResolved",{unit:t,target:e,skill:n})}function ch({w:i,h:t,centerPlazaRadius:e,seed:n}){let s=Array.from({length:t},()=>Array(i).fill(!1)),r=Array.from({length:t},()=>Array(i).fill(0)),a=Array.from({length:t},()=>Array(i).fill(et.GRASS)),o=n!=null?nh(n):()=>Math.random(),l=Math.floor(i/2),c=Math.floor(t/2),h=l,u=0,f=l,m=t-1,g=2,y=3;function d(U,D,Z,tt){for(let nt=D;nt<=Z;nt++)if(!(nt<0||nt>=t))for(let H=-g;H<=g;H++){let Q=tt+H;Q<0||Q>=i||(s[nt][Q]=!0,a[nt][Q]=U,r[nt][Q]=1)}}d(et.BASE_TOP,u,u+y-1,h),d(et.BASE_BOTTOM,m-y+1,m,f),d(et.CENTER,c-1,c+1,l);let p=new Set,x=(U,D)=>Math.abs(U-l)<=2&&Math.abs(D-c)<=1,_=(U,D)=>{U<0||U>=i||D<0||D>=t||x(U,D)||p.add(D*i+U)},b=Math.floor(i/2),R=Math.floor(t/2),w=Math.min(i,t)*e,A=Math.max(60,(t+i)*2);for(let U=0;U<2;U++){let D=U===0?b-w:b+w,Z=U===0?Math.PI/2:-Math.PI/2,tt=U===0?Math.PI*3/2:Math.PI/2;for(let nt=0;nt<=A;nt++){let H=nt/A,Q=Z+H*(tt-Z),ht=D+w*Math.cos(Q),I=R+w*Math.sin(Q),X=Math.round(ht),lt=Math.round(I);_(X,lt),_(X+1,lt),_(X-1,lt),_(X,lt+1),_(X,lt-1)}}let W=[[0,1],[0,-1],[1,0],[-1,0]];for(let U=0;U<1;U++){let D=[];p.forEach(Z=>{let tt=Z%i,nt=Z/i|0;for(let[H,Q]of W){let ht=tt+H,I=nt+Q;if(ht<0||ht>=i||I<0||I>=t)continue;let X=I*i+ht;p.has(X)||D.push(X)}}),D.forEach(Z=>p.add(Z))}p.forEach(U=>{let D=U%i,Z=U/i|0;a[Z][D]===et.BASE_TOP||a[Z][D]===et.BASE_BOTTOM||a[Z][D]===et.CENTER||(s[Z][D]=!0,a[Z][D]=et.PATH,r[Z][D]=1)});let v=Math.round(b-w*1.6),T=Math.round(b+w*1.6),F=Math.round(b-w),j=Math.round(b+w),K=1;for(let U=c-K;U<=c+K;U++)if(!(U<0||U>=t))for(let D=v;D<=T;D++)D<0||D>=i||(s[U][D]=!0,a[U][D]!==et.CENTER&&a[U][D]!==et.BASE_TOP&&a[U][D]!==et.BASE_BOTTOM&&(a[U][D]=et.PATH),r[U][D]=Math.max(r[U][D],1));function P(U,D,Z,tt){let nt=Math.max(1,Math.min(U,D)),H=Math.min(t-2,Math.max(U,D)),Q=Math.max(1,Math.min(Z,tt)),ht=Math.min(i-2,Math.max(Z,tt));for(let I=nt;I<=H;I++)for(let X=Q;X<=ht;X++)a[I][X]===et.BASE_TOP||a[I][X]===et.BASE_BOTTOM||a[I][X]===et.CENTER||(s[I][X]=!0,a[I][X]=et.PATH,r[I][X]=1)}let N=3,B=3;P(u,u+N-1,F,h-1),P(u,u+N-1,h+1,j),P(m-B+1,m,F,f-1),P(m-B+1,m,f+1,j),d(et.BASE_TOP,u,u+y-1,h),d(et.BASE_BOTTOM,m-y+1,m,f),d(et.CENTER,c-1,c+1,l);for(let U=0;U<t;U++)for(let D=0;D<i;D++){if(s[U][D]||a[U][D]===et.BASE_TOP||a[U][D]===et.BASE_BOTTOM||a[U][D]===et.CENTER)continue;let Z=Math.abs(D-h)<=4&&Math.abs(U-u)<=3,tt=Math.abs(D-f)<=4&&Math.abs(U-m)<=3,nt=Z||tt,H=o();H<.55&&!nt?(a[U][D]=et.TREE,r[U][D]=1+Math.floor(o()*2)):H<.75||nt&&H<.5?(a[U][D]=et.WATER,r[U][D]=0):(a[U][D]=et.ROCK,r[U][D]=1+Math.floor(o()*2))}let J=[];for(let U=0;U<t;U++)for(let D=0;D<i;D++)a[U][D]===et.CENTER&&J.push({gx:D,gy:U});return{w:i,h:t,path:s,height:r,type:a,topBaseX:h,topBaseY:u,botBaseX:f,botBaseY:m,centerTiles:J}}function kf(i,t,e){let n=t===1?et.BASE_BOTTOM:et.BASE_TOP,s=[];for(let r=0;r<i.h;r++)for(let a=0;a<i.w;a++)i.type[r][a]===n&&(e&&e.has(r*i.w+a)||s.push({gx:a,gy:r}));return s}function Ei(i){if(i.centerTiles&&i.centerTiles.length>0)return i.centerTiles;let t=[];for(let e=0;e<i.h;e++)for(let n=0;n<i.w;n++)i.type[e][n]===et.CENTER&&t.push({gx:n,gy:e});return t}function Fs(i,t){let e=t===1?et.BASE_TOP:et.BASE_BOTTOM,n=[];for(let s=0;s<i.h;s++)for(let r=0;r<i.w;r++)i.type[s][r]===e&&n.push({gx:r,gy:s});return n}function Of(i,t){let e=Ei(i);if(e.length===0)return t;let n=s=>Math.min(...e.map(r=>Math.abs(s.gx-r.gx)+Math.abs(s.gy-r.gy)));return[...t].sort((s,r)=>n(s)-n(r))}var Xn=fe.reduce((i,t)=>(i[t]={battles:0,kills:0,deaths:0,wins:0,losses:0},i),{});function Nf(){for(let i of fe){let t=Xn[i];t&&(t.battles=0,t.kills=0,t.deaths=0,t.wins=0,t.losses=0)}}function Ey(i,t){if(!i||i.summonedBy==null||!Array.isArray(t))return i;let e=t.find(n=>n.id===i.summonedBy);return e??i}function Ff(i,t,e){if(!Vr)return;let s=Ey(i,e)?.class;if(fe.includes(s)&&Xn[s]&&Xn[s].kills++,t?.summonedBy!=null)return;let r=t?.class;fe.includes(r)&&Xn[r]&&Xn[r].deaths++}function Bf(i,t){if(!Vr)return null;for(let n of i)!n||!Xn[n.class]||(Xn[n.class].battles++,t!=null&&(n.player===t?Xn[n.class].wins++:Xn[n.class].losses++));let e=fe.map(n=>{let s=Xn[n],r=s.wins+s.losses||1;return{class:n,battles:s.battles,kills:s.kills,deaths:s.deaths,wins:s.wins,losses:s.losses,winRate:s.wins+s.losses>0?(s.wins/r*100).toFixed(1)+"%":"-",lossRate:s.wins+s.losses>0?(s.losses/r*100).toFixed(1)+"%":"-"}});return console.table(e),e}function Kr(i){return i.units.filter(t=>t.hp>0).sort((t,e)=>{let n=Qt(t,"agi"),s=Qt(e,"agi");return s!==n?s-n:Qt(e,"dex")-Qt(t,"dex")}).map(t=>t.id)}function Ay(i,t,e){let{world:n}=i,s=new Set(i.units.filter(u=>u.hp>0).map(u=>u.y*n.w+u.x)),r=(u,f)=>u>=0&&u<n.w&&f>=0&&f<n.h,a=(u,f)=>r(u,f)&&Ke(n,u,f)&&!s.has(f*n.w+u),o=e??(t.player===1?Math.PI:0),l=t.x-Math.round(Math.cos(o)),c=t.y+Math.round(Math.sin(o));if(a(l,c))return{gx:l,gy:c};let h=[[0,1],[0,-1],[1,0],[-1,0]];for(let[u,f]of h){let m=t.x+u,g=t.y+f;if(a(m,g))return{gx:m,gy:g}}return null}function Ry(i,t,e,n,s={}){let{state:r}=i,a=s.position&&s.position.gx!=null&&s.position.gy!=null?{gx:s.position.gx,gy:s.position.gy}:Ay(r,t,s.facingAngle);if(!a)return null;let o=e.class&&fe.includes(e.class)?e.class:"knight",l=e.hairColor!=null?e.hairColor:(Mi[o]||Mi.knight).hair,c=s.ownerPlayer!=null?s.ownerPlayer:t.player,h={id:r.ids.next(),player:c,x:a.gx,y:a.gy,level:e.level!=null?e.level:1,name:e.name!=null?e.name:"Summoned",class:o,hairColor:l,hp:e.hp!=null?e.hp:10,maxHp:e.maxHp!=null?e.maxHp:10,mp:e.mp!=null?e.mp:5,maxMp:e.maxMp!=null?e.maxMp:5,str:e.str!=null?e.str:5,agi:e.agi!=null?e.agi:5,vit:e.vit!=null?e.vit:5,dex:e.dex!=null?e.dex:5,luk:e.luk!=null?e.luk:5,int:e.int!=null?e.int:5,range:e.range!=null?e.range:1};s.omitSummonedBy||(h.summonedBy=t.id),Array.isArray(n)&&n.length>0&&(h.summonedSkills=n),r.addUnit(h);let u=r.phase==="playing"&&r.initiativeOrder.length>0&&r.currentTurnIndex>=0&&r.currentTurnIndex<r.initiativeOrder.length?r.initiativeOrder[r.currentTurnIndex]:null;if(r.initiativeOrder=Kr(r),u!=null){let f=r.initiativeOrder.indexOf(u);f>=0&&(r.currentTurnIndex=f)}return i.emit("unitSummoned",{unit:h,grayscale:!!s.useGrayscaleAppearance}),i.emit("initiativeChanged",{}),h}function Hf(i,t,e){let{state:n}=i;if(n.units.indexOf(e)===-1)return null;n.removeUnit(e),n.deadCorpseCount=Math.max(0,n.deadCorpseCount-1),i.emit("unitRemoved",{unit:e});let r=e.class&&fe.includes(e.class)?e.class:"knight",a=e.hairColor!=null?e.hairColor:(Mi[r]||Mi.knight).hair,o=x=>Math.max(1,Math.floor((x||0)*6/7)),l=o(e.maxHp-$r(e,"maxHp")),c=o(e.maxMp-$r(e,"maxMp")),h={name:"Reanimated "+e.name,class:r,hairColor:a,level:e.level,hp:l,maxHp:l,mp:c,maxMp:c,str:o(e.str),agi:o(e.agi),vit:o(e.vit),dex:o(e.dex),luk:o(e.luk),int:o(e.int),range:e.range},u=e.summonedSkills&&e.summonedSkills.length>0?e.summonedSkills.slice():(wi[r]||[]).slice(),f=new Set(n.units.filter(x=>x.hp>0).map(x=>x.y*n.world.w+x.x)),m=e.x,g=e.y,y=Ke(n.world,m,g)&&!f.has(g*n.world.w+m),d={useGrayscaleAppearance:!0,ownerPlayer:t.player,omitSummonedBy:!0};y&&(d.position={gx:m,gy:g});let p=Ry(i,t,h,u,d);return p&&(p.isReanimated=!0),p}function Zr(i,t,e,n={}){let{state:s}=i;return s.removeUnitFromTileIndex(t),t.isReanimated||s.deadCorpseCount++,t.deathOrder=++s.deathOrderSeq,Ff(e,t,s.units),i.emit("floatingText",{gx:t.x,gy:t.y,text:"DEAD",kind:"damage"}),i.emit("unitDied",{unit:t,killer:e}),s.units.filter(o=>o.summonedBy===t.id&&o.hp>0).map(o=>o.id).forEach(o=>{let l=s.getUnitById(o);l&&(l.hp=0,Zr(i,l,null,{skipSync:!0}))}),s.phase==="playing"&&s.initiativeOrder.length>0&&t.id===s.initiativeOrder[s.currentTurnIndex]}function Vf(i,t){return i.units.some(e=>e.player===t&&e.hp>0&&!e.summonedBy)}function Ai(i,t){return t&&i.units.find(e=>e.tag===t)||null}function zf(i,t){return!i||!t?.length?!1:t.some(e=>(e.x|0)===i.x&&(e.y|0)===i.y)}function hh(i,t){return t?.tiles?.length?t.tiles:t?.target==="enemyBase"&&i.world?Fs(i.world,1).map(e=>({x:e.gx,y:e.gy})):[]}function Cy(i){return!Vf(i,2)}function Py(i,t){let e=Ai(i,t.tag||"boss");return!e||e.hp<=0}function Iy(i,t){let e=Math.max(0,t.turns|0);return i.turnCount>=e}function Ly(i,t){let e=hh(i,t);if(e.length===0)return!1;let n=t.by==="all"?"all":"any",s;if(t.unitTag){let r=Ai(i,t.unitTag);s=r&&r.hp>0&&r.player===1?[r]:[]}else s=i.units.filter(r=>r.player===1&&r.hp>0&&!r.summonedBy);return s.length===0?!1:n==="all"?s.every(r=>zf(r,e)):s.some(r=>zf(r,e))}function Gf(i,t){if(!t||!t.type)return!1;switch(t.type){case"eliminate":return Cy(i);case"boss":return Py(i,t);case"survive":return Iy(i,t);case"reach":return Ly(i,t);default:return!1}}function Uy(i,t){let e=Ai(i,t.tag);return!e||e.hp<=0}function uh(i){let t=i.story;if(!t)return{outcome:null,title:null};let e=t.objectives||{win:[{type:"eliminate"}],lose:[]};if(!Vf(i,1))return{outcome:"lose",title:"Defeat \u2014 your army has fallen."};for(let s of e.lose||[])if(s.type==="protect"&&Uy(i,s))return{outcome:"lose",title:`Defeat \u2014 ${s.tag||"VIP"} was lost.`};return(e.win?.length?e.win:[{type:"eliminate"}]).every(s=>Gf(i,s))?{outcome:"win",title:"Victory!"}:{outcome:null,title:null}}function $f(i){let t=i.story;if(!t)return[];let e=t.objectives||{},n=[];for(let s of e.win||[])if(s.type==="eliminate"){let r=i.units.filter(a=>a.player===2&&a.hp>0&&!a.summonedBy).length;n.push({text:`Defeat all enemies (${r} remaining)`,done:r===0})}else if(s.type==="boss"){let r=Ai(i,s.tag||"boss"),a=!r||r.hp<=0;n.push({text:a?"Boss defeated":`Defeat boss: ${r?.name||s.tag}`,done:a})}else if(s.type==="survive"){let r=s.turns|0;n.push({text:`Hold out for ${Math.max(0,Math.ceil((r-i.turnCount)/Math.max(1,i.getLivingUnits?.().length??1)))} more rounds`,done:i.turnCount>=r})}else if(s.type==="reach"){let r=s.unitTag?`Escort ${s.unitTag} to the objective`:s.target==="enemyBase"?"Reach the enemy base":"Reach the objective";n.push({text:r,done:Gf(i,s)})}for(let s of e.lose||[])if(s.type==="protect"){let r=Ai(i,s.tag),a=r&&r.hp>0;n.push({text:a?`Protect ${r.name||s.tag}`:`${s.tag||"VIP"} fallen`,done:!a,danger:!0})}return n}function Wf(i,t){if(t.level>=3)return;let e=t.maxHp>0?t.hp/t.maxHp:1;t.level+=1;let n=s=>Math.max(1,Math.ceil(s*1.1));for(let s of["maxHp","maxMp"]){let r=$r(t,s);t[s]=n(t[s]-r)+r}t.hp=Math.max(1,Math.min(t.maxHp,Math.ceil(e*t.maxHp))),t.mp=Math.max(1,Math.min(t.maxMp,Math.ceil(e*t.maxMp))),t.str=n(t.str),t.agi=n(t.agi),t.vit=n(t.vit),t.dex=n(t.dex),t.luk=n(t.luk),t.int=n(t.int),t.range>3&&(t.range=n(t.range)),i.emit("levelUp",{unit:t,level:t.level}),i.emit("unitStatsChanged",{unit:t})}function Xf(i){let{state:t}=i,e=t.initiativeOrder.length;if(e===0)return;let n=t.getActiveUnit();if(n&&vf(n),n&&n.hp>0){let h=(n.mpOwed??0)+Qt(n,"int")*15;n.mpOwed=h%100,n.mp=Math.min(n.maxMp,n.mp+Math.floor(h/100)),i.emit("unitStatsChanged",{unit:n,selfCost:!0})}if(n&&n.hp>0){let h=n.x,u=n.y;t.world.type[u][h]===et.CENTER&&n.level===1&&Wf(i,n);let f=n.player===1?et.BASE_TOP:et.BASE_BOTTOM;t.world.type[u][h]===f&&n.level===2&&Wf(i,n)}if(t.turnCount++,t.turnCount>=t.settings.maxTurns){Dy(i);return}let s=t.currentTurnIndex,r=(s+1)%e,a=0;for(;a<e;){let h=t.getUnitById(t.initiativeOrder[r]);if(h&&h.hp>0)break;r=(r+1)%e,a++}let o=e>0&&r<=s;t.currentTurnIndex=r;let l=t.getActiveUnit();for(let h=0;h<e;h++){let u=t.getActiveUnit();if(!u||u.hp<=0)break;let f=dn(u.tempDebuffs,"poison");if(f<=0)break;if(u.hp=Math.max(0,u.hp-f),i.emit("floatingText",{gx:u.x,gy:u.y,text:String(f),kind:"poison"}),i.emit("unitStatsChanged",{unit:u}),u.hp<=0){Zr(i,u,null);let m=(t.currentTurnIndex+1)%e,g=0;for(;g<e;){let y=t.getUnitById(t.initiativeOrder[m]);if(y&&y.hp>0)break;m=(m+1)%e,g++}t.currentTurnIndex=m;continue}break}let c=t.getActiveUnit();if(c&&c.hp>0){let h=dn(c.tempBuffs,"heal");if(h>0){let u=c.hp;c.hp=Math.min(c.maxHp,c.hp+h);let f=c.hp-u;f>0&&(i.emit("floatingText",{gx:c.x,gy:c.y,text:`+${f}`,kind:"heal"}),i.emit("unitStatsChanged",{unit:c}))}}return t.currentPlayer=c&&c.hp>0?c.player:1,t.hasMoved=!1,t.hasAttacked=!1,t.lastMove=null,o&&(t.round++,t.initiativeOrder=Kr(t),t.currentTurnIndex=0),{unit:t.getActiveUnit(),currentPlayer:t.currentPlayer,turnCount:t.turnCount}}function qf(i){let{state:t}=i;if(t.phase!=="playing")return;if(t.story){let s=uh(t);s.outcome==="win"?is(i,1,s.title,"win"):s.outcome==="lose"&&is(i,2,s.title,"lose");return}let e=t.units.some(s=>s.player===1&&s.hp>0&&!s.summonedBy),n=t.units.some(s=>s.player===2&&s.hp>0&&!s.summonedBy);e?n||is(i,1):is(i,2)}function Dy(i){let{state:t}=i;if(t.story){let u=uh(t);u.outcome==="win"?is(i,1,u.title||"Victory \u2014 you held out!","win"):is(i,2,"Defeat \u2014 time ran out.","lose");return}let e=t.world,n=Ei(e),s=new Set(n.map(u=>u.gy*e.w+u.gx)),r=u=>t.units.filter(f=>f.hp>0&&f.player===u&&!f.summonedBy&&s.has(f.y*e.w+f.x)).length,a=u=>t.units.filter(f=>f.hp>0&&f.player===u&&!f.summonedBy).reduce((f,m)=>f+m.hp,0),o=r(1),l=r(2),c=null,h="";if(o>l)c=1,h=`Time's up! ${Jr(t,1)} wins! (${o} vs ${l} units on center base)`;else if(l>o)c=2,h=`Time's up! ${Jr(t,2)} wins! (${l} vs ${o} units on center base)`;else{let u=a(1),f=a(2);u>f?(c=1,h=`Time's up! Draw on center \u2014 ${Jr(t,1)} wins on total HP (${u} vs ${f})`):f>u?(c=2,h=`Time's up! Draw on center \u2014 ${Jr(t,2)} wins on total HP (${f} vs ${u})`):h=`Draw! (equal units on center: ${o}, equal HP)`}is(i,c,h)}function Jr(i,t){return i.playerNames[t]||`Player ${t}`}function is(i,t,e,n){let{state:s}=i;if(s.phase==="gameover")return;s.phase="gameover";let r=Bf(s.units,t),a=n||null;a==null&&s.story&&(a=t===1?"win":"lose"),i.emit("gameOver",{winner:t,title:e??`${Jr(s,t)} wins!`,classRecord:r,outcome:a,stageId:s.story?.stageId||null})}var Yf=["red","yellow","purple","blue","green"],Kf={red:15022389,yellow:16635957,purple:9315498,blue:2001125,green:4431943},ky={red:{str:4},yellow:{agi:4},purple:{int:4},blue:{dex:4}};function Oy(i){let{world:t}=i,e=Math.floor(t.h/2),n=[];for(let s=0;s<t.w;s++){let r=e;if(t.type[r][s]!==et.PATH||i.getUnitAtTile(s,r)!=null)continue;let a=i.tileKey(s,r);i.powerups.has(a)||n.push({gx:s,gy:r})}return n}function Zf(i,t){let{state:e,rng:n}=i,s=Oy(e);if(s.length===0)return;let r=s[Math.floor(n.next()*s.length)],a=Yf[Math.floor(n.next()*Yf.length)],o=e.tileKey(r.gx,r.gy);e.powerups.set(o,{type:a}),i.emit("powerupSpawned",{key:o,type:a,gx:r.gx,gy:r.gy,turnsLeft:t})}function dh(i,t){let{state:e}=i,n=e.tileKey(t.x,t.y),s=e.powerups.get(n);if(s){if(e.powerups.delete(n),i.emit("powerupCollected",{key:n,type:s.type,unit:t,gx:t.x,gy:t.y}),s.type==="green")t.hp=Math.min(t.maxHp,t.hp+6),i.emit("floatingText",{gx:t.x,gy:t.y,text:"+6 HP",kind:"buff"});else{let r=ky[s.type];Ns(t,{...r,effectKey:`${s.type}Gem`,duration:3});let[[a,o]]=Object.entries(r);i.emit("floatingText",{gx:t.x,gy:t.y,text:`+${o} ${a.toUpperCase()}`,kind:"buff"})}i.emit("unitStatsChanged",{unit:t}),i.emit("buffAnimation",{unit:t})}}function Ny(i,t=[1,2]){let e=i;if(t.length===1)return Array(e).fill(t[0]);let n=[1];for(let s=0;s<Math.floor((e-1)/2);s++)n.push(2,2,1,1);return e%2===1?n.push(2):(n.push(2,2),n.push(1)),n}function Rn(i){return i.draft.order[i.draft.pickIndex]}function oo(i){let t=Rn(i);return i.draft.pickCountByPlayer[t]+1}function fh(i,t={}){let{state:e,rng:n}=i,s=t.picksPerPlayer!=null?t.picksPerPlayer:e.settings.draftPicksPerPlayer,r=t.players?.length?t.players:[1,2],a;t.classPool instanceof Set?a=[...t.classPool]:Array.isArray(t.classPool)?a=[...t.classPool]:a=[...fe],e.phase="draft",e.deathOrderSeq=0,e.deadCorpseCount=0,e.powerups.clear(),e.powerupSpawnedTurnsLeft={30:!1,20:!1,10:!1};let o=e.draft;o.order=Ny(s,r),o.totalPicks=o.order.length,o.pickIndex=0,o.pickCountByPlayer={1:0,2:0},o.availableClasses=new Set(a),o.classOrder=n.shuffle([...a]),o.pendingClassKey=null,o.selectedClassKey=null,o.placementTiles=[],i.emit("draftStarted",{player:Rn(e),pickCount:oo(e),picksPerPlayer:s})}function Jf(i,t){let{state:e}=i,n=e.draft;if(!n.availableClasses.has(t)||n.pendingClassKey)return!1;n.pendingClassKey=t;let s=Rn(e),r=new Set(e.units.map(o=>e.tileKey(o.x,o.y))),a=kf(e.world,s,r);return n.placementTiles=Of(e.world,a),i.emit("draftPickChosen",{player:s,classKey:t,placementTiles:n.placementTiles}),!0}function jf(i,t,e){let{state:n}=i,s=n.draft;if(!s.pendingClassKey)return!1;let r=Rn(n),a=n.tileKey(t,e);if(!s.placementTiles.some(h=>n.tileKey(h.gx,h.gy)===a))return!1;let o=s.pendingClassKey,l=ns({id:n.ids.next(),player:r,classKey:o,x:t,y:e});n.addUnit(l),i.emit("unitPlaced",{unit:l}),s.availableClasses.delete(o),s.pendingClassKey=null,s.placementTiles=[],s.pickCountByPlayer[r]++,s.pickIndex++;let c=s.totalPicks!=null?s.totalPicks:2*n.settings.draftPicksPerPlayer;return s.pickIndex>=c?(i.emit("draftComplete",{}),!0):(i.emit("draftTurnChanged",{player:Rn(n),pickCount:oo(n),picksPerPlayer:n.settings.draftPicksPerPlayer}),!0)}var lo=class{constructor(t,e){this.state=t,this.events=e,this.animator=null,this._chain=Promise.resolve(),this._deathAnims=[],this.ctx={state:t,rng:t.rng,emit:(n,s)=>e.emit(n,s),onDeath:(n,s)=>this._onDeath(n,s)},e.on("unitDied",({unit:n})=>{this._deathAnims.push(this._anim("animateDeath",n))}),e.on("powerupCheck",({unit:n})=>{n&&n.hp>0&&dh(this.ctx,n)})}setAnimator(t){this.animator=t}_onDeath(t,e){Zr(this.ctx,t,e)}async _anim(t,...e){if(this.animator&&typeof this.animator[t]=="function")try{await this.animator[t](...e)}catch(n){console.error(`[animator] ${t}`,n)}}async _awaitDeathAnims(){if(this._deathAnims.length===0)return;let t=this._deathAnims;this._deathAnims=[],await Promise.all(t)}async _resolveDeathsAndCheckGameOver(){await this._awaitDeathAnims(),qf(this.ctx)}dispatch(t){let e=()=>this._apply(t);return this._chain=this._chain.then(e,e),this._chain}async _apply(t){switch(t.type){case"move":return this._move(t);case"undoMove":return this._undoMove(t);case"attack":return this._attack(t);case"skill":return this._skill(t);case"endTurn":return this._endTurn(t);case"draftPick":return this._draftPick(t);case"draftPlace":return this._draftPlace(t);default:console.warn("[dispatch] unknown intent",t)}}async _move(t){let{state:e}=this,n=e.getUnitById(t.unitId);if(!n||n.hp<=0||e.hasMoved||n.id!==e.initiativeOrder[e.currentTurnIndex])return;let s=es(e.world,n.x,n.y,t.toGx,t.toGy,e.units,n);if(!s||s.length<=1)return;let r=n.x,a=n.y,o=n.facing;await this._anim("animateMove",n,s);let l=s[s.length-1],c=s[s.length-2];n.x=l.x,n.y=l.y,n.facing=kn(c.x,c.y,l.x,l.y)||n.facing,e.updateUnitTileIndex(n,r,a),e.hasMoved=!0;let h=e.powerups.size;dh(this.ctx,n);let u=!e.hasAttacked&&e.powerups.size===h;e.lastMove=u?{unitId:n.id,gx:r,gy:a,facing:o}:null,this.events.emit("unitMoved",{unit:n,from:{gx:r,gy:a},to:{gx:n.x,gy:n.y},path:s}),e.story&&await this._resolveDeathsAndCheckGameOver(),e.phase==="playing"&&this._finishAction(n)}async _undoMove(t){let{state:e}=this,n=e.lastMove,s=e.getUnitById(t.unitId);if(!s||!n||n.unitId!==s.id||e.hasAttacked||s.id!==e.initiativeOrder[e.currentTurnIndex])return;let r={gx:s.x,gy:s.y};s.x=n.gx,s.y=n.gy,s.facing=n.facing,e.updateUnitTileIndex(s,r.gx,r.gy),e.hasMoved=!1,e.lastMove=null,this.events.emit("moveUndone",{unit:s,from:r}),this.events.emit("actionResolved",{unit:s})}async _attack(t){let{state:e}=this,n=e.getUnitById(t.unitId),s=e.getUnitById(t.targetId);if(!n||n.hp<=0||!s||s.hp<=0||e.hasAttacked||n.id!==e.initiativeOrder[e.currentTurnIndex])return;n.facing=kn(n.x,n.y,s.x,s.y)||n.facing;let r=t.strikes||Af(n,s,e.rng);e.hasAttacked=!0,e.lastMove=null,this.events.emit("unitAttack",{attacker:n,target:s,strikes:r}),await this._anim("animateAttack",n,s,r,a=>{if(s.hp<=0)return;let o=r[a];o&&qr(this.ctx,{attacker:n,victim:s,amount:o.damage,preHit:o.isHit})}),await this._resolveDeathsAndCheckGameOver(),await this._finishAction(n)}async _skill(t){let{state:e}=this,n=e.getUnitById(t.unitId);if(!n||n.hp<=0||e.hasAttacked||n.id!==e.initiativeOrder[e.currentTurnIndex])return;let r=rn(e,n)[t.skillIndex];if(!r||r.disabled)return;let a=t.targetId!=null?e.getUnitById(t.targetId):null;if(r.target==="enemy"&&(!a||a.hp<=0))return;a&&(a.x!==n.x||a.y!==n.y)&&(n.facing=kn(n.x,n.y,a.x,a.y)||n.facing),n.mp=Math.max(0,n.mp-(r.cost||0)),e.hasAttacked=!0,e.lastMove=null,this.events.emit("unitSkill",{unit:n,target:a,skill:r});let o=!1,l=()=>{o||(o=!0,Df(this.ctx,n,a,r,{reanimate:(c,h)=>Hf(this.ctx,c,h)}))};await this._anim("animateSkill",n,a,r,l),l(),await this._resolveDeathsAndCheckGameOver(),await this._finishAction(n)}async _endTurn(t){let{state:e}=this;if(e.phase!=="playing"||t&&t.unitId!=null&&t.unitId!==e.initiativeOrder[e.currentTurnIndex])return;let n=e.getActiveUnit();n&&t?.facing&&(n.facing=t.facing,this.events.emit("unitFacingChanged",{unit:n})),await this._doEndTurn()}async _doEndTurn(){let{state:t}=this,e=Xf(this.ctx);await this._resolveDeathsAndCheckGameOver(),t.phase==="playing"&&(this._maybeSpawnPowerups(),e&&this.events.emit("turnChanged",e),this.events.emit("afterEndTurn",{unit:t.getActiveUnit()}))}async _finishAction(t){let{state:e}=this;e.phase==="playing"&&(t.hp<=0?await this._doEndTurn():e.hasMoved&&e.hasAttacked?this.events.emit("turnEndRequested",{unit:t}):this.events.emit("actionResolved",{unit:t}))}_maybeSpawnPowerups(){let{state:t}=this,e=t.settings.maxTurns-t.turnCount;for(let n of[30,20,10])e<=n&&!t.powerupSpawnedTurnsLeft[n]&&(Zf(this.ctx,e),t.powerupSpawnedTurnsLeft[n]=!0)}_draftPick(t){Jf(this.ctx,t.classKey)}_draftPlace(t){jf(this.ctx,t.gx,t.gy)}startPlaying(){let{state:t}=this;t.phase="playing",t.turnCount=0,t.round=1,t.lastMove=null,t.initiativeOrder=Kr(t),t.currentTurnIndex=0,t.hasMoved=!1,t.hasAttacked=!1;let e=t.getActiveUnit();t.currentPlayer=e?e.player:1,this.events.emit("playingStarted",{unit:e,currentPlayer:t.currentPlayer}),this.events.emit("turnChanged",{unit:e,currentPlayer:t.currentPlayer,turnCount:0})}get currentDraftPlayer(){return Rn(this.state)}};var Fy=new Set(Object.values(et)),By=new Set(fe),Hy=new Set([et.TREE,et.WATER,et.ROCK]),ph=5,mh=50;function co(i){if(!i||typeof i!="object")return{ok:!1,error:"Map is not an object."};if(i.version!==1)return{ok:!1,error:`Unsupported map version: ${i.version}`};let t=i.w|0,e=i.h|0;if(t<ph||t>mh||e<ph||e>mh)return{ok:!1,error:`Map size must be ${ph}\u2013${mh} (got ${t}\xD7${e}).`};if(!Array.isArray(i.type)||i.type.length!==e)return{ok:!1,error:"type must be an array of h rows."};if(!Array.isArray(i.height)||i.height.length!==e)return{ok:!1,error:"height must be an array of h rows."};for(let n=0;n<e;n++){let s=i.type[n],r=i.height[n];if(!Array.isArray(s)||s.length!==t)return{ok:!1,error:`type row ${n} must have length ${t}.`};if(!Array.isArray(r)||r.length!==t)return{ok:!1,error:`height row ${n} must have length ${t}.`};for(let a=0;a<t;a++){let o=s[a],l=r[a];if(!Fy.has(o))return{ok:!1,error:`Invalid tile type at (${a},${n}): ${o}`};if(l!==0&&l!==1&&l!==2)return{ok:!1,error:`Invalid height at (${a},${n}): ${l}`}}}if(i.units!=null){if(!Array.isArray(i.units))return{ok:!1,error:"units must be an array."};for(let n=0;n<i.units.length;n++){let s=i.units[n];if(!s||typeof s!="object")return{ok:!1,error:`units[${n}] is invalid.`};if(s.player!==1&&s.player!==2)return{ok:!1,error:`units[${n}].player must be 1 or 2.`};if(!By.has(s.class))return{ok:!1,error:`units[${n}].class is unknown: ${s.class}`};let r=s.level!=null?s.level|0:1;if(r<1||r>3)return{ok:!1,error:`units[${n}].level must be 1\u20133.`};let a=s.x|0,o=s.y|0;if(a<0||a>=t||o<0||o>=e)return{ok:!1,error:`units[${n}] position (${a},${o}) out of bounds.`};if(s.tag!=null&&typeof s.tag!="string")return{ok:!1,error:`units[${n}].tag must be a string.`}}}return{ok:!0}}function gh(i,t,e="Untitled"){let n=Array.from({length:t},()=>Array(i).fill(et.GRASS)),s=Array.from({length:t},()=>Array(i).fill(0));return{version:1,name:e,w:i,h:t,type:n,height:s,units:[]}}function yh(i,t=[],e="Untitled"){let n=i.type.map(a=>a.slice()),s=i.height.map(a=>a.slice()),r=t.map(a=>{let o={player:a.player,class:a.class,level:a.level!=null?a.level:1,x:a.x,y:a.y,facing:a.facing?{dx:a.facing.dx,dy:a.facing.dy}:Si(a.player)};return a.tag&&(o.tag=a.tag),o});return{version:1,name:e||"Untitled",w:i.w,h:i.h,type:n,height:s,units:r}}function ss(i){let t=co(i);if(!t.ok)throw new Error(t.error);let{w:e,h:n}=i,s=i.type.map(x=>x.slice()),r=i.height.map(x=>x.slice()),a=Array.from({length:n},()=>Array(e).fill(!1)),o=[],l=0,c=0,h=0,u=0,f=0,m=0;for(let x=0;x<n;x++)for(let _=0;_<e;_++){let b=s[x][_];a[x][_]=!Hy.has(b),b===et.CENTER&&o.push({gx:_,gy:x}),b===et.BASE_TOP&&(l+=_,c+=x,h++),b===et.BASE_BOTTOM&&(u+=_,f+=x,m++)}let g=h>0?Math.round(l/h):Math.floor(e/2),y=h>0?Math.round(c/h):0,d=m>0?Math.round(u/m):Math.floor(e/2),p=m>0?Math.round(f/m):n-1;return{w:e,h:n,path:a,height:r,type:s,topBaseX:g,topBaseY:y,botBaseX:d,botBaseY:p,centerTiles:o}}function ho(i){let t=co(i);if(!t.ok)throw new Error(t.error);return(i.units||[]).map(e=>{let n={player:e.player,class:e.class,level:e.level!=null?e.level|0:1,x:e.x|0,y:e.y|0,facing:e.facing&&(e.facing.dx!=null||e.facing.dy!=null)?{dx:e.facing.dx|0,dy:e.facing.dy|0}:Si(e.player)};return e.tag&&(n.tag=e.tag),n})}var zy=i=>i<.5?2*i*i:1-(-2*i+2)**2/2,fo=i=>1-(1-i)*(1-i),Qn=i=>i,uo=class{constructor(){this._tweens=new Set,this._running=!1,this._raf=null,this._lastTime=0,this.timeScale=1,this.onFrame=null}get active(){return this._tweens.size>0}add({duration:t,onUpdate:e,onComplete:n,ease:s=zy}){let r={elapsed:0,duration:Math.max(0,t),onUpdate:e,onComplete:n,ease:s,done:!1,cancel:()=>{this._tweens.delete(r)}};return this._tweens.add(r),this._ensureRunning(),r}during(t,e,n){return this.add({duration:t,onUpdate:e,onComplete:n,ease:Qn})}_ensureRunning(){this._running||(this._running=!0,this._lastTime=performance.now(),this._raf=requestAnimationFrame(this._tick))}_tick=t=>{let e=Math.max(0,t-this._lastTime)*this.timeScale;this._lastTime=t;for(let n of[...this._tweens]){n.elapsed+=e;let s=n.duration===0?1:Math.min(1,n.elapsed/n.duration),r=n.ease(s);try{n.onUpdate(r,s)}catch(a){console.error("[tween] onUpdate error",a)}if(s>=1&&(this._tweens.delete(n),n.onComplete))try{n.onComplete()}catch(a){console.error("[tween] onComplete error",a)}}this.onFrame&&this.onFrame(),this._tweens.size>0?this._raf=requestAnimationFrame(this._tick):(this._running=!1,this._raf=null)};clear(){this._tweens.clear(),this._raf&&cancelAnimationFrame(this._raf),this._running=!1,this._raf=null}};var Wu="160";var Vy=0,Qf=1,Gy=2;var P0=1,$y=2,ri=3,Fi=0,gn=1,De=2;var ki=0,cr=1,tp=2,ep=3,np=4,Wy=5,hs=100,Xy=101,qy=102,ip=103,sp=104,Yy=200,Ky=201,Zy=202,Jy=203,Qh=204,tu=205,jy=206,Qy=207,t_=208,e_=209,n_=210,i_=211,s_=212,r_=213,a_=214,o_=0,l_=1,c_=2,$o=3,h_=4,u_=5,d_=6,f_=7,I0=0,p_=1,m_=2,Oi=0,g_=1,y_=2,__=3,x_=4,v_=5,b_=6;var L0=300,dr=301,fr=302,eu=303,nu=304,yl=306,iu=1e3,Bn=1001,su=1002,Xe=1003,rp=1004;var _h=1005;var fn=1006,M_=1007;var gs=1008;var Ni=1009,w_=1010,S_=1011,Xu=1012,U0=1013,Ui=1014,Di=1015,da=1016,D0=1017,k0=1018,fs=1020,T_=1021,Hn=1023,E_=1024,A_=1025,ps=1026,pr=1027,R_=1028,O0=1029,C_=1030,N0=1031,F0=1033,xh=33776,vh=33777,bh=33778,Mh=33779,ap=35840,op=35841,lp=35842,cp=35843,B0=36196,hp=37492,up=37496,dp=37808,fp=37809,pp=37810,mp=37811,gp=37812,yp=37813,_p=37814,xp=37815,vp=37816,bp=37817,Mp=37818,wp=37819,Sp=37820,Tp=37821,wh=36492,Ep=36494,Ap=36495,P_=36283,Rp=36284,Cp=36285,Pp=36286;var Wo=2300,Xo=2301,Sh=2302,Ip=2400,Lp=2401,Up=2402;var H0=3e3,ms=3001,I_=3200,L_=3201,U_=0,D_=1,pn="",Ae="srgb",Ge="srgb-linear",qu="display-p3",_l="display-p3-linear",qo="linear",pe="srgb",Yo="rec709",Ko="p3";var Bs=7680,z0=7681;var V0=517;var Dp=519,k_=512,O_=513,N_=514,G0=515,F_=516,B_=517,H_=518,z_=519,ru=35044,xl=35048;var kp="300 es",au=1035,oi=2e3,Zo=2001,Bi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},Ze=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Th=Math.PI/180,ou=180/Math.PI;function li(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ze[i&255]+Ze[i>>8&255]+Ze[i>>16&255]+Ze[i>>24&255]+"-"+Ze[t&255]+Ze[t>>8&255]+"-"+Ze[t>>16&15|64]+Ze[t>>24&255]+"-"+Ze[e&63|128]+Ze[e>>8&255]+"-"+Ze[e>>16&255]+Ze[e>>24&255]+Ze[n&255]+Ze[n>>8&255]+Ze[n>>16&255]+Ze[n>>24&255]).toLowerCase()}function je(i,t,e){return Math.max(t,Math.min(e,i))}function V_(i,t){return(i%t+t)%t}function Eh(i,t,e){return(1-e)*i+e*t}function Op(i){return(i&i-1)===0&&i!==0}function lu(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function ai(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function oe(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var ct=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(je(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Xt=class i{constructor(t,e,n,s,r,a,o,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],m=n[5],g=n[8],y=s[0],d=s[3],p=s[6],x=s[1],_=s[4],b=s[7],R=s[2],w=s[5],A=s[8];return r[0]=a*y+o*x+l*R,r[3]=a*d+o*_+l*w,r[6]=a*p+o*b+l*A,r[1]=c*y+h*x+u*R,r[4]=c*d+h*_+u*w,r[7]=c*p+h*b+u*A,r[2]=f*y+m*x+g*R,r[5]=f*d+m*_+g*w,r[8]=f*p+m*b+g*A,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,f=o*l-h*r,m=c*r-a*l,g=e*u+n*f+s*m;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/g;return t[0]=u*y,t[1]=(s*c-h*n)*y,t[2]=(o*n-s*a)*y,t[3]=f*y,t[4]=(h*e-s*l)*y,t[5]=(s*r-o*e)*y,t[6]=m*y,t[7]=(n*l-c*e)*y,t[8]=(a*e-n*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Ah.makeScale(t,e)),this}rotate(t){return this.premultiply(Ah.makeRotation(-t)),this}translate(t,e){return this.premultiply(Ah.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Ah=new Xt;function $0(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Jo(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function G_(){let i=Jo("canvas");return i.style.display="block",i}var Np={};function oa(i){i in Np||(Np[i]=!0,console.warn(i))}var Fp=new Xt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),Bp=new Xt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),po={[Ge]:{transfer:qo,primaries:Yo,toReference:i=>i,fromReference:i=>i},[Ae]:{transfer:pe,primaries:Yo,toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[_l]:{transfer:qo,primaries:Ko,toReference:i=>i.applyMatrix3(Bp),fromReference:i=>i.applyMatrix3(Fp)},[qu]:{transfer:pe,primaries:Ko,toReference:i=>i.convertSRGBToLinear().applyMatrix3(Bp),fromReference:i=>i.applyMatrix3(Fp).convertLinearToSRGB()}},$_=new Set([Ge,_l]),re={enabled:!0,_workingColorSpace:Ge,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!$_.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,t,e){if(this.enabled===!1||t===e||!t||!e)return i;let n=po[t].toReference,s=po[e].fromReference;return s(n(i))},fromWorkingColorSpace:function(i,t){return this.convert(i,this._workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this._workingColorSpace)},getPrimaries:function(i){return po[i].primaries},getTransfer:function(i){return i===pn?qo:po[i].transfer}};function hr(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Rh(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Hs,jo=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Hs===void 0&&(Hs=Jo("canvas")),Hs.width=t.width,Hs.height=t.height;let n=Hs.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Hs}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Jo("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=hr(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(hr(e[n]/255)*255):e[n]=hr(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},W_=0,Qo=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:W_++}),this.uuid=li(),this.data=t,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Ch(s[a].image)):r.push(Ch(s[a]))}else r=Ch(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Ch(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?jo.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var X_=0,_n=class i extends Bi{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Bn,s=Bn,r=fn,a=gs,o=Hn,l=Ni,c=i.DEFAULT_ANISOTROPY,h=pn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:X_++}),this.uuid=li(),this.name="",this.source=new Qo(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ct(0,0),this.repeat=new ct(1,1),this.center=new ct(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Xt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof h=="string"?this.colorSpace=h:(oa("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=h===ms?Ae:pn),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==L0)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case iu:t.x=t.x-Math.floor(t.x);break;case Bn:t.x=t.x<0?0:1;break;case su:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case iu:t.y=t.y-Math.floor(t.y);break;case Bn:t.y=t.y<0?0:1;break;case su:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return oa("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===Ae?ms:H0}set encoding(t){oa("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=t===ms?Ae:pn}};_n.DEFAULT_IMAGE=null;_n.DEFAULT_MAPPING=L0;_n.DEFAULT_ANISOTROPY=1;var te=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],m=l[5],g=l[9],y=l[2],d=l[6],p=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-y)<.01&&Math.abs(g-d)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+y)<.1&&Math.abs(g+d)<.1&&Math.abs(c+m+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let _=(c+1)/2,b=(m+1)/2,R=(p+1)/2,w=(h+f)/4,A=(u+y)/4,W=(g+d)/4;return _>b&&_>R?_<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(_),s=w/n,r=A/n):b>R?b<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),n=w/s,r=W/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=A/r,s=W/r),this.set(n,s,r,e),this}let x=Math.sqrt((d-g)*(d-g)+(u-y)*(u-y)+(f-h)*(f-h));return Math.abs(x)<.001&&(x=1),this.x=(d-g)/x,this.y=(u-y)/x,this.z=(f-h)/x,this.w=Math.acos((c+m+p-1)/2),this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},cu=class extends Bi{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new te(0,0,t,e),this.scissorTest=!1,this.viewport=new te(0,0,t,e);let s={width:t,height:e,depth:1};n.encoding!==void 0&&(oa("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===ms?Ae:pn),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:fn,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new _n(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(t,e,n=1){(this.width!==t||this.height!==e||this.depth!==n)&&(this.width=t,this.height=e,this.depth=n,this.texture.image.width=t,this.texture.image.height=e,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.texture=t.texture.clone(),this.texture.isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new Qo(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},ci=class extends cu{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},tl=class extends _n{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Xe,this.minFilter=Xe,this.wrapR=Bn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var hu=class extends _n{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Xe,this.minFilter=Xe,this.wrapR=Bn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Hi=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],f=r[a+0],m=r[a+1],g=r[a+2],y=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=f,t[e+1]=m,t[e+2]=g,t[e+3]=y;return}if(u!==y||l!==f||c!==m||h!==g){let d=1-o,p=l*f+c*m+h*g+u*y,x=p>=0?1:-1,_=1-p*p;if(_>Number.EPSILON){let R=Math.sqrt(_),w=Math.atan2(R,p*x);d=Math.sin(d*w)/R,o=Math.sin(o*w)/R}let b=o*x;if(l=l*d+f*b,c=c*d+m*b,h=h*d+g*b,u=u*d+y*b,d===1-o){let R=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=R,c*=R,h*=R,u*=R}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],f=r[a+1],m=r[a+2],g=r[a+3];return t[e]=o*g+h*u+l*m-c*f,t[e+1]=l*g+h*f+c*u-o*m,t[e+2]=c*g+h*m+o*f-l*u,t[e+3]=h*g-o*u-l*f-c*m,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),f=l(n/2),m=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*m*g,this._y=c*m*u-f*h*g,this._z=c*h*g+f*m*u,this._w=c*h*u-f*m*g;break;case"YXZ":this._x=f*h*u+c*m*g,this._y=c*m*u-f*h*g,this._z=c*h*g-f*m*u,this._w=c*h*u+f*m*g;break;case"ZXY":this._x=f*h*u-c*m*g,this._y=c*m*u+f*h*g,this._z=c*h*g+f*m*u,this._w=c*h*u-f*m*g;break;case"ZYX":this._x=f*h*u-c*m*g,this._y=c*m*u+f*h*g,this._z=c*h*g-f*m*u,this._w=c*h*u+f*m*g;break;case"YZX":this._x=f*h*u+c*m*g,this._y=c*m*u+f*h*g,this._z=c*h*g-f*m*u,this._w=c*h*u-f*m*g;break;case"XZY":this._x=f*h*u-c*m*g,this._y=c*m*u-f*h*g,this._z=c*h*g+f*m*u,this._w=c*h*u+f*m*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=n+o+u;if(f>0){let m=.5/Math.sqrt(f+1);this._w=.25/m,this._x=(h-l)*m,this._y=(r-c)*m,this._z=(a-s)*m}else if(n>o&&n>u){let m=2*Math.sqrt(1+n-o-u);this._w=(h-l)/m,this._x=.25*m,this._y=(s+a)/m,this._z=(r+c)/m}else if(o>u){let m=2*Math.sqrt(1+o-n-u);this._w=(r-c)/m,this._x=(s+a)/m,this._y=.25*m,this._z=(l+h)/m}else{let m=2*Math.sqrt(1+u-n-o);this._w=(a-s)/m,this._x=(r+c)/m,this._y=(l+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(je(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*t._w+n*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let m=1-e;return this._w=m*a+e*this._w,this._x=m*n+e*this._x,this._y=m*s+e*this._y,this._z=m*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=a*u+this._w*f,this._x=n*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=Math.random(),e=Math.sqrt(1-t),n=Math.sqrt(t),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(e*Math.cos(s),n*Math.sin(r),n*Math.cos(r),e*Math.sin(s))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},C=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Hp.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Hp.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Ph.copy(this).projectOnVector(t),this.sub(Ph)}reflect(t){return this.sub(Ph.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(je(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=(Math.random()-.5)*2,e=Math.random()*Math.PI*2,n=Math.sqrt(1-t**2);return this.x=n*Math.cos(e),this.y=n*Math.sin(e),this.z=t,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ph=new C,Hp=new Hi,hi=class{constructor(t=new C(1/0,1/0,1/0),e=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(On.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(On.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=On.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,On):On.fromBufferAttribute(r,a),On.applyMatrix4(t.matrixWorld),this.expandByPoint(On);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),mo.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),mo.copy(n.boundingBox)),mo.applyMatrix4(t.matrixWorld),this.union(mo)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return!(t.x<this.min.x||t.x>this.max.x||t.y<this.min.y||t.y>this.max.y||t.z<this.min.z||t.z>this.max.z)}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return!(t.max.x<this.min.x||t.min.x>this.max.x||t.max.y<this.min.y||t.min.y>this.max.y||t.max.z<this.min.z||t.min.z>this.max.z)}intersectsSphere(t){return this.clampPoint(t.center,On),On.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(jr),go.subVectors(this.max,jr),zs.subVectors(t.a,jr),Vs.subVectors(t.b,jr),Gs.subVectors(t.c,jr),Ri.subVectors(Vs,zs),Ci.subVectors(Gs,Vs),rs.subVectors(zs,Gs);let e=[0,-Ri.z,Ri.y,0,-Ci.z,Ci.y,0,-rs.z,rs.y,Ri.z,0,-Ri.x,Ci.z,0,-Ci.x,rs.z,0,-rs.x,-Ri.y,Ri.x,0,-Ci.y,Ci.x,0,-rs.y,rs.x,0];return!Ih(e,zs,Vs,Gs,go)||(e=[1,0,0,0,1,0,0,0,1],!Ih(e,zs,Vs,Gs,go))?!1:(yo.crossVectors(Ri,Ci),e=[yo.x,yo.y,yo.z],Ih(e,zs,Vs,Gs,go))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,On).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(On).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ti[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ti[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ti[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ti[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ti[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ti[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ti[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ti[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ti),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},ti=[new C,new C,new C,new C,new C,new C,new C,new C],On=new C,mo=new hi,zs=new C,Vs=new C,Gs=new C,Ri=new C,Ci=new C,rs=new C,jr=new C,go=new C,yo=new C,as=new C;function Ih(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){as.fromArray(i,r);let o=s.x*Math.abs(as.x)+s.y*Math.abs(as.y)+s.z*Math.abs(as.z),l=t.dot(as),c=e.dot(as),h=n.dot(as);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var q_=new hi,Qr=new C,Lh=new C,ui=class{constructor(t=new C,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):q_.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Qr.subVectors(t,this.center);let e=Qr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Qr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Lh.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Qr.copy(t.center).add(Lh)),this.expandByPoint(Qr.copy(t.center).sub(Lh))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},ei=new C,Uh=new C,_o=new C,Pi=new C,Dh=new C,xo=new C,kh=new C,el=class{constructor(t=new C,e=new C(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ei)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=ei.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ei.copy(this.origin).addScaledVector(this.direction,e),ei.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Uh.copy(t).add(e).multiplyScalar(.5),_o.copy(e).sub(t).normalize(),Pi.copy(this.origin).sub(Uh);let r=t.distanceTo(e)*.5,a=-this.direction.dot(_o),o=Pi.dot(this.direction),l=-Pi.dot(_o),c=Pi.lengthSq(),h=Math.abs(1-a*a),u,f,m,g;if(h>0)if(u=a*l-o,f=a*o-l,g=r*h,u>=0)if(f>=-g)if(f<=g){let y=1/h;u*=y,f*=y,m=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),m=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),m=-u*u+f*(f+2*l)+c;else f<=-g?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),m=-u*u+f*(f+2*l)+c):f<=g?(u=0,f=Math.min(Math.max(-r,-l),r),m=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),m=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),m=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Uh).addScaledVector(_o,f),m}intersectSphere(t,e){ei.subVectors(t.center,this.origin);let n=ei.dot(this.direction),s=ei.dot(ei)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,a=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,a=(t.min.y-f.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(o=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,ei)!==null}intersectTriangle(t,e,n,s,r){Dh.subVectors(e,t),xo.subVectors(n,t),kh.crossVectors(Dh,xo);let a=this.direction.dot(kh),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Pi.subVectors(this.origin,t);let l=o*this.direction.dot(xo.crossVectors(Pi,xo));if(l<0)return null;let c=o*this.direction.dot(Dh.cross(Pi));if(c<0||l+c>a)return null;let h=-o*Pi.dot(kh);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},me=class i{constructor(t,e,n,s,r,a,o,l,c,h,u,f,m,g,y,d){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,u,f,m,g,y,d)}set(t,e,n,s,r,a,o,l,c,h,u,f,m,g,y,d){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=f,p[3]=m,p[7]=g,p[11]=y,p[15]=d,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/$s.setFromMatrixColumn(t,0).length(),r=1/$s.setFromMatrixColumn(t,1).length(),a=1/$s.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let f=a*h,m=a*u,g=o*h,y=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=m+g*c,e[5]=f-y*c,e[9]=-o*l,e[2]=y-f*c,e[6]=g+m*c,e[10]=a*l}else if(t.order==="YXZ"){let f=l*h,m=l*u,g=c*h,y=c*u;e[0]=f+y*o,e[4]=g*o-m,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=m*o-g,e[6]=y+f*o,e[10]=a*l}else if(t.order==="ZXY"){let f=l*h,m=l*u,g=c*h,y=c*u;e[0]=f-y*o,e[4]=-a*u,e[8]=g+m*o,e[1]=m+g*o,e[5]=a*h,e[9]=y-f*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let f=a*h,m=a*u,g=o*h,y=o*u;e[0]=l*h,e[4]=g*c-m,e[8]=f*c+y,e[1]=l*u,e[5]=y*c+f,e[9]=m*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let f=a*l,m=a*c,g=o*l,y=o*c;e[0]=l*h,e[4]=y-f*u,e[8]=g*u+m,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=m*u+g,e[10]=f-y*u}else if(t.order==="XZY"){let f=a*l,m=a*c,g=o*l,y=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+y,e[5]=a*h,e[9]=m*u-g,e[2]=g*u-m,e[6]=o*h,e[10]=y*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Y_,t,K_)}lookAt(t,e,n){let s=this.elements;return Sn.subVectors(t,e),Sn.lengthSq()===0&&(Sn.z=1),Sn.normalize(),Ii.crossVectors(n,Sn),Ii.lengthSq()===0&&(Math.abs(n.z)===1?Sn.x+=1e-4:Sn.z+=1e-4,Sn.normalize(),Ii.crossVectors(n,Sn)),Ii.normalize(),vo.crossVectors(Sn,Ii),s[0]=Ii.x,s[4]=vo.x,s[8]=Sn.x,s[1]=Ii.y,s[5]=vo.y,s[9]=Sn.y,s[2]=Ii.z,s[6]=vo.z,s[10]=Sn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],m=n[13],g=n[2],y=n[6],d=n[10],p=n[14],x=n[3],_=n[7],b=n[11],R=n[15],w=s[0],A=s[4],W=s[8],v=s[12],T=s[1],F=s[5],j=s[9],K=s[13],P=s[2],N=s[6],B=s[10],J=s[14],U=s[3],D=s[7],Z=s[11],tt=s[15];return r[0]=a*w+o*T+l*P+c*U,r[4]=a*A+o*F+l*N+c*D,r[8]=a*W+o*j+l*B+c*Z,r[12]=a*v+o*K+l*J+c*tt,r[1]=h*w+u*T+f*P+m*U,r[5]=h*A+u*F+f*N+m*D,r[9]=h*W+u*j+f*B+m*Z,r[13]=h*v+u*K+f*J+m*tt,r[2]=g*w+y*T+d*P+p*U,r[6]=g*A+y*F+d*N+p*D,r[10]=g*W+y*j+d*B+p*Z,r[14]=g*v+y*K+d*J+p*tt,r[3]=x*w+_*T+b*P+R*U,r[7]=x*A+_*F+b*N+R*D,r[11]=x*W+_*j+b*B+R*Z,r[15]=x*v+_*K+b*J+R*tt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],m=t[14],g=t[3],y=t[7],d=t[11],p=t[15];return g*(+r*l*u-s*c*u-r*o*f+n*c*f+s*o*m-n*l*m)+y*(+e*l*m-e*c*f+r*a*f-s*a*m+s*c*h-r*l*h)+d*(+e*c*u-e*o*m-r*a*u+n*a*m+r*o*h-n*c*h)+p*(-s*o*h-e*l*u+e*o*f+s*a*u-n*a*f+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],m=t[11],g=t[12],y=t[13],d=t[14],p=t[15],x=u*d*c-y*f*c+y*l*m-o*d*m-u*l*p+o*f*p,_=g*f*c-h*d*c-g*l*m+a*d*m+h*l*p-a*f*p,b=h*y*c-g*u*c+g*o*m-a*y*m-h*o*p+a*u*p,R=g*u*l-h*y*l-g*o*f+a*y*f+h*o*d-a*u*d,w=e*x+n*_+s*b+r*R;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/w;return t[0]=x*A,t[1]=(y*f*r-u*d*r-y*s*m+n*d*m+u*s*p-n*f*p)*A,t[2]=(o*d*r-y*l*r+y*s*c-n*d*c-o*s*p+n*l*p)*A,t[3]=(u*l*r-o*f*r-u*s*c+n*f*c+o*s*m-n*l*m)*A,t[4]=_*A,t[5]=(h*d*r-g*f*r+g*s*m-e*d*m-h*s*p+e*f*p)*A,t[6]=(g*l*r-a*d*r-g*s*c+e*d*c+a*s*p-e*l*p)*A,t[7]=(a*f*r-h*l*r+h*s*c-e*f*c-a*s*m+e*l*m)*A,t[8]=b*A,t[9]=(g*u*r-h*y*r-g*n*m+e*y*m+h*n*p-e*u*p)*A,t[10]=(a*y*r-g*o*r+g*n*c-e*y*c-a*n*p+e*o*p)*A,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*m-e*o*m)*A,t[12]=R*A,t[13]=(h*y*s-g*u*s+g*n*f-e*y*f-h*n*d+e*u*d)*A,t[14]=(g*o*s-a*y*s-g*n*l+e*y*l+a*n*d-e*o*d)*A,t[15]=(a*u*s-h*o*s+h*n*l-e*u*l-a*n*f+e*o*f)*A,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,f=r*c,m=r*h,g=r*u,y=a*h,d=a*u,p=o*u,x=l*c,_=l*h,b=l*u,R=n.x,w=n.y,A=n.z;return s[0]=(1-(y+p))*R,s[1]=(m+b)*R,s[2]=(g-_)*R,s[3]=0,s[4]=(m-b)*w,s[5]=(1-(f+p))*w,s[6]=(d+x)*w,s[7]=0,s[8]=(g+_)*A,s[9]=(d-x)*A,s[10]=(1-(f+y))*A,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=$s.set(s[0],s[1],s[2]).length(),a=$s.set(s[4],s[5],s[6]).length(),o=$s.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Nn.copy(this);let c=1/r,h=1/a,u=1/o;return Nn.elements[0]*=c,Nn.elements[1]*=c,Nn.elements[2]*=c,Nn.elements[4]*=h,Nn.elements[5]*=h,Nn.elements[6]*=h,Nn.elements[8]*=u,Nn.elements[9]*=u,Nn.elements[10]*=u,e.setFromRotationMatrix(Nn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=oi){let l=this.elements,c=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),f=(n+s)/(n-s),m,g;if(o===oi)m=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===Zo)m=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=oi){let l=this.elements,c=1/(e-t),h=1/(n-s),u=1/(a-r),f=(e+t)*c,m=(n+s)*h,g,y;if(o===oi)g=(a+r)*u,y=-2*u;else if(o===Zo)g=r*u,y=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-m,l[2]=0,l[6]=0,l[10]=y,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},$s=new C,Nn=new me,Y_=new C(0,0,0),K_=new C(1,1,1),Ii=new C,vo=new C,Sn=new C,zp=new me,Vp=new Hi,nl=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],m=s[10];switch(e){case"XYZ":this._y=Math.asin(je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-je(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,m),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(je(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,m),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-je(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,m),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(je(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,m));break;case"XZY":this._z=Math.asin(-je(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return zp.makeRotationFromQuaternion(t),this.setFromRotationMatrix(zp,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Vp.setFromEuler(this),this.setFromQuaternion(Vp,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};nl.DEFAULT_ORDER="XYZ";var fa=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Z_=0,Gp=new C,Ws=new Hi,ni=new me,bo=new C,ta=new C,J_=new C,j_=new Hi,$p=new C(1,0,0),Wp=new C(0,1,0),Xp=new C(0,0,1),Q_={type:"added"},tx={type:"removed"},Pn=class i extends Bi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Z_++}),this.uuid=li(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new C,e=new nl,n=new Hi,s=new C(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new me},normalMatrix:{value:new Xt}}),this.matrix=new me,this.matrixWorld=new me,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new fa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ws.setFromAxisAngle(t,e),this.quaternion.multiply(Ws),this}rotateOnWorldAxis(t,e){return Ws.setFromAxisAngle(t,e),this.quaternion.premultiply(Ws),this}rotateX(t){return this.rotateOnAxis($p,t)}rotateY(t){return this.rotateOnAxis(Wp,t)}rotateZ(t){return this.rotateOnAxis(Xp,t)}translateOnAxis(t,e){return Gp.copy(t).applyQuaternion(this.quaternion),this.position.add(Gp.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis($p,t)}translateY(t){return this.translateOnAxis(Wp,t)}translateZ(t){return this.translateOnAxis(Xp,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ni.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?bo.copy(t):bo.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),ta.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ni.lookAt(ta,bo,this.up):ni.lookAt(bo,ta,this.up),this.quaternion.setFromRotationMatrix(ni),s&&(ni.extractRotation(s.matrixWorld),Ws.setFromRotationMatrix(ni),this.quaternion.premultiply(Ws.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.parent!==null&&t.parent.remove(t),t.parent=this,this.children.push(t),t.dispatchEvent(Q_)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(tx)),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ni.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ni.multiply(t.parent.matrixWorld)),t.applyMatrix4(ni),this.add(t),t.updateWorldMatrix(!1,!0),this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ta,t,J_),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ta,j_,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++){let r=e[n];(r.matrixWorldAutoUpdate===!0||t===!0)&&r.updateMatrixWorld(t)}}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),e===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++){let o=s[r];o.matrixWorldAutoUpdate===!0&&o.updateWorldMatrix(!1,!0)}}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),f=a(t.skeletons),m=a(t.animations),g=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),m.length>0&&(n.animations=m),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Pn.DEFAULT_UP=new C(0,1,0);Pn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Pn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Fn=new C,ii=new C,Oh=new C,si=new C,Xs=new C,qs=new C,qp=new C,Nh=new C,Fh=new C,Bh=new C,Mo=!1,ds=class i{constructor(t=new C,e=new C,n=new C){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Fn.subVectors(t,e),s.cross(Fn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Fn.subVectors(s,e),ii.subVectors(n,e),Oh.subVectors(t,e);let a=Fn.dot(Fn),o=Fn.dot(ii),l=Fn.dot(Oh),c=ii.dot(ii),h=ii.dot(Oh),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let f=1/u,m=(c*l-o*h)*f,g=(a*h-o*l)*f;return r.set(1-m-g,g,m)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,si)===null?!1:si.x>=0&&si.y>=0&&si.x+si.y<=1}static getUV(t,e,n,s,r,a,o,l){return Mo===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Mo=!0),this.getInterpolation(t,e,n,s,r,a,o,l)}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,si)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,si.x),l.addScaledVector(a,si.y),l.addScaledVector(o,si.z),l)}static isFrontFacing(t,e,n,s){return Fn.subVectors(n,e),ii.subVectors(t,e),Fn.cross(ii).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Fn.subVectors(this.c,this.b),ii.subVectors(this.a,this.b),Fn.cross(ii).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getUV(t,e,n,s,r){return Mo===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Mo=!0),i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;Xs.subVectors(s,n),qs.subVectors(r,n),Nh.subVectors(t,n);let l=Xs.dot(Nh),c=qs.dot(Nh);if(l<=0&&c<=0)return e.copy(n);Fh.subVectors(t,s);let h=Xs.dot(Fh),u=qs.dot(Fh);if(h>=0&&u<=h)return e.copy(s);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(Xs,a);Bh.subVectors(t,r);let m=Xs.dot(Bh),g=qs.dot(Bh);if(g>=0&&m<=g)return e.copy(r);let y=m*c-l*g;if(y<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(n).addScaledVector(qs,o);let d=h*g-m*u;if(d<=0&&u-h>=0&&m-g>=0)return qp.subVectors(r,s),o=(u-h)/(u-h+(m-g)),e.copy(s).addScaledVector(qp,o);let p=1/(d+y+f);return a=y*p,o=f*p,e.copy(n).addScaledVector(Xs,a).addScaledVector(qs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},W0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Li={h:0,s:0,l:0},wo={h:0,s:0,l:0};function Hh(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Nt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ae){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,re.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=re.workingColorSpace){return this.r=t,this.g=e,this.b=n,re.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=re.workingColorSpace){if(t=V_(t,1),e=je(e,0,1),n=je(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Hh(a,r,t+1/3),this.g=Hh(a,r,t),this.b=Hh(a,r,t-1/3)}return re.toWorkingColorSpace(this,s),this}setStyle(t,e=Ae){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ae){let n=W0[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=hr(t.r),this.g=hr(t.g),this.b=hr(t.b),this}copyLinearToSRGB(t){return this.r=Rh(t.r),this.g=Rh(t.g),this.b=Rh(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ae){return re.fromWorkingColorSpace(Je.copy(this),t),Math.round(je(Je.r*255,0,255))*65536+Math.round(je(Je.g*255,0,255))*256+Math.round(je(Je.b*255,0,255))}getHexString(t=Ae){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=re.workingColorSpace){re.fromWorkingColorSpace(Je.copy(this),e);let n=Je.r,s=Je.g,r=Je.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=re.workingColorSpace){return re.fromWorkingColorSpace(Je.copy(this),e),t.r=Je.r,t.g=Je.g,t.b=Je.b,t}getStyle(t=Ae){re.fromWorkingColorSpace(Je.copy(this),t);let e=Je.r,n=Je.g,s=Je.b;return t!==Ae?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Li),this.setHSL(Li.h+t,Li.s+e,Li.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Li),t.getHSL(wo);let n=Eh(Li.h,wo.h,e),s=Eh(Li.s,wo.s,e),r=Eh(Li.l,wo.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Je=new Nt;Nt.NAMES=W0;var ex=0,ys=class extends Bi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ex++}),this.uuid=li(),this.name="",this.type="Material",this.blending=cr,this.side=Fi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Qh,this.blendDst=tu,this.blendEquation=hs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Nt(0,0,0),this.blendAlpha=0,this.depthFunc=$o,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Dp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Bs,this.stencilZFail=Bs,this.stencilZPass=Bs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==cr&&(n.blending=this.blending),this.side!==Fi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Qh&&(n.blendSrc=this.blendSrc),this.blendDst!==tu&&(n.blendDst=this.blendDst),this.blendEquation!==hs&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==$o&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Dp&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Bs&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Bs&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Bs&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},di=class extends ys{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Nt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=I0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Ie=new C,So=new ct,yn=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=ru,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=Di,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)So.fromBufferAttribute(this,e),So.applyMatrix3(t),this.setXY(e,So.x,So.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.applyMatrix3(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.applyMatrix4(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.applyNormalMatrix(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ie.fromBufferAttribute(this,e),Ie.transformDirection(t),this.setXYZ(e,Ie.x,Ie.y,Ie.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=ai(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=oe(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ai(e,this.array)),e}setX(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ai(e,this.array)),e}setY(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ai(e,this.array)),e}setZ(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ai(e,this.array)),e}setW(t,e){return this.normalized&&(e=oe(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array),s=oe(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array),s=oe(s,this.array),r=oe(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==ru&&(t.usage=this.usage),t}};var il=class extends yn{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var sl=class extends yn{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Ve=class extends yn{constructor(t,e,n){super(new Float32Array(t),e,n)}};var nx=0,Cn=new me,zh=new Pn,Ys=new C,Tn=new hi,ea=new hi,ze=new C,xn=class i extends Bi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:nx++}),this.uuid=li(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new($0(t)?sl:il)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Xt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Cn.makeRotationFromQuaternion(t),this.applyMatrix4(Cn),this}rotateX(t){return Cn.makeRotationX(t),this.applyMatrix4(Cn),this}rotateY(t){return Cn.makeRotationY(t),this.applyMatrix4(Cn),this}rotateZ(t){return Cn.makeRotationZ(t),this.applyMatrix4(Cn),this}translate(t,e,n){return Cn.makeTranslation(t,e,n),this.applyMatrix4(Cn),this}scale(t,e,n){return Cn.makeScale(t,e,n),this.applyMatrix4(Cn),this}lookAt(t){return zh.lookAt(t),zh.updateMatrix(),this.applyMatrix4(zh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ys).negate(),this.translate(Ys.x,Ys.y,Ys.z),this}setFromPoints(t){let e=[];for(let n=0,s=t.length;n<s;n++){let r=t[n];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new Ve(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new hi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Tn.setFromBufferAttribute(r),this.morphTargetsRelative?(ze.addVectors(this.boundingBox.min,Tn.min),this.boundingBox.expandByPoint(ze),ze.addVectors(this.boundingBox.max,Tn.max),this.boundingBox.expandByPoint(ze)):(this.boundingBox.expandByPoint(Tn.min),this.boundingBox.expandByPoint(Tn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ui);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new C,1/0);return}if(t){let n=this.boundingSphere.center;if(Tn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];ea.setFromBufferAttribute(o),this.morphTargetsRelative?(ze.addVectors(Tn.min,ea.min),Tn.expandByPoint(ze),ze.addVectors(Tn.max,ea.max),Tn.expandByPoint(ze)):(Tn.expandByPoint(ea.min),Tn.expandByPoint(ea.max))}Tn.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)ze.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(ze));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)ze.fromBufferAttribute(o,c),l&&(Ys.fromBufferAttribute(t,c),ze.add(Ys)),s=Math.max(s,n.distanceToSquared(ze))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.array,s=e.position.array,r=e.normal.array,a=e.uv.array,o=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new yn(new Float32Array(4*o),4));let l=this.getAttribute("tangent").array,c=[],h=[];for(let T=0;T<o;T++)c[T]=new C,h[T]=new C;let u=new C,f=new C,m=new C,g=new ct,y=new ct,d=new ct,p=new C,x=new C;function _(T,F,j){u.fromArray(s,T*3),f.fromArray(s,F*3),m.fromArray(s,j*3),g.fromArray(a,T*2),y.fromArray(a,F*2),d.fromArray(a,j*2),f.sub(u),m.sub(u),y.sub(g),d.sub(g);let K=1/(y.x*d.y-d.x*y.y);isFinite(K)&&(p.copy(f).multiplyScalar(d.y).addScaledVector(m,-y.y).multiplyScalar(K),x.copy(m).multiplyScalar(y.x).addScaledVector(f,-d.x).multiplyScalar(K),c[T].add(p),c[F].add(p),c[j].add(p),h[T].add(x),h[F].add(x),h[j].add(x))}let b=this.groups;b.length===0&&(b=[{start:0,count:n.length}]);for(let T=0,F=b.length;T<F;++T){let j=b[T],K=j.start,P=j.count;for(let N=K,B=K+P;N<B;N+=3)_(n[N+0],n[N+1],n[N+2])}let R=new C,w=new C,A=new C,W=new C;function v(T){A.fromArray(r,T*3),W.copy(A);let F=c[T];R.copy(F),R.sub(A.multiplyScalar(A.dot(F))).normalize(),w.crossVectors(W,F);let K=w.dot(h[T])<0?-1:1;l[T*4]=R.x,l[T*4+1]=R.y,l[T*4+2]=R.z,l[T*4+3]=K}for(let T=0,F=b.length;T<F;++T){let j=b[T],K=j.start,P=j.count;for(let N=K,B=K+P;N<B;N+=3)v(n[N+0]),v(n[N+1]),v(n[N+2])}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new yn(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,m=n.count;f<m;f++)n.setXYZ(f,0,0,0);let s=new C,r=new C,a=new C,o=new C,l=new C,c=new C,h=new C,u=new C;if(t)for(let f=0,m=t.count;f<m;f+=3){let g=t.getX(f+0),y=t.getX(f+1),d=t.getX(f+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,y),a.fromBufferAttribute(e,d),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,d),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(d,c.x,c.y,c.z)}else for(let f=0,m=e.count;f<m;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)ze.fromBufferAttribute(t,e),ze.normalize(),t.setXYZ(e,ze.x,ze.y,ze.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h),m=0,g=0;for(let y=0,d=l.length;y<d;y++){o.isInterleavedBufferAttribute?m=l[y]*o.data.stride+o.offset:m=l[y]*h;for(let p=0;p<h;p++)f[g++]=c[m++]}return new yn(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let f=c[h],m=t(f,n);l.push(m)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let m=c[u];h.push(m.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,m=u.length;f<m;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Yp=new me,os=new el,To=new ui,Kp=new C,Ks=new C,Zs=new C,Js=new C,Vh=new C,Eo=new C,Ao=new ct,Ro=new ct,Co=new ct,Zp=new C,Jp=new C,jp=new C,Po=new C,Io=new C,ee=class extends Pn{constructor(t=new xn,e=new di){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){Eo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(Vh.fromBufferAttribute(u,t),a?Eo.addScaledVector(Vh,h):Eo.addScaledVector(Vh.sub(e),h))}e.add(Eo)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),To.copy(n.boundingSphere),To.applyMatrix4(r),os.copy(t.ray).recast(t.near),!(To.containsPoint(os.origin)===!1&&(os.intersectSphere(To,Kp)===null||os.origin.distanceToSquared(Kp)>(t.far-t.near)**2))&&(Yp.copy(r).invert(),os.copy(t.ray).applyMatrix4(Yp),!(n.boundingBox!==null&&os.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,os)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,m=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,y=f.length;g<y;g++){let d=f[g],p=a[d.materialIndex],x=Math.max(d.start,m.start),_=Math.min(o.count,Math.min(d.start+d.count,m.start+m.count));for(let b=x,R=_;b<R;b+=3){let w=o.getX(b),A=o.getX(b+1),W=o.getX(b+2);s=Lo(this,p,t,n,c,h,u,w,A,W),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=d.materialIndex,e.push(s))}}else{let g=Math.max(0,m.start),y=Math.min(o.count,m.start+m.count);for(let d=g,p=y;d<p;d+=3){let x=o.getX(d),_=o.getX(d+1),b=o.getX(d+2);s=Lo(this,a,t,n,c,h,u,x,_,b),s&&(s.faceIndex=Math.floor(d/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,y=f.length;g<y;g++){let d=f[g],p=a[d.materialIndex],x=Math.max(d.start,m.start),_=Math.min(l.count,Math.min(d.start+d.count,m.start+m.count));for(let b=x,R=_;b<R;b+=3){let w=b,A=b+1,W=b+2;s=Lo(this,p,t,n,c,h,u,w,A,W),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=d.materialIndex,e.push(s))}}else{let g=Math.max(0,m.start),y=Math.min(l.count,m.start+m.count);for(let d=g,p=y;d<p;d+=3){let x=d,_=d+1,b=d+2;s=Lo(this,a,t,n,c,h,u,x,_,b),s&&(s.faceIndex=Math.floor(d/3),e.push(s))}}}};function ix(i,t,e,n,s,r,a,o){let l;if(t.side===gn?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===Fi,o),l===null)return null;Io.copy(o),Io.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Io);return c<e.near||c>e.far?null:{distance:c,point:Io.clone(),object:i}}function Lo(i,t,e,n,s,r,a,o,l,c){i.getVertexPosition(o,Ks),i.getVertexPosition(l,Zs),i.getVertexPosition(c,Js);let h=ix(i,t,e,n,Ks,Zs,Js,Po);if(h){s&&(Ao.fromBufferAttribute(s,o),Ro.fromBufferAttribute(s,l),Co.fromBufferAttribute(s,c),h.uv=ds.getInterpolation(Po,Ks,Zs,Js,Ao,Ro,Co,new ct)),r&&(Ao.fromBufferAttribute(r,o),Ro.fromBufferAttribute(r,l),Co.fromBufferAttribute(r,c),h.uv1=ds.getInterpolation(Po,Ks,Zs,Js,Ao,Ro,Co,new ct),h.uv2=h.uv1),a&&(Zp.fromBufferAttribute(a,o),Jp.fromBufferAttribute(a,l),jp.fromBufferAttribute(a,c),h.normal=ds.getInterpolation(Po,Ks,Zs,Js,Zp,Jp,jp,new C),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new C,materialIndex:0};ds.getNormal(Ks,Zs,Js,u.normal),h.face=u}return h}var pa=class i extends xn{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],f=0,m=0;g("z","y","x",-1,-1,n,e,t,a,r,0),g("z","y","x",1,-1,n,e,-t,a,r,1),g("x","z","y",1,1,t,n,e,s,a,2),g("x","z","y",1,-1,t,n,-e,s,a,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Ve(c,3)),this.setAttribute("normal",new Ve(h,3)),this.setAttribute("uv",new Ve(u,2));function g(y,d,p,x,_,b,R,w,A,W,v){let T=b/A,F=R/W,j=b/2,K=R/2,P=w/2,N=A+1,B=W+1,J=0,U=0,D=new C;for(let Z=0;Z<B;Z++){let tt=Z*F-K;for(let nt=0;nt<N;nt++){let H=nt*T-j;D[y]=H*x,D[d]=tt*_,D[p]=P,c.push(D.x,D.y,D.z),D[y]=0,D[d]=0,D[p]=w>0?1:-1,h.push(D.x,D.y,D.z),u.push(nt/A),u.push(1-Z/W),J+=1}}for(let Z=0;Z<W;Z++)for(let tt=0;tt<A;tt++){let nt=f+tt+N*Z,H=f+tt+N*(Z+1),Q=f+(tt+1)+N*(Z+1),ht=f+(tt+1)+N*Z;l.push(nt,H,ht),l.push(H,Q,ht),U+=6}o.addGroup(m,U,v),m+=U,f+=J}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function mr(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function on(i){let t={};for(let e=0;e<i.length;e++){let n=mr(i[e]);for(let s in n)t[s]=n[s]}return t}function sx(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function X0(i){return i.getRenderTarget()===null?i.outputColorSpace:re.workingColorSpace}var rx={clone:mr,merge:on},ax=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ox=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,_e=class extends ys{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ax,this.fragmentShader=ox,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=mr(t.uniforms),this.uniformsGroups=sx(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},rl=class extends Pn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new me,this.projectionMatrix=new me,this.projectionMatrixInverse=new me,this.coordinateSystem=oi}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},ln=class extends rl{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=ou*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Th*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ou*2*Math.atan(Math.tan(Th*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Th*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},js=-90,Qs=1,uu=class extends Pn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new ln(js,Qs,t,e);s.layers=this.layers,this.add(s);let r=new ln(js,Qs,t,e);r.layers=this.layers,this.add(r);let a=new ln(js,Qs,t,e);a.layers=this.layers,this.add(a);let o=new ln(js,Qs,t,e);o.layers=this.layers,this.add(o);let l=new ln(js,Qs,t,e);l.layers=this.layers,this.add(l);let c=new ln(js,Qs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===oi)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Zo)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),m=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let y=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=y,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,f,m),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},al=class extends _n{constructor(t,e,n,s,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:dr,super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},du=class extends ci{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];e.encoding!==void 0&&(oa("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),e.colorSpace=e.encoding===ms?Ae:pn),this.texture=new al(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:fn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new pa(5,5,5),r=new _e({name:"CubemapFromEquirect",uniforms:mr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:gn,blending:ki});r.uniforms.tEquirect.value=e;let a=new ee(s,r),o=e.minFilter;return e.minFilter===gs&&(e.minFilter=fn),new uu(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},Gh=new C,lx=new C,cx=new Xt,En=class{constructor(t=new C(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Gh.subVectors(n,e).cross(lx.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(Gh),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||cx.getNormalMatrix(t),s=this.coplanarPoint(Gh).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},ls=new ui,Uo=new C,ol=class{constructor(t=new En,e=new En,n=new En,s=new En,r=new En,a=new En){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=oi){let n=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],u=s[6],f=s[7],m=s[8],g=s[9],y=s[10],d=s[11],p=s[12],x=s[13],_=s[14],b=s[15];if(n[0].setComponents(l-r,f-c,d-m,b-p).normalize(),n[1].setComponents(l+r,f+c,d+m,b+p).normalize(),n[2].setComponents(l+a,f+h,d+g,b+x).normalize(),n[3].setComponents(l-a,f-h,d-g,b-x).normalize(),n[4].setComponents(l-o,f-u,d-y,b-_).normalize(),e===oi)n[5].setComponents(l+o,f+u,d+y,b+_).normalize();else if(e===Zo)n[5].setComponents(o,u,y,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ls.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ls.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ls)}intersectsSprite(t){return ls.center.set(0,0,0),ls.radius=.7071067811865476,ls.applyMatrix4(t.matrixWorld),this.intersectsSphere(ls)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Uo.x=s.normal.x>0?t.max.x:t.min.x,Uo.y=s.normal.y>0?t.max.y:t.min.y,Uo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Uo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function q0(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function hx(i,t){let e=t.isWebGL2,n=new WeakMap;function s(c,h){let u=c.array,f=c.usage,m=u.byteLength,g=i.createBuffer();i.bindBuffer(h,g),i.bufferData(h,u,f),c.onUploadCallback();let y;if(u instanceof Float32Array)y=i.FLOAT;else if(u instanceof Uint16Array)if(c.isFloat16BufferAttribute)if(e)y=i.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else y=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)y=i.SHORT;else if(u instanceof Uint32Array)y=i.UNSIGNED_INT;else if(u instanceof Int32Array)y=i.INT;else if(u instanceof Int8Array)y=i.BYTE;else if(u instanceof Uint8Array)y=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)y=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:g,type:y,bytesPerElement:u.BYTES_PER_ELEMENT,version:c.version,size:m}}function r(c,h,u){let f=h.array,m=h._updateRange,g=h.updateRanges;if(i.bindBuffer(u,c),m.count===-1&&g.length===0&&i.bufferSubData(u,0,f),g.length!==0){for(let y=0,d=g.length;y<d;y++){let p=g[y];e?i.bufferSubData(u,p.start*f.BYTES_PER_ELEMENT,f,p.start,p.count):i.bufferSubData(u,p.start*f.BYTES_PER_ELEMENT,f.subarray(p.start,p.start+p.count))}h.clearUpdateRanges()}m.count!==-1&&(e?i.bufferSubData(u,m.offset*f.BYTES_PER_ELEMENT,f,m.offset,m.count):i.bufferSubData(u,m.offset*f.BYTES_PER_ELEMENT,f.subarray(m.offset,m.offset+m.count)),m.count=-1),h.onUploadCallback()}function a(c){return c.isInterleavedBufferAttribute&&(c=c.data),n.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);let h=n.get(c);h&&(i.deleteBuffer(h.buffer),n.delete(c))}function l(c,h){if(c.isGLBufferAttribute){let f=n.get(c);(!f||f.version<c.version)&&n.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}c.isInterleavedBufferAttribute&&(c=c.data);let u=n.get(c);if(u===void 0)n.set(c,s(c,h));else if(u.version<c.version){if(u.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(u.buffer,c,h),u.version=c.version}}return{get:a,remove:o,update:l}}var ma=class i extends xn{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=t/o,f=e/l,m=[],g=[],y=[],d=[];for(let p=0;p<h;p++){let x=p*f-a;for(let _=0;_<c;_++){let b=_*u-r;g.push(b,-x,0),y.push(0,0,1),d.push(_/o),d.push(1-p/l)}}for(let p=0;p<l;p++)for(let x=0;x<o;x++){let _=x+c*p,b=x+c*(p+1),R=x+1+c*(p+1),w=x+1+c*p;m.push(_,b,w),m.push(b,R,w)}this.setIndex(m),this.setAttribute("position",new Ve(g,3)),this.setAttribute("normal",new Ve(y,3)),this.setAttribute("uv",new Ve(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},ux=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,dx=`#ifdef USE_ALPHAHASH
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
#endif`,fx=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,px=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,mx=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,gx=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,yx=`#ifdef USE_AOMAP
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
#endif`,_x=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,xx=`#ifdef USE_BATCHING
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
#endif`,vx=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,bx=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Mx=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,wx=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Sx=`#ifdef USE_IRIDESCENCE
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
#endif`,Tx=`#ifdef USE_BUMPMAP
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
#endif`,Ex=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Ax=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Rx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Cx=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Px=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Ix=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Lx=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,Ux=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,Dx=`#define PI 3.141592653589793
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
} // validated`,kx=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Ox=`vec3 transformedNormal = objectNormal;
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
#endif`,Nx=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Fx=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Bx=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Hx=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,zx="gl_FragColor = linearToOutputTexel( gl_FragColor );",Vx=`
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
}`,Gx=`#ifdef USE_ENVMAP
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
#endif`,$x=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Wx=`#ifdef USE_ENVMAP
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
#endif`,Xx=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,qx=`#ifdef USE_ENVMAP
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
#endif`,Yx=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Kx=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Zx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Jx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,jx=`#ifdef USE_GRADIENTMAP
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
}`,Qx=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,tv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,ev=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,nv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,iv=`uniform bool receiveShadow;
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
#endif`,sv=`#ifdef USE_ENVMAP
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
#endif`,rv=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,av=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ov=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,cv=`PhysicalMaterial material;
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
#endif`,hv=`struct PhysicalMaterial {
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
}`,uv=`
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
#endif`,dv=`#if defined( RE_IndirectDiffuse )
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
#endif`,fv=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,pv=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,mv=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,gv=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,yv=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,_v=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,xv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,vv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,bv=`#if defined( USE_POINTS_UV )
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
#endif`,Mv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,wv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Sv=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Tv=`#ifdef USE_MORPHNORMALS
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
#endif`,Ev=`#ifdef USE_MORPHTARGETS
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
#endif`,Av=`#ifdef USE_MORPHTARGETS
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
#endif`,Rv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Cv=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Pv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Iv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Lv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Uv=`#ifdef USE_NORMALMAP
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
#endif`,Dv=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,kv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Ov=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Nv=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Fv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Bv=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Hv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,zv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Vv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Gv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,$v=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Wv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Xv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,qv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Yv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Kv=`float getShadowMask() {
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
}`,Zv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Jv=`#ifdef USE_SKINNING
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
#endif`,jv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Qv=`#ifdef USE_SKINNING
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
#endif`,t2=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,e2=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,n2=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,i2=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,s2=`#ifdef USE_TRANSMISSION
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
#endif`,r2=`#ifdef USE_TRANSMISSION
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
#endif`,a2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,o2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,l2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,c2=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,h2=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,u2=`uniform sampler2D t2D;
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
}`,d2=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,f2=`#ifdef ENVMAP_TYPE_CUBE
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
}`,p2=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,m2=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,g2=`#include <common>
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
}`,y2=`#if DEPTH_PACKING == 3200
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
}`,_2=`#define DISTANCE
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
}`,x2=`#define DISTANCE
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
}`,v2=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,b2=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,M2=`uniform float scale;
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
}`,w2=`uniform vec3 diffuse;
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
}`,S2=`#include <common>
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
}`,T2=`uniform vec3 diffuse;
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
}`,E2=`#define LAMBERT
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
}`,A2=`#define LAMBERT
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
}`,R2=`#define MATCAP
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
}`,C2=`#define MATCAP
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
}`,P2=`#define NORMAL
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
}`,I2=`#define NORMAL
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
}`,L2=`#define PHONG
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
}`,U2=`#define PHONG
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
}`,D2=`#define STANDARD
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
}`,k2=`#define STANDARD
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
}`,O2=`#define TOON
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
}`,N2=`#define TOON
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
}`,F2=`uniform float size;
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
}`,B2=`uniform vec3 diffuse;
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
}`,H2=`#include <common>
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
}`,z2=`uniform vec3 color;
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
}`,V2=`uniform float rotation;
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
}`,G2=`uniform vec3 diffuse;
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
}`,Ht={alphahash_fragment:ux,alphahash_pars_fragment:dx,alphamap_fragment:fx,alphamap_pars_fragment:px,alphatest_fragment:mx,alphatest_pars_fragment:gx,aomap_fragment:yx,aomap_pars_fragment:_x,batching_pars_vertex:xx,batching_vertex:vx,begin_vertex:bx,beginnormal_vertex:Mx,bsdfs:wx,iridescence_fragment:Sx,bumpmap_pars_fragment:Tx,clipping_planes_fragment:Ex,clipping_planes_pars_fragment:Ax,clipping_planes_pars_vertex:Rx,clipping_planes_vertex:Cx,color_fragment:Px,color_pars_fragment:Ix,color_pars_vertex:Lx,color_vertex:Ux,common:Dx,cube_uv_reflection_fragment:kx,defaultnormal_vertex:Ox,displacementmap_pars_vertex:Nx,displacementmap_vertex:Fx,emissivemap_fragment:Bx,emissivemap_pars_fragment:Hx,colorspace_fragment:zx,colorspace_pars_fragment:Vx,envmap_fragment:Gx,envmap_common_pars_fragment:$x,envmap_pars_fragment:Wx,envmap_pars_vertex:Xx,envmap_physical_pars_fragment:sv,envmap_vertex:qx,fog_vertex:Yx,fog_pars_vertex:Kx,fog_fragment:Zx,fog_pars_fragment:Jx,gradientmap_pars_fragment:jx,lightmap_fragment:Qx,lightmap_pars_fragment:tv,lights_lambert_fragment:ev,lights_lambert_pars_fragment:nv,lights_pars_begin:iv,lights_toon_fragment:rv,lights_toon_pars_fragment:av,lights_phong_fragment:ov,lights_phong_pars_fragment:lv,lights_physical_fragment:cv,lights_physical_pars_fragment:hv,lights_fragment_begin:uv,lights_fragment_maps:dv,lights_fragment_end:fv,logdepthbuf_fragment:pv,logdepthbuf_pars_fragment:mv,logdepthbuf_pars_vertex:gv,logdepthbuf_vertex:yv,map_fragment:_v,map_pars_fragment:xv,map_particle_fragment:vv,map_particle_pars_fragment:bv,metalnessmap_fragment:Mv,metalnessmap_pars_fragment:wv,morphcolor_vertex:Sv,morphnormal_vertex:Tv,morphtarget_pars_vertex:Ev,morphtarget_vertex:Av,normal_fragment_begin:Rv,normal_fragment_maps:Cv,normal_pars_fragment:Pv,normal_pars_vertex:Iv,normal_vertex:Lv,normalmap_pars_fragment:Uv,clearcoat_normal_fragment_begin:Dv,clearcoat_normal_fragment_maps:kv,clearcoat_pars_fragment:Ov,iridescence_pars_fragment:Nv,opaque_fragment:Fv,packing:Bv,premultiplied_alpha_fragment:Hv,project_vertex:zv,dithering_fragment:Vv,dithering_pars_fragment:Gv,roughnessmap_fragment:$v,roughnessmap_pars_fragment:Wv,shadowmap_pars_fragment:Xv,shadowmap_pars_vertex:qv,shadowmap_vertex:Yv,shadowmask_pars_fragment:Kv,skinbase_vertex:Zv,skinning_pars_vertex:Jv,skinning_vertex:jv,skinnormal_vertex:Qv,specularmap_fragment:t2,specularmap_pars_fragment:e2,tonemapping_fragment:n2,tonemapping_pars_fragment:i2,transmission_fragment:s2,transmission_pars_fragment:r2,uv_pars_fragment:a2,uv_pars_vertex:o2,uv_vertex:l2,worldpos_vertex:c2,background_vert:h2,background_frag:u2,backgroundCube_vert:d2,backgroundCube_frag:f2,cube_vert:p2,cube_frag:m2,depth_vert:g2,depth_frag:y2,distanceRGBA_vert:_2,distanceRGBA_frag:x2,equirect_vert:v2,equirect_frag:b2,linedashed_vert:M2,linedashed_frag:w2,meshbasic_vert:S2,meshbasic_frag:T2,meshlambert_vert:E2,meshlambert_frag:A2,meshmatcap_vert:R2,meshmatcap_frag:C2,meshnormal_vert:P2,meshnormal_frag:I2,meshphong_vert:L2,meshphong_frag:U2,meshphysical_vert:D2,meshphysical_frag:k2,meshtoon_vert:O2,meshtoon_frag:N2,points_vert:F2,points_frag:B2,shadow_vert:H2,shadow_frag:z2,sprite_vert:V2,sprite_frag:G2},dt={common:{diffuse:{value:new Nt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Xt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Xt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Xt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Xt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Xt},normalScale:{value:new ct(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Xt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Xt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Xt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Xt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Nt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Nt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0},uvTransform:{value:new Xt}},sprite:{diffuse:{value:new Nt(16777215)},opacity:{value:1},center:{value:new ct(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}}},qn={basic:{uniforms:on([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.fog]),vertexShader:Ht.meshbasic_vert,fragmentShader:Ht.meshbasic_frag},lambert:{uniforms:on([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,dt.lights,{emissive:{value:new Nt(0)}}]),vertexShader:Ht.meshlambert_vert,fragmentShader:Ht.meshlambert_frag},phong:{uniforms:on([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,dt.lights,{emissive:{value:new Nt(0)},specular:{value:new Nt(1118481)},shininess:{value:30}}]),vertexShader:Ht.meshphong_vert,fragmentShader:Ht.meshphong_frag},standard:{uniforms:on([dt.common,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.roughnessmap,dt.metalnessmap,dt.fog,dt.lights,{emissive:{value:new Nt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ht.meshphysical_vert,fragmentShader:Ht.meshphysical_frag},toon:{uniforms:on([dt.common,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.gradientmap,dt.fog,dt.lights,{emissive:{value:new Nt(0)}}]),vertexShader:Ht.meshtoon_vert,fragmentShader:Ht.meshtoon_frag},matcap:{uniforms:on([dt.common,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,{matcap:{value:null}}]),vertexShader:Ht.meshmatcap_vert,fragmentShader:Ht.meshmatcap_frag},points:{uniforms:on([dt.points,dt.fog]),vertexShader:Ht.points_vert,fragmentShader:Ht.points_frag},dashed:{uniforms:on([dt.common,dt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ht.linedashed_vert,fragmentShader:Ht.linedashed_frag},depth:{uniforms:on([dt.common,dt.displacementmap]),vertexShader:Ht.depth_vert,fragmentShader:Ht.depth_frag},normal:{uniforms:on([dt.common,dt.bumpmap,dt.normalmap,dt.displacementmap,{opacity:{value:1}}]),vertexShader:Ht.meshnormal_vert,fragmentShader:Ht.meshnormal_frag},sprite:{uniforms:on([dt.sprite,dt.fog]),vertexShader:Ht.sprite_vert,fragmentShader:Ht.sprite_frag},background:{uniforms:{uvTransform:{value:new Xt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ht.background_vert,fragmentShader:Ht.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:Ht.backgroundCube_vert,fragmentShader:Ht.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ht.cube_vert,fragmentShader:Ht.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ht.equirect_vert,fragmentShader:Ht.equirect_frag},distanceRGBA:{uniforms:on([dt.common,dt.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ht.distanceRGBA_vert,fragmentShader:Ht.distanceRGBA_frag},shadow:{uniforms:on([dt.lights,dt.fog,{color:{value:new Nt(0)},opacity:{value:1}}]),vertexShader:Ht.shadow_vert,fragmentShader:Ht.shadow_frag}};qn.physical={uniforms:on([qn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Xt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Xt},clearcoatNormalScale:{value:new ct(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Xt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Xt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Xt},sheen:{value:0},sheenColor:{value:new Nt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Xt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Xt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Xt},transmissionSamplerSize:{value:new ct},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Xt},attenuationDistance:{value:0},attenuationColor:{value:new Nt(0)},specularColor:{value:new Nt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Xt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Xt},anisotropyVector:{value:new ct},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Xt}}]),vertexShader:Ht.meshphysical_vert,fragmentShader:Ht.meshphysical_frag};var Do={r:0,b:0,g:0};function $2(i,t,e,n,s,r,a){let o=new Nt(0),l=r===!0?0:1,c,h,u=null,f=0,m=null;function g(d,p){let x=!1,_=p.isScene===!0?p.background:null;_&&_.isTexture&&(_=(p.backgroundBlurriness>0?e:t).get(_)),_===null?y(o,l):_&&_.isColor&&(y(_,1),x=!0);let b=i.xr.getEnvironmentBlendMode();b==="additive"?n.buffers.color.setClear(0,0,0,1,a):b==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||x)&&i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil),_&&(_.isCubeTexture||_.mapping===yl)?(h===void 0&&(h=new ee(new pa(1,1,1),new _e({name:"BackgroundCubeMaterial",uniforms:mr(qn.backgroundCube.uniforms),vertexShader:qn.backgroundCube.vertexShader,fragmentShader:qn.backgroundCube.fragmentShader,side:gn,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(R,w,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),h.material.uniforms.envMap.value=_,h.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=p.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,h.material.toneMapped=re.getTransfer(_.colorSpace)!==pe,(u!==_||f!==_.version||m!==i.toneMapping)&&(h.material.needsUpdate=!0,u=_,f=_.version,m=i.toneMapping),h.layers.enableAll(),d.unshift(h,h.geometry,h.material,0,0,null)):_&&_.isTexture&&(c===void 0&&(c=new ee(new ma(2,2),new _e({name:"BackgroundMaterial",uniforms:mr(qn.background.uniforms),vertexShader:qn.background.vertexShader,fragmentShader:qn.background.fragmentShader,side:Fi,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=_,c.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,c.material.toneMapped=re.getTransfer(_.colorSpace)!==pe,_.matrixAutoUpdate===!0&&_.updateMatrix(),c.material.uniforms.uvTransform.value.copy(_.matrix),(u!==_||f!==_.version||m!==i.toneMapping)&&(c.material.needsUpdate=!0,u=_,f=_.version,m=i.toneMapping),c.layers.enableAll(),d.unshift(c,c.geometry,c.material,0,0,null))}function y(d,p){d.getRGB(Do,X0(i)),n.buffers.color.setClear(Do.r,Do.g,Do.b,p,a)}return{getClearColor:function(){return o},setClearColor:function(d,p=1){o.set(d),l=p,y(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(d){l=d,y(o,l)},render:g}}function W2(i,t,e,n){let s=i.getParameter(i.MAX_VERTEX_ATTRIBS),r=n.isWebGL2?null:t.get("OES_vertex_array_object"),a=n.isWebGL2||r!==null,o={},l=d(null),c=l,h=!1;function u(P,N,B,J,U){let D=!1;if(a){let Z=y(J,B,N);c!==Z&&(c=Z,m(c.object)),D=p(P,J,B,U),D&&x(P,J,B,U)}else{let Z=N.wireframe===!0;(c.geometry!==J.id||c.program!==B.id||c.wireframe!==Z)&&(c.geometry=J.id,c.program=B.id,c.wireframe=Z,D=!0)}U!==null&&e.update(U,i.ELEMENT_ARRAY_BUFFER),(D||h)&&(h=!1,W(P,N,B,J),U!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(U).buffer))}function f(){return n.isWebGL2?i.createVertexArray():r.createVertexArrayOES()}function m(P){return n.isWebGL2?i.bindVertexArray(P):r.bindVertexArrayOES(P)}function g(P){return n.isWebGL2?i.deleteVertexArray(P):r.deleteVertexArrayOES(P)}function y(P,N,B){let J=B.wireframe===!0,U=o[P.id];U===void 0&&(U={},o[P.id]=U);let D=U[N.id];D===void 0&&(D={},U[N.id]=D);let Z=D[J];return Z===void 0&&(Z=d(f()),D[J]=Z),Z}function d(P){let N=[],B=[],J=[];for(let U=0;U<s;U++)N[U]=0,B[U]=0,J[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:B,attributeDivisors:J,object:P,attributes:{},index:null}}function p(P,N,B,J){let U=c.attributes,D=N.attributes,Z=0,tt=B.getAttributes();for(let nt in tt)if(tt[nt].location>=0){let Q=U[nt],ht=D[nt];if(ht===void 0&&(nt==="instanceMatrix"&&P.instanceMatrix&&(ht=P.instanceMatrix),nt==="instanceColor"&&P.instanceColor&&(ht=P.instanceColor)),Q===void 0||Q.attribute!==ht||ht&&Q.data!==ht.data)return!0;Z++}return c.attributesNum!==Z||c.index!==J}function x(P,N,B,J){let U={},D=N.attributes,Z=0,tt=B.getAttributes();for(let nt in tt)if(tt[nt].location>=0){let Q=D[nt];Q===void 0&&(nt==="instanceMatrix"&&P.instanceMatrix&&(Q=P.instanceMatrix),nt==="instanceColor"&&P.instanceColor&&(Q=P.instanceColor));let ht={};ht.attribute=Q,Q&&Q.data&&(ht.data=Q.data),U[nt]=ht,Z++}c.attributes=U,c.attributesNum=Z,c.index=J}function _(){let P=c.newAttributes;for(let N=0,B=P.length;N<B;N++)P[N]=0}function b(P){R(P,0)}function R(P,N){let B=c.newAttributes,J=c.enabledAttributes,U=c.attributeDivisors;B[P]=1,J[P]===0&&(i.enableVertexAttribArray(P),J[P]=1),U[P]!==N&&((n.isWebGL2?i:t.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](P,N),U[P]=N)}function w(){let P=c.newAttributes,N=c.enabledAttributes;for(let B=0,J=N.length;B<J;B++)N[B]!==P[B]&&(i.disableVertexAttribArray(B),N[B]=0)}function A(P,N,B,J,U,D,Z){Z===!0?i.vertexAttribIPointer(P,N,B,U,D):i.vertexAttribPointer(P,N,B,J,U,D)}function W(P,N,B,J){if(n.isWebGL2===!1&&(P.isInstancedMesh||J.isInstancedBufferGeometry)&&t.get("ANGLE_instanced_arrays")===null)return;_();let U=J.attributes,D=B.getAttributes(),Z=N.defaultAttributeValues;for(let tt in D){let nt=D[tt];if(nt.location>=0){let H=U[tt];if(H===void 0&&(tt==="instanceMatrix"&&P.instanceMatrix&&(H=P.instanceMatrix),tt==="instanceColor"&&P.instanceColor&&(H=P.instanceColor)),H!==void 0){let Q=H.normalized,ht=H.itemSize,I=e.get(H);if(I===void 0)continue;let X=I.buffer,lt=I.type,ft=I.bytesPerElement,bt=n.isWebGL2===!0&&(lt===i.INT||lt===i.UNSIGNED_INT||H.gpuType===U0);if(H.isInterleavedBufferAttribute){let Yt=H.data,z=Yt.stride,en=H.offset;if(Yt.isInstancedInterleavedBuffer){for(let Et=0;Et<nt.locationSize;Et++)R(nt.location+Et,Yt.meshPerAttribute);P.isInstancedMesh!==!0&&J._maxInstanceCount===void 0&&(J._maxInstanceCount=Yt.meshPerAttribute*Yt.count)}else for(let Et=0;Et<nt.locationSize;Et++)b(nt.location+Et);i.bindBuffer(i.ARRAY_BUFFER,X);for(let Et=0;Et<nt.locationSize;Et++)A(nt.location+Et,ht/nt.locationSize,lt,Q,z*ft,(en+ht/nt.locationSize*Et)*ft,bt)}else{if(H.isInstancedBufferAttribute){for(let Yt=0;Yt<nt.locationSize;Yt++)R(nt.location+Yt,H.meshPerAttribute);P.isInstancedMesh!==!0&&J._maxInstanceCount===void 0&&(J._maxInstanceCount=H.meshPerAttribute*H.count)}else for(let Yt=0;Yt<nt.locationSize;Yt++)b(nt.location+Yt);i.bindBuffer(i.ARRAY_BUFFER,X);for(let Yt=0;Yt<nt.locationSize;Yt++)A(nt.location+Yt,ht/nt.locationSize,lt,Q,ht*ft,ht/nt.locationSize*Yt*ft,bt)}}else if(Z!==void 0){let Q=Z[tt];if(Q!==void 0)switch(Q.length){case 2:i.vertexAttrib2fv(nt.location,Q);break;case 3:i.vertexAttrib3fv(nt.location,Q);break;case 4:i.vertexAttrib4fv(nt.location,Q);break;default:i.vertexAttrib1fv(nt.location,Q)}}}}w()}function v(){j();for(let P in o){let N=o[P];for(let B in N){let J=N[B];for(let U in J)g(J[U].object),delete J[U];delete N[B]}delete o[P]}}function T(P){if(o[P.id]===void 0)return;let N=o[P.id];for(let B in N){let J=N[B];for(let U in J)g(J[U].object),delete J[U];delete N[B]}delete o[P.id]}function F(P){for(let N in o){let B=o[N];if(B[P.id]===void 0)continue;let J=B[P.id];for(let U in J)g(J[U].object),delete J[U];delete B[P.id]}}function j(){K(),h=!0,c!==l&&(c=l,m(c.object))}function K(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:u,reset:j,resetDefaultState:K,dispose:v,releaseStatesOfGeometry:T,releaseStatesOfProgram:F,initAttributes:_,enableAttribute:b,disableUnusedAttributes:w}}function X2(i,t,e,n){let s=n.isWebGL2,r;function a(h){r=h}function o(h,u){i.drawArrays(r,h,u),e.update(u,r,1)}function l(h,u,f){if(f===0)return;let m,g;if(s)m=i,g="drawArraysInstanced";else if(m=t.get("ANGLE_instanced_arrays"),g="drawArraysInstancedANGLE",m===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[g](r,h,u,f),e.update(u,r,f)}function c(h,u,f){if(f===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let g=0;g<f;g++)this.render(h[g],u[g]);else{m.multiDrawArraysWEBGL(r,h,0,u,0,f);let g=0;for(let y=0;y<f;y++)g+=u[y];e.update(g,r,1)}}this.setMode=a,this.render=o,this.renderInstances=l,this.renderMultiDraw=c}function q2(i,t,e){let n;function s(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let A=t.get("EXT_texture_filter_anisotropic");n=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let a=typeof WebGL2RenderingContext<"u"&&i.constructor.name==="WebGL2RenderingContext",o=e.precision!==void 0?e.precision:"highp",l=r(o);l!==o&&(console.warn("THREE.WebGLRenderer:",o,"not supported, using",l,"instead."),o=l);let c=a||t.has("WEBGL_draw_buffers"),h=e.logarithmicDepthBuffer===!0,u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),f=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),y=i.getParameter(i.MAX_VERTEX_ATTRIBS),d=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),p=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),_=f>0,b=a||t.has("OES_texture_float"),R=_&&b,w=a?i.getParameter(i.MAX_SAMPLES):0;return{isWebGL2:a,drawBuffers:c,getMaxAnisotropy:s,getMaxPrecision:r,precision:o,logarithmicDepthBuffer:h,maxTextures:u,maxVertexTextures:f,maxTextureSize:m,maxCubemapSize:g,maxAttributes:y,maxVertexUniforms:d,maxVaryings:p,maxFragmentUniforms:x,vertexTextures:_,floatFragmentTextures:b,floatVertexTextures:R,maxSamples:w}}function Y2(i){let t=this,e=null,n=0,s=!1,r=!1,a=new En,o=new Xt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let m=u.length!==0||f||n!==0||s;return s=f,n=u.length,m},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,m){let g=u.clippingPlanes,y=u.clipIntersection,d=u.clipShadows,p=i.get(u);if(!s||g===null||g.length===0||r&&!d)r?h(null):c();else{let x=r?0:n,_=x*4,b=p.clippingState||null;l.value=b,b=h(g,f,_,m);for(let R=0;R!==_;++R)b[R]=e[R];p.clippingState=b,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,m,g){let y=u!==null?u.length:0,d=null;if(y!==0){if(d=l.value,g!==!0||d===null){let p=m+y*4,x=f.matrixWorldInverse;o.getNormalMatrix(x),(d===null||d.length<p)&&(d=new Float32Array(p));for(let _=0,b=m;_!==y;++_,b+=4)a.copy(u[_]).applyMatrix4(x,o),a.normal.toArray(d,b),d[b+3]=a.constant}l.value=d,l.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,d}}function K2(i){let t=new WeakMap;function e(a,o){return o===eu?a.mapping=dr:o===nu&&(a.mapping=fr),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===eu||o===nu)if(t.has(a)){let l=t.get(a).texture;return e(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new du(l.height/2);return c.fromEquirectangularTexture(i,a),t.set(a,c),a.addEventListener("dispose",s),e(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var fu=class extends rl{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},ar=4,Qp=[.125,.215,.35,.446,.526,.582],us=20,$h=new fu,t0=new Nt,Wh=null,Xh=0,qh=0,cs=(1+Math.sqrt(5))/2,tr=1/cs,e0=[new C(1,1,1),new C(-1,1,1),new C(1,1,-1),new C(-1,1,-1),new C(0,cs,tr),new C(0,cs,-tr),new C(tr,0,cs),new C(-tr,0,cs),new C(cs,tr,0),new C(-cs,tr,0)],ll=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){Wh=this._renderer.getRenderTarget(),Xh=this._renderer.getActiveCubeFace(),qh=this._renderer.getActiveMipmapLevel(),this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=s0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=i0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Wh,Xh,qh),t.scissorTest=!1,ko(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===dr||t.mapping===fr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Wh=this._renderer.getRenderTarget(),Xh=this._renderer.getActiveCubeFace(),qh=this._renderer.getActiveMipmapLevel();let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:fn,minFilter:fn,generateMipmaps:!1,type:da,format:Hn,colorSpace:Ge,depthBuffer:!1},s=n0(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=n0(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Z2(r)),this._blurMaterial=J2(r,t,e)}return s}_compileMaterial(t){let e=new ee(this._lodPlanes[0],t);this._renderer.compile(e,$h)}_sceneToCubeUV(t,e,n,s){let o=new ln(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,f=h.toneMapping;h.getClearColor(t0),h.toneMapping=Oi,h.autoClear=!1;let m=new di({name:"PMREM.Background",side:gn,depthWrite:!1,depthTest:!1}),g=new ee(new pa,m),y=!1,d=t.background;d?d.isColor&&(m.color.copy(d),t.background=null,y=!0):(m.color.copy(t0),y=!0);for(let p=0;p<6;p++){let x=p%3;x===0?(o.up.set(0,l[p],0),o.lookAt(c[p],0,0)):x===1?(o.up.set(0,0,l[p]),o.lookAt(0,c[p],0)):(o.up.set(0,l[p],0),o.lookAt(0,0,c[p]));let _=this._cubeSize;ko(s,x*_,p>2?_:0,_,_),h.setRenderTarget(s),y&&h.render(g,o),h.render(t,o)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=f,h.autoClear=u,t.background=d}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===dr||t.mapping===fr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=s0()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=i0());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new ee(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;ko(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,$h)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){let r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=e0[(s-1)%e0.length];this._blur(t,s-1,s,r,a)}e.autoClear=n}_blur(t,e,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new ee(this._lodPlanes[s],c),f=c.uniforms,m=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*m):2*Math.PI/(2*us-1),y=r/g,d=isFinite(r)?1+Math.floor(h*y):us;d>us&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${d} samples when the maximum is set to ${us}`);let p=[],x=0;for(let A=0;A<us;++A){let W=A/y,v=Math.exp(-W*W/2);p.push(v),A===0?x+=v:A<d&&(x+=2*v)}for(let A=0;A<p.length;A++)p[A]=p[A]/x;f.envMap.value=t.texture,f.samples.value=d,f.weights.value=p,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:_}=this;f.dTheta.value=g,f.mipInt.value=_-n;let b=this._sizeLods[s],R=3*b*(s>_-ar?s-_+ar:0),w=4*(this._cubeSize-b);ko(e,R,w,3*b,2*b),l.setRenderTarget(e),l.render(u,$h)}};function Z2(i){let t=[],e=[],n=[],s=i,r=i-ar+1+Qp.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>i-ar?l=Qp[a-i+ar-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],m=6,g=6,y=3,d=2,p=1,x=new Float32Array(y*g*m),_=new Float32Array(d*g*m),b=new Float32Array(p*g*m);for(let w=0;w<m;w++){let A=w%3*2/3-1,W=w>2?0:-1,v=[A,W,0,A+2/3,W,0,A+2/3,W+1,0,A,W,0,A+2/3,W+1,0,A,W+1,0];x.set(v,y*g*w),_.set(f,d*g*w);let T=[w,w,w,w,w,w];b.set(T,p*g*w)}let R=new xn;R.setAttribute("position",new yn(x,y)),R.setAttribute("uv",new yn(_,d)),R.setAttribute("faceIndex",new yn(b,p)),t.push(R),s>ar&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function n0(i,t,e){let n=new ci(i,t,e);return n.texture.mapping=yl,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ko(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function J2(i,t,e){let n=new Float32Array(us),s=new C(0,1,0);return new _e({name:"SphericalGaussianBlur",defines:{n:us,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Yu(),fragmentShader:`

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
		`,blending:ki,depthTest:!1,depthWrite:!1})}function i0(){return new _e({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Yu(),fragmentShader:`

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
		`,blending:ki,depthTest:!1,depthWrite:!1})}function s0(){return new _e({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Yu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ki,depthTest:!1,depthWrite:!1})}function Yu(){return`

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
	`}function j2(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===eu||l===nu,h=l===dr||l===fr;if(c||h)if(o.isRenderTargetTexture&&o.needsPMREMUpdate===!0){o.needsPMREMUpdate=!1;let u=t.get(o);return e===null&&(e=new ll(i)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),t.set(o,u),u.texture}else{if(t.has(o))return t.get(o).texture;{let u=o.image;if(c&&u&&u.height>0||h&&u&&s(u)){e===null&&(e=new ll(i));let f=c?e.fromEquirectangular(o):e.fromCubemap(o);return t.set(o,f),o.addEventListener("dispose",r),f.texture}else return null}}}return o}function s(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function Q2(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(n){n.isWebGL2?(e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance")):(e("WEBGL_depth_texture"),e("OES_texture_float"),e("OES_texture_half_float"),e("OES_texture_half_float_linear"),e("OES_standard_derivatives"),e("OES_element_index_uint"),e("OES_vertex_array_object"),e("ANGLE_instanced_arrays")),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture")},get:function(n){let s=e(n);return s===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function tb(i,t,e,n){let s={},r=new WeakMap;function a(u){let f=u.target;f.index!==null&&t.remove(f.index);for(let g in f.attributes)t.remove(f.attributes[g]);for(let g in f.morphAttributes){let y=f.morphAttributes[g];for(let d=0,p=y.length;d<p;d++)t.remove(y[d])}f.removeEventListener("dispose",a),delete s[f.id];let m=r.get(f);m&&(t.remove(m),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function o(u,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,e.memory.geometries++),f}function l(u){let f=u.attributes;for(let g in f)t.update(f[g],i.ARRAY_BUFFER);let m=u.morphAttributes;for(let g in m){let y=m[g];for(let d=0,p=y.length;d<p;d++)t.update(y[d],i.ARRAY_BUFFER)}}function c(u){let f=[],m=u.index,g=u.attributes.position,y=0;if(m!==null){let x=m.array;y=m.version;for(let _=0,b=x.length;_<b;_+=3){let R=x[_+0],w=x[_+1],A=x[_+2];f.push(R,w,w,A,A,R)}}else if(g!==void 0){let x=g.array;y=g.version;for(let _=0,b=x.length/3-1;_<b;_+=3){let R=_+0,w=_+1,A=_+2;f.push(R,w,w,A,A,R)}}else return;let d=new($0(f)?sl:il)(f,1);d.version=y;let p=r.get(u);p&&t.remove(p),r.set(u,d)}function h(u){let f=r.get(u);if(f){let m=u.index;m!==null&&f.version<m.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function eb(i,t,e,n){let s=n.isWebGL2,r;function a(m){r=m}let o,l;function c(m){o=m.type,l=m.bytesPerElement}function h(m,g){i.drawElements(r,g,o,m*l),e.update(g,r,1)}function u(m,g,y){if(y===0)return;let d,p;if(s)d=i,p="drawElementsInstanced";else if(d=t.get("ANGLE_instanced_arrays"),p="drawElementsInstancedANGLE",d===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}d[p](r,g,o,m*l,y),e.update(g,r,y)}function f(m,g,y){if(y===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let p=0;p<y;p++)this.render(m[p]/l,g[p]);else{d.multiDrawElementsWEBGL(r,g,0,o,m,0,y);let p=0;for(let x=0;x<y;x++)p+=g[x];e.update(p,r,1)}}this.setMode=a,this.setIndex=c,this.render=h,this.renderInstances=u,this.renderMultiDraw=f}function nb(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function ib(i,t){return i[0]-t[0]}function sb(i,t){return Math.abs(t[1])-Math.abs(i[1])}function rb(i,t,e){let n={},s=new Float32Array(8),r=new WeakMap,a=new te,o=[];for(let c=0;c<8;c++)o[c]=[c,0];function l(c,h,u){let f=c.morphTargetInfluences;if(t.isWebGL2===!0){let m=h.morphAttributes.position||h.morphAttributes.normal||h.morphAttributes.color,g=m!==void 0?m.length:0,y=r.get(h);if(y===void 0||y.count!==g){let P=function(){j.dispose(),r.delete(h),h.removeEventListener("dispose",P)};y!==void 0&&y.texture.dispose();let x=h.morphAttributes.position!==void 0,_=h.morphAttributes.normal!==void 0,b=h.morphAttributes.color!==void 0,R=h.morphAttributes.position||[],w=h.morphAttributes.normal||[],A=h.morphAttributes.color||[],W=0;x===!0&&(W=1),_===!0&&(W=2),b===!0&&(W=3);let v=h.attributes.position.count*W,T=1;v>t.maxTextureSize&&(T=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let F=new Float32Array(v*T*4*g),j=new tl(F,v,T,g);j.type=Di,j.needsUpdate=!0;let K=W*4;for(let N=0;N<g;N++){let B=R[N],J=w[N],U=A[N],D=v*T*4*N;for(let Z=0;Z<B.count;Z++){let tt=Z*K;x===!0&&(a.fromBufferAttribute(B,Z),F[D+tt+0]=a.x,F[D+tt+1]=a.y,F[D+tt+2]=a.z,F[D+tt+3]=0),_===!0&&(a.fromBufferAttribute(J,Z),F[D+tt+4]=a.x,F[D+tt+5]=a.y,F[D+tt+6]=a.z,F[D+tt+7]=0),b===!0&&(a.fromBufferAttribute(U,Z),F[D+tt+8]=a.x,F[D+tt+9]=a.y,F[D+tt+10]=a.z,F[D+tt+11]=U.itemSize===4?a.w:1)}}y={count:g,texture:j,size:new ct(v,T)},r.set(h,y),h.addEventListener("dispose",P)}let d=0;for(let x=0;x<f.length;x++)d+=f[x];let p=h.morphTargetsRelative?1:1-d;u.getUniforms().setValue(i,"morphTargetBaseInfluence",p),u.getUniforms().setValue(i,"morphTargetInfluences",f),u.getUniforms().setValue(i,"morphTargetsTexture",y.texture,e),u.getUniforms().setValue(i,"morphTargetsTextureSize",y.size)}else{let m=f===void 0?0:f.length,g=n[h.id];if(g===void 0||g.length!==m){g=[];for(let _=0;_<m;_++)g[_]=[_,0];n[h.id]=g}for(let _=0;_<m;_++){let b=g[_];b[0]=_,b[1]=f[_]}g.sort(sb);for(let _=0;_<8;_++)_<m&&g[_][1]?(o[_][0]=g[_][0],o[_][1]=g[_][1]):(o[_][0]=Number.MAX_SAFE_INTEGER,o[_][1]=0);o.sort(ib);let y=h.morphAttributes.position,d=h.morphAttributes.normal,p=0;for(let _=0;_<8;_++){let b=o[_],R=b[0],w=b[1];R!==Number.MAX_SAFE_INTEGER&&w?(y&&h.getAttribute("morphTarget"+_)!==y[R]&&h.setAttribute("morphTarget"+_,y[R]),d&&h.getAttribute("morphNormal"+_)!==d[R]&&h.setAttribute("morphNormal"+_,d[R]),s[_]=w,p+=w):(y&&h.hasAttribute("morphTarget"+_)===!0&&h.deleteAttribute("morphTarget"+_),d&&h.hasAttribute("morphNormal"+_)===!0&&h.deleteAttribute("morphNormal"+_),s[_]=0)}let x=h.morphTargetsRelative?1:1-p;u.getUniforms().setValue(i,"morphTargetBaseInfluence",x),u.getUniforms().setValue(i,"morphTargetInfluences",s)}}return{update:l}}function ab(i,t,e,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=t.get(l,h);if(s.get(u)!==c&&(t.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return u}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}var cl=class extends _n{constructor(t,e,n,s,r,a,o,l,c,h){if(h=h!==void 0?h:ps,h!==ps&&h!==pr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===ps&&(n=Ui),n===void 0&&h===pr&&(n=fs),super(null,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:Xe,this.minFilter=l!==void 0?l:Xe,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},Y0=new _n,K0=new cl(1,1);K0.compareFunction=G0;var Z0=new tl,J0=new hu,j0=new al,r0=[],a0=[],o0=new Float32Array(16),l0=new Float32Array(9),c0=new Float32Array(4);function vr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=r0[s];if(r===void 0&&(r=new Float32Array(s),r0[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function ke(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Oe(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function vl(i,t){let e=a0[t];e===void 0&&(e=new Int32Array(t),a0[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function ob(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function lb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ke(e,t))return;i.uniform2fv(this.addr,t),Oe(e,t)}}function cb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ke(e,t))return;i.uniform3fv(this.addr,t),Oe(e,t)}}function hb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ke(e,t))return;i.uniform4fv(this.addr,t),Oe(e,t)}}function ub(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ke(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Oe(e,t)}else{if(ke(e,n))return;c0.set(n),i.uniformMatrix2fv(this.addr,!1,c0),Oe(e,n)}}function db(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ke(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Oe(e,t)}else{if(ke(e,n))return;l0.set(n),i.uniformMatrix3fv(this.addr,!1,l0),Oe(e,n)}}function fb(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ke(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Oe(e,t)}else{if(ke(e,n))return;o0.set(n),i.uniformMatrix4fv(this.addr,!1,o0),Oe(e,n)}}function pb(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function mb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ke(e,t))return;i.uniform2iv(this.addr,t),Oe(e,t)}}function gb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ke(e,t))return;i.uniform3iv(this.addr,t),Oe(e,t)}}function yb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ke(e,t))return;i.uniform4iv(this.addr,t),Oe(e,t)}}function _b(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function xb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ke(e,t))return;i.uniform2uiv(this.addr,t),Oe(e,t)}}function vb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ke(e,t))return;i.uniform3uiv(this.addr,t),Oe(e,t)}}function bb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ke(e,t))return;i.uniform4uiv(this.addr,t),Oe(e,t)}}function Mb(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r=this.type===i.SAMPLER_2D_SHADOW?K0:Y0;e.setTexture2D(t||r,s)}function wb(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||J0,s)}function Sb(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||j0,s)}function Tb(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Z0,s)}function Eb(i){switch(i){case 5126:return ob;case 35664:return lb;case 35665:return cb;case 35666:return hb;case 35674:return ub;case 35675:return db;case 35676:return fb;case 5124:case 35670:return pb;case 35667:case 35671:return mb;case 35668:case 35672:return gb;case 35669:case 35673:return yb;case 5125:return _b;case 36294:return xb;case 36295:return vb;case 36296:return bb;case 35678:case 36198:case 36298:case 36306:case 35682:return Mb;case 35679:case 36299:case 36307:return wb;case 35680:case 36300:case 36308:case 36293:return Sb;case 36289:case 36303:case 36311:case 36292:return Tb}}function Ab(i,t){i.uniform1fv(this.addr,t)}function Rb(i,t){let e=vr(t,this.size,2);i.uniform2fv(this.addr,e)}function Cb(i,t){let e=vr(t,this.size,3);i.uniform3fv(this.addr,e)}function Pb(i,t){let e=vr(t,this.size,4);i.uniform4fv(this.addr,e)}function Ib(i,t){let e=vr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Lb(i,t){let e=vr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Ub(i,t){let e=vr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Db(i,t){i.uniform1iv(this.addr,t)}function kb(i,t){i.uniform2iv(this.addr,t)}function Ob(i,t){i.uniform3iv(this.addr,t)}function Nb(i,t){i.uniform4iv(this.addr,t)}function Fb(i,t){i.uniform1uiv(this.addr,t)}function Bb(i,t){i.uniform2uiv(this.addr,t)}function Hb(i,t){i.uniform3uiv(this.addr,t)}function zb(i,t){i.uniform4uiv(this.addr,t)}function Vb(i,t,e){let n=this.cache,s=t.length,r=vl(e,s);ke(n,r)||(i.uniform1iv(this.addr,r),Oe(n,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||Y0,r[a])}function Gb(i,t,e){let n=this.cache,s=t.length,r=vl(e,s);ke(n,r)||(i.uniform1iv(this.addr,r),Oe(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||J0,r[a])}function $b(i,t,e){let n=this.cache,s=t.length,r=vl(e,s);ke(n,r)||(i.uniform1iv(this.addr,r),Oe(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||j0,r[a])}function Wb(i,t,e){let n=this.cache,s=t.length,r=vl(e,s);ke(n,r)||(i.uniform1iv(this.addr,r),Oe(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Z0,r[a])}function Xb(i){switch(i){case 5126:return Ab;case 35664:return Rb;case 35665:return Cb;case 35666:return Pb;case 35674:return Ib;case 35675:return Lb;case 35676:return Ub;case 5124:case 35670:return Db;case 35667:case 35671:return kb;case 35668:case 35672:return Ob;case 35669:case 35673:return Nb;case 5125:return Fb;case 36294:return Bb;case 36295:return Hb;case 36296:return zb;case 35678:case 36198:case 36298:case 36306:case 35682:return Vb;case 35679:case 36299:case 36307:return Gb;case 35680:case 36300:case 36308:case 36293:return $b;case 36289:case 36303:case 36311:case 36292:return Wb}}var pu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Eb(e.type)}},mu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Xb(e.type)}},gu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},Yh=/(\w+)(\])?(\[|\.)?/g;function h0(i,t){i.seq.push(t),i.map[t.id]=t}function qb(i,t,e){let n=i.name,s=n.length;for(Yh.lastIndex=0;;){let r=Yh.exec(n),a=Yh.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){h0(e,c===void 0?new pu(o,i,t):new mu(o,i,t));break}else{let u=e.map[o];u===void 0&&(u=new gu(o),h0(e,u)),e=u}}}var ur=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);qb(r,a,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function u0(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var Yb=37297,Kb=0;function Zb(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}function Jb(i){let t=re.getPrimaries(re.workingColorSpace),e=re.getPrimaries(i),n;switch(t===e?n="":t===Ko&&e===Yo?n="LinearDisplayP3ToLinearSRGB":t===Yo&&e===Ko&&(n="LinearSRGBToLinearDisplayP3"),i){case Ge:case _l:return[n,"LinearTransferOETF"];case Ae:case qu:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",i),[n,"LinearTransferOETF"]}}function d0(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+Zb(i.getShaderSource(t),a)}else return s}function jb(i,t){let e=Jb(t);return`vec4 ${i}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function Qb(i,t){let e;switch(t){case g_:e="Linear";break;case y_:e="Reinhard";break;case __:e="OptimizedCineon";break;case x_:e="ACESFilmic";break;case b_:e="AgX";break;case v_:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function tM(i){return[i.extensionDerivatives||i.envMapCubeUVHeight||i.bumpMap||i.normalMapTangentSpace||i.clearcoatNormalMap||i.flatShading||i.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(i.extensionFragDepth||i.logarithmicDepthBuffer)&&i.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",i.extensionDrawBuffers&&i.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(i.extensionShaderTextureLOD||i.envMap||i.transmission)&&i.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(or).join(`
`)}function eM(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(or).join(`
`)}function nM(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function iM(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function or(i){return i!==""}function f0(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function p0(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var sM=/^[ \t]*#include +<([\w\d./]+)>/gm;function yu(i){return i.replace(sM,aM)}var rM=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function aM(i,t){let e=Ht[t];if(e===void 0){let n=rM.get(t);if(n!==void 0)e=Ht[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return yu(e)}var oM=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function m0(i){return i.replace(oM,lM)}function lM(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function g0(i){let t="precision "+i.precision+` float;
precision `+i.precision+" int;";return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function cM(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===P0?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===$y?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===ri&&(t="SHADOWMAP_TYPE_VSM"),t}function hM(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case dr:case fr:t="ENVMAP_TYPE_CUBE";break;case yl:t="ENVMAP_TYPE_CUBE_UV";break}return t}function uM(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case fr:t="ENVMAP_MODE_REFRACTION";break}return t}function dM(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case I0:t="ENVMAP_BLENDING_MULTIPLY";break;case p_:t="ENVMAP_BLENDING_MIX";break;case m_:t="ENVMAP_BLENDING_ADD";break}return t}function fM(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function pM(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=cM(e),c=hM(e),h=uM(e),u=dM(e),f=fM(e),m=e.isWebGL2?"":tM(e),g=eM(e),y=nM(r),d=s.createProgram(),p,x,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y].filter(or).join(`
`),p.length>0&&(p+=`
`),x=[m,"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y].filter(or).join(`
`),x.length>0&&(x+=`
`)):(p=[g0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors&&e.isWebGL2?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(or).join(`
`),x=[m,g0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Oi?"#define TONE_MAPPING":"",e.toneMapping!==Oi?Ht.tonemapping_pars_fragment:"",e.toneMapping!==Oi?Qb("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Ht.colorspace_pars_fragment,jb("linearToOutputTexel",e.outputColorSpace),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(or).join(`
`)),a=yu(a),a=f0(a,e),a=p0(a,e),o=yu(o),o=f0(o,e),o=p0(o,e),a=m0(a),o=m0(o),e.isWebGL2&&e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,p=[g,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,x=["precision mediump sampler2DArray;","#define varying in",e.glslVersion===kp?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===kp?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);let b=_+p+a,R=_+x+o,w=u0(s,s.VERTEX_SHADER,b),A=u0(s,s.FRAGMENT_SHADER,R);s.attachShader(d,w),s.attachShader(d,A),e.index0AttributeName!==void 0?s.bindAttribLocation(d,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(d,0,"position"),s.linkProgram(d);function W(j){if(i.debug.checkShaderErrors){let K=s.getProgramInfoLog(d).trim(),P=s.getShaderInfoLog(w).trim(),N=s.getShaderInfoLog(A).trim(),B=!0,J=!0;if(s.getProgramParameter(d,s.LINK_STATUS)===!1)if(B=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,d,w,A);else{let U=d0(s,w,"vertex"),D=d0(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(d,s.VALIDATE_STATUS)+`

Program Info Log: `+K+`
`+U+`
`+D)}else K!==""?console.warn("THREE.WebGLProgram: Program Info Log:",K):(P===""||N==="")&&(J=!1);J&&(j.diagnostics={runnable:B,programLog:K,vertexShader:{log:P,prefix:p},fragmentShader:{log:N,prefix:x}})}s.deleteShader(w),s.deleteShader(A),v=new ur(s,d),T=iM(s,d)}let v;this.getUniforms=function(){return v===void 0&&W(this),v};let T;this.getAttributes=function(){return T===void 0&&W(this),T};let F=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return F===!1&&(F=s.getProgramParameter(d,Yb)),F},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(d),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Kb++,this.cacheKey=t,this.usedTimes=1,this.program=d,this.vertexShader=w,this.fragmentShader=A,this}var mM=0,_u=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new xu(t),e.set(t,n)),n}},xu=class{constructor(t){this.id=mM++,this.code=t,this.usedTimes=0}};function gM(i,t,e,n,s,r,a){let o=new fa,l=new _u,c=[],h=s.isWebGL2,u=s.logarithmicDepthBuffer,f=s.vertexTextures,m=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(v){return v===0?"uv":`uv${v}`}function d(v,T,F,j,K){let P=j.fog,N=K.geometry,B=v.isMeshStandardMaterial?j.environment:null,J=(v.isMeshStandardMaterial?e:t).get(v.envMap||B),U=J&&J.mapping===yl?J.image.height:null,D=g[v.type];v.precision!==null&&(m=s.getMaxPrecision(v.precision),m!==v.precision&&console.warn("THREE.WebGLProgram.getParameters:",v.precision,"not supported, using",m,"instead."));let Z=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,tt=Z!==void 0?Z.length:0,nt=0;N.morphAttributes.position!==void 0&&(nt=1),N.morphAttributes.normal!==void 0&&(nt=2),N.morphAttributes.color!==void 0&&(nt=3);let H,Q,ht,I;if(D){let nn=qn[D];H=nn.vertexShader,Q=nn.fragmentShader}else H=v.vertexShader,Q=v.fragmentShader,l.update(v),ht=l.getVertexShaderID(v),I=l.getFragmentShaderID(v);let X=i.getRenderTarget(),lt=K.isInstancedMesh===!0,ft=K.isBatchedMesh===!0,bt=!!v.map,Yt=!!v.matcap,z=!!J,en=!!v.aoMap,Et=!!v.lightMap,kt=!!v.bumpMap,Mt=!!v.normalMap,be=!!v.displacementMap,zt=!!v.emissiveMap,E=!!v.metalnessMap,M=!!v.roughnessMap,G=v.anisotropy>0,rt=v.clearcoat>0,st=v.iridescence>0,at=v.sheen>0,wt=v.transmission>0,gt=G&&!!v.anisotropyMap,xt=rt&&!!v.clearcoatMap,Pt=rt&&!!v.clearcoatNormalMap,Vt=rt&&!!v.clearcoatRoughnessMap,it=st&&!!v.iridescenceMap,ie=st&&!!v.iridescenceThicknessMap,qt=at&&!!v.sheenColorMap,Dt=at&&!!v.sheenRoughnessMap,Tt=!!v.specularMap,vt=!!v.specularColorMap,Bt=!!v.specularIntensityMap,ne=wt&&!!v.transmissionMap,Te=wt&&!!v.thicknessMap,$t=!!v.gradientMap,ut=!!v.alphaMap,L=v.alphaTest>0,pt=!!v.alphaHash,mt=!!v.extensions,It=!!N.attributes.uv1,At=!!N.attributes.uv2,he=!!N.attributes.uv3,ue=Oi;return v.toneMapped&&(X===null||X.isXRRenderTarget===!0)&&(ue=i.toneMapping),{isWebGL2:h,shaderID:D,shaderType:v.type,shaderName:v.name,vertexShader:H,fragmentShader:Q,defines:v.defines,customVertexShaderID:ht,customFragmentShaderID:I,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:m,batching:ft,instancing:lt,instancingColor:lt&&K.instanceColor!==null,supportsVertexTextures:f,outputColorSpace:X===null?i.outputColorSpace:X.isXRRenderTarget===!0?X.texture.colorSpace:Ge,map:bt,matcap:Yt,envMap:z,envMapMode:z&&J.mapping,envMapCubeUVHeight:U,aoMap:en,lightMap:Et,bumpMap:kt,normalMap:Mt,displacementMap:f&&be,emissiveMap:zt,normalMapObjectSpace:Mt&&v.normalMapType===D_,normalMapTangentSpace:Mt&&v.normalMapType===U_,metalnessMap:E,roughnessMap:M,anisotropy:G,anisotropyMap:gt,clearcoat:rt,clearcoatMap:xt,clearcoatNormalMap:Pt,clearcoatRoughnessMap:Vt,iridescence:st,iridescenceMap:it,iridescenceThicknessMap:ie,sheen:at,sheenColorMap:qt,sheenRoughnessMap:Dt,specularMap:Tt,specularColorMap:vt,specularIntensityMap:Bt,transmission:wt,transmissionMap:ne,thicknessMap:Te,gradientMap:$t,opaque:v.transparent===!1&&v.blending===cr,alphaMap:ut,alphaTest:L,alphaHash:pt,combine:v.combine,mapUv:bt&&y(v.map.channel),aoMapUv:en&&y(v.aoMap.channel),lightMapUv:Et&&y(v.lightMap.channel),bumpMapUv:kt&&y(v.bumpMap.channel),normalMapUv:Mt&&y(v.normalMap.channel),displacementMapUv:be&&y(v.displacementMap.channel),emissiveMapUv:zt&&y(v.emissiveMap.channel),metalnessMapUv:E&&y(v.metalnessMap.channel),roughnessMapUv:M&&y(v.roughnessMap.channel),anisotropyMapUv:gt&&y(v.anisotropyMap.channel),clearcoatMapUv:xt&&y(v.clearcoatMap.channel),clearcoatNormalMapUv:Pt&&y(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Vt&&y(v.clearcoatRoughnessMap.channel),iridescenceMapUv:it&&y(v.iridescenceMap.channel),iridescenceThicknessMapUv:ie&&y(v.iridescenceThicknessMap.channel),sheenColorMapUv:qt&&y(v.sheenColorMap.channel),sheenRoughnessMapUv:Dt&&y(v.sheenRoughnessMap.channel),specularMapUv:Tt&&y(v.specularMap.channel),specularColorMapUv:vt&&y(v.specularColorMap.channel),specularIntensityMapUv:Bt&&y(v.specularIntensityMap.channel),transmissionMapUv:ne&&y(v.transmissionMap.channel),thicknessMapUv:Te&&y(v.thicknessMap.channel),alphaMapUv:ut&&y(v.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(Mt||G),vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,vertexUv1s:It,vertexUv2s:At,vertexUv3s:he,pointsUvs:K.isPoints===!0&&!!N.attributes.uv&&(bt||ut),fog:!!P,useFog:v.fog===!0,fogExp2:P&&P.isFogExp2,flatShading:v.flatShading===!0,sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:u,skinning:K.isSkinnedMesh===!0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:tt,morphTextureStride:nt,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:v.dithering,shadowMapEnabled:i.shadowMap.enabled&&F.length>0,shadowMapType:i.shadowMap.type,toneMapping:ue,useLegacyLights:i._useLegacyLights,decodeVideoTexture:bt&&v.map.isVideoTexture===!0&&re.getTransfer(v.map.colorSpace)===pe,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===De,flipSided:v.side===gn,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionDerivatives:mt&&v.extensions.derivatives===!0,extensionFragDepth:mt&&v.extensions.fragDepth===!0,extensionDrawBuffers:mt&&v.extensions.drawBuffers===!0,extensionShaderTextureLOD:mt&&v.extensions.shaderTextureLOD===!0,extensionClipCullDistance:mt&&v.extensions.clipCullDistance&&n.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:h||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:h||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:h||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()}}function p(v){let T=[];if(v.shaderID?T.push(v.shaderID):(T.push(v.customVertexShaderID),T.push(v.customFragmentShaderID)),v.defines!==void 0)for(let F in v.defines)T.push(F),T.push(v.defines[F]);return v.isRawShaderMaterial===!1&&(x(T,v),_(T,v),T.push(i.outputColorSpace)),T.push(v.customProgramCacheKey),T.join()}function x(v,T){v.push(T.precision),v.push(T.outputColorSpace),v.push(T.envMapMode),v.push(T.envMapCubeUVHeight),v.push(T.mapUv),v.push(T.alphaMapUv),v.push(T.lightMapUv),v.push(T.aoMapUv),v.push(T.bumpMapUv),v.push(T.normalMapUv),v.push(T.displacementMapUv),v.push(T.emissiveMapUv),v.push(T.metalnessMapUv),v.push(T.roughnessMapUv),v.push(T.anisotropyMapUv),v.push(T.clearcoatMapUv),v.push(T.clearcoatNormalMapUv),v.push(T.clearcoatRoughnessMapUv),v.push(T.iridescenceMapUv),v.push(T.iridescenceThicknessMapUv),v.push(T.sheenColorMapUv),v.push(T.sheenRoughnessMapUv),v.push(T.specularMapUv),v.push(T.specularColorMapUv),v.push(T.specularIntensityMapUv),v.push(T.transmissionMapUv),v.push(T.thicknessMapUv),v.push(T.combine),v.push(T.fogExp2),v.push(T.sizeAttenuation),v.push(T.morphTargetsCount),v.push(T.morphAttributeCount),v.push(T.numDirLights),v.push(T.numPointLights),v.push(T.numSpotLights),v.push(T.numSpotLightMaps),v.push(T.numHemiLights),v.push(T.numRectAreaLights),v.push(T.numDirLightShadows),v.push(T.numPointLightShadows),v.push(T.numSpotLightShadows),v.push(T.numSpotLightShadowsWithMaps),v.push(T.numLightProbes),v.push(T.shadowMapType),v.push(T.toneMapping),v.push(T.numClippingPlanes),v.push(T.numClipIntersection),v.push(T.depthPacking)}function _(v,T){o.disableAll(),T.isWebGL2&&o.enable(0),T.supportsVertexTextures&&o.enable(1),T.instancing&&o.enable(2),T.instancingColor&&o.enable(3),T.matcap&&o.enable(4),T.envMap&&o.enable(5),T.normalMapObjectSpace&&o.enable(6),T.normalMapTangentSpace&&o.enable(7),T.clearcoat&&o.enable(8),T.iridescence&&o.enable(9),T.alphaTest&&o.enable(10),T.vertexColors&&o.enable(11),T.vertexAlphas&&o.enable(12),T.vertexUv1s&&o.enable(13),T.vertexUv2s&&o.enable(14),T.vertexUv3s&&o.enable(15),T.vertexTangents&&o.enable(16),T.anisotropy&&o.enable(17),T.alphaHash&&o.enable(18),T.batching&&o.enable(19),v.push(o.mask),o.disableAll(),T.fog&&o.enable(0),T.useFog&&o.enable(1),T.flatShading&&o.enable(2),T.logarithmicDepthBuffer&&o.enable(3),T.skinning&&o.enable(4),T.morphTargets&&o.enable(5),T.morphNormals&&o.enable(6),T.morphColors&&o.enable(7),T.premultipliedAlpha&&o.enable(8),T.shadowMapEnabled&&o.enable(9),T.useLegacyLights&&o.enable(10),T.doubleSided&&o.enable(11),T.flipSided&&o.enable(12),T.useDepthPacking&&o.enable(13),T.dithering&&o.enable(14),T.transmission&&o.enable(15),T.sheen&&o.enable(16),T.opaque&&o.enable(17),T.pointsUvs&&o.enable(18),T.decodeVideoTexture&&o.enable(19),v.push(o.mask)}function b(v){let T=g[v.type],F;if(T){let j=qn[T];F=rx.clone(j.uniforms)}else F=v.uniforms;return F}function R(v,T){let F;for(let j=0,K=c.length;j<K;j++){let P=c[j];if(P.cacheKey===T){F=P,++F.usedTimes;break}}return F===void 0&&(F=new pM(i,T,v,r),c.push(F)),F}function w(v){if(--v.usedTimes===0){let T=c.indexOf(v);c[T]=c[c.length-1],c.pop(),v.destroy()}}function A(v){l.remove(v)}function W(){l.dispose()}return{getParameters:d,getProgramCacheKey:p,getUniforms:b,acquireProgram:R,releaseProgram:w,releaseShaderCache:A,programs:c,dispose:W}}function yM(){let i=new WeakMap;function t(r){let a=i.get(r);return a===void 0&&(a={},i.set(r,a)),a}function e(r){i.delete(r)}function n(r,a,o){i.get(r)[a]=o}function s(){i=new WeakMap}return{get:t,remove:e,update:n,dispose:s}}function _M(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function y0(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function _0(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(u,f,m,g,y,d){let p=i[t];return p===void 0?(p={id:u.id,object:u,geometry:f,material:m,groupOrder:g,renderOrder:u.renderOrder,z:y,group:d},i[t]=p):(p.id=u.id,p.object=u,p.geometry=f,p.material=m,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=y,p.group=d),t++,p}function o(u,f,m,g,y,d){let p=a(u,f,m,g,y,d);m.transmission>0?n.push(p):m.transparent===!0?s.push(p):e.push(p)}function l(u,f,m,g,y,d){let p=a(u,f,m,g,y,d);m.transmission>0?n.unshift(p):m.transparent===!0?s.unshift(p):e.unshift(p)}function c(u,f){e.length>1&&e.sort(u||_M),n.length>1&&n.sort(f||y0),s.length>1&&s.sort(f||y0)}function h(){for(let u=t,f=i.length;u<f;u++){let m=i[u];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function xM(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new _0,i.set(n,[a])):s>=r.length?(a=new _0,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function vM(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new C,color:new Nt};break;case"SpotLight":e={position:new C,direction:new C,color:new Nt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new C,color:new Nt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new C,skyColor:new Nt,groundColor:new Nt};break;case"RectAreaLight":e={color:new Nt,position:new C,halfWidth:new C,halfHeight:new C};break}return i[t.id]=e,e}}}function bM(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct};break;case"SpotLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct};break;case"PointLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var MM=0;function wM(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function SM(i,t){let e=new vM,n=bM(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)s.probe.push(new C);let r=new C,a=new me,o=new me;function l(h,u){let f=0,m=0,g=0;for(let j=0;j<9;j++)s.probe[j].set(0,0,0);let y=0,d=0,p=0,x=0,_=0,b=0,R=0,w=0,A=0,W=0,v=0;h.sort(wM);let T=u===!0?Math.PI:1;for(let j=0,K=h.length;j<K;j++){let P=h[j],N=P.color,B=P.intensity,J=P.distance,U=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)f+=N.r*B*T,m+=N.g*B*T,g+=N.b*B*T;else if(P.isLightProbe){for(let D=0;D<9;D++)s.probe[D].addScaledVector(P.sh.coefficients[D],B);v++}else if(P.isDirectionalLight){let D=e.get(P);if(D.color.copy(P.color).multiplyScalar(P.intensity*T),P.castShadow){let Z=P.shadow,tt=n.get(P);tt.shadowBias=Z.bias,tt.shadowNormalBias=Z.normalBias,tt.shadowRadius=Z.radius,tt.shadowMapSize=Z.mapSize,s.directionalShadow[y]=tt,s.directionalShadowMap[y]=U,s.directionalShadowMatrix[y]=P.shadow.matrix,b++}s.directional[y]=D,y++}else if(P.isSpotLight){let D=e.get(P);D.position.setFromMatrixPosition(P.matrixWorld),D.color.copy(N).multiplyScalar(B*T),D.distance=J,D.coneCos=Math.cos(P.angle),D.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),D.decay=P.decay,s.spot[p]=D;let Z=P.shadow;if(P.map&&(s.spotLightMap[A]=P.map,A++,Z.updateMatrices(P),P.castShadow&&W++),s.spotLightMatrix[p]=Z.matrix,P.castShadow){let tt=n.get(P);tt.shadowBias=Z.bias,tt.shadowNormalBias=Z.normalBias,tt.shadowRadius=Z.radius,tt.shadowMapSize=Z.mapSize,s.spotShadow[p]=tt,s.spotShadowMap[p]=U,w++}p++}else if(P.isRectAreaLight){let D=e.get(P);D.color.copy(N).multiplyScalar(B),D.halfWidth.set(P.width*.5,0,0),D.halfHeight.set(0,P.height*.5,0),s.rectArea[x]=D,x++}else if(P.isPointLight){let D=e.get(P);if(D.color.copy(P.color).multiplyScalar(P.intensity*T),D.distance=P.distance,D.decay=P.decay,P.castShadow){let Z=P.shadow,tt=n.get(P);tt.shadowBias=Z.bias,tt.shadowNormalBias=Z.normalBias,tt.shadowRadius=Z.radius,tt.shadowMapSize=Z.mapSize,tt.shadowCameraNear=Z.camera.near,tt.shadowCameraFar=Z.camera.far,s.pointShadow[d]=tt,s.pointShadowMap[d]=U,s.pointShadowMatrix[d]=P.shadow.matrix,R++}s.point[d]=D,d++}else if(P.isHemisphereLight){let D=e.get(P);D.skyColor.copy(P.color).multiplyScalar(B*T),D.groundColor.copy(P.groundColor).multiplyScalar(B*T),s.hemi[_]=D,_++}}x>0&&(t.isWebGL2?i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=dt.LTC_FLOAT_1,s.rectAreaLTC2=dt.LTC_FLOAT_2):(s.rectAreaLTC1=dt.LTC_HALF_1,s.rectAreaLTC2=dt.LTC_HALF_2):i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=dt.LTC_FLOAT_1,s.rectAreaLTC2=dt.LTC_FLOAT_2):i.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=dt.LTC_HALF_1,s.rectAreaLTC2=dt.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=f,s.ambient[1]=m,s.ambient[2]=g;let F=s.hash;(F.directionalLength!==y||F.pointLength!==d||F.spotLength!==p||F.rectAreaLength!==x||F.hemiLength!==_||F.numDirectionalShadows!==b||F.numPointShadows!==R||F.numSpotShadows!==w||F.numSpotMaps!==A||F.numLightProbes!==v)&&(s.directional.length=y,s.spot.length=p,s.rectArea.length=x,s.point.length=d,s.hemi.length=_,s.directionalShadow.length=b,s.directionalShadowMap.length=b,s.pointShadow.length=R,s.pointShadowMap.length=R,s.spotShadow.length=w,s.spotShadowMap.length=w,s.directionalShadowMatrix.length=b,s.pointShadowMatrix.length=R,s.spotLightMatrix.length=w+A-W,s.spotLightMap.length=A,s.numSpotLightShadowsWithMaps=W,s.numLightProbes=v,F.directionalLength=y,F.pointLength=d,F.spotLength=p,F.rectAreaLength=x,F.hemiLength=_,F.numDirectionalShadows=b,F.numPointShadows=R,F.numSpotShadows=w,F.numSpotMaps=A,F.numLightProbes=v,s.version=MM++)}function c(h,u){let f=0,m=0,g=0,y=0,d=0,p=u.matrixWorldInverse;for(let x=0,_=h.length;x<_;x++){let b=h[x];if(b.isDirectionalLight){let R=s.directional[f];R.direction.setFromMatrixPosition(b.matrixWorld),r.setFromMatrixPosition(b.target.matrixWorld),R.direction.sub(r),R.direction.transformDirection(p),f++}else if(b.isSpotLight){let R=s.spot[g];R.position.setFromMatrixPosition(b.matrixWorld),R.position.applyMatrix4(p),R.direction.setFromMatrixPosition(b.matrixWorld),r.setFromMatrixPosition(b.target.matrixWorld),R.direction.sub(r),R.direction.transformDirection(p),g++}else if(b.isRectAreaLight){let R=s.rectArea[y];R.position.setFromMatrixPosition(b.matrixWorld),R.position.applyMatrix4(p),o.identity(),a.copy(b.matrixWorld),a.premultiply(p),o.extractRotation(a),R.halfWidth.set(b.width*.5,0,0),R.halfHeight.set(0,b.height*.5,0),R.halfWidth.applyMatrix4(o),R.halfHeight.applyMatrix4(o),y++}else if(b.isPointLight){let R=s.point[m];R.position.setFromMatrixPosition(b.matrixWorld),R.position.applyMatrix4(p),m++}else if(b.isHemisphereLight){let R=s.hemi[d];R.direction.setFromMatrixPosition(b.matrixWorld),R.direction.transformDirection(p),d++}}}return{setup:l,setupView:c,state:s}}function x0(i,t){let e=new SM(i,t),n=[],s=[];function r(){n.length=0,s.length=0}function a(u){n.push(u)}function o(u){s.push(u)}function l(u){e.setup(n,u)}function c(u){e.setupView(n,u)}return{init:r,state:{lightsArray:n,shadowsArray:s,lights:e},setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function TM(i,t){let e=new WeakMap;function n(r,a=0){let o=e.get(r),l;return o===void 0?(l=new x0(i,t),e.set(r,[l])):a>=o.length?(l=new x0(i,t),o.push(l)):l=o[a],l}function s(){e=new WeakMap}return{get:n,dispose:s}}var vu=class extends ys{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=I_,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},bu=class extends ys{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},EM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,AM=`uniform sampler2D shadow_pass;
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
}`;function RM(i,t,e){let n=new ol,s=new ct,r=new ct,a=new te,o=new vu({depthPacking:L_}),l=new bu,c={},h=e.maxTextureSize,u={[Fi]:gn,[gn]:Fi,[De]:De},f=new _e({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ct},radius:{value:4}},vertexShader:EM,fragmentShader:AM}),m=f.clone();m.defines.HORIZONTAL_PASS=1;let g=new xn;g.setAttribute("position",new yn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new ee(g,f),d=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=P0;let p=this.type;this.render=function(w,A,W){if(d.enabled===!1||d.autoUpdate===!1&&d.needsUpdate===!1||w.length===0)return;let v=i.getRenderTarget(),T=i.getActiveCubeFace(),F=i.getActiveMipmapLevel(),j=i.state;j.setBlending(ki),j.buffers.color.setClear(1,1,1,1),j.buffers.depth.setTest(!0),j.setScissorTest(!1);let K=p!==ri&&this.type===ri,P=p===ri&&this.type!==ri;for(let N=0,B=w.length;N<B;N++){let J=w[N],U=J.shadow;if(U===void 0){console.warn("THREE.WebGLShadowMap:",J,"has no shadow.");continue}if(U.autoUpdate===!1&&U.needsUpdate===!1)continue;s.copy(U.mapSize);let D=U.getFrameExtents();if(s.multiply(D),r.copy(U.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/D.x),s.x=r.x*D.x,U.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/D.y),s.y=r.y*D.y,U.mapSize.y=r.y)),U.map===null||K===!0||P===!0){let tt=this.type!==ri?{minFilter:Xe,magFilter:Xe}:{};U.map!==null&&U.map.dispose(),U.map=new ci(s.x,s.y,tt),U.map.texture.name=J.name+".shadowMap",U.camera.updateProjectionMatrix()}i.setRenderTarget(U.map),i.clear();let Z=U.getViewportCount();for(let tt=0;tt<Z;tt++){let nt=U.getViewport(tt);a.set(r.x*nt.x,r.y*nt.y,r.x*nt.z,r.y*nt.w),j.viewport(a),U.updateMatrices(J,tt),n=U.getFrustum(),b(A,W,U.camera,J,this.type)}U.isPointLightShadow!==!0&&this.type===ri&&x(U,W),U.needsUpdate=!1}p=this.type,d.needsUpdate=!1,i.setRenderTarget(v,T,F)};function x(w,A){let W=t.update(y);f.defines.VSM_SAMPLES!==w.blurSamples&&(f.defines.VSM_SAMPLES=w.blurSamples,m.defines.VSM_SAMPLES=w.blurSamples,f.needsUpdate=!0,m.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new ci(s.x,s.y)),f.uniforms.shadow_pass.value=w.map.texture,f.uniforms.resolution.value=w.mapSize,f.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(A,null,W,f,y,null),m.uniforms.shadow_pass.value=w.mapPass.texture,m.uniforms.resolution.value=w.mapSize,m.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(A,null,W,m,y,null)}function _(w,A,W,v){let T=null,F=W.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(F!==void 0)T=F;else if(T=W.isPointLight===!0?l:o,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){let j=T.uuid,K=A.uuid,P=c[j];P===void 0&&(P={},c[j]=P);let N=P[K];N===void 0&&(N=T.clone(),P[K]=N,A.addEventListener("dispose",R)),T=N}if(T.visible=A.visible,T.wireframe=A.wireframe,v===ri?T.side=A.shadowSide!==null?A.shadowSide:A.side:T.side=A.shadowSide!==null?A.shadowSide:u[A.side],T.alphaMap=A.alphaMap,T.alphaTest=A.alphaTest,T.map=A.map,T.clipShadows=A.clipShadows,T.clippingPlanes=A.clippingPlanes,T.clipIntersection=A.clipIntersection,T.displacementMap=A.displacementMap,T.displacementScale=A.displacementScale,T.displacementBias=A.displacementBias,T.wireframeLinewidth=A.wireframeLinewidth,T.linewidth=A.linewidth,W.isPointLight===!0&&T.isMeshDistanceMaterial===!0){let j=i.properties.get(T);j.light=W}return T}function b(w,A,W,v,T){if(w.visible===!1)return;if(w.layers.test(A.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&T===ri)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,w.matrixWorld);let K=t.update(w),P=w.material;if(Array.isArray(P)){let N=K.groups;for(let B=0,J=N.length;B<J;B++){let U=N[B],D=P[U.materialIndex];if(D&&D.visible){let Z=_(w,D,v,T);w.onBeforeShadow(i,w,A,W,K,Z,U),i.renderBufferDirect(W,null,K,Z,w,U),w.onAfterShadow(i,w,A,W,K,Z,U)}}}else if(P.visible){let N=_(w,P,v,T);w.onBeforeShadow(i,w,A,W,K,N,null),i.renderBufferDirect(W,null,K,N,w,null),w.onAfterShadow(i,w,A,W,K,N,null)}}let j=w.children;for(let K=0,P=j.length;K<P;K++)b(j[K],A,W,v,T)}function R(w){w.target.removeEventListener("dispose",R);for(let W in c){let v=c[W],T=w.target.uuid;T in v&&(v[T].dispose(),delete v[T])}}}function CM(i,t,e){let n=e.isWebGL2;function s(){let L=!1,pt=new te,mt=null,It=new te(0,0,0,0);return{setMask:function(At){mt!==At&&!L&&(i.colorMask(At,At,At,At),mt=At)},setLocked:function(At){L=At},setClear:function(At,he,ue,Fe,nn){nn===!0&&(At*=Fe,he*=Fe,ue*=Fe),pt.set(At,he,ue,Fe),It.equals(pt)===!1&&(i.clearColor(At,he,ue,Fe),It.copy(pt))},reset:function(){L=!1,mt=null,It.set(-1,0,0,0)}}}function r(){let L=!1,pt=null,mt=null,It=null;return{setTest:function(At){At?ft(i.DEPTH_TEST):bt(i.DEPTH_TEST)},setMask:function(At){pt!==At&&!L&&(i.depthMask(At),pt=At)},setFunc:function(At){if(mt!==At){switch(At){case o_:i.depthFunc(i.NEVER);break;case l_:i.depthFunc(i.ALWAYS);break;case c_:i.depthFunc(i.LESS);break;case $o:i.depthFunc(i.LEQUAL);break;case h_:i.depthFunc(i.EQUAL);break;case u_:i.depthFunc(i.GEQUAL);break;case d_:i.depthFunc(i.GREATER);break;case f_:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}mt=At}},setLocked:function(At){L=At},setClear:function(At){It!==At&&(i.clearDepth(At),It=At)},reset:function(){L=!1,pt=null,mt=null,It=null}}}function a(){let L=!1,pt=null,mt=null,It=null,At=null,he=null,ue=null,Fe=null,nn=null;return{setTest:function(de){L||(de?ft(i.STENCIL_TEST):bt(i.STENCIL_TEST))},setMask:function(de){pt!==de&&!L&&(i.stencilMask(de),pt=de)},setFunc:function(de,sn,$n){(mt!==de||It!==sn||At!==$n)&&(i.stencilFunc(de,sn,$n),mt=de,It=sn,At=$n)},setOp:function(de,sn,$n){(he!==de||ue!==sn||Fe!==$n)&&(i.stencilOp(de,sn,$n),he=de,ue=sn,Fe=$n)},setLocked:function(de){L=de},setClear:function(de){nn!==de&&(i.clearStencil(de),nn=de)},reset:function(){L=!1,pt=null,mt=null,It=null,At=null,he=null,ue=null,Fe=null,nn=null}}}let o=new s,l=new r,c=new a,h=new WeakMap,u=new WeakMap,f={},m={},g=new WeakMap,y=[],d=null,p=!1,x=null,_=null,b=null,R=null,w=null,A=null,W=null,v=new Nt(0,0,0),T=0,F=!1,j=null,K=null,P=null,N=null,B=null,J=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),U=!1,D=0,Z=i.getParameter(i.VERSION);Z.indexOf("WebGL")!==-1?(D=parseFloat(/^WebGL (\d)/.exec(Z)[1]),U=D>=1):Z.indexOf("OpenGL ES")!==-1&&(D=parseFloat(/^OpenGL ES (\d)/.exec(Z)[1]),U=D>=2);let tt=null,nt={},H=i.getParameter(i.SCISSOR_BOX),Q=i.getParameter(i.VIEWPORT),ht=new te().fromArray(H),I=new te().fromArray(Q);function X(L,pt,mt,It){let At=new Uint8Array(4),he=i.createTexture();i.bindTexture(L,he),i.texParameteri(L,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(L,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ue=0;ue<mt;ue++)n&&(L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY)?i.texImage3D(pt,0,i.RGBA,1,1,It,0,i.RGBA,i.UNSIGNED_BYTE,At):i.texImage2D(pt+ue,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,At);return he}let lt={};lt[i.TEXTURE_2D]=X(i.TEXTURE_2D,i.TEXTURE_2D,1),lt[i.TEXTURE_CUBE_MAP]=X(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(lt[i.TEXTURE_2D_ARRAY]=X(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),lt[i.TEXTURE_3D]=X(i.TEXTURE_3D,i.TEXTURE_3D,1,1)),o.setClear(0,0,0,1),l.setClear(1),c.setClear(0),ft(i.DEPTH_TEST),l.setFunc($o),zt(!1),E(Qf),ft(i.CULL_FACE),Mt(ki);function ft(L){f[L]!==!0&&(i.enable(L),f[L]=!0)}function bt(L){f[L]!==!1&&(i.disable(L),f[L]=!1)}function Yt(L,pt){return m[L]!==pt?(i.bindFramebuffer(L,pt),m[L]=pt,n&&(L===i.DRAW_FRAMEBUFFER&&(m[i.FRAMEBUFFER]=pt),L===i.FRAMEBUFFER&&(m[i.DRAW_FRAMEBUFFER]=pt)),!0):!1}function z(L,pt){let mt=y,It=!1;if(L)if(mt=g.get(pt),mt===void 0&&(mt=[],g.set(pt,mt)),L.isWebGLMultipleRenderTargets){let At=L.texture;if(mt.length!==At.length||mt[0]!==i.COLOR_ATTACHMENT0){for(let he=0,ue=At.length;he<ue;he++)mt[he]=i.COLOR_ATTACHMENT0+he;mt.length=At.length,It=!0}}else mt[0]!==i.COLOR_ATTACHMENT0&&(mt[0]=i.COLOR_ATTACHMENT0,It=!0);else mt[0]!==i.BACK&&(mt[0]=i.BACK,It=!0);It&&(e.isWebGL2?i.drawBuffers(mt):t.get("WEBGL_draw_buffers").drawBuffersWEBGL(mt))}function en(L){return d!==L?(i.useProgram(L),d=L,!0):!1}let Et={[hs]:i.FUNC_ADD,[Xy]:i.FUNC_SUBTRACT,[qy]:i.FUNC_REVERSE_SUBTRACT};if(n)Et[ip]=i.MIN,Et[sp]=i.MAX;else{let L=t.get("EXT_blend_minmax");L!==null&&(Et[ip]=L.MIN_EXT,Et[sp]=L.MAX_EXT)}let kt={[Yy]:i.ZERO,[Ky]:i.ONE,[Zy]:i.SRC_COLOR,[Qh]:i.SRC_ALPHA,[n_]:i.SRC_ALPHA_SATURATE,[t_]:i.DST_COLOR,[jy]:i.DST_ALPHA,[Jy]:i.ONE_MINUS_SRC_COLOR,[tu]:i.ONE_MINUS_SRC_ALPHA,[e_]:i.ONE_MINUS_DST_COLOR,[Qy]:i.ONE_MINUS_DST_ALPHA,[i_]:i.CONSTANT_COLOR,[s_]:i.ONE_MINUS_CONSTANT_COLOR,[r_]:i.CONSTANT_ALPHA,[a_]:i.ONE_MINUS_CONSTANT_ALPHA};function Mt(L,pt,mt,It,At,he,ue,Fe,nn,de){if(L===ki){p===!0&&(bt(i.BLEND),p=!1);return}if(p===!1&&(ft(i.BLEND),p=!0),L!==Wy){if(L!==x||de!==F){if((_!==hs||w!==hs)&&(i.blendEquation(i.FUNC_ADD),_=hs,w=hs),de)switch(L){case cr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case tp:i.blendFunc(i.ONE,i.ONE);break;case ep:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case np:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}else switch(L){case cr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case tp:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case ep:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case np:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}b=null,R=null,A=null,W=null,v.set(0,0,0),T=0,x=L,F=de}return}At=At||pt,he=he||mt,ue=ue||It,(pt!==_||At!==w)&&(i.blendEquationSeparate(Et[pt],Et[At]),_=pt,w=At),(mt!==b||It!==R||he!==A||ue!==W)&&(i.blendFuncSeparate(kt[mt],kt[It],kt[he],kt[ue]),b=mt,R=It,A=he,W=ue),(Fe.equals(v)===!1||nn!==T)&&(i.blendColor(Fe.r,Fe.g,Fe.b,nn),v.copy(Fe),T=nn),x=L,F=!1}function be(L,pt){L.side===De?bt(i.CULL_FACE):ft(i.CULL_FACE);let mt=L.side===gn;pt&&(mt=!mt),zt(mt),L.blending===cr&&L.transparent===!1?Mt(ki):Mt(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),l.setFunc(L.depthFunc),l.setTest(L.depthTest),l.setMask(L.depthWrite),o.setMask(L.colorWrite);let It=L.stencilWrite;c.setTest(It),It&&(c.setMask(L.stencilWriteMask),c.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),c.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),G(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?ft(i.SAMPLE_ALPHA_TO_COVERAGE):bt(i.SAMPLE_ALPHA_TO_COVERAGE)}function zt(L){j!==L&&(L?i.frontFace(i.CW):i.frontFace(i.CCW),j=L)}function E(L){L!==Vy?(ft(i.CULL_FACE),L!==K&&(L===Qf?i.cullFace(i.BACK):L===Gy?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):bt(i.CULL_FACE),K=L}function M(L){L!==P&&(U&&i.lineWidth(L),P=L)}function G(L,pt,mt){L?(ft(i.POLYGON_OFFSET_FILL),(N!==pt||B!==mt)&&(i.polygonOffset(pt,mt),N=pt,B=mt)):bt(i.POLYGON_OFFSET_FILL)}function rt(L){L?ft(i.SCISSOR_TEST):bt(i.SCISSOR_TEST)}function st(L){L===void 0&&(L=i.TEXTURE0+J-1),tt!==L&&(i.activeTexture(L),tt=L)}function at(L,pt,mt){mt===void 0&&(tt===null?mt=i.TEXTURE0+J-1:mt=tt);let It=nt[mt];It===void 0&&(It={type:void 0,texture:void 0},nt[mt]=It),(It.type!==L||It.texture!==pt)&&(tt!==mt&&(i.activeTexture(mt),tt=mt),i.bindTexture(L,pt||lt[L]),It.type=L,It.texture=pt)}function wt(){let L=nt[tt];L!==void 0&&L.type!==void 0&&(i.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function gt(){try{i.compressedTexImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function xt(){try{i.compressedTexImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Pt(){try{i.texSubImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Vt(){try{i.texSubImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function it(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ie(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function qt(){try{i.texStorage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Dt(){try{i.texStorage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Tt(){try{i.texImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function vt(){try{i.texImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Bt(L){ht.equals(L)===!1&&(i.scissor(L.x,L.y,L.z,L.w),ht.copy(L))}function ne(L){I.equals(L)===!1&&(i.viewport(L.x,L.y,L.z,L.w),I.copy(L))}function Te(L,pt){let mt=u.get(pt);mt===void 0&&(mt=new WeakMap,u.set(pt,mt));let It=mt.get(L);It===void 0&&(It=i.getUniformBlockIndex(pt,L.name),mt.set(L,It))}function $t(L,pt){let It=u.get(pt).get(L);h.get(pt)!==It&&(i.uniformBlockBinding(pt,It,L.__bindingPointIndex),h.set(pt,It))}function ut(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),n===!0&&(i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null)),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),f={},tt=null,nt={},m={},g=new WeakMap,y=[],d=null,p=!1,x=null,_=null,b=null,R=null,w=null,A=null,W=null,v=new Nt(0,0,0),T=0,F=!1,j=null,K=null,P=null,N=null,B=null,ht.set(0,0,i.canvas.width,i.canvas.height),I.set(0,0,i.canvas.width,i.canvas.height),o.reset(),l.reset(),c.reset()}return{buffers:{color:o,depth:l,stencil:c},enable:ft,disable:bt,bindFramebuffer:Yt,drawBuffers:z,useProgram:en,setBlending:Mt,setMaterial:be,setFlipSided:zt,setCullFace:E,setLineWidth:M,setPolygonOffset:G,setScissorTest:rt,activeTexture:st,bindTexture:at,unbindTexture:wt,compressedTexImage2D:gt,compressedTexImage3D:xt,texImage2D:Tt,texImage3D:vt,updateUBOMapping:Te,uniformBlockBinding:$t,texStorage2D:qt,texStorage3D:Dt,texSubImage2D:Pt,texSubImage3D:Vt,compressedTexSubImage2D:it,compressedTexSubImage3D:ie,scissor:Bt,viewport:ne,reset:ut}}function PM(i,t,e,n,s,r,a){let o=s.isWebGL2,l=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new WeakMap,u,f=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(E,M){return m?new OffscreenCanvas(E,M):Jo("canvas")}function y(E,M,G,rt){let st=1;if((E.width>rt||E.height>rt)&&(st=rt/Math.max(E.width,E.height)),st<1||M===!0)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap){let at=M?lu:Math.floor,wt=at(st*E.width),gt=at(st*E.height);u===void 0&&(u=g(wt,gt));let xt=G?g(wt,gt):u;return xt.width=wt,xt.height=gt,xt.getContext("2d").drawImage(E,0,0,wt,gt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+E.width+"x"+E.height+") to ("+wt+"x"+gt+")."),xt}else return"data"in E&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+E.width+"x"+E.height+")."),E;return E}function d(E){return Op(E.width)&&Op(E.height)}function p(E){return o?!1:E.wrapS!==Bn||E.wrapT!==Bn||E.minFilter!==Xe&&E.minFilter!==fn}function x(E,M){return E.generateMipmaps&&M&&E.minFilter!==Xe&&E.minFilter!==fn}function _(E){i.generateMipmap(E)}function b(E,M,G,rt,st=!1){if(o===!1)return M;if(E!==null){if(i[E]!==void 0)return i[E];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let at=M;if(M===i.RED&&(G===i.FLOAT&&(at=i.R32F),G===i.HALF_FLOAT&&(at=i.R16F),G===i.UNSIGNED_BYTE&&(at=i.R8)),M===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&(at=i.R8UI),G===i.UNSIGNED_SHORT&&(at=i.R16UI),G===i.UNSIGNED_INT&&(at=i.R32UI),G===i.BYTE&&(at=i.R8I),G===i.SHORT&&(at=i.R16I),G===i.INT&&(at=i.R32I)),M===i.RG&&(G===i.FLOAT&&(at=i.RG32F),G===i.HALF_FLOAT&&(at=i.RG16F),G===i.UNSIGNED_BYTE&&(at=i.RG8)),M===i.RGBA){let wt=st?qo:re.getTransfer(rt);G===i.FLOAT&&(at=i.RGBA32F),G===i.HALF_FLOAT&&(at=i.RGBA16F),G===i.UNSIGNED_BYTE&&(at=wt===pe?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT_4_4_4_4&&(at=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&(at=i.RGB5_A1)}return(at===i.R16F||at===i.R32F||at===i.RG16F||at===i.RG32F||at===i.RGBA16F||at===i.RGBA32F)&&t.get("EXT_color_buffer_float"),at}function R(E,M,G){return x(E,G)===!0||E.isFramebufferTexture&&E.minFilter!==Xe&&E.minFilter!==fn?Math.log2(Math.max(M.width,M.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?M.mipmaps.length:1}function w(E){return E===Xe||E===rp||E===_h?i.NEAREST:i.LINEAR}function A(E){let M=E.target;M.removeEventListener("dispose",A),v(M),M.isVideoTexture&&h.delete(M)}function W(E){let M=E.target;M.removeEventListener("dispose",W),F(M)}function v(E){let M=n.get(E);if(M.__webglInit===void 0)return;let G=E.source,rt=f.get(G);if(rt){let st=rt[M.__cacheKey];st.usedTimes--,st.usedTimes===0&&T(E),Object.keys(rt).length===0&&f.delete(G)}n.remove(E)}function T(E){let M=n.get(E);i.deleteTexture(M.__webglTexture);let G=E.source,rt=f.get(G);delete rt[M.__cacheKey],a.memory.textures--}function F(E){let M=E.texture,G=n.get(E),rt=n.get(M);if(rt.__webglTexture!==void 0&&(i.deleteTexture(rt.__webglTexture),a.memory.textures--),E.depthTexture&&E.depthTexture.dispose(),E.isWebGLCubeRenderTarget)for(let st=0;st<6;st++){if(Array.isArray(G.__webglFramebuffer[st]))for(let at=0;at<G.__webglFramebuffer[st].length;at++)i.deleteFramebuffer(G.__webglFramebuffer[st][at]);else i.deleteFramebuffer(G.__webglFramebuffer[st]);G.__webglDepthbuffer&&i.deleteRenderbuffer(G.__webglDepthbuffer[st])}else{if(Array.isArray(G.__webglFramebuffer))for(let st=0;st<G.__webglFramebuffer.length;st++)i.deleteFramebuffer(G.__webglFramebuffer[st]);else i.deleteFramebuffer(G.__webglFramebuffer);if(G.__webglDepthbuffer&&i.deleteRenderbuffer(G.__webglDepthbuffer),G.__webglMultisampledFramebuffer&&i.deleteFramebuffer(G.__webglMultisampledFramebuffer),G.__webglColorRenderbuffer)for(let st=0;st<G.__webglColorRenderbuffer.length;st++)G.__webglColorRenderbuffer[st]&&i.deleteRenderbuffer(G.__webglColorRenderbuffer[st]);G.__webglDepthRenderbuffer&&i.deleteRenderbuffer(G.__webglDepthRenderbuffer)}if(E.isWebGLMultipleRenderTargets)for(let st=0,at=M.length;st<at;st++){let wt=n.get(M[st]);wt.__webglTexture&&(i.deleteTexture(wt.__webglTexture),a.memory.textures--),n.remove(M[st])}n.remove(M),n.remove(E)}let j=0;function K(){j=0}function P(){let E=j;return E>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+s.maxTextures),j+=1,E}function N(E){let M=[];return M.push(E.wrapS),M.push(E.wrapT),M.push(E.wrapR||0),M.push(E.magFilter),M.push(E.minFilter),M.push(E.anisotropy),M.push(E.internalFormat),M.push(E.format),M.push(E.type),M.push(E.generateMipmaps),M.push(E.premultiplyAlpha),M.push(E.flipY),M.push(E.unpackAlignment),M.push(E.colorSpace),M.join()}function B(E,M){let G=n.get(E);if(E.isVideoTexture&&be(E),E.isRenderTargetTexture===!1&&E.version>0&&G.__version!==E.version){let rt=E.image;if(rt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(rt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{ht(G,E,M);return}}e.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+M)}function J(E,M){let G=n.get(E);if(E.version>0&&G.__version!==E.version){ht(G,E,M);return}e.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+M)}function U(E,M){let G=n.get(E);if(E.version>0&&G.__version!==E.version){ht(G,E,M);return}e.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+M)}function D(E,M){let G=n.get(E);if(E.version>0&&G.__version!==E.version){I(G,E,M);return}e.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+M)}let Z={[iu]:i.REPEAT,[Bn]:i.CLAMP_TO_EDGE,[su]:i.MIRRORED_REPEAT},tt={[Xe]:i.NEAREST,[rp]:i.NEAREST_MIPMAP_NEAREST,[_h]:i.NEAREST_MIPMAP_LINEAR,[fn]:i.LINEAR,[M_]:i.LINEAR_MIPMAP_NEAREST,[gs]:i.LINEAR_MIPMAP_LINEAR},nt={[k_]:i.NEVER,[z_]:i.ALWAYS,[O_]:i.LESS,[G0]:i.LEQUAL,[N_]:i.EQUAL,[H_]:i.GEQUAL,[F_]:i.GREATER,[B_]:i.NOTEQUAL};function H(E,M,G){if(G?(i.texParameteri(E,i.TEXTURE_WRAP_S,Z[M.wrapS]),i.texParameteri(E,i.TEXTURE_WRAP_T,Z[M.wrapT]),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,Z[M.wrapR]),i.texParameteri(E,i.TEXTURE_MAG_FILTER,tt[M.magFilter]),i.texParameteri(E,i.TEXTURE_MIN_FILTER,tt[M.minFilter])):(i.texParameteri(E,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(E,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,i.CLAMP_TO_EDGE),(M.wrapS!==Bn||M.wrapT!==Bn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),i.texParameteri(E,i.TEXTURE_MAG_FILTER,w(M.magFilter)),i.texParameteri(E,i.TEXTURE_MIN_FILTER,w(M.minFilter)),M.minFilter!==Xe&&M.minFilter!==fn&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),M.compareFunction&&(i.texParameteri(E,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(E,i.TEXTURE_COMPARE_FUNC,nt[M.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){let rt=t.get("EXT_texture_filter_anisotropic");if(M.magFilter===Xe||M.minFilter!==_h&&M.minFilter!==gs||M.type===Di&&t.has("OES_texture_float_linear")===!1||o===!1&&M.type===da&&t.has("OES_texture_half_float_linear")===!1)return;(M.anisotropy>1||n.get(M).__currentAnisotropy)&&(i.texParameterf(E,rt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy)}}function Q(E,M){let G=!1;E.__webglInit===void 0&&(E.__webglInit=!0,M.addEventListener("dispose",A));let rt=M.source,st=f.get(rt);st===void 0&&(st={},f.set(rt,st));let at=N(M);if(at!==E.__cacheKey){st[at]===void 0&&(st[at]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,G=!0),st[at].usedTimes++;let wt=st[E.__cacheKey];wt!==void 0&&(st[E.__cacheKey].usedTimes--,wt.usedTimes===0&&T(M)),E.__cacheKey=at,E.__webglTexture=st[at].texture}return G}function ht(E,M,G){let rt=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(rt=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(rt=i.TEXTURE_3D);let st=Q(E,M),at=M.source;e.bindTexture(rt,E.__webglTexture,i.TEXTURE0+G);let wt=n.get(at);if(at.version!==wt.__version||st===!0){e.activeTexture(i.TEXTURE0+G);let gt=re.getPrimaries(re.workingColorSpace),xt=M.colorSpace===pn?null:re.getPrimaries(M.colorSpace),Pt=M.colorSpace===pn||gt===xt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Pt);let Vt=p(M)&&d(M.image)===!1,it=y(M.image,Vt,!1,s.maxTextureSize);it=zt(M,it);let ie=d(it)||o,qt=r.convert(M.format,M.colorSpace),Dt=r.convert(M.type),Tt=b(M.internalFormat,qt,Dt,M.colorSpace,M.isVideoTexture);H(rt,M,ie);let vt,Bt=M.mipmaps,ne=o&&M.isVideoTexture!==!0&&Tt!==B0,Te=wt.__version===void 0||st===!0,$t=R(M,it,ie);if(M.isDepthTexture)Tt=i.DEPTH_COMPONENT,o?M.type===Di?Tt=i.DEPTH_COMPONENT32F:M.type===Ui?Tt=i.DEPTH_COMPONENT24:M.type===fs?Tt=i.DEPTH24_STENCIL8:Tt=i.DEPTH_COMPONENT16:M.type===Di&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),M.format===ps&&Tt===i.DEPTH_COMPONENT&&M.type!==Xu&&M.type!==Ui&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),M.type=Ui,Dt=r.convert(M.type)),M.format===pr&&Tt===i.DEPTH_COMPONENT&&(Tt=i.DEPTH_STENCIL,M.type!==fs&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),M.type=fs,Dt=r.convert(M.type))),Te&&(ne?e.texStorage2D(i.TEXTURE_2D,1,Tt,it.width,it.height):e.texImage2D(i.TEXTURE_2D,0,Tt,it.width,it.height,0,qt,Dt,null));else if(M.isDataTexture)if(Bt.length>0&&ie){ne&&Te&&e.texStorage2D(i.TEXTURE_2D,$t,Tt,Bt[0].width,Bt[0].height);for(let ut=0,L=Bt.length;ut<L;ut++)vt=Bt[ut],ne?e.texSubImage2D(i.TEXTURE_2D,ut,0,0,vt.width,vt.height,qt,Dt,vt.data):e.texImage2D(i.TEXTURE_2D,ut,Tt,vt.width,vt.height,0,qt,Dt,vt.data);M.generateMipmaps=!1}else ne?(Te&&e.texStorage2D(i.TEXTURE_2D,$t,Tt,it.width,it.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,it.width,it.height,qt,Dt,it.data)):e.texImage2D(i.TEXTURE_2D,0,Tt,it.width,it.height,0,qt,Dt,it.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){ne&&Te&&e.texStorage3D(i.TEXTURE_2D_ARRAY,$t,Tt,Bt[0].width,Bt[0].height,it.depth);for(let ut=0,L=Bt.length;ut<L;ut++)vt=Bt[ut],M.format!==Hn?qt!==null?ne?e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,0,vt.width,vt.height,it.depth,qt,vt.data,0,0):e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ut,Tt,vt.width,vt.height,it.depth,0,vt.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ne?e.texSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,0,vt.width,vt.height,it.depth,qt,Dt,vt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,ut,Tt,vt.width,vt.height,it.depth,0,qt,Dt,vt.data)}else{ne&&Te&&e.texStorage2D(i.TEXTURE_2D,$t,Tt,Bt[0].width,Bt[0].height);for(let ut=0,L=Bt.length;ut<L;ut++)vt=Bt[ut],M.format!==Hn?qt!==null?ne?e.compressedTexSubImage2D(i.TEXTURE_2D,ut,0,0,vt.width,vt.height,qt,vt.data):e.compressedTexImage2D(i.TEXTURE_2D,ut,Tt,vt.width,vt.height,0,vt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ne?e.texSubImage2D(i.TEXTURE_2D,ut,0,0,vt.width,vt.height,qt,Dt,vt.data):e.texImage2D(i.TEXTURE_2D,ut,Tt,vt.width,vt.height,0,qt,Dt,vt.data)}else if(M.isDataArrayTexture)ne?(Te&&e.texStorage3D(i.TEXTURE_2D_ARRAY,$t,Tt,it.width,it.height,it.depth),e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,it.width,it.height,it.depth,qt,Dt,it.data)):e.texImage3D(i.TEXTURE_2D_ARRAY,0,Tt,it.width,it.height,it.depth,0,qt,Dt,it.data);else if(M.isData3DTexture)ne?(Te&&e.texStorage3D(i.TEXTURE_3D,$t,Tt,it.width,it.height,it.depth),e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,it.width,it.height,it.depth,qt,Dt,it.data)):e.texImage3D(i.TEXTURE_3D,0,Tt,it.width,it.height,it.depth,0,qt,Dt,it.data);else if(M.isFramebufferTexture){if(Te)if(ne)e.texStorage2D(i.TEXTURE_2D,$t,Tt,it.width,it.height);else{let ut=it.width,L=it.height;for(let pt=0;pt<$t;pt++)e.texImage2D(i.TEXTURE_2D,pt,Tt,ut,L,0,qt,Dt,null),ut>>=1,L>>=1}}else if(Bt.length>0&&ie){ne&&Te&&e.texStorage2D(i.TEXTURE_2D,$t,Tt,Bt[0].width,Bt[0].height);for(let ut=0,L=Bt.length;ut<L;ut++)vt=Bt[ut],ne?e.texSubImage2D(i.TEXTURE_2D,ut,0,0,qt,Dt,vt):e.texImage2D(i.TEXTURE_2D,ut,Tt,qt,Dt,vt);M.generateMipmaps=!1}else ne?(Te&&e.texStorage2D(i.TEXTURE_2D,$t,Tt,it.width,it.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,qt,Dt,it)):e.texImage2D(i.TEXTURE_2D,0,Tt,qt,Dt,it);x(M,ie)&&_(rt),wt.__version=at.version,M.onUpdate&&M.onUpdate(M)}E.__version=M.version}function I(E,M,G){if(M.image.length!==6)return;let rt=Q(E,M),st=M.source;e.bindTexture(i.TEXTURE_CUBE_MAP,E.__webglTexture,i.TEXTURE0+G);let at=n.get(st);if(st.version!==at.__version||rt===!0){e.activeTexture(i.TEXTURE0+G);let wt=re.getPrimaries(re.workingColorSpace),gt=M.colorSpace===pn?null:re.getPrimaries(M.colorSpace),xt=M.colorSpace===pn||wt===gt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,xt);let Pt=M.isCompressedTexture||M.image[0].isCompressedTexture,Vt=M.image[0]&&M.image[0].isDataTexture,it=[];for(let ut=0;ut<6;ut++)!Pt&&!Vt?it[ut]=y(M.image[ut],!1,!0,s.maxCubemapSize):it[ut]=Vt?M.image[ut].image:M.image[ut],it[ut]=zt(M,it[ut]);let ie=it[0],qt=d(ie)||o,Dt=r.convert(M.format,M.colorSpace),Tt=r.convert(M.type),vt=b(M.internalFormat,Dt,Tt,M.colorSpace),Bt=o&&M.isVideoTexture!==!0,ne=at.__version===void 0||rt===!0,Te=R(M,ie,qt);H(i.TEXTURE_CUBE_MAP,M,qt);let $t;if(Pt){Bt&&ne&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Te,vt,ie.width,ie.height);for(let ut=0;ut<6;ut++){$t=it[ut].mipmaps;for(let L=0;L<$t.length;L++){let pt=$t[L];M.format!==Hn?Dt!==null?Bt?e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,L,0,0,pt.width,pt.height,Dt,pt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,L,vt,pt.width,pt.height,0,pt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Bt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,L,0,0,pt.width,pt.height,Dt,Tt,pt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,L,vt,pt.width,pt.height,0,Dt,Tt,pt.data)}}}else{$t=M.mipmaps,Bt&&ne&&($t.length>0&&Te++,e.texStorage2D(i.TEXTURE_CUBE_MAP,Te,vt,it[0].width,it[0].height));for(let ut=0;ut<6;ut++)if(Vt){Bt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,it[ut].width,it[ut].height,Dt,Tt,it[ut].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,vt,it[ut].width,it[ut].height,0,Dt,Tt,it[ut].data);for(let L=0;L<$t.length;L++){let mt=$t[L].image[ut].image;Bt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,L+1,0,0,mt.width,mt.height,Dt,Tt,mt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,L+1,vt,mt.width,mt.height,0,Dt,Tt,mt.data)}}else{Bt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,Dt,Tt,it[ut]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,vt,Dt,Tt,it[ut]);for(let L=0;L<$t.length;L++){let pt=$t[L];Bt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,L+1,0,0,Dt,Tt,pt.image[ut]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,L+1,vt,Dt,Tt,pt.image[ut])}}}x(M,qt)&&_(i.TEXTURE_CUBE_MAP),at.__version=st.version,M.onUpdate&&M.onUpdate(M)}E.__version=M.version}function X(E,M,G,rt,st,at){let wt=r.convert(G.format,G.colorSpace),gt=r.convert(G.type),xt=b(G.internalFormat,wt,gt,G.colorSpace);if(!n.get(M).__hasExternalTextures){let Vt=Math.max(1,M.width>>at),it=Math.max(1,M.height>>at);st===i.TEXTURE_3D||st===i.TEXTURE_2D_ARRAY?e.texImage3D(st,at,xt,Vt,it,M.depth,0,wt,gt,null):e.texImage2D(st,at,xt,Vt,it,0,wt,gt,null)}e.bindFramebuffer(i.FRAMEBUFFER,E),Mt(M)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,rt,st,n.get(G).__webglTexture,0,kt(M)):(st===i.TEXTURE_2D||st>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&st<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,rt,st,n.get(G).__webglTexture,at),e.bindFramebuffer(i.FRAMEBUFFER,null)}function lt(E,M,G){if(i.bindRenderbuffer(i.RENDERBUFFER,E),M.depthBuffer&&!M.stencilBuffer){let rt=o===!0?i.DEPTH_COMPONENT24:i.DEPTH_COMPONENT16;if(G||Mt(M)){let st=M.depthTexture;st&&st.isDepthTexture&&(st.type===Di?rt=i.DEPTH_COMPONENT32F:st.type===Ui&&(rt=i.DEPTH_COMPONENT24));let at=kt(M);Mt(M)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,at,rt,M.width,M.height):i.renderbufferStorageMultisample(i.RENDERBUFFER,at,rt,M.width,M.height)}else i.renderbufferStorage(i.RENDERBUFFER,rt,M.width,M.height);i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.RENDERBUFFER,E)}else if(M.depthBuffer&&M.stencilBuffer){let rt=kt(M);G&&Mt(M)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,rt,i.DEPTH24_STENCIL8,M.width,M.height):Mt(M)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,rt,i.DEPTH24_STENCIL8,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,i.DEPTH_STENCIL,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.RENDERBUFFER,E)}else{let rt=M.isWebGLMultipleRenderTargets===!0?M.texture:[M.texture];for(let st=0;st<rt.length;st++){let at=rt[st],wt=r.convert(at.format,at.colorSpace),gt=r.convert(at.type),xt=b(at.internalFormat,wt,gt,at.colorSpace),Pt=kt(M);G&&Mt(M)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Pt,xt,M.width,M.height):Mt(M)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Pt,xt,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,xt,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function ft(E,M){if(M&&M.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,E),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(M.depthTexture).__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),B(M.depthTexture,0);let rt=n.get(M.depthTexture).__webglTexture,st=kt(M);if(M.depthTexture.format===ps)Mt(M)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,rt,0,st):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,rt,0);else if(M.depthTexture.format===pr)Mt(M)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,rt,0,st):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,rt,0);else throw new Error("Unknown depthTexture format")}function bt(E){let M=n.get(E),G=E.isWebGLCubeRenderTarget===!0;if(E.depthTexture&&!M.__autoAllocateDepthBuffer){if(G)throw new Error("target.depthTexture not supported in Cube render targets");ft(M.__webglFramebuffer,E)}else if(G){M.__webglDepthbuffer=[];for(let rt=0;rt<6;rt++)e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[rt]),M.__webglDepthbuffer[rt]=i.createRenderbuffer(),lt(M.__webglDepthbuffer[rt],E,!1)}else e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer=i.createRenderbuffer(),lt(M.__webglDepthbuffer,E,!1);e.bindFramebuffer(i.FRAMEBUFFER,null)}function Yt(E,M,G){let rt=n.get(E);M!==void 0&&X(rt.__webglFramebuffer,E,E.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&bt(E)}function z(E){let M=E.texture,G=n.get(E),rt=n.get(M);E.addEventListener("dispose",W),E.isWebGLMultipleRenderTargets!==!0&&(rt.__webglTexture===void 0&&(rt.__webglTexture=i.createTexture()),rt.__version=M.version,a.memory.textures++);let st=E.isWebGLCubeRenderTarget===!0,at=E.isWebGLMultipleRenderTargets===!0,wt=d(E)||o;if(st){G.__webglFramebuffer=[];for(let gt=0;gt<6;gt++)if(o&&M.mipmaps&&M.mipmaps.length>0){G.__webglFramebuffer[gt]=[];for(let xt=0;xt<M.mipmaps.length;xt++)G.__webglFramebuffer[gt][xt]=i.createFramebuffer()}else G.__webglFramebuffer[gt]=i.createFramebuffer()}else{if(o&&M.mipmaps&&M.mipmaps.length>0){G.__webglFramebuffer=[];for(let gt=0;gt<M.mipmaps.length;gt++)G.__webglFramebuffer[gt]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(at)if(s.drawBuffers){let gt=E.texture;for(let xt=0,Pt=gt.length;xt<Pt;xt++){let Vt=n.get(gt[xt]);Vt.__webglTexture===void 0&&(Vt.__webglTexture=i.createTexture(),a.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(o&&E.samples>0&&Mt(E)===!1){let gt=at?M:[M];G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let xt=0;xt<gt.length;xt++){let Pt=gt[xt];G.__webglColorRenderbuffer[xt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[xt]);let Vt=r.convert(Pt.format,Pt.colorSpace),it=r.convert(Pt.type),ie=b(Pt.internalFormat,Vt,it,Pt.colorSpace,E.isXRRenderTarget===!0),qt=kt(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,qt,ie,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+xt,i.RENDERBUFFER,G.__webglColorRenderbuffer[xt])}i.bindRenderbuffer(i.RENDERBUFFER,null),E.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),lt(G.__webglDepthRenderbuffer,E,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(st){e.bindTexture(i.TEXTURE_CUBE_MAP,rt.__webglTexture),H(i.TEXTURE_CUBE_MAP,M,wt);for(let gt=0;gt<6;gt++)if(o&&M.mipmaps&&M.mipmaps.length>0)for(let xt=0;xt<M.mipmaps.length;xt++)X(G.__webglFramebuffer[gt][xt],E,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,xt);else X(G.__webglFramebuffer[gt],E,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0);x(M,wt)&&_(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(at){let gt=E.texture;for(let xt=0,Pt=gt.length;xt<Pt;xt++){let Vt=gt[xt],it=n.get(Vt);e.bindTexture(i.TEXTURE_2D,it.__webglTexture),H(i.TEXTURE_2D,Vt,wt),X(G.__webglFramebuffer,E,Vt,i.COLOR_ATTACHMENT0+xt,i.TEXTURE_2D,0),x(Vt,wt)&&_(i.TEXTURE_2D)}e.unbindTexture()}else{let gt=i.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(o?gt=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),e.bindTexture(gt,rt.__webglTexture),H(gt,M,wt),o&&M.mipmaps&&M.mipmaps.length>0)for(let xt=0;xt<M.mipmaps.length;xt++)X(G.__webglFramebuffer[xt],E,M,i.COLOR_ATTACHMENT0,gt,xt);else X(G.__webglFramebuffer,E,M,i.COLOR_ATTACHMENT0,gt,0);x(M,wt)&&_(gt),e.unbindTexture()}E.depthBuffer&&bt(E)}function en(E){let M=d(E)||o,G=E.isWebGLMultipleRenderTargets===!0?E.texture:[E.texture];for(let rt=0,st=G.length;rt<st;rt++){let at=G[rt];if(x(at,M)){let wt=E.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,gt=n.get(at).__webglTexture;e.bindTexture(wt,gt),_(wt),e.unbindTexture()}}}function Et(E){if(o&&E.samples>0&&Mt(E)===!1){let M=E.isWebGLMultipleRenderTargets?E.texture:[E.texture],G=E.width,rt=E.height,st=i.COLOR_BUFFER_BIT,at=[],wt=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,gt=n.get(E),xt=E.isWebGLMultipleRenderTargets===!0;if(xt)for(let Pt=0;Pt<M.length;Pt++)e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,gt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,gt.__webglFramebuffer);for(let Pt=0;Pt<M.length;Pt++){at.push(i.COLOR_ATTACHMENT0+Pt),E.depthBuffer&&at.push(wt);let Vt=gt.__ignoreDepthValues!==void 0?gt.__ignoreDepthValues:!1;if(Vt===!1&&(E.depthBuffer&&(st|=i.DEPTH_BUFFER_BIT),E.stencilBuffer&&(st|=i.STENCIL_BUFFER_BIT)),xt&&i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,gt.__webglColorRenderbuffer[Pt]),Vt===!0&&(i.invalidateFramebuffer(i.READ_FRAMEBUFFER,[wt]),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[wt])),xt){let it=n.get(M[Pt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,it,0)}i.blitFramebuffer(0,0,G,rt,0,0,G,rt,st,i.NEAREST),c&&i.invalidateFramebuffer(i.READ_FRAMEBUFFER,at)}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),xt)for(let Pt=0;Pt<M.length;Pt++){e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pt,i.RENDERBUFFER,gt.__webglColorRenderbuffer[Pt]);let Vt=n.get(M[Pt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Pt,i.TEXTURE_2D,Vt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,gt.__webglMultisampledFramebuffer)}}function kt(E){return Math.min(s.maxSamples,E.samples)}function Mt(E){let M=n.get(E);return o&&E.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function be(E){let M=a.render.frame;h.get(E)!==M&&(h.set(E,M),E.update())}function zt(E,M){let G=E.colorSpace,rt=E.format,st=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||E.format===au||G!==Ge&&G!==pn&&(re.getTransfer(G)===pe?o===!1?t.has("EXT_sRGB")===!0&&rt===Hn?(E.format=au,E.minFilter=fn,E.generateMipmaps=!1):M=jo.sRGBToLinear(M):(rt!==Hn||st!==Ni)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",G)),M}this.allocateTextureUnit=P,this.resetTextureUnits=K,this.setTexture2D=B,this.setTexture2DArray=J,this.setTexture3D=U,this.setTextureCube=D,this.rebindTextures=Yt,this.setupRenderTarget=z,this.updateRenderTargetMipmap=en,this.updateMultisampleRenderTarget=Et,this.setupDepthRenderbuffer=bt,this.setupFrameBufferTexture=X,this.useMultisampledRTT=Mt}function IM(i,t,e){let n=e.isWebGL2;function s(r,a=pn){let o,l=re.getTransfer(a);if(r===Ni)return i.UNSIGNED_BYTE;if(r===D0)return i.UNSIGNED_SHORT_4_4_4_4;if(r===k0)return i.UNSIGNED_SHORT_5_5_5_1;if(r===w_)return i.BYTE;if(r===S_)return i.SHORT;if(r===Xu)return i.UNSIGNED_SHORT;if(r===U0)return i.INT;if(r===Ui)return i.UNSIGNED_INT;if(r===Di)return i.FLOAT;if(r===da)return n?i.HALF_FLOAT:(o=t.get("OES_texture_half_float"),o!==null?o.HALF_FLOAT_OES:null);if(r===T_)return i.ALPHA;if(r===Hn)return i.RGBA;if(r===E_)return i.LUMINANCE;if(r===A_)return i.LUMINANCE_ALPHA;if(r===ps)return i.DEPTH_COMPONENT;if(r===pr)return i.DEPTH_STENCIL;if(r===au)return o=t.get("EXT_sRGB"),o!==null?o.SRGB_ALPHA_EXT:null;if(r===R_)return i.RED;if(r===O0)return i.RED_INTEGER;if(r===C_)return i.RG;if(r===N0)return i.RG_INTEGER;if(r===F0)return i.RGBA_INTEGER;if(r===xh||r===vh||r===bh||r===Mh)if(l===pe)if(o=t.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(r===xh)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===vh)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===bh)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===Mh)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=t.get("WEBGL_compressed_texture_s3tc"),o!==null){if(r===xh)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===vh)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===bh)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===Mh)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===ap||r===op||r===lp||r===cp)if(o=t.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(r===ap)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===op)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===lp)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===cp)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===B0)return o=t.get("WEBGL_compressed_texture_etc1"),o!==null?o.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===hp||r===up)if(o=t.get("WEBGL_compressed_texture_etc"),o!==null){if(r===hp)return l===pe?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(r===up)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===dp||r===fp||r===pp||r===mp||r===gp||r===yp||r===_p||r===xp||r===vp||r===bp||r===Mp||r===wp||r===Sp||r===Tp)if(o=t.get("WEBGL_compressed_texture_astc"),o!==null){if(r===dp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===fp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===pp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===mp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===gp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===yp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===_p)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===xp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===vp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===bp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===Mp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===wp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===Sp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===Tp)return l===pe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===wh||r===Ep||r===Ap)if(o=t.get("EXT_texture_compression_bptc"),o!==null){if(r===wh)return l===pe?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===Ep)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===Ap)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===P_||r===Rp||r===Cp||r===Pp)if(o=t.get("EXT_texture_compression_rgtc"),o!==null){if(r===wh)return o.COMPRESSED_RED_RGTC1_EXT;if(r===Rp)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===Cp)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===Pp)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===fs?n?i.UNSIGNED_INT_24_8:(o=t.get("WEBGL_depth_texture"),o!==null?o.UNSIGNED_INT_24_8_WEBGL:null):i[r]!==void 0?i[r]:null}return{convert:s}}var Mu=class extends ln{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},mn=class extends Pn{constructor(){super(),this.isGroup=!0,this.type="Group"}},LM={type:"move"},la=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new mn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new mn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new C,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new C),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new mn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new C,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new C),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let y of t.hand.values()){let d=e.getJointPose(y,n),p=this._getHandJoint(c,y);d!==null&&(p.matrix.fromArray(d.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=d.radius),p.visible=d!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),m=.02,g=.005;c.inputState.pinching&&f>m+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=m-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(LM)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new mn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},wu=class extends Bi{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,m=null,g=null,y=e.getContextAttributes(),d=null,p=null,x=[],_=[],b=new ct,R=null,w=new ln;w.layers.enable(1),w.viewport=new te;let A=new ln;A.layers.enable(2),A.viewport=new te;let W=[w,A],v=new Mu;v.layers.enable(1),v.layers.enable(2);let T=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(H){let Q=x[H];return Q===void 0&&(Q=new la,x[H]=Q),Q.getTargetRaySpace()},this.getControllerGrip=function(H){let Q=x[H];return Q===void 0&&(Q=new la,x[H]=Q),Q.getGripSpace()},this.getHand=function(H){let Q=x[H];return Q===void 0&&(Q=new la,x[H]=Q),Q.getHandSpace()};function j(H){let Q=_.indexOf(H.inputSource);if(Q===-1)return;let ht=x[Q];ht!==void 0&&(ht.update(H.inputSource,H.frame,c||a),ht.dispatchEvent({type:H.type,data:H.inputSource}))}function K(){s.removeEventListener("select",j),s.removeEventListener("selectstart",j),s.removeEventListener("selectend",j),s.removeEventListener("squeeze",j),s.removeEventListener("squeezestart",j),s.removeEventListener("squeezeend",j),s.removeEventListener("end",K),s.removeEventListener("inputsourceschange",P);for(let H=0;H<x.length;H++){let Q=_[H];Q!==null&&(_[H]=null,x[H].disconnect(Q))}T=null,F=null,t.setRenderTarget(d),m=null,f=null,u=null,s=null,p=null,nt.stop(),n.isPresenting=!1,t.setPixelRatio(R),t.setSize(b.width,b.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(H){r=H,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(H){o=H,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(H){c=H},this.getBaseLayer=function(){return f!==null?f:m},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(H){if(s=H,s!==null){if(d=t.getRenderTarget(),s.addEventListener("select",j),s.addEventListener("selectstart",j),s.addEventListener("selectend",j),s.addEventListener("squeeze",j),s.addEventListener("squeezestart",j),s.addEventListener("squeezeend",j),s.addEventListener("end",K),s.addEventListener("inputsourceschange",P),y.xrCompatible!==!0&&await e.makeXRCompatible(),R=t.getPixelRatio(),t.getSize(b),s.renderState.layers===void 0||t.capabilities.isWebGL2===!1){let Q={antialias:s.renderState.layers===void 0?y.antialias:!0,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,e,Q),s.updateRenderState({baseLayer:m}),t.setPixelRatio(1),t.setSize(m.framebufferWidth,m.framebufferHeight,!1),p=new ci(m.framebufferWidth,m.framebufferHeight,{format:Hn,type:Ni,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil})}else{let Q=null,ht=null,I=null;y.depth&&(I=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Q=y.stencil?pr:ps,ht=y.stencil?fs:Ui);let X={colorFormat:e.RGBA8,depthFormat:I,scaleFactor:r};u=new XRWebGLBinding(s,e),f=u.createProjectionLayer(X),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),p=new ci(f.textureWidth,f.textureHeight,{format:Hn,type:Ni,depthTexture:new cl(f.textureWidth,f.textureHeight,ht,void 0,void 0,void 0,void 0,void 0,void 0,Q),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0});let lt=t.properties.get(p);lt.__ignoreDepthValues=f.ignoreDepthValues}p.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),nt.setContext(s),nt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function P(H){for(let Q=0;Q<H.removed.length;Q++){let ht=H.removed[Q],I=_.indexOf(ht);I>=0&&(_[I]=null,x[I].disconnect(ht))}for(let Q=0;Q<H.added.length;Q++){let ht=H.added[Q],I=_.indexOf(ht);if(I===-1){for(let lt=0;lt<x.length;lt++)if(lt>=_.length){_.push(ht),I=lt;break}else if(_[lt]===null){_[lt]=ht,I=lt;break}if(I===-1)break}let X=x[I];X&&X.connect(ht)}}let N=new C,B=new C;function J(H,Q,ht){N.setFromMatrixPosition(Q.matrixWorld),B.setFromMatrixPosition(ht.matrixWorld);let I=N.distanceTo(B),X=Q.projectionMatrix.elements,lt=ht.projectionMatrix.elements,ft=X[14]/(X[10]-1),bt=X[14]/(X[10]+1),Yt=(X[9]+1)/X[5],z=(X[9]-1)/X[5],en=(X[8]-1)/X[0],Et=(lt[8]+1)/lt[0],kt=ft*en,Mt=ft*Et,be=I/(-en+Et),zt=be*-en;Q.matrixWorld.decompose(H.position,H.quaternion,H.scale),H.translateX(zt),H.translateZ(be),H.matrixWorld.compose(H.position,H.quaternion,H.scale),H.matrixWorldInverse.copy(H.matrixWorld).invert();let E=ft+be,M=bt+be,G=kt-zt,rt=Mt+(I-zt),st=Yt*bt/M*E,at=z*bt/M*E;H.projectionMatrix.makePerspective(G,rt,st,at,E,M),H.projectionMatrixInverse.copy(H.projectionMatrix).invert()}function U(H,Q){Q===null?H.matrixWorld.copy(H.matrix):H.matrixWorld.multiplyMatrices(Q.matrixWorld,H.matrix),H.matrixWorldInverse.copy(H.matrixWorld).invert()}this.updateCamera=function(H){if(s===null)return;v.near=A.near=w.near=H.near,v.far=A.far=w.far=H.far,(T!==v.near||F!==v.far)&&(s.updateRenderState({depthNear:v.near,depthFar:v.far}),T=v.near,F=v.far);let Q=H.parent,ht=v.cameras;U(v,Q);for(let I=0;I<ht.length;I++)U(ht[I],Q);ht.length===2?J(v,w,A):v.projectionMatrix.copy(w.projectionMatrix),D(H,v,Q)};function D(H,Q,ht){ht===null?H.matrix.copy(Q.matrixWorld):(H.matrix.copy(ht.matrixWorld),H.matrix.invert(),H.matrix.multiply(Q.matrixWorld)),H.matrix.decompose(H.position,H.quaternion,H.scale),H.updateMatrixWorld(!0),H.projectionMatrix.copy(Q.projectionMatrix),H.projectionMatrixInverse.copy(Q.projectionMatrixInverse),H.isPerspectiveCamera&&(H.fov=ou*2*Math.atan(1/H.projectionMatrix.elements[5]),H.zoom=1)}this.getCamera=function(){return v},this.getFoveation=function(){if(!(f===null&&m===null))return l},this.setFoveation=function(H){l=H,f!==null&&(f.fixedFoveation=H),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=H)};let Z=null;function tt(H,Q){if(h=Q.getViewerPose(c||a),g=Q,h!==null){let ht=h.views;m!==null&&(t.setRenderTargetFramebuffer(p,m.framebuffer),t.setRenderTarget(p));let I=!1;ht.length!==v.cameras.length&&(v.cameras.length=0,I=!0);for(let X=0;X<ht.length;X++){let lt=ht[X],ft=null;if(m!==null)ft=m.getViewport(lt);else{let Yt=u.getViewSubImage(f,lt);ft=Yt.viewport,X===0&&(t.setRenderTargetTextures(p,Yt.colorTexture,f.ignoreDepthValues?void 0:Yt.depthStencilTexture),t.setRenderTarget(p))}let bt=W[X];bt===void 0&&(bt=new ln,bt.layers.enable(X),bt.viewport=new te,W[X]=bt),bt.matrix.fromArray(lt.transform.matrix),bt.matrix.decompose(bt.position,bt.quaternion,bt.scale),bt.projectionMatrix.fromArray(lt.projectionMatrix),bt.projectionMatrixInverse.copy(bt.projectionMatrix).invert(),bt.viewport.set(ft.x,ft.y,ft.width,ft.height),X===0&&(v.matrix.copy(bt.matrix),v.matrix.decompose(v.position,v.quaternion,v.scale)),I===!0&&v.cameras.push(bt)}}for(let ht=0;ht<x.length;ht++){let I=_[ht],X=x[ht];I!==null&&X!==void 0&&X.update(I,Q,c||a)}Z&&Z(H,Q),Q.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Q}),g=null}let nt=new q0;nt.setAnimationLoop(tt),this.setAnimationLoop=function(H){Z=H},this.dispose=function(){}}};function UM(i,t){function e(d,p){d.matrixAutoUpdate===!0&&d.updateMatrix(),p.value.copy(d.matrix)}function n(d,p){p.color.getRGB(d.fogColor.value,X0(i)),p.isFog?(d.fogNear.value=p.near,d.fogFar.value=p.far):p.isFogExp2&&(d.fogDensity.value=p.density)}function s(d,p,x,_,b){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(d,p):p.isMeshToonMaterial?(r(d,p),u(d,p)):p.isMeshPhongMaterial?(r(d,p),h(d,p)):p.isMeshStandardMaterial?(r(d,p),f(d,p),p.isMeshPhysicalMaterial&&m(d,p,b)):p.isMeshMatcapMaterial?(r(d,p),g(d,p)):p.isMeshDepthMaterial?r(d,p):p.isMeshDistanceMaterial?(r(d,p),y(d,p)):p.isMeshNormalMaterial?r(d,p):p.isLineBasicMaterial?(a(d,p),p.isLineDashedMaterial&&o(d,p)):p.isPointsMaterial?l(d,p,x,_):p.isSpriteMaterial?c(d,p):p.isShadowMaterial?(d.color.value.copy(p.color),d.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(d,p){d.opacity.value=p.opacity,p.color&&d.diffuse.value.copy(p.color),p.emissive&&d.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(d.map.value=p.map,e(p.map,d.mapTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,e(p.alphaMap,d.alphaMapTransform)),p.bumpMap&&(d.bumpMap.value=p.bumpMap,e(p.bumpMap,d.bumpMapTransform),d.bumpScale.value=p.bumpScale,p.side===gn&&(d.bumpScale.value*=-1)),p.normalMap&&(d.normalMap.value=p.normalMap,e(p.normalMap,d.normalMapTransform),d.normalScale.value.copy(p.normalScale),p.side===gn&&d.normalScale.value.negate()),p.displacementMap&&(d.displacementMap.value=p.displacementMap,e(p.displacementMap,d.displacementMapTransform),d.displacementScale.value=p.displacementScale,d.displacementBias.value=p.displacementBias),p.emissiveMap&&(d.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,d.emissiveMapTransform)),p.specularMap&&(d.specularMap.value=p.specularMap,e(p.specularMap,d.specularMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest);let x=t.get(p).envMap;if(x&&(d.envMap.value=x,d.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,d.reflectivity.value=p.reflectivity,d.ior.value=p.ior,d.refractionRatio.value=p.refractionRatio),p.lightMap){d.lightMap.value=p.lightMap;let _=i._useLegacyLights===!0?Math.PI:1;d.lightMapIntensity.value=p.lightMapIntensity*_,e(p.lightMap,d.lightMapTransform)}p.aoMap&&(d.aoMap.value=p.aoMap,d.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,d.aoMapTransform))}function a(d,p){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,p.map&&(d.map.value=p.map,e(p.map,d.mapTransform))}function o(d,p){d.dashSize.value=p.dashSize,d.totalSize.value=p.dashSize+p.gapSize,d.scale.value=p.scale}function l(d,p,x,_){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,d.size.value=p.size*x,d.scale.value=_*.5,p.map&&(d.map.value=p.map,e(p.map,d.uvTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,e(p.alphaMap,d.alphaMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest)}function c(d,p){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,d.rotation.value=p.rotation,p.map&&(d.map.value=p.map,e(p.map,d.mapTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,e(p.alphaMap,d.alphaMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest)}function h(d,p){d.specular.value.copy(p.specular),d.shininess.value=Math.max(p.shininess,1e-4)}function u(d,p){p.gradientMap&&(d.gradientMap.value=p.gradientMap)}function f(d,p){d.metalness.value=p.metalness,p.metalnessMap&&(d.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,d.metalnessMapTransform)),d.roughness.value=p.roughness,p.roughnessMap&&(d.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,d.roughnessMapTransform)),t.get(p).envMap&&(d.envMapIntensity.value=p.envMapIntensity)}function m(d,p,x){d.ior.value=p.ior,p.sheen>0&&(d.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),d.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(d.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,d.sheenColorMapTransform)),p.sheenRoughnessMap&&(d.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,d.sheenRoughnessMapTransform))),p.clearcoat>0&&(d.clearcoat.value=p.clearcoat,d.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(d.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,d.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(d.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,d.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(d.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,d.clearcoatNormalMapTransform),d.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===gn&&d.clearcoatNormalScale.value.negate())),p.iridescence>0&&(d.iridescence.value=p.iridescence,d.iridescenceIOR.value=p.iridescenceIOR,d.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],d.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(d.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,d.iridescenceMapTransform)),p.iridescenceThicknessMap&&(d.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,d.iridescenceThicknessMapTransform))),p.transmission>0&&(d.transmission.value=p.transmission,d.transmissionSamplerMap.value=x.texture,d.transmissionSamplerSize.value.set(x.width,x.height),p.transmissionMap&&(d.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,d.transmissionMapTransform)),d.thickness.value=p.thickness,p.thicknessMap&&(d.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,d.thicknessMapTransform)),d.attenuationDistance.value=p.attenuationDistance,d.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(d.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(d.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,d.anisotropyMapTransform))),d.specularIntensity.value=p.specularIntensity,d.specularColor.value.copy(p.specularColor),p.specularColorMap&&(d.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,d.specularColorMapTransform)),p.specularIntensityMap&&(d.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,d.specularIntensityMapTransform))}function g(d,p){p.matcap&&(d.matcap.value=p.matcap)}function y(d,p){let x=t.get(p).light;d.referencePosition.value.setFromMatrixPosition(x.matrixWorld),d.nearDistance.value=x.shadow.camera.near,d.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function DM(i,t,e,n){let s={},r={},a=[],o=e.isWebGL2?i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS):0;function l(x,_){let b=_.program;n.uniformBlockBinding(x,b)}function c(x,_){let b=s[x.id];b===void 0&&(g(x),b=h(x),s[x.id]=b,x.addEventListener("dispose",d));let R=_.program;n.updateUBOMapping(x,R);let w=t.render.frame;r[x.id]!==w&&(f(x),r[x.id]=w)}function h(x){let _=u();x.__bindingPointIndex=_;let b=i.createBuffer(),R=x.__size,w=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,b),i.bufferData(i.UNIFORM_BUFFER,R,w),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,_,b),b}function u(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(x){let _=s[x.id],b=x.uniforms,R=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,_);for(let w=0,A=b.length;w<A;w++){let W=Array.isArray(b[w])?b[w]:[b[w]];for(let v=0,T=W.length;v<T;v++){let F=W[v];if(m(F,w,v,R)===!0){let j=F.__offset,K=Array.isArray(F.value)?F.value:[F.value],P=0;for(let N=0;N<K.length;N++){let B=K[N],J=y(B);typeof B=="number"||typeof B=="boolean"?(F.__data[0]=B,i.bufferSubData(i.UNIFORM_BUFFER,j+P,F.__data)):B.isMatrix3?(F.__data[0]=B.elements[0],F.__data[1]=B.elements[1],F.__data[2]=B.elements[2],F.__data[3]=0,F.__data[4]=B.elements[3],F.__data[5]=B.elements[4],F.__data[6]=B.elements[5],F.__data[7]=0,F.__data[8]=B.elements[6],F.__data[9]=B.elements[7],F.__data[10]=B.elements[8],F.__data[11]=0):(B.toArray(F.__data,P),P+=J.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,j,F.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function m(x,_,b,R){let w=x.value,A=_+"_"+b;if(R[A]===void 0)return typeof w=="number"||typeof w=="boolean"?R[A]=w:R[A]=w.clone(),!0;{let W=R[A];if(typeof w=="number"||typeof w=="boolean"){if(W!==w)return R[A]=w,!0}else if(W.equals(w)===!1)return W.copy(w),!0}return!1}function g(x){let _=x.uniforms,b=0,R=16;for(let A=0,W=_.length;A<W;A++){let v=Array.isArray(_[A])?_[A]:[_[A]];for(let T=0,F=v.length;T<F;T++){let j=v[T],K=Array.isArray(j.value)?j.value:[j.value];for(let P=0,N=K.length;P<N;P++){let B=K[P],J=y(B),U=b%R;U!==0&&R-U<J.boundary&&(b+=R-U),j.__data=new Float32Array(J.storage/Float32Array.BYTES_PER_ELEMENT),j.__offset=b,b+=J.storage}}}let w=b%R;return w>0&&(b+=R-w),x.__size=b,x.__cache={},this}function y(x){let _={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(_.boundary=4,_.storage=4):x.isVector2?(_.boundary=8,_.storage=8):x.isVector3||x.isColor?(_.boundary=16,_.storage=12):x.isVector4?(_.boundary=16,_.storage=16):x.isMatrix3?(_.boundary=48,_.storage=48):x.isMatrix4?(_.boundary=64,_.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),_}function d(x){let _=x.target;_.removeEventListener("dispose",d);let b=a.indexOf(_.__bindingPointIndex);a.splice(b,1),i.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function p(){for(let x in s)i.deleteBuffer(s[x]);a=[],s={},r={}}return{bind:l,update:c,dispose:p}}var ga=class{constructor(t={}){let{canvas:e=G_(),context:n=null,depth:s=!0,stencil:r=!0,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1}=t;this.isWebGLRenderer=!0;let f;n!==null?f=n.getContextAttributes().alpha:f=a;let m=new Uint32Array(4),g=new Int32Array(4),y=null,d=null,p=[],x=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ae,this._useLegacyLights=!1,this.toneMapping=Oi,this.toneMappingExposure=1;let _=this,b=!1,R=0,w=0,A=null,W=-1,v=null,T=new te,F=new te,j=null,K=new Nt(0),P=0,N=e.width,B=e.height,J=1,U=null,D=null,Z=new te(0,0,N,B),tt=new te(0,0,N,B),nt=!1,H=new ol,Q=!1,ht=!1,I=null,X=new me,lt=new ct,ft=new C,bt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function Yt(){return A===null?J:1}let z=n;function en(S,O){for(let $=0;$<S.length;$++){let q=S[$],V=e.getContext(q,O);if(V!==null)return V}return null}try{let S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Wu}`),e.addEventListener("webglcontextlost",ut,!1),e.addEventListener("webglcontextrestored",L,!1),e.addEventListener("webglcontextcreationerror",pt,!1),z===null){let O=["webgl2","webgl","experimental-webgl"];if(_.isWebGL1Renderer===!0&&O.shift(),z=en(O,S),z===null)throw en(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&z instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),z.getShaderPrecisionFormat===void 0&&(z.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(S){throw console.error("THREE.WebGLRenderer: "+S.message),S}let Et,kt,Mt,be,zt,E,M,G,rt,st,at,wt,gt,xt,Pt,Vt,it,ie,qt,Dt,Tt,vt,Bt,ne;function Te(){Et=new Q2(z),kt=new q2(z,Et,t),Et.init(kt),vt=new IM(z,Et,kt),Mt=new CM(z,Et,kt),be=new nb(z),zt=new yM,E=new PM(z,Et,Mt,zt,kt,vt,be),M=new K2(_),G=new j2(_),rt=new hx(z,kt),Bt=new W2(z,Et,rt,kt),st=new tb(z,rt,be,Bt),at=new ab(z,st,rt,be),qt=new rb(z,kt,E),Vt=new Y2(zt),wt=new gM(_,M,G,Et,kt,Bt,Vt),gt=new UM(_,zt),xt=new xM,Pt=new TM(Et,kt),ie=new $2(_,M,G,Mt,at,f,l),it=new RM(_,at,kt),ne=new DM(z,be,kt,Mt),Dt=new X2(z,Et,be,kt),Tt=new eb(z,Et,be,kt),be.programs=wt.programs,_.capabilities=kt,_.extensions=Et,_.properties=zt,_.renderLists=xt,_.shadowMap=it,_.state=Mt,_.info=be}Te();let $t=new wu(_,z);this.xr=$t,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let S=Et.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=Et.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return J},this.setPixelRatio=function(S){S!==void 0&&(J=S,this.setSize(N,B,!1))},this.getSize=function(S){return S.set(N,B)},this.setSize=function(S,O,$=!0){if($t.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}N=S,B=O,e.width=Math.floor(S*J),e.height=Math.floor(O*J),$===!0&&(e.style.width=S+"px",e.style.height=O+"px"),this.setViewport(0,0,S,O)},this.getDrawingBufferSize=function(S){return S.set(N*J,B*J).floor()},this.setDrawingBufferSize=function(S,O,$){N=S,B=O,J=$,e.width=Math.floor(S*$),e.height=Math.floor(O*$),this.setViewport(0,0,S,O)},this.getCurrentViewport=function(S){return S.copy(T)},this.getViewport=function(S){return S.copy(Z)},this.setViewport=function(S,O,$,q){S.isVector4?Z.set(S.x,S.y,S.z,S.w):Z.set(S,O,$,q),Mt.viewport(T.copy(Z).multiplyScalar(J).floor())},this.getScissor=function(S){return S.copy(tt)},this.setScissor=function(S,O,$,q){S.isVector4?tt.set(S.x,S.y,S.z,S.w):tt.set(S,O,$,q),Mt.scissor(F.copy(tt).multiplyScalar(J).floor())},this.getScissorTest=function(){return nt},this.setScissorTest=function(S){Mt.setScissorTest(nt=S)},this.setOpaqueSort=function(S){U=S},this.setTransparentSort=function(S){D=S},this.getClearColor=function(S){return S.copy(ie.getClearColor())},this.setClearColor=function(){ie.setClearColor.apply(ie,arguments)},this.getClearAlpha=function(){return ie.getClearAlpha()},this.setClearAlpha=function(){ie.setClearAlpha.apply(ie,arguments)},this.clear=function(S=!0,O=!0,$=!0){let q=0;if(S){let V=!1;if(A!==null){let yt=A.texture.format;V=yt===F0||yt===N0||yt===O0}if(V){let yt=A.texture.type,St=yt===Ni||yt===Ui||yt===Xu||yt===fs||yt===D0||yt===k0,Ct=ie.getClearColor(),Lt=ie.getClearAlpha(),Gt=Ct.r,Ot=Ct.g,Ft=Ct.b;St?(m[0]=Gt,m[1]=Ot,m[2]=Ft,m[3]=Lt,z.clearBufferuiv(z.COLOR,0,m)):(g[0]=Gt,g[1]=Ot,g[2]=Ft,g[3]=Lt,z.clearBufferiv(z.COLOR,0,g))}else q|=z.COLOR_BUFFER_BIT}O&&(q|=z.DEPTH_BUFFER_BIT),$&&(q|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ut,!1),e.removeEventListener("webglcontextrestored",L,!1),e.removeEventListener("webglcontextcreationerror",pt,!1),xt.dispose(),Pt.dispose(),zt.dispose(),M.dispose(),G.dispose(),at.dispose(),Bt.dispose(),ne.dispose(),wt.dispose(),$t.dispose(),$t.removeEventListener("sessionstart",nn),$t.removeEventListener("sessionend",de),I&&(I.dispose(),I=null),sn.stop()};function ut(S){S.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),b=!0}function L(){console.log("THREE.WebGLRenderer: Context Restored."),b=!1;let S=be.autoReset,O=it.enabled,$=it.autoUpdate,q=it.needsUpdate,V=it.type;Te(),be.autoReset=S,it.enabled=O,it.autoUpdate=$,it.needsUpdate=q,it.type=V}function pt(S){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function mt(S){let O=S.target;O.removeEventListener("dispose",mt),It(O)}function It(S){At(S),zt.remove(S)}function At(S){let O=zt.get(S).programs;O!==void 0&&(O.forEach(function($){wt.releaseProgram($)}),S.isShaderMaterial&&wt.releaseShaderCache(S))}this.renderBufferDirect=function(S,O,$,q,V,yt){O===null&&(O=bt);let St=V.isMesh&&V.matrixWorld.determinant()<0,Ct=ry(S,O,$,q,V);Mt.setMaterial(q,St);let Lt=$.index,Gt=1;if(q.wireframe===!0){if(Lt=st.getWireframeAttribute($),Lt===void 0)return;Gt=2}let Ot=$.drawRange,Ft=$.attributes.position,Re=Ot.start*Gt,wn=(Ot.start+Ot.count)*Gt;yt!==null&&(Re=Math.max(Re,yt.start*Gt),wn=Math.min(wn,(yt.start+yt.count)*Gt)),Lt!==null?(Re=Math.max(Re,0),wn=Math.min(wn,Lt.count)):Ft!=null&&(Re=Math.max(Re,0),wn=Math.min(wn,Ft.count));let Be=wn-Re;if(Be<0||Be===1/0)return;Bt.setup(V,q,Ct,$,Lt);let jn,Me=Dt;if(Lt!==null&&(jn=rt.get(Lt),Me=Tt,Me.setIndex(jn)),V.isMesh)q.wireframe===!0?(Mt.setLineWidth(q.wireframeLinewidth*Yt()),Me.setMode(z.LINES)):Me.setMode(z.TRIANGLES);else if(V.isLine){let Wt=q.linewidth;Wt===void 0&&(Wt=1),Mt.setLineWidth(Wt*Yt()),V.isLineSegments?Me.setMode(z.LINES):V.isLineLoop?Me.setMode(z.LINE_LOOP):Me.setMode(z.LINE_STRIP)}else V.isPoints?Me.setMode(z.POINTS):V.isSprite&&Me.setMode(z.TRIANGLES);if(V.isBatchedMesh)Me.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else if(V.isInstancedMesh)Me.renderInstances(Re,Be,V.count);else if($.isInstancedBufferGeometry){let Wt=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,jc=Math.min($.instanceCount,Wt);Me.renderInstances(Re,Be,jc)}else Me.render(Re,Be)};function he(S,O,$){S.transparent===!0&&S.side===De&&S.forceSinglePass===!1?(S.side=gn,S.needsUpdate=!0,ja(S,O,$),S.side=Fi,S.needsUpdate=!0,ja(S,O,$),S.side=De):ja(S,O,$)}this.compile=function(S,O,$=null){$===null&&($=S),d=Pt.get($),d.init(),x.push(d),$.traverseVisible(function(V){V.isLight&&V.layers.test(O.layers)&&(d.pushLight(V),V.castShadow&&d.pushShadow(V))}),S!==$&&S.traverseVisible(function(V){V.isLight&&V.layers.test(O.layers)&&(d.pushLight(V),V.castShadow&&d.pushShadow(V))}),d.setupLights(_._useLegacyLights);let q=new Set;return S.traverse(function(V){let yt=V.material;if(yt)if(Array.isArray(yt))for(let St=0;St<yt.length;St++){let Ct=yt[St];he(Ct,$,V),q.add(Ct)}else he(yt,$,V),q.add(yt)}),x.pop(),d=null,q},this.compileAsync=function(S,O,$=null){let q=this.compile(S,O,$);return new Promise(V=>{function yt(){if(q.forEach(function(St){zt.get(St).currentProgram.isReady()&&q.delete(St)}),q.size===0){V(S);return}setTimeout(yt,10)}Et.get("KHR_parallel_shader_compile")!==null?yt():setTimeout(yt,10)})};let ue=null;function Fe(S){ue&&ue(S)}function nn(){sn.stop()}function de(){sn.start()}let sn=new q0;sn.setAnimationLoop(Fe),typeof self<"u"&&sn.setContext(self),this.setAnimationLoop=function(S){ue=S,$t.setAnimationLoop(S),S===null?sn.stop():sn.start()},$t.addEventListener("sessionstart",nn),$t.addEventListener("sessionend",de),this.render=function(S,O){if(O!==void 0&&O.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(b===!0)return;S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),$t.enabled===!0&&$t.isPresenting===!0&&($t.cameraAutoUpdate===!0&&$t.updateCamera(O),O=$t.getCamera()),S.isScene===!0&&S.onBeforeRender(_,S,O,A),d=Pt.get(S,x.length),d.init(),x.push(d),X.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),H.setFromProjectionMatrix(X),ht=this.localClippingEnabled,Q=Vt.init(this.clippingPlanes,ht),y=xt.get(S,p.length),y.init(),p.push(y),$n(S,O,0,_.sortObjects),y.finish(),_.sortObjects===!0&&y.sort(U,D),this.info.render.frame++,Q===!0&&Vt.beginShadows();let $=d.state.shadowsArray;if(it.render($,S,O),Q===!0&&Vt.endShadows(),this.info.autoReset===!0&&this.info.reset(),ie.render(y,S),d.setupLights(_._useLegacyLights),O.isArrayCamera){let q=O.cameras;for(let V=0,yt=q.length;V<yt;V++){let St=q[V];af(y,S,St,St.viewport)}}else af(y,S,O);A!==null&&(E.updateMultisampleRenderTarget(A),E.updateRenderTargetMipmap(A)),S.isScene===!0&&S.onAfterRender(_,S,O),Bt.resetDefaultState(),W=-1,v=null,x.pop(),x.length>0?d=x[x.length-1]:d=null,p.pop(),p.length>0?y=p[p.length-1]:y=null};function $n(S,O,$,q){if(S.visible===!1)return;if(S.layers.test(O.layers)){if(S.isGroup)$=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(O);else if(S.isLight)d.pushLight(S),S.castShadow&&d.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||H.intersectsSprite(S)){q&&ft.setFromMatrixPosition(S.matrixWorld).applyMatrix4(X);let St=at.update(S),Ct=S.material;Ct.visible&&y.push(S,St,Ct,$,ft.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||H.intersectsObject(S))){let St=at.update(S),Ct=S.material;if(q&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),ft.copy(S.boundingSphere.center)):(St.boundingSphere===null&&St.computeBoundingSphere(),ft.copy(St.boundingSphere.center)),ft.applyMatrix4(S.matrixWorld).applyMatrix4(X)),Array.isArray(Ct)){let Lt=St.groups;for(let Gt=0,Ot=Lt.length;Gt<Ot;Gt++){let Ft=Lt[Gt],Re=Ct[Ft.materialIndex];Re&&Re.visible&&y.push(S,St,Re,$,ft.z,Ft)}}else Ct.visible&&y.push(S,St,Ct,$,ft.z,null)}}let yt=S.children;for(let St=0,Ct=yt.length;St<Ct;St++)$n(yt[St],O,$,q)}function af(S,O,$,q){let V=S.opaque,yt=S.transmissive,St=S.transparent;d.setupLightsView($),Q===!0&&Vt.setGlobalState(_.clippingPlanes,$),yt.length>0&&sy(V,yt,O,$),q&&Mt.viewport(T.copy(q)),V.length>0&&Ja(V,O,$),yt.length>0&&Ja(yt,O,$),St.length>0&&Ja(St,O,$),Mt.buffers.depth.setTest(!0),Mt.buffers.depth.setMask(!0),Mt.buffers.color.setMask(!0),Mt.setPolygonOffset(!1)}function sy(S,O,$,q){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;let yt=kt.isWebGL2;I===null&&(I=new ci(1,1,{generateMipmaps:!0,type:Et.has("EXT_color_buffer_half_float")?da:Ni,minFilter:gs,samples:yt?4:0})),_.getDrawingBufferSize(lt),yt?I.setSize(lt.x,lt.y):I.setSize(lu(lt.x),lu(lt.y));let St=_.getRenderTarget();_.setRenderTarget(I),_.getClearColor(K),P=_.getClearAlpha(),P<1&&_.setClearColor(16777215,.5),_.clear();let Ct=_.toneMapping;_.toneMapping=Oi,Ja(S,$,q),E.updateMultisampleRenderTarget(I),E.updateRenderTargetMipmap(I);let Lt=!1;for(let Gt=0,Ot=O.length;Gt<Ot;Gt++){let Ft=O[Gt],Re=Ft.object,wn=Ft.geometry,Be=Ft.material,jn=Ft.group;if(Be.side===De&&Re.layers.test(q.layers)){let Me=Be.side;Be.side=gn,Be.needsUpdate=!0,of(Re,$,q,wn,Be,jn),Be.side=Me,Be.needsUpdate=!0,Lt=!0}}Lt===!0&&(E.updateMultisampleRenderTarget(I),E.updateRenderTargetMipmap(I)),_.setRenderTarget(St),_.setClearColor(K,P),_.toneMapping=Ct}function Ja(S,O,$){let q=O.isScene===!0?O.overrideMaterial:null;for(let V=0,yt=S.length;V<yt;V++){let St=S[V],Ct=St.object,Lt=St.geometry,Gt=q===null?St.material:q,Ot=St.group;Ct.layers.test($.layers)&&of(Ct,O,$,Lt,Gt,Ot)}}function of(S,O,$,q,V,yt){S.onBeforeRender(_,O,$,q,V,yt),S.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),V.onBeforeRender(_,O,$,q,S,yt),V.transparent===!0&&V.side===De&&V.forceSinglePass===!1?(V.side=gn,V.needsUpdate=!0,_.renderBufferDirect($,O,q,V,S,yt),V.side=Fi,V.needsUpdate=!0,_.renderBufferDirect($,O,q,V,S,yt),V.side=De):_.renderBufferDirect($,O,q,V,S,yt),S.onAfterRender(_,O,$,q,V,yt)}function ja(S,O,$){O.isScene!==!0&&(O=bt);let q=zt.get(S),V=d.state.lights,yt=d.state.shadowsArray,St=V.state.version,Ct=wt.getParameters(S,V.state,yt,O,$),Lt=wt.getProgramCacheKey(Ct),Gt=q.programs;q.environment=S.isMeshStandardMaterial?O.environment:null,q.fog=O.fog,q.envMap=(S.isMeshStandardMaterial?G:M).get(S.envMap||q.environment),Gt===void 0&&(S.addEventListener("dispose",mt),Gt=new Map,q.programs=Gt);let Ot=Gt.get(Lt);if(Ot!==void 0){if(q.currentProgram===Ot&&q.lightsStateVersion===St)return cf(S,Ct),Ot}else Ct.uniforms=wt.getUniforms(S),S.onBuild($,Ct,_),S.onBeforeCompile(Ct,_),Ot=wt.acquireProgram(Ct,Lt),Gt.set(Lt,Ot),q.uniforms=Ct.uniforms;let Ft=q.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Ft.clippingPlanes=Vt.uniform),cf(S,Ct),q.needsLights=oy(S),q.lightsStateVersion=St,q.needsLights&&(Ft.ambientLightColor.value=V.state.ambient,Ft.lightProbe.value=V.state.probe,Ft.directionalLights.value=V.state.directional,Ft.directionalLightShadows.value=V.state.directionalShadow,Ft.spotLights.value=V.state.spot,Ft.spotLightShadows.value=V.state.spotShadow,Ft.rectAreaLights.value=V.state.rectArea,Ft.ltc_1.value=V.state.rectAreaLTC1,Ft.ltc_2.value=V.state.rectAreaLTC2,Ft.pointLights.value=V.state.point,Ft.pointLightShadows.value=V.state.pointShadow,Ft.hemisphereLights.value=V.state.hemi,Ft.directionalShadowMap.value=V.state.directionalShadowMap,Ft.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Ft.spotShadowMap.value=V.state.spotShadowMap,Ft.spotLightMatrix.value=V.state.spotLightMatrix,Ft.spotLightMap.value=V.state.spotLightMap,Ft.pointShadowMap.value=V.state.pointShadowMap,Ft.pointShadowMatrix.value=V.state.pointShadowMatrix),q.currentProgram=Ot,q.uniformsList=null,Ot}function lf(S){if(S.uniformsList===null){let O=S.currentProgram.getUniforms();S.uniformsList=ur.seqWithValue(O.seq,S.uniforms)}return S.uniformsList}function cf(S,O){let $=zt.get(S);$.outputColorSpace=O.outputColorSpace,$.batching=O.batching,$.instancing=O.instancing,$.instancingColor=O.instancingColor,$.skinning=O.skinning,$.morphTargets=O.morphTargets,$.morphNormals=O.morphNormals,$.morphColors=O.morphColors,$.morphTargetsCount=O.morphTargetsCount,$.numClippingPlanes=O.numClippingPlanes,$.numIntersection=O.numClipIntersection,$.vertexAlphas=O.vertexAlphas,$.vertexTangents=O.vertexTangents,$.toneMapping=O.toneMapping}function ry(S,O,$,q,V){O.isScene!==!0&&(O=bt),E.resetTextureUnits();let yt=O.fog,St=q.isMeshStandardMaterial?O.environment:null,Ct=A===null?_.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Ge,Lt=(q.isMeshStandardMaterial?G:M).get(q.envMap||St),Gt=q.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,Ot=!!$.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),Ft=!!$.morphAttributes.position,Re=!!$.morphAttributes.normal,wn=!!$.morphAttributes.color,Be=Oi;q.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Be=_.toneMapping);let jn=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,Me=jn!==void 0?jn.length:0,Wt=zt.get(q),jc=d.state.lights;if(Q===!0&&(ht===!0||S!==v)){let An=S===v&&q.id===W;Vt.setState(q,S,An)}let Ee=!1;q.version===Wt.__version?(Wt.needsLights&&Wt.lightsStateVersion!==jc.state.version||Wt.outputColorSpace!==Ct||V.isBatchedMesh&&Wt.batching===!1||!V.isBatchedMesh&&Wt.batching===!0||V.isInstancedMesh&&Wt.instancing===!1||!V.isInstancedMesh&&Wt.instancing===!0||V.isSkinnedMesh&&Wt.skinning===!1||!V.isSkinnedMesh&&Wt.skinning===!0||V.isInstancedMesh&&Wt.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Wt.instancingColor===!1&&V.instanceColor!==null||Wt.envMap!==Lt||q.fog===!0&&Wt.fog!==yt||Wt.numClippingPlanes!==void 0&&(Wt.numClippingPlanes!==Vt.numPlanes||Wt.numIntersection!==Vt.numIntersection)||Wt.vertexAlphas!==Gt||Wt.vertexTangents!==Ot||Wt.morphTargets!==Ft||Wt.morphNormals!==Re||Wt.morphColors!==wn||Wt.toneMapping!==Be||kt.isWebGL2===!0&&Wt.morphTargetsCount!==Me)&&(Ee=!0):(Ee=!0,Wt.__version=q.version);let Qi=Wt.currentProgram;Ee===!0&&(Qi=ja(q,O,V));let hf=!1,Hr=!1,Qc=!1,Ye=Qi.getUniforms(),ts=Wt.uniforms;if(Mt.useProgram(Qi.program)&&(hf=!0,Hr=!0,Qc=!0),q.id!==W&&(W=q.id,Hr=!0),hf||v!==S){Ye.setValue(z,"projectionMatrix",S.projectionMatrix),Ye.setValue(z,"viewMatrix",S.matrixWorldInverse);let An=Ye.map.cameraPosition;An!==void 0&&An.setValue(z,ft.setFromMatrixPosition(S.matrixWorld)),kt.logarithmicDepthBuffer&&Ye.setValue(z,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&Ye.setValue(z,"isOrthographic",S.isOrthographicCamera===!0),v!==S&&(v=S,Hr=!0,Qc=!0)}if(V.isSkinnedMesh){Ye.setOptional(z,V,"bindMatrix"),Ye.setOptional(z,V,"bindMatrixInverse");let An=V.skeleton;An&&(kt.floatVertexTextures?(An.boneTexture===null&&An.computeBoneTexture(),Ye.setValue(z,"boneTexture",An.boneTexture,E)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}V.isBatchedMesh&&(Ye.setOptional(z,V,"batchingTexture"),Ye.setValue(z,"batchingTexture",V._matricesTexture,E));let th=$.morphAttributes;if((th.position!==void 0||th.normal!==void 0||th.color!==void 0&&kt.isWebGL2===!0)&&qt.update(V,$,Qi),(Hr||Wt.receiveShadow!==V.receiveShadow)&&(Wt.receiveShadow=V.receiveShadow,Ye.setValue(z,"receiveShadow",V.receiveShadow)),q.isMeshGouraudMaterial&&q.envMap!==null&&(ts.envMap.value=Lt,ts.flipEnvMap.value=Lt.isCubeTexture&&Lt.isRenderTargetTexture===!1?-1:1),Hr&&(Ye.setValue(z,"toneMappingExposure",_.toneMappingExposure),Wt.needsLights&&ay(ts,Qc),yt&&q.fog===!0&&gt.refreshFogUniforms(ts,yt),gt.refreshMaterialUniforms(ts,q,J,B,I),ur.upload(z,lf(Wt),ts,E)),q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(ur.upload(z,lf(Wt),ts,E),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&Ye.setValue(z,"center",V.center),Ye.setValue(z,"modelViewMatrix",V.modelViewMatrix),Ye.setValue(z,"normalMatrix",V.normalMatrix),Ye.setValue(z,"modelMatrix",V.matrixWorld),q.isShaderMaterial||q.isRawShaderMaterial){let An=q.uniformsGroups;for(let eh=0,ly=An.length;eh<ly;eh++)if(kt.isWebGL2){let uf=An[eh];ne.update(uf,Qi),ne.bind(uf,Qi)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Qi}function ay(S,O){S.ambientLightColor.needsUpdate=O,S.lightProbe.needsUpdate=O,S.directionalLights.needsUpdate=O,S.directionalLightShadows.needsUpdate=O,S.pointLights.needsUpdate=O,S.pointLightShadows.needsUpdate=O,S.spotLights.needsUpdate=O,S.spotLightShadows.needsUpdate=O,S.rectAreaLights.needsUpdate=O,S.hemisphereLights.needsUpdate=O}function oy(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return w},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(S,O,$){zt.get(S.texture).__webglTexture=O,zt.get(S.depthTexture).__webglTexture=$;let q=zt.get(S);q.__hasExternalTextures=!0,q.__hasExternalTextures&&(q.__autoAllocateDepthBuffer=$===void 0,q.__autoAllocateDepthBuffer||Et.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),q.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(S,O){let $=zt.get(S);$.__webglFramebuffer=O,$.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(S,O=0,$=0){A=S,R=O,w=$;let q=!0,V=null,yt=!1,St=!1;if(S){let Lt=zt.get(S);Lt.__useDefaultFramebuffer!==void 0?(Mt.bindFramebuffer(z.FRAMEBUFFER,null),q=!1):Lt.__webglFramebuffer===void 0?E.setupRenderTarget(S):Lt.__hasExternalTextures&&E.rebindTextures(S,zt.get(S.texture).__webglTexture,zt.get(S.depthTexture).__webglTexture);let Gt=S.texture;(Gt.isData3DTexture||Gt.isDataArrayTexture||Gt.isCompressedArrayTexture)&&(St=!0);let Ot=zt.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Ot[O])?V=Ot[O][$]:V=Ot[O],yt=!0):kt.isWebGL2&&S.samples>0&&E.useMultisampledRTT(S)===!1?V=zt.get(S).__webglMultisampledFramebuffer:Array.isArray(Ot)?V=Ot[$]:V=Ot,T.copy(S.viewport),F.copy(S.scissor),j=S.scissorTest}else T.copy(Z).multiplyScalar(J).floor(),F.copy(tt).multiplyScalar(J).floor(),j=nt;if(Mt.bindFramebuffer(z.FRAMEBUFFER,V)&&kt.drawBuffers&&q&&Mt.drawBuffers(S,V),Mt.viewport(T),Mt.scissor(F),Mt.setScissorTest(j),yt){let Lt=zt.get(S.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+O,Lt.__webglTexture,$)}else if(St){let Lt=zt.get(S.texture),Gt=O||0;z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,Lt.__webglTexture,$||0,Gt)}W=-1},this.readRenderTargetPixels=function(S,O,$,q,V,yt,St){if(!(S&&S.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ct=zt.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&St!==void 0&&(Ct=Ct[St]),Ct){Mt.bindFramebuffer(z.FRAMEBUFFER,Ct);try{let Lt=S.texture,Gt=Lt.format,Ot=Lt.type;if(Gt!==Hn&&vt.convert(Gt)!==z.getParameter(z.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}let Ft=Ot===da&&(Et.has("EXT_color_buffer_half_float")||kt.isWebGL2&&Et.has("EXT_color_buffer_float"));if(Ot!==Ni&&vt.convert(Ot)!==z.getParameter(z.IMPLEMENTATION_COLOR_READ_TYPE)&&!(Ot===Di&&(kt.isWebGL2||Et.has("OES_texture_float")||Et.has("WEBGL_color_buffer_float")))&&!Ft){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=S.width-q&&$>=0&&$<=S.height-V&&z.readPixels(O,$,q,V,vt.convert(Gt),vt.convert(Ot),yt)}finally{let Lt=A!==null?zt.get(A).__webglFramebuffer:null;Mt.bindFramebuffer(z.FRAMEBUFFER,Lt)}}},this.copyFramebufferToTexture=function(S,O,$=0){let q=Math.pow(2,-$),V=Math.floor(O.image.width*q),yt=Math.floor(O.image.height*q);E.setTexture2D(O,0),z.copyTexSubImage2D(z.TEXTURE_2D,$,0,0,S.x,S.y,V,yt),Mt.unbindTexture()},this.copyTextureToTexture=function(S,O,$,q=0){let V=O.image.width,yt=O.image.height,St=vt.convert($.format),Ct=vt.convert($.type);E.setTexture2D($,0),z.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,$.flipY),z.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,$.premultiplyAlpha),z.pixelStorei(z.UNPACK_ALIGNMENT,$.unpackAlignment),O.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,q,S.x,S.y,V,yt,St,Ct,O.image.data):O.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,q,S.x,S.y,O.mipmaps[0].width,O.mipmaps[0].height,St,O.mipmaps[0].data):z.texSubImage2D(z.TEXTURE_2D,q,S.x,S.y,St,Ct,O.image),q===0&&$.generateMipmaps&&z.generateMipmap(z.TEXTURE_2D),Mt.unbindTexture()},this.copyTextureToTexture3D=function(S,O,$,q,V=0){if(_.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}let yt=S.max.x-S.min.x+1,St=S.max.y-S.min.y+1,Ct=S.max.z-S.min.z+1,Lt=vt.convert(q.format),Gt=vt.convert(q.type),Ot;if(q.isData3DTexture)E.setTexture3D(q,0),Ot=z.TEXTURE_3D;else if(q.isDataArrayTexture||q.isCompressedArrayTexture)E.setTexture2DArray(q,0),Ot=z.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}z.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,q.flipY),z.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,q.premultiplyAlpha),z.pixelStorei(z.UNPACK_ALIGNMENT,q.unpackAlignment);let Ft=z.getParameter(z.UNPACK_ROW_LENGTH),Re=z.getParameter(z.UNPACK_IMAGE_HEIGHT),wn=z.getParameter(z.UNPACK_SKIP_PIXELS),Be=z.getParameter(z.UNPACK_SKIP_ROWS),jn=z.getParameter(z.UNPACK_SKIP_IMAGES),Me=$.isCompressedTexture?$.mipmaps[V]:$.image;z.pixelStorei(z.UNPACK_ROW_LENGTH,Me.width),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,Me.height),z.pixelStorei(z.UNPACK_SKIP_PIXELS,S.min.x),z.pixelStorei(z.UNPACK_SKIP_ROWS,S.min.y),z.pixelStorei(z.UNPACK_SKIP_IMAGES,S.min.z),$.isDataTexture||$.isData3DTexture?z.texSubImage3D(Ot,V,O.x,O.y,O.z,yt,St,Ct,Lt,Gt,Me.data):$.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),z.compressedTexSubImage3D(Ot,V,O.x,O.y,O.z,yt,St,Ct,Lt,Me.data)):z.texSubImage3D(Ot,V,O.x,O.y,O.z,yt,St,Ct,Lt,Gt,Me),z.pixelStorei(z.UNPACK_ROW_LENGTH,Ft),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,Re),z.pixelStorei(z.UNPACK_SKIP_PIXELS,wn),z.pixelStorei(z.UNPACK_SKIP_ROWS,Be),z.pixelStorei(z.UNPACK_SKIP_IMAGES,jn),V===0&&q.generateMipmaps&&z.generateMipmap(Ot),Mt.unbindTexture()},this.initTexture=function(S){S.isCubeTexture?E.setTextureCube(S,0):S.isData3DTexture?E.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?E.setTexture2DArray(S,0):E.setTexture2D(S,0),Mt.unbindTexture()},this.resetState=function(){R=0,w=0,A=null,Mt.reset(),Bt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return oi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=t===qu?"display-p3":"srgb",e.unpackColorSpace=re.workingColorSpace===_l?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===Ae?ms:H0}set outputEncoding(t){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=t===ms?Ae:Ge}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(t){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=t}},Su=class extends ga{};Su.prototype.isWebGL1Renderer=!0;var hl=class extends Pn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e}},Tu=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=ru,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.version=0,this.uuid=li()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.InterleavedBuffer: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=li()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=li()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},an=new C,ul=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)an.fromBufferAttribute(this,e),an.applyMatrix4(t),this.setXYZ(e,an.x,an.y,an.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)an.fromBufferAttribute(this,e),an.applyNormalMatrix(t),this.setXYZ(e,an.x,an.y,an.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)an.fromBufferAttribute(this,e),an.transformDirection(t),this.setXYZ(e,an.x,an.y,an.z);return this}setX(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=oe(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=ai(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=ai(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=ai(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=ai(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array),s=oe(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=oe(e,this.array),n=oe(n,this.array),s=oe(s,this.array),r=oe(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new yn(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},ya=class extends ys{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Nt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},er,na=new C,nr=new C,ir=new C,sr=new ct,ia=new ct,Q0=new me,Oo=new C,sa=new C,No=new C,v0=new ct,Kh=new ct,b0=new ct,dl=class extends Pn{constructor(t=new ya){if(super(),this.isSprite=!0,this.type="Sprite",er===void 0){er=new xn;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Tu(e,5);er.setIndex([0,1,2,0,2,3]),er.setAttribute("position",new ul(n,3,0,!1)),er.setAttribute("uv",new ul(n,2,3,!1))}this.geometry=er,this.material=t,this.center=new ct(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),nr.setFromMatrixScale(this.matrixWorld),Q0.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),ir.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&nr.multiplyScalar(-ir.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;Fo(Oo.set(-.5,-.5,0),ir,a,nr,s,r),Fo(sa.set(.5,-.5,0),ir,a,nr,s,r),Fo(No.set(.5,.5,0),ir,a,nr,s,r),v0.set(0,0),Kh.set(1,0),b0.set(1,1);let o=t.ray.intersectTriangle(Oo,sa,No,!1,na);if(o===null&&(Fo(sa.set(-.5,.5,0),ir,a,nr,s,r),Kh.set(0,1),o=t.ray.intersectTriangle(Oo,No,sa,!1,na),o===null))return;let l=t.ray.origin.distanceTo(na);l<t.near||l>t.far||e.push({distance:l,point:na.clone(),uv:ds.getInterpolation(na,Oo,sa,No,v0,Kh,b0,new ct),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function Fo(i,t,e,n,s,r){sr.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(ia.x=r*sr.x-s*sr.y,ia.y=s*sr.x+r*sr.y):ia.copy(sr),i.copy(t),i.x+=ia.x,i.y+=ia.y,i.applyMatrix4(Q0)}var Qe=class extends yn{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},rr=new me,M0=new me,Bo=[],w0=new hi,kM=new me,ra=new ee,aa=new ui,gr=class extends ee{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Qe(new Float32Array(n*16),16),this.instanceColor=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,kM)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new hi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,rr),w0.copy(t.boundingBox).applyMatrix4(rr),this.boundingBox.union(w0)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ui),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,rr),aa.copy(t.boundingSphere).applyMatrix4(rr),this.boundingSphere.union(aa)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}raycast(t,e){let n=this.matrixWorld,s=this.count;if(ra.geometry=this.geometry,ra.material=this.material,ra.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),aa.copy(this.boundingSphere),aa.applyMatrix4(n),t.ray.intersectsSphere(aa)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,rr),M0.multiplyMatrices(n,rr),ra.matrixWorld=M0,ra.raycast(t,Bo);for(let a=0,o=Bo.length;a<o;a++){let l=Bo[a];l.instanceId=r,l.object=this,e.push(l)}Bo.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Qe(new Float32Array(this.instanceMatrix.count*3),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}};var fi=class extends _n{constructor(t,e,n,s,r,a,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},In=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let n=this.getLengths(),s=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let h=n[s],f=n[s+1]-h,m=(a-h)/f;return(s+m)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new ct:new C);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){let n=new C,s=[],r=[],a=[],o=new C,l=new me;for(let m=0;m<=t;m++){let g=m/t;s[m]=this.getTangentAt(g,new C)}r[0]=new C,a[0]=new C;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let m=1;m<=t;m++){if(r[m]=r[m-1].clone(),a[m]=a[m-1].clone(),o.crossVectors(s[m-1],s[m]),o.length()>Number.EPSILON){o.normalize();let g=Math.acos(je(s[m-1].dot(s[m]),-1,1));r[m].applyMatrix4(l.makeRotationAxis(o,g))}a[m].crossVectors(s[m],r[m])}if(e===!0){let m=Math.acos(je(r[0].dot(r[t]),-1,1));m/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(m=-m);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],m*g)),a[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},_a=class extends In{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e){let n=e||new ct,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,m=c-this.aY;l=f*h-m*u+this.aX,c=f*u+m*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Eu=class extends _a{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Ku(){let i=0,t=0,e=0,n=0;function s(r,a,o,l){i=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let f=(a-r)/c-(o-r)/(c+h)+(o-a)/h,m=(o-a)/h-(l-a)/(h+u)+(l-o)/u;f*=h,m*=h,s(a,o,f,m)},calc:function(r){let a=r*r,o=a*r;return i+t*r+e*a+n*o}}}var Ho=new C,Zh=new Ku,Jh=new Ku,jh=new Ku,Au=class extends In{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new C){let n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(Ho.subVectors(s[0],s[1]).add(s[0]),c=Ho);let u=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Ho.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Ho),this.curveType==="centripetal"||this.curveType==="chordal"){let m=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(u),m),y=Math.pow(u.distanceToSquared(f),m),d=Math.pow(f.distanceToSquared(h),m);y<1e-4&&(y=1),g<1e-4&&(g=y),d<1e-4&&(d=y),Zh.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,g,y,d),Jh.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,g,y,d),jh.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,g,y,d)}else this.curveType==="catmullrom"&&(Zh.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),Jh.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),jh.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(Zh.calc(l),Jh.calc(l),jh.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new C().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function S0(i,t,e,n,s){let r=(n-t)*.5,a=(s-e)*.5,o=i*i,l=i*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*i+e}function OM(i,t){let e=1-i;return e*e*t}function NM(i,t){return 2*(1-i)*i*t}function FM(i,t){return i*i*t}function ca(i,t,e,n){return OM(i,t)+NM(i,e)+FM(i,n)}function BM(i,t){let e=1-i;return e*e*e*t}function HM(i,t){let e=1-i;return 3*e*e*i*t}function zM(i,t){return 3*(1-i)*i*i*t}function VM(i,t){return i*i*i*t}function ha(i,t,e,n,s){return BM(i,t)+HM(i,e)+zM(i,n)+VM(i,s)}var fl=class extends In{constructor(t=new ct,e=new ct,n=new ct,s=new ct){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new ct){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(ha(t,s.x,r.x,a.x,o.x),ha(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Ru=class extends In{constructor(t=new C,e=new C,n=new C,s=new C){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new C){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(ha(t,s.x,r.x,a.x,o.x),ha(t,s.y,r.y,a.y,o.y),ha(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},pl=class extends In{constructor(t=new ct,e=new ct){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ct){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ct){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Cu=class extends In{constructor(t=new C,e=new C){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new C){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new C){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ml=class extends In{constructor(t=new ct,e=new ct,n=new ct){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new ct){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(ca(t,s.x,r.x,a.x),ca(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Pu=class extends In{constructor(t=new C,e=new C,n=new C){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new C){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(ca(t,s.x,r.x,a.x),ca(t,s.y,r.y,a.y),ca(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},gl=class extends In{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ct){let n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(S0(o,l.x,c.x,h.x,u.x),S0(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new ct().fromArray(s))}return this}},T0=Object.freeze({__proto__:null,ArcCurve:Eu,CatmullRomCurve3:Au,CubicBezierCurve:fl,CubicBezierCurve3:Ru,EllipseCurve:_a,LineCurve:pl,LineCurve3:Cu,QuadraticBezierCurve:ml,QuadraticBezierCurve3:Pu,SplineCurve:gl}),Iu=class extends In{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new T0[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new T0[s.type]().fromJSON(s))}return this}},zi=class extends Iu{constructor(t){super(),this.type="Path",this.currentPoint=new ct,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new pl(this.currentPoint.clone(),new ct(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new ml(this.currentPoint.clone(),new ct(t,e),new ct(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,a){let o=new fl(this.currentPoint.clone(),new ct(t,e),new ct(n,s),new ct(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new gl(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,s,r,a),this}absarc(t,e,n,s,r,a){return this.absellipse(t,e,n,n,s,r,a),this}ellipse(t,e,n,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,r,a,o,l),this}absellipse(t,e,n,s,r,a,o,l){let c=new _a(t,e,n,s,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}};var _s=class extends zi{constructor(t){super(t),this.uuid=li(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new zi().fromJSON(s))}return this}},GM={triangulate:function(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=tm(i,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c,h,u,f,m;if(n&&(r=YM(i,t,r,e)),i.length>80*e){o=c=i[0],l=h=i[1];for(let g=e;g<s;g+=e)u=i[g],f=i[g+1],u<o&&(o=u),f<l&&(l=f),u>c&&(c=u),f>h&&(h=f);m=Math.max(c-o,h-l),m=m!==0?32767/m:0}return xa(r,a,e,o,l,m,0),a}};function tm(i,t,e,n,s){let r,a;if(s===rw(i,t,e,n)>0)for(r=t;r<e;r+=n)a=E0(r,i[r],i[r+1],a);else for(r=e-n;r>=t;r-=n)a=E0(r,i[r],i[r+1],a);return a&&bl(a,a.next)&&(ba(a),a=a.next),a}function xs(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(bl(e,e.next)||we(e.prev,e,e.next)===0)){if(ba(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function xa(i,t,e,n,s,r,a){if(!i)return;!a&&r&&QM(i,n,s,r);let o=i,l,c;for(;i.prev!==i.next;){if(l=i.prev,c=i.next,r?WM(i,n,s,r):$M(i)){t.push(l.i/e|0),t.push(i.i/e|0),t.push(c.i/e|0),ba(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=XM(xs(i),t,e),xa(i,t,e,n,s,r,2)):a===2&&qM(i,t,e,n,s,r):xa(xs(i),t,e,n,s,r,1);break}}}function $M(i){let t=i.prev,e=i,n=i.next;if(we(t,e,n)>=0)return!1;let s=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=s<r?s<a?s:a:r<a?r:a,u=o<l?o<c?o:c:l<c?l:c,f=s>r?s>a?s:a:r>a?r:a,m=o>l?o>c?o:c:l>c?l:c,g=n.next;for(;g!==t;){if(g.x>=h&&g.x<=f&&g.y>=u&&g.y<=m&&lr(s,o,r,l,a,c,g.x,g.y)&&we(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function WM(i,t,e,n){let s=i.prev,r=i,a=i.next;if(we(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,f=a.y,m=o<l?o<c?o:c:l<c?l:c,g=h<u?h<f?h:f:u<f?u:f,y=o>l?o>c?o:c:l>c?l:c,d=h>u?h>f?h:f:u>f?u:f,p=Lu(m,g,t,e,n),x=Lu(y,d,t,e,n),_=i.prevZ,b=i.nextZ;for(;_&&_.z>=p&&b&&b.z<=x;){if(_.x>=m&&_.x<=y&&_.y>=g&&_.y<=d&&_!==s&&_!==a&&lr(o,h,l,u,c,f,_.x,_.y)&&we(_.prev,_,_.next)>=0||(_=_.prevZ,b.x>=m&&b.x<=y&&b.y>=g&&b.y<=d&&b!==s&&b!==a&&lr(o,h,l,u,c,f,b.x,b.y)&&we(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;_&&_.z>=p;){if(_.x>=m&&_.x<=y&&_.y>=g&&_.y<=d&&_!==s&&_!==a&&lr(o,h,l,u,c,f,_.x,_.y)&&we(_.prev,_,_.next)>=0)return!1;_=_.prevZ}for(;b&&b.z<=x;){if(b.x>=m&&b.x<=y&&b.y>=g&&b.y<=d&&b!==s&&b!==a&&lr(o,h,l,u,c,f,b.x,b.y)&&we(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function XM(i,t,e){let n=i;do{let s=n.prev,r=n.next.next;!bl(s,r)&&em(s,n,n.next,r)&&va(s,r)&&va(r,s)&&(t.push(s.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),ba(n),ba(n.next),n=i=r),n=n.next}while(n!==i);return xs(n)}function qM(i,t,e,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&nw(a,o)){let l=nm(a,o);a=xs(a,a.next),l=xs(l,l.next),xa(a,t,e,n,s,r,0),xa(l,t,e,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function YM(i,t,e,n){let s=[],r,a,o,l,c;for(r=0,a=t.length;r<a;r++)o=t[r]*n,l=r<a-1?t[r+1]*n:i.length,c=tm(i,o,l,n,!1),c===c.next&&(c.steiner=!0),s.push(ew(c));for(s.sort(KM),r=0;r<s.length;r++)e=ZM(s[r],e);return e}function KM(i,t){return i.x-t.x}function ZM(i,t){let e=JM(i,t);if(!e)return t;let n=nm(e,i);return xs(n,n.next),xs(e,e.next)}function JM(i,t){let e=t,n=-1/0,s,r=i.x,a=i.y;do{if(a<=e.y&&a>=e.next.y&&e.next.y!==e.y){let f=e.x+(a-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=r&&f>n&&(n=f,s=e.x<e.next.x?e:e.next,f===r))return s}e=e.next}while(e!==t);if(!s)return null;let o=s,l=s.x,c=s.y,h=1/0,u;e=s;do r>=e.x&&e.x>=l&&r!==e.x&&lr(a<c?r:n,a,l,c,a<c?n:r,a,e.x,e.y)&&(u=Math.abs(a-e.y)/(r-e.x),va(e,i)&&(u<h||u===h&&(e.x>s.x||e.x===s.x&&jM(s,e)))&&(s=e,h=u)),e=e.next;while(e!==o);return s}function jM(i,t){return we(i.prev,i,t.prev)<0&&we(t.next,i,i.next)<0}function QM(i,t,e,n){let s=i;do s.z===0&&(s.z=Lu(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,tw(s)}function tw(i){let t,e,n,s,r,a,o,l,c=1;do{for(e=i,i=null,r=null,a=0;e;){for(a++,n=e,o=0,t=0;t<c&&(o++,n=n.nextZ,!!n);t++);for(l=c;o>0||l>0&&n;)o!==0&&(l===0||!n||e.z<=n.z)?(s=e,e=e.nextZ,o--):(s=n,n=n.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;e=n}r.nextZ=null,c*=2}while(a>1);return i}function Lu(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function ew(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function lr(i,t,e,n,s,r,a,o){return(s-a)*(t-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(n-o)}function nw(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!iw(i,t)&&(va(i,t)&&va(t,i)&&sw(i,t)&&(we(i.prev,i,t.prev)||we(i,t.prev,t))||bl(i,t)&&we(i.prev,i,i.next)>0&&we(t.prev,t,t.next)>0)}function we(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function bl(i,t){return i.x===t.x&&i.y===t.y}function em(i,t,e,n){let s=Vo(we(i,t,e)),r=Vo(we(i,t,n)),a=Vo(we(e,n,i)),o=Vo(we(e,n,t));return!!(s!==r&&a!==o||s===0&&zo(i,e,t)||r===0&&zo(i,n,t)||a===0&&zo(e,i,n)||o===0&&zo(e,t,n))}function zo(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function Vo(i){return i>0?1:i<0?-1:0}function iw(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&em(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function va(i,t){return we(i.prev,i,i.next)<0?we(i,t,i.next)>=0&&we(i,i.prev,t)>=0:we(i,t,i.prev)<0||we(i,i.next,t)<0}function sw(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function nm(i,t){let e=new Uu(i.i,i.x,i.y),n=new Uu(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function E0(i,t,e,n){let s=new Uu(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function ba(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Uu(i,t,e){this.i=i,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function rw(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var ua=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];A0(t),R0(n,t);let a=t.length;e.forEach(A0);for(let l=0;l<e.length;l++)s.push(a),a+=e[l].length,R0(n,e[l]);let o=GM.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function A0(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function R0(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var yr=class i extends xn{constructor(t=new _s([new ct(0,.5),new ct(-.5,-.5),new ct(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let n=[],s=[],r=[],a=[],o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new Ve(s,3)),this.setAttribute("normal",new Ve(r,3)),this.setAttribute("uv",new Ve(a,2));function c(h){let u=s.length/3,f=h.extractPoints(e),m=f.shape,g=f.holes;ua.isClockWise(m)===!1&&(m=m.reverse());for(let d=0,p=g.length;d<p;d++){let x=g[d];ua.isClockWise(x)===!0&&(g[d]=x.reverse())}let y=ua.triangulateShape(m,g);for(let d=0,p=g.length;d<p;d++){let x=g[d];m=m.concat(x)}for(let d=0,p=m.length;d<p;d++){let x=m[d];s.push(x.x,x.y,0),r.push(0,0,1),a.push(x.x,x.y)}for(let d=0,p=y.length;d<p;d++){let x=y[d],_=x[0]+u,b=x[1]+u,R=x[2]+u;n.push(_,b,R),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return aw(e,t)}static fromJSON(t,e){let n=[];for(let s=0,r=t.shapes.length;s<r;s++){let a=e[t.shapes[s]];n.push(a)}return new i(n,t.curveSegments)}};function aw(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,n=i.length;e<n;e++){let s=i[e];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t}function Go(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function ow(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var _r=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Du=class extends _r{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ip,endingEnd:Ip}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Lp:r=t,o=2*e-n;break;case Up:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Lp:a=t,l=2*n-e;break;case Up:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,m=this._weightNext,g=(n-e)/(s-e),y=g*g,d=y*g,p=-f*d+2*f*y-f*g,x=(1+f)*d+(-1.5-2*f)*y+(-.5+f)*g+1,_=(-1-m)*d+(1.5+m)*y+.5*g,b=m*d-m*y;for(let R=0;R!==o;++R)r[R]=p*a[h+R]+x*a[c+R]+_*a[l+R]+b*a[u+R];return r}},ku=class extends _r{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(s-e),u=1-h;for(let f=0;f!==o;++f)r[f]=a[c+f]*u+a[l+f]*h;return r}},Ou=class extends _r{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},zn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Go(e,this.TimeBufferType),this.values=Go(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Go(t.times,Array),values:Go(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Ou(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new ku(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Du(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Wo:e=this.InterpolantFactoryMethodDiscrete;break;case Xo:e=this.InterpolantFactoryMethodLinear;break;case Sh:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Wo;case this.InterpolantFactoryMethodLinear:return Xo;case this.InterpolantFactoryMethodSmooth:return Sh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&ow(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Sh,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let u=o*n,f=u-n,m=u+n;for(let g=0;g!==n;++g){let y=e[u+g];if(y!==e[f+g]||y!==e[m+g]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,f=a*n;for(let m=0;m!==n;++m)e[f+m]=e[u+m]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};zn.prototype.TimeBufferType=Float32Array;zn.prototype.ValueBufferType=Float32Array;zn.prototype.DefaultInterpolation=Xo;var vs=class extends zn{};vs.prototype.ValueTypeName="bool";vs.prototype.ValueBufferType=Array;vs.prototype.DefaultInterpolation=Wo;vs.prototype.InterpolantFactoryMethodLinear=void 0;vs.prototype.InterpolantFactoryMethodSmooth=void 0;var Nu=class extends zn{};Nu.prototype.ValueTypeName="color";var Fu=class extends zn{};Fu.prototype.ValueTypeName="number";var Bu=class extends _r{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)Hi.slerpFlat(r,0,a,c-o,a,c,l);return r}},Ma=class extends zn{InterpolantFactoryMethodLinear(t){return new Bu(this.times,this.values,this.getValueSize(),t)}};Ma.prototype.ValueTypeName="quaternion";Ma.prototype.DefaultInterpolation=Xo;Ma.prototype.InterpolantFactoryMethodSmooth=void 0;var bs=class extends zn{};bs.prototype.ValueTypeName="string";bs.prototype.ValueBufferType=Array;bs.prototype.DefaultInterpolation=Wo;bs.prototype.InterpolantFactoryMethodLinear=void 0;bs.prototype.InterpolantFactoryMethodSmooth=void 0;var Hu=class extends zn{};Hu.prototype.ValueTypeName="vector";var zu=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let m=c[u],g=c[u+1];if(m.global&&(m.lastIndex=0),m.test(h))return g}return null}}},lw=new zu,Vu=class{constructor(t){this.manager=t!==void 0?t:lw,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Vu.DEFAULT_MATERIAL_NAME="__DEFAULT";var Yn=class extends xn{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var Zu="\\[\\]\\.:\\/",cw=new RegExp("["+Zu+"]","g"),Ju="[^"+Zu+"]",hw="[^"+Zu.replace("\\.","")+"]",uw=/((?:WC+[\/:])*)/.source.replace("WC",Ju),dw=/(WCOD+)?/.source.replace("WCOD",hw),fw=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ju),pw=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ju),mw=new RegExp("^"+uw+dw+fw+pw+"$"),gw=["material","materials","bones","map"],Gu=class{constructor(t,e,n){let s=n||ye.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ye=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(cw,"")}static parseTrackName(t){let e=mw.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);gw.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ye.Composite=Gu;ye.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ye.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ye.prototype.GetterByBindingType=[ye.prototype._getValue_direct,ye.prototype._getValue_array,ye.prototype._getValue_arrayElement,ye.prototype._getValue_toArray];ye.prototype.SetterByBindingTypeAndVersioning=[[ye.prototype._setValue_direct,ye.prototype._setValue_direct_setNeedsUpdate,ye.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ye.prototype._setValue_array,ye.prototype._setValue_array_setNeedsUpdate,ye.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ye.prototype._setValue_arrayElement,ye.prototype._setValue_arrayElement_setNeedsUpdate,ye.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ye.prototype._setValue_fromArray,ye.prototype._setValue_fromArray_setNeedsUpdate,ye.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var P3=new Float32Array(1);var xr=class{constructor(t,e,n=0,s=1/0){this.ray=new el(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new fa,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}intersectObject(t,e=!0,n=[]){return $u(t,this,n,e),n.sort(C0),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)$u(t[s],this,n,e);return n.sort(C0),n}};function C0(i,t){return i.distance-t.distance}function $u(i,t,e,n){if(i.layers.test(t.layers)&&i.raycast(t,e),n===!0){let s=i.children;for(let r=0,a=s.length;r<a;r++)$u(s[r],t,e,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Wu}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Wu);var yw=/\/src\/[^/]*$/.test(import.meta.url),_w=new URL(yw?"../assets/":"./assets/",import.meta.url).href;function br(i){return _w+i}var Ml=new Map,wl=new Map;function Mr(i){if(!Ml.has(i)){let t=new Image;t.src=br(`sprites/${i}`);let e=t.decode().then(()=>t);e.catch(()=>Ml.delete(i)),Ml.set(i,e)}return Ml.get(i)}function ju(i){return i.colorSpace=pn,i.premultiplyAlpha=!0,i.magFilter=fn,i.minFilter=gs,i.generateMipmaps=!0,i.needsUpdate=!0,i}var xw=Math.min(window.screen.width,window.screen.height)*Math.min(window.devicePixelRatio,1.5)<700;function vw(i){let t=document.createElement("canvas");t.width=Math.ceil(i.naturalWidth/2),t.height=Math.ceil(i.naturalHeight/2);let e=t.getContext("2d");return e.imageSmoothingQuality="high",e.drawImage(i,0,0,t.width,t.height),t}function wr(i,{adaptive:t=!1}={}){if(!wl.has(i)){let e=Mr(i).then(n=>{let s=ju(new _n(t&&xw?vw(n):n));return s.flipY=!1,s});e.catch(()=>wl.delete(i)),wl.set(i,e)}return wl.get(i)}var Kn=`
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
`,Sl=`
  vec4 groundShadow(vec3 anchor, vec2 local) {
    vec3 right = vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]);
    right = normalize(right);
    vec3 away = vec3(right.z, 0.0, -right.x);
    vec3 fall = away * 0.42 - right * 0.4;
    vec3 p = anchor + right * local.x + fall * local.y;
    p.y += 0.018;
    return projectionMatrix * viewMatrix * vec4(p, 1.0);
  }
`,Tl=`
  varying float vFogDepth;
`,El=`
  varying float vFogDepth;
  uniform vec3 uFogColor;
  uniform vec2 uFogRange;
  vec3 applyFog(vec3 c) {
    return mix(c, uFogColor, smoothstep(uFogRange.x, uFogRange.y, vFogDepth));
  }
`;var Al=24,qe={uTime:{value:0},uFogColor:{value:new Nt},uFogRange:{value:new ct(38,100)},uFocus:{value:Array.from({length:Al},()=>new te)},uAspect:{value:1}};var Sr={grass:[0,512,192,128],grassEdge:[288,0,192,192],grassInner:[384,512,128,128],dirt:[192,512,192,128],waterEdge:[0,320,192,192],waterInner:[0,640,128,128],water:[128,640,128,128],stoneRed:[256,640,128,128],stoneBlue:[384,640,128,128],stoneGold:[0,768,128,128],wallTurf:[192,320,128,192],wallEarth:[320,320,128,192],flowers:[0,0,288,320]},wa=[1024,552],im={oak:[[752,4,188,186],[360,4,188,200],[4,234,188,186]],darkOak:[[200,234,188,186],[556,4,188,200]],pine:[[182,4,170,208],[4,4,170,222]],bush:[[4,428,64,64],[76,428,64,64],[148,428,64,64],[220,428,64,64],[640,234,64,116],[712,234,58,114],[904,234,110,102],[292,428,64,64],[364,428,64,64],[436,428,64,64]],boulder:[[396,234,128,182],[532,234,100,126],[778,234,118,108]],rock:[[756,428,116,60],[4,500,58,48],[508,428,110,62],[880,428,64,60],[626,428,122,60]],mushroom:[[114,500,42,42],[952,428,38,52],[70,500,36,46]]};var Rl=64*3,cn=64/2,bw=64*.3125,sm={[et.BASE_TOP]:"stoneRed",[et.BASE_BOTTOM]:"stoneBlue",[et.CENTER]:"stoneGold"};function Ln(i,t,e=0){let n=Math.imul(i+1,374761393)^Math.imul(t+1,668265263)^Math.imul(e+1,1274126177);return n=Math.imul(n^n>>>13,1274126177),((n^n>>>16)>>>0)/4294967296}function Sa(i,t,e,n){let s=i/e,r=t/e,a=Math.floor(s),o=Math.floor(r),l=m=>m*m*(3-2*m),c=l(s-a),h=l(r-o),u=Ln(a,o,n)*(1-c)+Ln(a+1,o,n)*c,f=Ln(a,o+1,n)*(1-c)+Ln(a+1,o+1,n)*c;return u*(1-h)+f*h}function Mw(i,t,e){let n=i.type[e][t];return n===et.WATER?"water":sm[n]?sm[n]:n===et.PATH&&Sa(t,e,3.2,7)>.66?"dirt":"grass"}function Cl(i,t,e=Mw){let n=document.createElement("canvas");n.width=i.w*64,n.height=i.h*64+Rl;let s=n.getContext("2d");s.imageSmoothingEnabled=!1;let r=Array.from({length:i.h},(h,u)=>Array.from({length:i.w},(f,m)=>e(i,m,u))),a=(h,u,f)=>u<0||u>=i.h||h<0||h>=i.w?f:r[u][h],o=(h,u,f,m,g,y=64,d=y)=>s.drawImage(t,Sr[h][0]+u,Sr[h][1]+f,y,d,m,g,y,d),l=(h,u,f,m=0)=>{let[,,g,y]=Sr[h],d=g/64,p=y/64,x=Math.floor(Ln(u,f,m)*d*p);o(h,x%d*64,Math.floor(x/d)*64,u*64,f*64)},c=(h,u,f,m,g,y,d=0)=>{for(let p=0;p<2;p++)for(let x=0;x<2;x++){let _=x?1:-1,b=p?1:-1,R=g(f+_,m),w=g(f,m+b),A=g(f+_,m+b);if(R&&w&&A){y&&y(x,p);continue}let W=R&&w?u:h,v=R&&w?1-x:R?1:x*2,T=R&&w?1-p:w?1:p*2,F=R===w,j=F||!R?-_*d:0,K=F||!w?-b*d:0;o(W,v*64+x*cn+j,T*64+p*cn+K,f*64+x*cn,m*64+p*cn,cn)}};for(let h=0;h<i.h;h++)for(let u=0;u<i.w;u++){let f=r[h][u];f==="dirt"?l("dirt",u,h):f.startsWith("stone")?o(f,u%2*64,h%2*64,u*64,h*64):f==="grass"&&l("dirt",u,h)}for(let h=0;h<i.h;h++)for(let u=0;u<i.w;u++){if(r[h][u]!=="grass")continue;l("grass",u,h,1);let f=(g,y)=>a(g,y,"grass")!=="dirt";[-1,0,1].some(g=>[-1,0,1].some(y=>!f(u+y,h+g)))&&(l("dirt",u,h),c("grassEdge","grassInner",u,h,f,(g,y)=>o("grass",g*cn,y*cn,u*64+g*cn,h*64+y*cn,cn)))}for(let h=0;h<i.h;h++)for(let u=0;u<i.w;u++){if(r[h][u]!=="water")continue;let f=(g,y)=>a(g,y,"water")==="water",m=[(u+h)%2*64,h%2*64];c("waterEdge","waterInner",u,h,f,(g,y)=>o("water",m[0]+g*cn,m[1]+y*cn,u*64+g*cn,h*64+y*cn,cn),bw)}ww(s,i,r,o);for(let h=0;h<i.w;h+=2)s.drawImage(t,...Sr.wallTurf,h*64,i.h*64,64*2,Rl);return n}function ww(i,t,e,n){let[,,s,r]=Sr.flowers,a=64/2,o=64/32;for(let l=0;l<t.h;l++)for(let c=0;c<t.w;c++){let h=c*64,u=l*64,f=t.type[l][c];if(e[l][c]==="grass"&&Sa(c,l,2.4,21)>.58){let y=Math.floor(Sa(c,l,5,33)*(r/a));for(let d=0;d<3;d++){let p=Math.floor(Ln(c,l,40+d)*(s/a));n("flowers",p*a,y*a,h+Math.floor(Ln(c,l,50+d)*a),u+Math.floor(Ln(c,l,60+d)*a),a)}}!t.path[l][c]&&f!==et.WATER&&(i.fillStyle="rgba(14, 26, 44, 0.3)",i.fillRect(h,u,64,64));let m=t.height[l][c],g=(y,d)=>d>=0&&d<t.h&&y>=0&&y<t.w&&t.height[d][y]>m;i.fillStyle="rgba(12, 18, 36, 0.28)",g(c,l-1)&&i.fillRect(h,u,64,4*o),g(c-1,l)&&i.fillRect(h,u,4*o,64),g(c+1,l)&&i.fillRect(h+64-3*o,u,3*o,64),t.path[l][c]&&(i.fillStyle="rgba(10, 20, 20, 0.16)",i.fillRect(h,u,64,o),i.fillRect(h,u+o,o,64-o))}}var Sw=-1.6,Tw=64/.95;function Tr(i,t,e){return .35+i.height[e][t]*.175}var Ew=`
  attribute vec2 px;
  attribute vec2 look; // x = brightness, y = 1 on water
  varying vec2 vPx;
  varying vec2 vLook;
  varying vec2 vGround;
  ${Tl}
  void main() {
    vPx = px;
    vLook = look;
    vGround = position.xz;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vFogDepth = -view.z;
    gl_Position = projectionMatrix * view;
  }
`,Aw=`
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform float uTime;
  varying vec2 vPx;
  varying vec2 vLook;
  varying vec2 vGround;
  ${El}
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
`;function rm(i,t){let e=[],n=[],s=[],r=[],a=i.w*.95/2,o=i.h*.95/2,l=(p,x,_,b=0)=>{let R=e.length/3;p.forEach((w,A)=>{e.push(...w),n.push(...x[A]),s.push(_,b)}),r.push(R,R+1,R+2,R,R+2,R+3)};for(let p=0;p<i.h;p++)for(let x=0;x<i.w;x++){let _=Tr(i,x,p),b=x*.95-a,R=b+.95,w=p*.95-o,A=w+.95,W=x*64,v=W+64,T=p*64,F=T+64,j=i.type[p][x]===et.WATER?1:0;l([[b,_,A],[R,_,A],[R,_,w],[b,_,w]],[[W,F],[v,F],[v,T],[W,T]],1,j);let K=(P,N,B,J,U)=>{let Z=P>=0&&P<i.w&&N>=0&&N<i.h?Tr(i,P,N):Sw;if(Z>=_-1e-4)return;let tt=(x+p)%2*64,nt=i.h*64+.5,H=Math.min(nt+(_-Z)*Tw,i.h*64+Rl-.5);l([[B[0],Z,B[1]],[J[0],Z,J[1]],[J[0],_,J[1]],[B[0],_,B[1]]],[[tt,H],[tt+64,H],[tt+64,nt],[tt,nt]],U)};K(x,p+1,[b,A],[R,A],.92),K(x,p-1,[R,w],[b,w],.62),K(x+1,p,[R,A],[R,w],.76),K(x-1,p,[b,w],[b,A],.7)}let c=new xn;c.setAttribute("position",new Ve(e,3)),c.setAttribute("px",new Ve(n,2)),c.setAttribute("look",new Ve(s,2)),c.setIndex(r);let h=Cl(i,t),u=ju(new fi(h));u.flipY=!1,u.anisotropy=4;let{uTime:f,uFogColor:m,uFogRange:g}=qe,y=new _e({vertexShader:Ew,fragmentShader:Aw,uniforms:{uMap:{value:u},uSize:{value:new ct(h.width,h.height)},uTime:f,uFogColor:m,uFogRange:g}});y.addEventListener("dispose",()=>u.dispose());let d=new ee(c,y);return d.userData.boardGround=!0,d}function Vn(i=1){let t=[],e=[];for(let s=0;s<=i;s++)if(t.push(-.5,s/i,0,.5,s/i,0),s){let r=(s-1)*2;e.push(r,r+1,r+3,r,r+3,r+2)}let n=new xn;return n.setAttribute("position",new Ve(t,3)),n.setIndex(e),n}var Pl={transparent:!0,depthWrite:!1,stencilWrite:!0,stencilRef:1,stencilFunc:V0,stencilZPass:z0};var am=.95/64,Rw=1,Cw=(i,t)=>i[Math.floor(t*i.length)%i.length];function Qu(i,t,e){let n=i.type[e][t],s=l=>Ln(t,e,100+l),r=(l,c)=>(s(l)-.5)*c,a=[],o=(l,c,h,u=0,f=0,m=0)=>a.push({rect:Cw(im[l],s(c)),scale:h,dx:u,dz:f,sway:m,flip:s(c+50)>.5});if(n===et.TREE){let l=Sa(t,e,4.5,11),c=l>.54?"pine":l>.42?"darkOak":"oak";s(1)<.72?(o(c,2,.52+s(3)*.13,r(4,.24),r(5,.2),1),s(6)<.3&&o("bush",7,.55,s(8)<.5?-.32:.32,.3,.6)):(o("bush",9,.85,r(10,.2),r(11,.1),.7),s(12)<.55&&o("bush",13,.6,s(14)<.5?-.28:.28,.28,.7),s(15)<.18&&o("mushroom",16,.7,r(17,.5),.36))}else n===et.ROCK&&(s(1)<.6?(o("boulder",2,.48+s(3)*.12,r(4,.2),r(5,.16)),s(6)<.7&&o("rock",7,.5,s(8)<.5?-.28:.28,.3)):(o("rock",9,.8,r(10,.16),-.08),o("rock",11,.55,s(12)<.5?-.24:.24,.26),s(13)<.4&&o("bush",14,.5,s(12)<.5?.26:-.26,.24,.5)));return a}var om=`
  attribute vec3 aAnchor;
  attribute vec4 aRect;  // atlas pixels: x, y, w, h
  attribute vec4 aLook;  // size scale (negative = mirrored), sway, phase, shade
  uniform float uTime;
  varying vec2 vPx;
  ${Tl}

  // Quad corner in world units; the canopy leans further than the trunk.
  vec2 propLocal() {
    float s = abs(aLook.x) * ${am.toFixed(6)};
    vec2 local = vec2(position.x * aRect.z, position.y * aRect.w) * s;
    float gust = sin(uTime * 1.3 + aLook.z) + 0.5 * sin(uTime * 2.9 + aLook.z * 1.7);
    local.x += gust * aLook.y * 0.028 * position.y * position.y;
    vPx = aRect.xy + vec2(aLook.x < 0.0 ? 0.5 - position.x : position.x + 0.5, 1.0 - position.y) * aRect.zw;
    return local;
  }
`,Pw=`
  ${om}
  ${Kn}
  uniform vec4 uFocus[${Al}];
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
    vec2 middle = foot.xy / foot.w + vec2(0.0, 0.5 * aRect.w * abs(aLook.x) * ${am.toFixed(6)} * projectionMatrix[1][1] / foot.w);
    vec2 square = vec2(uAspect, 1.0);
    vVeil = vec3(0.0);
    float nearest = 1e9;
    for (int i = 0; i < ${Al}; i++) {
      vec4 unit = uFocus[i];
      if (unit.w <= 0.0 || depth > unit.z - 0.25) continue;
      float d = length((middle - unit.xy) * square);
      if (d < nearest) {
        nearest = d;
        vVeil = vec3((gl_Position.xy / gl_Position.w - unit.xy) * square / unit.w, 1.0);
      }
    }
  }
`,Iw=`
  uniform sampler2D uMap;
  varying vec2 vPx;
  varying float vShade;
  varying vec3 vVeil;
  ${El}
  void main() {
    vec4 c = texture2D(uMap, vPx / vec2(${wa[0]}.0, ${wa[1]}.0), -0.5);
    if (c.a < 0.5) discard;
    if (vVeil.z > 0.5) {
      float hole = 1.0 - smoothstep(0.55, 1.0, length(vVeil.xy));
      vec2 cell = mod(floor(gl_FragCoord.xy), 2.0);
      float dither = (cell.x + cell.y * 2.0 + 0.5) * 0.25;
      if (hole * 0.8 > dither) discard;
    }
    gl_FragColor = vec4(applyFog(c.rgb / c.a * vShade), 1.0);
  }
`,Lw=`
  ${om}
  ${Sl}
  void main() {
    vec2 local = propLocal();
    gl_Position = groundShadow(aAnchor, local);
    vFogDepth = gl_Position.w;
  }
`,Uw=`
  uniform sampler2D uMap;
  varying vec2 vPx;
  void main() {
    if (texture2D(uMap, vPx / vec2(${wa[0]}.0, ${wa[1]}.0)).a < 0.5) discard;
    gl_FragColor = vec4(0.04, 0.06, 0.16, 0.34);
  }
`;function lm(i,t){let e=[],n=[],s=[],r=i.w*.95/2,a=i.h*.95/2;for(let _=0;_<i.h;_++)for(let b=0;b<i.w;b++)if(!i.path[_][b])for(let R of Qu(i,b,_))e.push((b+.5+R.dx)*.95-r,Tr(i,b,_),(_+.5+R.dz)*.95-a),n.push(...R.rect),s.push(R.flip?-R.scale:R.scale,R.sway,Ln(b,_,90)*6.283+b*.35,.9+Ln(b,_,91)*.14);let o=new mn,l=e.length/3;if(!l)return o;let c=Vn(),h=new Yn;h.instanceCount=l,h.setIndex(c.index),h.setAttribute("position",c.attributes.position),h.setAttribute("aAnchor",new Qe(new Float32Array(e),3)),h.setAttribute("aRect",new Qe(new Float32Array(n),4)),h.setAttribute("aLook",new Qe(new Float32Array(s),4));let{uTime:u,uFogColor:f,uFogRange:m,uFocus:g,uAspect:y}=qe,d={value:t},p=new ee(h,new _e({vertexShader:Pw,fragmentShader:Iw,uniforms:{uMap:d,uTime:u,uFogColor:f,uFogRange:m,uFocus:g,uAspect:y}})),x=new ee(h,new _e({vertexShader:Lw,fragmentShader:Uw,uniforms:{uMap:d,uTime:u},side:De,...Pl}));x.renderOrder=Rw;for(let _ of[p,x])_.frustumCulled=!1,_.raycast=()=>{},o.add(_);return o}function cm(i){return i.w*.95/2}function hm(i){return i.h*.95/2}async function um(){let[i,t]=await Promise.all([Mr("terrain.webp"),wr("props.webp")]);return{tiles:i,props:t}}function dm(i,t){let e=new mn;return e.add(rm(i,t.tiles),lm(i,t.props)),e}var Dw=12900588,kw=[38,100],Ow=1e3/30,Nw=500,fm=window.matchMedia("(prefers-reduced-motion: reduce)");function Fw(){let i=document.createElement("canvas");i.width=4,i.height=512;let t=i.getContext("2d"),e=t.createLinearGradient(0,0,0,512);e.addColorStop(0,"#5b92cc"),e.addColorStop(.48,"#92bfe6"),e.addColorStop(.82,"#c2d9ef"),e.addColorStop(1,"#dce8f4"),t.fillStyle=e,t.fillRect(0,0,4,512);let n=new fi(i);return n.colorSpace=Ae,n}function Bw(i){i.traverse(t=>{t.geometry&&t.geometry.dispose(),t.material&&t.material.dispose()})}var Il=class{constructor(t,e){this.container=t,this._useWorld(e),this.scene=new hl,this.scene.background=Fw(),qe.uFogColor.value.setHex(Dw,Ge),qe.uFogRange.value.set(...kw),this.camera=new ln(50,t.clientWidth/t.clientHeight,.1,200),this.renderer=new ga({antialias:!1,stencil:!0,powerPreference:"high-performance"}),this.renderer.setSize(t.clientWidth,t.clientHeight),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5)),t.appendChild(this.renderer.domElement),this.needsRender=!0,this.lastInteractionTime=0,this.lastFrameTime=0,this._frameCount=0,this._loopActive=!1,this._cameraActive=!1,this._tweensActive=!1,this.frameHooks=[],this.pulseMaterials=[],this.tilesGroup=new mn,this.scene.add(this.tilesGroup),this._art=null,um().then(n=>{this._art=n,this._rebuildTerrain()}).catch(n=>console.error("[terrain] art failed to load",n)),this._resize=this._resize.bind(this),this._animate=this._animate.bind(this),window.addEventListener("resize",this._resize),this._resize()}_useWorld(t){this.world=t,this.hw=cm(t),this.hh=hm(t)}worldPos(t,e,n){let s=n||new C;return s.set(t*.95-this.hw+.95/2,this.surfaceY(t,e),e*.95-this.hh+.95/2),s}surfaceY(t,e){return Tr(this.world,t,e)}markDirty(){this.needsRender=!0,this._loopActive||this.start()}setPresentationActive({camera:t=this._cameraActive,tweens:e=this._tweensActive}={}){this._cameraActive=t,this._tweensActive=e,(t||e)&&this.markDirty()}requestRender(){this.lastInteractionTime=performance.now(),this.markDirty()}setWorld(t){this._useWorld(t),this._rebuildTerrain()}_rebuildTerrain(){this._art&&(this.scene.remove(this.tilesGroup),Bw(this.tilesGroup),this.tilesGroup=dm(this.world,this._art),this.scene.add(this.tilesGroup),this.requestRender())}_resize(){let t=this.container.clientWidth,e=this.container.clientHeight;this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),qe.uAspect.value=this.camera.aspect,this.renderer.setSize(t,e),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5)),this.requestRender()}start(){this._loopActive||(this._loopActive=!0,requestAnimationFrame(this._animate))}_animate(t){if(requestAnimationFrame(this._animate),this._frameCount++,!(this._cameraActive||this._tweensActive)&&!this.needsRender){let n=t-this.lastInteractionTime>Nw;if(n&&(fm.matches||t-this.lastFrameTime<Ow-2)||!n&&this._frameCount%2!==0)return}this.lastFrameTime=t,this._render(t)}_render(t){qe.uTime.value=t/1e3%3600,this.camera.updateMatrixWorld();for(let s of this.frameHooks)s(t);let e=.6+.4*Math.sin(t*.004),n=this.pulseMaterials;for(let s=0;s<n.length;s++)n[s].opacity=(s%2===0?.4:.7)*e;this._drawShaken(t),this.needsRender=!1}shake(t,e=220){this._shake={strength:Math.min(.22,t),start:performance.now(),duration:e}}_drawShaken(t){let e=this._shake,n=e?1-(t-e.start)/e.duration:0;if(n<=0||fm.matches){this._shake=null,this.renderer.render(this.scene,this.camera);return}let s=this.camera.position,r=s.x,a=s.y,o=s.z,l=e.strength*Math.min(1,n)**2;s.set(r+Math.sin(t*.09)*l,a+Math.sin(t*.13+1)*l*.7,o+Math.cos(t*.11)*l),this.renderer.render(this.scene,this.camera),s.set(r,a,o)}};var pm=[3120639,8015359],mm={knight:[3844351,16751135],mage:[9449727,65456],monk:[16754688,16770560],ghoul:[65458,16722492],lancer:[2063359,16761856],hunter:[16753152,16730650],assassin:[10493951,16728024],berserker:[16718362,3112447],witch:[16716868,3524863],ninja:[46335,16719706],samurai:[16727967,4902143],werewolf:[3833087,4190463],paladin:[16761370,2068479],exorcist:[13644031,16765471],bandit:[16727314,16756736],ranger:[2096970,12779290],blacksmith:[16742912,16764928],alchemist:[16723888,7077674],vampire:[16714298,9379839],necromancer:[1245066,16763946],barbarian:[16747050,16726554],cannibal:[11075346,16742930],shaman:[1237247,2817960],oracle:[16764703,16747039],amazon:[1245120,16753706]},Hw={style:"slash",weight:1},zw={mage:{style:"blow"},monk:{style:"blow",weight:.85},bandit:{weight:.85},barbarian:{weight:1.3},knight:{weight:1.15},ghoul:{style:"claw"},lancer:{style:"stab"},hunter:{projectile:"arrow"},assassin:{weight:.8},berserker:{weight:1.4},witch:{projectile:"orb"},ninja:{weight:.8},werewolf:{style:"claw"},exorcist:{style:"blow",weight:1.2},ranger:{projectile:"arrow"},blacksmith:{style:"blow",weight:1.25},alchemist:{projectile:"potion",arc:.9,spin:9,bubbles:!0},vampire:{style:"claw"},necromancer:{style:"blow"},cannibal:{projectile:"dart",drive:!0,speed:17},shaman:{projectile:"orb"},oracle:{projectile:"orb"},amazon:{projectile:"spear",arc:.45,drive:!0,speed:11}};function Ea(i){let[t,e]=mm[i]??pm;return{...Hw,color:t,accent:e,...zw[i]}}var td=2097018,Vw={brave:{kind:"aura",color:16747034},dominate:{kind:"strike",windUp:"hop",steal:!0},arcaneBolt:{kind:"bolt",stage:"spell"},manaDrain:{kind:"bolt",steal:!0},mantra:{kind:"aura",color:16762911},chakra:{kind:"aura",heal:!0,color:td},weaken:{kind:"strike",windUp:"prowl",style:"claw",steal:!0},feast:{kind:"strike",stage:"skill",windUp:"prowl",style:"claw",steal:!0},impale:{kind:"strike",windUp:"pump"},pierce:{kind:"strike",stage:"skill",windUp:"pump"},focus:{kind:"aura",color:16761370},snipe:{kind:"bolt",stage:"skill",windUp:"aim",role:"attack",projectile:"arrow"},cripple:{kind:"strike",windUp:"hop",steal:!0},execute:{kind:"strike",stage:"skill",windUp:"hop"},berserk:{kind:"strike",stage:"skill",windUp:"spin"},bloodlust:{kind:"aura",color:16718382},hex:{kind:"bolt",steal:!0},drain:{kind:"bolt",stage:"spell",steal:!0},blind:{kind:"strike",windUp:"spin",steal:!0},shuriken:{kind:"bolt",stage:"skill",windUp:"spin",role:"attack",style:"slash",projectile:"shuriken",spin:26},iaido:{kind:"aura",color:3847423},chokuto:{kind:"strike",stage:"skill",windUp:"hop"},bite:{kind:"strike",stage:"skill",windUp:"prowl",style:"claw"},howl:{kind:"aura",color:5926399},sacrifice:{kind:"holy",heal:!0,color:td},judgement:{kind:"strike",stage:"spell"},sanctuary:{kind:"holy",color:16769066},exorcise:{kind:"holy",stage:"spell"},raid:{kind:"strike",windUp:"hop",steal:!0},ambush:{kind:"strike",stage:"skill",windUp:"hop"},windWalk:{kind:"aura",color:2817976},powerShot:{kind:"bolt",stage:"skill",windUp:"aim",role:"attack",projectile:"arrow"},forge:{kind:"aura",color:16742930},fortify:{kind:"aura",color:16753178},poison:{kind:"bolt",role:"attack",projectile:"potion",arc:.9,spin:9,bubbles:!0,color:7077658},concoct:{kind:"bolt",stage:"spell",role:"attack",projectile:"potion",arc:.9,spin:9,bubbles:!0},gaze:{kind:"bolt",steal:!0},bloodSuck:{kind:"strike",stage:"skill",windUp:"prowl",style:"claw",steal:!0},debilitate:{kind:"bolt",steal:!0},reanimate:{kind:"holy",color:1245066},warCry:{kind:"aura",color:16734746},bash:{kind:"strike",windUp:"hop",style:"blow"},gnaw:{kind:"strike",stage:"skill",windUp:"prowl",style:"claw",steal:!0},infect:{kind:"bolt",role:"attack",projectile:"dart",drive:!0,speed:17,bubbles:!0,color:7077658},vodoo:{kind:"bolt"},malediction:{kind:"bolt",stage:"spell"},foresight:{kind:"aura",color:2802943},overheal:{kind:"aura",heal:!0,color:td},skewer:{kind:"bolt",stage:"skill",windUp:"pump",role:"attack",projectile:"spear",arc:.45,drive:!0,speed:14},rapid:{kind:"aura",color:16769055}};function Ll(i,t){let[e,n]=mm[t]??pm,s=Vw[i?.effectKey]??Gw(i);return{stage:"support",color:e,accent:s.color?e:n,...s}}function Gw(i){return i?.target!=="enemy"?{kind:"aura",color:16762911}:(i.range||1)>2?{kind:"bolt"}:{kind:"strike",windUp:"hop"}}var gm={1:{color:11128063,strength:.3},2:{color:16752688,strength:.85},3:{color:11820287,strength:1.05}};var ed=[512,1448],ym={slash:[[292,4,144,144],[4,236,144,144],[156,236,144,144],[308,236,144,144],[4,388,144,144],[156,388,144,144],[308,388,144,144]],claw:[[244,932,96,96],[348,932,96,96],[4,1052,96,96],[108,1052,96,96],[212,1052,96,96],[316,1052,96,96]],hit:[[4,812,112,112],[124,812,112,112],[244,812,112,112],[364,812,112,112],[4,932,112,112],[124,932,112,112]],stab:[[4,1156,144,56],[156,1156,144,56],[308,1156,144,56],[4,1220,144,56],[156,1220,144,56],[308,1220,144,56]],ripple:[[4,540,128,128],[140,540,128,128],[276,540,128,128],[4,676,128,128],[140,676,128,128],[276,676,128,128]],sigil:[[92,4,192,192]],orb:[[4,1284,56,56],[68,1284,56,56],[132,1284,56,56],[196,1284,56,56]],twinkle:[[228,1348,36,36],[272,1348,36,36],[316,1348,36,36],[360,1348,36,36],[404,1348,36,36]],plus:[[220,1412,24,24]],puff:[[260,1284,56,56],[324,1284,56,56],[388,1284,56,56],[452,1284,56,56],[4,1348,56,56],[68,1348,56,56]],pillar:[[4,4,80,224]],bubble:[[448,1348,28,28],[4,1412,28,28],[40,1412,28,28],[76,1412,28,28],[112,1412,28,28]],gem:[[132,1348,40,48]],cursor:[[180,1348,40,36]],chevron:[[420,1052,60,68]],dart:[[452,1412,28,12]],arrow:[[340,1412,56,12]],dagger:[[404,1412,40,12]],spear:[[252,1412,80,12]],shuriken:[[148,1412,28,28]],potion:[[184,1412,28,26]]};var ae=(i,t,e)=>i+(t-i)*e,Er=i=>i<0?0:i>1?1:i,le=i=>1-(1-i)**3,Aa=i=>i**3,jt=i=>Math.sin(Er(i)*Math.PI),Ms=(i,t=1.5,e=4.5)=>Math.exp(-e*i)*Math.cos(i*t*Math.PI*2)*(1-i),Zt=(i,t,e)=>Er((i-t)/(e-t));var Ul=160,_m=.95/32/2,nd=Math.PI*2,Vi=.62,Ra=1.15,Ww=`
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
`,Xw=`
  uniform sampler2D uMap;
  varying vec2 vPx;
  varying vec2 vEdge;
  varying vec4 vColor;
  varying float vGlow;
  varying float vBlur;
  void main() {
    vec2 uv = vPx / vec2(${ed[0]}.0, ${ed[1]}.0);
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
`,id=new Set(["slash","claw","hit","stab","ripple","sigil","orb","twinkle","plus","puff","pillar","bubble","cursor","chevron"]),Dl=class{constructor(t,e){this.view=t,this.tween=e,this._free=Array.from({length:Ul},(o,l)=>Ul-1-l),this._color=new Nt,this.shine=.6;let n=Vn(),s=new Yn;s.instanceCount=0,s.setIndex(n.index),s.setAttribute("position",n.attributes.position);let r=(o,l)=>{let c=new Qe(new Float32Array(Ul*l),l);return c.setUsage(xl),s.setAttribute(o,c),c};this._attrs={anchor:r("aAnchor",3),rect:r("aRect",4),shape:r("aShape",4),color:r("aColor",4),kind:r("aKind",2)},this._geo=s,this._live=0;let a=new _e({vertexShader:Ww,fragmentShader:Xw,uniforms:{uMap:{value:null}},transparent:!0,premultipliedAlpha:!0,depthWrite:!1,side:De});this.mesh=new ee(s,a),this.mesh.frustumCulled=!1,this.mesh.visible=!1,this.mesh.renderOrder=10,this.mesh.raycast=()=>{},t.scene.add(this.mesh),wr("fx.webp").then(o=>{a.uniforms.uMap.value=o,this._ready=!0,this._refresh()}).catch(o=>console.error("[effects] art failed to load",o))}_refresh(){this.mesh.visible=!!this._ready&&this._live>0,this._geo.instanceCount=this.mesh.visible?Ul:0}sprite(t,{color:e=16777215}={}){let n=this._free.pop();if(n==null)return null;this._live++,this._refresh();let{anchor:s,rect:r,shape:a,color:o,kind:l}=this._attrs,c=ym[t];this._color.setHex(e,Ge);let{r:h,g:u,b:f}=this._color,m=id.has(t)?1:0;return{set:(g,y,d,{up:p=0,scale:x=1,stretch:_=1,roll:b=0,alpha:R=1,t:w=0,flat:A=!1}={})=>{let W=c[Math.min(c.length-1,Math.floor(w*c.length))];s.setXYZ(n,g,y,d),l.setXY(n,m,p),r.setXYZW(n,...W),a.setXYZW(n,W[2]*_m*x,W[3]*_m*x*_,b,A?1:0),o.setXYZW(n,h,u,f,R),s.needsUpdate=l.needsUpdate=r.needsUpdate=a.needsUpdate=o.needsUpdate=!0},free:()=>{a.setXYZW(n,0,0,0,0),a.needsUpdate=!0,this._free.push(n),this._live--,this._refresh()}}}play(t,e,n,{color:s,delay:r=0}={}){let a=id.has(t)&&t!=="puff"?this.shine:1,o=()=>{let l=this.sprite(t,{color:s});if(!l)return;let c=h=>{let u=n(h);l.set(u.x,u.y,u.z,{t:h,...u,alpha:(u.alpha??1)*a})};c(0),this.tween.add({duration:e,ease:Qn,onUpdate:c,onComplete:l.free})};r>0?this.tween.add({duration:r,onUpdate(){},onComplete:o}):o()}screenAngle(t,e){let n=this.view.camera.matrixWorldInverse.elements;return Math.atan2(n[1]*t+n[9]*e,n[0]*t+n[8]*e)}slash(t,e,n,{color:s,claw:r=!1,mirrored:a=!1,scale:o=1}){let l=this.screenAngle(e,n)+(a?Math.PI:0),c=r?"claw":"slash";this.play(c,r?260:240,()=>({x:t.x,y:t.y,z:t.z,up:Vi,roll:r?a?Math.PI/2:0:l,scale:o*(r?.95:.85),stretch:a&&!r?-1:1,alpha:Ra}),{color:s})}stab(t,e,n,{color:s}){let r=this.screenAngle(e,n);this.play("stab",260,()=>({x:t.x,y:t.y,z:t.z,up:Vi,roll:r,scale:1.1,alpha:Ra}),{color:s})}lightBlow(t,e,n,s,{color:r,accent:a,scale:o=1}){let l=this.screenAngle(n,s),c=(h,u,f,m,g)=>this.play(h,f,y=>({x:e.x,y:e.y,z:e.z,up:Vi,...m,alpha:Math.min(1,(1-y)*3)}),{color:g,delay:u});if(t==="claw")for(let[h,u]of[-.35,.95].entries())c("claw",h*85,300,{roll:u,scale:(1.2+h*.2)*o},h?a:r);else if(t==="stab")for(let[h,u]of[.14,0].entries())c("stab",h*80,280,{roll:l+u,scale:(1.1+h*.3)*o,stretch:.6},h?r:a);else c("slash",0,280,{roll:l+.5,scale:1.15*o},r),c("slash",85,300,{roll:l+Math.PI-.5,scale:1.25*o,stretch:-1},a);this.shards(e,l,{colors:[r,a],reach:o})}shards(t,e,{colors:n,count:s=4,reach:r=1}){let a=this.view.camera.matrixWorldInverse.elements;for(let o=0;o<s;o++){let l=e+((o+Math.random())/s-.5)*2.2,c=r*(.8+Math.random()*.7);this.play("stab",260+Math.random()*160,h=>{let u=.25+c*fo(h),f=Math.cos(l)*u;return{x:t.x+a[0]*f,y:t.y,z:t.z+a[8]*f,up:Vi+Math.sin(l)*u,roll:l,scale:.42*(1-.4*h),alpha:1-h*h,t:.35}},{color:n[o%n.length],delay:40})}}glint(t,{color:e,up:n=.75}){this.play("twinkle",300,s=>({x:t.x,y:t.y,z:t.z,up:n,roll:-s*1.2,scale:1.4,alpha:1-s*s}),{color:e})}impact(t,{color:e,scale:n=1,alpha:s=1}){let r=Math.random()*nd;this.play("hit",300,()=>({x:t.x,y:t.y,z:t.z,up:Vi,roll:r,scale:.8*n,alpha:s}),{color:e}),this.burst(t,{color:e,count:4,spread:.55})}burst(t,{color:e=16777215,count:n=6,spread:s=.7,sprite:r="twinkle"}={}){for(let a=0;a<n;a++){let o=Math.random()*nd,l=s*(.5+Math.random()*.7),c=.5+Math.random()*.5;this.play(r,380+Math.random()*160,h=>({x:t.x+Math.cos(o)*l*h,z:t.z+Math.sin(o)*l*h,y:t.y,up:Vi+c*h-1.1*h*h,scale:.5,alpha:1-h*h}),{color:e})}}dust(t,e=1){for(let n of[-1,1])this.play("puff",340,s=>({x:t.x+n*(.12+s*.2),y:t.y,z:t.z,up:.1+s*.12,scale:.6*e,alpha:.7}),{color:14272676})}sigil(t,e,n){this.play("sigil",e,s=>({x:t.x,y:t.y+.03,z:t.z,flat:!0,roll:s*1.6,scale:.42+.16*fo(Math.min(1,s*3)),alpha:Math.min(1,s*6,(1-s)*4)}),{color:n}),this.rise(t,{color:n,count:7,duration:e})}rise(t,{color:e=16777215,count:n=8,duration:s=600,sprite:r="twinkle",radius:a=.42}={}){for(let o=0;o<n;o++){let l=o/n*nd+Math.random(),c=a*(.5+Math.random()*.5);this.play(r,s*.6,h=>({x:t.x+Math.cos(l)*c,z:t.z+Math.sin(l)*c,y:t.y,up:.1+h*1.25,scale:r==="plus"?.75:.55,alpha:Math.min(1,(1-h)*2.5)}),{color:e,delay:o/n*s*.4})}}ripple(t,{color:e=16777215,scale:n=1,closing:s=!1}={}){this.play("ripple",380,r=>({x:t.x,y:t.y+.03,z:t.z,flat:!0,scale:.8*n,t:s?1-r:r}),{color:e})}empower(t,e){this._strands(t,e,{rising:!0}),this._arrows(t,e[0],1),this.ripple(t,{color:e[1],scale:1.1})}afflict(t,e){this._strands(t,e,{rising:!1}),this._arrows(t,e[0],-1),this.ripple(t,{color:e[1],scale:1.2,closing:!0})}mend(t,e){this._strands(t,e,{rising:!0,sprite:"plus"}),this.pillar(t,{color:e[0],duration:900})}_strands(t,e,{rising:n,sprite:s="twinkle",scale:r=.75,count:a=12}){for(let o=0;o<a;o++){let l=o%2,c=l*Math.PI-(o>>1)*.55;this.play(l?"twinkle":s,700,h=>{let u=n?h:1-h,f=n?.46-.16*h:.52-.34*h,m=c+h*5.5;return{x:t.x+Math.cos(m)*f,y:t.y,z:t.z+Math.sin(m)*f,up:.08+u*1.35,scale:r,alpha:Math.min(1,h*8,(1-h)*3)}},{color:e[l],delay:o*42})}}_arrows(t,e,n){let s=this.view.camera.matrixWorldInverse.elements;for(let[r,a]of[-.36,.36].entries())this.play("chevron",620,o=>({x:t.x+s[0]*a,y:t.y,z:t.z+s[8]*a,up:.72+n*(fo(o)-.5)*.9,roll:n*Math.PI/2,scale:.42,alpha:Math.min(1,o*6,(1-o)*3)*.9}),{color:e,delay:r*150})}stream(t,e,n,{count:s=9,duration:r=430}={}){for(let a=0;a<s;a++){let o=.25+.45*(a*.37%1),l=(a%3-1)*.3;this.play(a%3?"twinkle":"orb",r,c=>{let h=c*c*(3-2*c),u=4*c*(1-c),f=e.x-t.x,m=e.z-t.z;return{x:t.x+f*h-m*l*u*.4,y:t.y+(e.y-t.y)*h,z:t.z+m*h+f*l*u*.4,up:Vi+o*u,scale:a%3?.85:.55,alpha:Math.min(1,c*6,(1-c)*5)}},{color:n[a%2],delay:a*36})}return new Promise(a=>{this.tween.add({duration:r,onUpdate(){},onComplete:a})})}pillar(t,{color:e=16762911,duration:n=700}={}){this.play("pillar",n,s=>({x:t.x,y:t.y,z:t.z,up:1.5,scale:.9,alpha:Math.min(1,s*5,(1-s)*2.5)*.7}),{color:e}),this.ripple(t,{color:e})}projectile(t,e,n,{color:s,speed:r=13,arc:a=0,spin:o=0,scale:l=1,comet:c,glow:h=1,onMove:u=null}){let f=n.x-e.x,m=n.y-e.y,g=n.z-e.z,y=Math.max(160,Math.hypot(f,g)/r*1e3),d=this.screenAngle(f,g),p=Math.sign(Math.cos(d))||1,x=this.sprite("stab",{color:c[0]}),_=this.sprite("orb",{color:c[1]}),b=id.has(t),R=this.sprite(t,{color:b?s:void 0}),w=h*this.shine,A=b?Math.max(1,this.shine):1,W=ae(.16,.08,h),v=f/(Math.hypot(f,g)||1),T=g/(Math.hypot(f,g)||1),F=0;return new Promise(j=>{this.tween.add({duration:y,ease:Qn,onUpdate:K=>{let P=e.x+f*K,N=e.y+m*K,B=e.z+g*K,J=Vi+a*4*K*(1-K);u?.(P,N,B,J,K);let U=d+a*(1-2*K)*p;R?.set(P,N,B,{up:J,t:K*3%1,roll:o?K*o:U,scale:.9*l,alpha:A});let D=Math.min(1,K*5);_?.set(P,N,B,{up:J,t:K*5%1,scale:1.3+.1*Math.sin(K*40),alpha:.6*w}),x?.set(P-v*.75*D,N,B-T*.75*D,{up:J,t:.35,roll:U,scale:.4+.75*D,stretch:.9,alpha:w}),K-F>W&&(F=K,this.play("twinkle",260,Z=>({x:P,y:N,z:B,up:J,scale:.6*l*(1-Z*.5),alpha:1-Z}),{color:c[1]}))},onComplete:()=>{for(let K of[R,_,x])K?.free();j()}})})}};var Ol={knight:{size:[512,2440],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:97,h:128,ox:-51,oy:120,at:[0,855,97,855,194,855,291,855,388,855,0,983,97,983,194,983,291,983]},null,{w:77,h:108,ox:-40,oy:98,at:[356,1903,433,1903,0,2011,77,2011,154,2011,231,2011,308,2011,385,2011,0,2119]},{w:103,h:126,ox:-36,oy:118,at:[388,983,0,1111,103,1111,206,1111,309,1111,0,1237,103,1237,206,1237,309,1237]}],slash:[{w:220,h:155,ox:-90,oy:147,at:[0,0,220,0,0,155,220,155,0,310,220,310]},null,{w:219,h:130,ox:-89,oy:99,at:[0,465,219,465,0,595,219,595,0,725,219,725]},{w:232,h:108,ox:-66,oy:98,at:[0,1363,232,1363,0,1471,232,1471,0,1579,232,1579]}],spellcast:[{w:108,h:106,ox:-54,oy:100,at:[77,2119,185,2119,293,2119,401,2119,0,2227,108,2227,216,2227]},null,{w:108,h:108,ox:-54,oy:98,at:[0,1687,108,1687,216,1687,324,1687,0,1795,108,1795,216,1795]},{w:74,h:106,ox:-42,oy:98,at:[324,2227,398,2227,0,2333,74,2333,148,2333,222,2333,296,2333]}],hurt:[{w:89,h:108,ox:-34,oy:98,at:[324,1795,413,1795,0,1903,89,1903,178,1903,267,1903]}]}},mage:{size:[512,1384],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"thrust",death:"hurt"},anims:{walk:[{w:74,h:120,ox:-32,oy:110,at:[276,123,350,123,424,123,0,246,74,246,148,246,222,246,296,246,370,246]},null,{w:74,h:108,ox:-32,oy:100,at:[360,1058,434,1058,0,1167,74,1167,148,1167,222,1167,296,1167,370,1167,0,1275]},{w:90,h:118,ox:-36,oy:112,at:[0,602,90,602,180,602,270,602,360,602,0,720,90,720,180,720,270,720]}],thrust:[{w:92,h:123,ox:-32,oy:113,at:[0,0,92,0,184,0,276,0,368,0,0,123,92,123,184,123]},null,{w:90,h:109,ox:-38,oy:100,at:[104,948,194,948,284,948,374,948,0,1058,90,1058,180,1058,270,1058]},{w:114,h:118,ox:-34,oy:112,at:[0,366,114,366,228,366,342,366,0,484,114,484,228,484,342,484]}],hurt:[{w:104,h:110,ox:-48,oy:100,at:[360,720,0,838,104,838,208,838,312,838,0,948]}]}},monk:{size:[2048,344],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:112,ox:-34,oy:104,at:[1566,115,1634,115,1702,115,1770,115,1838,115,1906,115,1974,115,0,230,68,230]},null,{w:68,h:114,ox:-34,oy:106,at:[198,115,266,115,334,115,402,115,470,115,538,115,606,115,674,115,742,115]},{w:66,h:115,ox:-36,oy:109,at:[1610,0,1676,0,1742,0,1808,0,1874,0,1940,0,0,115,66,115,132,115]}],thrust:[{w:68,h:112,ox:-34,oy:102,at:[136,230,204,230,272,230,340,230,408,230,476,230,544,230,612,230]},null,{w:68,h:112,ox:-34,oy:106,at:[680,230,748,230,816,230,884,230,952,230,1020,230,1088,230,1156,230]},{w:78,h:115,ox:-34,oy:109,at:[0,0,78,0,156,0,234,0,312,0,390,0,468,0,546,0]}],spellcast:[{w:108,h:108,ox:-54,oy:102,at:[1224,230,1332,230,1440,230,1548,230,1656,230,1764,230,1872,230]},null,{w:108,h:112,ox:-54,oy:106,at:[810,115,918,115,1026,115,1134,115,1242,115,1350,115,1458,115]},{w:74,h:115,ox:-42,oy:109,at:[1092,0,1166,0,1240,0,1314,0,1388,0,1462,0,1536,0]}],hurt:[{w:78,h:115,ox:-34,oy:103,at:[624,0,702,0,780,0,858,0,936,0,1014,0]}]}},ghoul:{size:[1024,632],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:107,ox:-34,oy:99,at:[468,0,536,0,604,0,672,0,740,0,808,0,876,0,944,0,0,108]},null,{w:68,h:106,ox:-34,oy:98,at:[68,108,136,108,204,108,272,108,340,108,408,108,476,108,544,108,612,108]},{w:66,h:104,ox:-36,oy:98,at:[600,424,666,424,732,424,798,424,864,424,930,424,0,528,66,528,132,528]}],slash:[{w:88,h:105,ox:-34,oy:97,at:[680,108,768,108,856,108,0,215,88,215,176,215]},null,{w:90,h:104,ox:-34,oy:98,at:[0,320,90,320,180,320,270,320,360,320,450,320]},{w:82,h:104,ox:-30,oy:98,at:[540,320,622,320,704,320,786,320,868,320,0,424]}],spellcast:[{w:108,h:103,ox:-54,oy:97,at:[198,528,306,528,414,528,522,528,630,528,738,528,846,528]},null,{w:108,h:104,ox:-54,oy:98,at:[264,215,372,215,480,215,588,215,696,215,804,215,912,215]},{w:74,h:104,ox:-42,oy:98,at:[82,424,156,424,230,424,304,424,378,424,452,424,526,424]}],hurt:[{w:78,h:108,ox:-34,oy:98,at:[0,0,78,0,156,0,234,0,312,0,390,0]}]}},lancer:{size:[2048,896],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"spellcast",death:"hurt"},anims:{walk:[{w:173,h:118,ox:-74,oy:108,at:[895,222,1068,222,1241,222,1414,222,1587,222,1760,222,0,431,173,431,346,431]},null,{w:181,h:116,ox:-83,oy:106,at:[519,431,700,431,881,431,1062,431,1243,431,1424,431,1605,431,1786,431,0,549]},{w:193,h:114,ox:-94,oy:106,at:[1075,665,1268,665,1461,665,1654,665,1847,665,0,779,193,779,386,779,579,779]}],thrust:[{w:179,h:222,ox:-105,oy:212,at:[0,0,179,0,358,0,537,0,716,0,895,0,1074,0,1253,0]},null,{w:179,h:209,ox:-74,oy:135,at:[1432,0,1611,0,1790,0,0,222,179,222,358,222,537,222,716,222]},{w:215,h:114,ox:-70,oy:106,at:[1309,549,1524,549,1739,549,0,665,215,665,430,665,645,665,860,665]}],spellcast:[{w:96,h:111,ox:-48,oy:105,at:[1276,779,1372,779,1468,779,1564,779,1660,779,1756,779,1852,779]},null,{w:96,h:116,ox:-48,oy:106,at:[181,549,277,549,373,549,469,549,565,549,661,549,757,549]},{w:72,h:114,ox:-40,oy:106,at:[772,779,844,779,916,779,988,779,1060,779,1132,779,1204,779]}],hurt:[{w:76,h:116,ox:-32,oy:106,at:[853,549,929,549,1005,549,1081,549,1157,549,1233,549]}]}},hunter:{size:[2048,624],roles:{walk:"walk",attack:"shoot",strike:"shoot",cast:"spellcast",death:"hurt"},anims:{walk:[{w:120,h:111,ox:-38,oy:101,at:[101,280,221,280,341,280,461,280,581,280,701,280,821,280,941,280,1061,280]},null,{w:106,h:108,ox:-44,oy:100,at:[1877,280,0,407,106,407,212,407,318,407,424,407,530,407,636,407,742,407]},{w:122,h:106,ox:-52,oy:100,at:[848,407,970,407,1092,407,1214,407,1336,407,1458,407,1580,407,1702,407,1824,407]}],shoot:[{w:103,h:145,ox:-56,oy:135,at:[0,0,103,0,206,0,309,0,412,0,515,0,618,0,721,0,824,0,927,0,1030,0,1133,0,1236,0]},null,{w:101,h:127,ox:-49,oy:119,at:[784,145,885,145,986,145,1087,145,1188,145,1289,145,1390,145,1491,145,1592,145,1693,145,1794,145,1895,145,0,280]},{w:112,h:135,ox:-44,oy:129,at:[1339,0,1451,0,1563,0,1675,0,1787,0,1899,0,0,145,112,145,224,145,336,145,448,145,560,145,672,145]}],spellcast:[{w:96,h:105,ox:-48,oy:99,at:[1122,515,1218,515,1314,515,1410,515,1506,515,1602,515,1698,515]},null,{w:96,h:106,ox:-48,oy:100,at:[1946,407,0,515,96,515,192,515,288,515,384,515,480,515]},{w:78,h:106,ox:-40,oy:100,at:[576,515,654,515,732,515,810,515,888,515,966,515,1044,515]}],hurt:[{w:116,h:110,ox:-48,oy:100,at:[1181,280,1297,280,1413,280,1529,280,1645,280,1761,280]}]}},assassin:{size:[512,1416],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:111,ox:-34,oy:101,at:[384,339,0,451,68,451,136,451,204,451,272,451,340,451,408,451,0,562]},null,{w:68,h:108,ox:-34,oy:100,at:[68,562,136,562,204,562,272,562,340,562,408,562,0,673,68,673,136,673]},{w:77,h:106,ox:-34,oy:100,at:[388,887,0,993,77,993,154,993,231,993,308,993,385,993,0,1099,77,1099]}],slash:[{w:100,h:113,ox:-34,oy:105,at:[0,0,100,0,200,0,300,0,400,0,0,113]},null,{w:101,h:106,ox:-34,oy:100,at:[204,673,305,673,406,673,0,781,101,781,202,781]},{w:97,h:106,ox:-30,oy:100,at:[303,781,400,781,0,887,97,887,194,887,291,887]}],spellcast:[{w:96,h:105,ox:-48,oy:99,at:[216,1205,312,1205,408,1205,0,1311,96,1311,192,1311,288,1311]},null,{w:96,h:112,ox:-48,oy:106,at:[190,226,286,226,382,226,0,339,96,339,192,339,288,339]},{w:72,h:106,ox:-40,oy:100,at:[154,1099,226,1099,298,1099,370,1099,0,1205,72,1205,144,1205]}],hurt:[{w:95,h:113,ox:-34,oy:103,at:[100,113,195,113,290,113,385,113,0,226,95,226]}]}},berserker:{size:[1024,1536],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"spellcast",death:"hurt"},anims:{walk:[{w:99,h:147,ox:-34,oy:137,at:[740,736,839,736,0,885,99,885,198,885,297,885,396,885,495,885,594,885]},null,{w:99,h:147,ox:-65,oy:137,at:[693,885,792,885,891,885,0,1032,99,1032,198,1032,297,1032,396,1032,495,1032]},{w:101,h:131,ox:-68,oy:123,at:[594,1032,695,1032,796,1032,897,1032,0,1179,101,1179,202,1179,303,1179,404,1179]}],thrust:[{w:99,h:178,ox:-34,oy:168,at:[800,0,899,0,0,232,99,232,198,232,297,232,396,232,495,232]},null,{w:100,h:232,ox:-65,oy:168,at:[0,0,100,0,200,0,300,0,400,0,500,0,600,0,700,0]},{w:218,h:163,ox:-88,oy:154,at:[594,232,0,410,218,410,436,410,654,410,0,573,218,573,436,573]}],spellcast:[{w:108,h:118,ox:-54,oy:110,at:[0,1310,108,1310,216,1310,324,1310,432,1310,540,1310,648,1310]},null,{w:108,h:108,ox:-54,oy:100,at:[756,1310,864,1310,0,1428,108,1428,216,1428,324,1428,432,1428]},{w:74,h:120,ox:-42,oy:112,at:[505,1179,579,1179,653,1179,727,1179,801,1179,875,1179,949,1179]}],hurt:[{w:185,h:149,ox:-58,oy:133,at:[654,573,839,573,0,736,185,736,370,736,555,736]}]}},witch:{size:[512,1120],roles:{walk:"walk",attack:"spellcast",strike:"spellcast",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:126,ox:-34,oy:116,at:[0,126,68,126,136,126,204,126,272,126,340,126,408,126,0,252,68,252]},null,{w:68,h:124,ox:-34,oy:114,at:[136,252,204,252,272,252,340,252,408,252,0,378,68,378,136,378,204,378]},{w:64,h:124,ox:-34,oy:114,at:[272,378,336,378,400,378,0,502,64,502,128,502,192,502,256,502,320,502]}],spellcast:[{w:96,h:121,ox:-48,oy:113,at:[144,870,240,870,336,870,0,992,96,992,192,992,288,992]},null,{w:96,h:122,ox:-48,oy:114,at:[384,502,0,626,96,626,192,626,288,626,384,626,0,748]},{w:72,h:122,ox:-40,oy:114,at:[96,748,168,748,240,748,312,748,384,748,0,870,72,870]}],hurt:[{w:78,h:126,ox:-34,oy:114,at:[0,0,78,0,156,0,234,0,312,0,390,0]}]}},ninja:{size:[512,1744],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:64,h:126,ox:-32,oy:116,at:[0,0,64,0,128,0,192,0,256,0,320,0,384,0,448,0,0,126]},null,{w:69,h:116,ox:-32,oy:108,at:[194,252,263,252,332,252,401,252,0,372,69,372,138,372,207,372,276,372]},{w:88,h:114,ox:-34,oy:108,at:[288,1174,376,1174,0,1288,88,1288,176,1288,264,1288,352,1288,0,1402,88,1402]}],slash:[{w:153,h:115,ox:-53,oy:107,at:[345,372,0,488,153,488,306,488,0,603,153,603]},null,{w:155,h:114,ox:-54,oy:108,at:[306,603,0,718,155,718,310,718,0,832,155,832]},{w:119,h:114,ox:-28,oy:108,at:[310,832,0,946,119,946,238,946,357,946,0,1060]}],spellcast:[{w:96,h:111,ox:-48,oy:105,at:[216,1516,312,1516,408,1516,0,1630,96,1630,192,1630,288,1630]},null,{w:96,h:114,ox:-48,oy:108,at:[119,1060,215,1060,311,1060,407,1060,0,1174,96,1174,192,1174]},{w:72,h:114,ox:-40,oy:108,at:[176,1402,248,1402,320,1402,392,1402,0,1516,72,1516,144,1516]}],hurt:[{w:97,h:120,ox:-32,oy:108,at:[64,126,161,126,258,126,355,126,0,252,97,252]}]}},samurai:{size:[1024,936],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:79,h:109,ox:-42,oy:101,at:[390,388,469,388,548,388,627,388,706,388,785,388,864,388,943,388,0,499]},null,{w:78,h:109,ox:-41,oy:101,at:[79,499,157,499,235,499,313,499,391,499,469,499,547,499,625,499,703,499]},{w:117,h:107,ox:-36,oy:101,at:[781,499,898,499,0,608,117,608,234,608,351,608,468,608,585,608,702,608]}],slash:[{w:153,h:150,ox:-59,oy:142,at:[0,0,153,0,306,0,459,0,612,0,765,0]},null,{w:153,h:123,ox:-59,oy:101,at:[0,150,153,150,306,150,459,150,612,150,765,150]},{w:146,h:115,ox:-35,oy:101,at:[0,273,146,273,292,273,438,273,584,273,730,273]}],spellcast:[{w:108,h:105,ox:-54,oy:99,at:[148,822,256,822,364,822,472,822,580,822,688,822,796,822]},null,{w:108,h:107,ox:-54,oy:101,at:[819,608,0,715,108,715,216,715,324,715,432,715,540,715]},{w:74,h:107,ox:-42,oy:101,at:[648,715,722,715,796,715,870,715,944,715,0,822,74,822]}],hurt:[{w:78,h:111,ox:-34,oy:101,at:[876,273,0,388,78,388,156,388,234,388,312,388]}]}},werewolf:{size:[1024,824],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:84,h:121,ox:-42,oy:112,at:[0,0,84,0,168,0,252,0,336,0,420,0,504,0,588,0,672,0]},null,{w:84,h:113,ox:-42,oy:103,at:[600,479,684,479,768,479,852,479,936,479,0,595,84,595,168,595,252,595]},{w:84,h:120,ox:-52,oy:112,at:[0,241,84,241,168,241,252,241,336,241,420,241,504,241,588,241,672,241]}],slash:[{w:94,h:118,ox:-40,oy:110,at:[756,241,850,241,0,361,94,361,188,361,282,361]},null,{w:98,h:111,ox:-42,oy:103,at:[108,708,206,708,304,708,402,708,500,708,598,708]},{w:105,h:120,ox:-53,oy:112,at:[756,0,861,0,0,121,105,121,210,121,315,121]}],spellcast:[{w:108,h:116,ox:-54,oy:110,at:[376,361,484,361,592,361,700,361,808,361,916,361,0,479]},null,{w:108,h:111,ox:-54,oy:103,at:[336,595,444,595,552,595,660,595,768,595,876,595,0,708]},{w:86,h:120,ox:-54,oy:112,at:[420,121,506,121,592,121,678,121,764,121,850,121,936,121]}],hurt:[{w:82,h:115,ox:-36,oy:103,at:[108,479,190,479,272,479,354,479,436,479,518,479]}]}},paladin:{size:[1024,888],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:84,h:109,ox:-50,oy:101,at:[940,450,0,560,84,560,168,560,252,560,336,560,420,560,504,560,588,560]},null,{w:84,h:110,ox:-50,oy:100,at:[184,450,268,450,352,450,436,450,520,450,604,450,688,450,772,450,856,450]},{w:109,h:108,ox:-48,oy:100,at:[672,560,781,560,890,560,0,669,109,669,218,669,327,669,436,669,545,669]}],slash:[{w:158,h:117,ox:-56,oy:109,at:[0,0,158,0,316,0,474,0,632,0,790,0]},null,{w:146,h:110,ox:-62,oy:100,at:[0,230,146,230,292,230,438,230,584,230,730,230]},{w:148,h:113,ox:-48,oy:103,at:[0,117,148,117,296,117,444,117,592,117,740,117]}],spellcast:[{w:108,h:105,ox:-54,oy:99,at:[148,777,256,777,364,777,472,777,580,777,688,777,796,777]},null,{w:108,h:110,ox:-54,oy:100,at:[876,230,0,340,108,340,216,340,324,340,432,340,540,340]},{w:74,h:108,ox:-42,oy:100,at:[654,669,728,669,802,669,876,669,950,669,0,777,74,777]}],hurt:[{w:92,h:110,ox:-48,oy:100,at:[648,340,740,340,832,340,924,340,0,450,92,450]}]}},exorcist:{size:[1024,1248],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"thrust",death:"hurt"},anims:{walk:[{w:103,h:135,ox:-34,oy:127,at:[684,691,787,691,890,691,0,848,103,848,206,848,309,848,412,848,515,848]},null,{w:103,h:135,ox:-69,oy:127,at:[618,848,721,848,824,848,0,983,103,983,206,983,309,983,412,983,515,983]},{w:94,h:123,ox:-62,oy:117,at:[618,983,712,983,806,983,900,983,0,1118,94,1118,188,1118,282,1118,376,1118]}],thrust:[{w:104,h:165,ox:-35,oy:155,at:[0,206,104,206,208,206,312,206,416,206,520,206,624,206,728,206]},null,{w:116,h:206,ox:-69,oy:155,at:[0,0,116,0,232,0,348,0,464,0,580,0,696,0,812,0]},{w:194,h:160,ox:-76,oy:144,at:[0,371,194,371,388,371,582,371,776,371,0,531,194,531,388,531]}],hurt:[{w:171,h:157,ox:-57,oy:123,at:[582,531,753,531,0,691,171,691,342,691,513,691]}]}},bandit:{size:[512,1560],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:112,ox:-34,oy:102,at:[340,343,408,343,0,456,68,456,136,456,204,456,272,456,340,456,408,456]},null,{w:68,h:113,ox:-34,oy:103,at:[190,230,258,230,326,230,394,230,0,343,68,343,136,343,204,343,272,343]},{w:79,h:109,ox:-36,oy:101,at:[97,1010,176,1010,255,1010,334,1010,413,1010,0,1119,79,1119,158,1119,237,1119]}],slash:[{w:100,h:115,ox:-34,oy:105,at:[0,0,100,0,200,0,300,0,400,0,0,115]},null,{w:101,h:111,ox:-34,oy:103,at:[324,679,0,790,101,790,202,790,303,790,404,790]},{w:97,h:109,ox:-30,oy:101,at:[0,901,97,901,194,901,291,901,388,901,0,1010]}],spellcast:[{w:108,h:108,ox:-54,oy:100,at:[370,1228,0,1337,108,1337,216,1337,324,1337,0,1445,108,1445]},null,{w:108,h:111,ox:-54,oy:103,at:[0,568,108,568,216,568,324,568,0,679,108,679,216,679]},{w:74,h:109,ox:-42,oy:101,at:[316,1119,390,1119,0,1228,74,1228,148,1228,222,1228,296,1228]}],hurt:[{w:95,h:113,ox:-34,oy:103,at:[100,115,195,115,290,115,385,115,0,230,95,230]}]}},ranger:{size:[1024,1216],roles:{walk:"walk",attack:"shoot",strike:"shoot",cast:"spellcast",death:"hurt"},anims:{walk:[{w:111,h:120,ox:-38,oy:110,at:[770,278,881,278,0,411,111,411,222,411,333,411,444,411,555,411,666,411]},null,{w:93,h:106,ox:-37,oy:98,at:[136,1003,229,1003,322,1003,415,1003,508,1003,601,1003,694,1003,787,1003,880,1003]},{w:110,h:118,ox:-42,oy:112,at:[0,651,110,651,220,651,330,651,440,651,550,651,660,651,770,651,880,651]}],shoot:[{w:98,h:139,ox:-52,oy:129,at:[0,0,98,0,196,0,294,0,392,0,490,0,588,0,686,0,784,0,882,0,0,139,98,139,196,139]},null,{w:92,h:120,ox:-44,oy:112,at:[777,411,869,411,0,531,92,531,184,531,276,531,368,531,460,531,552,531,644,531,736,531,828,531,920,531]},{w:110,h:133,ox:-42,oy:127,at:[294,139,404,139,514,139,624,139,734,139,844,139,0,278,110,278,220,278,330,278,440,278,550,278,660,278]}],spellcast:[{w:96,h:116,ox:-48,oy:110,at:[546,769,642,769,738,769,834,769,0,887,96,887,192,887]},null,{w:96,h:104,ox:-48,oy:98,at:[0,1111,96,1111,192,1111,288,1111,384,1111,480,1111,576,1111]},{w:78,h:118,ox:-40,oy:112,at:[0,769,78,769,156,769,234,769,312,769,390,769,468,769]}],hurt:[{w:136,h:108,ox:-68,oy:98,at:[288,887,424,887,560,887,696,887,832,887,0,1003]}]}},blacksmith:{size:[512,1728],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:75,h:110,ox:-32,oy:100,at:[420,127,0,254,75,254,150,254,225,254,300,254,375,254,0,364,75,364]},null,{w:64,h:106,ox:-32,oy:98,at:[306,474,370,474,434,474,0,582,64,582,128,582,192,582,256,582,320,582]},{w:89,h:104,ox:-34,oy:98,at:[192,1312,281,1312,370,1312,0,1416,89,1416,178,1416,267,1416,356,1416,0,1520]}],slash:[{w:140,h:127,ox:-52,oy:119,at:[0,0,140,0,280,0,0,127,140,127,280,127]},null,{w:156,h:104,ox:-59,oy:98,at:[0,688,156,688,312,688,0,792,156,792,312,792]},{w:121,h:104,ox:-28,oy:98,at:[0,896,121,896,242,896,363,896,0,1e3,121,1e3]}],spellcast:[{w:96,h:104,ox:-48,oy:98,at:[242,1e3,338,1e3,0,1104,96,1104,192,1104,288,1104,384,1104]},null,{w:96,h:104,ox:-48,oy:98,at:[0,1208,96,1208,192,1208,288,1208,384,1208,0,1312,96,1312]},{w:72,h:104,ox:-40,oy:98,at:[89,1520,161,1520,233,1520,305,1520,377,1520,0,1624,72,1624]}],hurt:[{w:102,h:108,ox:-58,oy:98,at:[150,364,252,364,354,364,0,474,102,474,204,474]}]}},alchemist:{size:[512,1288],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:64,h:111,ox:-32,oy:101,at:[0,0,64,0,128,0,192,0,256,0,320,0,384,0,448,0,0,111]},null,{w:64,h:108,ox:-32,oy:100,at:[78,222,142,222,206,222,270,222,334,222,398,222,0,332,64,332,128,332]},{w:62,h:104,ox:-34,oy:98,at:[360,1074,422,1074,0,1178,62,1178,124,1178,186,1178,248,1178,310,1178,372,1178]}],slash:[{w:86,h:107,ox:-32,oy:99,at:[192,332,278,332,364,332,0,440,86,440,172,440]},null,{w:88,h:106,ox:-32,oy:100,at:[0,653,88,653,176,653,264,653,352,653,0,759]},{w:80,h:104,ox:-28,oy:98,at:[288,865,368,865,0,970,80,970,160,970,240,970]}],spellcast:[{w:96,h:105,ox:-48,oy:99,at:[88,759,184,759,280,759,376,759,0,865,96,865,192,865]},null,{w:96,h:106,ox:-48,oy:100,at:[258,440,354,440,0,547,96,547,192,547,288,547,384,547]},{w:72,h:104,ox:-40,oy:98,at:[320,970,392,970,0,1074,72,1074,144,1074,216,1074,288,1074]}],hurt:[{w:78,h:110,ox:-34,oy:100,at:[64,111,142,111,220,111,298,111,376,111,0,222]}]}},vampire:{size:[2048,624],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:136,h:126,ox:-68,oy:116,at:[0,0,136,0,272,0,408,0,544,0,680,0,816,0,952,0,1088,0]},null,{w:136,h:126,ox:-68,oy:116,at:[1224,0,1360,0,1496,0,1632,0,1768,0,1904,0,0,126,136,126,272,126]},{w:96,h:124,ox:-68,oy:116,at:[103,500,199,500,295,500,391,500,487,500,583,500,679,500,775,500,871,500]}],slash:[{w:136,h:126,ox:-68,oy:116,at:[408,126,544,126,680,126,816,126,952,126,1088,126]},null,{w:136,h:124,ox:-68,oy:116,at:[0,252,136,252,272,252,408,252,544,252,680,252]},{w:118,h:124,ox:-66,oy:116,at:[680,376,798,376,916,376,1034,376,1152,376,1270,376]}],spellcast:[{w:136,h:124,ox:-68,oy:116,at:[816,252,952,252,1088,252,1224,252,1360,252,1496,252,1632,252]},null,{w:136,h:124,ox:-68,oy:116,at:[1768,252,1904,252,0,376,136,376,272,376,408,376,544,376]},{w:103,h:124,ox:-66,oy:116,at:[1388,376,1491,376,1594,376,1697,376,1800,376,1903,376,0,500]}],hurt:[{w:136,h:126,ox:-68,oy:116,at:[1224,126,1360,126,1496,126,1632,126,1768,126,1904,126]}]}},necromancer:{size:[512,1880],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"thrust",death:"hurt"},anims:{walk:[{w:81,h:137,ox:-37,oy:129,at:[0,1468,81,1468,162,1468,243,1468,324,1468,405,1468,0,1605,81,1605,162,1605]},null,{w:78,h:137,ox:-36,oy:129,at:[243,1605,321,1605,399,1605,0,1742,78,1742,156,1742,234,1742,312,1742,390,1742]},{w:127,h:145,ox:-63,oy:139,at:[170,477,297,477,0,626,127,626,254,626,381,626,0,771,127,771,254,771]}],thrust:[{w:85,h:149,ox:-37,oy:139,at:[0,328,85,328,170,328,255,328,340,328,425,328,0,477,85,477]},null,{w:120,h:164,ox:-64,oy:129,at:[0,0,120,0,240,0,360,0,0,164,120,164,240,164,360,164]},{w:160,h:137,ox:-58,oy:131,at:[125,1055,285,1055,0,1194,160,1194,320,1194,0,1331,160,1331,320,1331]}],hurt:[{w:125,h:139,ox:-64,oy:129,at:[381,771,0,916,125,916,250,916,375,916,0,1055]}]}},barbarian:{size:[1024,936],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:72,h:111,ox:-36,oy:101,at:[80,387,152,387,224,387,296,387,368,387,440,387,512,387,584,387,656,387]},null,{w:81,h:110,ox:-43,oy:100,at:[728,387,809,387,890,387,0,499,81,499,162,499,243,499,324,499,405,499]},{w:115,h:109,ox:-36,oy:101,at:[486,499,601,499,716,499,831,499,0,609,115,609,230,609,345,609,460,609]}],slash:[{w:145,h:150,ox:-57,oy:140,at:[0,0,145,0,290,0,435,0,580,0,725,0]},null,{w:145,h:120,ox:-57,oy:100,at:[870,0,0,150,145,150,290,150,435,150,580,150]},{w:146,h:117,ox:-37,oy:101,at:[725,150,871,150,0,270,146,270,292,270,438,270]}],spellcast:[{w:108,h:107,ox:-54,oy:99,at:[830,718,0,827,108,827,216,827,324,827,432,827,540,827]},null,{w:108,h:108,ox:-54,oy:100,at:[74,718,182,718,290,718,398,718,506,718,614,718,722,718]},{w:74,h:109,ox:-42,oy:101,at:[575,609,649,609,723,609,797,609,871,609,945,609,0,718]}],hurt:[{w:80,h:112,ox:-36,oy:100,at:[584,270,664,270,744,270,824,270,904,270,0,387]}]}},cannibal:{size:[1024,1288],roles:{walk:"walk",attack:"shoot",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:96,h:118,ox:-38,oy:110,at:[780,133,876,133,0,251,96,251,192,251,288,251,384,251,480,251,576,251]},null,{w:102,h:117,ox:-34,oy:109,at:[672,251,774,251,876,251,0,369,102,369,204,369,306,369,408,369,510,369]},{w:134,h:112,ox:-66,oy:106,at:[216,832,350,832,484,832,618,832,752,832,886,832,0,946,134,946,268,946]}],shoot:[{w:75,h:133,ox:-36,oy:123,at:[0,0,75,0,150,0,225,0,300,0,375,0,450,0,525,0,600,0,675,0,750,0,825,0,900,0]},null,{w:74,h:115,ox:-42,oy:109,at:[450,602,524,602,598,602,672,602,746,602,820,602,894,602,0,717,74,717,148,717,222,717,296,717,370,717]},{w:106,h:112,ox:-42,oy:106,at:[402,946,508,946,614,946,720,946,826,946,0,1058,106,1058,212,1058,318,1058,424,1058,530,1058,636,1058,742,1058]}],slash:[{w:88,h:116,ox:-34,oy:108,at:[612,369,700,369,788,369,876,369,0,486,88,486]},null,{w:90,h:115,ox:-34,oy:109,at:[932,486,0,602,90,602,180,602,270,602,360,602]},{w:82,h:112,ox:-30,oy:106,at:[848,1058,930,1058,0,1170,82,1170,164,1170,246,1170]}],spellcast:[{w:108,h:114,ox:-54,oy:108,at:[444,717,552,717,660,717,768,717,876,717,0,832,108,832]},null,{w:108,h:115,ox:-54,oy:109,at:[176,486,284,486,392,486,500,486,608,486,716,486,824,486]},{w:74,h:112,ox:-42,oy:106,at:[328,1170,402,1170,476,1170,550,1170,624,1170,698,1170,772,1170]}],hurt:[{w:130,h:118,ox:-62,oy:108,at:[0,133,130,133,260,133,390,133,520,133,650,133]}]}},shaman:{size:[1024,648],roles:{walk:"walk",attack:"spellcast",strike:"spellcast",cast:"spellcast",death:"hurt"},anims:{walk:[{w:85,h:115,ox:-51,oy:107,at:[364,412,449,412,534,412,619,412,704,412,789,412,874,412,0,527,85,527]},null,{w:83,h:116,ox:-34,oy:108,at:[0,296,83,296,166,296,249,296,332,296,415,296,498,296,581,296,664,296]},{w:77,h:114,ox:-36,oy:108,at:[170,527,247,527,324,527,401,527,478,527,555,527,632,527,709,527,786,527]}],spellcast:[{w:108,h:148,ox:-54,oy:142,at:[0,0,108,0,216,0,324,0,432,0,540,0,648,0]},null,{w:108,h:148,ox:-54,oy:142,at:[756,0,864,0,0,148,108,148,216,148,324,148,432,148]},{w:91,h:115,ox:-42,oy:109,at:[747,296,838,296,929,296,0,412,91,412,182,412,273,412]}],hurt:[{w:78,h:120,ox:-34,oy:108,at:[540,148,618,148,696,148,774,148,852,148,930,148]}]}},oracle:{size:[512,984],roles:{walk:"walk",attack:"spellcast",strike:"spellcast",cast:"spellcast",death:"hurt"},anims:{walk:[{w:64,h:113,ox:-32,oy:103,at:[0,0,64,0,128,0,192,0,256,0,320,0,384,0,448,0,0,113]},null,{w:64,h:108,ox:-32,oy:100,at:[76,226,140,226,204,226,268,226,332,226,396,226,0,336,64,336,128,336]},{w:62,h:107,ox:-34,oy:101,at:[0,658,62,658,124,658,186,658,248,658,310,658,372,658,434,658,0,765]}],spellcast:[{w:96,h:107,ox:-48,oy:101,at:[192,336,288,336,384,336,0,444,96,444,192,444,288,444]},null,{w:96,h:106,ox:-48,oy:100,at:[62,765,158,765,254,765,350,765,0,872,96,872,192,872]},{w:79,h:107,ox:-42,oy:101,at:[384,444,0,551,79,551,158,551,237,551,316,551,395,551]}],hurt:[{w:76,h:110,ox:-32,oy:100,at:[64,113,140,113,216,113,292,113,368,113,0,226]}]}},amazon:{size:[1024,1160],roles:{walk:"walk",attack:"shoot",strike:"shoot",cast:"spellcast",death:"hurt"},anims:{walk:[{w:112,h:116,ox:-57,oy:106,at:[744,127,856,127,0,247,112,247,224,247,336,247,448,247,560,247,672,247]},null,{w:112,h:116,ox:-47,oy:108,at:[784,247,896,247,0,363,112,363,224,363,336,363,448,363,560,363,672,363]},{w:131,h:112,ox:-64,oy:106,at:[576,595,707,595,838,595,0,709,131,709,262,709,393,709,524,709,655,709]}],shoot:[{w:70,h:127,ox:-34,oy:117,at:[0,0,70,0,140,0,210,0,280,0,350,0,420,0,490,0,560,0,630,0,700,0,770,0,840,0]},null,{w:84,h:116,ox:-54,oy:108,at:[784,363,868,363,0,479,84,479,168,479,252,479,336,479,420,479,504,479,588,479,672,479,756,479,840,479]},{w:107,h:112,ox:-62,oy:106,at:[786,709,893,709,0,821,107,821,214,821,321,821,428,821,535,821,642,821,749,821,856,821,0,933,107,933]}],spellcast:[{w:96,h:110,ox:-48,oy:104,at:[718,933,814,933,910,933,0,1045,96,1045,192,1045,288,1045]},null,{w:96,h:114,ox:-48,oy:108,at:[924,479,0,595,96,595,192,595,288,595,384,595,480,595]},{w:72,h:112,ox:-40,oy:106,at:[214,933,286,933,358,933,430,933,502,933,574,933,646,933]}],hurt:[{w:124,h:120,ox:-59,oy:108,at:[0,127,124,127,248,127,372,127,496,127,620,127]}]}}};var qw=.95/32/2*.86,xm=52*2,Nl=i=>(i*2).toFixed(1),ws={UP:0,LEFT:1,DOWN:2,RIGHT:3},Fl=Math.PI*2,Yw={slash:[5,3,1.6,1.4,2.6,5],thrust:[2,2.4,2.8,2,1.4,4,2.4,2],shoot:[1,1.2,1.4,1.4,1.4,1.6,1.8,2,2.4,1,1.4,1.6,1.4],spellcast:[1.4,1.6,1.8,2,2.4,4.2,1.6],hurt:[2,1.6,1.4,1.6,2,6]},Ca={slash:.5,thrust:.5,shoot:.72,spellcast:.55},vm=8,Kw=1.7,Zw=9,bm="4.2",Jw=Object.fromEntries(Object.entries(Yw).map(([i,t])=>{let e=t.reduce((s,r)=>s+r,0),n=0;return[i,t.map(s=>n+=s/e)]}));function jw(i,t){let e=Jw[i],n=e.findIndex(s=>t<s);return n<0?e.length-1:n}var Mm=`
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
    float breath = sin(t * ${bm}) * uIdle.x;
    p.y *= uPose.y * (1.0 + breath * (0.011 + 0.012 * uIdle.z));
    p.x *= uPose.x;
    // Bend like a sapling: feet planted, the curve growing towards the head.
    float h = max(p.y, 0.0) / ${xm.toFixed(1)};
    float curve = h < 1.0 ? h * h : 2.0 * h - 1.0;
    p.x += (uPose.z + sway * 0.035) * curve * ${xm.toFixed(1)};
    return p * ${qw.toFixed(6)};
  }
`,wm=`
  ${Mm}
  ${Kn}
  void main() {
    vec3 anchor = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    gl_Position = billboard(anchor, figureLocal() + vec2(0.0, uPose.w));
  }
`,Sm=`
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
    float breath = 0.5 + 0.5 * sin((uTime + uIdle.y * 3.0) * ${bm});
    px.y += (breath - 1.0) * uIdle.x * (1.3 + uIdle.z * 1.4) * ${Nl(1)} * smoothstep(${Nl(17)}, ${Nl(30)}, vRise);
    vec4 c = texture2D(uMap, px / uSize, -0.5); // favor the sharper mip level
    if (uOutline.a > 0.0 && c.a < 0.5) {
      vec2 s = uSize;
      float o = ${Nl(1)};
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
`,Qw=`
  ${Mm}
  ${Sl}
  void main() {
    // Airborne units leave a smaller shadow, right below them.
    vec3 anchor = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    gl_Position = groundShadow(anchor, figureLocal() * (1.0 - clamp(uPose.w * 0.35, 0.0, 0.45)));
  }
`,tS=`
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform vec2 uFade;
  varying vec2 vPx;
  varying float vRise;
  void main() {
    if (texture2D(uMap, vPx / uSize).a < 0.5) discard;
    gl_FragColor = vec4(0.04, 0.06, 0.16, 0.36 * uFade.y);
  }
`,Bl=Vn(10);Bl.boundingSphere=new ui(new C(0,.8,0),3);var Tm=i=>wr(`heroes/${i}.webp`,{adaptive:!0});function Em(i){Ol[i]&&Tm(i).catch(()=>{})}var Hl=class{constructor(t,e=6){this.pool=Array.from({length:e},()=>{let n={uMap:{value:null},uSize:{value:new ct},uRect:{value:new te},uOff:{value:new ct},uSide:{value:1},uPose:{value:new te},uTint:{value:new te},uFade:{value:new ct},uIdle:{value:new C},uOutline:{value:new te},uTime:qe.uTime},s=new ee(Bl,new _e({vertexShader:wm,fragmentShader:Sm,uniforms:n,transparent:!0,premultipliedAlpha:!0,depthWrite:!1,side:De}));return s.visible=!1,s.renderOrder=4,s.raycast=()=>{},t.add(s),s}),this._next=0}capture(t,e){let n=this.pool[this._next];this._next=(this._next+1)%this.pool.length;let s=t.uniforms,r=n.material.uniforms;r.uMap.value=s.uMap.value,r.uSide.value=s.uSide.value;for(let a of["uSize","uRect","uOff","uPose"])r[a].value.copy(s[a].value);return r.uTint.value.set((e>>16&255)/255,(e>>8&255)/255,(e&255)/255,.65),t.body.getWorldPosition(n.position),n.visible=!!r.uMap.value,a=>{r.uFade.value.y=a,a<=0&&(n.visible=!1)}}},zl=class extends mn{constructor(t){super();let e=Ol[t]?t:"knight";this.art=Ol[e],this.facingYaw=0,this._dir=ws.DOWN,this._anim="walk",this._frame=0,this._shown="",this._stretch=[1,1],this._lean=0,this._sway=0,this._idle=1,this._clock=0;let n=Math.random()*Fl;this.uniforms={uMap:{value:null},uSize:{value:new ct(...this.art.size)},uRect:{value:new te},uOff:{value:new ct},uSide:{value:1},uPose:{value:new te(1,1,0,0)},uTint:{value:new te(1,1,1,0)},uFade:{value:new ct(0,1)},uIdle:{value:new C(1,n,0)},uOutline:{value:new te(1,1,1,0)},uTime:qe.uTime},this.body=new ee(Bl,new _e({vertexShader:wm,fragmentShader:Sm,uniforms:this.uniforms,transparent:!0,premultipliedAlpha:!0,side:De})),this.body.renderOrder=5,this.shadow=new ee(Bl,new _e({vertexShader:Qw,fragmentShader:tS,uniforms:this.uniforms,side:De,...Pl})),this.shadow.renderOrder=1;for(let s of[this.body,this.shadow])s.visible=!1,s.raycast=()=>{},this.add(s);this.ready=Tm(e).then(s=>{this.uniforms.uMap.value=s,this.body.visible=this.shadow.visible=!0}).catch(s=>console.error(`[sprites] ${e} failed to load`,s))}animFor(t){return this.art.roles[t]}stand(){this._anim="walk",this._frame=0}walk(t){this._anim="walk";let e=t/Kw;return this._frame=1+Math.floor(e*vm)%vm,e*2%1}pose(t,e){this._anim=this.animFor(t),this._frame=jw(this._anim,e)}setFacing(t){this.facingYaw=t}stretch(t,e){this._stretch[0]=t,this._stretch[1]=e}set lean(t){this._lean=t}set sway(t){this._sway=t}nudge(t,e){this.body.position.set(t,0,e),this.shadow.position.set(t,0,e)}set lift(t){this.uniforms.uPose.value.w=t}tint(t,e){this.uniforms.uTint.value.set((t>>16&255)/255,(t>>8&255)/255,(t&255)/255,e)}outline(t,e){this.uniforms.uOutline.value.set((t>>16&255)/255,(t>>8&255)/255,(t&255)/255,e)}set grey(t){this.uniforms.uFade.value.x=t}set opacity(t){this.uniforms.uFade.value.y=t}idle(t,e=0){this._idle=t,this.uniforms.uIdle.value.z=e}update(t){let e=this.uniforms.uIdle.value,n=qe.uTime.value;e.x+=(this._idle-e.x)*Math.min(1,Math.max(0,n-this._clock)*Zw),this._clock=n;let s=this.art.anims[this._anim];s.length>1&&(this._dir=this._viewDirection(t));let r=s.length>1&&this._dir===ws.LEFT,a=s.length<2?0:r?ws.RIGHT:this._dir,o=this.facingYaw-t,l=this.uniforms.uPose.value;l.x=this._stretch[0],l.y=this._stretch[1]*(1-.22*Math.abs(this._lean*Math.cos(o))),l.z=this._lean*Math.sin(o)+this._sway,this.uniforms.uSide.value=r?-1:1;let c=`${this._anim}${a}:${this._frame}`;if(c===this._shown)return;this._shown=c;let h=s[a];this.uniforms.uRect.value.set(h.at[this._frame*2],h.at[this._frame*2+1],h.w,h.h),this.uniforms.uOff.value.set(h.ox,h.oy)}_viewDirection(t){let e=this.facingYaw-t,n=a=>Math.abs(((e-a)%Fl+Fl+Math.PI)%Fl-Math.PI),s={[ws.DOWN]:n(0),[ws.RIGHT]:n(Math.PI/2),[ws.UP]:n(Math.PI),[ws.LEFT]:n(-Math.PI/2)},r=this._dir;for(let a of[0,1,2,3])s[a]<s[r]-.12&&(r=a);return r}dispose(){this.body.material.dispose(),this.shadow.material.dispose()}};var Am=64,eS=`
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
`,nS=`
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
`,Vl=class{constructor(t){let e=Vn(),n=new Yn;n.setIndex(e.index),n.setAttribute("position",e.attributes.position);let s=(a,o)=>{let l=new Qe(new Float32Array(Am*o),o);return l.setUsage(xl),n.setAttribute(a,l),l};this._anchor=s("aAnchor",4),this._look=s("aLook",4),this._phase=s("aPhase",1),n.instanceCount=0,this._geo=n,this._color=new Nt;let r=new ee(n,new _e({vertexShader:eS,fragmentShader:nS,uniforms:{uTime:qe.uTime},transparent:!0,premultipliedAlpha:!0,depthWrite:!1}));r.frustumCulled=!1,r.renderOrder=3,r.raycast=()=>{},t.add(r)}update(t){let e=0;for(let[n,s]of t){let r=gm[s.level];if(!r||s.dying||e===Am)continue;let{x:a,y:o,z:l}=s.position;this._anchor.setXYZW(e,a+s.body.position.x,o,l+s.body.position.z,s.uniforms.uPose.value.w),this._color.setHex(r.color,Ge),this._look.setXYZW(e,this._color.r,this._color.g,this._color.b,r.strength),this._phase.setX(e,n*1.7%6.283),e++}this._geo.instanceCount=e,this._anchor.needsUpdate=this._look.needsUpdate=this._phase.needsUpdate=!0}};var sS=260,rS=420,aS=360,rd=.62,oS=8,lS=11,cS=`
  varying vec2 vNdc;
  void main() {
    vNdc = vec2(position.x * 2.0, position.y * 2.0 - 1.0);
    gl_Position = vec4(vNdc, 0.0, 1.0);
  }
`,hS=`
  uniform vec4 uLights[3]; // xy = screen position, z = radius, w = strength
  uniform vec3 uColor;   // around the attacker and the shot
  uniform vec3 uAccent;  // around the target
  uniform float uDark;
  uniform float uShine;  // strength of the light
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
    vec3 tint = min(glow * min(uDark * 2.0, 1.0) * 0.26 * uShine, 0.42); // color the ground, never bleach it
    gl_FragColor = vec4(vec3(0.02, 0.025, 0.1) * a + tint, a);
  }
`,Cm=34,Pm=7,uS={spell:{darkness:.74,sparks:Cm+Pm+1,shine:1.6},skill:{darkness:.42,sparks:9,shine:.6},support:{darkness:.3,sparks:14,shine:.6}},dS=`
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
      size = vec2(mix(0.15, 1.2, uCharge) * (1.0 + 0.07 * sin(uAge * 34.0)));
      local = q * size;
      bright = smoothstep(0.0, 0.15, uCharge);
    }
    vLook.x = aSeed.w;
    vAccent = aSeed.w < 1.5 ? step(0.55, fract(aSeed.z * 7.0)) : 0.0;
    vLook.y = bright;
    vCells = max(floor(size * 60.0), 4.0);
    gl_Position = billboard(uAnchor, local + vec2(0.0, uUp));
    gl_Position.z -= 0.2 / gl_Position.w; // one unit nearer to the camera at any zoom: in front of the caster
  }
`,fS=`
  uniform vec3 uColor;
  uniform vec3 uAccent;
  uniform float uShine;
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
    gl_FragColor = vec4(c * a, a * 0.7) * uShine;
  }
`,Rm=i=>new _e({transparent:!0,premultipliedAlpha:!0,depthWrite:!1,side:De,...i}),Gl=class{constructor(t,e){this.view=t,this.tween=e,this._darkness=0,this._fade=null,this.lights=[2.1,1.7,1.9].map(n=>({at:new C,up:rd,radius:n,strength:0})),this._point=new C,this._up=new C,this.shade=this._addShade(),this.sparks=this._addSparks(),t.frameHooks.push(()=>{this.shade.visible&&this._placeLights()})}_addShade(){let t=new ee(Vn(),Rm({vertexShader:cS,fragmentShader:hS,depthTest:!1,uniforms:{uLights:{value:this.lights.map(()=>new te)},uColor:{value:new Nt},uAccent:{value:new Nt},uDark:{value:0},uAspect:{value:1},uShine:{value:0}}}));return t.renderOrder=oS,this._add(t)}_addSparks(){let t=Vn(),e=new Yn,n=[];for(let r=0;r<Cm;r++)n.push(Math.random()*6.283,Math.random(),Math.random(),0);for(let r=0;r<Pm;r++)n.push(Math.random()*6.283,Math.random(),Math.random(),1);n.push(0,0,0,2),e.setIndex(t.index),e.setAttribute("position",t.attributes.position),e.setAttribute("aSeed",new Qe(new Float32Array(n),4));let s=new ee(e,Rm({vertexShader:dS,fragmentShader:fS,uniforms:{uAnchor:{value:new C},uUp:{value:rd},uAge:{value:0},uCharge:{value:0},uColor:this.shade.material.uniforms.uColor,uAccent:this.shade.material.uniforms.uAccent,uShine:this.shade.material.uniforms.uShine}}));return s.renderOrder=lS,this._add(s)}_add(t){return t.visible=!1,t.frustumCulled=!1,t.raycast=()=>{},this.view.scene.add(t),t}_placeLights(){let{camera:t,container:e}=this.view,{uLights:n,uAspect:s}=this.shade.material.uniforms;s.value=e.clientWidth/Math.max(1,e.clientHeight),this._up.setFromMatrixColumn(t.matrixWorld,1),this.lights.forEach((r,a)=>{let o=this._point.copy(r.at).addScaledVector(this._up,r.up),l=o.distanceTo(t.position);o.project(t),n.value[a].set(o.x,o.y,r.radius*t.projectionMatrix.elements[5]/l,r.strength)})}_dimTo(t,e){this._fade?.cancel();let n=this._darkness;this.shade.visible=!0,this.view.container.style.setProperty("--darkness",t),this._fade=this.tween.add({duration:e,ease:Qn,onUpdate:s=>{this._darkness=ae(n,t,s),this.shade.material.uniforms.uDark.value=this._darkness},onComplete:()=>{t||(this.shade.visible=!1)}})}_flare(t,e){this.tween.add({duration:aS,ease:Qn,onUpdate:n=>{t.value=e*(1+.6*(1-n)**2)}})}begin({kind:t,caster:e,target:n,hands:s,up:r=rd,color:a,accent:o}){let[l,c,h]=this.lights,{darkness:u,sparks:f,shine:m}=uS[t],{uniforms:g}=this.sparks.material;return l.at=e,h.at=n,l.strength=c.strength=h.strength=0,g.uColor.value.setHex(a,Ge),g.uAccent.value.setHex(o,Ge),g.uShine.value=m,g.uUp.value=r,g.uCharge.value=0,this.sparks.geometry.instanceCount=f,this._dimTo(u,sS),{kind:t,shine:m,charge:(y,d)=>{this.sparks.visible=!0,g.uAnchor.value.addVectors(e,s),g.uCharge.value=le(y),g.uAge.value=d,l.strength=.55+.4*y+.05*Math.sin(d*31),h.strength=.5*Er(y*2)},release:()=>{this.sparks.visible=!1},fly:(y,d,p,x,_)=>{c.at.set(y,d,p),c.up=x,c.strength=1,l.strength=ae(.95,.5,_),h.strength=ae(.5,.85,_)},land:()=>{c.strength=0,h.strength=1,t==="spell"&&this._flare(g.uShine,m)},end:()=>{this.sparks.visible=!1,this._dimTo(0,rS)}}}};var pS={draw:0,step:0,side:0,turn:0,lift:0,lean:0,sway:0,wide:1,tall:1},Pa=i=>({...pS,...i}),Ar=i=>i*i*(3-2*i),Im={hop:{glint:-.4,at(i){let t=jt(Zt(i,0,.3)),e=Zt(i,.2,.56),n=le(Zt(i,.42,.85));return Pa({draw:Math.max(.3*t,n),step:.16*t-.5*Ar(e),lift:.24*jt(e),lean:.45*t-.5*n,wide:1+.06*t-.08*jt(e)+.14*n,tall:1-.1*t+.1*jt(e)-.19*n})}},spin:{glint:-.4,at(i){let t=jt(Zt(i,0,.26)),e=Zt(i,.16,.74),n=le(Zt(i,.68,.94));return Pa({draw:Math.max(.6*Ar(e),n),step:-.36*Ar(e),turn:Ar(e),lift:.3*jt(e),lean:.3*t-.46*n,wide:1+.12*t-.1*jt(e)+.12*n,tall:1-.15*t+.12*jt(e)-.16*n})}},prowl:{glint:.2,at(i){let t=le(Zt(i,0,.3)),e=le(Zt(i,.6,.95)),n=Math.sin(Zt(i,.08,.8)*Math.PI*3)*(1-.3*i);return Pa({draw:.35*t+.65*e,step:-.38*Ar(Zt(i,.2,.9)),side:.2*n,lift:.05*Math.abs(n),lean:.12*t-.5*e,sway:.24*n,wide:1+.1*t+.05*e,tall:1-.14*t-.07*e})}},pump:{glint:.45,at(i){let t=i<.44?ae(0,.65,jt(Zt(i,0,.44))):le(Zt(i,.44,.86)),e=jt(Zt(i,.44,.72)),n=jt(Zt(i,.26,.52));return Pa({draw:t,step:.14*n-.46*t,lift:.14*e,lean:.34*n-.52*t,wide:1+.1*t,tall:1-.13*t+.06*e})}},aim:{glint:.3,at(i){let t=Zt(i,.04,.38),e=jt(Zt(i,.3,.68)),n=le(Zt(i,.34,.88));return Pa({draw:n,step:-.36*Ar(t),lift:.24*jt(t),lean:.22*jt(t)-.36*n,wide:1+.13*e-.04*n,tall:1-.17*e+.06*n})}}};var mS=90,gS=155,yS=85,_S=75,xS=210,vS=230,bS=115,Lm={slash:460,thrust:460,shoot:660,spellcast:560},$l=680,Wl={spell:1050,skill:520,support:600},MS=1.4,Um=340,wS=4,Dm=.75,km=700,SS=460,TS=340,ES=280,AS=760,RS=420,Om={1:3368703,2:13382451},Nm={1:8102901,2:15628943},CS=.035,ad=.35,PS=1.5,IS={1:.95*.72,2:.95*1.72},LS=.6,US=.72;function DS(i){return i===1?Math.PI:0}function Fm(i){let t=i.facing;return t&&(t.dx!==0||t.dy!==0)?Math.atan2(t.dx,t.dy):DS(i.player)}var kS=i=>i<.25?.8*le(i/.25):ae(.8,1,Zt(i,.86,1));function OS(i){let t=Math.min(.5,.5/i),e=1-t;return n=>n<t?n*n/(2*t)/e:n>1-t?1-(1-n)*(1-n)/(2*t)/e:(n-t/2)/e}var Xl=class{constructor(t,e,n,s,r){this.view=t,this.state=e,this.bus=n,this.tween=s,this.fx=r,this.afterimages=new Hl(t.scene),this.spells=new Gl(t,s),this.auras=new Vl(t.scene),this.figures=new Map,this.cameraFollow=null,this.borders=this._makeBorders(),this.view.scene.add(this.borders),this._pointer=null,this._arrow=null,this._facingMode=!1,this._lastHp=new Map,this._blow=null,this._scratch=new C,this.view.frameHooks.push(a=>this._onFrame(a)),this._subscribe()}_subscribe(){let t=this.bus;t.on("draftPickChosen",({classKey:e})=>Em(e)),t.on("unitPlaced",({unit:e})=>{this.addUnit(e),this.updateBorders()}),t.on("unitSummoned",({unit:e,grayscale:n})=>{this.addUnit(e,n);let s=this.figures.get(e.id),r=e.summonedBy!=null?this.figures.get(e.summonedBy):null;r&&s.setFacing(r.facingYaw),this.fx.pillar(s.position,{color:1245066}),this.updateBorders(),this.updatePointer()}),t.on("unitRemoved",({unit:e})=>this.removeUnit(e)),t.on("unitStatsChanged",({unit:e,selfCost:n})=>{let s=this._lastHp.get(e.id),r=s!=null&&e.hp<s&&e.hp>0;this._lastHp.set(e.id,e.hp),this.updateLowHp(e),r&&!n&&this.animateDamageFlinch(e,(s-e.hp)/Math.max(1,e.maxHp))}),t.on("unitKnockback",({unit:e,to:n})=>this.animateKnockback(e,n)),t.on("unitFacingChanged",({unit:e})=>this.syncFacing(e)),t.on("unitMoved",()=>{this.updateBorders(),this.updatePointer()}),t.on("moveUndone",({unit:e})=>this.animateReturn(e)),t.on("buffAnimation",({unit:e})=>this.animatePulse(e)),t.on("levelUp",({unit:e})=>this.animateLevelUp(e)),t.on("floatingText",e=>this._reactToText(e)),t.on("turnChanged",()=>this.updatePointer()),t.on("playingStarted",()=>{this.updateBorders(),this.updatePointer()}),t.on("actionResolved",()=>this.updatePointer()),t.on("initiativeChanged",()=>this.updatePointer()),t.on("gameOver",()=>this.updatePointer()),t.on("worldRebuilt",()=>this.clear())}_reactToText({gx:t,gy:e,kind:n}){let s=this.state.getUnitAtTile(t,e),r=s&&this.figures.get(s.id);if(!r)return;let a=r.position;n==="miss"?this.animateDodge(r):n==="heal"?this.fx.rise(a,{sprite:"plus",color:2097018,count:7}):n==="buff"?this.fx.rise(a,{color:16762911,count:6}):n==="debuff"?this.fx.rise(a,{sprite:"bubble",color:11546879,count:5}):n==="poison"?this.fx.rise(a,{sprite:"bubble",color:7077658,count:7}):n==="vodoo"&&this.fx.impact(a,{color:12595455})}_onFrame(t){let e=this.view.camera,n=e.matrixWorld.elements,s=Math.atan2(n[8],n[10]);for(let a of this.figures.values())a.update(s);this.auras.update(this.figures);let r=this._pointer&&this.figures.get(this._pointer.unitId);if(r){let{x:a,y:o,z:l}=r.position;this._pointer.sprite?.set(a,o,l,{up:PS+.05*Math.sin(t*.006),scale:.8})}if(this._arrow?.sprite){let a=this.figures.get(this._arrow.unitId);if(a){let o=Math.sin(a.facingYaw),l=Math.cos(a.facingYaw),c=.95*(.72+.05*Math.sin(t*.008));this._arrow.sprite.set(a.position.x+o*c,a.position.y+.04,a.position.z+l*c,{flat:!0,roll:Math.atan2(-l,o),scale:.75})}}this._updateFocus(e)}_updateFocus(t){let e=qe.uFocus.value,n=this._scratch,s=0;for(let r of this.figures.values()){if(s===e.length)break;n.setFromMatrixColumn(t.matrixWorld,1).multiplyScalar(LS).add(r.position);let a=-n.applyMatrix4(t.matrixWorldInverse).z;a<=0||(n.applyMatrix4(t.projectionMatrix),e[s++].set(n.x,n.y,a,US*t.projectionMatrix.elements[5]/a))}for(;s<e.length;)e[s++].w=0}addUnit(t,e=!1){this.figures.has(t.id)&&this.removeUnit(t);let n=new zl(t.class);n.position.copy(this.view.worldPos(t.x,t.y)),n.setFacing(Fm(t)),n.busy=0,n.level=t.level||1,e&&(n.grey=.85),this.view.scene.add(n),this.figures.set(t.id,n),this._lastHp.set(t.id,t.hp),this.updateLowHp(t),n.ready.then(()=>this.view.requestRender())}removeUnit(t){let e=typeof t=="object"?t.id:t,n=this.figures.get(e);if(n){for(let s of["_pointer","_arrow"])this[s]?.unitId===e&&this._dropMarker(s);this.view.scene.remove(n),n.dispose(),this.figures.delete(e),this._lastHp.delete(e),this.updateBorders()}}clear(){for(let t of Array.from(this.figures.keys()))this.removeUnit(t)}updateLowHp(t){let e=this.figures.get(t.id);if(!e||e.dying)return;let n=t.maxHp>0?t.hp/t.maxHp:1;e.severity=t.hp>0&&n<ad?(ad-n)/ad:0,e.busy||this._rest(e),this.view.requestRender()}_rest(t){let e=t.severity||0;t.stand(),t.lift=0,t.stretch(1+e*.03,1-e*.05),t.lean=e*.12,t.sway=0,t.nudge(0,0),t.tint(8000544,e*.28),t.idle(1,e)}syncFacing(t){this.figures.get(t.id)?.setFacing(Fm(t)),this.view.requestRender()}setFacingMode(t){this._facingMode=!!t,this.updatePointer()}showFacingArrow(t){this.figures.has(t)&&(this._dropMarker("_arrow"),this._arrow={unitId:t,sprite:this.fx.sprite("chevron",{color:4500223})},this.view.requestRender())}setFacingPreview(t,e){let n=this.figures.get(t);!n||!e||(n.setFacing(Math.atan2(e.dx,e.dy)),this.view.requestRender())}hideFacingArrow(){this._dropMarker("_arrow"),this.view.requestRender()}_dropMarker(t){this[t]?.sprite?.free(),this[t]=null}_makeBorders(){let t=.95/2,e=t-CS,n=o=>[[-o,-o],[o,-o],[o,o],[-o,o]].map(([l,c])=>new ct(l,c)),s=new _s(n(t));s.holes.push(new zi(n(e)));let r=new yr(s);r.rotateX(-Math.PI/2);let a=new gr(r,new di({transparent:!0,opacity:.85}),64);return a.count=0,a.frustumCulled=!1,a.raycast=()=>{},a}updateBorders(t=null){let e=this.state.units.filter(a=>a.hp>0&&a.id!==t),n=new me,s=new Nt,r=new C;this.borders.count=Math.min(e.length,this.borders.instanceMatrix.count);for(let a=0;a<this.borders.count;a++){let o=e[a];this.view.worldPos(o.x,o.y,r),this.borders.setMatrixAt(a,n.makeTranslation(r.x,r.y+.014,r.z)),this.borders.setColorAt(a,s.setHex(Om[o.player]??Om[1]))}this.borders.instanceMatrix.needsUpdate=!0,this.borders.instanceColor&&(this.borders.instanceColor.needsUpdate=!0),this.view.requestRender()}updatePointer(){let{state:t}=this,n=t.phase==="playing"&&t.initiativeOrder.length>0&&!this._facingMode?t.getActiveUnit():null,s=n&&n.hp>0?this.figures.get(n.id):null;if(this._pointer&&this.figures.get(this._pointer.unitId)?.outline(0,0),this._dropMarker("_pointer"),s){let r=Nm[n.player]??Nm[1];this._pointer={unitId:n.id,sprite:this.fx.sprite("cursor",{color:r})},s.outline(r,1)}this.view.requestRender()}_run(t,e,n=Qn){return new Promise(s=>{this.tween.add({duration:t,ease:n,onUpdate:r=>{e(r),this.view.requestRender()},onComplete:s})})}async _perform(t,e){t.busy++,t.idle(0);try{await e()}finally{t.busy--,!t.busy&&!t.dying&&this._rest(t),this.view.requestRender()}}_aim(t,e){let n=this.view.worldPos(e.x,e.y),s=n.x-t.position.x,r=n.z-t.position.z,a=Math.hypot(s,r);return a>.001&&t.setFacing(Math.atan2(s,r)),{to:n,dist:a,dx:a?s/a:0,dz:a?r/a:1}}_posOf(t){return this.figures.get(t.id)?.position??this.view.worldPos(t.x,t.y)}_afterimage(t,e=16777215,n=.35){let s=this.afterimages.capture(t,e);this._run(210,r=>s(n*(1-r)))}async _leap(t,e,n,s,r,a,o=null){let l=0;await this._run(s,c=>{t.position.lerpVectors(e,n,c),t.lift=jt(c)*r,a?.(c),o!=null&&c>(l+.5)/3&&(l++,this._afterimage(t,o))}),t.lift=0}_strikeFx({style:t,color:e,accent:n,weight:s,skilled:r},a,o,l){let c=this._posOf(a),h=l%2===1;if(r)this.fx.lightBlow(t,c,o.dx,o.dz,{color:e,accent:n,scale:.85+.15*s});else if(t==="claw")this.fx.slash(c,o.dx,o.dz,{color:e,claw:!0,mirrored:h,scale:1.32});else if(t==="stab"){let u=Math.min(.35,o.dist*.2);this.fx.stab(new C(c.x-o.dx*u,c.y,c.z-o.dz*u),o.dx,o.dz,{color:e})}else t==="slash"&&this.fx.slash(c,o.dx,o.dz,{color:e,mirrored:h,scale:1.22*s});this.fx.impact(c,{color:e,scale:(t==="blow"?1.35:1)*s,alpha:r?1:Ra}),r||this._slivers(c,o,e,n,s),(r||t==="blow"||s>1.2)&&this.fx.ripple(c,{color:r?n:e,scale:s}),this.view.shake((r?.065:.045)*s**2)}_slivers(t,e,n,s,r=1){this.fx.shards(t,this.fx.screenAngle(e.dx,e.dz),{colors:[s,n],count:3,reach:.7*r})}_land(t,e,{color:n,flash:s},r){this._blow={dx:t.dx,dz:t.dz,weight:e,color:n,flash:s},r?.(),this._blow=null}async _melee(t,e,{style:n,color:s,accent:r,weight:a=1,range:o=1,strikes:l=1,windUp:c=null,stage:h=null,onStrike:u}){let f=!!h&&h.kind!=="support",m="strike",g=Ca[t.animFor(m)]??.5,y=t.position.clone(),d=this._aim(t,e),p=new C(d.dx,0,d.dz),x=o>=2,_=Math.max(0,d.dist-IS[x?2:1]),b=y.clone().addScaledVector(p,_),R=y.clone().addScaledVector(p,x?-.14:-.24),w=c?.7:.35,A=c?-.5:-.3;c?(await this._coil(t,c,{role:m,reach:g*w,aim:d,color:s,accent:r,stage:h}),this._release(t,h,"blowReleased"),R.copy(t.position)):await this._run(mS*a,v=>{let T=le(v);t.position.lerpVectors(y,R,T),t.pose(m,g*w*v),t.lean=A*T,t.stretch(1+.1*T,1-.15*T)});let W=x?.05:.2+_*.16;await this._leap(t,R,b,(gS+_*55)*(x?.7:1)*a,W,v=>{t.pose(m,g*ae(w,.85,v)),t.lean=ae(A,-.5,le(v)),t.stretch(ae(1.1,.95,v),ae(.85,1.1,le(v)))},s);for(let v=0;v<l;v++)v>0&&await this._run(bS*a,T=>{t.pose(m,g*ae(.4,.85,T)),t.lean=ae(.2,-.45,le(T)),t.stretch(1+.05*jt(T),1-.06*jt(T))}),await this._whip(t,m,g,a,x),h?.land(),this._strikeFx({style:n,color:s,accent:r,weight:a,skilled:f},e,d,v),this._land(d,a,{color:s,flash:h?.3:.24},()=>u?.(v)),await this._followThrough(t,m,g,a*(h?1.25:1),v<l-1?.45:1);await this._leap(t,b,y,vS*(x?.7:1),x?.04:.17,v=>{t.walk(v*.8),t.lean=-.18*jt(v);let T=Zt(v,.8,1);t.stretch(1+.09*T,1-.1*T)}),t.position.copy(y)}_whip(t,e,n,s,r=!1){return this._run(yS*s,a=>{let o=Aa(a);t.pose(e,n*ae(.85,1.02,a)),t.lean=ae(-.5,r?.62:.55,o),t.stretch(ae(.95,r?1.12:1.08,o),ae(1.1,.9,o))})}async _followThrough(t,e,n,s,r=1){await this._run(_S*s*r,()=>t.pose(e,n*1.02)),await this._run(xS*s*r,a=>{t.pose(e,ae(n*1.02,1,a*r));let o=Ms(a,.9,2.6);t.lean=.55*o,t.stretch(1+.08*o,1-.1*o)})}_windUp(t,e,n){if(!e)return this._run(t,n);let s=Wl[e.kind];return this._run(s,r=>{e.charge(r,r*s/1e3),n(kS(r),r)})}async _coil(t,e,{role:n,reach:s,aim:r,color:a,accent:o,stage:l}){let c=t.position.clone(),h=t.facingYaw,{at:u,glint:f}=Im[e],m=Wl[l.kind],g=0,y=!1;this.fx.dust(c,.9),await this._run(m,d=>{let p=u(d);t.position.set(c.x+r.dx*p.step-r.dz*p.side,c.y,c.z+r.dz*p.step+r.dx*p.side),t.setFacing(h+p.turn*Math.PI*2),t.pose(n,s*p.draw),t.lift=p.lift,t.lean=p.lean,t.sway=p.sway,t.stretch(p.wide,p.tall),this._shiver(t,.02*Zt(d,.8,.9),d),l.charge(d,d*m/1e3),d>(g+1)*.2&&g<3&&(g++,this._afterimage(t,a,.22)),d>.78&&!y&&(y=!0,this.fx.glint(this._scratch.set(r.dx*f,0,r.dz*f).add(t.position).clone(),{color:o}))}),t.setFacing(h)}_strain(t,e,n){let s=Zt(e,0,.35)*(1-Aa(Zt(e,.88,1)));t.lift=s*(n+.05*Math.sin(e*9)),this._shiver(t,.018*s*e,e)}_shiver(t,e,n){t.nudge(e*Math.sin(n*190),e*Math.cos(n*230))}async _shoot(t,e,n,s,r,a,o=null){let l=this._aim(t,e),c=t.position.clone(),{color:h,accent:u}=n,f=o?.kind==="skill",m=o?.kind==="spell",g=t.animFor(s),y=Ca[g]??.5,d=g==="shoot"&&!n.drive?-.42:.55,p=n.arc||g!=="shoot"?-.45:-.2;f?await this._coil(t,n.windUp,{role:s,reach:y,aim:l,color:h,accent:u,stage:o}):await this._windUp(r*y*Dm,o,(w,A)=>{t.pose(s,y*w);let W=le(w),v=d>0?Aa(Zt(w,.82,1)):0;t.lean=ae(p*W,d,v),t.stretch(1-.04*W+.1*v,1+.06*W-.14*v),o&&this._strain(t,A,.14)}),o&&this._release(t,o,m?"spellReleased":n.role&&"shotReleased");let x=t.position.clone(),_=this._scratch.set(l.dx*.35,0,l.dz*.35).add(x).clone(),b=this.fx.projectile(n.projectile||"orb",_,l.to,{...n,scale:m?1.6:f?1.25:1,comet:[h,u],glow:o?1:.75,onMove:o?.fly});d<0&&this.fx.dust(t.position,.8);let R=this._run(r*(1-y)+120,w=>{t.position.lerpVectors(x,c,le(w)),t.pose(s,ae(y,1,w));let A=Ms(w,1.1,3.2);t.lean=d*A,t.stretch(1+.07*A,1-.09*A),d<0&&t.nudge(-l.dx*.16*A,-l.dz*.16*A)});if(await b,o?.land(),this.fx.impact(l.to,{color:h,scale:m?1.7:f?1.2:1.1,alpha:o?1:Ra}),f)this.fx.lightBlow(n.style??"stab",this._posOf(e),l.dx,l.dz,{color:h,accent:u}),this.fx.ripple(l.to,{color:u,scale:1.2});else if(m){this.fx.ripple(l.to,{color:u,scale:1.7});for(let w of[h,u])this.fx.burst(l.to,{color:w,count:5,spread:1.1});this.fx.shards(this._posOf(e),this.fx.screenAngle(l.dx,l.dz),{colors:[h,u],count:6})}else o||this._slivers(this._posOf(e),l,h,u);n.bubbles&&(this.fx.burst(l.to,{color:h,count:7,sprite:"bubble"}),this.fx.ripple(l.to,{color:h})),this.view.shake(m||f?.07:.03),this._land(l,m||f?1.1:.8,{color:h,flash:o?.3:.24},a),await R}async _cast(t,e,n,s=null){let r=Ca[t.animFor("cast")]??.5;await this._windUp($l*r*Dm,s,o=>{t.pose("cast",r*o);let l=le(o),c=Aa(Zt(o,.84,1));t.lift=ae(.3*l+.02*Math.sin(o*20),0,c),t.lean=ae(-.2*l,.3,c),t.stretch(ae(1-.06*l,1.16,c),ae(1+.1*l,.82,c))}),t.lift=0,s&&this._release(t,s,s.kind==="spell"&&"spellReleased"),this.fx.ripple(t.position,{color:e,scale:.8}),this.view.shake(.03);let a=n();await this._run($l*(1-r)*(s?.kind==="support"?MS:1),o=>{t.pose("cast",ae(r,1,o));let l=Ms(o,1.2,3.4);t.lean=.3*l,t.stretch(1+.16*l,1-.18*l)}),await a}async _gather(t,e){let n=Ca[t.animFor("cast")]??.5;await this._windUp(0,e,(s,r)=>{t.pose("cast",n*s),this._strain(t,r,.14)}),this._release(t,e,"spellReleased")}_release(t,e,n){t.lift=0,t.nudge(0,0),e.release(),n&&this.bus.emit(n,{})}_stageFor(t,e,n){if(this.tween.timeScale>wS)return null;let s=new C;if(e){let r=this._aim(t,e);(n.kind==="strike"||n.kind==="bolt")&&s.set(r.dx*.35,0,r.dz*.35)}return this.spells.begin({kind:n.stage,caster:t.position,target:e?this._posOf(e):t.position,hands:s,up:n.kind==="holy"?1.5:.7,color:n.color,accent:n.accent})}async animateMove(t,e){let n=this.figures.get(t.id);if(!n||e.length<2)return;this.updateBorders(t.id);let s=e.map(c=>this.view.worldPos(c.x,c.y)),r=e.length-1,a=(this.state.settings.moveDurationMs||300)*r;n.stretch(1,1),n.lean=0;let o=0,l=s[0].clone();await this._perform(n,()=>this._run(a,c=>{let h=Math.min(r-1e-6,c*r),u=Math.floor(h),f=s[u],m=s[u+1];n.position.lerpVectors(f,m,h-u),n.setFacing(Math.atan2(m.x-f.x,m.z-f.z));let g=n.walk(h);g<o&&this.bus.emit("footstep",{unit:t}),o=g,n.lift=jt(g)*.06*Er(3*Math.min(h,r-h)),this.cameraFollow?.(n.position,n.position.distanceTo(l)),l.copy(n.position)},OS(r))),n.position.copy(s[r]),this.updateBorders()}animateReturn(t){let e=this.figures.get(t.id);if(!e)return;let n=e.position.clone(),s=this.view.worldPos(t.x,t.y);this.syncFacing(t),this.updateBorders(),this._perform(e,()=>this._run(160,r=>e.position.lerpVectors(n,s,le(r))))}async animateAttack(t,e,n,s){let r=this.figures.get(t.id);if(!r)return;let a=Ea(t.class),o=t.range??1,l=Math.max(1,n?.length||1);await this._perform(r,async()=>{if(o>2){let c=Lm[r.animFor("attack")];for(let h=0;h<l;h++)await this._shoot(r,e,a,"attack",c,()=>s?.(h))}else await this._melee(r,e,{...a,range:o,strikes:l,onStrike:s})})}async animateSkill(t,e,n,s){let r=this.figures.get(t.id);if(!r){s?.();return}let a=Ll(n,t.class),o=Ea(t.class),l=!e||e.x===t.x&&e.y===t.y,c=this._stageFor(r,l?null:e,a),h=this.fx.shine;c&&(this.fx.shine=c.shine);try{await this._perform(r,()=>this._playSkill(r,t,e,{skill:n,look:a,basic:o,onSelf:l,stage:c,onHit:s}))}finally{this.fx.shine=h,c?.end()}}async _playSkill(t,e,n,{skill:s,look:r,basic:a,onSelf:o,stage:l,onHit:c}){let h=[r.color,r.accent],u=()=>{c?.(),r.stage==="support"&&this._mark(n,r,!0),r.steal&&l&&this.fx.stream(this._posOf(n),t.position,h)};if(r.kind==="strike"&&!o){let m=l&&r.windUp;l&&!m?await this._gather(t,l):this.fx.rise(t.position,{color:r.color,count:6,duration:l?Wl[l.kind]:320}),await this._melee(t,n,{style:r.style||a.style,color:r.color,accent:r.accent,weight:a.weight*1.15,range:Math.min(2,e.range??1),windUp:m,stage:l,onStrike:u});return}if(r.windUp||this.fx.sigil(t.position.clone(),(l?Wl[l.kind]:$l)+200,r.color),r.kind==="bolt"&&!o){let m=r.role||"cast";await this._shoot(t,n,r,m,r.role?Lm[t.animFor(m)]:$l,u,l),l&&(r.steal||r.stage==="support")&&await this._run(Um,()=>{});return}o||this._aim(t,n);let f=!o&&s?.target==="ally";await this._cast(t,r.color,async()=>{f&&l&&await this.fx.stream(t.position,this._posOf(n),h),l?.land();for(let m of f?[e,n]:[o?e:n])r.kind==="holy"&&!r.heal&&this.fx.pillar(this._posOf(m),{color:r.color}),r.stage==="support"?this._mark(m,r):this.fx.rise(this._posOf(m),{color:r.accent,count:9});c?.(),l&&await this._run(Um,()=>{})},l)}_mark(t,e,n=!1){let s=this._posOf(t),r=[e.color,e.accent];n?this.fx.afflict(s,r):e.heal?this.fx.mend(s,r):this.fx.empower(s,r);let a=this.figures.get(t.id);a&&this._run(km,o=>{a.dying||a.tint(e.color,.18*jt(o))}).then(()=>{!a.busy&&!a.dying&&this._rest(a)})}animateDeath(t){let e=this.figures.get(t.id);if(!e)return this.updateBorders(),this.updatePointer(),Promise.resolve();let n=this.state.getUnitById(t.id);if(!n||n.hp>0)return Promise.resolve();let s=this._blow??{dx:0,dz:0,weight:1};e.dying=!0,e.busy++,e.outline(0,0),e.idle(0),e.sway=0;let r=!1;return this._run(AS,a=>{let o=Zt(a,0,.5);e.pose("death",a),e.nudge(s.dx*.4*le(o),s.dz*.4*le(o)),e.lift=jt(o)*.34;let l=a<.5?0:Ms(Zt(a,.5,1),1.4,4);e.stretch(1+.16*l,1-.2*l+.08*jt(o)),e.lean=-.3*jt(o),e.tint(s.color??16777215,Math.max(0,.4-a*2.5)),!r&&a>=.5&&(r=!0,this.fx.dust(e.position,1.4),this.view.shake(.05))}).then(()=>this._run(RS,a=>{e.grey=a,e.opacity=1-a})).then(()=>{this.removeUnit(t),this.updatePointer()})}animateDamageFlinch(t,e){let n=this.figures.get(t.id);if(!n||n.dying)return;let s=this._blow,r=Math.min(1.2,.5+e*1.5)*(s?.weight??.8),a=new C().setFromMatrixColumn(this.view.camera.matrixWorld,0),o=s?s.dx*a.x+s.dz*a.z:Math.random()-.5;this._perform(n,()=>this._run(SS,l=>{if(n.dying)return;let c=s?.3*r*(l<.16?le(l/.16):1-le(Zt(l,.3,1))):0,h=Ms(l,1.8,3.6);n.nudge((s?.dx??0)*c,(s?.dz??0)*c),n.lift=jt(Zt(l,0,.5))*.14*r,n.sway=(Math.abs(o)>.2?Math.sign(o):o*2)*.55*r*h,n.stretch(1+.16*r*h,1-.18*r*h),l<.18?n.tint(s?.color??16734826,s?.flash??.3):n.tint(13639728,.45*Math.min(1,r)*(1-l))}))}animateDodge(t){if(t.busy||t.dying)return;let e=new C().setFromMatrixColumn(this.view.camera.matrixWorld,0),n=!1;this._perform(t,()=>this._run(TS,s=>{let r=s<.35?le(s/.35):1-le(Zt(s,.5,1));t.nudge(e.x*r*.42,e.z*r*.42),t.sway=r*.35,t.lift=jt(Zt(s,0,.5))*.12,t.stretch(1+.05*r,1-.08*r),!n&&s>.08&&(n=!0,this._afterimage(t,14674687,.6))}))}animateKnockback(t,e){let n=this.figures.get(t.id);if(!n)return;let s=n.position.clone(),r=this.view.worldPos(e.gx,e.gy);this.updateBorders(),this._perform(n,()=>this._run(ES,a=>{n.position.lerpVectors(s,r,le(a))}).then(()=>{n.position.copy(r),this.fx.dust(r,1.2)}))}animatePulse(t){let e=this.figures.get(t.id);!e||e.dying||(this.fx.ripple(e.position,{color:16762911}),this._perform(e,()=>this._run(km,n=>this._hop(e,n,.42))))}_hop(t,e,n){let s=jt(Zt(e,0,.22)),r=Zt(e,.18,.68),a=Zt(e,.68,1),o=e>.68?Ms(a,1.2,3.4):0;return t.lift=jt(r)*n,t.stretch(1+.12*s-.07*jt(r)+.13*o,1-.16*s+.11*jt(r)-.16*o),r}animateLevelUp(t){let e=this.figures.get(t.id);if(!e||e.dying)return;e.level=t.level,this.fx.pillar(e.position,{duration:1e3}),this.fx.rise(e.position,{color:16765471,count:14,duration:900});let n=e.facingYaw;this._perform(e,()=>this._run(1e3,s=>{let r=this._hop(e,s,.75);e.setFacing(n+le(r)*Math.PI*2),r>.2&&e.pose("cast",Math.min(.85,r)),e.tint(16762911,.3*jt(s))}).then(()=>e.setFacing(n)))}};var Bm=.82,od=.93,ql={move:{glow:3381759,square:6730751},attack:{glow:11543074,square:14698568},skill:{glow:8926122,square:11563224},placement:{glow:2271812,square:5953146},facing:{glow:2263244,square:4500223}},NS=16769697,FS=16765503;function BS(){let i=document.createElement("canvas");i.width=i.height=32;let t=i.getContext("2d");t.fillStyle="rgba(255,255,255,0.28)",t.fillRect(0,0,32,32),t.strokeStyle="#fff",t.lineWidth=5;for(let n=-32;n<=32;n+=16)t.beginPath(),t.moveTo(n,36),t.lineTo(n+40,-4),t.stroke();let e=new fi(i);return e.colorSpace=Ae,e}function HS(){let i=document.createElement("canvas");i.width=16,i.height=24;let t=i.getContext("2d"),e=(s,r,a,o,l)=>{t.fillStyle=s,t.fillRect(r,a,o,l)};e("#14162b",1,0,4,24),e("#14162b",4,1,12,12),e("#b98b52",2,1,2,22),e("#ffd23f",5,2,10,5),e("#e2a127",5,7,10,5),e("#fff1b8",5,2,10,1),t.clearRect(13,5,3,4),e("#14162b",12,5,1,4);let n=new fi(i);return n.colorSpace=Ae,n.magFilter=Xe,n}var Yl=class{constructor(t){this.view=t,this.danger=this._layer(1,{color:14694960,opacity:.4,map:BS()}),this.glow=this._layer(od),this.square=this._layer(Bm),this.targetGlow=this._layer(od,{color:ql.attack.glow}),this.targetSquare=this._layer(Bm,{color:ql.attack.square}),this.pointer=this._pointer(),this.rally=this._layer(od,{color:FS,opacity:.42}),this.flag=this._flag(),this.materials=[this.glow,this.square,this.targetGlow,this.targetSquare].map(e=>e.material)}_layer(t,e={}){let n=new ma(t,t);n.rotateX(-Math.PI/2);let s=new gr(n,new di({transparent:!0,depthWrite:!1,...e}),128);return s.count=0,s.frustumCulled=!1,s.raycast=()=>{},this.view.scene.add(s),s}_pointer(){let n=o=>[[-o,-o],[o,-o],[o,o],[-o,o]].map(([l,c])=>new ct(l,c)),s=new _s(n(.49));s.holes.push(new zi(n(.42)));let r=new yr(s);r.rotateX(-Math.PI/2);let a=new ee(r,new di({color:NS,transparent:!0,depthWrite:!1}));return a.visible=!1,a.raycast=()=>{},this.view.scene.add(a),a}_flag(){let t=new dl(new ya({map:HS(),alphaTest:.5,depthTest:!1}));return t.renderOrder=7,t.center.set(.16,0),t.scale.set(.8,1.2,1),t.visible=!1,t.raycast=()=>{},this.view.scene.add(t),t}_fill(t,e,n){let s=new C,r=new me;t.instanceMatrix.count<e.length&&(t.instanceMatrix=new Qe(new Float32Array(e.length*2*16),16)),t.count=e.length,e.forEach(({gx:a,gy:o},l)=>{this.view.worldPos(a,o,s),t.setMatrixAt(l,r.makeTranslation(s.x,s.y+n,s.z))}),t.instanceMatrix.needsUpdate=!0}_changed(){this.view.pulseMaterials=this.glow.count+this.targetGlow.count?this.materials:[],this.view.requestRender()}clear(){this.glow.count=this.square.count=this.targetGlow.count=this.targetSquare.count=0,this._changed()}show(t,e,n=[]){let s=ql[e]||ql.move;this.glow.material.color.setHex(s.glow),this.square.material.color.setHex(s.square),this._fill(this.glow,t,.01),this._fill(this.square,t,.016),this._fill(this.targetGlow,n,.018),this._fill(this.targetSquare,n,.02),this._changed()}showDanger(t){this._fill(this.danger,t,.007),this._changed()}showRally({spot:t=null,tiles:e=[]}={}){this._fill(this.rally,e,.012),this.flag.visible=!!t,t&&this.view.worldPos(t.gx,t.gy,this.flag.position),this._changed()}point(t){this.pointer.visible=!!t,t&&(this.view.worldPos(t.gx,t.gy,this.pointer.position),this.pointer.position.y+=.024),this.view.requestRender()}};var zS=1.22,VS=11,GS=.75,$S=520;function Hm(i,t){i.classList.remove(t),requestAnimationFrame(()=>i.classList.add(t))}var Kl=class{constructor(t,e,n,s){this.view=t,this.units=e,this.state=n,this.layer=document.createElement("div"),this.layer.id="unit-tags",this.layer.setAttribute("aria-hidden","true"),t.container.appendChild(this.layer),this._tags=new Map,this._anchor=null,this._point=new C,this._up=new C,t.frameHooks.push(()=>this._place()),s.on("unitStatsChanged",({unit:r})=>this._refresh(r)),s.on("levelUp",({unit:r})=>this._refresh(r))}follow(t,e){this._anchor=t!=null&&e?{unitId:t,el:e}:null,this.view.requestRender()}preview(t,e){for(let[n,s]of this._tags){let r=this.state.getUnitById(n),a=n===t&&r;s.el.classList.toggle("previewed",!!a),s.fill.style.transform=`scaleX(${(a?e:r?.hp??0)/Math.max(1,r?.maxHp??1)})`}}_create(t){let e=this.state.getUnitById(t),n=document.createElement("div");n.className=`unit-tag player-${e?.player??1}`,n.innerHTML='<span class="unit-tag-badge"><b></b></span><span class="unit-tag-bar"><i class="loss"></i><i class="fill"></i></span>',this.layer.appendChild(n);let s={el:n,badge:n.querySelector("b"),loss:n.querySelector(".loss"),fill:n.querySelector(".fill"),x:NaN,y:NaN};return this._tags.set(t,s),e&&this._refresh(e),s}_refresh(t){let e=this._tags.get(t?.id);if(!e)return;t.hp<e.hp&&Hm(e.el,"hit"),t.level>e.level&&Hm(e.el,"raised"),e.hp=t.hp,e.level=t.level;let n=`scaleX(${Math.max(0,t.hp)/Math.max(1,t.maxHp)})`;e.fill.style.transform=n,e.loss.style.transform=n,e.badge.textContent=t.level,e.el.classList.toggle("low",t.hp>0&&t.hp<=t.maxHp*.25),e.el.classList.toggle("blessed",!!t.tempBuffs?.length),e.el.classList.toggle("cursed",!!t.tempDebuffs?.length)}_place(){let{camera:t,container:e}=this.view,n=e.clientWidth,s=e.clientHeight,r=this.state.phase==="playing";this.layer.hidden=!r;for(let[a,o]of this._tags){let l=this.units.figures.get(a);(!l||l.dying)&&(o.el.remove(),this._tags.delete(a))}if(r){this._up.setFromMatrixColumn(t.matrixWorld,1);for(let[a,o]of this.units.figures){if(o.dying)continue;let l=this._tags.get(a)??this._create(a),c=this._point.copy(o.position).addScaledVector(this._up,zS),h=Math.max(GS,Math.min(1,VS/c.distanceTo(t.position)));c.project(t);let u=Math.round((c.x*.5+.5)*n*2)/2,f=Math.round((.5-c.y*.5)*s*2)/2;(u!==l.x||f!==l.y||h!==l.scale)&&(l.x=u,l.y=f,l.scale=h,l.el.style.transform=`translate(${u}px, ${f}px) translate(-50%, -100%) scale(${h.toFixed(3)})`)}this._anchor&&this._placeAnchor(n,s)}}_placeAnchor(t,e){let{unitId:n,el:s}=this._anchor,r=this._tags.get(n);if(!r)return;let{offsetWidth:a,offsetHeight:o}=s,l=46,c=10,h=e<$S?82:108,f=r.x+l+a+c<t?r.x+l:r.x-l-a,m=Math.max(c,Math.min(Math.max(h-10,r.y-o*.25),e-o-h));s.style.transform=`translate(${Math.max(c,f).toFixed(0)}px, ${m.toFixed(0)}px)`}};var Zl=class{constructor(t,e,n){this.view=t,this.fx=n,this.byKey=new Map,e.on("powerupSpawned",({gx:s,gy:r,type:a})=>this.add(s,r,a)),e.on("powerupCollected",({gx:s,gy:r})=>this.remove(s,r)),e.on("worldRebuilt",()=>this.clear()),t.frameHooks.push(s=>this._float(s))}_key(t,e){return e*this.view.world.w+t}add(t,e,n){let s=Kf[n];this.remove(t,e);let r=this.view.worldPos(t,e);this.byKey.set(this._key(t,e),{pos:r,phase:t*1.3+e,gem:this.fx.sprite("gem",{color:s}),glow:this.fx.sprite("sigil",{color:s})}),this.fx.pillar(r,{color:s}),this.view.requestRender()}_float(t){for(let{pos:e,phase:n,gem:s,glow:r}of this.byKey.values()){let a=t*.001;s?.set(e.x,e.y,e.z,{up:.55+Math.sin(a*2.4+n)*.07,scale:.85}),r?.set(e.x,e.y+.02,e.z,{flat:!0,roll:a*.7,scale:.32,alpha:.75+.25*Math.sin(a*3+n)})}}remove(t,e){let n=this._key(t,e),s=this.byKey.get(n);s&&(s.gem?.free(),s.glow?.free(),this.fx.burst(s.pos,{count:8}),this.byKey.delete(n),this.view.requestRender())}clear(){for(let{gem:t,glow:e}of this.byKey.values())t?.free(),e?.free();this.byKey.clear()}};var Jl=class{constructor(t){this.view=t,this.layer=document.createElement("div"),this.layer.id="combat-text-layer",t.container.appendChild(this.layer)}_spawn(t,e,n,s,r){let a=document.createElement("div");a.className=n,a.textContent=e,a.style.position="absolute",this.layer.appendChild(a);let o=this.view,l=performance.now(),c=0,h=o.worldPos(0,0),u=new C,f=()=>{t(h),h.addScaledVector(u.setFromMatrixColumn(o.camera.matrixWorld,1),s),h.project(o.camera);let g=o.container.clientWidth,y=o.container.clientHeight;a.style.left=(h.x*.5+.5)*g+"px",a.style.top=(1-(h.y*.5+.5))*y+"px"},m=()=>{c%2===0&&f(),c++,performance.now()-l<r?requestAnimationFrame(m):a.remove()};requestAnimationFrame(m)}showCombat(t,e,n,s,r){let a="combat-text-float "+(s?"miss":"damage")+(r?" "+r:""),o=r==="skill-name"?1.75:1.3;this._spawn(l=>this.view.worldPos(t,e,l),n,a,o,1400)}showLevelUp(t,e,n){let s="combat-text-float "+(n||"levelup");this._spawn(r=>this.view.worldPos(t,e,r),"LEVEL UP!",s,1.5,1500)}};function zm(i,t,e){let n=new Il(i,t.world),s=new uo;s.onFrame=()=>n.setPresentationActive({camera:n._cameraActive,tweens:s.active});let r=new Dl(n,s),a=new Xl(n,t,e,s,r),o=new Yl(n),l=new Kl(n,a,t,e),c=new Zl(n,e,r),h=new Jl(n);return e.on("floatingText",({gx:u,gy:f,text:m,kind:g})=>{let y=g==="miss",d=g==="damage"||g==="miss"?void 0:g;h.showCombat(u,f,m,y,d)}),e.on("levelUp",({unit:u})=>{let f=u.level>=3?"levelup level3":u.level>=2?"levelup level2":"levelup";h.showLevelUp(u.x,u.y,f)}),n.start(),{view:n,tween:s,units:a,highlights:o,tags:l,powerups:c,floatingText:h,animator:a}}var ld=17,WS=12,XS=520,qS={close:1.8,loose:6},YS=400,KS=1.8*1.8,ZS=1,JS=40,jS=-Math.PI*.4,QS=Math.PI*.4,Vm=.004,jl=class{constructor(t,e){this.view=t,this.tween=e,this.camera=t.camera,this.target=new C;let{clientWidth:n,clientHeight:s}=t.container,r=Math.min(n,s)<XS?WS:ld;this.offset=new C(12,38,16).normalize().multiplyScalar(r),this.followEnabled=!0,this._cameraTween=null,this._zoomDir=new C,this._orbitOffset=new C,this._panPlane=new En(new C(0,1,0),0),this._panHit=new C,this._panPrev=new C,this._raycaster=new xr,this._endTarget=new C,this._endPosition=new C,this._camScratch=new C,this._startTarget=new C,this._startPosition=new C,this._lastCenterKey=null;let a=t.world;this.target.copy(t.worldPos(a.w/2|0,a.h/2|0)),this.camera.position.copy(this.target).add(this.offset),this.camera.lookAt(this.target)}disableFollow(){this.followEnabled=!1}_setCameraActive(t){this.view.setPresentationActive({camera:t,tweens:this.tween.active})}_cancelCameraTween(){this._cameraTween&&(this._cameraTween.cancel(),this._cameraTween=null),this._setCameraActive(!1)}_orbitDir(t){return t.copy(this.camera.position).sub(this.target),t.lengthSq()<.01&&t.copy(this.offset),t.normalize()}zoom(t,e=.005){let n=this.camera.position.distanceTo(this.target),s=Math.max(ZS,Math.min(JS,n+t*e));this._orbitDir(this._zoomDir),this.camera.position.copy(this.target).add(this._zoomDir.multiplyScalar(s)),this.camera.lookAt(this.target),this.view.requestRender()}rotate(t,e){this._orbitOffset.copy(this.camera.position).sub(this.target);let n=this._orbitOffset.length();if(n<.001)return;let s=Math.atan2(this._orbitOffset.x,this._orbitOffset.z),r=Math.asin(Math.max(-1,Math.min(1,this._orbitOffset.y/n)));s-=t*Vm,r+=e*Vm,r=Math.max(jS,Math.min(QS,r)),this._orbitOffset.x=n*Math.cos(r)*Math.sin(s),this._orbitOffset.y=n*Math.sin(r),this._orbitOffset.z=n*Math.cos(r)*Math.cos(s),this.camera.position.copy(this.target).add(this._orbitOffset),this.camera.lookAt(this.target),this.view.requestRender()}panFromNdc(t,e,n=1){this._panPlane.setFromNormalAndCoplanarPoint(new C(0,1,0),new C(0,this.target.y,0)),this._raycaster.setFromCamera(new ct(t.x,t.y),this.camera),this._raycaster.ray.intersectPlane(this._panPlane,this._panPrev),this._raycaster.setFromCamera(new ct(e.x,e.y),this.camera),this._raycaster.ray.intersectPlane(this._panPlane,this._panHit);let s=this._panPrev.sub(this._panHit).multiplyScalar(n);this.target.add(s),this.camera.position.add(s),this.camera.lookAt(this.target),this.view.requestRender()}follow(t,e,n="loose"){if(!this.followEnabled||this._cameraTween)return;let s=this.camera.position.distanceTo(this.target);s<.1&&(s=ld),this._orbitDir(this._zoomDir),this.target.lerp(t,1-Math.exp(-e/qS[n])),this._camScratch.copy(this._zoomDir).multiplyScalar(s),this.camera.position.copy(this.target).add(this._camScratch),this.camera.lookAt(this.target)}centerOn(t,e,n=!1){let s=`${t},${e}`;if(this.view.worldPos(t,e,this._endTarget),this.target.distanceToSquared(this._endTarget)<KS&&this._lastCenterKey===s&&!this._cameraTween)return;this._lastCenterKey=s,this.followEnabled=!0;let a=this.camera.position.distanceTo(this.target);if(a<.1&&(a=ld),this._orbitDir(this._zoomDir),this._endPosition.copy(this._endTarget).add(this._camScratch.copy(this._zoomDir).multiplyScalar(a)),n){this._cancelCameraTween(),this.target.copy(this._endTarget),this.camera.position.copy(this._endPosition),this.camera.lookAt(this.target),this.view.markDirty();return}this._cancelCameraTween(),this._startTarget.copy(this.target),this._startPosition.copy(this.camera.position),this._setCameraActive(!0),this.view.requestRender(),this._cameraTween=this.tween.add({duration:YS,ease:o=>o*(2-o),onUpdate:o=>{this.target.lerpVectors(this._startTarget,this._endTarget,o),this.camera.position.lerpVectors(this._startPosition,this._endPosition,o),this.camera.lookAt(this.target),this.view.markDirty()},onComplete:()=>{this._cameraTween=null,this._setCameraActive(!1),this.view.markDirty()}})}};function hn(i,t,e){let n=i.getBoundingClientRect();return{x:(t-n.left)/n.width*2-1,y:-((e-n.top)/n.height)*2+1}}function tT(i,t){return t.object.userData.boardGround?sh(i,t.point):null}var eT=(.35+.35*.35)/2+.35/2;function Ql(i){let t=new xr,e=new ct,n=new En(new C(0,1,0),-eT),s=new C;return function(a,o){if(e.set(a,o),t.setFromCamera(e,i.camera),t.ray.intersectPlane(n,s)){let h=sh(i.world,s);if(h)return h}let l=t.intersectObjects(i.tilesGroup.children,!0),c=null;for(let h of l){let u=tT(i.world,h);if(u){if(i.world.path[u.gy][u.gx])return u;c||(c=u)}}return c}}var nT=.25,iT=.03,tc=.5,Gm=.35,ec=.8,$m=new Set(["arcaneBolt","feast","pierce","snipe","berserk","drain","shuriken","chokuto","bite","execute","judgement","exorcise","ambush","powerShot","concoct","bloodSuck","gnaw","malediction"]),Wm=new Set(["chakra","sacrifice"]),nc=new Set(["brave","focus","bloodlust","iaido","howl","mantra","sanctuary","windWalk","forge","fortify","warCry","foresight","overheal","rapid","vodoo"]),ic=new Set(["impale","poison","gaze","debilitate","bash","infect","skewer"]),sc=new Set(["dominate","manaDrain","weaken","cripple","hex","blind","raid"]),rc=new Set(["reanimate"]);function ge(i,t,e,n){return Math.abs(i-e)+Math.abs(t-n)}function Rr(i){return i.settings.maxTurns-i.turnCount}function Ss(i){return i.turnCount<i.settings.maxTurns/2}function vn(i){return i.maxHp>0?i.hp/i.maxHp:1}function cd(i){return i.maxHp>0&&vn(i)<iT}function pi(i){return i.maxHp>0&&vn(i)<nT}function Zn(i,t){return i.units.filter(e=>e.hp>0&&e.player!==t.player)}function Cr(i,t){return i.units.filter(e=>e.hp>0&&e.player===t.player&&e.id!==t.id)}function Ia(i,t=null){let e=new Set;for(let n of i.units)n.hp<=0||n.id===t||e.add(i.tileKey(n.x,n.y));return e}function Ts(i,t){let{world:e}=i,n=He(t),s=bi(e,t.x,t.y,n,i.units,t),r=Ia(i,t.id),a=[];return s.forEach((o,l)=>{o===0||r.has(l)||a.push({gx:l%e.w,gy:l/e.w|0,dist:o})}),a}function hd(i,t,{skipSkills:e=!1}={}){let n=t.range!=null?t.range:1;if(e)return n;let s=rn(i,t).filter(a=>!a.disabled&&t.mp>=a.cost&&a.target==="enemy"),r=s.length?Math.max(...s.map(a=>a.range||0)):0;return Math.max(n,r)}function Xm(i,t,e){return e?!1:i.level>=2&&t>=2}function ac(i,t){let e=Qt(i,"str")*.7+Qt(i,"dex")*.2+Qt(i,"int")*.1-(Qt(t,"vit")*.3+Qt(t,"luk")*.2);return Math.max(1,Math.floor(e))}function mi(i,t){return Math.min(1,Qt(i,"dex")/lh(t))}function Gi(i,t,e){return Ti({x:i,y:t},e)}function sT(i,t){let e=ac(i,t);return Dn(i)&&(e*=2),e*Ti(i,t)}function rT(i,t){return sT(i,t)>=t.hp}function ud(i,t){return rT(i,t)&&mi(i,t)>=ec}function La(i,t,e,n,s){let r=[];for(let a of n){let o=ge(t,e,a.x,a.y);o>0&&o<=s&&Ce(i,t,e,a.x,a.y)&&r.push({target:a,dist:o})}return r}function qm(i,t,e,n){let s=new Map;for(let r of t){let a=r.gy*i.w+r.gx;s.set(a,La(i,r.gx,r.gy,e,n))}return s}function Ym(i,t,e){let n=Zn(i,t),s=hd(i,t,e);return[{gx:t.x,gy:t.y},...Ts(i,t)].some(r=>La(i.world,r.gx,r.gy,n,s).length>0)}function oc(i,t,e){if(!i||i.length<=1)return null;for(let n=i.length-1;n>=1;n--){let s=i[n];if(t.has(s.y*e.w+s.x))return{gx:s.x,gy:s.y}}return null}function Ua(i,t,e,n){if(!i||i.length<=1)return null;let s=Math.min(t,i.length-1);for(let r=s;r>=1;r--){let a=i[r];if(!e.has(a.y*n.w+a.x))return{gx:a.x,gy:a.y}}return null}function dd(i,t){if(!t.length||!i.length)return null;let e=null,n=1/0;for(let s of i){let r=1/0;for(let a of t)r=Math.min(r,ge(s.gx,s.gy,a.gx,a.gy));r<n&&(n=r,e=s)}return e}function lc(i,t,e,n,s=null){let r=0;for(let a of n){let o=ge(t,e,a.x,a.y);if(o===0)continue;let l=a.range!=null?a.range:1;if(o<=l&&Ce(i,t,e,a.x,a.y)){let h=s?Ti(a,{x:t,y:e,facing:s}):1;r+=2*h;continue}let c=l+Math.max(1,He(a));o<=c&&(r+=1)}return r}function cc(i,t,e,n=null){if(!t.length)return null;if(!e.length)return t[0];let s=null,r=1/0,a=-1;for(let o of t){let l=n?kn(n.x,n.y,o.gx,o.gy)||n.facing:null,c=lc(i,o.gx,o.gy,e,l),h=1/0;for(let u of e)h=Math.min(h,ge(o.gx,o.gy,u.x,u.y));(c<r||c===r&&h>a)&&(r=c,a=h,s=o)}return s}function Km(i,t,e){let{world:n}=i,s=new Set;for(let r of t){let a=r.range!=null?r.range:1;for(let o of e){let l=ge(r.x,r.y,o.x,o.y);if(l>0&&l<=a&&Ce(n,r.x,r.y,o.x,o.y)){s.add(r.id);break}}}return s}function Zm(i,t,e,n){if(!i.length)return null;if(!e.length)return i[0];let s=vn(t)>=.6,r=null,a=-1/0;for(let o of i){let l=1/0;for(let u of e)l=Math.min(l,ge(o.gx,o.gy,u.x,u.y));let c=n.length?1/0:999;for(let u of n)c=Math.min(c,ge(o.gx,o.gy,u.x,u.y));let h=s?c<l?l-1e3:l:l-c;h>a&&(a=h,r=o)}return r}function Jm(i,t,e,n){if(!t.length)return null;let s=null,r=-1;for(let a of i){let o=1/0;for(let c of t)o=Math.min(o,ge(a.gx,a.gy,c.x,c.y));let l=!1;for(let c of t){let h=ge(a.gx,a.gy,c.x,c.y);if(h>0&&h<=e&&Ce(n,a.gx,a.gy,c.x,c.y)){l=!0;break}}l&&o>r&&(r=o,s=a)}return s}function jm(i){let t=[];return i.powerups.forEach((e,n)=>{t.push({gx:n%i.world.w,gy:n/i.world.w|0})}),t}function Qm(i,t,e,n){let{world:s}=i;for(let r of n)for(let a of e){let o=a.range!=null?a.range:1,l=ge(a.x,a.y,r.x,r.y);if(l>0&&l<=o&&Ce(s,a.x,a.y,r.x,r.y))return!0}return!1}function Pr(i,t,e){let n=mf(i.world,t.x,t.y,e,i.units,t);return!n||n.path.length<=1?null:n}function Le(i,t,e){return{type:"move",unitId:i.id,toGx:t,toGy:e}}var tg=[{dx:0,dy:1},{dx:0,dy:-1},{dx:1,dy:0},{dx:-1,dy:0}];function fd(i,t){let{world:e}=i;return tg.filter(({dx:n,dy:s})=>{let r=t.x+n,a=t.y+s;return r>=0&&r<e.w&&a>=0&&a<e.h}).map(({dx:n,dy:s})=>({dx:n,dy:s}))}function pd(i,t){let{world:e}=i,n=[];for(let{dx:s,dy:r}of tg){let a=t.x+s,o=t.y+r;if(!(a<0||a>=e.w||o<0||o>=e.h)){if(i.getUnitAtTile(a,o)){n.push({gx:a,gy:o});continue}Ke(e,a,o)&&n.push({gx:a,gy:o})}}return n}function aT(i,t){return pd(i,t).map(({gx:e,gy:n})=>({dx:e-t.x,dy:n-t.y,gx:e,gy:n}))}function oT(i,t,e){let{world:n}=i,s=null,r=1/0,a=3;for(let o of e){if(!o||o.hp<=0)continue;let l=ge(t.x,t.y,o.x,o.y);if(l===0)continue;let c=o.range!=null?o.range:1,h=Ce(n,t.x,t.y,o.x,o.y),u=l<=c&&h?0:h?1:2;u>a||(u<a||l<r)&&(s=o,r=l,a=u)}return s}function lT(i,t,e){if(!e.length||!t)return i.facing;let n=kn(i.x,i.y,t.x,t.y);if(n&&e.some(c=>c.dx===n.dx&&c.dy===n.dy))return n;let s=t.x-i.x,r=t.y-i.y,a=Math.hypot(s,r)||1,o=e[0],l=-1/0;for(let c of e){let h=s/a*c.dx+r/a*c.dy;h>l&&(l=h,o=c)}return o}function cT(i,t,e){let n=aT(i,t).map(({dx:r,dy:a})=>({dx:r,dy:a}));if(n.length||(n=fd(i,t)),!n.length)return t.facing;let s=oT(i,t,e);return s?lT(t,s,n):t.facing}function hT(i,t=null){let e={type:"endTurn",unitId:i.id};return t&&(e.facing=t),e}function Ne(i,t){let e=i.units.filter(n=>n.player!==t.player&&n.hp>0);return hT(t,cT(i,t,e))}function Da(i,t){return{type:"attack",unitId:i.id,targetId:t.id}}function ka(i,t,e){return{type:"skill",unitId:i.id,skillIndex:t,targetId:e?.id??i.id}}function uT(i,t,e){let n=Zn(i,t),s=null,r=0;for(let a of e)for(let{target:o}of La(i.world,a.gx,a.gy,n,t.range??1)){let l=ac(t,o)*mi(t,o)*Gi(a.gx,a.gy,o);l>r&&(s=a,r=l)}return s}function $i(i,t,e,n,s){let{world:r}=i;if(!e.length||!n.length)return null;if(!i.hasAttacked){let c=new Set(e.map(u=>i.tileKey(u.gx,u.gy))),h=uT(i,t,n.filter(u=>c.has(i.tileKey(u.gx,u.gy))));if(h)return Le(t,h.gx,h.gy)}let a=He(t),o=Pr(i,t,e);if(o){let c=Ua(o.path,a,s,r);if(c&&(c.gx!==t.x||c.gy!==t.y))return Le(t,c.gx,c.gy)}let l=dd(n,e);return l&&(l.gx!==t.x||l.gy!==t.y)?Le(t,l.gx,l.gy):null}function eg(i,t,e){let{world:n}=i,s=Ei(n),r=Fs(n,t.player),a=s.filter(l=>!e.has(i.tileKey(l.gx,l.gy))),o=r.filter(l=>!e.has(i.tileKey(l.gx,l.gy)));return{centerTiles:s,enemyBaseTiles:r,centerTargets:a.length?a:s,baseTargets:o.length?o:r}}function md(i,t,e,n,s){let{world:r}=i;if(!n.length||!s.length)return null;let a=He(t),o=new Set;for(let u of i.units)u.hp>0&&o.add(i.tileKey(u.x,u.y));let l=new Set(s.map(u=>i.tileKey(u.gx,u.gy)));function c(u,f){let m=null,g=e;for(let y=-g;y<=g;y++)for(let d=-g;d<=g;d++){if(d===0&&y===0||Math.abs(d)+Math.abs(y)>g)continue;let p=u.x+d,x=u.y+y;if(p<0||p>=r.w||x<0||x>=r.h||!Ke(r,p,x)||!Ce(r,p,x,u.x,u.y)||o.has(i.tileKey(p,x)))continue;let _=es(r,t.x,t.y,p,x,i.units,t),b=_?_.length-1:1/0;_&&_.length>1&&(!f||b<=a)&&(!m||_.length<m.length)&&(m=_)}return m}let h=[];for(let u of n){let f=c(u,!0);f&&h.push({enemy:u,path:f})}if(h.length){let u=h.filter(d=>pi(d.enemy)),f=u.length?u:h;f.sort((d,p)=>u.length?d.enemy.hp-p.enemy.hp||d.path.length-p.path.length:d.path.length-p.path.length||d.enemy.hp-p.enemy.hp);let m=f[0].enemy,g=s.filter(d=>{let p=ge(d.gx,d.gy,m.x,m.y);return p>0&&p<=e&&Ce(r,d.gx,d.gy,m.x,m.y)});if(g.length){g.sort((p,x)=>Gi(x.gx,x.gy,m)-Gi(p.gx,p.gy,m)||(p.dist||0)-(x.dist||0));let d=g[0];if(d.gx!==t.x||d.gy!==t.y)return Le(t,d.gx,d.gy)}let y=oc(f[0].path,l,r);if(y&&(y.gx!==t.x||y.gy!==t.y))return Le(t,y.gx,y.gy)}return null}function ng(i,t,e){if(!e.length)return null;let n=i.units.filter(a=>a.hp>0&&a.player===t);if(!n.length)return e[0];let s=e[0],r=-1;for(let a of e){let o=1/0;for(let l of n)o=Math.min(o,ge(a.gx,a.gy,l.x,l.y));o>r&&(r=o,s=a)}return s}var gd={str:.45,dex:.35,vit:.3,luk:.25,agi:.2,int:.1},dT=.5,fT=.12,ag=4,og=Object.keys(gd);function Ir(i,t){let e=Dn(i)?2:1;return{damage:ac(i,t)*e,chance:mi(i,t),heal:0,selfHeal:0,selfCost:0,status:0,effects:[]}}function Wi(i,t,e,n=ag){let s=ao(e.effectKey),r={damage:0,chance:1,heal:0,selfHeal:0,selfCost:0,status:0,effects:[]};if(!s)return r;let a={...i,mp:i.mp-(e.cost||0)},o=t===i||!t?a:{...t},{effectKey:l}=e,c=(h,u)=>(f,m,g)=>{u(f,{...m,effectKey:l,duration:g}),r.effects.push({on:f===a?i:t,kind:h,stats:m})};return s({u:a,t:o,state:{units:[]},getEff:Qt,statText(){},buff:c("buff",Ns),debuff:c("debuff",ro),damage(h,u,f={}){return f.heal?r[h===a?"selfHeal":"heal"]+=Math.min(u,h.maxHp-h.hp):h===a?r.selfCost+=u:(r.damage+=u,f.spell||(r.chance=mi(i,t))),!0}}),r.status=ig(i,a,n),o!==a&&(r.status+=ig(t,o,n)*(t.player===i.player?1:-1)),r}function lg(i,t,e){let n=Ir(i,t);n.range=i.range??1;for(let s of e){let r=Wi(i,t,s);r.damage*r.chance>n.damage*n.chance&&(n={...r,range:s.range})}return n}function Oa(i,t){return Dn(t)?[]:rn(i,t).map((e,n)=>({...e,index:n})).filter(e=>!e.disabled)}function ig(i,t,e){let n=i.int>i.str?dT:gd.int,s=o=>o==="int"?n:gd[o],r=0;for(let o of og)r+=(t[o]-i[o])*s(o)*Math.min(ag,e);r+=t.hp-i.hp+(t.mp-i.mp)*fT;let a=o=>rg(t[o],s,e,i)-rg(i[o],s,e,i);return r+=a("tempBuffs")-a("tempDebuffs"),r+=sg(t.tempBuffs,i)-sg(i.tempBuffs,i),r}function sg(i=[],t){let e=i.reduce((n,s)=>n+(s.heal||0)*Math.max(0,s.duration-1),0);return Math.min(t.maxHp-t.hp,e)}function rg(i=[],t,e,n){let s=0;for(let r of i){let a=r.poison||0;for(let o of og)a+=Math.min(r[o]||0,Math.max(8,n[o]))*t(o);s+=a*Math.min(Math.max(0,r.duration-1),e)}return s}var yd={[Xr]:{label:"From behind",tone:"good"},[oh]:{label:"From the side",tone:"good"},[ah]:{label:"Head on",tone:"bad"}};function cg(i,t,e,n=null){let s=n?Wi(t,e,n):Ir(t,e),a=e.player!==t.player&&s.damage>0?Ti(t,e):1,o=s.damage>0?Math.max(1,Math.round(s.damage*a)):0,l=Math.round(e===t?s.selfHeal-s.selfCost:s.heal),c=Math.max(0,Math.min(e.maxHp,e.hp-o+Math.max(0,l))),h=[];return yd[a]&&h.push({...yd[a],label:`${yd[a].label} ${a>1?"+":"\u2212"}${Math.abs(Math.round((a-1)*100))}%`}),!n&&Dn(t)&&h.push({label:"Strikes twice",tone:"good"}),o>0&&s.selfHeal>0&&h.push({label:`Heals you ${Math.round(s.selfHeal)}`,tone:"good"}),s.selfCost>0&&e!==t&&h.push({label:`Costs you ${s.selfCost} HP`,tone:"bad"}),{targetId:e.id,verb:n?`Use ${n.name}`:"Attack",title:n?n.name:"Attack",targetName:e===t?"yourself":e.name,damage:o,heal:l,hit:o>0?Math.round(Math.min(1,s.chance*(n?.type==="spell"?1:a))*100):null,hp:e.hp,hpAfter:c,defeats:o>=e.hp,description:n&&!o&&!l?n.description:"",cost:n?n.hpCost?`${n.hpCost} HP`:`${n.cost||0} MP`:"",notes:h}}var hg=5,pT=.004;function ug(i){for(;i>Math.PI;)i-=2*Math.PI;for(;i<-Math.PI;)i+=2*Math.PI;return i}function dg(i,t,e,n){if(!n.length)return i.facing;let s=kn(i.x,i.y,t,e);return s&&n.some(r=>r.dx===s.dx&&r.dy===s.dy)?s:mT(null,i,t,e,n)}function mT(i,t,e,n,s){if(!s.length)return t.facing;let r;if(i){let l=i.worldPos(t.x,t.y),c=i.worldPos(e,n),h=c.x-l.x,u=c.z-l.z;r=h*h+u*u>1e-6?Math.atan2(h,u):Math.atan2(t.facing.dx,t.facing.dy)}else{let l=e-t.x,c=n-t.y;r=l!==0||c!==0?Math.atan2(l,c):Math.atan2(t.facing.dx,t.facing.dy)}let a=s[0],o=Math.abs(ug(r-Math.atan2(a.dx,a.dy)));for(let l=1;l<s.length;l++){let c=s[l],h=Math.abs(ug(r-Math.atan2(c.dx,c.dy)));h<o&&(o=h,a=c)}return a}var hc=class{constructor({view:t,state:e,controller:n,camera:s,highlights:r,bus:a,dispatch:o,units:l,rally:c,choosesFacing:h=()=>!1}){this.view=t,this.state=e,this.controller=n,this.dispatch=o||(u=>n.dispatch(u)),this.camera=s,this.highlights=r,this.units=l,this.rally=c,this.choosesFacing=h,this.bus=a,this.container=t.container,this.pickTile=Ql(t),this.selectedUnitId=null,this.mode="move",this.skillIndex=-1,this.rangeKeys=new Set,this.targets=new Map,this.focused=null,this.cursor=null,this._hoverFrame=null,this._allowedFacings=[],this.busy=!1,this.enabled=!0,this._isPanning=!1,this._isRotating=!1,this._ctrlOnDown=!1,this._prevNdc=null,this._downPixel={x:0,y:0},this._isTouch=!1,this._pinchDist=null,this._pinchAngle=null,this._bind(),this._subscribe()}_key(t,e){return e*this.state.world.w+t}_subscribe(){let t=()=>this.onTurnRefreshed();this.bus.on("turnChanged",()=>{this._exitFacingMode(),t()}),this.bus.on("playingStarted",t),this.bus.on("actionResolved",t),this.bus.on("rallyChanged",()=>{(this.mode==="rally"?!this.rally.plan:this.rally.controls())&&t()}),this.bus.on("turnEndRequested",()=>{this.state.phase!=="playing"||!this.state.isHumanTurn()||this._finishTurn()})}onTurnRefreshed(){if(this.mode==="facing")return;this.clearSelection();let t=this._activeHumanUnit();t&&this.selectUnitForMove(t)}selectUnitForMove(t){this._begin(t,"move");let{world:e}=this.state,n=[];this.state.hasMoved||bi(e,t.x,t.y,He(t),this.state.units,t).forEach((r,a)=>{r!==0&&(n.push({gx:a%e.w,gy:a/e.w|0}),this.rangeKeys.add(a))}),this.state.hasAttacked||this._addTargets(this._enemiesInReach(t)),this.highlights.show(n,"move",this._targetTiles()),this._emitSelection()}enterAttackMode(){let t=this._activeHumanUnit();if(!t||this.state.hasAttacked)return;this._begin(t,"attack");let{world:e}=this.state,n=[];Os(e,t.x,t.y,t.range??1).forEach((s,r)=>{let a=r%e.w,o=r/e.w|0;Ce(e,t.x,t.y,a,o)&&(n.push({gx:a,gy:o}),this.rangeKeys.add(r))}),this._addTargets(this._enemiesInReach(t)),this.highlights.show(n,"attack",this._targetTiles()),this._emitSelection()}enterSkillMode(t){let e=this._activeHumanUnit();if(!e||this.state.hasAttacked)return;let n=rn(this.state,e)[t];if(!n||n.disabled)return;this._begin(e,"skill",t);let s=Yr(this.state,e,n);this._addTargets(s.map(r=>r.targetUnit??e)),this.rangeKeys=new Set(this.targets.keys()),this.highlights.show(Uf(this.state,e,n),"skill"),this._emitSelection(),n.target==="self"&&this.focusTarget(e)}enterRallyMode(){let t=this._activeHumanUnit();!t||this.busy||this.mode==="facing"||(this._begin(t,"rally"),this.highlights.clear(),this.rally.begin(t.player),this._emitSelection())}_begin(t,e,n=-1){this.selectedUnitId=t.id,this.mode=e,this.skillIndex=n,this.rangeKeys=new Set,this.targets=new Map,this.focusTarget(null),e!=="rally"&&this.rally.cancelPlan(),this._closeTappedCard()}_addTargets(t){for(let e of t)this.targets.set(this._key(e.x,e.y),e)}_targetTiles(){return[...this.targets.values()].map(t=>({gx:t.x,gy:t.y}))}_enemiesInReach(t){let{world:e}=this.state;return this.state.getLivingUnits().filter(n=>n.player!==t.player&&Math.abs(n.x-t.x)+Math.abs(n.y-t.y)<=(t.range??1)&&Ce(e,t.x,t.y,n.x,n.y))}focusTarget(t){if((this.focused?.id??null)===(t?.id??null))return;this.focused=t;let e=t&&this._activeHumanUnit(),n=e&&this.mode==="skill"?rn(this.state,e)[this.skillIndex]:null;this.bus.emit("actionPreview",{preview:e?cg(this.state,e,t,n):null})}async commitFocused(){let t=this._activeHumanUnit(),e=this.focused;if(!t||!e||this.busy||this.state.hasAttacked)return;let{mode:n,skillIndex:s}=this;this.focusTarget(null),n==="skill"?await this._dispatch({type:"skill",unitId:t.id,targetId:e===t?null:e.id,skillIndex:s}):await this._dispatch({type:"attack",unitId:t.id,targetId:e.id})}cancel(){let t=this._activeHumanUnit();return this.focused&&this.mode==="move"?(this.focusTarget(null),!0):!t||!["attack","skill","rally"].includes(this.mode)?!1:(this.selectUnitForMove(t),!0)}async undoMove(){let t=this._activeHumanUnit();!t||!this.state.lastMove||this.busy||(this.focusTarget(null),await this._dispatch({type:"undoMove",unitId:t.id}))}endTurn(){!this._activeHumanUnit()||this.mode==="facing"||this.busy||this._finishTurn()}_finishTurn(){let t=this._activeHumanUnit();t&&(this.focusTarget(null),this.choosesFacing()?this.enterFacingMode():this._confirmEndTurn(t,Ne(this.state,t).facing))}enterFacingMode(){let t=this._activeHumanUnit();if(!t)return;this._begin(t,"facing"),this._allowedFacings=fd(this.state,t);let e=pd(this.state,t);if(this.rangeKeys=new Set(e.map(n=>this._key(n.gx,n.gy))),this.highlights.show(e,"facing"),this.units){this.units.setFacingMode(!0),this.units.showFacingArrow(t.id);let n=Ne(this.state,t).facing||t.facing;this._facing=n,this.units.setFacingPreview(t.id,n)}this._emitSelection()}_exitFacingMode(){this.mode==="facing"&&(this.units&&(this.units.hideFacingArrow(),this.units.setFacingMode(!1)),this._allowedFacings=[])}clearSelection(){this._exitFacingMode(),this.selectedUnitId=null,this.mode="move",this.skillIndex=-1,this.rangeKeys=new Set,this.targets=new Map,this.focusTarget(null),this.rally.cancelPlan(),this._closeTappedCard(),this.highlights.clear(),this._emitSelection()}_closeTappedCard(){this.cursor||this.bus.emit("previewUnit",{unit:null})}_activeHumanUnit(){let t=this.state;if(t.phase!=="playing"||!t.isHumanTurn()||this.rally.controls())return null;let e=t.getActiveUnit();return e&&e.hp>0?e:null}_emitSelection(){let t=this.selectedUnitId!=null?this.state.getUnitById(this.selectedUnitId):null;this.bus.emit("selectionChanged",{unit:t,mode:this.mode,skillIndex:this.skillIndex,targets:this.targets.size})}_updateFacingFromPointer(t,e){if(!this._activeHumanUnit()||this.mode!=="facing"||!this._allowedFacings.length)return;let s=hn(this.container,t,e),r=this.pickTile(s.x,s.y);r&&this.turnToward(r.gx,r.gy)}turnToward(t,e){let n=this._activeHumanUnit();!n||this.mode!=="facing"||(this._facing=dg(n,t,e,this._allowedFacings),this.units?.setFacingPreview(n.id,this._facing))}confirmFacing(){let t=this._activeHumanUnit();t&&this.mode==="facing"&&this._confirmEndTurn(t,this._facing)}pointAt(t){if(t?.gx===this.cursor?.gx&&t?.gy===this.cursor?.gy||(this.cursor=t,this.highlights.point(t),!t||this.state.phase!=="playing"||this.busy||this.mode==="facing"))return;let e=this.targets.get(this._key(t.gx,t.gy));e?this.focusTarget(e):this.focused&&!this._isSelfSkill()&&this.focusTarget(null),this.bus.emit("previewUnit",{unit:this._otherUnitAt(t)})}_isSelfSkill(){return this.mode==="skill"&&this.focused?.id===this.selectedUnitId}_otherUnitAt({gx:t,gy:e}){let n=this.state.getUnitAtTile(t,e);return n&&n!==this.state.getActiveUnit()?n:null}async activateTile(t,e){if(this.busy)return;let n=this.state;if(n.phase==="draft"){if(n.gameMode==="online"&&this.controller.currentDraftPlayer!==n.localPlayerNumber)return;let o=n.draft;o&&o.pendingClassKey&&o.placementTiles&&o.placementTiles.some(l=>l.gx===t&&l.gy===e)&&(this.busy=!0,await this.dispatch({type:"draftPlace",gx:t,gy:e}),this.busy=!1);return}if(n.phase!=="playing"||n.gameMode==="cvcpu")return;let s=this._activeHumanUnit();if(this.mode==="facing"&&s){let o=dg(s,t,e,this._allowedFacings);await this._confirmEndTurn(s,o);return}if(this.mode==="rally"){let o=this.rally.plan?.spot;o?.gx===t&&o?.gy===e?this.rally.confirm():this.rally.aim(t,e);return}let r=s&&this.targets.get(this._key(t,e));if(r){this.focused?.id===r.id?await this.commitFocused():this.focusTarget(r);return}if(this.mode==="attack"||this.mode==="skill")return;this.focusTarget(null);let a=this._otherUnitAt({gx:t,gy:e});this.bus.emit("previewUnit",{unit:a}),!(a||!s)&&(t===s.x&&e===s.y?this.selectUnitForMove(s):this.selectedUnitId===s.id&&!n.hasMoved&&this.rangeKeys.has(this._key(t,e))&&await this._dispatch({type:"move",unitId:s.id,toGx:t,toGy:e}))}async _confirmEndTurn(t,e){this.busy=!0,this._exitFacingMode(),this.highlights.clear(),this.rangeKeys=new Set,this.targets=new Map,this.mode="move";try{await this.dispatch({type:"endTurn",unitId:t.id,facing:e||t.facing})}finally{this.busy=!1}}async _dispatch(t){this.busy=!0,this.highlights.clear(),this.rangeKeys=new Set,this.targets=new Map;try{await this.dispatch(t)}finally{this.busy=!1}}_bind(){let t=this.container;t.style.cursor="grab",this._onPointerDown=this._onPointerDown.bind(this),this._onPointerMove=this._onPointerMove.bind(this),this._onPointerUp=this._onPointerUp.bind(this),this._onWheel=this._onWheel.bind(this),this._onTouchStart=this._onTouchStart.bind(this),this._onTouchMove=this._onTouchMove.bind(this),this._onTouchEnd=this._onTouchEnd.bind(this),window.addEventListener("pointerdown",this._onPointerDown),window.addEventListener("pointermove",this._onPointerMove),window.addEventListener("pointerup",this._onPointerUp),window.addEventListener("wheel",this._onWheel,{passive:!1}),t.addEventListener("touchstart",this._onTouchStart,{passive:!1}),t.addEventListener("touchmove",this._onTouchMove,{passive:!1}),t.addEventListener("touchend",this._onTouchEnd,{passive:!1}),t.addEventListener("touchcancel",this._onTouchEnd,{passive:!1})}_isUiTarget(t){let e=t&&(t.nodeType===1?t:t.parentElement);return!!(e&&e.closest("app-root, button, input, select, textarea, a"))}_onPointerDown(t){this.enabled&&t.pointerType!=="touch"&&(this._isUiTarget(t.target)||(this._downPixel={x:t.clientX,y:t.clientY},this._isTouch=!1,this._ctrlOnDown=t.ctrlKey,this._prevNdc=hn(this.container,t.clientX,t.clientY),this.container.style.cursor="grabbing"))}_onPointerMove(t){if(this.enabled&&t.pointerType!=="touch"){if(this.mode==="facing"&&!this._isPanning&&!this._isRotating){this._updateFacingFromPointer(t.clientX,t.clientY);return}this._prevNdc?this._drag(t.clientX,t.clientY,t.ctrlKey):this._hover(t)}}_hover({clientX:t,clientY:e,target:n}){this._isUiTarget(n)||(cancelAnimationFrame(this._hoverFrame),this._hoverFrame=requestAnimationFrame(()=>{let s=hn(this.container,t,e);this.pointAt(this.pickTile(s.x,s.y))}))}_drag(t,e,n){if(this._prevNdc==null)return;let s=t-this._downPixel.x,r=e-this._downPixel.y;if(!this._isPanning&&!this._isRotating&&(Math.abs(s)>hg||Math.abs(r)>hg)&&(n||this._ctrlOnDown?this._isRotating=!0:this._isPanning=!0,this.camera.disableFollow()),this._isRotating)this.camera.rotate(s,r),this._downPixel={x:t,y:e};else if(this._isPanning){let a=hn(this.container,t,e);this.camera.panFromNdc(this._prevNdc,a,(this._isTouch,1)),this._prevNdc=a}}_onPointerUp(t){this.enabled&&t.pointerType!=="touch"&&this._endDrag(t.clientX,t.clientY)}_endDrag(t,e){if(this._prevNdc!=null&&!this._isPanning&&!this._isRotating){let n=hn(this.container,t,e),s=this.pickTile(n.x,n.y);s&&this.activateTile(s.gx,s.gy)}this._prevNdc=null,this._isPanning=!1,this._isRotating=!1,this._ctrlOnDown=!1,this.container.style.cursor="grab"}_onWheel(t){this.enabled&&(this._isUiTarget(t.target)||(t.preventDefault(),this.camera.disableFollow(),this.camera.zoom(t.deltaY)))}_touchCoords(t){return t.touches&&t.touches.length>0?{x:t.touches[0].clientX,y:t.touches[0].clientY}:t.changedTouches&&t.changedTouches.length>0?{x:t.changedTouches[0].clientX,y:t.changedTouches[0].clientY}:{x:0,y:0}}_touchDistance(t){return!t||t.length<2?0:Math.hypot(t[1].clientX-t[0].clientX,t[1].clientY-t[0].clientY)}_touchAngle(t){return Math.atan2(t[1].clientY-t[0].clientY,t[1].clientX-t[0].clientX)}_normalizeAngleDelta(t){for(;t>Math.PI;)t-=2*Math.PI;for(;t<-Math.PI;)t+=2*Math.PI;return t}_beginTwoFingerTouch(t){this._pinchDist=this._touchDistance(t),this._pinchAngle=this._touchAngle(t),this._prevNdc=null,this._isPanning=!1,this._isRotating=!1}_onTouchStart(t){if(!this.enabled||this._isUiTarget(t.target))return;if(t.touches.length===2){this._beginTwoFingerTouch(t.touches);return}if(t.touches.length!==1)return;this._pinchDist=null,this._pinchAngle=null;let e=this._touchCoords(t);this._downPixel={x:e.x,y:e.y},this._isTouch=!0,this._ctrlOnDown=!1,this._prevNdc=hn(this.container,e.x,e.y)}_onTouchMove(t){if(!this.enabled||this._isUiTarget(t.target))return;if(t.touches.length===2){if(t.preventDefault(),this._pinchDist==null){this._beginTwoFingerTouch(t.touches);return}let n=this._touchDistance(t.touches),s=this._touchAngle(t.touches);if(this._pinchDist!=null&&this._pinchDist>0&&(this.camera.disableFollow(),this.camera.zoom(-(n-this._pinchDist),.15)),this._pinchAngle!=null){let r=this._normalizeAngleDelta(s-this._pinchAngle);Math.abs(r)>.001&&(this.camera.disableFollow(),this.camera.rotate(-r/pT,0))}this._pinchDist=n,this._pinchAngle=s;return}if(t.touches.length!==1)return;t.preventDefault();let e=this._touchCoords(t);if(this.mode==="facing"&&!this._isPanning&&!this._isRotating){this._updateFacingFromPointer(e.x,e.y);return}this._drag(e.x,e.y,!1)}_onTouchEnd(t){if(!this.enabled)return;if(t.touches.length===1){this._pinchDist=null,this._pinchAngle=null;let n=t.touches[0];this._downPixel={x:n.clientX,y:n.clientY},this._isTouch=!0,this._prevNdc=hn(this.container,n.clientX,n.clientY);return}if(t.touches.length<2&&(this._pinchDist=null,this._pinchAngle=null),t.touches.length>=1)return;let e=this._touchCoords(t);this._isTouch=!1,this._endDrag(e.x,e.y)}};var gT=99,_d=new WeakMap;function Xi(i,t){_d.has(i)||_d.set(i,new Map);let e=_d.get(i),n=t.map(a=>a.gy*i.w+a.gx).join();if(e.has(n))return e.get(n);let s=new Float64Array(i.w*i.h).fill(1/0),r=t.map(a=>a.gy*i.w+a.gx);for(let a of r)s[a]=0;for(let a=0;a<r.length;a++){let o=r[a],l=o%i.w,c=o/i.w|0;for(let[h,u]of[[l+1,c],[l-1,c],[l,c+1],[l,c-1]]){let f=u*i.w+h;!Ke(i,h,u)||s[f]!==1/0||(s[f]=s[o]+1,r.push(f))}}return e.size>32&&e.clear(),e.set(n,s),s}function Es(i,t,e,n){let s=e[i.tileKey(n.gx,n.gy)];return s===1/0?gT:s/Math.max(1,He(t))}function yT(i,t,e){let{world:n}=i,s=lg(t,e,Oa(i,t).filter(l=>l.target==="enemy")),r=He(t),a=bi(n,t.x,t.y,r,i.units,t),{range:o}=s;return{enemy:t,damage:s.damage*s.chance,strikes(l,c){let h=ge(l,c,t.x,t.y);return h>r+o?!1:h<=o&&Ce(n,l,c,t.x,t.y)?!0:o>1?r>0:[[1,0],[-1,0],[0,1],[0,-1]].some(([u,f])=>Ke(n,l+u,c+f)&&a.has((c+f)*n.w+l+u))}}}var uc=class{constructor(t,e,n){this.state=t,this.unit=e,this.aims=n,this.caution=Ss(t)?n.caution:0,this.enemies=Zn(t,e),this.allies=Cr(t,e),this.moves=Math.max(1,He(e)),this.threats=this.enemies.map(r=>yT(t,r,e));for(let r of this.threats){let a=this.allies.filter(o=>r.strikes(o.x,o.y)).length;r.expected=r.damage/(1+Pe.crowd*a)}let s=Oa(t,e);this.reach=Math.max(e.range??1,...s.filter(r=>r.target==="enemy").map(r=>r.range)),this.supportRange=Math.max(0,...s.filter(r=>r.target==="ally").map(r=>r.range)),this.growth=this._growthField(),this.center=this._centerField(),this._tiles=new Map}_growthField(){let{state:t,unit:e,aims:n}=this;if(e.level>=n.growTo)return null;let s=e.level===1?Ei(t.world):Fs(t.world,e.player);return s.length?Xi(t.world,s):null}_centerField(){let{state:t,aims:e}=this,n=e.holdCenter?Ei(t.world):[];if(!n.length)return null;let s=Rr(t)/Math.max(1,t.getLivingUnits().length);return this.urgency=Math.min(1,Math.max(.08,(3.5-s)/2)),Xi(t.world,n)}levelsUp(t){return!!this.growth&&this.growth[this.state.tileKey(t.gx,t.gy)]===0}danger(t,e=null,n=0){let s=this._tile(t),r=0,a=0;for(let u of s.threats)u.enemy!==e&&(r+=u.expected,a++);let o=Math.max(1,this.unit.hp+n),l=Math.min(1,Math.max(0,(r/o-.6)/.8)),c=Math.max(0,a-1-s.backers),h=Math.min(r,o)*Pe.threat+l*Pe.death+c*Pe.outnumbered;return{expected:r,cost:h*this.caution}}value(t,e=null,n=0){return this._tile(t).base-this.danger(t,e,n).cost}_tile(t){let e=this.state.tileKey(t.gx,t.gy),n=this._tiles.get(e);return n||(n={base:this._baseValue(t,e),threats:this.threats.filter(s=>s.strikes(t.gx,t.gy)),backers:this.allies.filter(s=>this._backs(s,t)).length},this._tiles.set(e,n)),n}_backs(t,e){return ge(t.x,t.y,e.gx,e.gy)<=He(t)+(t.range??1)}_baseValue(t,e){let{state:n,unit:s,growth:r,center:a}=this,o=this.aims.position(t);if(r&&(o+=this.levelsUp(t)?Pe.levelUp:-Pe.approach*Math.min(8,Es(n,s,r,t))),a&&(o+=this.urgency*(a[e]===0?Pe.center:-Pe.center*.25*Math.min(8,Es(n,s,a,t)))),n.powerups.has(e)&&(o+=Pe.powerup),this.enemies.length){let l=Math.min(...this.enemies.map(c=>ge(t.gx,t.gy,c.x,c.y)));o-=Pe.engage*Math.max(0,l-this.reach-this.moves)/this.moves,o+=.05*Math.min(l,this.reach)}if(this.supportRange&&this.allies.length){let l=Math.min(...this.allies.map(c=>ge(t.gx,t.gy,c.x,c.y)));o-=Pe.company*Math.max(0,l-this.supportRange)}return o}};var _T=240,xT=200,dc=class{constructor({state:t,bus:e,dispatch:n,speed:s}){Object.assign(this,{state:t,bus:e,dispatch:n,speed:s}),this.orders=new Map,this.plan=null,this._unitId=null,e.on("playingStarted",()=>this._beginTurn()),e.on("turnChanged",()=>this._beginTurn()),e.on("gameOver",()=>this.reset()),e.on("unitDied",({unit:r})=>{this.orders.get(r.player)?.members.delete(r.id)&&this._membersChanged(r.player)})}controls(){return this._unitId!=null&&this.state.getActiveUnit()?.id===this._unitId}reset(){this.orders.clear(),this.plan=null,this._unitId=null,this._changed()}begin(t){let e=this.orders.get(t),n=new Set(e?.members??this._units(t).map(s=>s.id));this.plan={player:t,spot:e?.spot??null,members:n},this._changed()}aim(t,e){!this.plan||!Ke(this.state.world,t,e)||(this.plan.spot={gx:t,gy:e},this._changed())}confirm(){let{plan:t,state:e}=this;if(!t?.spot||!t.members.size||(this.plan=null,this.orders.set(t.player,{spot:t.spot,members:t.members}),this._finishIfDone(t.player)))return;let n=e.getActiveUnit();this._follows(n)&&!e.hasMoved&&!e.hasAttacked?this._carryOut(n):this._changed()}cancelPlan(){this.plan&&(this.plan=null,this._changed())}toggle(t,e){let n=this.plan?.player===t,s=(n?this.plan:this.orders.get(t))?.members;s&&(s.delete(e)||s.add(e),n?this._changed():this._membersChanged(t))}stop(t){this.orders.delete(t)&&this._changed()}_membersChanged(t){this.orders.get(t).members.size?this._finishIfDone(t)||this._changed():this.stop(t)}_changed(){this.bus.emit("rallyChanged",{})}views(){let{gameMode:t,localPlayerNumber:e}=this.state;return[1,2].filter(n=>t==="online"?n===e:!this.state.isCPUPlayer(n)).filter(n=>this._current(n)).map(n=>this._view(n))}_current(t){return this.plan?.player===t?this.plan:this.orders.get(t)}_view(t){let{spot:e,members:n}=this._current(t),s=e&&this._area({spot:e,members:n}),r=this._units(t).map(a=>({id:a.id,class:a.class,name:a.name,joined:n.has(a.id),arrived:!!s&&n.has(a.id)&&s.holds(a)}));return{player:t,planning:this.plan?.player===t,started:this.orders.has(t),spot:e,tiles:s?.tiles??[],units:r}}_units(t){return this.state.getLivingUnitsForPlayer(t)}_follows(t){return!!t&&t.hp>0&&this.state.isHumanTurn()&&!!this.orders.get(t.player)?.members.has(t.id)}_beginTurn(){this._unitId=null;let t=this.state.getActiveUnit();this._follows(t)&&!this._finishIfDone(t.player)&&this._carryOut(t)}async _carryOut(t){let{player:e}=t,n=this.state.turnCount,s={...this.orders.get(e)},r=()=>this.controls()&&this.state.phase==="playing"&&this.state.turnCount===n;if(this._unitId=t.id,this._changed(),await this._beat(),!r())return;let a=this._step(t,s);a&&(await this.dispatch(Le(t,a.gx,a.gy)),this._finishIfDone(e),await this._beat(),!r())||(await this.dispatch(Ne(this.state,t)),r()&&(this._unitId=null,this._changed()))}_finishIfDone(t){let e=this.orders.get(t);if(!e)return!1;let{holds:n}=this._area(e);return this._units(t).some(s=>e.members.has(s.id)&&!n(s))?!1:(this.orders.delete(t),this.bus.emit("rallyDone",{player:t}),this._changed(),!0)}_area({spot:t,members:e}){let{state:n}=this,{world:s}=n,r=Xi(s,[t]),a=new Set(n.getLivingUnits().filter(u=>!e.has(u.id)).map(u=>n.tileKey(u.x,u.y))),o=[...r.keys()].filter(u=>r[u]!==1/0&&!a.has(u)).sort((u,f)=>r[u]-r[f]),l=r[o[Math.min(o.length,Math.max(1,e.size))-1]]??0,c=o.filter(u=>r[u]<=l).map(u=>({gx:u%s.w,gy:u/s.w|0}));return{field:r,tiles:c,holds:u=>{let f=r[n.tileKey(u.x,u.y)];return f<=l||f===1/0}}}_step(t,e){let{state:n}=this,{field:s,tiles:r,holds:a}=this._area(e);if(a(t))return null;let o=Ia(n,t.id),l=r.filter(m=>!o.has(n.tileKey(m.gx,m.gy))),c=Pr(n,t,l),h=c&&Ua(c.path,He(t),o,n.world);if(h)return h;let u=m=>s[n.tileKey(m.gx,m.gy)],[f]=Ts(n,t).sort((m,g)=>u(m)-u(g)||m.dist-g.dist);return f&&u(f)<s[n.tileKey(t.x,t.y)]?f:null}async _beat(){let t=e=>new Promise(n=>setTimeout(n,e));for(;this.speed()<=0;)await t(xT);await t(_T/this.speed())}};var vT=Symbol.for("preact-signals");function xd(){if(As>1)As--;else{var i,t=!1;for(function(){var s=pc;for(pc=void 0;s!==void 0;)s.S.v===s.v&&(s.S.i=s.i),s=s.o}();Na!==void 0;){var e=Na;for(Na=void 0,fc++;e!==void 0;){var n=e.u;if(e.u=void 0,e.f&=-3,!(8&e.f)&&yg(e))try{e.c()}catch(s){t||(i=s,t=!0)}e=n}}if(fc=0,As--,t)throw i}}var xe=void 0;function gc(i){var t=xe;xe=void 0;try{return i()}finally{xe=t}}var fg,Na=void 0,As=0,fc=0;var pg=0,pc=void 0,mc=0;function mg(i){if(xe!==void 0){var t=i.n;if(t===void 0||t.t!==xe)return t={i:0,S:i,p:xe.s,n:void 0,t:xe,e:void 0,x:void 0,r:t},xe.s!==void 0&&(xe.s.n=t),xe.s=t,i.n=t,32&xe.f&&i.S(t),t;if(t.i===-1)return t.i=0,t.n!==void 0&&(t.n.p=t.p,t.p!==void 0&&(t.p.n=t.n),t.p=xe.s,t.n=void 0,xe.s.n=t,xe.s=t),t}}function un(i,t){this.v=i,this.i=0,this.n=void 0,this.t=void 0,this.l=0,this.W=t?.watched,this.Z=t?.unwatched,this.name=t?.name}un.prototype.brand=vT;un.prototype.h=function(){return!0};un.prototype.S=function(i){var t=this,e=this.t;e!==i&&i.e===void 0&&(i.x=e,this.t=i,e!==void 0?e.e=i:gc(function(){var n;(n=t.W)==null||n.call(t)}))};un.prototype.U=function(i){var t=this;if(this.t!==void 0){var e=i.e,n=i.x;e!==void 0&&(e.x=n,i.e=void 0),n!==void 0&&(n.e=e,i.x=void 0),i===this.t&&(this.t=n,n===void 0&&gc(function(){var s;(s=t.Z)==null||s.call(t)}))}};un.prototype.subscribe=function(i){var t=this;return gi(function(){var e=t.value;gc(function(){return i(e)})},{name:"sub"})};un.prototype.valueOf=function(){return this.value};un.prototype.toString=function(){return this.value+""};un.prototype.toJSON=function(){return this.value};un.prototype.peek=function(){var i=this;return gc(function(){return i.value})};Object.defineProperty(un.prototype,"value",{get:function(){var i=mg(this);return i!==void 0&&(i.i=this.i),this.v},set:function(i){if(i!==this.v){if(fc>100)throw new Error("Cycle detected");(function(e){As!==0&&fc===0&&e.l!==pg&&(e.l=pg,pc={S:e,v:e.v,i:e.i,o:pc})})(this),this.v=i,this.i++,mc++,As++;try{for(var t=this.t;t!==void 0;t=t.x)t.t.N()}finally{xd()}}}});function gg(i,t){return new un(i,t)}function yg(i){for(var t=i.s;t!==void 0;t=t.n)if(t.S.i!==t.i||!t.S.h()||t.S.i!==t.i)return!0;return!1}function _g(i){for(var t=i.s;t!==void 0;t=t.n){var e=t.S.n;if(e!==void 0&&(t.r=e),t.S.n=t,t.i=-1,t.n===void 0){i.s=t;break}}}function xg(i){for(var t=i.s,e=void 0;t!==void 0;){var n=t.p;t.i===-1?(t.S.U(t),n!==void 0&&(n.n=t.n),t.n!==void 0&&(t.n.p=n)):e=t,t.S.n=t.r,t.r!==void 0&&(t.r=void 0),t=n}i.s=e}function Rs(i,t){un.call(this,void 0,t),this.x=i,this.s=void 0,this.g=mc-1,this.f=4}Rs.prototype=new un;Rs.prototype.h=function(){if(this.f&=-3,1&this.f)return!1;if((36&this.f)==32||(this.f&=-5,this.g===mc))return!0;if(this.g=mc,this.f|=1,this.i>0&&!yg(this))return this.f&=-2,!0;var i=xe;try{_g(this),xe=this;var t=this.x();(16&this.f||this.v!==t||this.i===0)&&(this.v=t,this.f&=-17,this.i++)}catch(e){this.v=e,this.f|=16,this.i++}return xe=i,xg(this),this.f&=-2,!0};Rs.prototype.S=function(i){if(this.t===void 0){this.f|=36;for(var t=this.s;t!==void 0;t=t.n)t.S.S(t)}un.prototype.S.call(this,i)};Rs.prototype.U=function(i){if(this.t!==void 0&&(un.prototype.U.call(this,i),this.t===void 0)){this.f&=-33;for(var t=this.s;t!==void 0;t=t.n)t.S.U(t)}};Rs.prototype.N=function(){if(!(2&this.f)){this.f|=6;for(var i=this.t;i!==void 0;i=i.x)i.t.N()}};Object.defineProperty(Rs.prototype,"value",{get:function(){if(1&this.f)throw new Error("Cycle detected");var i=mg(this);if(this.h(),i!==void 0&&(i.i=this.i),16&this.f)throw this.v;return this.v}});function yc(i,t){return new Rs(i,t)}function vg(i){var t=i.m;if(i.m=void 0,typeof t=="function"){As++;var e=xe;xe=void 0;try{t()}catch(n){throw i.f&=-2,i.f|=8,vd(i),n}finally{xe=e,xd()}}}function vd(i){for(var t=i.s;t!==void 0;t=t.n)t.S.U(t);i.x=void 0,i.s=void 0,vg(i)}function bT(i){if(xe!==this)throw new Error("Out-of-order effect");xg(this),xe=i,this.f&=-2,8&this.f&&vd(this),xd()}function Lr(i,t){this.x=i,this.m=void 0,this.s=void 0,this.u=void 0,this.f=32,this.name=t?.name,fg&&fg.push(this)}Lr.prototype.c=function(){var i=this.S();try{if(8&this.f||this.x===void 0)return;var t=this.x();typeof t=="function"&&(this.m=t)}finally{i()}};Lr.prototype.S=function(){if(1&this.f)throw new Error("Cycle detected");this.f|=1,this.f&=-9,vg(this),_g(this),As++;var i=xe;return xe=this,bT.bind(this,i)};Lr.prototype.N=function(){2&this.f||(this.f|=2,this.u=Na,Na=this)};Lr.prototype.d=function(){this.f|=8,1&this.f||vd(this)};Lr.prototype.dispose=function(){this.d()};function gi(i,t){var e=new Lr(i,t);try{e.c()}catch(s){throw e.d(),s}var n=e.d.bind(e);return n[Symbol.dispose]=n,n}var _c=globalThis,vc=_c.ShadowRoot&&(_c.ShadyCSS===void 0||_c.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Mg=Symbol(),bg=new WeakMap,xc=class{constructor(t,e,n){if(this._$cssResult$=!0,n!==Mg)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(vc&&t===void 0){let n=e!==void 0&&e.length===1;n&&(t=bg.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),n&&bg.set(e,t))}return t}toString(){return this.cssText}},wg=i=>new xc(typeof i=="string"?i:i+"",void 0,Mg);var Sg=(i,t)=>{if(vc)i.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let n=document.createElement("style"),s=_c.litNonce;s!==void 0&&n.setAttribute("nonce",s),n.textContent=e.cssText,i.appendChild(n)}},bd=vc?i=>i:i=>i instanceof CSSStyleSheet?(t=>{let e="";for(let n of t.cssRules)e+=n.cssText;return wg(e)})(i):i;var{is:MT,defineProperty:wT,getOwnPropertyDescriptor:ST,getOwnPropertyNames:TT,getOwnPropertySymbols:ET,getPrototypeOf:AT}=Object,bc=globalThis,Tg=bc.trustedTypes,RT=Tg?Tg.emptyScript:"",CT=bc.reactiveElementPolyfillSupport,Fa=(i,t)=>i,Md={toAttribute(i,t){switch(t){case Boolean:i=i?RT:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,t){let e=i;switch(t){case Boolean:e=i!==null;break;case Number:e=i===null?null:Number(i);break;case Object:case Array:try{e=JSON.parse(i)}catch{e=null}}return e}},Ag=(i,t)=>!MT(i,t),Eg={attribute:!0,type:String,converter:Md,reflect:!1,useDefault:!1,hasChanged:Ag};Symbol.metadata??=Symbol("metadata"),bc.litPropertyMetadata??=new WeakMap;var yi=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=Eg){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let n=Symbol(),s=this.getPropertyDescriptor(t,n,e);s!==void 0&&wT(this.prototype,t,s)}}static getPropertyDescriptor(t,e,n){let{get:s,set:r}=ST(this.prototype,t)??{get(){return this[e]},set(a){this[e]=a}};return{get:s,set(a){let o=s?.call(this);r?.call(this,a),this.requestUpdate(t,o,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Eg}static _$Ei(){if(this.hasOwnProperty(Fa("elementProperties")))return;let t=AT(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Fa("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Fa("properties"))){let e=this.properties,n=[...TT(e),...ET(e)];for(let s of n)this.createProperty(s,e[s])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[n,s]of e)this.elementProperties.set(n,s)}this._$Eh=new Map;for(let[e,n]of this.elementProperties){let s=this._$Eu(e,n);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let n=new Set(t.flat(1/0).reverse());for(let s of n)e.unshift(bd(s))}else t!==void 0&&e.push(bd(t));return e}static _$Eu(t,e){let n=e.attribute;return n===!1?void 0:typeof n=="string"?n:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let n of e.keys())this.hasOwnProperty(n)&&(t.set(n,this[n]),delete this[n]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Sg(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,n){this._$AK(t,n)}_$ET(t,e){let n=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,n);if(s!==void 0&&n.reflect===!0){let r=(n.converter?.toAttribute!==void 0?n.converter:Md).toAttribute(e,n.type);this._$Em=t,r==null?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(t,e){let n=this.constructor,s=n._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let r=n.getPropertyOptions(s),a=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:Md;this._$Em=s;let o=a.fromAttribute(e,r.type);this[s]=o??this._$Ej?.get(s)??o,this._$Em=null}}requestUpdate(t,e,n,s=!1,r){if(t!==void 0){let a=this.constructor;if(s===!1&&(r=this[t]),n??=a.getPropertyOptions(t),!((n.hasChanged??Ag)(r,e)||n.useDefault&&n.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(a._$Eu(t,n))))return;this.C(t,e,n)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:n,reflect:s,wrapped:r},a){n&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,a??e??this[t]),r!==!0||a!==void 0)||(this._$AL.has(t)||(this.hasUpdated||n||(e=void 0),this._$AL.set(t,e)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,r]of this._$Ep)this[s]=r;this._$Ep=void 0}let n=this.constructor.elementProperties;if(n.size>0)for(let[s,r]of n){let{wrapped:a}=r,o=this[s];a!==!0||this._$AL.has(s)||o===void 0||this.C(s,void 0,r,o)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(n=>n.hostUpdate?.()),this.update(e)):this._$EM()}catch(n){throw t=!1,this._$EM(),n}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};yi.elementStyles=[],yi.shadowRootOptions={mode:"open"},yi[Fa("elementProperties")]=new Map,yi[Fa("finalized")]=new Map,CT?.({ReactiveElement:yi}),(bc.reactiveElementVersions??=[]).push("2.1.2");var Sd=globalThis,Rg=i=>i,Mc=Sd.trustedTypes,Cg=Mc?Mc.createPolicy("lit-html",{createHTML:i=>i}):void 0,Td="$lit$",_i=`lit$${Math.random().toFixed(9).slice(2)}$`,Ed="?"+_i,PT=`<${Ed}>`,Is=document,Ha=()=>Is.createComment(""),za=i=>i===null||typeof i!="object"&&typeof i!="function",Ad=Array.isArray,kg=i=>Ad(i)||typeof i?.[Symbol.iterator]=="function",wd=`[ 	
\f\r]`,Ba=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Pg=/-->/g,Ig=/>/g,Cs=RegExp(`>|${wd}(?:([^\\s"'>=/]+)(${wd}*=${wd}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Lg=/'/g,Ug=/"/g,Og=/^(?:script|style|textarea|title)$/i,Rd=i=>(t,...e)=>({_$litType$:i,strings:t,values:e}),k=Rd(1),Se=Rd(2),d4=Rd(3),Gn=Symbol.for("lit-noChange"),ce=Symbol.for("lit-nothing"),Dg=new WeakMap,Ps=Is.createTreeWalker(Is,129);function Ng(i,t){if(!Ad(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return Cg!==void 0?Cg.createHTML(t):t}var Fg=(i,t)=>{let e=i.length-1,n=[],s,r=t===2?"<svg>":t===3?"<math>":"",a=Ba;for(let o=0;o<e;o++){let l=i[o],c,h,u=-1,f=0;for(;f<l.length&&(a.lastIndex=f,h=a.exec(l),h!==null);)f=a.lastIndex,a===Ba?h[1]==="!--"?a=Pg:h[1]!==void 0?a=Ig:h[2]!==void 0?(Og.test(h[2])&&(s=RegExp("</"+h[2],"g")),a=Cs):h[3]!==void 0&&(a=Cs):a===Cs?h[0]===">"?(a=s??Ba,u=-1):h[1]===void 0?u=-2:(u=a.lastIndex-h[2].length,c=h[1],a=h[3]===void 0?Cs:h[3]==='"'?Ug:Lg):a===Ug||a===Lg?a=Cs:a===Pg||a===Ig?a=Ba:(a=Cs,s=void 0);let m=a===Cs&&i[o+1].startsWith("/>")?" ":"";r+=a===Ba?l+PT:u>=0?(n.push(c),l.slice(0,u)+Td+l.slice(u)+_i+m):l+_i+(u===-2?o:m)}return[Ng(i,r+(i[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),n]},Va=class i{constructor({strings:t,_$litType$:e},n){let s;this.parts=[];let r=0,a=0,o=t.length-1,l=this.parts,[c,h]=Fg(t,e);if(this.el=i.createElement(c,n),Ps.currentNode=this.el.content,e===2||e===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(s=Ps.nextNode())!==null&&l.length<o;){if(s.nodeType===1){if(s.hasAttributes())for(let u of s.getAttributeNames())if(u.endsWith(Td)){let f=h[a++],m=s.getAttribute(u).split(_i),g=/([.?@])?(.*)/.exec(f);l.push({type:1,index:r,name:g[2],strings:m,ctor:g[1]==="."?Sc:g[1]==="?"?Tc:g[1]==="@"?Ec:Us}),s.removeAttribute(u)}else u.startsWith(_i)&&(l.push({type:6,index:r}),s.removeAttribute(u));if(Og.test(s.tagName)){let u=s.textContent.split(_i),f=u.length-1;if(f>0){s.textContent=Mc?Mc.emptyScript:"";for(let m=0;m<f;m++)s.append(u[m],Ha()),Ps.nextNode(),l.push({type:2,index:++r});s.append(u[f],Ha())}}}else if(s.nodeType===8)if(s.data===Ed)l.push({type:2,index:r});else{let u=-1;for(;(u=s.data.indexOf(_i,u+1))!==-1;)l.push({type:7,index:r}),u+=_i.length-1}r++}}static createElement(t,e){let n=Is.createElement("template");return n.innerHTML=t,n}};function Ls(i,t,e=i,n){if(t===Gn)return t;let s=n!==void 0?e._$Co?.[n]:e._$Cl,r=za(t)?void 0:t._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),r===void 0?s=void 0:(s=new r(i),s._$AT(i,e,n)),n!==void 0?(e._$Co??=[])[n]=s:e._$Cl=s),s!==void 0&&(t=Ls(i,s._$AS(i,t.values),s,n)),t}var wc=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:n}=this._$AD,s=(t?.creationScope??Is).importNode(e,!0);Ps.currentNode=s;let r=Ps.nextNode(),a=0,o=0,l=n[0];for(;l!==void 0;){if(a===l.index){let c;l.type===2?c=new Ur(r,r.nextSibling,this,t):l.type===1?c=new l.ctor(r,l.name,l.strings,this,t):l.type===6&&(c=new Ac(r,this,t)),this._$AV.push(c),l=n[++o]}a!==l?.index&&(r=Ps.nextNode(),a++)}return Ps.currentNode=Is,s}p(t){let e=0;for(let n of this._$AV)n!==void 0&&(n.strings!==void 0?(n._$AI(t,n,e),e+=n.strings.length-2):n._$AI(t[e])),e++}},Ur=class i{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,n,s){this.type=2,this._$AH=ce,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=n,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=Ls(this,t,e),za(t)?t===ce||t==null||t===""?(this._$AH!==ce&&this._$AR(),this._$AH=ce):t!==this._$AH&&t!==Gn&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):kg(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==ce&&za(this._$AH)?this._$AA.nextSibling.data=t:this.T(Is.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:n}=t,s=typeof n=="number"?this._$AC(t):(n.el===void 0&&(n.el=Va.createElement(Ng(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===s)this._$AH.p(e);else{let r=new wc(s,this),a=r.u(this.options);r.p(e),this.T(a),this._$AH=r}}_$AC(t){let e=Dg.get(t.strings);return e===void 0&&Dg.set(t.strings,e=new Va(t)),e}k(t){Ad(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,n,s=0;for(let r of t)s===e.length?e.push(n=new i(this.O(Ha()),this.O(Ha()),this,this.options)):n=e[s],n._$AI(r),s++;s<e.length&&(this._$AR(n&&n._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let n=Rg(t).nextSibling;Rg(t).remove(),t=n}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},Us=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,n,s,r){this.type=1,this._$AH=ce,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=r,n.length>2||n[0]!==""||n[1]!==""?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=ce}_$AI(t,e=this,n,s){let r=this.strings,a=!1;if(r===void 0)t=Ls(this,t,e,0),a=!za(t)||t!==this._$AH&&t!==Gn,a&&(this._$AH=t);else{let o=t,l,c;for(t=r[0],l=0;l<r.length-1;l++)c=Ls(this,o[n+l],e,l),c===Gn&&(c=this._$AH[l]),a||=!za(c)||c!==this._$AH[l],c===ce?t=ce:t!==ce&&(t+=(c??"")+r[l+1]),this._$AH[l]=c}a&&!s&&this.j(t)}j(t){t===ce?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Sc=class extends Us{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===ce?void 0:t}},Tc=class extends Us{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==ce)}},Ec=class extends Us{constructor(t,e,n,s,r){super(t,e,n,s,r),this.type=5}_$AI(t,e=this){if((t=Ls(this,t,e,0)??ce)===Gn)return;let n=this._$AH,s=t===ce&&n!==ce||t.capture!==n.capture||t.once!==n.once||t.passive!==n.passive,r=t!==ce&&(n===ce||s);s&&this.element.removeEventListener(this.name,this,n),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Ac=class{constructor(t,e,n){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(t){Ls(this,t)}},Bg={M:Td,P:_i,A:Ed,C:1,L:Fg,R:wc,D:kg,V:Ls,I:Ur,H:Us,N:Tc,U:Ec,B:Sc,F:Ac},IT=Sd.litHtmlPolyfillSupport;IT?.(Va,Ur),(Sd.litHtmlVersions??=[]).push("3.3.3");var Hg=(i,t,e)=>{let n=e?.renderBefore??t,s=n._$litPart$;if(s===void 0){let r=e?.renderBefore??null;n._$litPart$=s=new Ur(t.insertBefore(Ha(),r),r,void 0,e??{})}return s._$AI(i),s};var Cd=globalThis,Ut=class extends yi{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Hg(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Gn}};Ut._$litElement$=!0,Ut.finalized=!0,Cd.litElementHydrateSupport?.({LitElement:Ut});var LT=Cd.litElementPolyfillSupport;LT?.({LitElement:Ut});(Cd.litElementVersions??=[]).push("4.2.2");var zg="tactics.story.unlocked",Vg="tactics.story.difficulty",Gg="tactics.story.stars";function Pd(){try{return JSON.parse(localStorage.getItem(Gg)||"{}")}catch{return{}}}function $g(i,t){let e=Pd();e[i]=[...new Set([...e[i]||[],...t])];try{localStorage.setItem(Gg,JSON.stringify(e))}catch{}return e}function Wg(){try{let i=localStorage.getItem(Vg);return vi[i]?i:ih}catch{return ih}}function Xg(i){try{localStorage.setItem(Vg,i)}catch{}return i}function Id(){try{let i=localStorage.getItem(zg),t=Number(i);return!Number.isFinite(t)||t<0?0:Math.floor(t)}catch{return 0}}function UT(i){let t=Math.max(0,Math.floor(Number(i)||0)),e=Id();if(t<=e)return e;try{localStorage.setItem(zg,String(t))}catch{}return t}function qg(i){return UT((i|0)+1)}var Kg="tactics.preferences",Yg={volume:.6,speed:1,chooseFacing:!1,tips:!0,seenTips:[]};function Zg(){try{return{...Yg,...JSON.parse(localStorage.getItem(Kg)||"{}")}}catch{return{...Yg}}}function Jg(i){try{localStorage.setItem(Kg,JSON.stringify(i))}catch{}return i}var ot=gg(DT());function DT(){return{screen:"mode-select",phase:"draft",gameMode:"pvp",unlockedStageIndex:0,storyDifficulty:Wg(),stars:Pd(),preferences:Zg(),currentPlayer:1,turnCount:0,maxTurns:200,turnsLeft:null,round:1,roundsLeft:null,turnOrder:[],isHumanTurn:!0,canUndo:!1,rallies:[],rallying:!1,skipping:!1,danger:!1,banner:null,log:[],cursorText:"",selectedUnit:null,previewUnit:null,actionPreview:null,skillsOpen:!1,availableSkills:[],actionState:{attackMode:!1,skillMode:!1,choosingFacing:!1,hasMoved:!1,hasAttacked:!1},draft:null,battleStart:!1,gameOver:null,menuOpen:!1,online:null,rotate:!1,editor:null,story:null}}function Rt(i){ot.value={...ot.value,...i}}function Jt(i=Ut){return class extends i{_disposeEffect=null;connectedCallback(){super.connectedCallback(),this._startEffect()}disconnectedCallback(){super.disconnectedCallback(),this._disposeEffect&&(this._disposeEffect(),this._disposeEffect=null)}_startEffect(){this._disposeEffect=gi(()=>{ot.value,this.requestUpdate()})}}}var jg=i=>!!i.objectives?.win?.some(t=>t.type==="survive");function Ld(i){return i.maxPlayerUnits+(i.map.units?.length??0)}function Ud(i){return Math.ceil(i.maxTurns/Ld(i))}var Qg=i=>Math.max(2,Math.round(Ud(i)*.7));function Ga(i){return[{id:"clear",label:"Clear the stage"},{id:"together",label:"Bring everyone home"},{id:"healthy",label:"Finish with half your squad\u2019s health or more"},jg(i)?{id:"swift",label:"Defeat at least half of the enemies"}:{id:"swift",label:`Win in ${Qg(i)} rounds or fewer`},{id:"daring",label:"Clear it on Normal or Hard"}]}function t1(i,t,e){let n=t.units.filter(a=>a.player===1),s=a=>n.reduce((o,l)=>o+Math.max(0,l[a]),0),r=t.getLivingUnitsForPlayer(2).length+e[2];return["clear",e[1]===0&&"together",s("hp")*2>=s("maxHp")&&"healthy",(jg(i)?e[2]*2>=r:t.round<=Qg(i))&&"swift",t.aiDifficulty!=="easy"&&"daring"].filter(Boolean)}var e1={version:1,name:"Humble Beginnings",w:23,h:17,type:[[2,2,2,2,2,1,1,1,2,3,3,3,3,3,2,1,1,1,2,2,2,2,2],[2,2,2,2,1,1,1,1,2,3,3,3,3,3,2,1,1,1,1,2,2,2,2],[2,2,2,4,1,1,1,1,2,3,3,3,3,3,2,1,1,1,1,4,2,2,2],[2,2,2,1,1,4,4,1,1,2,7,7,7,2,1,1,4,4,1,1,2,2,2],[2,2,4,1,1,1,1,1,1,1,7,7,7,1,1,1,1,1,1,1,4,2,2],[2,4,1,1,1,1,1,1,1,4,7,7,7,2,1,1,1,1,1,1,1,4,2],[2,2,4,1,1,1,2,2,2,2,3,3,3,4,2,2,2,1,1,1,4,2,2],[2,4,4,1,1,4,1,1,2,4,3,3,3,2,2,1,1,4,1,1,4,4,2],[2,2,4,1,1,1,1,1,1,4,3,3,3,2,1,1,1,1,1,1,4,2,2],[2,4,4,1,1,1,1,1,1,2,3,3,3,4,1,1,1,1,1,1,4,4,2],[2,2,4,1,1,4,2,1,1,2,3,3,3,4,1,1,2,4,1,1,4,2,2],[2,2,2,1,1,2,4,1,1,4,3,3,3,2,1,1,4,2,1,1,2,2,2],[2,2,1,1,1,2,1,1,1,2,3,3,3,4,1,1,1,2,1,1,1,2,2],[2,1,1,1,2,2,1,1,1,4,3,3,3,2,1,1,1,2,2,1,1,1,2],[4,1,1,2,2,2,1,1,2,4,3,3,3,2,2,1,1,2,2,2,1,1,4],[2,2,1,5,5,5,5,1,2,2,3,3,3,4,2,1,6,6,6,6,1,2,2],[4,2,2,5,5,5,5,2,2,2,3,3,3,2,2,2,6,6,6,6,2,2,4]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"bandit",level:1,x:4,y:15,facing:{dx:1,dy:0}},{player:2,class:"hunter",level:1,x:5,y:15,facing:{dx:1,dy:0}},{player:2,class:"vampire",level:1,x:4,y:16,facing:{dx:1,dy:0}},{player:2,class:"amazon",level:1,x:5,y:16,facing:{dx:1,dy:0},tag:"boss"}]};var n1={version:1,name:"Marshland",w:23,h:17,type:[[2,2,2,4,1,1,1,1,1,1,1,2,4,3,0,3,3,1,1,4,2,2,2],[2,2,2,4,1,1,1,3,1,1,3,1,2,3,0,0,3,1,3,1,4,2,2],[2,2,4,1,1,3,3,1,1,3,1,3,3,1,3,0,0,0,0,1,1,4,2],[2,2,1,1,3,3,1,4,3,1,1,3,0,0,0,3,0,3,0,1,1,4,2],[4,4,1,3,3,1,1,3,0,0,0,0,0,3,0,0,0,3,0,3,1,1,4],[1,1,1,3,1,3,1,3,0,3,3,3,0,3,4,3,0,0,0,0,1,1,1],[1,1,1,0,0,0,0,0,0,3,3,3,0,0,3,3,1,1,0,0,0,1,1],[5,5,1,0,3,4,3,1,0,0,7,7,7,0,0,3,1,3,0,3,0,6,6],[5,5,3,0,3,3,1,3,1,0,7,7,7,3,3,4,3,1,0,0,3,6,6],[5,5,0,0,1,3,1,1,1,0,7,7,7,4,3,3,1,4,3,0,3,6,6],[5,5,0,3,3,3,3,1,3,0,0,3,0,3,4,3,3,3,0,0,3,6,6],[1,1,0,0,0,1,4,3,3,0,3,3,0,3,3,0,0,0,0,3,1,1,1],[1,1,1,3,0,0,3,1,1,0,0,3,0,3,0,0,3,3,0,1,3,1,4],[4,1,1,1,3,0,0,0,3,1,3,0,0,3,0,0,0,0,0,3,1,4,2],[2,4,1,1,1,3,0,0,4,3,1,3,0,0,0,1,3,4,3,3,1,4,2],[2,2,4,4,1,1,3,0,0,0,0,2,4,0,3,3,3,3,1,1,4,2,2],[2,2,2,4,1,1,1,1,1,0,3,3,2,2,3,1,1,1,1,4,2,2,2]],height:[[2,2,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,2,2],[2,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,2],[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,1,1],[2,2,0,1,0,0,0,0,0,1,2,2,2,1,0,0,0,0,0,0,1,2,2],[2,2,0,1,0,0,0,0,0,1,2,2,2,0,0,0,0,0,0,0,0,2,2],[2,2,1,1,0,0,0,0,0,1,2,2,2,0,0,0,0,0,0,0,0,2,2],[2,2,1,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,2,2],[1,1,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,1],[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[1,1,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,1,1],[2,1,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,1,2,2]],units:[{player:2,class:"witch",level:1,x:0,y:7,facing:{dx:1,dy:0}},{player:2,class:"necromancer",level:1,x:0,y:8,facing:{dx:1,dy:0}},{player:2,class:"cannibal",level:1,x:1,y:8,facing:{dx:1,dy:0}},{player:2,class:"vampire",level:1,x:0,y:9,facing:{dx:1,dy:0}}]};var i1={version:1,name:"Ashen Woods",w:21,h:15,type:[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,5,1,1,1,1,1,1,1,1,1,1],[1,2,1,2,1,1,5,4,1,1,2,1,1,1,1,1,1,1,2,1,2],[2,1,1,1,2,1,1,2,5,1,1,1,5,2,1,4,2,1,1,1,4],[2,1,1,1,5,1,1,1,2,1,1,2,1,1,1,1,5,1,2,1,1],[2,1,1,1,2,1,1,2,1,2,2,2,1,1,1,2,1,1,1,2,2],[2,2,2,2,2,2,1,1,1,7,7,7,2,1,1,2,2,2,2,2,2],[2,2,2,2,2,2,1,1,1,7,7,7,1,1,1,2,2,2,2,2,2],[2,4,2,4,2,2,1,1,1,1,1,2,1,2,1,2,2,2,2,2,2],[2,1,1,2,1,1,1,4,4,1,1,1,1,1,2,1,1,2,1,2,4],[1,1,2,1,2,2,4,1,1,1,1,1,1,2,1,1,1,1,2,2,1],[1,1,2,1,2,1,2,2,4,2,1,1,1,1,1,1,1,1,2,1,1],[1,1,1,2,1,2,2,2,1,1,2,1,1,1,1,2,1,1,1,1,1],[1,1,1,1,1,1,1,1,6,6,6,6,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,6,6,6,6,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"hunter",level:1,x:4,y:4,facing:{dx:0,dy:1}},{player:2,class:"bandit",level:1,x:16,y:4,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:8,y:3,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:12,y:3,facing:{dx:0,dy:1}},{player:2,class:"alchemist",level:1,x:6,y:2,facing:{dx:0,dy:1}},{player:2,class:"berserker",level:3,x:10,y:1,facing:{dx:0,dy:1},tag:"boss"}]};var s1={version:1,name:"Broken Bridge",w:19,h:15,type:[[1,1,1,1,1,1,5,1,1,1,1,1,5,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,5,1,1,1,1,1,1,1,1,1],[1,1,1,5,1,1,1,1,1,1,1,1,1,1,1,5,1,1,1],[1,1,1,1,5,1,1,1,1,1,1,1,1,1,5,1,1,1,1],[3,3,3,3,0,3,3,3,3,3,3,3,3,3,0,3,3,3,3],[3,3,3,3,0,3,3,3,3,3,3,3,3,3,0,3,3,3,3],[1,1,1,1,1,1,1,1,7,7,7,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,7,7,7,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[2,2,2,1,1,1,1,2,2,1,2,2,1,1,4,2,4,4,1],[1,1,1,2,1,1,1,1,1,1,1,2,1,1,1,1,1,1,1],[1,1,1,2,1,1,1,2,4,1,1,1,1,1,4,1,1,4,2],[1,1,1,1,4,1,4,1,2,2,1,2,1,1,1,1,2,1,1],[1,1,1,1,1,1,6,6,6,6,6,6,1,1,1,1,1,1,1],[1,1,1,1,1,1,6,6,6,6,6,6,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"lancer",level:1,x:4,y:3,facing:{dx:0,dy:1}},{player:2,class:"lancer",level:1,x:14,y:3,facing:{dx:0,dy:1}},{player:2,class:"werewolf",level:1,x:3,y:2,facing:{dx:0,dy:1}},{player:2,class:"werewolf",level:1,x:15,y:2,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:9,y:1,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:6,y:0,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:12,y:0,facing:{dx:0,dy:1}}]};var r1={version:1,name:"The Long March",w:25,h:17,type:[[1,1,1,1,1,1,1,1,1,1,5,5,5,5,5,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,5,5,5,5,5,1,1,1,1,1,1,1,1,1,1],[2,1,1,1,1,1,1,2,1,1,2,1,1,1,2,1,1,1,1,1,1,1,1,1,1],[1,2,1,1,1,1,4,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,2,2,1,1,4,1,1,1,1,1,1,2,1,1,2,1,1,2,1,1,1,1,2],[3,3,3,3,3,3,4,3,3,3,3,3,3,3,3,3,3,1,1,1,1,1,1,1,1],[1,2,1,1,1,1,2,1,1,1,1,1,1,1,1,2,1,1,1,1,2,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,2,7,7,7,1,2,2,1,2,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,2,1,1,7,7,7,1,1,1,1,4,1,1,2,2,1,1],[1,1,1,1,1,1,1,1,1,1,1,2,2,1,1,1,2,2,4,1,1,1,1,1,1],[1,1,1,2,1,1,1,1,3,3,3,3,3,3,3,3,3,3,4,3,3,3,3,3,3],[1,1,1,1,1,1,2,1,1,1,1,1,1,1,2,1,2,1,4,1,1,1,1,1,1],[1,1,1,1,1,1,2,1,1,1,1,1,1,1,1,1,1,1,1,2,1,1,1,1,1],[2,1,1,1,2,1,2,1,2,1,1,1,1,1,1,2,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,1,1],[1,1,1,1,1,1,1,1,1,1,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"ranger",level:1,x:5,y:3,facing:{dx:0,dy:1}},{player:2,class:"ranger",level:1,x:19,y:3,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:10,y:6,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:14,y:6,facing:{dx:0,dy:1}},{player:2,class:"paladin",level:1,x:12,y:2,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:8,y:2,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:16,y:2,facing:{dx:0,dy:1}}]};var a1={version:1,name:"Envoy's Road",w:23,h:15,type:[[1,1,1,1,1,1,1,1,1,5,5,5,5,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,5,5,5,5,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[2,2,2,2,2,1,1,2,1,2,1,1,1,1,1,1,1,2,2,2,2,2,2],[2,2,2,2,2,1,1,2,1,1,1,4,1,1,1,4,1,1,2,2,2,2,2],[2,2,2,2,2,1,1,1,1,1,2,2,4,1,1,1,1,1,2,2,2,2,2],[2,2,2,2,2,2,2,1,1,1,7,7,7,1,1,2,1,1,2,2,2,2,2],[2,2,2,2,2,2,1,1,4,1,7,7,7,2,1,1,1,2,2,2,2,2,2],[2,2,2,2,2,1,1,1,1,4,1,1,1,2,1,1,1,1,2,2,2,2,2],[2,2,2,2,2,2,1,1,1,2,1,1,2,1,1,1,1,4,2,2,2,2,2],[2,2,2,2,2,1,1,2,1,1,1,1,4,1,4,1,1,1,2,2,2,2,2],[2,2,2,2,2,1,1,2,1,2,1,1,1,1,1,1,1,1,2,2,2,2,2],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,1,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:1,class:"oracle",level:2,x:11,y:12,facing:{dx:0,dy:-1},tag:"envoy"},{player:2,class:"assassin",level:1,x:6,y:8,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:16,y:8,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:9,y:5,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:13,y:5,facing:{dx:0,dy:1}},{player:2,class:"lancer",level:1,x:11,y:3,facing:{dx:0,dy:1}},{player:2,class:"ninja",level:1,x:8,y:2,facing:{dx:0,dy:1}}]};var o1={version:1,name:"Warlord's Gate",w:25,h:17,type:[[1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,0,4,0,4,0,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,0,0,0,0,5,4,0,4,0,0,0,0,1,1,1,1,1,1,1],[1,1,1,1,1,1,0,0,0,4,4,4,4,4,4,4,0,0,1,1,1,1,1,1,1],[1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1],[1,1,1,1,1,1,4,4,4,4,4,0,0,0,4,4,4,4,4,1,1,1,1,1,1],[1,2,1,1,1,1,4,1,1,5,2,0,0,0,1,5,1,1,4,1,2,1,1,1,1],[1,1,1,1,1,1,4,1,1,1,0,7,7,7,2,1,1,1,4,1,1,1,1,1,1],[1,2,2,1,2,2,4,1,1,1,0,7,7,7,1,1,1,1,4,1,1,1,1,1,1],[1,1,1,1,1,1,4,1,1,1,0,0,0,0,1,2,1,1,2,2,1,1,1,1,2],[1,1,1,1,1,1,1,1,2,1,2,0,0,2,1,1,1,1,1,1,1,1,1,1,2],[1,1,1,1,1,1,2,1,1,1,0,0,0,0,1,1,1,1,1,2,1,1,1,1,1],[1,1,1,1,1,2,1,1,1,1,0,0,0,0,2,1,1,1,1,2,1,1,1,1,1],[1,2,1,1,1,2,1,1,1,1,2,0,0,0,1,2,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,2,1,2,0,0,0,1,1,2,1,2,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,2,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,1,1,2,2,2,0,0,0,2,2,2,1,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"knight",level:1,x:9,y:6,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:15,y:6,facing:{dx:0,dy:1}},{player:2,class:"lancer",level:1,x:12,y:6,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:7,y:3,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:17,y:3,facing:{dx:0,dy:1}},{player:2,class:"samurai",level:1,x:10,y:2,facing:{dx:0,dy:1}},{player:2,class:"samurai",level:1,x:14,y:2,facing:{dx:0,dy:1}},{player:2,class:"barbarian",level:3,x:12,y:1,facing:{dx:0,dy:1},tag:"boss"}]};var l1={version:1,name:"Sunken Keep",w:23,h:17,type:[[1,1,1,1,1,1,1,1,1,7,7,7,7,7,1,1,1,1,1,2,2,4,1],[1,1,1,1,1,1,1,4,2,0,0,0,0,0,2,2,1,1,1,2,4,1,1],[1,2,1,1,1,1,1,4,4,2,2,2,2,2,4,4,1,2,1,1,1,1,1],[1,1,1,1,1,2,1,2,1,1,1,0,2,1,2,1,2,1,2,1,1,2,1],[2,1,2,4,1,1,2,1,1,2,1,0,1,1,1,1,1,1,1,1,2,1,1],[4,1,1,1,1,2,1,1,3,3,3,0,3,3,3,2,2,1,1,2,1,2,1],[1,2,1,2,1,1,1,2,3,2,1,0,1,2,3,2,2,2,1,1,1,2,1],[1,1,1,2,2,2,2,2,3,1,4,0,4,2,3,1,1,2,2,2,2,1,1],[4,1,2,1,1,1,1,1,0,0,0,0,0,0,0,2,1,1,1,1,2,1,1],[1,1,1,1,2,1,1,2,3,1,4,4,4,1,3,1,1,2,1,1,1,2,1],[1,4,2,4,1,4,1,2,3,2,2,0,1,1,3,2,1,2,2,2,1,1,1],[4,4,1,1,1,1,1,1,3,3,3,0,3,3,3,1,1,1,1,2,1,1,4],[2,2,1,2,4,1,1,1,1,0,0,0,0,0,1,1,1,1,1,1,2,2,2],[1,1,1,1,1,1,1,1,1,2,2,4,4,0,2,1,1,4,2,1,1,4,4],[1,1,1,1,1,1,2,1,1,0,0,0,0,0,1,4,2,1,1,1,1,1,4],[1,1,1,1,1,1,1,1,1,6,6,6,6,6,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,6,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"paladin",level:1,x:11,y:8,facing:{dx:0,dy:1}},{player:2,class:"monk",level:1,x:10,y:8,facing:{dx:0,dy:1}},{player:2,class:"monk",level:1,x:12,y:8,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:4,y:4,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:18,y:4,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:11,y:3,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:6,y:12,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:16,y:12,facing:{dx:0,dy:1}}]};var c1={version:1,name:"Final Vigil",w:21,h:17,type:[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,2,1,2,1,5,1,1,1,1,2,1,2,1,1,2],[1,4,1,1,1,1,5,1,1,4,1,1,1,1,5,2,2,1,2,1,2],[1,1,5,1,1,4,1,4,1,1,1,1,2,1,4,1,1,1,5,1,1],[1,4,1,1,1,1,1,2,1,1,1,1,1,1,1,1,2,1,1,1,1],[1,1,2,1,1,1,1,1,1,1,5,1,1,1,2,1,1,2,1,1,1],[1,1,2,1,1,1,1,4,1,7,7,7,1,1,1,1,4,1,1,1,1],[2,1,1,5,1,2,1,2,4,7,7,7,2,2,1,1,1,5,2,1,1],[1,1,1,1,1,1,1,1,1,0,0,0,1,1,1,1,1,1,1,1,1],[1,4,1,1,1,2,2,1,1,0,0,0,1,4,1,1,1,1,1,2,2],[1,1,1,1,1,1,1,0,0,4,0,4,0,0,1,1,1,1,1,1,1],[1,1,1,1,1,4,4,0,4,0,0,0,4,0,4,4,1,1,1,1,1],[1,1,1,1,1,1,1,0,2,4,4,4,2,0,1,1,1,1,1,1,1],[1,1,1,4,4,3,3,0,0,0,0,0,0,0,3,3,4,4,1,1,1],[1,1,2,4,3,3,3,6,6,6,6,6,6,6,3,3,3,2,2,1,1],[1,2,2,3,3,3,3,6,6,6,6,6,6,6,3,3,3,3,2,2,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,1,1,0,0,0,0,0,0,0,1,1,0,0,0,0,0],[0,0,0,0,1,0,0,1,1,1,1,1,1,1,0,0,1,0,0,0,0],[0,0,0,1,0,0,0,1,1,1,1,1,1,1,0,0,0,1,0,0,0],[0,0,1,0,0,0,0,2,2,2,2,2,2,2,0,0,0,0,1,0,0]],units:[{player:2,class:"werewolf",level:1,x:3,y:8,facing:{dx:0,dy:1}},{player:2,class:"werewolf",level:1,x:17,y:8,facing:{dx:0,dy:1}},{player:2,class:"berserker",level:1,x:10,y:6,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:6,y:3,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:14,y:3,facing:{dx:0,dy:1}},{player:2,class:"ranger",level:1,x:10,y:2,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:2,y:4,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:18,y:4,facing:{dx:0,dy:1}},{player:1,class:"shaman",level:2,x:10,y:12,facing:{dx:0,dy:-1},tag:"seer"}]};var h1={version:1,name:"The Iron Throne",w:27,h:19,type:[[1,4,4,4,4,4,4,4,0,0,0,0,0,0,0,0,0,0,0,4,4,4,4,4,4,1,1],[1,1,4,4,4,4,4,4,0,2,4,4,0,0,0,4,4,2,0,4,4,4,4,4,1,1,1],[1,1,1,1,4,4,4,4,0,0,4,4,0,0,0,4,4,0,0,4,4,4,1,1,1,1,1],[1,1,1,1,1,4,4,4,0,0,0,4,0,5,0,4,4,0,0,4,4,1,1,1,1,1,1],[1,1,1,1,1,1,5,4,0,0,0,2,4,4,4,2,0,0,0,4,5,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,4,1,0,4,0,0,4,0,0,4,0,0,4,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,4,1,0,4,0,0,4,0,0,5,0,0,4,2,2,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,0,0,0,0,7,7,7,0,4,0,5,2,2,2,1,1,1,1,1],[1,1,3,3,3,3,3,3,3,0,0,4,7,7,7,0,0,4,3,3,3,3,3,3,3,1,1],[1,1,1,1,1,1,1,1,2,4,4,4,0,0,0,0,0,0,1,1,1,2,1,1,1,1,2],[1,1,2,2,1,4,2,1,2,2,2,4,0,0,0,4,0,0,2,2,1,2,1,2,1,1,2],[1,4,2,1,1,1,1,1,2,2,2,2,0,4,2,2,0,2,2,1,1,2,1,1,1,1,2],[4,2,1,1,1,1,2,1,1,1,1,1,2,0,0,0,0,0,2,1,2,1,1,1,1,1,2],[2,2,2,1,4,1,2,2,1,1,2,1,0,0,0,0,0,0,1,1,1,2,1,1,1,1,1],[2,4,2,2,1,1,1,1,1,1,2,2,0,0,0,0,2,0,1,2,4,1,1,1,1,1,1],[4,4,4,4,2,2,1,2,1,1,1,1,0,0,0,0,0,0,2,4,1,1,1,1,1,2,2],[4,4,4,4,4,2,1,1,1,1,6,6,6,6,6,6,6,0,1,1,1,1,1,2,2,2,2],[4,4,4,4,2,1,1,1,1,1,6,6,6,6,6,6,6,0,1,1,1,1,1,2,2,2,2]],height:[[0,0,0,1,1,2,2,2,0,0,0,0,0,0,0,0,0,0,0,2,2,2,1,0,0,0,0],[0,0,0,0,1,2,2,2,0,0,2,2,0,0,0,2,2,0,0,2,2,1,0,0,0,0,0],[0,0,0,0,0,1,2,2,0,0,2,2,1,1,1,2,2,0,0,2,1,0,0,0,0,0,0],[0,0,0,0,0,0,1,2,0,0,0,2,2,2,2,2,2,0,0,1,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,1,0,0,0,2,2,2,2,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[2,2,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,2],[2,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,2]],units:[{player:2,class:"knight",level:1,x:8,y:8,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:18,y:8,facing:{dx:0,dy:1}},{player:2,class:"samurai",level:1,x:11,y:7,facing:{dx:0,dy:1}},{player:2,class:"samurai",level:1,x:15,y:7,facing:{dx:0,dy:1}},{player:2,class:"paladin",level:1,x:13,y:6,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:6,y:4,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:20,y:4,facing:{dx:0,dy:1}},{player:2,class:"ranger",level:1,x:9,y:2,facing:{dx:0,dy:1}},{player:2,class:"ranger",level:1,x:17,y:2,facing:{dx:0,dy:1}},{player:2,class:"necromancer",level:3,x:13,y:3,facing:{dx:0,dy:1},tag:"boss"}]};function Rc(i){let t=[...fe];if(i?.allow?.length){let e=new Set(i.allow);t=t.filter(n=>e.has(n))}if(i?.ban?.length){let e=new Set(i.ban);t=t.filter(n=>!e.has(n))}return new Set(t)}function Ds(i){return Un.find(t=>t.id===i)||null}function Cc(i){return Un.findIndex(t=>t.id===i)}function u1(i,t=0){let e=[];for(let n of i?.win||[])if(n.type==="eliminate")e.push("Defeat all enemies");else if(n.type==="boss")e.push("Defeat the boss");else if(n.type==="survive")e.push(t?`Survive about ${Math.ceil(n.turns/t)} rounds`:"Survive until time runs out");else if(n.type==="reach")if(n.unitTag)e.push(`Escort ${n.unitTag} to the objective`);else if(n.target==="enemyBase")e.push("Reach the enemy base");else{let s=(n.tiles||[]).length;e.push(`Reach the objective (${s} tile${s===1?"":"s"})`)}for(let n of i?.lose||[])n.type==="protect"&&e.push(`Keep ${n.tag||"VIP"} alive`);return e.length===0&&e.push("Defeat all enemies"),e}var Un=[{id:"river-walk",name:"River Walk",description:"Draft a small squad and clear the bandits holding the western camp.",map:e1,maxPlayerUnits:4,classPool:{allow:["knight","mage","monk","hunter","lancer","assassin","ranger","paladin"]},maxTurns:90,objectives:{win:[{type:"eliminate"}],lose:[]}},{id:"marsh-land",name:"Marsh Land",description:"Push through the wetlands and seize the enemy base before your squad falls.",map:n1,maxPlayerUnits:3,classPool:{allow:["witch","shaman","necromancer","alchemist","ghoul","vampire","cannibal","berserker"]},maxTurns:80,objectives:{win:[{type:"reach",target:"enemyBase"}],lose:[]}},{id:"ashen-woods",name:"Ashen Woods",description:"A bandit warlord hides in the burnt forest. Cut through the trees and take his head.",map:i1,maxPlayerUnits:4,classPool:{allow:["knight","monk","lancer","hunter","assassin","samurai","werewolf","ranger"]},maxTurns:65,objectives:{win:[{type:"boss",tag:"boss"}],lose:[]}},{id:"broken-bridge",name:"Broken Bridge",description:"Two bridges are all that hold the river. Dig in and hold out until the assault breaks.",map:s1,maxPlayerUnits:4,classPool:{allow:["knight","paladin","monk","blacksmith","mage","ranger","hunter","amazon"]},maxTurns:60,objectives:{win:[{type:"survive",turns:60}],lose:[]}},{id:"the-long-march",name:"The Long March",description:"Fight across the flooded lowlands and seize the enemy base at the far end.",map:r1,maxPlayerUnits:4,classPool:{ban:["barbarian","necromancer","vampire","cannibal","ghoul"]},maxTurns:60,objectives:{win:[{type:"reach",target:"enemyBase"}],lose:[]}},{id:"envoys-road",name:"Envoy's Road",description:"Guide the envoy up the ambushed road to the enemy base. If she falls, all is lost.",map:a1,maxPlayerUnits:3,classPool:{allow:["knight","paladin","monk","lancer","samurai","werewolf","berserker","amazon"]},maxTurns:50,objectives:{win:[{type:"reach",target:"enemyBase",unitTag:"envoy"}],lose:[{type:"protect",tag:"envoy"}]}},{id:"warlords-gate",name:"Warlord's Gate",description:"Storm the fortress gate. Slay the warlord and leave none of his guard standing.",map:o1,maxPlayerUnits:6,classPool:{allow:["knight","mage","monk","lancer","hunter","assassin","paladin","samurai","ranger","ninja"]},maxTurns:75,objectives:{win:[{type:"boss",tag:"boss"},{type:"eliminate"}],lose:[]}},{id:"sunken-keep",name:"Sunken Keep",description:"A moat rings the shrine. Break the garrison and hold the central dais.",map:l1,maxPlayerUnits:4,classPool:{allow:["mage","witch","shaman","oracle","exorcist","alchemist","ranger","hunter","assassin","ninja"]},maxTurns:65,objectives:{win:[{type:"reach",tiles:[{x:9,y:0},{x:10,y:0},{x:11,y:0},{x:12,y:0},{x:13,y:0}]}],lose:[]}},{id:"final-vigil",name:"Final Vigil",description:"The seer must complete her rite. Hold the redoubt until it is done and keep her alive.",map:c1,maxPlayerUnits:4,classPool:{allow:["knight","paladin","monk","blacksmith","berserker","barbarian","samurai","amazon","lancer"]},maxTurns:80,objectives:{win:[{type:"survive",turns:80}],lose:[{type:"protect",tag:"seer"}]}},{id:"iron-throne",name:"The Iron Throne",description:"The last army guards the necromancer king. Destroy them all and end his reign.",map:h1,maxPlayerUnits:7,classPool:{},maxTurns:130,objectives:{win:[{type:"eliminate"},{type:"boss",tag:"boss"}],lose:[]}}];var Pc=class{constructor(t){this.byUnit=new Map,this.fallen={1:0,2:0},t.on("playingStarted",()=>{this.byUnit.clear(),this.fallen={1:0,2:0}}),t.on("unitDamaged",({attacker:e,victim:n,amount:s})=>{e&&e.player!==n.player&&(this._of(e).damage+=s)}),t.on("unitHealed",({healer:e,amount:n})=>{e&&(this._of(e).healing+=n)}),t.on("unitDied",({unit:e,killer:n})=>{e.summonedBy||(this.fallen[e.player]+=1),n&&n.player!==e.player&&(this._of(n).kills+=1)})}_of(t){return this.byUnit.has(t.id)||this.byUnit.set(t.id,{damage:0,kills:0,healing:0}),this.byUnit.get(t.id)}for(t){return this.byUnit.get(t.id)??{damage:0,kills:0,healing:0}}best(t){let e=s=>{let r=this.for(s);return r.damage+r.healing+r.kills*10},n=[...t].sort((s,r)=>e(r)-e(s))[0];return n&&e(n)>0?n:null}};var WT=6,XT=.25;function d1(i,t,e){let n=new Pc(t),s=()=>i.isHumanTurn()&&!e.controls(),r=()=>i.phase==="playing"?i.getActiveUnit():null,a=d=>d?rn(i,d).map((p,x)=>({index:x,name:p.name,cost:p.cost||0,hpCost:p.hpCost||0,level:p.level||1,range:p.range||0,description:p.description||"",disabled:!!p.disabled,locked:d.level<(p.level||1),target:p.target})):[],o=()=>{let{initiativeOrder:d,currentTurnIndex:p}=i;return[...d.slice(p),...d.slice(0,p)].map(x=>i.getUnitById(x)).filter(x=>x?.hp>0).map(x=>({id:x.id,class:x.class,name:x.name,player:x.player,level:x.level,low:x.hp<=x.maxHp*XT}))},l=()=>{let d=r(),p=i.phase==="playing";Rt({phase:i.phase,gameMode:i.gameMode,currentPlayer:i.currentPlayer,turnCount:i.turnCount,maxTurns:i.settings.maxTurns,turnsLeft:p?i.settings.maxTurns-i.turnCount:null,round:i.round,roundsLeft:p?i.roundsLeft():null,turnOrder:p?o():[],isHumanTurn:p&&s(),canUndo:p&&s()&&!!i.lastMove,rallies:p?e.views():[],rallying:p&&e.controls(),selectedUnit:Wr(d),availableSkills:a(d),story:i.story&&{stageId:i.story.stageId,stageIndex:i.story.stageIndex,name:Ds(i.story.stageId)?.name,objectives:$f(i)},actionState:{attackMode:!1,skillMode:!1,choosingFacing:!1,targets:0,hasMoved:i.hasMoved,hasAttacked:i.hasAttacked}})},c=d=>!(i.gameMode==="cvcpu"||(i.gameMode==="pvcpu"||i.gameMode==="story")&&d!==1||i.gameMode==="online"&&d!==i.localPlayerNumber),h=()=>{let d=i.draft;if(!d){Rt({draft:null});return}let p=Rn(i),x=_=>i.units.filter(b=>b.player===_).map(b=>b.class);Rt({phase:"draft",gameMode:i.gameMode,currentPlayer:p,draft:{player:p,pickCount:oo(i),pendingClassKey:d.pendingClassKey||null,availableClasses:d.availableClasses?Array.from(d.availableClasses):[],teams:{1:x(1),2:x(2)},drafts:{1:d.order.includes(1),2:d.order.includes(2)},picksPerPlayer:i.settings.draftPicksPerPlayer,isHumanTurn:c(p)}})};for(let d of["playingStarted","turnChanged","afterEndTurn","actionResolved","initiativeChanged","unitDied","rallyChanged"])t.on(d,l);t.on("unitMoved",()=>{i.story&&l()}),t.on("unitStatsChanged",({unit:d})=>{let p=r();d===p?Rt({selectedUnit:Wr(p),availableSkills:a(p)}):d.id===ot.value.previewUnit?.id&&u(d)}),t.on("selectionChanged",({unit:d,mode:p,targets:x})=>{Rt({selectedUnit:Wr(d||r()),availableSkills:a(d||r()),skillsOpen:!1,actionState:{...ot.value.actionState,attackMode:p==="attack",skillMode:p==="skill",choosingFacing:p==="facing",targets:x??0}})});let u=d=>Rt({previewUnit:d&&{...Wr(d),skills:a(d)}});t.on("previewUnit",({unit:d})=>{(d?.id??null)!==(ot.value.previewUnit?.id??null)&&u(d)}),t.on("unitDied",({unit:d})=>{d.id===ot.value.previewUnit?.id&&u(null)}),t.on("actionPreview",({preview:d})=>Rt({actionPreview:d}));let f=null,m=()=>{let d=s()?i.currentPlayer:0;if(d&&d!==f){let p=i.gameMode==="pvp"?`Player ${d}\u2019s turn`:"Your turn";Rt({banner:{text:p,player:i.currentPlayer,id:i.turnCount}})}f=d};t.on("playingStarted",()=>{f=null,m()}),t.on("turnChanged",m),t.on("rallyDone",({player:d})=>{Rt({banner:{text:"Everyone has gathered",player:d,id:`rally-${i.turnCount}`}}),g("Everyone in the rally has gathered.")});let g=d=>Rt({log:[...ot.value.log,{id:performance.now()+Math.random(),text:d}].slice(-WT)});t.on("turnChanged",({unit:d})=>{if(!d)return;let p=i.isHumanTurn()?e.controls()?"Rally":"Your turn":"Enemy turn";g(`Round ${i.round}. ${p}: ${d.name}, ${d.hp} of ${d.maxHp} HP.`)}),t.on("unitDamaged",({victim:d,amount:p})=>g(`${d.name} takes ${p} damage. ${d.hp} HP left.`)),t.on("unitHealed",({target:d,amount:p})=>{p>0&&g(`${d.name} recovers ${p} HP.`)}),t.on("unitDied",({unit:d})=>g(`${d.name} is defeated.`)),t.on("levelUp",({unit:d})=>g(`${d.name} reaches level ${d.level}.`)),t.on("floatingText",({kind:d,gx:p,gy:x})=>{let _=d==="miss"&&i.getUnitAtTile(p,x);_&&g(`The attack misses ${_.name}.`)}),t.on("draftStarted",()=>{Rt({banner:null,log:[],skipping:!1,danger:!1,actionPreview:null,previewUnit:null}),h()}),t.on("draftPickChosen",h),t.on("draftTurnChanged",h),t.on("unitPlaced",h),t.on("draftComplete",()=>Rt({draft:null}));let y=d=>({id:d.id,class:d.class,name:d.name,level:d.level,player:d.player,hp:Math.max(0,d.hp),maxHp:d.maxHp,...n.for(d)});t.on("gameOver",({winner:d,title:p,classRecord:x,outcome:_,stageId:b})=>{let R=i.units.filter(v=>!v.summonedBy),w=n.best(d!=null?R.filter(v=>v.player===d):R),A=null,W=null;if(b){let v=Ds(b),T=ot.value.stars[b]||[],F=_==="win"?t1(v,i,n.fallen):[],j=F.length?$g(b,F):ot.value.stars;if(Rt({stars:j}),W={stageId:b,kept:j[b]||[],fresh:F.filter(K=>!T.includes(K))},_==="win"){let K=Cc(b);qg(K),A=Un[K+1]?K+1:null}}g(p||"The battle is over."),Rt({phase:"gameover",actionPreview:null,previewUnit:null,banner:null,skipping:!1,gameOver:{winner:d,title:p||(d?`Player ${d} wins!`:"Draw"),rounds:i.round,best:w&&y(w),teams:[1,2].map(v=>({player:v,units:R.filter(T=>T.player===v).map(y)})),stars:W,classRecord:x||null,outcome:_||null,stageId:b||null,nextStageIndex:A}})})}var Y={startMatch:i=>{},toModeSelect:()=>{},openStorySelect:()=>{},setStoryDifficulty:i=>{},startStage:i=>{},retryStage:()=>{},nextStage:()=>{},draftPick:i=>{},attack:()=>{},skill:i=>{},openSkills:()=>{},confirmAction:()=>{},undoMove:()=>{},endTurn:()=>{},confirmFacing:()=>{},cancel:()=>{},planRally:()=>{},startRally:()=>{},toggleRallyUnit:(i,t)=>{},stopRally:i=>{},toggleDanger:()=>{},followUnit:(i,t)=>{},previewDamage:(i,t)=>{},openMenu:()=>{},closeMenu:()=>{},restart:()=>{},quit:()=>{},setPreference:(i,t)=>{},cycleSpeed:()=>{},skipTurn:()=>{},playSound:i=>{},onlineStart:i=>{},onlineHost:i=>{},onlineHostConnect:i=>{},onlineJoin:(i,t)=>{},onlineCancel:()=>{},openEditor:()=>{},closeEditor:()=>{},editorSetTool:i=>{},editorSetTileType:i=>{},editorSetHeight:i=>{},editorSetUnitPlayer:i=>{},editorSetUnitClass:i=>{},editorSetUnitLevel:i=>{},editorSetUnitFacing:i=>{},editorSetName:i=>{},editorResize:(i,t)=>{},editorNew:()=>{},editorSave:()=>{},editorLoad:i=>{},editorError:i=>{}};var f1=[{value:"auto",label:"Match difficulty"},{value:"strongest",label:"Strongest (best win rates)"},{value:"balanced",label:"Balanced (lineup mix)"},{value:"tanky",label:"Tanky (HP + VIT)"},{value:"aggressive",label:"Aggressive (STR + AGI)"},{value:"scout",label:"Scout (high AGI)"},{value:"ranged",label:"Ranged (DEX + range)"},{value:"caster",label:"Caster (INT + MP)"},{value:"random",label:"Random"},{value:"custom",label:"Custom order"}],p1=[...fe],qT={tank:["knight","berserker","werewolf","ghoul","barbarian"],melee:["samurai","assassin","ninja","bandit","lancer"],support:["paladin","monk","blacksmith","exorcist","oracle"],ranged:["ranger","amazon","hunter","alchemist","cannibal"],caster:["mage","witch","vampire","necromancer","shaman"]},$a={tank:2,melee:2,support:1,ranged:1,caster:1},Jn=(()=>{let i={};for(let[t,e]of Object.entries(qT))for(let n of e)i[n]=t;return i})(),Dr={tank:{name:"Tank",hint:"Tough front line"},melee:{name:"Fighter",hint:"Fast, hard-hitting at close range"},support:{name:"Support",hint:"Heals and strengthens allies"},ranged:{name:"Ranged",hint:"Attacks from a distance"},caster:{name:"Caster",hint:"Powerful skills, fragile body"}};function m1(i){let t=Math.max(1,i),e=Object.keys($a),n=e.reduce((l,c)=>l+($a[c]??0),0),s={},r=0;for(let l of e){let c=Math.floor(t*($a[l]??0)/n);s[l]=c,r+=c}let a=t-r,o=[...e].sort((l,c)=>s[l]!==s[c]?s[l]-s[c]:($a[c]??0)-($a[l]??0));for(let l=0;a>0&&l<o.length;l++)s[o[l]]++,a--;return s}var YT={attack:Se`<path d="M5 19l3-3M6.5 14.5l3 3M9 15 19 5V4h-1L8 14z"/>`,skill:Se`<path d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>`,rally:Se`<path d="M6 21V3.5M6 4.5h12l-3.2 4 3.2 4H6"/>`,goals:Se`<path d="m4 6.8 1.7 1.7L9 5.2M12.5 7H20M4 13.8l1.7 1.7L9 12.2M12.5 14H20M12.5 19.5H17"/>`,check:Se`<path d="m5 12.5 4.5 4.5L19 7.5"/>`,end:Se`<path d="M7 4h10M7 20h10M8 4c0 5 8 5 8 8s-8 3-8 8M16 4c0 5-8 5-8 8s8 3 8 8"/>`,undo:Se`<path d="M8 5 4 9l4 4M4 9h9.5a5 5 0 0 1 0 10H11"/>`,danger:Se`<path d="M12 4 21 20H3zM12 10v4.5M12 17.2v.3"/>`,menu:Se`<path d="M5 7h14M5 12h14M5 17h14"/>`,skip:Se`<path d="m5 6 7 6-7 6zM12 6l7 6-7 6z"/>`,lock:Se`<path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>`,star:Se`<path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8z"/>`,tank:Se`<path d="m12 3 7 2.6v5.6c0 4.4-3 7.8-7 9.8-4-2-7-5.4-7-9.8V5.6z"/>`,melee:Se`<path d="M5 19l3-3M6.5 14.5l3 3M9 15 19 5V4h-1L8 14z"/>`,support:Se`<path d="M12 5v14M5 12h14"/>`,ranged:Se`<path d="M6 4c8 1 13 6 14 14M6 4l14 14M4 20 15 9M4 16v4h4"/>`,caster:Se`<path d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>`,story:Se`<path d="M5 5.5c3-1 5-1 7 .5 2-1.5 4-1.5 7-.5V19c-3-1-5-1-7 .5-2-1.5-4-1.5-7-.5zM12 6v13.5"/>`,pvp:Se`<path d="M4 4l11 11M4 4v3l9 9M20 4 9 15M20 4v3l-9 9M6 14l4 4M18 14l-4 4M4 20l3-3M20 20l-3-3"/>`,pvcpu:Se`<path d="m12 3 7 2.6v5.6c0 4.4-3 7.8-7 9.8-4-2-7-5.4-7-9.8V5.6zM9 11l2.2 2.2L15.5 9"/>`,cvcpu:Se`<path d="M2.5 12C5 7.5 8.3 5.5 12 5.5s7 2 9.5 6.5c-2.5 4.5-5.8 6.5-9.5 6.5S5 16.5 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>`,online:Se`<path d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17"/>`};function ve(i,t=""){return k`<svg class="icon ${t}" viewBox="0 0 24 24" aria-hidden="true">${YT[i]}</svg>`}var g1=[{id:"story",title:"Story",desc:"Ten stages with their own maps and goals.",start:"Open the story map"},{id:"pvcpu",title:"Player vs CPU",desc:"Draft an army and fight the computer.",start:"Start battle"},{id:"pvp",title:"Player vs Player",desc:"Two players on this device.",start:"Start battle"},{id:"online",title:"Online match",desc:"Play a friend over the internet.",start:"Connect"},{id:"cvcpu",title:"CPU vs CPU",desc:"Watch two armies fight.",start:"Start watching"}],KT=[{value:"long",label:"Normal"},{value:"short",label:"Small"}],Dd=class extends Jt(Ut){createRenderRoot(){return this}constructor(){super(),this.mode="story",this.form={mapMode:"long",numUnits:se.draftPicksPerPlayer,aiDifficulty:Wn,aiDraftPreference:"auto",numGames:1,moveDurationMs:se.moveDurationMs,gridW:se.gridW,gridH:se.gridH,centerPlazaRadius:se.centerPlazaRadius,maxTurns:se.maxTurns}}_setMode(t){this.mode=t,this.requestUpdate()}_upd(t,e){this.form={...this.form,[t]:e},t==="numUnits"&&(this.form.maxTurns=zr(e)),this.requestUpdate()}_play(){if(this.mode==="story"){Y.openStorySelect();return}let t={mode:this.mode,...this.form};this.mode==="online"?Y.onlineStart(t):Y.startMatch(t)}_number(t,e,{min:n=1,max:s=999,step:r=1}={}){return k`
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
      ${t?"":this._segments("mapMode","Map size",KT)}
      ${t?this._segments("aiDifficulty","AI difficulty",no):""}
      ${this._number("numUnits","Units per army",{max:12})}
      ${t?this._select("aiDraftPreference","How the AI drafts",f1):""}
      ${this.mode==="cvcpu"?this._number("numGames","Matches to play"):""}
      ${Vr?k`
        <details>
          <summary>Developer settings</summary>
          ${this._number("moveDurationMs","Walk time per tile (ms)",{min:0,max:5e3,step:50})}
          ${this._number("gridW","Grid width",{min:5,max:50})}
          ${this._number("gridH","Grid height",{min:5,max:50})}
          ${this._number("centerPlazaRadius","Center size",{min:.1,max:.9,step:.01})}
          ${this._number("maxTurns","Unit turns before time runs out",{min:10})}
        </details>`:""}`}render(){if(ot.value.screen!=="mode-select")return k``;let t=g1.find(e=>e.id===this.mode);return k`
      <main id="mode-select">
        <h1 class="title">Tactics</h1>
        <div class="mode-body">
          <ul class="mode-list" aria-label="Game mode">
            ${g1.map(e=>k`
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
          <a href=${br("sprites/CREDITS.txt")} target="_blank" rel="noopener">Sprite art by the Liberated Pixel Cup artists</a>
        </footer>
      </main>`}};customElements.define("mode-select-screen",Dd);var Ic={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},kr=i=>(...t)=>({_$litDirective$:i,values:t}),qi=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,n){this._$Ct=t,this._$AM=e,this._$Ci=n}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var{I:ZT}=Bg,y1=i=>i;var _1=()=>document.createComment(""),Or=(i,t,e)=>{let n=i._$AA.parentNode,s=t===void 0?i._$AB:t._$AA;if(e===void 0){let r=n.insertBefore(_1(),s),a=n.insertBefore(_1(),s);e=new ZT(r,a,i,i.options)}else{let r=e._$AB.nextSibling,a=e._$AM,o=a!==i;if(o){let l;e._$AQ?.(i),e._$AM=i,e._$AP!==void 0&&(l=i._$AU)!==a._$AU&&e._$AP(l)}if(r!==s||o){let l=e._$AA;for(;l!==r;){let c=y1(l).nextSibling;y1(n).insertBefore(l,s),l=c}}}return e},Yi=(i,t,e=i)=>(i._$AI(t,e),i),JT={},Lc=(i,t=JT)=>i._$AH=t,x1=i=>i._$AH,Uc=i=>{i._$AR(),i._$AA.remove()};var bn=kr(class extends qi{constructor(){super(...arguments),this.key=ce}render(i,t){return this.key=i,t}update(i,[t,e]){return t!==this.key&&(Lc(i),this.key=t),e}});var v1=(i,t,e)=>{let n=new Map;for(let s=t;s<=e;s++)n.set(i[s],s);return n},Dc=kr(class extends qi{constructor(i){if(super(i),i.type!==Ic.CHILD)throw Error("repeat() can only be used in text expressions")}dt(i,t,e){let n;e===void 0?e=t:t!==void 0&&(n=t);let s=[],r=[],a=0;for(let o of i)s[a]=n?n(o,a):a,r[a]=e(o,a),a++;return{values:r,keys:s}}render(i,t,e){return this.dt(i,t,e).values}update(i,[t,e,n]){let s=x1(i),{values:r,keys:a}=this.dt(t,e,n);if(!Array.isArray(s))return this.ut=a,r;let o=this.ut??=[],l=[],c,h,u=0,f=s.length-1,m=0,g=r.length-1;for(;u<=f&&m<=g;)if(s[u]===null)u++;else if(s[f]===null)f--;else if(o[u]===a[m])l[m]=Yi(s[u],r[m]),u++,m++;else if(o[f]===a[g])l[g]=Yi(s[f],r[g]),f--,g--;else if(o[u]===a[g])l[g]=Yi(s[u],r[g]),Or(i,l[g+1],s[u]),u++,g--;else if(o[f]===a[m])l[m]=Yi(s[f],r[m]),Or(i,s[u],s[f]),f--,m++;else if(c===void 0&&(c=v1(a,m,g),h=v1(o,u,f)),c.has(o[u]))if(c.has(o[f])){let y=h.get(a[m]),d=y!==void 0?s[y]:null;if(d===null){let p=Or(i,s[u]);Yi(p,r[m]),l[m]=p}else l[m]=Yi(d,r[m]),Or(i,s[u],d),s[y]=null;m++}else Uc(s[f]),f--;else Uc(s[u]),u++;for(;m<=g;){let y=Or(i,l[g+1]);Yi(y,r[m]),l[m++]=y}for(;u<=f;){let y=s[u++];y!==null&&Uc(y)}return this.ut=a,Lc(i,l),Gn}});function kc(i){return i?.objectives?.length?i.objectives:[{text:"Defeat every enemy"},{text:"Or hold the center when the rounds run out"}]}var b1=window.matchMedia("(prefers-reduced-motion: reduce)"),Oc="cubic-bezier(0.2, 1.35, 0.4, 1)",jT="cubic-bezier(0.2, 0.8, 0.3, 1)";function ks(i,t,e){return!i||b1.matches?null:i.animate(t,{duration:200,easing:jT,...e})}function Ki(i,t={opacity:0,scale:.97}){if(!i||b1.matches)return;let{left:e,top:n,width:s}=i.getBoundingClientRect(),r=i.cloneNode(!0);r.removeAttribute("id"),r.setAttribute("aria-hidden","true"),r.inert=!0,Object.assign(r.style,{position:"fixed",inset:"auto",left:`${e}px`,top:`${n}px`,width:`${s}px`,margin:0,transform:"none",animation:"none",pointerEvents:"none"}),document.querySelector("app-root").appendChild(r),r.animate(t,{duration:130,easing:"ease-in",fill:"forwards"}).finished.finally(()=>r.remove())}function M1(i,t){let e=new Map([...i()].map(n=>[t(n),n.getBoundingClientRect()]));return()=>{for(let n of i()){let s=e.get(t(n)),r=n.getBoundingClientRect();if(!r.width)continue;if(!s?.width){ks(n,[{opacity:0,scale:.6},{}],{duration:240,easing:Oc});continue}let a=s.left-r.left,o=s.top-r.top;Math.abs(a)+Math.abs(o)<1||ks(n,[{transformOrigin:"0 0",transform:`translate(${a}px, ${o}px) scale(${s.width/r.width})`},{transformOrigin:"0 0",transform:"none"}],{duration:340,easing:Oc})}}}var QT=i=>{i.target.style.visibility="hidden"},tE=i=>{i.target.style.visibility=""};function $e(i,t=""){let e=_f[i],n=e?`--aspect:${e[0]};--cx:${e[1]};--cy:${e[2]};--head:${e[3]}`:ce,s=(Ue[i]?.name||"").charAt(0);return k`
    <span class="class-portrait ${t}" data-initial=${s}>
      ${i?k`<img class=${e?"framed":""} style=${n} src=${yf[i]||""}
        alt="" referrerpolicy="no-referrer" @error=${QT} @load=${tE} />`:""}
    </span>`}function w1({player:i,units:t}){let e=n=>n.arrived?", arrived":"";return k`
    <div class="rally-units" role="group" aria-label="Units in the rally">
      ${t.map(n=>k`
        <button type="button" class="rally-unit player-${i} ${n.arrived?"arrived":""}" aria-pressed=${n.joined}
          aria-label="${n.name}${e(n)}" title=${n.name} @click=${()=>Y.toggleRallyUnit(i,n.id)}>
          ${$e(n.class)}<span class="rally-check">${ve("check")}</span>
        </button>`)}
    </div>`}var Od=i=>i.units.filter(t=>t.joined).length,eE=i=>i===1?"1 unit":`${i} units`;function S1(i){let t=Od(i),e=t?i.spot?`${eE(t)} will gather at the flag.`:"Now pick a spot on the board.":"Choose at least one unit.";return k`
    <section class="panel rally-plan" aria-label="Plan a rally">
      <p>Choose who joins. <strong role="status">${e}</strong></p>
      ${w1(i)}
    </section>`}function T1(i){return k`
    <button type="button" class="btn action" @click=${()=>Y.cancel()}>Cancel</button>
    <button type="button" class="btn btn-gold action" ?disabled=${!i.spot||!Od(i)} @click=${()=>Y.startRally()}>
      ${ve("rally")}<span>${i.started?"Update":"Start"}<span class="wide"> rally</span></span>
    </button>`}function E1(i,t,e){let n=i.units.filter(r=>r.arrived).length,s=Od(i);return k`
    <section class="panel rally-status" aria-label="Rally">
      <header>
        <h2 class="title">Rally <small>${n} of ${s} arrived</small></h2>
        <button type="button" class="rally-toggle" aria-expanded=${t} aria-label="Rally, ${n} of ${s} arrived. Units" @click=${e}>
          ${ve("rally")}${n}/${s}
        </button>
        <button type="button" class="btn" @click=${()=>Y.stopRally(i.player)}>Stop</button>
      </header>
      <div class="rally-more ${t?"open":""}">
        ${w1(i)}
        <p>Changes apply from each unit’s next turn.</p>
      </div>
    </section>`}function Nr(i,t,e,n){return k`
    <span class="meter-label">${i}</span>
    <span class="meter meter-${t}"><i style="transform:scaleX(${n?Math.max(0,e)/n:0})"></i></span>
    <span class="meter-value">${bn(e,k`<b class="bump">${e}</b>`)}/${n}</span>`}function Nc(i){let t=n=>({name:s,detail:r})=>k`<li class="chip chip-${n}">${s}${r?k` <small>${r}</small>`:""}</li>`,e=[...(i.buffs??[]).map(t("good")),...(i.debuffs??[]).map(t("bad"))];return e.length?k`<ul class="chips">${e}</ul>`:""}function Zi(i){return k`<span class="crest player-${i}" aria-hidden="true"></span>`}var nE=3,Nd=class extends Jt(Ut){static properties={_open:{state:!0}};createRenderRoot(){return this}constructor(){super(),this._open=null,window.addEventListener("pointerdown",t=>{this._open&&!t.target.closest?.(".hud-left")&&(this._open=null)})}_toggle(t){this._open=this._open===t?null:t}willUpdate(){let t=ot.value,e=t.turnOrder.map(s=>s.id).join(),n=e!==this._lastOrder&&!!this._lastOrder&&!t.skipping;this._lastOrder=e,this._slide=n?M1(()=>this.querySelectorAll(".order-unit"),s=>s.dataset.id):null}updated(){this._slide?.(),this._slide=null;let{round:t,phase:e}=ot.value;e==="playing"&&this._lastRound&&t>this._lastRound&&ks(this.querySelector(".hud-round strong"),[{scale:1.35},{}],{duration:420,easing:Oc}),this._lastRound=e==="playing"?t:null}_goals(t){let e=kc(t.story),n=this._open==="goals";return k`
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
          ${Dc(t.turnOrder,n=>n.id,(n,s)=>k`
            <li data-id=${n.id} class="order-unit player-${n.player} ${s===0?"now":""} ${n.low?"low":""}"
              aria-label="${n.name}, ${n.player===1?"blue":"red"}${s===0?", acting now":""}">
              ${$e(n.class)}${Zi(n.player)}
            </li>`)}
        </ol>
        <p class="hud-round ${e<=nE?"ending":""}">
          <strong>Round ${t.round}</strong>
          <span>${e===1?k`Last<span class="wide"> round</span>`:k`${e} <span class="wide">rounds </span>left`}</span>
        </p>
      </section>`}render(){let t=ot.value;if(t.screen!=="game"||t.phase==="gameover")return k``;let e=t.phase==="playing",{speed:n}=t.preferences;return k`
      <div id="hud">
        ${e?k`
          <div class="hud-left">
            ${this._goals(t)}
            ${t.rallies.filter(s=>!s.planning).map(s=>E1(s,this._open===`rally-${s.player}`,()=>this._toggle(`rally-${s.player}`)))}
          </div>
          ${this._order(t)}`:""}
        <div class="hud-buttons">
          ${e?k`
            <button type="button" class="panel round-btn" aria-label="Game speed ${n}×. Press to change." title="Game speed (F)"
              @click=${()=>Y.cycleSpeed()}>${bn(n,k`<span class="speed pop">${n}×</span>`)}</button>`:""}
          <button type="button" class="panel round-btn" aria-label="Menu" title="Menu (Esc)"
            @click=${()=>Y.openMenu()}>${ve("menu")}</button>
        </div>
      </div>`}};customElements.define("hud-bar",Nd);var Wa=class extends qi{constructor(t){if(super(t),this.it=ce,t.type!==Ic.CHILD)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(t){if(t===ce||t==null)return this._t=void 0,this.it=t;if(t===Gn)return t;if(typeof t!="string")throw Error(this.constructor.directiveName+"() called with a non-string value");if(t===this.it)return this._t;this.it=t;let e=[t];return e.raw=e,this._t={_$litType$:this.constructor.resultType,strings:e,values:[]}}};Wa.directiveName="unsafeHTML",Wa.resultType=1;var Fc=kr(Wa);var iE=["str","agi","vit","dex","luk","int"],sE=window.matchMedia("(max-height: 520px), (max-width: 900px)"),Bc=i=>k`<span class="wide">${i}</span>`,Fd=class extends Jt(Ut){createRenderRoot(){return this}constructor(){super(),this._showStats=!sE.matches}willUpdate(){let t=ot.value;(!t.skillsOpen||!t.isHumanTurn)&&Ki(this.querySelector(".skill-list"),{opacity:0,translate:"0 8px"})}updated(){let t=ot.value,e=t.phase==="playing"?t.selectedUnit?.id:null;e!=null&&this._unitId!=null&&e!==this._unitId&&!t.skipping&&(ks(this.querySelector(".unit-card-portrait"),[{opacity:0,translate:"-14px 0"},{}],{duration:240}),ks(this.querySelector(".unit-card-body"),[{opacity:0,translate:"-8px 0"},{}],{duration:240,delay:40,fill:"backwards"})),this._unitId=e}_toggleStats(){this._showStats=!this._showStats,this.requestUpdate()}_unitCard(t){return k`
      <section class="panel unit-card player-${t.player} level-${t.level}" aria-label="Active unit">
        ${$e(t.class,"unit-card-portrait")}
        <div class="unit-card-body">
          <h2 class="title">${t.name} <small>${Bc("Level ")}<span class="narrow">Lv </span>${t.level}</small></h2>
          <div class="meters">
            ${Nr("HP",t.lowHp?"low":"hp",t.hp,t.maxHp)}
            ${Nr("MP","mp",t.mp,t.maxMp)}
          </div>
          ${Nc(t)}
          <button type="button" class="link-btn card-toggle" aria-label="Stats" aria-expanded=${this._showStats} @click=${()=>this._toggleStats()}>
            ${Bc(this._showStats?"Hide stats":"Show stats")}
          </button>
          ${this._showStats?k`
            <dl class="stats">
              ${iE.map(e=>k`<div><dt>${e.toUpperCase()}</dt><dd>${Fc(t.statsHtml[e])}</dd></div>`)}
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
      ${t.canUndo?this._action("undo",k`Undo${Bc(" move")}`,"Z",()=>Y.undoMove()):""}
      ${this._action("end","End turn","E",()=>Y.endTurn())}`}_waiting(t){let e=t.gameMode==="online";return k`
      <p class="action-hint ${e?"":"wide"}">${t.rallying?`${t.selectedUnit?.name} is on the way to the rally\u2026`:e?"Waiting for your opponent\u2026":t.selectedUnit?`${t.selectedUnit.name} is acting\u2026`:"Enemy turn"}</p>
      ${e?"":k`
        <button type="button" class="btn action" ?disabled=${t.skipping} @click=${()=>Y.skipTurn()}>
          ${ve("skip")}<span>Skip${Bc(t.gameMode==="cvcpu"?" turn":" to my turn")}</span>
        </button>`}`}render(){let t=ot.value;if(t.screen!=="game"||t.phase!=="playing")return k``;let e=t.selectedUnit,n=t.rallies.find(s=>s.planning);return k`
      <div id="turn-menu">
        ${e?this._unitCard(e):""}
        <div class="action-area">
          ${t.skillsOpen&&t.isHumanTurn?this._skillList(t.availableSkills):""}
          ${n?S1(n):""}
          <section class="panel action-bar" aria-label="Actions">
            ${n?T1(n):t.isHumanTurn?this._actions(t):this._waiting(t)}
          </section>
        </div>
        <button type="button" class="panel danger-btn ${t.danger?"on":""}" aria-label="Enemy range" aria-pressed=${t.danger} aria-keyshortcuts="R"
          @click=${()=>Y.toggleDanger()}>
          ${ve("danger")}<span>Enemy range</span><kbd>R</kbd>
        </button>
      </div>`}};customElements.define("turn-menu",Fd);var Bd=class extends Jt(Ut){createRenderRoot(){return this}willUpdate(){ot.value.actionPreview||Ki(this.querySelector(".action-preview"))}updated(){let t=ot.value.actionPreview;Y.followUnit(t?.targetId??null,this.querySelector(".action-preview")),Y.previewDamage(t?.targetId??null,t?.hpAfter)}_figure(t,e){return k`<div><strong>${t}</strong><span>${e}</span></div>`}render(){let t=ot.value.actionPreview;return t?k`${bn(`${t.targetId}:${t.title}`,k`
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
      </section>`)}`:k``}};customElements.define("action-preview",Bd);var rE=[["HP","hp"],["MP","mp"],["STR","str"],["AGI","agi"],["VIT","vit"],["DEX","dex"],["LUK","luk"],["INT","int"],["Range","range"]],Hd=class extends Jt(Ut){createRenderRoot(){return this}constructor(){super(),this._selected=null,this._role=null}_set(t){Object.assign(this,t),this.requestUpdate()}_confirm(t){this._selected=null,Y.draftPick(t)}_teamName(t,e){return t.gameMode==="pvp"||t.gameMode==="cvcpu"?e===1?"Blue army":"Red army":e===1?"Your army":"Enemy army"}_team(t,e,n){let s=e.teams[n],r=e.drafts[n]?Math.max(0,e.picksPerPlayer-s.length):0,a=e.pendingClassKey&&e.player===n?e.pendingClassKey:null;return k`
      <section class="draft-team player-${n} ${e.player===n?"picking":""}" aria-label="${this._teamName(t,n)}">
        <h3>${Zi(n)}${this._teamName(t,n)}</h3>
        <ul>
          ${s.map(o=>k`<li title=${Ue[o].name} aria-label=${Ue[o].name}>${$e(o)}</li>`)}
          ${a?k`<li class="placing" aria-label="${Ue[a].name}, being placed">${$e(a)}</li>`:""}
          ${Array.from({length:r-(a?1:0)},()=>k`<li class="empty" aria-hidden="true"></li>`)}
        </ul>
      </section>`}_teams(t,e){return k`<div class="draft-teams">${this._team(t,e,1)}${this._team(t,e,2)}</div>`}_roleTag(t){let e=Jn[t];return e?k`<span class="role role-${e}">${ve(e)}${Dr[e].name}</span>`:""}_details(t,e){let n=Ue[t],s=Dr[Jn[t]];return k`
      <section class="draft-details" aria-live="polite" aria-label="${n.name} details">
        <header>
          ${$e(t,"draft-details-portrait")}
          <div>
            <h2 class="title">${n.name}</h2>
            ${this._roleTag(t)}
            <p>${s?.hint}</p>
          </div>
        </header>
        <dl class="stats">${rE.map(([r,a])=>k`<div><dt>${r}</dt><dd>${n[a]}</dd></div>`)}</dl>
        <ul class="draft-skills">
          ${(wi[t]||[]).map(r=>k`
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
                ${$e(l)}
                <span class="draft-card-name">${Ue[l].name}</span>
                <span class="draft-card-role" title=${Dr[Jn[l]]?.name}>${ve(Jn[l])}</span>
              </button>`)}
          </div>
          ${a?bn(a,this._details(a,e)):""}
        </div>
      </main>`}_placement(t,e){let{name:n}=Ue[e.pendingClassKey];return k`
      <section class="panel draft-placement">
        ${this._teams(t,e)}
        <p role="status">${e.isHumanTurn?k`Place <strong>${n}</strong> on one of the green tiles.`:k`The enemy is placing <strong>${n}</strong>…`}</p>
      </section>`}render(){let t=ot.value,e=t.draft;return t.screen!=="game"||t.phase!=="draft"||!e?k``:e.pendingClassKey?this._placement(t,e):this._picker(t,e)}};customElements.define("draft-panel",Hd);var aE=["str","agi","vit","dex","luk","int"],zd=class extends Jt(Ut){static properties={_fullFor:{state:!0}};createRenderRoot(){return this}willUpdate(){ot.value.previewUnit||Ki(this.querySelector(".unit-preview"),{opacity:0,translate:"14px 0"})}render(){let t=ot.value,e=t.previewUnit;if(!e||t.screen!=="game"||t.phase!=="playing")return k``;let n=this._fullFor===e.id;return k`${bn(e.id,k`
      <section class="panel unit-preview player-${e.player} ${n?"full":""}" aria-label="${e.name} details">
        <header>
          ${$e(e.class,"unit-preview-portrait")}
          <div>
            <h2 class="title">${Zi(e.player)}${e.name} <small><span class="wide">Level </span><span class="narrow">Lv </span>${e.level}</small></h2>
            <div class="meters">
              ${Nr("HP",e.lowHp?"low":"hp",e.hp,e.maxHp)}
              ${Nr("MP","mp",e.mp,e.maxMp)}
            </div>
          </div>
        </header>
        <button type="button" class="card-toggle" aria-label="Skill details" aria-expanded=${n} @click=${()=>{this._fullFor=n?null:e.id}}></button>
        ${Nc(e)}
        <dl class="stats">
          ${aE.map(s=>k`<div><dt>${s.toUpperCase()}</dt><dd>${Fc(e.statsHtml[s])}</dd></div>`)}
          <div><dt>Range</dt><dd>${e.range??1}</dd></div>
        </dl>
        <ul class="unit-preview-skills">
          ${e.skills.map(s=>k`
            <li class="${s.locked?"locked":""}">
              <strong>${s.name}</strong> ${s.locked?`(level ${s.level})`:""}
              <span>${s.description}</span>
            </li>`)}
        </ul>
      </section>`)}`}};customElements.define("unit-preview",zd);var Vd=class extends Jt(Ut){createRenderRoot(){return this}updated(){let t=ot.value.banner?.id??null;t!=null&&t!==this._seen&&Y.playSound("turn"),this._seen=t}render(){let{banner:t,phase:e,screen:n}=ot.value;return!t||e!=="playing"||n!=="game"?k``:k`${bn(t.id,k`
      <div class="turn-banner player-${t.player}" aria-hidden="true"><span>${t.text}</span></div>`)}`}};customElements.define("turn-banner",Vd);var oE=[{id:"move",when:i=>!i.actionState.hasMoved&&!i.actionState.targets,text:i=>`${i.selectedUnit.name} can walk to any blue tile. Pick one to move.`},{id:"attack",when:i=>!i.actionState.hasAttacked&&i.actionState.targets>0,text:()=>"The red tile marks an enemy in reach. Point at it to see what an attack would do, then press it."},{id:"undo",when:i=>i.canUndo,text:()=>"Changed your mind? Undo move works until this unit attacks or uses a skill."},{id:"range",when:i=>i.turnCount>6,text:()=>"Enemy range shows every tile the enemies could strike next. Stay out of it, or go in together."},{id:"level",when:i=>i.turnCount>10&&i.selectedUnit.level===1&&i.gameMode!=="story",text:()=>"End a turn on the sandstone tiles in the center to reach level 2, then on the enemy base for level 3."},{id:"angle",when:i=>i.turnCount>14,text:()=>"Hits from the side or from behind do more damage. Try to get around an enemy."}],Gd=class extends Jt(Ut){createRenderRoot(){return this}_dismiss(t){Ki(this.querySelector(".tip"),{opacity:0,translate:"0 10px"}),Y.setPreference("seenTips",[...ot.value.preferences.seenTips,t])}render(){let t=ot.value,{tips:e,seenTips:n}=t.preferences,r=e&&t.screen==="game"&&t.phase==="playing"&&t.isHumanTurn&&t.selectedUnit&&!t.actionPreview&&!t.skillsOpen&&!t.actionState.choosingFacing&&!t.rallies.some(a=>a.planning)&&oE.find(a=>!n.includes(a.id)&&a.when(t));return r?k`${bn(r.id,k`
      <aside class="panel tip" aria-label="Tip">
        <p>${r.text(t)}</p>
        <div>
          <button type="button" class="link-btn" @click=${()=>Y.setPreference("tips",!1)}>Turn off tips</button>
          <button type="button" class="btn" @click=${()=>this._dismiss(r.id)}>Got it</button>
        </div>
      </aside>`)}`:k``}};customElements.define("game-tips",Gd);var I1=[["Arrow keys","Move the cursor"],["Enter","Walk, attack or confirm"],["1","Attack"],["2","Skills"],["3","Rally units"],["Z","Undo move"],["E","End turn"],["R","Show enemy range"],["C","Back to the active unit"],["+ and \u2212","Zoom"],["Q and W","Rotate the board"],["F","Change game speed"],["Esc","Cancel, or open the menu"]],A1={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]},R1=.82,C1=120,P1=60,Hc=class{constructor({input:t,state:e,view:n,camera:s,actions:r,isPlaying:a,describe:o}){Object.assign(this,{input:t,state:e,view:n,camera:s,actions:r,isPlaying:a,describe:o}),this._point=new C,window.addEventListener("keydown",l=>this._onKey(l))}_onKey(t){if(t.ctrlKey||t.metaKey||t.altKey||!this.isPlaying())return;let e=document.activeElement;if(e?.closest?.("input, select, textarea, dialog"))return;let n=!!e?.closest?.("button, a");if(A1[t.key])n&&e.blur(),this._step(...A1[t.key]);else if((t.key==="Enter"||t.key===" ")&&!n)this._press();else if(!this._shortcut(t.key))return;t.preventDefault()}_shortcut(t){let{actions:e,camera:n}=this,s=this.state.phase==="playing"?this.state.getActiveUnit():null;switch(t.toLowerCase()){case"1":return e.attack(),this._toNearestTarget(),!0;case"2":return e.openSkills(),!0;case"3":return e.planRally(),!0;case"z":return e.undoMove(),!0;case"e":return e.endTurn(),!0;case"r":return e.toggleDanger(),!0;case"f":return e.cycleSpeed(),!0;case"c":return s&&(n.centerOn(s.x,s.y),this._moveTo(s.x,s.y)),!0;case"+":case"=":return n.zoom(-C1),!0;case"-":return n.zoom(C1),!0;case"q":return n.rotate(P1,0),!0;case"w":return n.rotate(-P1,0),!0;case"escape":return this.input.cancel()||e.openMenu(),!0;default:return!1}}_press(){this.input.mode==="facing"?this.input.confirmFacing():this.input.cursor&&this.input.activateTile(this.input.cursor.gx,this.input.cursor.gy)}_step(t,e){let n=this.view.camera.matrixWorld.elements,s=Math.abs(n[0])>=Math.abs(n[2])?[Math.sign(n[0]),0]:[0,Math.sign(n[2])],r=[-n[8],-n[10]],a=s[0]?[0,Math.sign(r[1])||1]:[Math.sign(r[0])||1,0],o=t*s[0]+e*a[0],l=t*s[1]+e*a[1],c=this.state.phase==="playing"?this.state.getActiveUnit():null;if(this.input.mode==="facing"&&c){this.input.turnToward(c.x+o,c.y+l);return}let h=this.input.cursor??this._start(c),{w:u,h:f}=this.state.world;this._moveTo(Math.min(u-1,Math.max(0,h.gx+o)),Math.min(f-1,Math.max(0,h.gy+l)))}_start(t){if(t)return{gx:t.x,gy:t.y};let[e]=this.state.draft?.placementTiles??[];return e??{gx:this.state.world.w>>1,gy:this.state.world.h>>1}}_toNearestTarget(){let t=this.state.getActiveUnit(),[e]=[...this.input.targets.values()].sort((n,s)=>Math.abs(n.x-t.x)+Math.abs(n.y-t.y)-Math.abs(s.x-t.x)-Math.abs(s.y-t.y));e&&this._moveTo(e.x,e.y)}_moveTo(t,e){this.input.pointAt({gx:t,gy:e}),this.describe({gx:t,gy:e});let n=this.view.worldPos(t,e,this._point).project(this.view.camera);(Math.abs(n.x)>R1||Math.abs(n.y)>R1)&&this.camera.centerOn(t,e)}};var lE=window.matchMedia("(hover: hover) and (pointer: fine)"),$d=class extends Jt(Ut){createRenderRoot(){return this}constructor(){super(),this._leaving=null}updated(){let t=this.querySelector("dialog"),e=ot.value.menuOpen;e&&!t.open?(this._leaving=null,t.showModal()):!e&&t.open&&t.close()}_leave(t){if(this._leaving!==t){this._leaving=t,this.requestUpdate();return}this._leaving=null,Y[t]()}render(){let t=ot.value,e=t.preferences,n=t.gameMode==="online",s=r=>a=>Y.setPreference(r,a.target.type==="checkbox"?a.target.checked:Number(a.target.value));return k`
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
        ${lE.matches?k`
          <details>
            <summary>Keyboard shortcuts</summary>
            <dl class="shortcuts">${I1.map(([r,a])=>k`<div><dt>${r}</dt><dd>${a}</dd></div>`)}</dl>
          </details>`:""}
      </dialog>`}};customElements.define("match-menu",$d);var Wd=class extends Jt(Ut){createRenderRoot(){return this}render(){let{log:t,cursorText:e}=ot.value;return k`
      <div class="sr-only" role="log" aria-label="Battle log">
        ${Dc(t,n=>n.id,n=>k`<p>${n.text}</p>`)}
      </div>
      <div class="sr-only" role="status">${e}</div>`}};customElements.define("game-announcer",Wd);function zc(i,t,e=[]){return k`
    <span class="stars" role="img" aria-label="${t.length} of ${i.length} stars">
      ${i.map(({id:n},s)=>ve("star",`${t.includes(n)?"kept":""} ${e.includes(n)?`fresh fresh-${s}`:""}`))}
    </span>`}function Vc(i,t,e=[]){return k`
    <ul class="star-goals">
      ${i.map(({id:n,label:s})=>k`
        <li class="${t.includes(n)?"kept":""}">${ve("star",t.includes(n)?"kept":"")}
          <span>${s}${e.includes(n)?k` <strong>New</strong>`:""}</span></li>`)}
    </ul>`}var L1=[["battles","Battles"],["kills","Kills"],["deaths","Deaths"],["wins","Wins"],["losses","Losses"],["winRate","Win %"],["lossRate","Loss %"]],Xd=class extends Jt(Ut){createRenderRoot(){return this}_best(t){let e=[[t.damage,"damage dealt"],[t.kills,t.kills===1?"defeat":"defeats"],[t.healing,"HP healed"]].filter(([n])=>n>0);return k`
      <section class="panel best-unit player-${t.player}" aria-label="Best unit">
        ${$e(t.class,"best-unit-portrait")}
        <div>
          <p>Best unit</p>
          <h2 class="title">${t.name} <small>Level ${t.level}</small></h2>
          <ul class="figures">${e.map(([n,s])=>k`<li><strong>${n}</strong><span>${s}</span></li>`)}</ul>
        </div>
      </section>`}_team(t,{player:e,units:n}){return k`
      <table class="panel results player-${e}">
        <caption>${Zi(e)}${e===1?"Blue army":"Red army"}${t.winner===e?k` <strong>Winner</strong>`:""}</caption>
        <thead><tr><th scope="col">Unit</th><th scope="col">HP</th><th scope="col">Damage</th><th scope="col">Defeats</th><th scope="col">Healing</th></tr></thead>
        <tbody>
          ${n.map(s=>k`
            <tr class="${s.hp>0?"":"fallen"}">
              <th scope="row">${$e(s.class)}<span>${s.name}<small>Level ${s.level}</small></span></th>
              <td>${s.hp>0?`${s.hp}/${s.maxHp}`:"Fallen"}</td><td>${s.damage}</td><td>${s.kills}</td><td>${s.healing}</td>
            </tr>`)}
        </tbody>
      </table>`}_classRecord(t){return k`
      <details class="panel class-record">
        <summary>Class record</summary>
        <table>
          <thead><tr><th scope="col">Class</th>${L1.map(([,e])=>k`<th scope="col">${e}</th>`)}</tr></thead>
          <tbody>${t.map(e=>k`<tr><th scope="row">${e.class}</th>${L1.map(([n])=>k`<td>${e[n]}</td>`)}</tr>`)}</tbody>
        </table>
      </details>`}_buttons(t){let e=t.nextStageIndex!=null;return k`
      <nav class="game-over-actions" aria-label="What next">
        ${e?k`<button type="button" class="btn btn-gold" @click=${()=>Y.nextStage()}>Next stage</button>`:""}
        ${ot.value.gameMode!=="online"?k`<button type="button" class="btn ${e?"":"btn-gold"}" @click=${()=>Y.restart()}>${t.outcome?"Try again":"Play again"}</button>`:""}
        ${t.outcome?k`<button type="button" class="btn" @click=${()=>Y.openStorySelect()}>Story map</button>`:""}
        <button type="button" class="btn" @click=${()=>Y.toModeSelect()}>Main menu</button>
      </nav>`}render(){let t=ot.value.gameOver;if(!t)return k``;let e=t.stars&&Ds(t.stars.stageId),n=e&&Ga(e);return k`
      <main id="game-over" class="${t.outcome?`story-${t.outcome}`:""}">
        <h1 class="title">${t.title}</h1>
        <p class="game-over-rounds">Decided in round ${t.rounds}</p>
        ${n?k`${zc(n,t.stars.kept,t.stars.fresh)}`:""}
        <div class="game-over-top">
          ${t.best?this._best(t.best):""}
          ${n?k`<section class="panel star-panel" aria-label="Stage stars">${Vc(n,t.stars.kept,t.stars.fresh)}</section>`:""}
        </div>
        ${this._buttons(t)}
        <div class="game-over-teams">${t.teams.map(s=>this._team(t,s))}</div>
        ${t.classRecord?this._classRecord(t.classRecord):""}
      </main>`}};customElements.define("game-over-screen",Xd);var qd=class extends Jt(Ut){createRenderRoot(){return this}render(){return ot.value.battleStart?k`<div class="battle-start" role="status"><span class="title">Battle start</span>
      <ul>${kc(ot.value.story).map(t=>k`<li>${t.text}</li>`)}</ul></div>`:k``}};customElements.define("battle-start",qd);var U1="game-frame",cE=600,D1=document.documentElement,k1=window.matchMedia("(hover: none) and (pointer: coarse)").matches,Yd=typeof window.screen.orientation?.lock=="function",Gc=k1&&!!document.fullscreenEnabled,Fr=!1;function O1(){let{width:i,height:t}=window.screen;if(window.parent!==window||Yd||!k1||Math.min(i,t)>=cE)return!1;let e=document.createElement("iframe"),n=new URL(window.location.href);return n.searchParams.set("framed",""),Object.assign(e,{id:U1,title:document.title,src:n.href}),document.body.replaceChildren(e),!0}function N1(){let i=window.frameElement?.id===U1?window.frameElement:null,t=i&&window.parent.matchMedia("(orientation: portrait)"),e=()=>{let n=Fr&&t.matches;i.classList.toggle("sideways",n),D1.classList.toggle("sideways",n)};t?.addEventListener("change",e),gi(()=>{let n=ot.value.screen==="game";n!==Fr&&(Fr=n,i?e():Fr?Xa():F1())})}async function Xa(){if(!(!Gc||!Fr)){try{document.fullscreenElement||await D1.requestFullscreen({navigationUI:"hide"})}catch{window.addEventListener("pointerup",Xa,{once:!0});return}Fr?Yd&&window.screen.orientation.lock("landscape").catch(()=>{}):F1()}}function F1(){window.removeEventListener("pointerup",Xa),document.fullscreenElement&&(Yd&&window.screen.orientation.unlock(),document.exitFullscreen().catch(()=>{}))}var Kd=class extends Jt(Ut){createRenderRoot(){return this}render(){return ot.value.screen!=="game"?k``:k`
      <div id="rotate-overlay" role="status">
        <div class="rotate-overlay-icon" aria-hidden="true">↻</div>
        <p>${Gc?"The board needs the wider screen.":"Turn your phone sideways. The board needs the wider screen."}</p>
        ${Gc?k`<button type="button" class="btn btn-gold" @click=${Xa}>Play full screen</button>`:""}
      </div>
    `}};customElements.define("rotate-overlay",Kd);var Zd=class extends Jt(Ut){createRenderRoot(){return this}constructor(){super(),this._name="",this._reply="",this._offerIn=""}_upd(t,e){this[t]=e,this.requestUpdate()}async _copy(t){try{navigator.clipboard&&t&&await navigator.clipboard.writeText(t)}catch{}}render(){let t=ot.value.online;if(!t)return k``;let e=t.view||"menu";return k`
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
      </div>`}};customElements.define("online-connect",Zd);var hE=[{id:et.GRASS,label:"Grass"},{id:et.PATH,label:"Path"},{id:et.TREE,label:"Tree"},{id:et.WATER,label:"Water"},{id:et.ROCK,label:"Rock"},{id:et.BASE_BOTTOM,label:"Base P1"},{id:et.BASE_TOP,label:"Base P2"},{id:et.CENTER,label:"Center"}],uE=[{label:"North",glyph:"\u2191",facing:{dx:0,dy:-1}},{label:"East",glyph:"\u2192",facing:{dx:1,dy:0}},{label:"South",glyph:"\u2193",facing:{dx:0,dy:1}},{label:"West",glyph:"\u2190",facing:{dx:-1,dy:0}}];function dE(i){return`#${(i>>>0).toString(16).padStart(6,"0")}`}var Jd=class extends Jt(Ut){createRenderRoot(){return this}_ed(){return ot.value.editor||{}}_download(){Y.editorSave()}_onFile(t){let e=t.target.files&&t.target.files[0];if(t.target.value="",!e)return;let n=new FileReader;n.onload=()=>{try{let s=JSON.parse(String(n.result));Y.editorLoad(s)}catch(s){Y.editorError(s.message||"Failed to load map.")}},n.readAsText(e)}render(){if(ot.value.screen!=="editor")return k``;let t=this._ed(),e=t.tool||"terrain",n=t.tileType!=null?t.tileType:et.PATH,s=t.height!=null?t.height:1,r=t.unitPlayer||1,a=t.unitClass||"knight",o=t.unitLevel||1,l=t.unitFacing||(r===1?{dx:0,dy:-1}:{dx:0,dy:1}),c=t.w||35,h=t.h||25;return k`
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
            ${hE.map(u=>k`
              <button type="button"
                class="me-swatch ${e==="terrain"&&n===u.id?"selected":""}"
                title=${u.label}
                style="--swatch:${dE(ff[u.id])}"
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
              ${uE.map(({label:u,glyph:f,facing:m})=>k`
                <button type="button"
                  class="me-btn me-facing-btn ${e==="unit"&&l.dx===m.dx&&l.dy===m.dy?"selected":""}"
                  title=${u}
                  aria-label=${u}
                  @click=${()=>Y.editorSetUnitFacing(m)}>${f}</button>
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
    `}};customElements.define("map-editor",Jd);var B1={w:48,h:27},$c=[{stage:"river-walk",at:[5.5,22.8]},{stage:"marsh-land",at:[16.5,23.2],via:[[10.4,23.4]]},{stage:"ashen-woods",at:[27,22.8],via:[[21.5,24]]},{stage:"broken-bridge",at:[36.6,22.4],via:[[32,23.6]]},{stage:"the-long-march",at:[43.2,14.6],via:[[41.5,22.5],[44.8,21],[45.2,17.6]]},{stage:"envoys-road",at:[31.8,14.8],via:[[38,14.6]]},{stage:"warlords-gate",at:[21.5,14.6],via:[[26.6,15.2]]},{stage:"sunken-keep",at:[9,14.6],via:[[15.2,15.6]]},{stage:"final-vigil",at:[20,6.2],via:[[14.8,12.8],[15,8.6]]},{stage:"iron-throne",at:[37,6.8],via:[[26,7.6],[31.5,6.4]]}];function fE(i,t=.25){let e=[i[0]];for(let n=0;n<i.length-1;n++){let s=i[n],r=i[n+1],a=i[n-1]??s,o=i[n+2]??r,l=Math.max(1,Math.ceil(Math.hypot(r[0]-s[0],r[1]-s[1])/t));for(let c=1;c<=l;c++){let h=c/l;e.push([0,1].map(u=>.5*(2*s[u]+(r[u]-a[u])*h+(2*a[u]-5*s[u]+4*r[u]-o[u])*h*h+(3*s[u]-a[u]-3*r[u]+o[u])*h*h*h)))}}return e}function jd(i){return fE($c.slice(0,i+1).flatMap(({at:t,via:e=[]})=>[...e,t]))}var pE={1:"#5b8cff",2:"#ef5a50"},Ji=28,Qd=class extends Ut{static properties={stage:{attribute:!1}};createRenderRoot(){return this}updated(t){t.has("stage")&&this._paint(this.stage)}async _paint(t){let[e,n]=await Promise.all([Mr("terrain.webp"),Mr("props.webp")]);if(t!==this.stage)return;let s=ss(t.map),{w:r,h:a}=s,o=this.querySelector("canvas");o.width=r*Ji,o.height=a*Ji;let l=o.getContext("2d");l.imageSmoothingQuality="high",l.drawImage(Cl(s,e),0,0,r*64,a*64,0,0,o.width,o.height);for(let c=0;c<a;c++)for(let h=0;h<r;h++)s.path[c][h]||this._props(l,n,Qu(s,h,c),h,c);for(let c of t.map.units??[])this._crest(l,c)}_props(t,e,n,s,r){for(let{rect:[a,o,l,c],scale:h,dx:u,dz:f}of n){let m=h*Ji/64;t.drawImage(e,a,o,l,c,(s+.5+u)*Ji-l*m/2,(r+.8+f)*Ji-c*m,l*m,c*m)}}_crest(t,{x:e,y:n,player:s}){let r=(a,o)=>[(e+a)*Ji,(n+o)*Ji];if(t.fillStyle=pE[s],t.strokeStyle="#0d1022",t.lineWidth=4,t.beginPath(),s===1)t.arc(...r(.5,.5),Ji*.44,0,Math.PI*2);else for(let[a,o]of[[.5,-.05],[1.05,.5],[.5,1.05],[-.05,.5]])t.lineTo(...r(a,o));t.closePath(),t.stroke(),t.fill()}render(){return k`<canvas role="img" aria-label="Map of ${this.stage.name}"></canvas>`}};customElements.define("stage-preview",Qd);var{w:qa,h:Ya}=B1,mE=9.5,H1=i=>i.map(([t,e],n)=>`${n?"L":"M"}${t.toFixed(2)} ${e.toFixed(2)}`).join(""),tf=class extends Jt(Ut){createRenderRoot(){return this}constructor(){super(),this._picked=null}_stop(t,e,n,s,r){let a=e>s,[o,l]=$c[e].at,c=Ga(t),h=r[t.id]||[];return k`
      <li style="left:${o/qa*100}%;top:${l/Ya*100}%">
        <button type="button" class="stop ${e===n?"on":""} ${a?"locked":""}" aria-pressed=${e===n}
          aria-label="Stage ${e+1}, ${t.name}${a?", locked":`, ${h.length} of ${c.length} stars`}"
          @click=${()=>{this._picked=e,this.requestUpdate()}}>
          <span class="stop-mark">${a?ve("lock"):e+1}</span>
          <span class="stop-plate">
            <span class="stop-name">${t.name}</span>
            ${a?"":zc(c,h)}
          </span>
        </button>
      </li>`}_road(t){let e=H1(jd(t));return k`
      <svg viewBox="0 0 ${qa} ${Ya}" aria-hidden="true">
        <filter id="mist-edge" filterUnits="userSpaceOnUse" x="-9" y="-9" width=${qa+18} height=${Ya+18}><feGaussianBlur stdDeviation="1.5" /></filter>
        <mask id="mist"><rect width=${qa} height=${Ya} fill="#fff" />
          <path d=${e||"M0 0"} fill="none" stroke="#000" stroke-width=${mE} stroke-linecap="round" stroke-linejoin="round" filter="url(#mist-edge)" /></mask>
        <rect class="mist" width=${qa} height=${Ya} mask="url(#mist)" />
        <path class="trail" d=${H1(jd($c.length-1))} />
        <path class="trail walked" d=${e} />
      </svg>`}updated(){let t=ot.value.screen==="story-select";if(t&&!this._shown){let e=this.querySelector(".story-map"),n=this.querySelector(".stop.on").parentElement;e.scrollLeft=n.offsetLeft-e.clientWidth/2}this._shown=t}_details(t,e,n){let s=Rc(t.classPool),r=Ga(t),a=n[t.id]||[];return k`
      <section class="panel stage-details" aria-live="polite" aria-label="${t.name}">
        <stage-preview .stage=${t}></stage-preview>
        <h2 class="title">${t.name}</h2>
        <p>${t.description}</p>
        <ul class="stage-goals">${u1(t.objectives,Ld(t)).map(o=>k`<li>${o}</li>`)}</ul>
        <p class="stage-facts">Bring ${t.maxPlayerUnits} units. About ${Ud(t)} rounds.</p>
        ${Vc(r,a)}
        <h3>${s.size===fe.length?"Every class can join":"Classes you can bring"}</h3>
        ${s.size===fe.length?"":k`
          <ul class="stage-classes">${[...s].map(o=>k`<li title=${Ue[o].name} aria-label=${Ue[o].name}>${$e(o)}</li>`)}</ul>`}
        <button type="button" class="btn btn-gold stage-play" ?disabled=${e} @click=${()=>Y.startStage(t.id)}>
          ${e?k`${ve("lock")}Clear the stage before it first`:"Play"}
        </button>
      </section>`}render(){let t=ot.value;if(t.screen!=="story-select")return this._picked=null,k``;let e=Math.min(t.unlockedStageIndex,Un.length-1),n=this._picked??e,s=Un.reduce((r,a)=>r+(t.stars[a.id]?.length??0),0);return k`
      <main id="story-select">
        <header>
          <button type="button" class="btn" @click=${()=>Y.toModeSelect()}>Main menu</button>
          <h1 class="title">Story</h1>
          <p class="star-total">${ve("star","kept")}${s} of ${Un.length*5}</p>
          <div class="segments" role="group" aria-label="AI difficulty">
            ${no.map(({value:r,label:a})=>k`
              <button type="button" aria-pressed=${t.storyDifficulty===r} @click=${()=>Y.setStoryDifficulty(r)}>${a}</button>`)}
          </div>
        </header>
        <div class="story-body">
          <div class="panel story-map">
            <div class="story-land">
              <img src=${br("sprites/story-map.webp")} alt="" />
              ${this._road(e)}
              <ol>${Un.map((r,a)=>this._stop(r,a,n,e,t.stars))}</ol>
            </div>
          </div>
          ${this._details(Un[n],n>e,t.stars)}
        </div>
      </main>`}};customElements.define("story-select-screen",tf);var ef=class extends Jt(Ut){createRenderRoot(){return this}render(){return k`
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
    `}};customElements.define("app-root",ef);var gE=[{urls:"stun:stun.l.google.com:19302"}];function z1(i){return btoa(JSON.stringify(i))}function V1(i){return JSON.parse(atob(i.trim()))}var Ka=class{constructor(){this.pc=null,this.channel=null,this.onOpen=null,this.onMessage=null,this.onClose=null,this.onError=null}_newPc(){let t=new RTCPeerConnection({iceServers:gE});return t.onconnectionstatechange=()=>{["disconnected","failed","closed"].includes(t.connectionState)&&this.onClose&&this.onClose()},this.pc=t,t}_wireChannel(t){this.channel=t,t.onopen=()=>this.onOpen&&this.onOpen(),t.onclose=()=>this.onClose&&this.onClose(),t.onmessage=e=>{if(this.onMessage)try{this.onMessage(JSON.parse(e.data))}catch(n){this.onError&&this.onError(n)}}}_waitIceComplete(t){return new Promise(e=>{if(t.iceGatheringState==="complete")return e();let n=()=>{t.iceGatheringState==="complete"&&(t.removeEventListener("icegatheringstatechange",n),e())};t.addEventListener("icegatheringstatechange",n),setTimeout(e,4e3)})}async createOffer(){let t=this._newPc();this._wireChannel(t.createDataChannel("game",{ordered:!0}));let e=await t.createOffer();return await t.setLocalDescription(e),await this._waitIceComplete(t),z1(t.localDescription)}async acceptAnswer(t){await this.pc.setRemoteDescription(V1(t))}async acceptOffer(t){let e=this._newPc();e.ondatachannel=s=>this._wireChannel(s.channel),await e.setRemoteDescription(V1(t));let n=await e.createAnswer();return await e.setLocalDescription(n),await this._waitIceComplete(e),z1(e.localDescription)}send(t){this.channel&&this.channel.readyState==="open"&&this.channel.send(JSON.stringify(t))}close(){if(this.channel)try{this.channel.close()}catch{}if(this.pc)try{this.pc.close()}catch{}this.channel=null,this.pc=null}};var Wc=class{constructor({transport:t,controller:e,localPlayerNumber:n}){this.transport=t,this.controller=e,this.localPlayerNumber=n,this._outSeq=0,this._seenRemote=new Set,this._queue=[],this._ready=!1,t.onMessage=s=>this._onMessage(s)}markReady(){this._ready=!0;for(let t of this._queue)this.controller.dispatch(t);this._queue.length=0}localDispatcher(){return{dispatch:t=>this.sendLocal(t)}}sendLocal(t){let e=++this._outSeq;return this.transport.send({kind:"intent",from:this.localPlayerNumber,seq:e,intent:t}),this.controller.dispatch(t)}_onMessage(t){if(!t||t.kind!=="intent")return;let e=`${t.from}:${t.seq}`;if(!this._seenRemote.has(e)){if(this._seenRemote.add(e),!this._ready){this._queue.push(t.intent);return}this.controller.dispatch(t.intent)}}};var Mn=(i,t,e,n,s,r="triangle")=>({kind:"tone",at:i,from:t,to:e,length:n,volume:s,wave:r}),ji=(i,t,e,n,s,r="bandpass")=>({kind:"noise",at:i,from:t,to:e,length:n,volume:s,filter:r}),xi=(i,t,e,n,s)=>i.map((r,a)=>Mn(a*t,r,r,e,n,s)),yE={click:[Mn(0,660,520,.05,.12)],select:[Mn(0,520,780,.07,.12)],step:[ji(0,420,180,.07,.1,"lowpass")],swing:[ji(0,700,2600,.13,.16)],shot:[ji(0,2600,900,.1,.14),Mn(0,240,120,.09,.12)],hit:[ji(0,1500,260,.12,.42,"lowpass"),Mn(0,190,70,.14,.4)],heavyHit:[ji(0,1100,120,.24,.55,"lowpass"),Mn(0,130,42,.28,.55,"sine")],miss:[ji(0,1800,3400,.16,.1)],spell:[Mn(0,420,980,.32,.12,"sine"),Mn(.05,634,1480,.3,.08,"sine")],charge:[Mn(0,130,520,1,.11,"sine"),Mn(.1,196,1040,.92,.05,"sine"),ji(0,500,5200,1.02,.05)],heal:xi([523,659,784],.07,.22,.13,"sine"),buff:xi([440,587],.08,.18,.13),debuff:xi([392,294],.09,.22,.13),poison:[Mn(0,230,150,.2,.14,"sawtooth")],pickup:xi([784,1047,1319],.055,.14,.12),death:[Mn(0,210,48,.55,.32),ji(.18,500,90,.35,.3,"lowpass")],levelUp:xi([523,659,784,1047],.09,.26,.16),turn:xi([587,880],.1,.22,.13),victory:[...xi([523,523,523,698,880],.15,.24,.17),...xi([784,880,1047],.2,.5,.17).map(i=>({...i,at:i.at+.85})),Mn(.85,262,262,1.2,.12),Mn(.85,330,330,1.2,.1)],defeat:xi([392,349,311,262],.26,.5,.16)},Xc=class{constructor(t=.6){this.volume=t,this.muted=!1,this._ctx=null,this._last=new Map;let e=()=>this._context()?.resume?.();for(let n of["pointerdown","keydown","touchend"])window.addEventListener(n,e,{once:!0})}setVolume(t){this.volume=t,this._out&&(this._out.gain.value=t)}play(t){let e=yE[t];if(!e||this.muted||this.volume<=0)return;let n=performance.now();if(n-(this._last.get(t)??-1/0)<35)return;this._last.set(t,n);let s=this._context();if(!(!s||s.state!=="running"))for(let r of e)this._play(s,r)}_context(){if(this._ctx)return this._ctx;let t=window.AudioContext||window.webkitAudioContext;if(!t)return null;this._ctx=new t,this._out=this._ctx.createGain(),this._out.gain.value=this.volume,this._out.connect(this._ctx.destination);let e=this._ctx.sampleRate;this._noise=this._ctx.createBuffer(1,e,e);let n=this._noise.getChannelData(0);for(let s=0;s<e;s++)n[s]=Math.random()*2-1;return this._ctx}_play(t,{kind:e,at:n,from:s,to:r,length:a,volume:o,wave:l,filter:c}){let h=t.currentTime+n,u=h+a,f=t.createGain();f.gain.setValueAtTime(1e-4,h),f.gain.exponentialRampToValueAtTime(o,h+Math.min(.012,a/4)),f.gain.exponentialRampToValueAtTime(1e-4,u),f.connect(this._out);let m,g;if(e==="tone")m=t.createOscillator(),m.type=l,g=m.frequency,m.connect(f);else{m=t.createBufferSource(),m.buffer=this._noise;let y=t.createBiquadFilter();y.type=c,g=y.frequency,m.connect(y).connect(f)}g.setValueAtTime(s,h),g.exponentialRampToValueAtTime(r,u),m.start(h),m.stop(u+.02)}};var _E={miss:"miss",heal:"heal",buff:"buff",debuff:"debuff",poison:"poison",vodoo:"debuff"};function G1(i,t,e){let n=null;i.on("footstep",()=>e.play("step")),i.on("unitAttack",({attacker:s})=>{n=s,e.play((s.range??1)>2?"shot":"swing")}),i.on("unitSkill",({unit:s,skill:r})=>{n=s,e.play(Ll(r).stage==="spell"?"charge":"spell")}),i.on("spellReleased",()=>e.play("spell")),i.on("blowReleased",()=>e.play("swing")),i.on("shotReleased",()=>e.play("shot")),i.on("floatingText",({kind:s})=>{s==="damage"?e.play((Ea(n?.class)?.weight??1)>1.15?"heavyHit":"hit"):e.play(_E[s])}),i.on("powerupCollected",()=>e.play("pickup")),i.on("unitDied",()=>e.play("death")),i.on("levelUp",()=>e.play("levelUp")),i.on("gameOver",({winner:s,outcome:r})=>{let a=r==="lose"||t.gameMode==="pvcpu"&&s===2||t.gameMode==="online"&&s!==t.localPlayerNumber;e.play(a?"defeat":"victory")})}function xE(i,t){let{world:e}=i,n=t.range??1,s=new Set,r=new Set(i.getLivingUnits().filter(o=>o!==t).map(o=>i.tileKey(o.x,o.y)));return bi(e,t.x,t.y,He(t),i.units,t).forEach((o,l)=>{if(r.has(l))return;let c=l%e.w,h=l/e.w|0;Os(e,c,h,n).forEach((u,f)=>{s.has(f)||(n===1||Ce(e,c,h,f%e.w,f/e.w|0))&&s.add(f)})}),s}function $1(i,t){let{world:e}=i,n=new Set;for(let s of t)for(let r of xE(i,s))n.add(r);return[...n].map(s=>({gx:s%e.w,gy:s/e.w|0})).filter(s=>e.path[s.gy][s.gx])}var vE={[et.PATH]:"Grass",[et.GRASS]:"Rough ground",[et.TREE]:"Tree",[et.WATER]:"Water",[et.ROCK]:"Rock",[et.BASE_TOP]:"Red base",[et.BASE_BOTTOM]:"Blue base",[et.CENTER]:"Center"};function W1(i,t,{gx:e,gy:n}){let s=`Column ${e+1}, row ${n+1}. ${vE[i.world.type[n][e]]??""}`;if(i.phase==="draft"){let c=i.draft.placementTiles?.some(h=>h.gx===e&&h.gy===n);return`${s}. ${c?"You can place your unit here.":""}`}let r=i.tileKey(e,n),a=i.getUnitAtTile(e,n),o=i.getActiveUnit(),l=[s];if(a){let c=a===o?"active unit":a.player===o?.player?"ally":"enemy";l.push(`${a.name}, ${c}, level ${a.level}, ${a.hp} of ${a.maxHp} HP`)}return t.mode==="rally"?l.push("Press Enter to rally here"):t.targets.has(r)?l.push("Press Enter to act on this target"):t.mode==="move"&&t.rangeKeys.has(r)&&!a&&l.push("Press Enter to walk here"),`${l.filter(Boolean).join(". ")}.`}var nf={paladin:.643,werewolf:.637,bandit:.619,samurai:.616,lancer:.589,blacksmith:.575,ranger:.562,berserker:.559,cannibal:.549,assassin:.537,ninja:.535,knight:.534,monk:.533,exorcist:.493,amazon:.481,vampire:.464,ghoul:.462,mage:.45,hunter:.429,oracle:.419,alchemist:.412,barbarian:.411,shaman:.378,witch:.357,necromancer:.288};var bE=3,qc=class{constructor({state:t,controller:e,bus:n,isCPU:s}){this.state=t,this.controller=e,this.bus=n,this.isCPU=s,this._busy=!1;let r=()=>this._maybeAct();n.on("draftStarted",r),n.on("draftPickChosen",r),n.on("draftTurnChanged",r),n.on("unitPlaced",r)}_maybeAct(){let t=this.state;if(t.phase!=="draft"||this._busy||this._draftComplete())return;let e=Rn(t);e==null||!this.isCPU(e)||(this._busy=!0,setTimeout(()=>this._act(e),400))}_draftComplete(){let t=this.state.draft,e=t.totalPicks!=null?t.totalPicks:2*this.state.settings.draftPicksPerPlayer;return t.pickIndex>=e}async _act(t){let e=this.state;try{if(e.phase!=="draft"||this._draftComplete()||Rn(e)!==t)return;let n=e.draft;if(n.pendingClassKey){let s=ng(this.state,t,n.placementTiles);s&&await this.controller.dispatch({type:"draftPlace",gx:s.gx,gy:s.gy})}else{let s=this._pickClass(t);s&&await this.controller.dispatch({type:"draftPick",classKey:s})}}finally{this._busy=!1,this._maybeAct()}}_pickClass(t){let e=this.state.draft.availableClasses,n=fe.filter(y=>e.has(y));if(n.length===0)return null;let s=this.state.aiDraftPreference||"auto";s==="auto"&&(s=(vi[this.state.aiDifficulty]??vi[Wn]).draft);let r=y=>Ue[y]||{};if(s==="random")return n[Math.floor(this.state.rng.next()*n.length)];if(s==="strongest"){let y=n.sort((d,p)=>(nf[p]??0)-(nf[d]??0));return y[Math.floor(this.state.rng.next()*Math.min(bE,y.length))]}if(s==="custom")return p1.find(y=>e.has(y))||n[0];let a=(y,d)=>{let p=n[0],x=y(p),_=d(p);for(let b=1;b<n.length;b++){let R=n[b],w=y(R),A=d(R);(w>x||w===x&&A>_)&&(p=R,x=w,_=A)}return p};if(s==="tanky")return a(y=>r(y).hp??0,y=>r(y).vit??0);if(s==="aggressive")return a(y=>r(y).str??0,y=>r(y).agi??0);if(s==="scout")return a(y=>r(y).agi??0,y=>r(y).dex??0);if(s==="ranged")return a(y=>r(y).range??0,y=>r(y).dex??0);if(s==="caster")return a(y=>r(y).int??0,y=>r(y).mp??0);let o=this.state.settings.draftPicksPerPlayer,l=m1(o),c={tank:0,melee:0,support:0,ranged:0,caster:0};for(let y of this.state.units){if(y.player!==t)continue;let d=Jn[y.class];d&&c[d]++}let h=y=>Math.max(0,(l[y]??0)-(c[y]??0)),u=y=>{let d=Jn[y];return{def:d!=null?h(d):0,hp:r(y).hp??0,negVar:-(gf[y]??1/0)}},f=(y,d)=>y.def!==d.def?y.def>d.def:y.hp!==d.hp?y.hp>d.hp:y.negVar>d.negVar,m=n[0],g=u(m);for(let y=1;y<n.length;y++){let d=u(n[y]);f(d,g)&&(m=n[y],g=d)}return m}};function Br(i,t,e,n){let{effects:s,damage:r}=Wi(t,e,n);if(!s.length||r>0)return!0;let a=s.filter(o=>o.on===e);return(a.length?a:s).some(ME)?!1:e.player!==t.player?!0:Ym(i,e,{skipSkills:s.some(o=>o.stats.doubleAttack)})}function ME({on:i,kind:t,stats:e}){let n=X1(e);return!!(t==="buff"?i.tempBuffs:i.tempDebuffs)?.some(s=>X1(s)===n)}function X1({effectKey:i,duration:t,...e}){return Object.keys(e).sort().join()}function q1(i,t,e=null){if(!t.length)return null;let n=t;if(e&&e.size){let o=t.filter(l=>e.has(l.target.id));o.length&&(n=o)}let s=n.filter(o=>ud(i,o.target));if(s.length)return s.sort((o,l)=>mi(i,l.target)-mi(i,o.target)||o.target.hp-l.target.hp||o.dist-l.dist),s[0].target;let r=o=>o.target.hp/(Gi(i.x,i.y,o.target)*Math.max(.05,mi(i,o.target)));return n.slice().sort((o,l)=>r(o)-r(l)||o.dist-l.dist)[0]?.target??null}function Yc(i,t,e){return Yr(i,t,e).filter(n=>n.targetUnit).map(n=>n.targetUnit)}function wE(i,t,e){let{enemiesInRange:n,enemiesInRangeByTile:s,reachableTiles:r,hasLowHpEnemyInRange:a,hasLowHpEnemyReachable:o}=e,l=rn(i,t),c=a||!i.hasMoved&&o,h=null,u=null,f=-1,m=(y,d,p)=>{h=y,u=d,f=p};if(!c)for(let y=0;y<l.length;y++){let d=l[y];if(d.disabled||t.mp<d.cost||!Wm.has(d.effectKey))continue;let p=Yr(i,t,d).filter(x=>x.targetUnit&&vn(x.targetUnit)<tc);if(p.length){let x=p.sort((_,b)=>_.targetUnit.hp-b.targetUnit.hp)[0].targetUnit;m(d,x,y);break}}if(!h&&!c){let y=i.units.filter(d=>d.hp<=0&&!d.isReanimated);for(let d=0;d<l.length;d++){let p=l[d];if(!(p.disabled||t.mp<p.cost)&&!(p.effectKey==="reanimate"&&!y.length)&&rc.has(p.effectKey)){m(p,t,d);break}}}if(!h&&!c){let y=l.map((d,p)=>({skill:d,index:p})).filter(({skill:d})=>!d.disabled&&nc.has(d.effectKey)).sort((d,p)=>(p.skill.level||1)-(d.skill.level||1));for(let{skill:d,index:p}of y){if(d.effectKey==="bloodlust"&&vn(t)>.8)continue;let _=(d.target==="self"?[t]:Yc(i,t,d)).filter(b=>d.effectKey!=="overheal"||vn(b)<=.7).sort((b,R)=>b.hp-R.hp).find(b=>Br(i,t,b,d));if(_){m(d,_,p);break}}}if(!h){let y=null;for(let d=0;d<l.length;d++){let p=l[d];if(p.disabled||t.mp<p.cost||!$m.has(p.effectKey)||p.effectKey==="feast"&&vn(t)>.7||p.effectKey==="berserk"&&vn(t)<.25||p.effectKey==="shuriken"&&n.length>0||p.effectKey==="judgement"&&vn(t)>.7)continue;let x=Yc(i,t,p);if(!x.length)continue;let _=x.filter(w=>vn(w)<Gm),b=_.length?_:x,R=p.type==="spell"?b.reduce((w,A)=>{if(!w)return A;let W=Qt(A,"int")-Qt(w,"int");return W<0||W===0&&A.hp<w.hp?A:w},null):b.reduce((w,A)=>!w||A.hp<w.hp?A:w,null);R&&(!y||R.hp<y.target.hp||R.hp===y.target.hp&&(p.cost||0)<(y.skill.cost||0))&&(y={skill:p,index:d,target:R})}y&&m(y.skill,y.target,y.index)}if(!h&&!c)for(let y=0;y<l.length;y++){let d=l[y];if(d.disabled||t.mp<d.cost||!sc.has(d.effectKey))continue;let p=Yc(i,t,d);if(p.length){m(d,p.reduce((x,_)=>!x||_.hp<x.hp?_:x,null),y);break}}if(!h&&!c)for(let y=0;y<l.length;y++){let d=l[y];if(d.disabled||t.mp<d.cost||!ic.has(d.effectKey))continue;let p=Yc(i,t,d).filter(x=>Br(i,t,x,d));if(p.length){m(d,p.reduce((x,_)=>!x||_.hp<x.hp?_:x,null),y);break}}if(!h||!u||f<0)return null;let g=h.target==="self"?t:u;return ka(t,f,g)}function Y1(i,t,e,n){let s=jm(i);return!s.length||!e.length?null:$i(i,t,s,e,n)}function K1(i,t,e){let{reachableTiles:n,occupied:s,prioritizeEnemyBase:r,enemyBaseTiles:a,baseTargets:o,centerTargets:l}=e;if(!n.length)return null;if(r&&a.length&&!a.some(h=>h.gx===t.x&&h.gy===t.y)){let h=$i(i,t,o,n,s);if(h)return h}return $i(i,t,l,n,s)}function Z1(i,t,e,n){if(!Ss(i)||!pi(t)||!e.length)return null;let{world:s}=i,r=lc(s,t.x,t.y,n,t.facing);if(r<=0)return null;let a=cc(s,e,n,t);if(!a||a.gx===t.x&&a.gy===t.y)return null;let o=kn(t.x,t.y,a.gx,a.gy)||t.facing;return lc(s,a.gx,a.gy,n,o)<r?Le(t,a.gx,a.gy):null}function SE(i,t,e){let{enemies:n,allies:s,reachableTiles:r,occupied:a,effRange:o,isRangedAi:l,centerTiles:c,centerTargets:h,baseTargets:u,enemyBaseTiles:f,prioritizeEnemyBase:m,tl:g}=e,{world:y}=i,d=He(t),p=new Set(r.map(w=>i.tileKey(w.gx,w.gy)));if(l&&n.length&&i.powerups.size>0){let w=Y1(i,t,r,a);if(w)return w}if(g<=20&&c.length){if(c.some(v=>v.gx===t.x&&v.gy===t.y))return Ne(i,t);let A=Pr(i,t,h);if(A){let v=Ua(A.path,d,a,y);if(v)return Le(t,v.gx,v.gy)}let W=dd(r,h);return W?Le(t,W.gx,W.gy):Ne(i,t)}let x=Z1(i,t,r,n);if(x)return x;let _=Ss(i);if(!_||!pi(t)){let w=K1(i,t,e);if(w)return w}if(!_)return Ne(i,t);if(cd(t)&&g>20){let{enemiesInRangeByTile:w}=e,A=null,W=1/0;for(let T of r){let j=(w.get(i.tileKey(T.gx,T.gy))||[]).filter(P=>pi(P.target));if(!j.length)continue;let K=Math.min(...j.map(P=>P.target.hp));K<W&&(W=K,A=T)}if(A){let T=es(y,t.x,t.y,A.gx,A.gy,i.units,t),F=T?oc(T,p,y):null;if(F)return Le(t,F.gx,F.gy)}let v=cc(y,r,n,t);return v?Le(t,v.gx,v.gy):Ne(i,t)}let b=l?Jm(r,n,o,y):null;if(b)return Le(t,b.gx,b.gy);let R=Zm(r,t,n,s);return R?Le(t,R.gx,R.gy):Ne(i,t)}function sf(i,t){let e=Zn(i,t),n=Cr(i,t),s=Ts(i,t),r=Ia(i,t.id),a=Dn(t),o=hd(i,t,{skipSkills:a}),l=t.range!=null?t.range:1,c=Xm(t,o,a),h=Rr(i),u=t.level===2&&h>20,{centerTiles:f,enemyBaseTiles:m,centerTargets:g,baseTargets:y}=eg(i,t,r),d=La(i.world,t.x,t.y,e,l),p=qm(i.world,s,e,o),x=d.some(R=>pi(R.target)),_=x||s.some(R=>(p.get(i.tileKey(R.gx,R.gy))||[]).some(A=>pi(A.target))),b={enemies:e,allies:n,reachableTiles:s,occupied:r,effRange:o,attackRange:l,isRangedAi:c,centerTiles:f,centerTargets:g,baseTargets:y,enemyBaseTiles:m,prioritizeEnemyBase:u,tl:h,enemiesInRange:d,enemiesInRangeByTile:p,hasLowHpEnemyInRange:x,hasLowHpEnemyReachable:_};if(e.length===0){if(!i.hasMoved&&s.length){let w=$i(i,t,u?y:g,s,r);if(w)return w}return Ne(i,t)}if(i.hasAttacked)return i.hasMoved?null:SE(i,t,b);if(d.length){let R=d.filter(w=>ud(t,w.target));if(R.length){let w=q1(t,R);if(w)return Da(t,w)}}if(!a){let R=wE(i,t,b);if(R)return R}if(d.length){let R=Qm(i,t,e,n)?Km(i,e,n):null,w=q1(t,d,R);if(w)return Da(t,w)}if(a&&!i.hasMoved){let R=md(i,t,l,e,s);if(R)return R}if(!i.hasMoved){if(!_){let w=Z1(i,t,s,e);if(w)return w}if(!_&&i.powerups.size>0){let w=Y1(i,t,s,r);if(w)return w}if(h<=20&&f.length&&!f.some(A=>A.gx===t.x&&A.gy===t.y)){let W=Pr(i,t,g)?.path??null,v=Math.min(...f.map(K=>ge(t.x,t.y,K.gx,K.gy))),T=null,F=-1;for(let K of s){let P=i.tileKey(K.gx,K.gy);if(Math.min(...f.map(U=>ge(K.gx,K.gy,U.gx,U.gy)))>v||!(p.get(P)||[]).some(U=>pi(U.target)))continue;let J=W?W.findIndex(U=>U.x===K.gx&&U.y===K.gy):0;J>F&&(F=J,T=K)}if(T){let K=es(i.world,t.x,t.y,T.gx,T.gy,i.units,t),P=new Set(s.map(B=>i.tileKey(B.gx,B.gy))),N=K?oc(K,P,i.world):null;if(N)return Le(t,N.gx,N.gy)}let j=$i(i,t,g,s,r);if(j)return j}if(h<=10&&f.length){let w=$i(i,t,g,s,r);if(w)return w}if(h>20&&u&&m.length&&!m.some(A=>A.gx===t.x&&A.gy===t.y)){let A=$i(i,t,y,s,r);if(A)return A}if(Ss(i)&&h>20&&cd(t)){let w=cc(i.world,s,e,t);if(w)return Le(t,w.gx,w.gy)}let R=md(i,t,o,e,s);if(R)return R;if(h>20&&(!Ss(i)||!pi(t))){let w=K1(i,t,b);if(w)return w}}return Ne(i,t)}var J1={caution:1,holdCenter:!0,growTo:3,bounty:()=>0,focus:()=>1,position:()=>0},TE=40,EE=24,AE=8;function j1(i,t){if(!i.story||t.player!==2)return J1;let{win:e=[],lose:n=[]}=i.story.objectives||{},s={...J1,holdCenter:!1},r=Zn(i,t);for(let a of e)a.type==="survive"?s.caution=Math.min(s.caution,.6):a.type==="boss"&&t.tag===(a.tag||"boss")?(s.caution=2,s.growTo=1):a.type==="boss"?CE(i,t,Ai(i,a.tag||"boss"),s):a.type==="reach"&&PE(i,t,a,r,s);for(let a of n){let o=a.type==="protect"?Ai(i,a.tag):null;o?.hp>0&&RE(i,t,o,s)}return s}function RE(i,t,e,n){let{bounty:s,focus:r,position:a}=n,o=Xi(i.world,[{gx:e.x,gy:e.y}]);n.bounty=l=>s(l)+(l===e?TE:0),n.focus=l=>r(l)*(l===e?1.8:1),n.position=l=>a(l)-.8*Es(i,t,o,l)}function CE(i,t,e,n){if(!e||e.hp<=0)return;let s=Xi(i.world,[{gx:e.x,gy:e.y}]),r=l=>Es(i,l,s,{gx:l.x,gy:l.y})<=1.5,{focus:a,position:o}=n;n.growTo=Math.min(n.growTo,2),n.focus=l=>a(l)*(r(l)?1.3:1),n.position=l=>o(l)-1.5*Math.max(0,Es(i,t,s,l)-1.5)}function PE(i,t,e,n,s){let r=hh(i,e).map(d=>({gx:d.x??d.gx,gy:d.y??d.gy})),a=e.unitTag?n.filter(d=>d.tag===e.unitTag):n;if(!r.length||!a.length)return;s.growTo=Math.min(s.growTo,2);let o=Xi(i.world,r),l=new Map(a.map(d=>[d,Es(i,d,o,{gx:d.x,gy:d.y})])),c=a.reduce((d,p)=>l.get(p)<l.get(d)?p:d),h=1/(.5+l.get(c)),u=new Set(r.map(d=>i.tileKey(d.gx,d.gy))),{bounty:f,focus:m,position:g}=s,y=d=>l.has(d)?1/(.5+l.get(d)):0;s.bounty=d=>f(d)+EE*Math.min(1,y(d)),s.focus=d=>m(d)*(1+Math.min(1,y(d))),s.position=d=>{let p=l.get(c)<=1.5&&u.has(i.tileKey(d.gx,d.gy))?AE:0;return g(d)+p-.25*h*ge(d.gx,d.gy,c.x,c.y)}}var IE=.4;function Q1(i,t){let e=vi[i.aiDifficulty]??vi[Wn];return e.plans?LE(i,t,e):sf(i,t)}function LE(i,t,{weighs:e}){let n={gx:t.x,gy:t.y},s=i.hasMoved?[n]:[n,...Ts(i,t)],r=new uc(i,t,j1(i,t)),a=ty(r,s);if(!i.hasAttacked){let o=kE(i,t,r.aims,r.danger(n).expected),l=d=>DE(r,s,n,o.filter(d)),c=d=>d&&d.value>a.value,h=o.some(d=>d.healed>0&&s.some(d.reaches));if(Za(t)&&!h){let d=l(p=>p.damages);if(d)return rf(t,d,n)}let u=l(d=>d.sure||d.urgent);if(c(u))return rf(t,u,n);let f=sf(i,t),m=f?.type==="attack"||f?.type==="skill",g=e||r.levelsUp(a.tile);if(m&&(!g||UE(i,t,f)))return f;let y=l(d=>m?d.damages:g||d.basic);if(c(y))return rf(t,y,n)}return a.tile!==n?Le(t,a.tile.gx,a.tile.gy):Ne(i,t)}function UE(i,t,e){if(e.type!=="skill")return!1;let{effectKey:n}=rn(i,t)[e.skillIndex];return[nc,ic,sc,rc].some(s=>s.has(n))}function rf(i,t,e){return t.tile===e?t.action.intent():Le(i,t.tile.gx,t.tile.gy)}function ty(i,t,e=null,n=0){let s=null;for(let r of t){let a=i.value(r,e,n);(!s||a>s.value+1e-6)&&(s={tile:r,value:a})}return s}function DE(i,t,e,n){let s=null,r=o=>{(!s||o.value>s.value)&&(s=o)},a=i.danger(e).expected;for(let o of n)for(let l of t){if(!o.reaches(l))continue;let{value:c,kills:h}=o.worth(l),u=h?o.target:null;if(l===e){r({action:o,tile:l,value:c+ty(i,t,u,o.healed).value});continue}if(o.heals&&i.caution){let f=i.danger(l).expected;if(f>a&&f>i.unit.hp*IE)continue}r({action:o,tile:l,value:c+i.value(l,u,o.healed)})}return s}var Za=i=>vn(i)<tc;function kE(i,t,e,n){let{world:s}=i,r=Zn(i,t),a=Cr(i,t),o=Rr(i)/Math.max(1,i.getLivingUnits().length),l=[],c=(u,f)=>m=>{let g=ge(m.gx,m.gy,u.x,u.y);return g<=f&&(g<=1||Ce(s,m.gx,m.gy,u.x,u.y))},h=(u,f,m,g)=>{let{damage:y,chance:d,selfHeal:p,selfCost:x,status:_}=f,b=R=>y*Gi(R.gx,R.gy,u)>=u.hp;l.push({target:u,healed:p-x,reaches:c(u,m),...g,damages:y>0,urgent:p>x&&Za(t),sure:y>0&&d>=ec&&y*Xr>=u.hp,worth(R){let w=Math.min(u.hp,y*Gi(R.gx,R.gy,u)),A=y>0&&b(R);return{value:d*w*e.focus(u)+(A?d*(Pe.kill+e.bounty(u)):0)+(y>0?(1-vn(u))*Pe.finishing:0)+p*Pe.heal-x*Pe.threat+_,kills:A&&d>=ec}}})};for(let u of r)h(u,Ir(t,u),t.range??1,{basic:!0,intent:()=>Da(t,u)});for(let u of Oa(i,t))if(u.target==="enemy")for(let f of r){if(!Br(i,t,f,u))continue;let m=Wi(t,f,u,o);u.effectKey==="vodoo"&&(m.status+=n),h(f,m,u.range,{intent:()=>ka(t,u.index,f)})}else{let f=u.target==="ally"?[t,...a]:[t];for(let m of f)Br(i,t,m,u)&&l.push(OE(i,t,m,u,o,c,r))}return l}function OE(i,t,e,n,s,r,a){let o=Wi(t,e,n,s),l=(h,u)=>h*Pe.heal*(Za(u)?Pe.urgentHeal:1),c=l(o.heal,e)+l(o.selfHeal-o.selfCost,t)+o.status;return n.effectKey==="reanimate"&&(c+=Pe.reanimate),n.effectKey==="rapid"&&(c+=Math.max(0,...a.map(h=>{let u=Ir(t,h);return u.damage*u.chance}))*.6),{target:e,healed:o.selfHeal-o.selfCost,heals:o.heal>0,urgent:o.heal>0&&Za(e)||o.selfHeal>o.selfCost&&Za(t),reaches:e===t?h=>h.gx===t.x&&h.gy===t.y:r(e,n.range),worth:()=>({value:c,kills:!1}),intent:()=>ka(t,n.index,e)}}var ey=i=>`${i.turnCount}:${i.hasMoved}:${i.hasAttacked}`,NE=350,FE=200,Kc=class{constructor({state:t,controller:e,bus:n,isCPU:s,speed:r=()=>1}){this.state=t,this.controller=e,this.bus=n,this.isCPU=s,this.speed=r,this._busy=!1;let a=()=>this._maybeAct(),o=()=>this._endWithFacing();n.on("playingStarted",a),n.on("turnChanged",a),n.on("actionResolved",a),n.on("initiativeChanged",a),n.on("turnEndRequested",o)}async _endWithFacing(){let t=this.state;if(t.phase!=="playing"||!this.isCPU(t.currentPlayer)||!t.hasMoved||!t.hasAttacked)return;let e=t.getActiveUnit();if(!e||e.hp<=0){await this.controller.dispatch({type:"endTurn"});return}await this.controller.dispatch(Ne(t,e))}_maybeAct(){let t=this.state;t.phase!=="playing"||this._busy||this.isCPU(t.currentPlayer)&&(this._busy=!0,this._think())}_think(){let t=this.speed();t>0?setTimeout(()=>this._act(),NE/t):setTimeout(()=>this._think(),FE)}async _act(){let t=this.state;try{if(t.phase!=="playing"||!this.isCPU(t.currentPlayer))return;let e=t.getActiveUnit();if(!e||e.hp<=0){await this.controller.dispatch({type:"endTurn"});return}let n=ey(t);await this.controller.dispatch(Q1(t,e)||Ne(t,e)),t.phase==="playing"&&ey(t)===n&&await this.controller.dispatch(Ne(t,e))}finally{this._busy=!1,t.hasMoved&&t.hasAttacked||this._maybeAct()}}};var ny=5,BE=.004,Zc=new Set([et.TREE,et.WATER,et.ROCK]);function HE(i){for(;i>Math.PI;)i-=2*Math.PI;for(;i<-Math.PI;)i+=2*Math.PI;return i}var Jc=class{constructor({view:t,state:e,camera:n,units:s,bus:r}){this.view=t,this.state=e,this.camera=n,this.units=s,this.bus=r,this.container=t.container,this.pickTile=Ql(t),this.enabled=!1,this.mapName="Untitled",this.tool="terrain",this.tileType=et.PATH,this.height=1,this.unitPlayer=1,this.unitClass="knight",this.unitLevel=1,this.unitFacing=Si(this.unitPlayer),this._painting=!1,this._wantPaint=!1,this._dirty=!1,this._lastPaintKey=-1,this._isPanning=!1,this._isRotating=!1,this._ctrlOnDown=!1,this._shiftOnDown=!1,this._prevNdc=null,this._downPixel={x:0,y:0},this._isTouch=!1,this._pinchDist=null,this._pinchAngle=null,this._bind()}setEnabled(t){this.enabled=!!t,t?this.container.style.cursor="grab":(this._painting=!1,this._wantPaint=!1,this._dirty=!1,this._prevNdc=null,this._isPanning=!1,this._isRotating=!1)}_syncUi(t={}){let e=ot.value.editor||{};Rt({editor:{...e,mapName:this.mapName,tool:this.tool,tileType:this.tileType,height:this.height,unitPlayer:this.unitPlayer,unitClass:this.unitClass,unitLevel:this.unitLevel,unitFacing:{...this.unitFacing},w:this.state.world?.w??0,h:this.state.world?.h??0,unitCount:this.state.units.length,...t}})}setTool(t){this.tool=t,this._syncUi()}setTileType(t){this.tileType=t,this.tool="terrain",this._syncUi()}setHeight(t){this.height=Math.max(0,Math.min(2,t|0)),this.tool="terrain",this._syncUi()}setUnitPlayer(t){this.unitPlayer=t===2?2:1,this.unitFacing=Si(this.unitPlayer),this.tool="unit",this._syncUi()}setUnitClass(t){this.unitClass=t,this.tool="unit",this._syncUi()}setUnitLevel(t){this.unitLevel=Math.max(1,Math.min(3,t|0)),this.tool="unit",this._syncUi()}setUnitFacing(t){let e=Math.sign(t?.dx||0),n=Math.sign(t?.dy||0);Math.abs(e)+Math.abs(n)===1&&(this.unitFacing={dx:e,dy:n},this.tool="unit",this._syncUi())}setMapName(t){this.mapName=String(t||"Untitled"),this._syncUi()}open(t=se.gridW,e=se.gridH){let n=gh(t,e,"Untitled");this.load(n),this.setEnabled(!0)}load(t){let e=co(t);if(!e.ok)throw new Error(e.error);this.mapName=t.name||"Untitled",this.state.clearUnits(),this.units.clear();let n=ss(t);this.state.world=n,this.view.setWorld(n),this.bus.emit("worldRebuilt",{});let s=ho(t);for(let r of s){if(Zc.has(n.type[r.y][r.x])||this.state.getUnitAtTile(r.x,r.y))continue;let a=ns({id:this.state.ids.next(),player:r.player,classKey:r.class,x:r.x,y:r.y,level:r.level,tag:r.tag||null});r.facing&&(a.facing={dx:r.facing.dx,dy:r.facing.dy}),this.state.addUnit(a),this.units.addUnit(a)}this.units.updateBorders(),this.view.requestRender(),this._syncUi({error:""})}serialize(){return yh(this.state.world,this.state.units,this.mapName)}newBlank(t,e){let n=gh(t||this.state.world.w,e||this.state.world.h,this.mapName);this.load(n)}resize(t,e){t=Math.max(5,Math.min(50,t|0)),e=Math.max(5,Math.min(50,e|0));let n=this.state.world;if(!n||n.w===t&&n.h===e){this._syncUi();return}let s=Array.from({length:e},(l,c)=>Array.from({length:t},(h,u)=>c<n.h&&u<n.w?n.type[c][u]:et.GRASS)),r=Array.from({length:e},(l,c)=>Array.from({length:t},(h,u)=>c<n.h&&u<n.w?n.height[c][u]:0)),a=this.state.units.filter(l=>l.x<t&&l.y<e),o={version:1,name:this.mapName,w:t,h:e,type:s,height:r,units:a.map(l=>{let c={player:l.player,class:l.class,level:l.level,x:l.x,y:l.y,facing:l.facing||Si(l.player)};return l.tag&&(c.tag=l.tag),c})};this.load(o)}_rebuildWorldMeta(){let t=this.state.world,e=yh(t,[],this.mapName),n=ss(e);t.path=n.path,t.centerTiles=n.centerTiles,t.topBaseX=n.topBaseX,t.topBaseY=n.topBaseY,t.botBaseX=n.botBaseX,t.botBaseY=n.botBaseY}_flushTerrain(){if(this._dirty){this._rebuildWorldMeta(),this.view.setWorld(this.state.world),this.bus.emit("worldRebuilt",{}),this.units.clear();for(let t of this.state.units)this.units.addUnit(t);this.units.updateBorders(),this.view.requestRender(),this._dirty=!1,this._syncUi()}}applyTile(t,e){let n=this.state.world;if(!n||t<0||t>=n.w||e<0||e>=n.h)return;let s=e*n.w+t;if(s!==this._lastPaintKey){if(this._lastPaintKey=s,this.tool==="erase"){let r=this.state.getUnitAtTile(t,e);r&&(this.state.removeUnit(r),this.units.removeUnit(r),this._syncUi());return}if(this.tool==="unit"){if(Zc.has(n.type[e][t]))return;let r=this.state.getUnitAtTile(t,e);r&&(this.state.removeUnit(r),this.units.removeUnit(r));let a=ns({id:this.state.ids.next(),player:this.unitPlayer,classKey:this.unitClass,x:t,y:e,level:this.unitLevel});a.facing={...this.unitFacing},this.state.addUnit(a),this.units.addUnit(a),this.units.updateBorders(),this.view.requestRender(),this._syncUi();return}if(n.type[e][t]=this.tileType,n.height[e][t]=this.height,n.path[e][t]=!Zc.has(this.tileType),this._dirty=!0,Zc.has(this.tileType)){let r=this.state.getUnitAtTile(t,e);r&&(this.state.removeUnit(r),this.units.removeUnit(r))}}}_bind(){this._onPointerDown=this._onPointerDown.bind(this),this._onPointerMove=this._onPointerMove.bind(this),this._onPointerUp=this._onPointerUp.bind(this),this._onWheel=this._onWheel.bind(this),this._onContextMenu=t=>{this.enabled&&(this._isUiTarget(t.target)||t.preventDefault())},this._onTouchStart=this._onTouchStart.bind(this),this._onTouchMove=this._onTouchMove.bind(this),this._onTouchEnd=this._onTouchEnd.bind(this),window.addEventListener("pointerdown",this._onPointerDown),window.addEventListener("pointermove",this._onPointerMove),window.addEventListener("pointerup",this._onPointerUp),window.addEventListener("wheel",this._onWheel,{passive:!1}),window.addEventListener("contextmenu",this._onContextMenu),this.container.addEventListener("touchstart",this._onTouchStart,{passive:!1}),this.container.addEventListener("touchmove",this._onTouchMove,{passive:!1}),this.container.addEventListener("touchend",this._onTouchEnd,{passive:!1}),this.container.addEventListener("touchcancel",this._onTouchEnd,{passive:!1})}_isUiTarget(t){let e=t&&(t.nodeType===1?t:t.parentElement);return!!(e&&e.closest("app-root, #map-editor-panel, #mode-select-overlay:not(.hidden), button, input, select, textarea, a"))}_onPointerDown(t){if(!this.enabled||t.pointerType==="touch"||this._isUiTarget(t.target))return;let e=t.button===1||t.button===2;this._downPixel={x:t.clientX,y:t.clientY},this._isTouch=!1,this._ctrlOnDown=t.ctrlKey,this._shiftOnDown=t.shiftKey,this._prevNdc=hn(this.container,t.clientX,t.clientY),this._wantPaint=t.button===0&&!t.ctrlKey&&!e,this._painting=this._wantPaint&&t.shiftKey,this._lastPaintKey=-1,e&&t.preventDefault(),this.container.style.cursor=this._painting?"crosshair":"grab"}_onPointerMove(t){!this.enabled||t.pointerType==="touch"||this._drag(t.clientX,t.clientY,t.ctrlKey,t.shiftKey)}_drag(t,e,n,s=!1){if(this._prevNdc==null)return;let r=t-this._downPixel.x,a=e-this._downPixel.y;if(!this._isPanning&&!this._isRotating&&!this._painting&&(Math.abs(r)>ny||Math.abs(a)>ny)&&(n||this._ctrlOnDown?(this._isRotating=!0,this._wantPaint=!1):this._wantPaint&&(s||this._shiftOnDown||this._painting)?this._painting=!0:(this._isPanning=!0,this._wantPaint=!1),this.camera.disableFollow()),this._isRotating)this.camera.rotate(r,a),this._downPixel={x:t,y:e},this.container.style.cursor="grabbing";else if(this._isPanning){let o=hn(this.container,t,e);this.camera.panFromNdc(this._prevNdc,o,1),this._prevNdc=o,this.container.style.cursor="grabbing"}else if(this._painting){let o=hn(this.container,t,e),l=this.pickTile(o.x,o.y);l&&this.applyTile(l.gx,l.gy),this.container.style.cursor="crosshair"}}_onPointerUp(t){!this.enabled||t.pointerType==="touch"||this._endDrag(t.clientX,t.clientY)}_endDrag(t,e){if(this._prevNdc!=null&&!this._isPanning&&!this._isRotating&&this._wantPaint){let n=hn(this.container,t,e),s=this.pickTile(n.x,n.y);s&&this.applyTile(s.gx,s.gy)}this._flushTerrain(),this._prevNdc=null,this._isPanning=!1,this._isRotating=!1,this._ctrlOnDown=!1,this._shiftOnDown=!1,this._painting=!1,this._wantPaint=!1,this._lastPaintKey=-1,this.container.style.cursor=(this.enabled,"grab")}_onWheel(t){this.enabled&&(this._isUiTarget(t.target)||(t.preventDefault(),this.camera.disableFollow(),this.camera.zoom(t.deltaY)))}_touchCoords(t){return t.touches&&t.touches.length>0?{x:t.touches[0].clientX,y:t.touches[0].clientY}:t.changedTouches&&t.changedTouches.length>0?{x:t.changedTouches[0].clientX,y:t.changedTouches[0].clientY}:{x:0,y:0}}_touchDistance(t){return!t||t.length<2?0:Math.hypot(t[1].clientX-t[0].clientX,t[1].clientY-t[0].clientY)}_touchAngle(t){return Math.atan2(t[1].clientY-t[0].clientY,t[1].clientX-t[0].clientX)}_beginTwoFingerTouch(t){this._pinchDist=this._touchDistance(t),this._pinchAngle=this._touchAngle(t),this._prevNdc=null,this._isPanning=!1,this._isRotating=!1,this._painting=!1}_onTouchStart(t){if(!this.enabled||this._isUiTarget(t.target))return;if(t.touches.length===2){this._beginTwoFingerTouch(t.touches);return}if(t.touches.length!==1)return;this._pinchDist=null,this._pinchAngle=null;let e=this._touchCoords(t);this._downPixel={x:e.x,y:e.y},this._isTouch=!0,this._ctrlOnDown=!1,this._shiftOnDown=!1,this._prevNdc=hn(this.container,e.x,e.y),this._wantPaint=!0,this._painting=!1,this._lastPaintKey=-1}_onTouchMove(t){if(!this.enabled||this._isUiTarget(t.target))return;if(t.touches.length===2){if(t.preventDefault(),this._pinchDist==null){this._beginTwoFingerTouch(t.touches);return}let n=this._touchDistance(t.touches),s=this._touchAngle(t.touches);if(this._pinchDist!=null&&this._pinchDist>0&&(this.camera.disableFollow(),this.camera.zoom(-(n-this._pinchDist),.15)),this._pinchAngle!=null){let r=HE(s-this._pinchAngle);Math.abs(r)>.001&&(this.camera.disableFollow(),this.camera.rotate(-r/BE,0))}this._pinchDist=n,this._pinchAngle=s;return}if(t.touches.length!==1)return;t.preventDefault();let e=this._touchCoords(t);this._drag(e.x,e.y,!1,!1)}_onTouchEnd(t){if(!this.enabled)return;if(t.touches.length===1){this._pinchDist=null,this._pinchAngle=null;let n=t.touches[0];this._downPixel={x:n.clientX,y:n.clientY},this._isTouch=!0,this._prevNdc=hn(this.container,n.clientX,n.clientY),this._wantPaint=!0,this._painting=!1,this._lastPaintKey=-1;return}if(t.touches.length<2&&(this._pinchDist=null,this._pinchAngle=null),t.touches.length>=1)return;let e=this._touchCoords(t);this._isTouch=!1,this._endDrag(e.x,e.y)}};var zE=6e4,VE=yc(()=>ot.value.turnCount),GE=yc(()=>{let{screen:i,phase:t,menuOpen:e,isHumanTurn:n,draft:s}=ot.value;return i!=="game"||e?!1:t==="playing"?!n:t==="draft"&&!!s&&!s.isHumanTurn});function iy(){if(!navigator.wakeLock)return;let i=!1,t=!1,e=null,n=0,s=async()=>{if(!(!i||t||document.hidden||e&&!e.released)){t=!0;try{e=await navigator.wakeLock.request("screen")}catch{}t=!1,i||e?.release()}},r=()=>{i=!1,e?.release()};document.addEventListener("visibilitychange",s),gi(()=>{VE.value,clearTimeout(n),GE.value?(i=!0,s()):n=setTimeout(r,zE)})}var $E=14,WE=1600,XE=new Set([et.TREE,et.WATER,et.ROCK]);function qE(){if(O1())return;let i=document.getElementById("canvas-wrap"),t=new Qa,e=new io({seed:Date.now()});e.world=ch({w:se.gridW,h:se.gridH,centerPlazaRadius:se.centerPlazaRadius,seed:e.rng.next()*1e9});let n=new lo(e,t),s=zm(i,e,t);n.setAnimator(s.animator);let r=new jl(s.view,s.tween),a=I=>n.dispatch(I),o=I=>a(I),l=()=>ot.value.preferences,c=new dc({state:e,bus:t,dispatch:o,speed:()=>m()}),h=new hc({view:s.view,state:e,controller:n,camera:r,highlights:s.highlights,bus:t,dispatch:o,rally:c,units:s.units,choosesFacing:()=>l().chooseFacing}),u=new Jc({view:s.view,state:e,camera:r,units:s.units,bus:t});d1(e,t,c);let f=new Xc(l().volume);G1(t,e,f);let m=()=>{let{menuOpen:I,gameMode:X,skipping:lt}=ot.value;return I&&X!=="online"?0:lt?$E:l().speed};gi(()=>{s.tween.timeScale=m(),f.muted=ot.value.skipping,f.setVolume(l().volume)}),t.on("turnChanged",()=>{let I=e.isHumanTurn()&&!c.controls();ot.value.skipping&&(I||e.gameMode==="cvcpu")&&Rt({skipping:!1})});let g=()=>s.highlights.clear();t.on("draftStarted",g),t.on("draftTurnChanged",()=>{e.draft.pendingClassKey||g()}),t.on("draftPickChosen",({placementTiles:I})=>{if(!I?.length||(s.highlights.show(I,"placement"),!ot.value.draft?.isHumanTurn))return;let X=I[I.length>>1];r.centerOn(X.gx,X.gy)}),t.on("unitPlaced",g),t.on("draftComplete",g);let y=I=>e.isCPUPlayer(I);new qc({state:e,controller:n,bus:t,isCPU:y}),new Kc({state:e,controller:n,bus:t,isCPU:y,speed:m});let d=({unit:I}={})=>{I&&r.centerOn(I.x,I.y)};t.on("turnChanged",d),t.on("playingStarted",d),s.units.cameraFollow=(I,X)=>r.follow(I,X,e.isHumanTurn()&&!c.controls()?"loose":"close");let p=null;t.on("draftComplete",()=>{Rt({battleStart:!0,draft:null}),p=setTimeout(()=>{n.startPlaying(),Rt({battleStart:!1})},WE)});let x=()=>{let I=ot.value.danger&&e.phase==="playing",X=e.isHumanTurn()?e.currentPlayer:e.localPlayerNumber;s.highlights.showDanger(I?$1(e,e.getLivingUnits().filter(lt=>lt.player!==X)):[])};for(let I of["turnChanged","actionResolved","unitDied","worldRebuilt","gameOver"])t.on(I,x);let _=()=>{let I=e.phase==="playing"?c.views():[];s.highlights.showRally(I.find(X=>X.player===e.currentPlayer)??I[0])};for(let I of["rallyChanged","turnChanged","actionResolved","unitDied"])t.on(I,_);let b=null,R=1,w=0,A=null;function W(){A!=null&&(clearTimeout(A),A=null)}function v(){clearTimeout(p),c.reset(),Rt({menuOpen:!1,battleStart:!1,skipping:!1,actionPreview:null,previewUnit:null,danger:!1})}let T=null;function F(I,{continueSeries:X=!1}={}){W(),v(),T=I,u.setEnabled(!1),h.enabled=!0,e.gameMode=I.mode,e.story=null,e.aiDifficulty=I.aiDifficulty||Wn,e.aiDraftPreference=I.aiDraftPreference||"auto";let lt=I.seed!=null?I.seed:Date.now()>>>0;I.mode==="cvcpu"?X||(b={...I},delete b.seed,R=Math.max(1,Number(I.numGames)||1),w=0,Nf()):(b=null,R=1,w=0);let ft=(I.mode==="pvp"||I.mode==="online")&&I.mapMode==="short",bt=Math.min(I.numUnits||se.draftPicksPerPlayer,12);e.settings=Gr({gridW:ft?27:I.gridW||se.gridW,gridH:ft?15:I.gridH||se.gridH,centerPlazaRadius:ft?.35:I.centerPlazaRadius||se.centerPlazaRadius,maxTurns:ft?zr(bt,df.maxTurns):I.maxTurns||zr(bt),draftPicksPerPlayer:bt,moveDurationMs:I.moveDurationMs!=null?I.moveDurationMs:se.moveDurationMs}),e.rng.reseed(lt),e.clearUnits(),e.world=ch({w:e.settings.gridW,h:e.settings.gridH,centerPlazaRadius:e.settings.centerPlazaRadius,seed:lt}),s.view.setWorld(e.world),t.emit("worldRebuilt",{}),h.clearSelection(),Rt({screen:"game",phase:"draft",gameMode:I.mode,gameOver:null,battleStart:!1,previewUnit:null,story:null}),fh(n.ctx)}function j(I){let X=e.world,lt=ho(I);for(let ft of lt){if(XE.has(X.type[ft.y][ft.x])||e.getUnitAtTile(ft.x,ft.y))continue;let bt=ns({id:e.ids.next(),player:ft.player,classKey:ft.class,x:ft.x,y:ft.y,level:ft.level,tag:ft.tag||null});ft.facing&&(bt.facing={dx:ft.facing.dx,dy:ft.facing.dy}),e.addUnit(bt),s.units.addUnit(bt)}s.units.updateBorders()}function K(I){let X=Ds(I);if(!X)return;W(),v(),b=null,u.setEnabled(!1),h.enabled=!0,nt();let lt=Cc(X.id),ft=Date.now()>>>0;e.gameMode="story",e.story={stageId:X.id,stageIndex:lt,objectives:X.objectives||{win:[{type:"eliminate"}],lose:[]}},e.aiDifficulty=ot.value.storyDifficulty,e.aiDraftPreference="auto",e.playerNames={1:"You",2:"Enemy"},e.localPlayerNumber=1,e.settings=Gr({gridW:X.map.w,gridH:X.map.h,maxTurns:X.maxTurns||se.maxTurns,draftPicksPerPlayer:X.maxPlayerUnits||se.draftPicksPerPlayer,moveDurationMs:se.moveDurationMs}),e.rng.reseed(ft),e.clearUnits(),s.units.clear(),e.world=ss(X.map),s.view.setWorld(e.world),t.emit("worldRebuilt",{}),j(X.map),h.clearSelection();let bt=Rc(X.classPool);Rt({screen:"game",phase:"draft",gameMode:"story",gameOver:null,battleStart:!1,previewUnit:null,story:{stageId:X.id,stageIndex:lt,objectives:[]}}),fh(n.ctx,{players:[1],picksPerPlayer:X.maxPlayerUnits,classPool:bt}),r.centerOn(Math.floor(e.world.w/2),Math.floor(e.world.h/2))}t.on("gameOver",()=>{if(e.gameMode!=="cvcpu"||!b)return;if(w++,w<R){let X=ot.value.gameOver;X&&Rt({gameOver:{...X,classRecord:null}}),W(),A=setTimeout(()=>{A=null,F({...b},{continueSeries:!0})},2e3)}});function P(){W(),v(),b=null,R=1,w=0,e.phase="draft",e.story=null,u.setEnabled(!1),h.enabled=!0,h.clearSelection(),s.units.clear(),e.clearUnits(),Rt({screen:"mode-select",gameOver:null,battleStart:!1,draft:null,previewUnit:null,selectedUnit:null,editor:null,story:null})}function N(I){let X=new Blob([JSON.stringify(I,null,2)],{type:"application/json"}),lt=URL.createObjectURL(X),ft=document.createElement("a"),bt=String(I.name||"map").replace(/[^\w\-]+/g,"_").slice(0,40);ft.href=lt,ft.download=`${bt||"map"}.json`,ft.click(),URL.revokeObjectURL(lt)}let B=null,J=null,U=0,D="",Z="Player 1",tt="Player 2";function nt(){if(B&&B.transport)try{B.transport.close()}catch{}B=null,a=I=>n.dispatch(I)}function H(I,X){e.localPlayerNumber=I,e.playerNames={1:X[1]||"Player 1",2:X[2]||"Player 2"},a=lt=>B.netplay.sendLocal(lt),F({mode:"online",mapMode:J.mapMode,numUnits:J.numUnits,seed:U}),B.netplay.markReady(),Rt({online:null})}function Q(I,X){B.netplay=new Wc({transport:B.transport,controller:n,localPlayerNumber:I}),H(I,X)}function ht(){ot.value.online&&Rt({online:{...ot.value.online,error:"Connection lost."}})}Y.onlineStart=I=>{J=I,nt(),Rt({online:{view:"menu",error:""}})},Y.onlineCancel=()=>{nt(),Rt({online:null})},Y.onlineHost=async I=>{D=I||"Player 1",U=(Date.now()^Math.random()*4294967295)>>>0;let X=new Ka;B={transport:X,netplay:null},X.onOpen=()=>Q(1,{1:D,2:tt}),X.onClose=ht;try{let lt=await X.createOffer(),ft=btoa(JSON.stringify({sdp:lt,seed:U,cfg:J,name:D}));Rt({online:{view:"hosting",offer:ft,error:""}})}catch(lt){Rt({online:{view:"menu",error:lt.message||"Failed to create offer."}})}},Y.onlineHostConnect=async I=>{if(!(!B||!B.transport))try{let{sdp:X,name:lt}=JSON.parse(atob(String(I).trim()));tt=lt||"Player 2";let ft=ot.value.online||{};Rt({online:{...ft,error:"",waiting:!0}}),await B.transport.acceptAnswer(X)}catch(X){let lt=ot.value.online||{};Rt({online:{...lt,waiting:!1,error:X.message||"Invalid reply code."}})}},Y.onlineJoin=async(I,X)=>{D=X||"Player 2";try{let lt=JSON.parse(atob(String(I).trim()));U=lt.seed,J=lt.cfg||{mapMode:"long",numUnits:se.draftPicksPerPlayer},Z=lt.name||"Player 1";let ft=new Ka;B={transport:ft,netplay:null},ft.onOpen=()=>Q(2,{1:Z,2:D}),ft.onClose=ht;let bt=await ft.acceptOffer(lt.sdp),Yt=btoa(JSON.stringify({sdp:bt,name:D}));Rt({online:{view:"joined",answer:Yt,error:""}})}catch(lt){Rt({online:{view:"joining",error:lt.message||"Invalid host code."}})}},Y.startMatch=I=>F(I),Y.toModeSelect=()=>{nt(),P()},Y.openStorySelect=()=>{nt(),v(),e.phase="draft",W(),b=null,u.setEnabled(!1),h.enabled=!0,h.clearSelection(),s.units.clear(),e.clearUnits(),e.story=null,Rt({screen:"story-select",gameOver:null,battleStart:!1,draft:null,previewUnit:null,selectedUnit:null,editor:null,story:null,unlockedStageIndex:Id()})},Y.startStage=I=>K(I),Y.setStoryDifficulty=I=>Rt({storyDifficulty:Xg(I)}),Y.retryStage=()=>{let I=e.story?.stageId||ot.value.gameOver?.stageId;I&&K(I)},Y.nextStage=()=>{let I=ot.value.gameOver,X=I?.nextStageIndex!=null?I.nextStageIndex:e.story?e.story.stageIndex+1:-1,lt=Un[X];lt?K(lt.id):Y.openStorySelect()},Y.draftPick=I=>{e.gameMode==="online"&&n.currentDraftPlayer!==e.localPlayerNumber||o({type:"draftPick",classKey:I})},Y.attack=()=>h.enterAttackMode(),Y.skill=I=>h.enterSkillMode(I),Y.endTurn=()=>h.endTurn(),Y.confirmFacing=()=>h.confirmFacing(),Y.undoMove=()=>h.undoMove(),Y.confirmAction=()=>h.commitFocused(),Y.cancel=()=>h.cancel(),Y.planRally=()=>h.enterRallyMode(),Y.startRally=()=>c.confirm(),Y.toggleRallyUnit=(I,X)=>c.toggle(I,X),Y.stopRally=I=>c.stop(I),Y.openSkills=()=>{let{isHumanTurn:I,actionState:X,availableSkills:lt,skillsOpen:ft}=ot.value;I&&!X.hasAttacked&&lt.length&&Rt({skillsOpen:!ft})},Y.toggleDanger=()=>{Rt({danger:!ot.value.danger}),x()},Y.followUnit=(I,X)=>s.tags.follow(I,X),Y.previewDamage=(I,X)=>s.tags.preview(I,X),Y.setPreference=(I,X)=>Rt({preferences:Jg({...l(),[I]:X})}),Y.cycleSpeed=()=>Y.setPreference("speed",l().speed===2?1:2),Y.skipTurn=()=>Rt({skipping:!0}),Y.playSound=I=>f.play(I),Y.openMenu=()=>Rt({menuOpen:!0}),Y.closeMenu=()=>Rt({menuOpen:!1}),Y.restart=()=>e.story?K(e.story.stageId):F(T),Y.quit=()=>e.story?Y.openStorySelect():Y.toModeSelect(),new Hc({input:h,state:e,view:s.view,camera:r,actions:Y,isPlaying:()=>ot.value.screen==="game"&&!ot.value.menuOpen&&!ot.value.gameOver,describe:I=>Rt({cursorText:W1(e,h,I)})}),Y.openEditor=()=>{nt(),W(),b=null,e.story=null,h.clearSelection(),h.enabled=!1,s.units.clear(),e.clearUnits(),Rt({screen:"editor",gameOver:null,battleStart:!1,draft:null,previewUnit:null,selectedUnit:null,editor:{},story:null}),u.open(se.gridW,se.gridH),r.centerOn(Math.floor(e.world.w/2),Math.floor(e.world.h/2))},Y.closeEditor=()=>{u.setEnabled(!1),P()},Y.editorSetTool=I=>u.setTool(I),Y.editorSetTileType=I=>u.setTileType(I),Y.editorSetHeight=I=>u.setHeight(I),Y.editorSetUnitPlayer=I=>u.setUnitPlayer(I),Y.editorSetUnitClass=I=>u.setUnitClass(I),Y.editorSetUnitLevel=I=>u.setUnitLevel(I),Y.editorSetUnitFacing=I=>u.setUnitFacing(I),Y.editorSetName=I=>u.setMapName(I),Y.editorResize=(I,X)=>u.resize(I,X),Y.editorNew=()=>u.newBlank(),Y.editorSave=()=>N(u.serialize()),Y.editorLoad=I=>{try{u.load(I)}catch(X){Rt({editor:{...ot.value.editor||{},error:X.message||"Invalid map."}})}},Y.editorError=I=>{Rt({editor:{...ot.value.editor||{},error:I||"Error."}})},Rt({screen:"mode-select"}),N1(),iy()}qE();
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
