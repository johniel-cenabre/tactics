var qo=class{constructor(){this._handlers=new Map}on(t,e){let n=this._handlers.get(t);return n||(n=new Set,this._handlers.set(t,n)),n.add(e),()=>n.delete(e)}emit(t,e){let n=this._handlers.get(t);if(n)for(let s of[...n])s(e)}};var de={gridW:35,gridH:25,centerPlazaRadius:.29,maxTurns:200,draftPicksPerPlayer:7,moveDurationMs:300},n0={gridW:27,gridH:15,centerPlazaRadius:.35,maxTurns:100},H_=20;function Ea(i,t=de.maxTurns){return t+Math.max(0,i-de.draftPicksPerPlayer)*H_}var i0=45,s0=30,Ko=3,Aa=typeof window<"u"&&(window.location.hostname==="localhost"||window.location.hostname==="127.0.0.1"||window.location.search.includes("dev=1"));function Ra(i={}){return{...de,...i}}var Yo=class{constructor(t=1){this._next=t}next(){return this._next++}reset(t=1){this._next=t}};function z_(i){let t=0;for(let e=0;e<i.length;e++)t=Math.imul(31,t)+i.charCodeAt(e),t=t>>>0;return t}function Zo(i){let t=typeof i=="string"?z_(i):i>>>0;return function(){t=t+1831565813>>>0;let n=Math.imul(t^t>>>15,t|1);return n=(n^n>>>7)>>>0,n/4294967296}}var Jo=class{constructor(t=Date.now()){this.reseed(t)}reseed(t){this.seed=t,this._next=Zo(t)}next(){return this._next()}noise(...t){return Zo(t.reduce((e,n)=>Math.imul(e^n,1540483477)^e>>>15,this.seed>>>0))()}range(t,e){return t+this._next()*(e-t)}int(t,e){return Math.floor(t+this._next()*(e-t+1))}pick(t){return t[Math.floor(this._next()*t.length)]}shuffle(t){for(let e=t.length-1;e>0;e--){let n=Math.floor(this._next()*(e+1));[t[e],t[n]]=[t[n],t[e]]}return t}};var lr=[{value:"easy",label:"Easy"},{value:"normal",label:"Normal"},{value:"hard",label:"Hard"}],ti="normal",_u="easy",Ui={easy:{plans:!1,weighs:!1,draft:"balanced"},normal:{plans:!0,weighs:!1,draft:"balanced"},hard:{plans:!0,weighs:!0,draft:"strongest"}},xe={kill:12,finishing:1.5,threat:.15,crowd:.4,outnumbered:3,death:25,heal:.9,urgentHeal:1.5,reanimate:14,sacrifice:6,levelUp:14,approach:2.6,engage:1.5,center:14,powerup:4,company:.15,whim:1,formation:.6};var jo=class{constructor({seed:t}={}){this.settings=Ra(),this.rng=new Jo(t??Date.now()),this.ids=new Yo(1),this.world=null,this.units=[],this.unitById=new Map,this.unitAtTileKey=new Map,this.phase="draft",this.gameMode="pvp",this.turnCount=0,this.round=1,this.currentPlayer=1,this.initiativeOrder=[],this.currentTurnIndex=0,this.hasMoved=!1,this.hasAttacked=!1,this.possession=null,this.lastMove=null,this.deadCorpseCount=0,this.deathOrderSeq=0,this.powerups=new Map,this.powerupSpawnedTurnsLeft={30:!1,20:!1,10:!1},this.draft=G_(),this.story=null,this.localPlayerNumber=1,this.playerNames={1:"Player 1",2:"Player 2"},this.missedTurns={1:0,2:0},this.aiDifficulty=ti,this.aiDraftPreference="auto"}tileKey(t,e){return e*this.world.w+t}addUnit(t){return this.units.push(t),this.unitById.set(t.id,t),t.hp>0&&this.unitAtTileKey.set(this.tileKey(t.x,t.y),t),t}getUnitById(t){return this.unitById.get(t)||null}getUnitAtTile(t,e){let n=this.unitAtTileKey.get(this.tileKey(t,e));return n&&n.hp>0?n:null}updateUnitTileIndex(t,e,n){if(e!=null&&n!=null){let s=this.tileKey(e,n);this.unitAtTileKey.get(s)===t&&this.unitAtTileKey.delete(s)}t.hp>0&&this.unitAtTileKey.set(this.tileKey(t.x,t.y),t)}removeUnitFromTileIndex(t){let e=this.tileKey(t.x,t.y);this.unitAtTileKey.get(e)===t&&this.unitAtTileKey.delete(e)}removeUnit(t){let e=this.units.indexOf(t);e>=0&&this.units.splice(e,1),this.unitById.delete(t.id),this.removeUnitFromTileIndex(t)}rebuildIndexes(){this.unitById.clear(),this.unitAtTileKey.clear();for(let t of this.units)this.unitById.set(t.id,t),t.hp>0&&this.unitAtTileKey.set(this.tileKey(t.x,t.y),t)}clearUnits(){this.units=[],this.unitById.clear(),this.unitAtTileKey.clear(),this.ids.reset(1),this.deadCorpseCount=0,this.deathOrderSeq=0}getLivingUnits(){return this.units.filter(t=>t.hp>0)}getLivingUnitsForPlayer(t){return this.units.filter(e=>e.hp>0&&e.player===t)}roundsLeft(){let t=this.settings.maxTurns-this.turnCount;return Math.ceil(t/Math.max(1,this.getLivingUnits().length))}getTurnUnit(){return this.initiativeOrder.length?this.getUnitById(this.initiativeOrder[this.currentTurnIndex]):null}getActiveUnit(){return this.possession?this.getUnitById(this.possession.unitId):this.getTurnUnit()}turnId(){return this.phase==="draft"?`pick ${this.draft.pickIndex}`:`turn ${this.turnCount}`}isHumanTurn(){return this.isLocalHuman(this.currentPlayer)}isLocalHuman(t){return this.gameMode==="online"?t===this.localPlayerNumber:!this.isCPUPlayer(t)}isCPUPlayer(t){return this.gameMode==="pvcpu"&&t===2||this.gameMode==="story"&&t===2||this.gameMode==="cvcpu"}};function G_(){return{order:[],totalPicks:0,pickIndex:0,pickCountByPlayer:{1:0,2:0},availableClasses:new Set,classOrder:[],pendingClassKey:null,selectedClassKey:null,placementTiles:[]}}var Q={PATH:0,GRASS:1,TREE:2,WATER:3,ROCK:4,BASE_TOP:5,BASE_BOTTOM:6,CENTER:7},r0={[Q.PATH]:2976557,[Q.GRASS]:2968109,[Q.TREE]:1719578,[Q.WATER]:1989278,[Q.ROCK]:4872778,[Q.BASE_TOP]:8014410,[Q.BASE_BOTTOM]:4872826,[Q.CENTER]:13940810};var Fn=(i,t,e)=>e*i.w+t;function Ne(i,t,e){if(t<0||t>=i.w||e<0||e>=i.h)return!1;let n=i.type[e][t];return!(n===Q.TREE||n===Q.WATER||n===Q.ROCK)}function a0(i,t,e,n,s){let r=n.x,a=n.y,o=n.x-e.x,l=n.y-e.y,c=Math.abs(o)>=Math.abs(l)?o>0?1:o<0?-1:0:0,h=Math.abs(l)>Math.abs(o)?l>0?1:l<0?-1:0:0;if(c===0&&h===0)return{newGx:r,newGy:a,collisionDamage:0};let u=0;for(let d=0;d<s;d++){let f=r+c,g=a+h,y=f<0||f>=i.w||g<0||g>=i.h,m=!Ne(i,f,g),p=t.some(_=>_.hp>0&&_.id!==n.id&&_.x===f&&_.y===g);if(y||m||p){let _=Math.max(1,u*3+Math.ceil((e.str||0)*.3));return{newGx:r,newGy:a,collisionDamage:_}}r=f,a=g,u++}return{newGx:r,newGy:a,collisionDamage:0}}function V_(i,t,e,n){let s=[],r=i,a=t,o=e,l=n,c=Math.abs(o-r),h=Math.abs(l-a),u=r<o?1:-1,d=a<l?1:-1,f=c-h;for(;s.push({x:r,y:a}),!(r===o&&a===l);){let g=2*f;g>-h&&(f-=h,r+=u),g<c&&(f+=c,a+=d)}return s}function Fe(i,t,e,n,s){let r=V_(t,e,n,s);for(let a=1;a<r.length-1;a++){let o=r[a];if(!Ne(i,o.x,o.y))return!1}return!0}function Di(i,t,e,n,s,r){let a=new Map;a.set(Fn(i,t,e),0);let o=[{x:t,y:e,d:0}],l=0,c=[[0,1],[0,-1],[1,0],[-1,0]],h=s!=null&&r!=null,u=h?new Set(s.filter(d=>d.hp>0&&d.player!==r.player).map(d=>Fn(i,d.x,d.y))):null;for(;l<o.length;){let{x:d,y:f,d:g}=o[l++];if(!(g>=n))for(let[y,m]of c){let p=d+y,_=f+m;if(!Ne(i,p,_)||h&&u.has(Fn(i,p,_)))continue;let x=Fn(i,p,_);if(a.has(x))continue;let w=g+1;a.set(x,w),o.push({x:p,y:_,d:w})}}return a}function cr(i,t,e,n){let s=new Map,r=Math.max(0,t-n),a=Math.min(i.w-1,t+n),o=Math.max(0,e-n),l=Math.min(i.h-1,e+n);for(let c=o;c<=l;c++)for(let h=r;h<=a;h++){let u=Math.abs(h-t)+Math.abs(c-e);u>=1&&u<=n&&s.set(Fn(i,h,c),u)}return s}function Qo(i,t,e,n,s,r,a){return vu(i,t,e,[{gx:n,gy:s}],r,a)?.path??null}function vu(i,t,e,n,s,r){if(!n||n.length===0)return null;let a=Fn(i,t,e),o=new Set;for(let g=0;g<n.length;g++){let y=n[g];y&&y.gx!=null&&y.gy!=null&&o.add(Fn(i,y.gx,y.gy))}if(o.size===0)return null;if(o.has(a))return{path:[{x:t,y:e}],target:{gx:t,gy:e}};let l=new Set(s.filter(g=>g.hp>0&&g.player!==r.player).map(g=>Fn(i,g.x,g.y))),c=new Map,h=[{x:t,y:e}],u=0;c.set(a,null);let d=[[0,1],[0,-1],[1,0],[-1,0]],f=(g,y)=>Ne(i,g,y)&&!l.has(Fn(i,g,y));for(;u<h.length;){let{x:g,y}=h[u++],m=Fn(i,g,y);if(o.has(m)){let p=[],_={x:g,y};for(;_;)p.unshift(_),_=c.get(Fn(i,_.x,_.y));return{path:p,target:{gx:g,gy:y}}}for(let p=0;p<d.length;p++){let _=g+d[p][0],x=y+d[p][1],w=Fn(i,_,x);c.has(w)||f(_,x)&&(c.set(w,{x:g,y}),h.push({x:_,y:x}))}}return null}function $_(i){return{hw:i.w*.95/2,hh:i.h*.95/2}}function Ca(i,t){let{hw:e,hh:n}=$_(i),s=Math.floor((t.x+e)/.95),r=Math.floor((t.z+n)/.95);return s<0||s>=i.w||r<0||r>=i.h?null:{gx:s,gy:r}}var $e=["knight","mage","monk","ghoul","lancer","hunter","assassin","berserker","witch","ninja","samurai","werewolf","paladin","exorcist","bandit","ranger","blacksmith","alchemist","vampire","necromancer","barbarian","cannibal","shaman","oracle","amazon","gladiator","druid","demon","fallen","treant"],ne={knight:{name:"Knight",gender:"male",role:"tank",hp:27,maxHp:27,mp:5,maxMp:5,str:14,agi:8,vit:14,dex:10,luk:4,int:7,range:1},mage:{name:"Mage",gender:"female",role:"caster",hp:16,maxHp:16,mp:22,maxMp:22,str:3,agi:3,vit:5,dex:4,luk:13,int:17,range:1},monk:{name:"Monk",gender:"male",role:"support",hp:24,maxHp:24,mp:13,maxMp:13,str:10,agi:10,vit:12,dex:9,luk:11,int:10,range:1},ghoul:{name:"Ghoul",gender:"male",role:"tank",hp:23,maxHp:23,mp:6,maxMp:6,str:12,agi:9,vit:9,dex:11,luk:9,int:5,range:1},lancer:{name:"Lancer",gender:"female",role:"melee",hp:22,maxHp:22,mp:7,maxMp:7,str:13,agi:11,vit:10,dex:7,luk:5,int:8,range:2},hunter:{name:"Hunter",gender:"female",role:"ranged",hp:18,maxHp:18,mp:9,maxMp:9,str:7,agi:5,vit:7,dex:16,luk:12,int:5,range:8},assassin:{name:"Assassin",gender:"female",role:"melee",hp:20,maxHp:20,mp:10,maxMp:10,str:9,agi:14,vit:6,dex:14,luk:10,int:4,range:1},berserker:{name:"Berserker",gender:"male",role:"tank",hp:30,maxHp:30,mp:3,maxMp:3,str:15,agi:7,vit:13,dex:8,luk:6,int:1,range:1},witch:{name:"Witch",gender:"female",role:"caster",hp:16,maxHp:16,mp:24,maxMp:24,str:5,agi:6,vit:4,dex:5,luk:14,int:14,range:3},ninja:{name:"Ninja",gender:"female",role:"melee",hp:21,maxHp:21,mp:11,maxMp:11,str:8,agi:15,vit:7,dex:12,luk:8,int:9,range:1},samurai:{name:"Samurai",gender:"male",role:"melee",hp:24,maxHp:24,mp:8,maxMp:8,str:11,agi:12,vit:8,dex:14,luk:7,int:6,range:1},werewolf:{name:"Werewolf",gender:"male",role:"tank",hp:25,maxHp:25,mp:4,maxMp:4,str:14,agi:13,vit:11,dex:6,luk:6,int:3,range:1},paladin:{name:"Paladin",gender:"male",role:"support",hp:26,maxHp:26,mp:12,maxMp:12,str:12,agi:8,vit:16,dex:8,luk:10,int:11,range:1},exorcist:{name:"Exorcist",gender:"male",role:"support",hp:21,maxHp:21,mp:14,maxMp:14,str:7,agi:5,vit:9,dex:6,luk:15,int:13,range:1},bandit:{name:"Bandit",gender:"male",role:"melee",hp:20,maxHp:20,mp:6,maxMp:6,str:9,agi:14,vit:6,dex:15,luk:13,int:4,range:1},ranger:{name:"Ranger",gender:"female",role:"ranged",hp:19,maxHp:19,mp:10,maxMp:10,str:8,agi:10,vit:8,dex:13,luk:7,int:6,range:5},blacksmith:{name:"Blacksmith",gender:"female",role:"support",hp:25,maxHp:25,mp:8,maxMp:8,str:13,agi:8,vit:12,dex:11,luk:12,int:2,range:1},alchemist:{name:"Alchemist",gender:"female",role:"ranged",hp:17,maxHp:17,mp:13,maxMp:13,str:6,agi:6,vit:10,dex:5,luk:8,int:11,range:5},vampire:{name:"Vampire",gender:"female",role:"caster",hp:18,maxHp:18,mp:16,maxMp:16,str:10,agi:12,vit:3,dex:4,luk:3,int:12,range:1},necromancer:{name:"Necromancer",gender:"male",role:"caster",hp:20,maxHp:20,mp:20,maxMp:20,str:4,agi:4,vit:7,dex:3,luk:11,int:15,range:1},barbarian:{name:"Barbarian",gender:"male",role:"tank",hp:40,maxHp:40,mp:4,maxMp:4,str:16,agi:4,vit:15,dex:6,luk:3,int:2,range:1},cannibal:{name:"Cannibal",gender:"male",role:"ranged",hp:22,maxHp:22,mp:7,maxMp:7,str:6,agi:11,vit:2,dex:13,luk:9,int:7,range:4},shaman:{name:"Shaman",gender:"male",role:"tank",hp:17,maxHp:17,mp:21,maxMp:21,str:4,agi:3,vit:3,dex:3,luk:16,int:16,range:4},oracle:{name:"Oracle",gender:"female",role:"support",hp:19,maxHp:19,mp:19,maxMp:19,str:5,agi:7,vit:4,dex:10,luk:14,int:10,range:3},amazon:{name:"Amazon",gender:"female",role:"ranged",hp:23,maxHp:23,mp:5,maxMp:5,str:11,agi:8,vit:11,dex:7,luk:4,int:3,range:3},gladiator:{name:"Gladiator",gender:"female",role:"melee",hp:21,maxHp:21,mp:8,maxMp:8,str:12,agi:10,vit:10,dex:9,luk:7,int:5,range:2},druid:{name:"Druid",gender:"male",role:"support",hp:22,maxHp:22,mp:13,maxMp:13,str:9,agi:7,vit:12,dex:8,luk:11,int:8,range:2},demon:{name:"Demon",gender:"female",role:"caster",hp:20,maxHp:20,mp:19,maxMp:19,str:4,agi:9,vit:6,dex:6,luk:6,int:9,range:1},fallen:{name:"Fallen",gender:"female",role:"caster",hp:18,maxHp:18,mp:17,maxMp:17,str:8,agi:11,vit:3,dex:11,luk:2,int:12,range:2},treant:{name:"Treant",gender:"male",role:"ranged",hp:29,maxHp:29,mp:6,maxMp:6,str:17,agi:2,vit:14,dex:5,luk:10,int:1,range:9}};var Oi={knight:[{name:"Brave",description:"Gain +1 STR and +1 VIT for 2 turns.",cost:4,target:"self",range:0,level:2,effectKey:"brave"},{name:"Dominate",description:"Steal 1 STR and 1 VIT from an enemy.",cost:6,target:"enemy",range:1,level:3,effectKey:"dominate"}],mage:[{name:"Arcane Bolt",description:"Deal INT-based damage to one enemy.",cost:9,target:"enemy",range:6,level:1,effectKey:"arcaneBolt"},{name:"Mana Drain",description:"Drain enemy MP based on INT.",cost:3,target:"enemy",range:6,level:2,effectKey:"manaDrain"}],monk:[{name:"Mantra",description:"Gain LUK based on INT for ally (3 turns) and self (2 turns).",cost:3,target:"ally",range:1,level:2,effectKey:"mantra"},{name:"Chakra",description:"Heal HP for both ally and self.",cost:5,target:"ally",range:4,level:3,effectKey:"chakra"}],ghoul:[{name:"Weaken",description:"Steal 2 VIT from an enemy.",cost:3,target:"enemy",range:1,level:2,effectKey:"weaken"},{name:"Feast",description:"Deal STR-based damage to enemy and heal self.",cost:4,target:"enemy",range:1,level:3,effectKey:"feast"}],lancer:[{name:"Impale",description:"Reduce target's AGI by 2 for 4 turns.",cost:3,target:"enemy",range:2,level:2,effectKey:"impale"},{name:"Pierce",description:"Deal STR-based damage through the defense.",cost:5,target:"enemy",range:2,level:3,effectKey:"pierce"}],hunter:[{name:"Focus",description:"Gain +3 DEX for 2 turns.",cost:3,target:"self",range:0,level:1,effectKey:"focus"},{name:"Snipe",description:"Deal long-ranged, DEX-based damage to one enemy.",cost:6,target:"enemy",range:12,level:2,effectKey:"snipe"}],assassin:[{name:"Cripple",description:"Steal 1 AGI from an enemy.",cost:3,target:"enemy",range:1,level:2,effectKey:"cripple"},{name:"Execute",description:"Deal AGI-based damage to one enemy.",cost:4,target:"enemy",range:1,level:3,effectKey:"execute"}],berserker:[{name:"Berserk",description:"Deal STR-based damage for -4 HP.",cost:0,hpCost:4,target:"enemy",range:1,level:2,effectKey:"berserk"},{name:"Bloodlust",description:"Gain STR and VIT based on lost HP for 1 turn.",cost:5,target:"self",range:0,level:3,effectKey:"bloodlust"}],witch:[{name:"Hex",description:"Steal 2 INT permanently and 3 VIT for 3 turns.",cost:5,target:"enemy",range:4,level:1,effectKey:"hex"},{name:"Drain",description:"Steal HP and MP from an enemy based on INT.",cost:8,target:"enemy",range:4,level:2,effectKey:"drain"}],ninja:[{name:"Blind",description:"Steal 1 DEX from an enemy.",cost:3,target:"enemy",range:1,level:2,effectKey:"blind"},{name:"Shuriken",description:"Deal DEX-based ranged attack.",cost:6,target:"enemy",range:4,level:3,effectKey:"shuriken"}],samurai:[{name:"Iaido",description:"Gain +1 STR and +1 DEX for 2 turns.",cost:4,target:"self",range:0,level:2,effectKey:"iaido"},{name:"Chokuto",description:"Deal STR+DEX-based damage to one enemy.",cost:7,target:"enemy",range:1,level:3,effectKey:"chokuto"}],werewolf:[{name:"Bite",description:"Deal STR+AGI-based damage to one enemy.",cost:5,target:"enemy",range:1,level:2,effectKey:"bite"},{name:"Howl",description:"Gain +2 STR and +2 AGI for 2 turns.",cost:6,target:"self",range:0,level:3,effectKey:"howl"}],paladin:[{name:"Sacrifice",description:"Heal ally for -3 HP.",cost:3,hpCost:3,target:"ally",range:3,level:2,effectKey:"sacrifice"},{name:"Judgement",description:"Deal damage based on lost HP.",cost:8,target:"enemy",range:1,level:3,effectKey:"judgement"}],exorcist:[{name:"Sanctuary",description:"Gain +1 ALL stats for ally (4 turns) and self (3 turns).",cost:6,target:"ally",range:4,level:1,effectKey:"sanctuary"},{name:"Exorcise",description:"Deal damage based on enemy lost HP.",cost:8,target:"enemy",range:3,level:2,effectKey:"exorcise"}],bandit:[{name:"Raid",description:"Steal 2 LUK from an enemy.",cost:3,target:"enemy",range:1,level:2,effectKey:"raid"},{name:"Ambush",description:"Deal LUK-based damage to one enemy.",cost:5,target:"enemy",range:1,level:3,effectKey:"ambush"}],ranger:[{name:"Wind walk",description:"Gain +3 AGI for 4 turns.",cost:4,target:"self",range:0,level:1,effectKey:"windWalk"},{name:"Power Shot",description:"Deal knockback damage to one enemy.",cost:7,target:"enemy",range:7,level:3,effectKey:"powerShot"}],blacksmith:[{name:"Forge",description:"Gain +2 STR for both ally and self for 2 turns.",cost:5,target:"ally",range:1,level:2,effectKey:"forge"},{name:"Fortify",description:"Gain +1 STR and +3 VIT for both ally and self for 2 turns.",cost:6,target:"ally",range:2,level:3,effectKey:"fortify"}],alchemist:[{name:"Poison",description:"Poison enemy for 3 turns.",cost:4,target:"enemy",range:6,level:1,effectKey:"poison"},{name:"Concoct",description:"Deal INT-based damage and add all of it to your LUK",cost:7,target:"enemy",range:7,level:2,effectKey:"concoct"}],vampire:[{name:"Gaze",description:"Steal 3 AGI and 3 VIT for 3 turns",cost:5,target:"enemy",range:4,level:1,effectKey:"gaze"},{name:"Blood Suck",description:"Absorb enemy HP based on your MP",cost:6,target:"enemy",range:1,level:2,effectKey:"bloodSuck"}],necromancer:[{name:"Debilitate",description:"Steal target's 3 HP and 3 VIT for 4 turns",cost:5,target:"enemy",range:5,level:1,effectKey:"debilitate"},{name:"Reanimate",description:"Resurrect dead unit to your control, and deal INT-based damage to enemies 1 tile away from it",cost:9,target:"self",range:0,radius:1,affects:"enemy",around:"risen",level:2,effectKey:"reanimate"}],barbarian:[{name:"War Cry",description:"Gain VIT and DEX based on lost HP for 3 turns, for -2 HP",cost:0,hpCost:2,target:"self",range:0,level:1,effectKey:"warCry"},{name:"Meteor Kick",description:"Drop kick an enemy from afar and land beside it. Reduce its AGI to 0 for 3 turns, for -2 HP",cost:2,hpCost:2,target:"enemy",range:5,leap:!0,level:2,effectKey:"meteorKick"}],cannibal:[{name:"Gnaw",description:"Deal STR based damage to heal self",cost:3,target:"enemy",range:1,level:2,effectKey:"gnaw"},{name:"Infect",description:"Poison enemy for 4 turns",cost:4,target:"enemy",range:6,level:3,effectKey:"infect"}],shaman:[{name:"Vodoo",description:"For 5 turns, share damage you take evenly with every target under Vodoo, and when one of them takes damage the others take 40% of it",cost:3,target:"enemy",range:5,level:1,effectKey:"vodoo"},{name:"Spirit Form",description:"Turn into the hero who died last, with their stats and skills at your level, for 3 turns. You keep Vodoo, your MP, your percentage of HP and your place in the turn order, lose MP before HP, and can move and act again right away",cost:4,target:"self",range:0,level:2,effectKey:"spiritForm"}],oracle:[{name:"Foresight",description:"Gain INT, DEX and MP based on INT for ally (3 turns) and self (2 turns)",cost:4,target:"ally",range:6,level:1,effectKey:"foresight"},{name:"Overheal",description:"Heal ally (3 turns) and self (2 turns)",cost:7,target:"ally",range:6,level:2,effectKey:"overheal"}],amazon:[{name:"Skewer",description:"Deal STR+DEX-based damage, and permanently lower AGI by half of it",cost:3,target:"enemy",range:3,level:2,effectKey:"skewer"},{name:"Rapid",description:"Your attacks and your skills on enemies strike twice for 1 turn",cost:4,target:"self",range:0,level:3,effectKey:"rapid"}],gladiator:[{name:"Charge",description:"Until the end of your next turn, add half your VIT to your STR but lose 70% of your VIT",cost:4,target:"self",range:0,level:2,effectKey:"charge"},{name:"Endure",description:"For 3 turns, if you fall you get up again on your next turn with 1 HP",cost:7,target:"self",range:0,level:3,effectKey:"endure"}],druid:[{name:"Link",description:"For 4 turns, split the damage an ally takes: 70% to them, 30% to you. Every linked ally gives you +1 STR",cost:4,target:"ally",notSelf:!0,range:4,level:1,effectKey:"link"},{name:"Bear Form",description:"For 3 turns, turn into a bear: linked allies give you +2 STR instead of +1, and you regain 2 HP each turn, plus 2 for every linked ally. They regain half as much",cost:6,target:"self",range:0,level:2,effectKey:"bearForm"}],demon:[{name:"Possess",description:"Take control of an ally, who moves and acts right away",cost:5,target:"ally",notSelf:!0,range:4,level:1,effectKey:"possess"},{name:"Hell Fire",description:"Only for an ally under Possess, with your MP: deal damage based on your INT, and burn for 2 turns based on your LUK",cost:6,target:"enemy",possessed:!0,range:1,level:2,effectKey:"hellFire"}],fallen:[{name:"Unholy Light",description:"Deal INT+LUK-based damage to both HP and MP",cost:5,target:"enemy",range:5,level:1,effectKey:"unholyLight"},{name:"Repent",description:"Give up all your HP and MP to damage every enemy within 4 tiles, based on what you had left",cost:0,allIn:!0,target:"self",range:0,radius:4,affects:"enemy",level:2,effectKey:"repent"}],treant:[{name:"Entangle",description:"Every enemy within 4 tiles loses 2 AGI for 3 turns, but you lose your next turn",cost:2,target:"self",range:0,radius:4,affects:"enemy",level:1,effectKey:"entangle"},{name:"Crushing Bough",description:"Deal STR+VIT+DEX-based damage to one enemy. Never misses",cost:4,target:"enemy",range:1,level:2,effectKey:"crushingBough"}]},W_=new Map(Object.values(Oi).flat().map(i=>[i.effectKey,i.name]));function tl(i){return W_.get(i)??i.replace(/([A-Z])/g," $1").replace(/^./,t=>t.toUpperCase()).trim()}var X_=[["hp","maxHp",1],["mp","maxMp",0]];function hr(i,t){i.tempBuffs=f0(i,i.tempBuffs,t,1)}function nl(i,t){i.tempDebuffs=f0(i,i.tempDebuffs,t,-1)}function l0(i){i.hp<=0||(i.tempBuffs=o0(i,i.tempBuffs,1),i.tempDebuffs=o0(i,i.tempDebuffs,-1))}function c0(i){for(let t of i.tempBuffs??[])el(i,t,{},1);for(let t of i.tempDebuffs??[])el(i,t,{},-1);i.tempBuffs=[],i.tempDebuffs=[]}function pn(i,t){let e=0;for(let n of i??[])e+=n[t]||0;return e}function Ni(i,t){return pn(i.tempBuffs,t)-pn(i.tempDebuffs,t)}function Fi(i){return!!i.tempBuffs?.some(t=>t.doubleAttack)}function ws(i,t=null){return Fi(i)&&(!t||t.target==="enemy")?2:1}function h0(i){return!!i.tempBuffs?.some(t=>t.endure)}function u0(i){let t=!!i.tempDebuffs?.some(e=>e.rest);return t&&(i.tempDebuffs=i.tempDebuffs.filter(e=>!e.rest)),t}function ur(i){return i.tempBuffs?.findLast(t=>t.look)?.look??i.class}var q_=.3;function dr(i,t){let e=t.tempBuffs?.find(n=>n.guard)?.guard;return e&&i.find(n=>n.id===e&&n.hp>0)||null}function Pa(i,t){return i.filter(e=>e.hp>0&&e.tempBuffs?.some(n=>n.guard===t.id))}var K_=1;function d0(i){return i.filter(t=>{let e=t.tempBuffs??[],n=e.find(a=>a.strPerLink)?.strPerLink??K_,s=t.hp>0?Pa(i,t).length*n:0;if(s===pn(e.filter(a=>a.links),"str"))return!1;let r=e.filter(a=>!a.links);return t.tempBuffs=s?[...r,{effectKey:"links",duration:1/0,links:!0,str:s}]:r,!0})}function fr(i){return Math.floor(i*q_)}function ei(i,t){return i.filter(e=>e.hp>0&&e.player!==t.player&&e.tempDebuffs?.some(n=>n.vodoo===t.id))}function Bi(i,t){let e=Math.floor(i/(t+1));return{own:i-e*t,each:e}}var Y_=.4;function pr(i,t){let e=(t.tempDebuffs??[]).map(n=>n.vodoo).filter(Boolean);return e.length?i.filter(n=>n.id!==t.id&&n.hp>0&&n.tempDebuffs?.some(s=>e.includes(s.vodoo))):[]}function bs(i){return i>0?Math.max(1,Math.floor(i*Y_)):0}function f0(i,t=[],e,n){let s=t.find(r=>r.effectKey===e.effectKey);return[...t.filter(r=>r!==s),el(i,s,e,n)]}function o0(i,t=[],e){let n=t.map(s=>({...s,duration:s.duration-1}));for(let s of n)s.duration<=0&&el(i,s,{},e);return n.filter(s=>s.duration>0)}function el(i,t={},e,n){let s={...e};for(let[r,a,o]of X_){if(!t[a]&&!e[a])continue;let l=i[r];i[a]+=n*((e[a]||0)-(t[a]||0)),i[r]=Math.max(o,l+n*((e[r]||0)-(t[r]||0))),s[r]=(t[r]||0)+n*(i[r]-l)}return s}function ni(i){return i===1?{dx:0,dy:-1}:{dx:0,dy:1}}function In(i,t,e,n){let s=Math.sign(e-i),r=Math.sign(n-t);return s===0&&r===0?null:{dx:s,dy:r}}function ii({id:i,player:t,classKey:e,x:n,y:s,level:r=1,tag:a=null}){let o=ne[e],l={id:i,player:t,x:n,y:s,level:1,tag:a,facing:ni(t),name:o.name,class:e,hp:o.hp,maxHp:o.maxHp,mp:o.mp,maxMp:o.maxMp,str:o.str,agi:o.agi,vit:o.vit,dex:o.dex,luk:o.luk,int:o.int,range:o.range};for(;l.level<r;)wu(l);return l}function wu(i){i.level+=1;let t=e=>Math.max(1,Math.ceil(e*1.1));for(let[e,n]of[["hp","maxHp"],["mp","maxMp"]]){let s=Ni(i,n);i[n]=t(i[n]-s)+s,i[e]=Math.min(i[n],i[e]+Math.ceil(i[n]*.24))}for(let e of[i,i.trueForm])if(e){for(let n of il)e[n]=t(e[n]);e.range>3&&(e.range=t(e.range))}i.trueForm&&(i.trueForm.maxHp=t(i.trueForm.maxHp))}function Be(i,t){return Math.max(0,(i[t]??0)+pn(i.tempBuffs,t)-pn(i.tempDebuffs,t))}function Je(i){let t=Be(i,"agi");return t>0?4+Math.floor(t*.48):0}function tv(i,t){let e=pn(i.tempBuffs,t),n=pn(i.tempDebuffs,t),s=String(i[t]??0);return e>0&&(s+=` <span class="stat-val-buff">+${e}</span>`),n>0&&(s+=` <span class="stat-val-debuff">-${n}</span>`),s}function si(i){return!!i&&(i.hp>0||!!i.downed)}function ev(i){return i&&i.hp>0&&i.hp<=i.maxHp*.25}var il=["str","agi","vit","dex","luk","int"];function nv(i){return{buffs:p0(i?.tempBuffs),debuffs:p0(i?.tempDebuffs)}}function p0(i=[]){return i.filter(t=>t.effectKey).map(t=>({name:tl(t.effectKey),detail:iv(t)}))}function iv({poison:i,heal:t,form:e,mpShield:n,rest:s,links:r,str:a}){return i>0?`${i} dmg/turn`:t>0?`${t} HP/turn`:[e&&ne[e].name,n&&"MP as HP",s&&"loses next turn",r&&`+${a} STR`].filter(Boolean).join(", ")}function Ia(i){if(!i)return null;let t={};for(let s of il)t[s]=tv(i,s);let{buffs:e,debuffs:n}=nv(i);return{id:i.id,player:i.player,name:i.name,class:i.class,level:i.level,hp:i.hp,maxHp:i.maxHp,mp:i.mp,maxMp:i.maxMp,range:i.range,lowHp:ev(i),poison:pn(i.tempDebuffs,"poison"),autoHeal:pn(i.tempBuffs,"heal"),buffs:e,debuffs:n,statsHtml:t}}function m0(i){return!!i.tempBuffs?.some(t=>t.mpShield)}function bn(i){return i.hp+(m0(i)?i.mp:0)}function Ss(i,t){let e=m0(i)?Math.min(i.mp,t):0,n=Math.min(i.hp,t-e);return i.mp-=e,i.hp-=n,{hp:n,mp:e}}var bu=.95,Su=1.03,Ms=1.12;function Hi(i,t){let e=t&&t.facing;if(!i||!e||e.dx===0&&e.dy===0)return 1;let n=i.x-t.x,s=i.y-t.y;if(n===0&&s===0)return 1;let r=Math.hypot(n,s),a=Math.hypot(e.dx,e.dy),o=n/r*(e.dx/a)+s/r*(e.dy/a);return o>=.5?bu:o<=-.5?Ms:Su}function Mu(i){return Math.max(.001,Be(i,"agi")*.9+Be(i,"luk")*.3)}function y0(i,t,e){return e.next()*Mu(t)<=Be(i,"dex")*Hi(i,t)}function La(i,t){let e=Be(i,"str")*.6+Be(i,"dex")*.2+Be(i,"int")*.1-(Be(t,"vit")*.3+Be(t,"luk")*.2);return Math.max(1,Math.floor(e))}function g0(i,t,e){let n=y0(i,t,e);return{isHit:n,damage:n?La(i,t):0}}function x0(i,t,e){let n=[g0(i,t,e)];return Fi(i)&&t.hp>0&&n.push(g0(i,t,e)),n}function Tu(i,t,e,n,s="vodoo"){if(!(n<=0))for(let r of e)Ss(r,n),i.emit("floatingText",{gx:r.x,gy:r.y,text:String(n),kind:s}),i.emit("unitStatsChanged",{unit:r}),r.hp<=0&&i.onDeath&&i.onDeath(r,t)}function Eu(i,t,e,n){Tu(i,n,pr(i.state.units,t),bs(e))}function Au(i,t,e,n){let s=dr(i.state.units,t),r=s?fr(e):0;return Tu(i,n,[s],r,"link"),e-r}function ka(i,t){let{attacker:e,victim:n}=t,s=t.amount;if(t.isHeal){let o=n.hp;return n.hp=Math.min(n.maxHp,n.hp+s),i.emit("unitHealed",{healer:e,target:n,amount:n.hp-o}),i.emit("floatingText",{gx:n.x,gy:n.y,text:`+${s}`,kind:"heal"}),i.emit("unitStatsChanged",{unit:n}),!0}let r=n===e,a=!0;if(t.preHit!==void 0?a=t.preHit:!r&&!t.isSpell&&(a=y0(e,n,i.rng)),a){!r&&!t.ignoreFacing&&(s=Math.max(1,Math.round(s*Hi(e,n))));let o=r?[]:ei(i.state.units,n),l=Bi(s,o.length);s=r?l.own:Au(i,n,l.own,e);let c=Ss(n,s);i.emit("unitDamaged",{attacker:e,victim:n,amount:c.hp+c.mp}),c.mp&&i.emit("floatingText",{gx:n.x,gy:n.y,text:`-${c.mp} MP`,kind:"mana"}),s>c.mp&&i.emit("floatingText",{gx:n.x,gy:n.y,text:String(s-c.mp),kind:"damage"}),i.emit("unitStatsChanged",{unit:n,selfCost:!!t.selfCost}),Tu(i,n,o,l.each),r||Eu(i,n,s,e),n.hp<=0&&i.onDeath&&i.onDeath(n,e)}else i.emit("floatingText",{gx:n.x,gy:n.y,text:"MISS",kind:"miss"});return a}function Ua(i,t,e,n){let s=i.units.filter(a=>a.id!==t.id),r={x:t.x,y:t.y,str:Be(t,"str")};return a0(i.world,s,r,e,n)}function _0(i,t,e,n){if(e.hp<=0)return;let{state:s}=i,r=Ua(s,t,e,n),a=e.x,o=e.y;e.x=r.newGx,e.y=r.newGy,s.updateUnitTileIndex(e,a,o),i.emit("unitKnockback",{unit:e,from:{gx:a,gy:o},to:{gx:r.newGx,gy:r.newGy}}),r.collisionDamage>0?(ka(i,{attacker:t,victim:e,amount:r.collisionDamage,preHit:!0,ignoreFacing:!0}),e.hp>0&&i.emit("powerupCheck",{unit:e})):e.hp>0&&i.emit("powerupCheck",{unit:e})}var ri=$e.reduce((i,t)=>(i[t]={battles:0,kills:0,deaths:0,wins:0,losses:0},i),{});function v0(){for(let i of $e)Object.assign(ri[i],{battles:0,kills:0,deaths:0,wins:0,losses:0})}function w0(i,t){if(!Aa)return;let e=(i?.trueForm??i)?.class;ri[e]&&ri[e].kills++,ri[t?.class]&&ri[t.class].deaths++}function b0(i,t){if(!Aa)return null;for(let n of i)!n||!ri[n.class]||(ri[n.class].battles++,t!=null&&(n.player===t?ri[n.class].wins++:ri[n.class].losses++));let e=$e.map(n=>{let s=ri[n],r=s.wins+s.losses||1;return{class:n,battles:s.battles,kills:s.kills,deaths:s.deaths,wins:s.wins,losses:s.losses,winRate:s.wins+s.losses>0?(s.wins/r*100).toFixed(1)+"%":"-",lossRate:s.wins+s.losses>0?(s.losses/r*100).toFixed(1)+"%":"-"}});return console.table(e),e}var sv=["class","range",...il];function sl(i,t){return i.filter(n=>n.hp<=0&&!n.downed&&n.class!==t.class).sort((n,s)=>(s.deathOrder??0)-(n.deathOrder??0))[0]??null}function M0(i,t){let{id:e,player:n,x:s,y:r,level:a}=i,o=S0(i);T0(i,S0(ii({id:e,player:n,classKey:t,x:s,y:r,level:a}))),i.trueForm=o}function Da(i){let t=i.trueForm;delete i.trueForm,T0(i,t)}function S0(i){let t={maxHp:i.maxHp-Ni(i,"maxHp")};for(let e of sv)t[e]=i[e];return t}function T0(i,t){let e=i.hp/Math.max(1,i.maxHp);Object.assign(i,t,{maxHp:t.maxHp+Ni(i,"maxHp")}),i.hp>0&&(i.hp=Math.max(1,Math.round(e*i.maxHp)))}var rl=(i,t)=>Be({...i,...i.trueForm},t),E0=(i,t)=>rl(t,"agi")-rl(i,"agi")||rl(t,"dex")-rl(i,"dex");function al(i){return i.units.filter(si).sort(E0).map(t=>t.id)}function rv(i,t){let e=i.getTurnUnit(),n=i.initiativeOrder.filter(l=>si(i.getUnitById(l))),s=n.indexOf(e.id),r=l=>E0(t,i.getUnitById(l))<0,a=n.findIndex((l,c)=>c>s&&r(l)),o=r(e.id)?s:a<0?n.length:a;n.splice(o,0,t.id),i.initiativeOrder=n,i.currentTurnIndex=n.indexOf(e.id)}function Ru(i,t,e){let n=[[0,1],[0,-1],[1,0],[-1,0]].map(([s,r])=>({x:t.x+s,y:t.y+r}));return[e,...n].find(({x:s,y:r})=>Ne(i.world,s,r)&&!i.getUnitAtTile(s,r))??null}function Cu(i,t){let e=i.filter(s=>s.hp<=0&&!s.downed&&!s.isReanimated),n=e.filter(s=>s.player===t.player);return(n.length?n:e).sort((s,r)=>(r.deathOrder??0)-(s.deathOrder??0))[0]??null}function A0(i,t){let e=Cu(i.units,t);return e&&Ru(i,t,e)}function R0(i,t,e){let{state:n}=i;if(!n.units.includes(e))return null;n.removeUnit(e),n.deadCorpseCount=Math.max(0,n.deadCorpseCount-1),i.emit("unitRemoved",{unit:e});let s=Ru(n,t,e);if(!s)return null;let r=_=>Math.max(1,Math.floor((_||0)*6/7)),a=r(e.maxHp-Ni(e,"maxHp")),o=r(e.maxMp-Ni(e,"maxMp")),{name:l,level:c,range:h,str:u,agi:d,vit:f,dex:g,luk:y,int:m}=e,p={id:n.ids.next(),player:t.player,x:s.x,y:s.y,facing:ni(t.player),name:`Reanimated ${l}`,class:e.class,level:c,range:h,hp:a,maxHp:a,mp:o,maxMp:o,str:r(u),agi:r(d),vit:r(f),dex:r(g),luk:r(y),int:r(m),isReanimated:!0};return n.addUnit(p),rv(n,p),i.emit("unitSummoned",{unit:p}),i.emit("initiativeChanged",{}),p}function C0(i,t){let{state:e}=i,n=Ru(e,t,t);return n?(Object.assign(t,{x:n.x,y:n.y,hp:1,downed:!1}),e.updateUnitTileIndex(t),i.emit("unitGotUp",{unit:t}),i.emit("floatingText",{gx:t.x,gy:t.y,text:"Endure",kind:"buff"}),i.emit("unitStatsChanged",{unit:t}),!0):!1}function ol(i,t,e){let{state:n}=i;if(t.trueForm&&Da(t),n.removeUnitFromTileIndex(t),h0(t)){t.downed=!0,c0(t),t.hp=0,i.emit("unitDowned",{unit:t});return}t.isReanimated||n.deadCorpseCount++,t.deathOrder=++n.deathOrderSeq,w0(e,t),i.emit("floatingText",{gx:t.x,gy:t.y,text:"DEAD",kind:"damage"}),i.emit("unitDied",{unit:t,killer:e})}function $n(i,t,{radius:e,affects:n},s=t){return i.filter(r=>r.hp>0&&r.id!==t.id&&r.player===t.player==(n==="ally")&&Math.abs(r.x-s.x)+Math.abs(r.y-s.y)<=e)}function Pu(i,t,{around:e}){return e==="risen"?A0(i,t):t}function ll(i,t,e){let n=Pu(i,t,e);return n?$n(i.units,t,e,n):[]}var av=new Set(["hp","maxHp"]);function Iu(i,t,e){let n=Math.min(e,Math.max(0,(i[t]??0)-1));return i[t]-=n,n}function ai(i,t,e,n){let s=Iu(t,e,n);return i[e]+=s,s}function cl(i,t,e){let{u:n,t:s,getEff:r,effectKey:a}=i,o=s.tempDebuffs?.find(h=>h.effectKey===a)??{},l=h=>(av.has(h)?s[h]:r(s,h))+(o[h]||0),c=Object.fromEntries(Object.entries(t).map(([h,u])=>[h,Math.min(u,Math.max(0,l(h)-1))]));return i.debuff(s,c,e),i.buff(n,c,e+1),c}var P0={brave(i){let{u:t}=i,e=1;i.buff(t,{str:e,vit:e},3),i.statText(t.x,t.y,`+${e} STR, +${e} VIT`,!0)},dominate(i){let{u:t,t:e}=i;if(!e)return;let n=ai(t,e,"str",1),s=ai(t,e,"vit",1);i.statText(e.x,e.y,`-${n} STR and -${s} VIT`,!1),i.statText(t.x,t.y,`+${n} STR and +${s} VIT`,!0)},mantra(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"int")*.3));i.buff(t,{luk:s},3),i.statText(t.x,t.y,`+${s} LUK`,!0),i.buff(e,{luk:s},3),i.statText(e.x,e.y,`+${s} LUK`,!0)},weaken(i){let{u:t,t:e}=i;if(!e)return;let n=ai(t,e,"vit",2);i.statText(e.x,e.y,`-${n} VIT`,!1),i.statText(t.x,t.y,`+${n} VIT`,!0)},impale(i){let{t}=i;if(!t)return;let e=2;i.debuff(t,{agi:e},4),i.statText(t.x,t.y,`-${e} AGI`,!1)},focus(i){let{u:t}=i,e=3;i.buff(t,{dex:e},3),i.statText(t.x,t.y,`+${e} DEX`,!0)},cripple(i){let{u:t,t:e}=i;if(!e)return;let n=ai(t,e,"agi",1);i.statText(e.x,e.y,`-${n} AGI`,!1),i.statText(t.x,t.y,`+${n} AGI`,!0)},bloodlust(i){let{u:t}=i,e=Math.max(1,Math.floor((t.maxHp-t.hp)*.2));i.buff(t,{str:e,vit:e},2),i.statText(t.x,t.y,`+${e} STR, +${e} VIT`,!0)},hex(i){let{u:t,t:e}=i;if(!e)return;let n=ai(t,e,"int",2),{vit:s}=cl(i,{vit:3},3);i.statText(e.x,e.y,`-${n} INT, -${s} VIT`,!1),i.statText(t.x,t.y,`+${n} INT, +${s} VIT`,!0)},blind(i){let{u:t,t:e}=i;if(!e)return;let n=ai(t,e,"dex",1);i.statText(e.x,e.y,`-${n} DEX`,!1),i.statText(t.x,t.y,`+${n} DEX`,!0)},iaido(i){let{u:t}=i,e=1;i.buff(t,{str:e,dex:e},3),i.statText(t.x,t.y,`+${e} STR, +${e} DEX`,!0)},howl(i){let{u:t}=i,e=2;i.buff(t,{str:e,agi:e},3),i.statText(t.x,t.y,`+${e} STR, +${e} AGI`,!0)},sanctuary(i){let{u:t,t:e}=i,n=1;for(let s of new Set([t,e]))i.buff(s,{str:n,vit:n,dex:n,agi:n,int:n,luk:n},4),s.hp<s.maxHp&&(s.hp+=n),i.statText(s.x,s.y,`+${n} ALL STATS`,!0)},raid(i){let{u:t,t:e}=i,n=ai(t,e,"luk",2);i.statText(e.x,e.y,`-${n} LUK`,!1),i.statText(t.x,t.y,`+${n} LUK`,!0)},windWalk(i){let{u:t}=i,e=3;i.buff(t,{agi:e},5),i.statText(t.x,t.y,`+${e} AGI`,!0)},forge(i){let{u:t,t:e}=i,n=2;i.buff(e,{str:n},2),i.buff(t,{str:n},3),i.statText(t.x,t.y,`+${n} STR`,!0),i.statText(e.x,e.y,`+${n} STR`,!0)},fortify(i){let{u:t,t:e}=i,n={str:1,vit:3};for(let s of[e,t])i.buff(s,n,s===t?3:2),i.statText(s.x,s.y,`+${n.str} STR, +${n.vit} VIT`,!0)},gaze(i){let{u:t,t:e}=i;if(!e)return;let{agi:n,vit:s}=cl(i,{agi:3,vit:3},3);i.statText(e.x,e.y,`-${n} AGI, -${s} VIT`,!1),i.statText(t.x,t.y,`+${n} AGI, +${s} VIT`,!0)},debilitate(i){let{u:t,t:e}=i;if(!e)return;let{hp:n,vit:s}=cl(i,{hp:3,maxHp:3,vit:3},4);i.statText(e.x,e.y,`-${n} HP, -${s} VIT`,!1),i.statText(t.x,t.y,`+${n} HP, +${s} VIT`,!0)},warCry(i){let{u:t}=i,e=Math.max(2,Math.ceil((t.maxHp-t.hp)*.3));i.buff(t,{vit:e,dex:e},4),i.statText(t.x,t.y,`+${e} VIT, +${e} DEX`,!0),i.damage(t,2,{selfCost:!0})},meteorKick(i){let{u:t,t:e,skill:n}=i;if(!e)return;let s=e.agi+pn(e.tempBuffs,"agi");i.debuff(e,{agi:s},3),i.statText(e.x,e.y,`-${s} AGI`,!1),i.damage(t,n.hpCost,{selfCost:!0})},foresight(i){let{u:t,t:e,getEff:n}=i,s=Math.max(2,Math.floor(n(t,"int")*.3));i.buff(t,{int:s,dex:s,mp:s,maxMp:s},3),i.statText(t.x,t.y,`+${s} INT, +${s} DEX, +${s} MP`,!0),e&&(i.buff(e,{int:s,dex:s,mp:s,maxMp:s},3),i.statText(e.x,e.y,`+${s} INT, +${s} DEX, +${s} MP`,!0))},overheal(i){let{u:t,t:e,getEff:n}=i,s=Math.max(1,Math.floor(n(t,"int")*.3+n(t,"luk")*.2));i.buff(t,{heal:s},3),i.statText(t.x,t.y,"Auto heal for 2 turns",!0),!(!e||e===t)&&(i.buff(e,{heal:s},3),i.statText(e.x,e.y,"Auto heal for 3 turns",!0))},rapid(i){let{u:t}=i;i.buff(t,{doubleAttack:!0},2),i.statText(t.x,t.y,"Strikes twice for 1 turn",!0)},charge(i){let{u:t,getEff:e,effectKey:n}=i,s=t.tempDebuffs?.find(l=>l.effectKey===n)?.vit??0,r=e(t,"vit")+s,a=Math.floor(r*.5),o=Math.floor(r*.7);i.debuff(t,{vit:o},2),i.buff(t,{str:a},2),i.statText(t.x,t.y,`+${a} STR, -${o} VIT`,!0)},endure(i){let{u:t}=i;i.buff(t,{endure:!0},4),i.statText(t.x,t.y,"Endure for 3 turns",!0)},link(i){let{u:t,t:e}=i;e&&(i.buff(e,{guard:t.id},4),i.statText(e.x,e.y,"Linked for 4 turns",!0))},bearForm(i){let{u:t,state:e}=i,n=Pa(e.units,t),s=2+2*n.length;i.buff(t,{strPerLink:2,heal:s,look:"bear"},4),i.changeLook?.(t),i.statText(t.x,t.y,`+${s} HP a turn`,!0);let r=Math.max(1,Math.floor(s/2));for(let a of n)i.buff(a,{heal:r},3),i.statText(a.x,a.y,`+${r} HP a turn`,!0)},entangle(i){let{u:t,state:e,skill:n}=i;for(let s of $n(e.units,t,n))i.debuff(s,{agi:2},3),i.statText(s.x,s.y,"-2 AGI",!1);i.debuff(t,{rest:!0},3)}};var I0={arcaneBolt(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"int")*.8-(n(e,"int")*.4+n(e,"luk")*.3)));i.damage(e,s,{spell:!0})},pierce(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.7));i.damage(e,s)},snipe(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"dex")*.7-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},execute(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"agi")*.8-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},berserk(i){let{u:t,t:e,getEff:n}=i;e&&(i.damage(e,Math.max(1,Math.floor(n(t,"str")*.85-(n(e,"vit")*.3+n(e,"luk")*.2)))),i.damage(t,4,{selfCost:!0}))},drain(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=n(e,"int")*.4+n(e,"luk")*.3,r=Math.max(1,Math.ceil(n(t,"int")*.6-s)),a=Math.min(e.mp,Math.max(1,Math.ceil(n(t,"int")*.4-s)));i.damage(e,r,{spell:!0}),i.damage(t,r,{heal:!0}),e.mp=Math.max(0,e.mp-a),t.mp=Math.min(t.maxMp,t.mp+a),i.statText(t.x,t.y,`+${r} HP and +${a} MP`,!0),i.statText(e.x,e.y,`-${r} HP and -${a} MP`,!1)},shuriken(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"dex")*.8-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},chokuto(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.6+n(t,"dex")*.5-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},bite(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.5+n(t,"agi")*.4-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},judgement(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(t.maxHp-t.hp-(n(e,"int")*.2+n(e,"luk")*.1)));i.damage(e,s,{spell:!0})},exorcise(i){let{t,getEff:e}=i;if(!t)return;let n=Math.max(1,Math.floor((t.maxHp-t.hp)*1.3-(e(t,"int")*.2+e(t,"luk")*.1)));i.damage(t,n,{spell:!0})},ambush(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"luk")*.8-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},feast(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.85-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)&&i.damage(t,s,{heal:!0})},concoct(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"int")*.8-(n(e,"int")*.4+n(e,"luk")*.2)));i.damage(e,s,{spell:!0}),t.luk+=s,i.statText(t.x,t.y,`+${s} LUK`,!0)},bloodSuck(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(t.mp*.6+n(t,"int")*.6-(e.hp*.3+n(e,"luk")*.1)));i.damage(e,s,{spell:!0})&&i.damage(t,s,{heal:!0})},gnaw(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*1.2-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s,{spell:!0}),i.damage(t,s,{heal:!0})},skewer(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"str")*.4+n(t,"dex")*.5-(n(e,"vit")*.3+n(e,"luk")*.2)));if(!i.damage(e,s))return;let r=Iu(e,"agi",Math.max(1,Math.floor(s/2)));i.statText(e.x,e.y,`-${r} AGI`,!1)},unholyLight(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"int")*.8+n(t,"luk")*.5-(n(e,"int")*.4+n(e,"luk")*.3)));i.damage(e,s,{spell:!0});let r=Math.min(e.mp,s);e.mp-=r,r&&i.statText(e.x,e.y,`-${r} MP`,!1)},hellFire(i){let{u:t,t:e,getEff:n,lender:s=t}=i;if(!e)return;let r=Math.max(1,Math.ceil(n(s,"int")*1.5-(n(e,"int")*.2+n(e,"luk")*.1)));i.damage(e,r,{spell:!0});let a=Math.max(1,Math.ceil(n(s,"luk")*.8-n(e,"luk")*.1));i.debuff(e,{poison:a},2),i.statText(e.x,e.y,`${a} burn for 2 turns`,!1)},repent(i){let{u:t,state:e,skill:n,getEff:s}=i,r=(t.hp+t.mp)*.5;for(let a of $n(e.units,t,n))i.damage(a,Math.max(1,Math.floor(r-(s(a,"int")*.2+s(a,"luk")*.1))),{spell:!0});t.mp=0,i.damage(t,t.hp,{selfCost:!0})},crushingBough(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.6+n(t,"vit")*.3+n(t,"dex")*.2-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s,{spell:!0})}};var L0={chakra(i){let{u:t,t:e,getEff:n}=i;i.damage(t,Math.max(1,Math.floor(n(t,"int")*.3+n(t,"luk")*.15)),{heal:!0}),!(!e||e===t)&&i.damage(e,Math.max(1,Math.floor(n(t,"int")*.3+n(e,"luk")*.15)),{heal:!0})},sacrifice(i){let{u:t,t:e,getEff:n}=i,s=Math.max(1,Math.floor(n(t,"int")*.5));i.damage(e,s,{heal:!0}),i.damage(t,3,{selfCost:!0})},manaDrain(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=ai(t,e,"mp",Math.max(1,Math.floor(n(e,"int")*.3)));t.mp=Math.min(t.maxMp,t.mp),i.statText(e.x,e.y,`-${s} MP`,!1),i.statText(t.x,t.y,`+${s} MP`,!0)}};var k0={poison(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"luk")*.4-n(e,"luk")*.1));i.debuff(e,{poison:s},3),i.statText(e.x,e.y,`${s} poison for 3 turns`,!1)},infect(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"luk")*.4-n(e,"luk")*.1));i.debuff(e,{poison:s},4),i.statText(e.x,e.y,`${s} poison for 4 turns`,!1)},vodoo(i){let{u:t,t:e}=i;e&&(i.debuff(e,{vodoo:t.id},5),i.statText(e.x,e.y,"Vodoo for 5 turns",!1))},spiritForm(i){let{u:t,state:e}=i,n=sl(e.units,t);n&&(i.buff(t,{form:n.class,mpShield:!0},4),i.transform(t,n.class),i.extraTurn(),i.statText(t.x,t.y,`${ne[n.class].name} for 3 turns`,!0))},possess(i){let{u:t,t:e,skill:n}=i;e&&(n.hpCost&&i.damage(t,n.hpCost,{selfCost:!0}),t.hp>0&&i.possess?.(e))},powerShot(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"dex")*.6+n(t,"str")*.3-(n(e,"vit")*.3+n(e,"luk")*.2)));if(i.damage(e,s)&&i.knockback){let a=1+Math.floor(s/5);i.knockback(t,e,a)}},reanimate(i){let{u:t,state:e,skill:n,getEff:s}=i,r=i.reanimate?i.reanimate(t):t;if(r)for(let a of $n(e.units,t,n,r))i.damage(a,Math.max(1,Math.ceil(s(t,"int")*.7-(s(a,"int")*.4+s(a,"luk")*.3))),{spell:!0})}};var ov={...P0,...I0,...L0,...k0};function hl(i){return ov[i]||null}function Oa(i,t,e){let n=Math.abs(t.x-e.x)+Math.abs(t.y-e.y),s={gx:t.x,gy:t.y},r=[n,0];for(let a=e.y-n;a<=e.y+n;a++)for(let o=e.x-n;o<=e.x+n;o++){let l=Math.abs(o-e.x)+Math.abs(a-e.y),c=(o-t.x)**2+(a-t.y)**2;l>r[0]||l===r[0]&&c>=r[1]||lv(i,t,o,a)&&(s={gx:o,gy:a},r=[l,c])}return s}function lv(i,t,e,n){if(!Ne(i.world,e,n))return!1;let s=i.getUnitAtTile(e,n);return!s||s.id===t.id}function U0(i,t,e){let n={gx:t.x,gy:t.y},s=Oa(i.state,t,e);Object.assign(t,{x:s.gx,y:s.gy}),t.facing=In(t.x,t.y,e.x,e.y)??t.facing,i.state.updateUnitTileIndex(t,n.gx,n.gy),i.emit("unitLeapt",{unit:t,target:e,from:n,to:s})}function D0(i){let t=Oi[i?.class]??[];return i?.trueForm?[...Oi[i.trueForm.class].filter(e=>e.effectKey!=="spiritForm"),...t]:t}function cv(i,t){let{possession:e}=i,n=e&&e.unitId===t?.id?i.getUnitById(e.by):null,s=D0(n).filter(r=>r.possessed).map(r=>({...r,lender:n}));return[...D0(t),...s]}function hv(i,t,e){let n=e.lender??t;return n.level<(e.level||1)?"level":e.possessed&&!e.lender?"possession":e.effectKey==="possess"&&i.possession?"possessing":e.effectKey==="reanimate"&&i.deadCorpseCount<=0||e.effectKey==="spiritForm"&&!sl(i.units,t)?"fallen":n.mp<(e.cost??0)?"cost":null}function Ln(i,t){return cv(i,t).map(e=>{let n=hv(i,t,e);return{...e,missing:n,disabled:!!n}})}function mr(i,t,e){let n=[],s=e.range||0,{world:r}=i,a=t.x,o=t.y;if(e.target==="self")return n.push({gx:a,gy:o,targetUnit:null}),n;for(let l of i.units)if(!(l.hp<=0||Math.abs(a-l.x)+Math.abs(o-l.y)>s)){if(e.target==="enemy"){if(l.player===t.player)continue}else if(e.target==="ally"&&(l.player!==t.player||e.notSelf&&l===t))continue;s>=2&&!Fe(r,a,o,l.x,l.y)||n.push({gx:l.x,gy:l.y,targetUnit:l})}return n}function O0(i,t,e){let{world:n}=i,s=e.range||0,r=[];if(e.target==="self"&&!e.radius)return r.push({gx:t.x,gy:t.y}),r;let a=Pu(i,t,e)??t;return cr(n,a.x,a.y,e.radius??s).forEach((l,c)=>{let h=c%n.w,u=c/n.w|0;s>=2&&!Fe(n,t.x,t.y,h,u)||r.push({gx:h,gy:u})}),r}function N0(i,t,e,n,s={}){let r=n.effectKey,a=hl(r),o=tl(r);n.leap&&U0(i,t,e),i.emit("floatingText",{gx:t.x,gy:t.y,text:o,kind:"skill-name"});let l=new Set([t,e].filter(Boolean)),c={u:t,t:e,state:i.state,rng:i.rng,effectKey:r,skill:n,lender:n.lender,getEff:Be,damage:(h,u,d={})=>ka(i,{attacker:t,victim:h,amount:u,isHeal:d.heal,isSpell:d.spell,preHit:d.preHit,selfCost:d.selfCost}),buff:(h,u,d)=>{hr(h,{...u,effectKey:r,duration:d}),l.add(h)},debuff:(h,u,d)=>{nl(h,{...u,effectKey:r,duration:d}),l.add(h)},statText:(h,u,d,f)=>i.emit("floatingText",{gx:h,gy:u,text:d,kind:f?"buff":"debuff"}),knockback:(h,u,d)=>_0(i,h,u,d),reanimate:s.reanimate,possess:s.possess,transform:(h,u)=>{M0(h,u),i.emit("unitTransformed",{unit:h})},changeLook:h=>i.emit("unitTransformed",{unit:h}),extraTurn:()=>Object.assign(i.state,{hasMoved:!1,hasAttacked:!1})};a&&a(c);for(let h of l)i.emit("unitStatsChanged",{unit:h});i.emit("skillResolved",{unit:t,target:e,skill:n})}function Lu({w:i,h:t,centerPlazaRadius:e,seed:n}){let s=Array.from({length:t},()=>Array(i).fill(!1)),r=Array.from({length:t},()=>Array(i).fill(0)),a=Array.from({length:t},()=>Array(i).fill(Q.GRASS)),o=n!=null?Zo(n):()=>Math.random(),l=Math.floor(i/2),c=Math.floor(t/2),h=l,u=0,d=l,f=t-1,g=2,y=3;function m(D,U,K,Z){for(let nt=U;nt<=K;nt++)if(!(nt<0||nt>=t))for(let H=-g;H<=g;H++){let J=Z+H;J<0||J>=i||(s[nt][J]=!0,a[nt][J]=D,r[nt][J]=1)}}m(Q.BASE_TOP,u,u+y-1,h),m(Q.BASE_BOTTOM,f-y+1,f,d),m(Q.CENTER,c-1,c+1,l);let p=new Set,_=(D,U)=>Math.abs(D-l)<=2&&Math.abs(U-c)<=1,x=(D,U)=>{D<0||D>=i||U<0||U>=t||_(D,U)||p.add(U*i+D)},w=Math.floor(i/2),C=Math.floor(t/2),E=Math.min(i,t)*e,A=Math.max(60,(t+i)*2);for(let D=0;D<2;D++){let U=D===0?w-E:w+E,K=D===0?Math.PI/2:-Math.PI/2,Z=D===0?Math.PI*3/2:Math.PI/2;for(let nt=0;nt<=A;nt++){let H=nt/A,J=K+H*(Z-K),ht=U+E*Math.cos(J),pt=C+E*Math.sin(J),ut=Math.round(ht),Et=Math.round(pt);x(ut,Et),x(ut+1,Et),x(ut-1,Et),x(ut,Et+1),x(ut,Et-1)}}let F=[[0,1],[0,-1],[1,0],[-1,0]];for(let D=0;D<1;D++){let U=[];p.forEach(K=>{let Z=K%i,nt=K/i|0;for(let[H,J]of F){let ht=Z+H,pt=nt+J;if(ht<0||ht>=i||pt<0||pt>=t)continue;let ut=pt*i+ht;p.has(ut)||U.push(ut)}}),U.forEach(K=>p.add(K))}p.forEach(D=>{let U=D%i,K=D/i|0;a[K][U]===Q.BASE_TOP||a[K][U]===Q.BASE_BOTTOM||a[K][U]===Q.CENTER||(s[K][U]=!0,a[K][U]=Q.PATH,r[K][U]=1)});let v=Math.round(w-E*1.6),T=Math.round(w+E*1.6),B=Math.round(w-E),q=Math.round(w+E),j=1;for(let D=c-j;D<=c+j;D++)if(!(D<0||D>=t))for(let U=v;U<=T;U++)U<0||U>=i||(s[D][U]=!0,a[D][U]!==Q.CENTER&&a[D][U]!==Q.BASE_TOP&&a[D][U]!==Q.BASE_BOTTOM&&(a[D][U]=Q.PATH),r[D][U]=Math.max(r[D][U],1));function L(D,U,K,Z){let nt=Math.max(1,Math.min(D,U)),H=Math.min(t-2,Math.max(D,U)),J=Math.max(1,Math.min(K,Z)),ht=Math.min(i-2,Math.max(K,Z));for(let pt=nt;pt<=H;pt++)for(let ut=J;ut<=ht;ut++)a[pt][ut]===Q.BASE_TOP||a[pt][ut]===Q.BASE_BOTTOM||a[pt][ut]===Q.CENTER||(s[pt][ut]=!0,a[pt][ut]=Q.PATH,r[pt][ut]=1)}let N=3,W=3;L(u,u+N-1,B,h-1),L(u,u+N-1,h+1,q),L(f-W+1,f,B,d-1),L(f-W+1,f,d+1,q),m(Q.BASE_TOP,u,u+y-1,h),m(Q.BASE_BOTTOM,f-y+1,f,d),m(Q.CENTER,c-1,c+1,l);for(let D=0;D<t;D++)for(let U=0;U<i;U++){if(s[D][U]||a[D][U]===Q.BASE_TOP||a[D][U]===Q.BASE_BOTTOM||a[D][U]===Q.CENTER)continue;let K=Math.abs(U-h)<=4&&Math.abs(D-u)<=3,Z=Math.abs(U-d)<=4&&Math.abs(D-f)<=3,nt=K||Z,H=o();H<.55&&!nt?(a[D][U]=Q.TREE,r[D][U]=1+Math.floor(o()*2)):H<.75||nt&&H<.5?(a[D][U]=Q.WATER,r[D][U]=0):(a[D][U]=Q.ROCK,r[D][U]=1+Math.floor(o()*2))}let Y=[];for(let D=0;D<t;D++)for(let U=0;U<i;U++)a[D][U]===Q.CENTER&&Y.push({gx:U,gy:D});return{w:i,h:t,path:s,height:r,type:a,topBaseX:h,topBaseY:u,botBaseX:d,botBaseY:f,centerTiles:Y}}function F0(i,t,e){let n=t===1?Q.BASE_BOTTOM:Q.BASE_TOP,s=[];for(let r=0;r<i.h;r++)for(let a=0;a<i.w;a++)i.type[r][a]===n&&(e&&e.has(r*i.w+a)||s.push({gx:a,gy:r}));return s}function zi(i){if(i.centerTiles&&i.centerTiles.length>0)return i.centerTiles;let t=[];for(let e=0;e<i.h;e++)for(let n=0;n<i.w;n++)i.type[e][n]===Q.CENTER&&t.push({gx:n,gy:e});return t}function gr(i,t){let e=t===1?Q.BASE_TOP:Q.BASE_BOTTOM,n=[];for(let s=0;s<i.h;s++)for(let r=0;r<i.w;r++)i.type[s][r]===e&&n.push({gx:r,gy:s});return n}function B0(i,t){let e=zi(i);if(e.length===0)return t;let n=s=>Math.min(...e.map(r=>Math.abs(s.gx-r.gx)+Math.abs(s.gy-r.gy)));return[...t].sort((s,r)=>n(s)-n(r))}function yr(i){let t=new Set(zi(i.world).map(a=>i.tileKey(a.gx,a.gy))),e=a=>({1:a(i.getLivingUnitsForPlayer(1)),2:a(i.getLivingUnitsForPlayer(2))}),n=e(a=>a.filter(o=>t.has(i.tileKey(o.x,o.y))).length),s=e(a=>a.reduce((o,l)=>o+l.hp,0)),r=n[1]-n[2]||s[1]-s[2];return{winner:r?r>0?1:2:null,onCenter:n,totalHp:s}}var Ts={bram:{name:"Bram",class:"knight",player:1},wren:{name:"Wren",class:"ranger",player:1},ysolde:{name:"Ysolde",class:"oracle",player:1,level:2,tag:"envoy"},tavin:{name:"Tavin",class:"shaman",player:1,level:2,tag:"seer"},sable:{name:"Sable",class:"amazon",player:2,tag:"boss"},nettle:{name:"Nettle",class:"witch",player:2},gorrath:{name:"Gorrath",class:"berserker",player:2,level:3,tag:"boss"},hakon:{name:"Hakon",class:"barbarian",player:2,level:3,tag:"boss"},malrec:{name:"Malrec",class:"necromancer",player:2,level:3,tag:"boss"},soldier:{name:"Soldier",class:"lancer",player:2},brute:{name:"Soldier",class:"werewolf",player:2}};function Es({class:i,tag:t,player:e,trueForm:n}){let s=n?.class??i,r=t&&Object.values(Ts).find(a=>a.tag===t&&a.class===s&&a.player===e);return r?`${r.name} the ${ne[s].name}`:ne[s].name}var ku={"river-walk":{before:{from:[12,11],at:[13,4],cast:{bram:[14,4,[10,4]]},beats:[{tell:"The old king died three hundred years ago. Nobody remembers his name."},{tell:"There has been no king since. When raiders come, every town looks for a captain of its own. River Walk found you."},{enter:"wren",at:[7,4],to:[12,4]},{say:"wren",text:"Fourteen tents on the west bank. And a cook. Bandits don\u2019t bring a cook."},{say:"bram",text:"Then they mean to stay. Who leads them?"},{look:[6,14]},{say:"sable",text:"Hold that crossing until sundown, and every one of you gets paid. In gold this time."},{look:[13,4]},{say:"wren",text:"Somebody is paying them. Have you ever heard of a bandit on wages?"},{face:"bram",to:[16,15]},{say:"bram",text:"We\u2019ll ask who it is once the crossing is ours. Pick your squad, Captain. Put them on those stones and don\u2019t let go."}]},after:{at:[11,4],cast:{sable:[9,4,"bram"],bram:[11,4,"sable"],wren:[11,3,"sable"]},squad:[[13,4],[14,4],[14,5],[14,3]],beats:[{say:"bram",text:"That\u2019s the last of them running. Good work, Captain."},{say:"wren",text:"She had this in her purse. A gold coin, with a king\u2019s face on it, and the name\u2026"},{face:"wren",to:"bram"},{say:"wren",text:"Somebody has filed the name off."},{say:"sable",text:"They\u2019re all like that. A whole chest of them. Ask in the marsh, if you\u2019re tired of living."},{walk:"sable",to:[5,4]},{tell:"That night the town slept. Its captain did not."}]}},"marsh-land":{before:{from:[11,8],at:[19,6],cast:{bram:[18,6,"wren"],wren:[20,6,"bram"]},beats:[{say:"bram",text:"I hate this place already. It took my boot."},{say:"wren",text:"Knights sink here. So I hired some marsh folk. Witches, ghouls, a demon, a gentleman who eats people. They know where the ground holds."},{say:"bram",text:"And why would they help us?"},{say:"wren",text:"Because someone has been digging up their dead."},{look:"nettle"},{say:"nettle",text:"Careful with that one, his arm is loose. The king wants them in rows by the new moon."},{look:[19,6]},{face:"wren",to:"nettle"},{say:"wren",text:"Sound carries over water. Did she say the king?"},{face:"bram",to:"nettle"},{say:"bram",text:"There is no king. Get into that camp, Captain, and let\u2019s hear her say it again."}]},after:{at:[3,6],cast:{nettle:[2,6,"bram"],bram:[4,6,"nettle"],wren:[4,5,"nettle"]},squad:[[6,6],[7,6],[3,7]],beats:[{say:"nettle",text:"Stop, stop! I only dig. I never asked what he does with them."},{say:"bram",text:"What who does with them?"},{say:"nettle",text:"The king. The old one. He walks, he talks, he pays on time. But you mustn\u2019t ask him his name."},{face:"wren",to:"bram"},{say:"wren",text:"Three hundred years dead, and he still does the payroll."},{say:"nettle",text:"His man Gorrath is burning the woods to the east. Once the people leave, nobody counts the graves."}]}},"ashen-woods":{before:{from:[10,7],at:[12,12],cast:{bram:[11,12,"wren"],wren:[13,12,"bram"]},beats:[{say:"wren",text:"There was a village here. I used to buy apples in it."},{say:"bram",text:"Any tracks?"},{say:"wren",text:"Hundreds, all leading out. He let them go, and burned the houses behind them."},{look:"gorrath"},{say:"gorrath",text:"Captain! I can smell your boot polish from here! Come up, and I\u2019ll give you a grave with a view!"},{look:[12,12]},{say:"bram",text:"Loud, isn\u2019t he?"},{say:"wren",text:"There are others in those trees. He wants us to look at him and not at them."},{face:"bram",to:[10,1]},{say:"bram",text:"Then look at them, Captain. But it\u2019s his head that ends this."}]},after:{at:[9,2],cast:{gorrath:[10,1,"bram"],bram:[8,1,"gorrath"],wren:[8,2,"gorrath"]},squad:[[6,1],[5,1],[6,0],[6,3],[5,3]],beats:[{say:"gorrath",text:"Ha. I told him somebody would come. He said nobody remembered how."},{say:"bram",text:"Where is he?"},{say:"gorrath",text:"Behind an army. A fresh one. Never tired, never hungry. It\u2019s walking to the river bridges while you stand here."},{face:"wren",to:"bram"},{say:"wren",text:"If they cross, there\u2019s nothing behind us but farms."},{tell:"Gorrath laughed for a while. Then he stopped."},{fade:"gorrath"}]}},"broken-bridge":{before:{from:[9,2],at:[9,8],cast:{bram:[8,7,[10,7]]},beats:[{tell:"They came in the morning, in step, without a drum."},{enter:"wren",at:[14,7],to:[10,7]},{say:"wren",text:"I counted them twice. Not one of them blinked."},{say:"bram",text:"Do they bleed?"},{say:"wren",text:"Not much."},{say:"bram",text:"How long do the farms need to get everybody out?"},{say:"wren",text:"Until evening."},{all:[{face:"bram",to:[8,2]},{face:"wren",to:[10,2]}]},{say:"bram",text:"Then evening it is. We don\u2019t have to beat them, Captain. We only have to be here when the sun goes down."}]},after:{at:[10,7],light:"sunset",cast:{bram:[9,7,"soldier"],wren:[8,8,"soldier"],soldier:[11,7,"bram"],brute:[12,6,"bram"]},squad:[[7,7],[6,8],[6,6],[5,7]],beats:[{tell:"At sundown they stopped, all at the same moment."},{all:[{fade:"soldier"},{fade:"brute"}]},{say:"wren",text:"They just\u2026 lay down."},{say:"bram",text:"Somebody called them back. Or ran out of whatever he fills them with."},{face:"wren",to:"bram"},{say:"wren",text:"So now we chase them?"},{face:"bram",to:"wren"},{say:"bram",text:"Now we chase them."}]}},"the-long-march":{before:{from:[12,9],at:[12,13],cast:{bram:[11,13,"wren"],wren:[13,13,"bram"]},beats:[{say:"wren",text:"Nine days across the lowlands, and it rained for eight of them."},{say:"bram",text:"I liked the ninth."},{look:[12,2]},{say:"wren",text:"That\u2019s their camp, past the second stream. Living soldiers this time. I saw them eating."},{look:[12,13]},{say:"bram",text:"Living men, working for him?"},{say:"wren",text:"They wear a duke\u2019s colors. Some of our lords have already picked a side."},{say:"bram",text:"Then we take the camp, Captain, and read their letters."}]},after:{at:[11,1],cast:{bram:[10,1,"wren"],wren:[12,1,"bram"]},squad:[[8,1],[9,3],[11,3],[13,3]],beats:[{say:"wren",text:"Letters, as ordered. Forty lords, forty seals. He offers every one of them the same thing."},{say:"bram",text:"Gold?"},{say:"wren",text:"Not dying."},{say:"bram",text:"Hm. That\u2019s hard to outbid."},{say:"wren",text:"The free cities haven\u2019t answered him yet. They\u2019d listen to an envoy, if we could get one through."}]}},"envoys-road":{before:{from:[11,7],at:[11,12],cast:{bram:[9,12,"ysolde"],wren:[13,12,"ysolde"]},beats:[{face:"ysolde",to:"bram"},{say:"ysolde",text:"I have argued with four kings and a bishop. I can manage a road."},{say:"bram",text:"It isn\u2019t the road, my lady. It\u2019s the people behind the trees."},{say:"wren",text:"Three with knives, one with a bow, and an old man talking to a tree."},{look:[10,4]},{say:"wren",text:"The tree is talking back."},{look:[11,12]},{face:"ysolde",to:"wren"},{say:"ysolde",text:"So I\u2019m worth killing. How encouraging."},{face:"ysolde",to:[11,1]},{look:[11,1]},{say:"ysolde",text:"The cities are waiting at the top. I mean to walk in on my own feet."},{look:[11,12]},{say:"bram",text:"Then stay close to us, and never in front. Captain, if she falls, so does everything else."}]},after:{at:[11,1],cast:{ysolde:[11,1,"bram"],bram:[9,1,"ysolde"],wren:[10,2,"ysolde"]},squad:[[13,1],[13,2],[12,3]],beats:[{say:"ysolde",text:"Three cities. Nine thousand spears. I asked for ten, but one of the mayors has a cold."},{say:"bram",text:"How did you do it?"},{say:"ysolde",text:"I asked each of them for the old king\u2019s name. Nobody could tell me. I think that scared them more than his army did."},{say:"wren",text:"Why would a king hide his own name?"},{face:"ysolde",to:"wren"},{say:"ysolde",text:"Find out. Quickly, please. I have promised people results."}]}},"warlords-gate":{before:{from:[12,6],at:[11,12],cast:{bram:[10,12,[12,2]],wren:[12,12,"bram"]},beats:[{say:"bram",text:"Hakon\u2019s Gate. I stormed it once, when I was young and there were more of us."},{say:"wren",text:"Did you win?"},{face:"bram",to:"wren"},{say:"bram",text:"I\u2019m here, aren\u2019t I?"},{look:"hakon"},{say:"hakon",text:"Go home, old man! The king has given me a thousand years. I won\u2019t waste the first of them on you!"},{look:[11,12]},{say:"wren",text:"So he took the offer."},{say:"bram",text:"Then let\u2019s see what it\u2019s worth. Bring Hakon down, Captain, and hold the ground before his gate, or the rest will shut it on us."}]},after:{at:[12,7],cast:{hakon:[12,5,"bram"],bram:[12,7,"hakon"],wren:[11,7,"hakon"]},squad:[[10,8],[11,9],[12,9],[13,9],[14,8],[9,7],[9,9]],beats:[{say:"hakon",text:"A thousand years\u2026 He said a thousand years."},{say:"bram",text:"He gave you three weeks."},{say:"hakon",text:"The keep in the lake. He made us drown it, and wouldn\u2019t say why. I think he\u2019s afraid of it."},{fade:"hakon"},{face:"wren",to:"bram"},{say:"wren",text:"What is a dead man afraid of?"}]}},"sunken-keep":{before:{from:[11,8],at:[11,14],cast:{bram:[10,14,"wren"],wren:[12,14,"bram"]},beats:[{say:"wren",text:"I asked the fishermen. This was a chapel once. Every king had his name carved into the floor."},{say:"bram",text:"What for?"},{say:"wren",text:"So they\u2019d know whom to call when it was time to bury him."},{say:"bram",text:"And if nobody can call you\u2026"},{say:"wren",text:"Then nobody can bury you."},{look:[11,1]},{say:"bram",text:"He filed it off every coin. He drowned the only floor that still has it. And he left something with wings to watch it."},{look:[11,14]},{all:[{face:"bram",to:[10,1]},{face:"wren",to:[12,1]}]},{say:"wren",text:"It\u2019s up there on the far side, Captain. Get somebody onto that stone."}]},after:{at:[11,1],cast:{wren:[11,0,[11,4]],bram:[9,0,"wren"]},squad:[[13,0],[14,0],[7,0],[6,0]],beats:[{say:"wren",text:"Here, under the weed. It\u2019s worn down, but I can read it."},{say:"bram",text:"Well?"},{say:"wren",text:"Malrec."},{all:[{shake:.16},{sound:"gust"},{sound:"heavyHit"},{wait:900}]},{say:"bram",text:"Did you feel that?"},{say:"wren",text:"I think he heard me."}]}},"final-vigil":{before:{from:[10,7],at:[10,12],cast:{bram:[9,12,"tavin"],wren:[11,12,"tavin"]},beats:[{face:"tavin",to:"bram"},{say:"tavin",text:"Saying it once only woke him. It has to be said three hundred times. Once for every year he has dodged it."},{say:"wren",text:"And if you stop?"},{face:"tavin",to:"wren"},{say:"tavin",text:"Then I start again, with fewer friends."},{look:[10,6]},{say:"bram",text:"He\u2019s sending everything he has left, and something he must have borrowed. How long do you need?"},{look:[10,12]},{face:"tavin",to:"bram"},{say:"tavin",text:"Until dawn."},{face:"bram",to:[9,6]},{say:"bram",text:"Nobody touches him before the sun is up, Captain."},{face:"tavin",to:[10,16]},{cast:"tavin",skill:"Spirit Form"},{say:"tavin",text:"Malrec. That\u2019s one."}]},after:{at:[10,12],light:"sunset",cast:{tavin:[10,12,[10,16]],bram:[9,12,"tavin"],wren:[11,12,"tavin"]},squad:[[7,12],[13,12],[9,10],[11,10]],beats:[{cast:"tavin",skill:"Spirit Form"},{say:"tavin",text:"Malrec. Three hundred."},{say:"wren",text:"Is that it? Is he dead?"},{face:"tavin",to:"wren"},{say:"tavin",text:"No. But now he can be."},{say:"bram",text:"That\u2019ll do."}]}},"iron-throne":{before:{from:[13,9],at:[14,15],cast:{bram:[13,15,"ysolde"],wren:[13,14,"ysolde"],ysolde:[15,15,"bram"],tavin:[15,14,"wren"]},beats:[{say:"ysolde",text:"The cities hold the walls. Nobody else is coming out of that gate. I\u2019m afraid nobody else is going in, either."},{all:[{face:"bram",to:[13,3]},{face:"wren",to:[13,3]},{face:"ysolde",to:[13,3]},{face:"tavin",to:[13,3]}]},{look:"malrec"},{say:"malrec",text:"I kept the roads safe. I kept the borders. In return I asked for one thing. Forget me."},{look:[14,15]},{say:"wren",text:"We did. Look what you did with it."},{look:"malrec"},{cast:"malrec",skill:"Reanimate"},{say:"malrec",text:"Then kneel with the others."},{look:[14,15]},{face:"bram",to:[14,17]},{say:"bram",text:"One last squad, Captain. Bring everyone you trust."}]},after:{at:[13,7],cast:{malrec:[13,5,"bram"],bram:[13,7,"malrec"],wren:[14,7,"malrec"],tavin:[12,8,"malrec"],ysolde:[14,8,"malrec"]},squad:[[10,5],[16,5],[10,6],[17,6],[10,8],[15,8],[10,7],[16,7]],beats:[{say:"malrec",text:"Wait. If I go\u2026 who will know that I was here?"},{say:"bram",text:"We will, Malrec. It\u2019s carved in the floor. We\u2019ll even keep it dry."},{say:"malrec",text:"Malrec. Yes. That was it."},{all:[{cast:"malrec",skill:"Reanimate"},{sound:"heal"}]},{fade:"malrec"},{tell:"So he went the way kings are meant to go: called by name, and buried."},{face:"wren",to:"ysolde"},{say:"wren",text:"No king, then. What happens now?"},{face:"ysolde",to:"wren"},{say:"ysolde",text:"Forty lords will each suggest themselves by Tuesday."},{face:"bram",to:"wren"},{say:"bram",text:"And us?"},{face:"wren",to:"bram"},{say:"wren",text:"Home. River Walk still owes us fourteen tents. And a cook."},{title:"The End"}]}}};function Na(i,t){return i.units.some(e=>e.player===t&&si(e))}function oi(i,t){return t&&i.units.find(e=>e.tag===t)||null}function H0(i,t){return!i||!t?.length?!1:t.some(e=>(e.x|0)===i.x&&(e.y|0)===i.y)}function Uu(i,t){return t?.tiles?.length?t.tiles:t?.target==="enemyBase"&&i.world?gr(i.world,1).map(e=>({x:e.gx,y:e.gy})):[]}function z0(i){return!Na(i,2)}function uv(i,t){let e=oi(i,t.tag||"boss");return!e||e.hp<=0}function G0(i){return i.turnCount>=i.settings.maxTurns}function dv(i,t){let e=Uu(i,t);if(e.length===0)return!1;let n=t.by==="all"?"all":"any",s;if(t.unitTag){let r=oi(i,t.unitTag);s=r&&r.hp>0&&r.player===1?[r]:[]}else s=i.units.filter(r=>r.player===1&&r.hp>0);return s.length===0?!1:n==="all"?s.every(r=>H0(r,e)):s.some(r=>H0(r,e))}function ul(i){return!!i?.objectives?.win?.some(t=>t.type==="hold")}function fv(i){return z0(i)||i.turnCount>=i.settings.maxTurns&&yr(i).winner===1}function V0(i,t){if(!t||!t.type)return!1;switch(t.type){case"eliminate":return z0(i);case"boss":return uv(i,t);case"survive":return G0(i);case"reach":return dv(i,t);case"hold":return fv(i);default:return!1}}function pv(i,t){let e=oi(i,t.tag);return!e||e.hp<=0}function Du(i){let t=i.story;if(!t)return{outcome:null,title:null};let e=t.objectives||{win:[{type:"eliminate"}],lose:[]};if(!Na(i,1))return{outcome:"lose",title:"Defeat \u2014 your army has fallen."};for(let s of e.lose||[])if(s.type==="protect"&&pv(i,s)){let r=oi(i,s.tag);return{outcome:"lose",title:`Defeat \u2014 ${r?Es(r):s.tag} was lost.`}}return(e.win?.length?e.win:[{type:"eliminate"}]).every(s=>V0(i,s))?{outcome:"win",title:"Victory!"}:{outcome:null,title:null}}function $0(i){let t=i.story;if(!t)return[];let e=t.objectives||{},n=[],s=i.units.filter(r=>r.player===2&&si(r)).length;for(let r of e.win||[])if(r.type==="eliminate")n.push({text:`Defeat all enemies (${s} remaining)`,done:s===0});else if(r.type==="hold"){let{onCenter:a}=yr(i);n.push({text:`Hold the center when time runs out (you ${a[1]}, enemy ${a[2]})`,done:a[1]>a[2]},{text:`Or defeat all enemies (${s} remaining)`,done:s===0})}else if(r.type==="boss"){let a=oi(i,r.tag||"boss"),o=!a||a.hp<=0;n.push({text:o?"Boss defeated":`Defeat ${Es(a)}`,done:o})}else if(r.type==="survive"){let a=Math.max(0,i.roundsLeft());n.push({text:`Hold out for ${a} more round${a===1?"":"s"}`,done:G0(i)})}else if(r.type==="reach"){let a=oi(i,r.unitTag),o=a?`Escort ${Es(a)} to the enemy base`:r.target==="enemyBase"?"Reach the enemy base":"Reach the objective";n.push({text:o,done:V0(i,r)})}for(let r of e.lose||[])if(r.type==="protect"){let a=oi(i,r.tag),o=a&&a.hp>0;n.push({text:`${o?"Protect":"Lost:"} ${a?Es(a):r.tag}`,done:!o,danger:!0})}return n}function W0(i,t){t.level>=3||(wu(t),i.emit("levelUp",{unit:t,level:t.level}),i.emit("unitStatsChanged",{unit:t}))}function Ou(i){let{state:t}=i,{initiativeOrder:e,currentTurnIndex:n}=t,s=e.findIndex((a,o)=>o>n&&si(t.getUnitById(a)));t.currentTurnIndex=Math.max(0,s),s<0&&(t.round++,t.initiativeOrder=al(t));let r=t.getActiveUnit();r?.downed&&!C0(i,r)&&Ou(i)}function Nu(i){let{state:t}=i;if(!t.initiativeOrder.length)return;let e=t.getActiveUnit();if(e){let s=ur(e);l0(e),e.trueForm&&e.hp>0&&!e.tempBuffs.some(r=>r.form)&&Da(e),ur(e)!==s&&i.emit("unitTransformed",{unit:e})}if(e&&e.hp>0){let s=(e.mpOwed??0)+Be(e,"int")*15;e.mpOwed=s%100,e.mp=Math.min(e.maxMp,e.mp+Math.floor(s/100)),i.emit("unitStatsChanged",{unit:e,selfCost:!0})}if(e&&e.hp>0){let s=e.x,r=e.y;t.world.type[r][s]===Q.CENTER&&e.level===1&&W0(i,e);let a=e.player===1?Q.BASE_TOP:Q.BASE_BOTTOM;t.world.type[r][s]===a&&e.level===2&&W0(i,e)}if(t.turnCount++,t.turnCount>=t.settings.maxTurns){mv(i);return}Ou(i);for(let s=t.getActiveUnit();s&&s.hp>0;s=t.getActiveUnit()){let r=pn(s.tempDebuffs,"poison");if(r<=0)break;let a=Au(i,s,r,null);if(Ss(s,a),i.emit("floatingText",{gx:s.x,gy:s.y,text:String(a),kind:"poison"}),i.emit("unitStatsChanged",{unit:s}),Eu(i,s,a,null),s.hp>0)break;ol(i,s,null),Ou(i)}let n=t.getActiveUnit();if(n&&n.hp>0){let s=pn(n.tempBuffs,"heal");if(s>0){let r=n.hp;n.hp=Math.min(n.maxHp,n.hp+s);let a=n.hp-r;a>0&&(i.emit("floatingText",{gx:n.x,gy:n.y,text:`+${a}`,kind:"heal"}),i.emit("unitStatsChanged",{unit:n}))}}return n&&n.hp>0&&u0(n)?(i.emit("floatingText",{gx:n.x,gy:n.y,text:"Loses this turn",kind:"debuff"}),i.emit("unitStatsChanged",{unit:n}),Nu(i)):(t.currentPlayer=n&&n.hp>0?n.player:1,t.hasMoved=!1,t.hasAttacked=!1,t.lastMove=null,{unit:t.getActiveUnit(),currentPlayer:t.currentPlayer,turnCount:t.turnCount})}function X0(i){let{state:t}=i;if(t.phase!=="playing")return;if(t.story){let s=Du(t);s.outcome==="win"?li(i,1,s.title,"win"):s.outcome==="lose"&&li(i,2,s.title,"lose");return}let e=Na(t,1),n=Na(t,2);!e&&!n?li(i,null,"Draw! Nobody is left standing."):e?n||li(i,1):li(i,2)}function mv(i){let{state:t}=i;if(t.story){let o=Du(t);if(o.outcome==="win")li(i,1,o.title||"Victory \u2014 you held out!","win");else{let l=ul(t.story)&&yr(t).winner!==1;li(i,2,l?"Defeat \u2014 you did not hold the center.":"Defeat \u2014 time ran out.","lose")}return}let{winner:e,onCenter:n,totalHp:s}=yr(t);if(!e){li(i,null,`Draw! (equal units on center: ${n[1]}, equal HP)`);return}let r=3-e,a=Fu(t,e);li(i,e,n[e]>n[r]?`Time's up! ${a} wins! (${n[e]} vs ${n[r]} units on center base)`:`Time's up! Draw on center \u2014 ${a} wins on total HP (${s[e]} vs ${s[r]})`)}function q0(i,t){let e=n=>Fu(i.state,n);li(i,3-t,`${e(3-t)} wins! ${e(t)} ran out of time.`)}function Fu(i,t){return i.playerNames[t]||`Player ${t}`}function li(i,t,e,n){let{state:s}=i;if(s.phase==="gameover")return;s.phase="gameover";for(let o of s.units)o.trueForm&&Da(o);let r=b0(s.units,t),a=n||null;a==null&&s.story&&(a=t===1?"win":"lose"),i.emit("gameOver",{winner:t,title:e??`${Fu(s,t)} wins!`,classRecord:r,outcome:a,stageId:s.story?.stageId||null})}var K0=["red","yellow","purple","blue","green"],Y0={red:15022389,yellow:16635957,purple:9315498,blue:2001125,green:4431943},gv={red:{str:4},yellow:{agi:4},purple:{int:4},blue:{dex:4}};function yv(i){let{world:t}=i,e=Math.floor(t.h/2),n=[];for(let s=0;s<t.w;s++){let r=e;if(t.type[r][s]!==Q.PATH||i.getUnitAtTile(s,r)!=null)continue;let a=i.tileKey(s,r);i.powerups.has(a)||n.push({gx:s,gy:r})}return n}function Z0(i,t){let{state:e,rng:n}=i,s=yv(e);if(s.length===0)return;let r=s[Math.floor(n.next()*s.length)],a=K0[Math.floor(n.next()*K0.length)],o=e.tileKey(r.gx,r.gy);e.powerups.set(o,{type:a}),i.emit("powerupSpawned",{key:o,type:a,gx:r.gx,gy:r.gy,turnsLeft:t})}function dl(i,t){let{state:e}=i,n=e.tileKey(t.x,t.y),s=e.powerups.get(n);if(s){if(e.powerups.delete(n),i.emit("powerupCollected",{key:n,type:s.type,unit:t,gx:t.x,gy:t.y}),s.type==="green")t.hp=Math.min(t.maxHp,t.hp+6),i.emit("floatingText",{gx:t.x,gy:t.y,text:"+6 HP",kind:"buff"});else{let r=gv[s.type];hr(t,{...r,effectKey:`${s.type}Gem`,duration:3});let[[a,o]]=Object.entries(r);i.emit("floatingText",{gx:t.x,gy:t.y,text:`+${o} ${a.toUpperCase()}`,kind:"buff"})}i.emit("unitStatsChanged",{unit:t}),i.emit("buffAnimation",{unit:t})}}function xv(i,t=[1,2]){let e=i;if(t.length===1)return Array(e).fill(t[0]);let n=[1];for(let s=0;s<Math.floor((e-1)/2);s++)n.push(2,2,1,1);return e%2===1?n.push(2):(n.push(2,2),n.push(1)),n}function kn(i){return i.draft.order[i.draft.pickIndex]}function fl(i){let t=kn(i);return i.draft.pickCountByPlayer[t]+1}function Bu(i,t={}){let{state:e,rng:n}=i,s=t.picksPerPlayer!=null?t.picksPerPlayer:e.settings.draftPicksPerPlayer,r=t.players?.length?t.players:[1,2],a;t.classPool instanceof Set?a=[...t.classPool]:Array.isArray(t.classPool)?a=[...t.classPool]:a=[...$e],e.phase="draft",e.deathOrderSeq=0,e.deadCorpseCount=0,e.missedTurns={1:0,2:0},e.powerups.clear(),e.powerupSpawnedTurnsLeft={30:!1,20:!1,10:!1};let o=e.draft;o.order=xv(s,r),o.totalPicks=o.order.length,o.pickIndex=0,o.pickCountByPlayer={1:0,2:0},o.availableClasses=new Set(a),o.classOrder=n.shuffle([...a]),o.pendingClassKey=null,o.selectedClassKey=null,o.placementTiles=[],i.emit("draftStarted",{player:kn(e),pickCount:fl(e),picksPerPlayer:s})}function Hu(i,t){let{state:e}=i,n=e.draft;if(!n.availableClasses.has(t)||n.pendingClassKey)return!1;n.pendingClassKey=t;let s=kn(e),r=new Set(e.units.map(o=>e.tileKey(o.x,o.y))),a=F0(e.world,s,r);return n.placementTiles=B0(e.world,a),i.emit("draftPickChosen",{player:s,classKey:t,placementTiles:n.placementTiles}),!0}function zu(i,t,e){let{state:n}=i,s=n.draft;if(!s.pendingClassKey)return!1;let r=kn(n),a=n.tileKey(t,e);if(!s.placementTiles.some(h=>n.tileKey(h.gx,h.gy)===a))return!1;let o=s.pendingClassKey,l=ii({id:n.ids.next(),player:r,classKey:o,x:t,y:e});n.addUnit(l),i.emit("unitPlaced",{unit:l}),s.availableClasses.delete(o),s.pendingClassKey=null,s.placementTiles=[],s.pickCountByPlayer[r]++,s.pickIndex++;let c=s.totalPicks!=null?s.totalPicks:2*n.settings.draftPicksPerPlayer;return s.pickIndex>=c?(i.emit("draftComplete",{}),!0):(i.emit("draftTurnChanged",{player:kn(n),pickCount:fl(n),picksPerPlayer:n.settings.draftPicksPerPlayer}),!0)}var pl=class{constructor(t,e){this.state=t,this.events=e,this.animator=null,this._chain=Promise.resolve(),this._deathAnims=[],this.ctx={state:t,rng:t.rng,emit:(n,s)=>e.emit(n,s),onDeath:(n,s)=>this._onDeath(n,s)},e.on("unitDied",({unit:n})=>{this._deathAnims.push(this._anim("animateDeath",n))}),e.on("unitDowned",({unit:n})=>{this._deathAnims.push(this._anim("animateDeath",n))}),e.on("unitGotUp",({unit:n})=>{this._deathAnims.push(this._anim("animateGetUp",n))}),e.on("powerupCheck",({unit:n})=>{n&&n.hp>0&&dl(this.ctx,n)})}setAnimator(t){this.animator=t}_onDeath(t,e){ol(this.ctx,t,e)}async _anim(t,...e){if(this.animator&&typeof this.animator[t]=="function")try{await this.animator[t](...e)}catch(n){console.error(`[animator] ${t}`,n)}}_isGone(t){return this.state.getUnitById(t.id)!==t}async _awaitDeathAnims(){if(this._deathAnims.length===0)return;let t=this._deathAnims;this._deathAnims=[],await Promise.all(t)}async _resolveDeathsAndCheckGameOver(){await this._awaitDeathAnims();for(let t of d0(this.state.units))this.events.emit("unitStatsChanged",{unit:t});X0(this.ctx)}dispatch(t,e){let n=()=>this._isDue(t,e)?this._apply(t):void 0;return this._chain=this._chain.then(n,n),this._chain}_isDue(t,e){return(e==null||e===this.playerToAct())&&(t?.at==null||t.at===this.state.turnId())}get settled(){return this._chain}playerToAct(){return this.state.phase==="draft"?this.currentDraftPlayer:this.state.getActiveUnit()?.player}async _apply(t){if(t?.type==="timeUp")return this._timeUp(t);let e=this.playerToAct();switch(e&&(this.state.missedTurns[e]=0),t?.type){case"move":return this._move(t);case"undoMove":return this._undoMove(t);case"attack":return this._attack(t);case"skill":return this._skill(t);case"endTurn":return this._endTurn(t);case"draftPick":return this._draftPick(t);case"draftPlace":return this._draftPlace(t);default:console.warn("[dispatch] unknown intent",t)}}async _move(t){let{state:e}=this,n=e.getUnitById(t.unitId);if(!n||n.hp<=0||e.hasMoved||n!==e.getActiveUnit())return;let s=Qo(e.world,n.x,n.y,t.toGx,t.toGy,e.units,n);if(!s||s.length<=1||s.length-1>Je(n)||e.getUnitAtTile(t.toGx,t.toGy))return;let r=n.x,a=n.y,o=n.facing;if(await this._anim("animateMove",n,s),this._isGone(n))return;let l=s[s.length-1],c=s[s.length-2];n.x=l.x,n.y=l.y,n.facing=In(c.x,c.y,l.x,l.y)||n.facing,e.updateUnitTileIndex(n,r,a),e.hasMoved=!0;let h=e.powerups.size;dl(this.ctx,n);let u=!e.hasAttacked&&e.powerups.size===h;e.lastMove=u?{unitId:n.id,gx:r,gy:a,facing:o}:null,this.events.emit("unitMoved",{unit:n,from:{gx:r,gy:a},to:{gx:n.x,gy:n.y},path:s}),e.story&&await this._resolveDeathsAndCheckGameOver(),e.phase==="playing"&&this._finishAction(n)}_canAttack(t,e){let n=Math.abs(t.x-e.x)+Math.abs(t.y-e.y);return e.player!==t.player&&n<=(t.range??1)&&Fe(this.state.world,t.x,t.y,e.x,e.y)}async _undoMove(t){let{state:e}=this,n=e.lastMove,s=e.getUnitById(t.unitId);if(!s||!n||n.unitId!==s.id||e.hasAttacked||s!==e.getActiveUnit())return;let r={gx:s.x,gy:s.y};s.x=n.gx,s.y=n.gy,s.facing=n.facing,e.updateUnitTileIndex(s,r.gx,r.gy),e.hasMoved=!1,e.lastMove=null,this.events.emit("moveUndone",{unit:s,from:r}),this.events.emit("actionResolved",{unit:s})}async _attack(t){let{state:e}=this,n=e.getUnitById(t.unitId),s=e.getUnitById(t.targetId);if(!n||n.hp<=0||!s||s.hp<=0||e.hasAttacked||n!==e.getActiveUnit()||!this._canAttack(n,s))return;n.facing=In(n.x,n.y,s.x,s.y)||n.facing;let r=x0(n,s,e.rng);e.hasAttacked=!0,e.lastMove=null,this.events.emit("unitAttack",{attacker:n,target:s,strikes:r}),await this._anim("animateAttack",n,s,r,a=>{if(s.hp<=0||this._isGone(n))return;let o=r[a];o&&ka(this.ctx,{attacker:n,victim:s,amount:o.damage,preHit:o.isHit})}),!this._isGone(n)&&(await this._resolveDeathsAndCheckGameOver(),await this._finishAction(n))}async _skill(t){let{state:e}=this,n=e.getUnitById(t.unitId);if(!n||n.hp<=0||e.hasAttacked||n!==e.getActiveUnit())return;let r=Ln(e,n)[t.skillIndex];if(!r||r.disabled)return;let a=e.getUnitById(t.targetId??n.id);if(!mr(e,n,r).some(l=>(l.targetUnit??n)===a))return;(a.x!==n.x||a.y!==n.y)&&(n.facing=In(n.x,n.y,a.x,a.y)||n.facing);let o=r.lender??n;o.mp=Math.max(0,o.mp-(r.cost||0)),e.hasAttacked=!0,e.lastMove=null,this.events.emit("unitSkill",{unit:n,target:a,skill:r});for(let l=ws(n,r);l>0&&n.hp>0&&a.hp>0;l--)if(await this._useSkill(n,a,r),this._isGone(n))return;n.hp>0&&dl(this.ctx,n),await this._resolveDeathsAndCheckGameOver(),await this._finishAction(n)}async _useSkill(t,e,n){let{state:s}=this,r=!1,a=()=>{r||this._isGone(t)||(r=!0,N0(this.ctx,t,e,n,{reanimate:o=>R0(this.ctx,o,Cu(s.units,o)),possess:o=>this._possess(t,o)}))};await this._anim("animateSkill",t,e,n,a),a()}async _endTurn(t){let{state:e}=this;if(e.phase!=="playing")return;let n=e.getActiveUnit();if(t.unitId!=null&&t.unitId!==n?.id)return;let{dx:s,dy:r}=t.facing??{};n&&[s,r].every(a=>[-1,0,1].includes(a))&&(s||r)&&(n.facing={dx:s,dy:r},this.events.emit("unitFacingChanged",{unit:n})),await this._doEndTurn()}_possess(t,e){let{state:n}=this;n.possession={unitId:e.id,by:t.id,hasMoved:n.hasMoved},Object.assign(n,{hasMoved:!1,hasAttacked:!1,lastMove:null}),this.events.emit("controlPassed",{unit:e})}async _returnControl(){let{state:t}=this,{by:e,hasMoved:n}=t.possession,s=t.getUnitById(e);Object.assign(t,{possession:null,hasMoved:n,hasAttacked:!0,lastMove:null}),this.events.emit("controlPassed",{unit:s}),await this._finishAction(s)}async _doEndTurn(){let{state:t}=this;if(t.possession)return this._returnControl();let e=Nu(this.ctx);await this._resolveDeathsAndCheckGameOver(),t.phase==="playing"&&(this._maybeSpawnPowerups(),e&&this.events.emit("turnChanged",e),this.events.emit("afterEndTurn",{unit:t.getActiveUnit()}))}async _finishAction(t){let{state:e}=this;e.phase==="playing"&&(t.hp<=0?await this._doEndTurn():e.hasMoved&&e.hasAttacked?this.events.emit("turnEndRequested",{unit:t}):this.events.emit("actionResolved",{unit:t}))}_maybeSpawnPowerups(){let{state:t}=this,e=t.settings.maxTurns-t.turnCount;for(let n of[30,20,10])e<=n&&!t.powerupSpawnedTurnsLeft[n]&&(Z0(this.ctx,e),t.powerupSpawnedTurnsLeft[n]=!0)}async _timeUp({classKey:t}){let{state:e}=this,{draft:n,missedTurns:s}=e,r=this.playerToAct(),a=e.phase==="draft";if(!r||e.phase==="gameover")return;if((a?!n.pendingClassKey:!e.hasMoved&&!e.hasAttacked&&!e.possession)&&s[r]++,this.events.emit("timeUp",{player:r,missed:s[r]}),s[r]>=Ko)return q0(this.ctx,r);if(!a)return e.possession=null,this._doEndTurn();n.pendingClassKey||Hu(this.ctx,t);let[o]=n.placementTiles;o&&zu(this.ctx,o.gx,o.gy)}_draftPick(t){Hu(this.ctx,t.classKey)}_draftPlace(t){zu(this.ctx,t.gx,t.gy)}startPlaying(){let{state:t}=this;t.phase="playing",t.turnCount=0,t.round=1,t.lastMove=null,t.possession=null,t.initiativeOrder=al(t),t.currentTurnIndex=0,t.hasMoved=!1,t.hasAttacked=!1;let e=t.getActiveUnit();t.currentPlayer=e?e.player:1,this.events.emit("playingStarted",{unit:e,currentPlayer:t.currentPlayer}),this.events.emit("turnChanged",{unit:e,currentPlayer:t.currentPlayer,turnCount:0})}get currentDraftPlayer(){return kn(this.state)}};var _v=new Set(Object.values(Q)),vv=new Set($e),wv=new Set([Q.TREE,Q.WATER,Q.ROCK]),Gu=5,Vu=50;function ml(i){if(!i||typeof i!="object")return{ok:!1,error:"Map is not an object."};if(i.version!==1)return{ok:!1,error:`Unsupported map version: ${i.version}`};let t=i.w|0,e=i.h|0;if(t<Gu||t>Vu||e<Gu||e>Vu)return{ok:!1,error:`Map size must be ${Gu}\u2013${Vu} (got ${t}\xD7${e}).`};if(!Array.isArray(i.type)||i.type.length!==e)return{ok:!1,error:"type must be an array of h rows."};if(!Array.isArray(i.height)||i.height.length!==e)return{ok:!1,error:"height must be an array of h rows."};for(let n=0;n<e;n++){let s=i.type[n],r=i.height[n];if(!Array.isArray(s)||s.length!==t)return{ok:!1,error:`type row ${n} must have length ${t}.`};if(!Array.isArray(r)||r.length!==t)return{ok:!1,error:`height row ${n} must have length ${t}.`};for(let a=0;a<t;a++){let o=s[a],l=r[a];if(!_v.has(o))return{ok:!1,error:`Invalid tile type at (${a},${n}): ${o}`};if(l!==0&&l!==1&&l!==2)return{ok:!1,error:`Invalid height at (${a},${n}): ${l}`}}}if(i.units!=null){if(!Array.isArray(i.units))return{ok:!1,error:"units must be an array."};for(let n=0;n<i.units.length;n++){let s=i.units[n];if(!s||typeof s!="object")return{ok:!1,error:`units[${n}] is invalid.`};if(s.player!==1&&s.player!==2)return{ok:!1,error:`units[${n}].player must be 1 or 2.`};if(!vv.has(s.class))return{ok:!1,error:`units[${n}].class is unknown: ${s.class}`};let r=s.level!=null?s.level|0:1;if(r<1||r>3)return{ok:!1,error:`units[${n}].level must be 1\u20133.`};let a=s.x|0,o=s.y|0;if(a<0||a>=t||o<0||o>=e)return{ok:!1,error:`units[${n}] position (${a},${o}) out of bounds.`};if(s.tag!=null&&typeof s.tag!="string")return{ok:!1,error:`units[${n}].tag must be a string.`}}}return{ok:!0}}function $u(i,t,e="Untitled"){let n=Array.from({length:t},()=>Array(i).fill(Q.GRASS)),s=Array.from({length:t},()=>Array(i).fill(0));return{version:1,name:e,w:i,h:t,type:n,height:s,units:[]}}function Wu(i,t=[],e="Untitled"){let n=i.type.map(a=>a.slice()),s=i.height.map(a=>a.slice()),r=t.map(a=>{let o={player:a.player,class:a.class,level:a.level!=null?a.level:1,x:a.x,y:a.y,facing:a.facing?{dx:a.facing.dx,dy:a.facing.dy}:ni(a.player)};return a.tag&&(o.tag=a.tag),a.from&&(o.from=a.from),o});return{version:1,name:e||"Untitled",w:i.w,h:i.h,type:n,height:s,units:r}}function Fa(i){let t=ml(i);if(!t.ok)throw new Error(t.error);let{w:e,h:n}=i,s=i.type.map(_=>_.slice()),r=i.height.map(_=>_.slice()),a=Array.from({length:n},()=>Array(e).fill(!1)),o=[],l=0,c=0,h=0,u=0,d=0,f=0;for(let _=0;_<n;_++)for(let x=0;x<e;x++){let w=s[_][x];a[_][x]=!wv.has(w),w===Q.CENTER&&o.push({gx:x,gy:_}),w===Q.BASE_TOP&&(l+=x,c+=_,h++),w===Q.BASE_BOTTOM&&(u+=x,d+=_,f++)}let g=h>0?Math.round(l/h):Math.floor(e/2),y=h>0?Math.round(c/h):0,m=f>0?Math.round(u/f):Math.floor(e/2),p=f>0?Math.round(d/f):n-1;return{w:e,h:n,path:a,height:r,type:s,topBaseX:g,topBaseY:y,botBaseX:m,botBaseY:p,centerTiles:o}}function J0(i){let t=ml(i);if(!t.ok)throw new Error(t.error);return(i.units||[]).map(e=>{let n={player:e.player,class:e.class,level:e.level!=null?e.level|0:1,x:e.x|0,y:e.y|0,facing:e.facing&&(e.facing.dx!=null||e.facing.dy!=null)?{dx:e.facing.dx|0,dy:e.facing.dy|0}:ni(e.player)};return e.tag&&(n.tag=e.tag),e.from&&(n.from=e.from),n})}function gl(i,t){let e=({x:s,y:r})=>Ne(i.world,s,r)&&!i.getUnitAtTile(s,r),n=[];for(let s of J0(t)){if(!e(s))continue;let{player:r,class:a,x:o,y:l,level:c,tag:h,facing:u}=s,d=ii({id:i.ids.next(),player:r,classKey:a,x:o,y:l,level:c,tag:h});u&&(d.facing={...u}),n.push(i.addUnit(d))}return n}var bv=i=>i<.5?2*i*i:1-(-2*i+2)**2/2,xl=i=>1-(1-i)*(1-i),Gi=i=>i,yl=class{constructor(){this._tweens=new Set,this._running=!1,this._lastTime=0,this.timeScale=1,this.onFrame=null}get active(){return this._tweens.size>0}add({duration:t,onUpdate:e,onComplete:n,ease:s=bv}){let r={elapsed:0,duration:Math.max(0,t),onUpdate:e,onComplete:n,ease:s,cancel:()=>{this._tweens.delete(r)}};return this._tweens.add(r),this._ensureRunning(),r}_ensureRunning(){this._running||(this._running=!0,this._lastTime=performance.now(),requestAnimationFrame(this._tick))}_tick=t=>{let e=Math.max(0,t-this._lastTime)*this.timeScale;this._lastTime=t;for(let n of[...this._tweens]){n.elapsed+=e;let s=n.duration===0?1:Math.min(1,n.elapsed/n.duration),r=n.ease(s);try{n.onUpdate(r,s)}catch(a){console.error("[tween] onUpdate error",a)}if(s>=1&&(this._tweens.delete(n),n.onComplete))try{n.onComplete()}catch(a){console.error("[tween] onComplete error",a)}}this.onFrame&&this.onFrame(),this._tweens.size>0?requestAnimationFrame(this._tick):this._running=!1}};var vf="160";var Sv=0,j0=1,Mv=2;var R1=1,Tv=2,wi=3,Qi=0,Tn=1,Re=2;var Zi=0,Gr=1,Yl=2,Q0=3,tm=4,Ev=5,Ls=100,Av=101,Rv=102,em=103,nm=104,Cv=200,Pv=201,Iv=202,Lv=203,Ad=204,Rd=205,kv=206,Uv=207,Dv=208,Ov=209,Nv=210,Fv=211,Bv=212,Hv=213,zv=214,Gv=0,Vv=1,$v=2,Zl=3,Wv=4,Xv=5,qv=6,Kv=7,C1=0,Yv=1,Zv=2,Ji=0,Jv=1,jv=2,Qv=3,t2=4,e2=5,n2=6;var P1=300,Wr=301,Xr=302,Cd=303,Pd=304,Sc=306,Id=1e3,Kn=1001,Ld=1002,je=1003,im=1004;var Xu=1005;var Sn=1006,i2=1007;var Fs=1008;var ji=1009,s2=1010,r2=1011,wf=1012,I1=1013,Ki=1014,Yi=1015,Qa=1016,L1=1017,k1=1018,Ds=1020,a2=1021,Yn=1023,o2=1024,l2=1025,Os=1026,qr=1027,c2=1028,U1=1029,h2=1030,D1=1031,O1=1033,qu=33776,Ku=33777,Yu=33778,Zu=33779,sm=35840,rm=35841,am=35842,om=35843,N1=36196,lm=37492,cm=37496,hm=37808,um=37809,dm=37810,fm=37811,pm=37812,mm=37813,gm=37814,ym=37815,xm=37816,_m=37817,vm=37818,wm=37819,bm=37820,Sm=37821,Ju=36492,Mm=36494,Tm=36495,u2=36283,Em=36284,Am=36285,Rm=36286;var Jl=2300,jl=2301,ju=2302,Cm=2400,Pm=2401,Im=2402;var F1=3e3,Ns=3001,d2=3200,f2=3201,p2=0,m2=1,Mn="",Ue="srgb",Te="srgb-linear",bf="display-p3",Mc="display-p3-linear",Ql="linear",we="srgb",tc="rec709",ec="p3";var xr=7680,B1=7681;var H1=517;var Lm=519,g2=512,y2=513,x2=514,z1=515,_2=516,v2=517,w2=518,b2=519,kd=35044,Qr=35048;var km="300 es",Ud=1035,Si=2e3,nc=2001,ts=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},rn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Qu=Math.PI/180,Dd=180/Math.PI;function Mi(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(rn[i&255]+rn[i>>8&255]+rn[i>>16&255]+rn[i>>24&255]+"-"+rn[t&255]+rn[t>>8&255]+"-"+rn[t>>16&15|64]+rn[t>>24&255]+"-"+rn[e&63|128]+rn[e>>8&255]+"-"+rn[e>>16&255]+rn[e>>24&255]+rn[n&255]+rn[n>>8&255]+rn[n>>16&255]+rn[n>>24&255]).toLowerCase()}function on(i,t,e){return Math.max(t,Math.min(e,i))}function S2(i,t){return(i%t+t)%t}function td(i,t,e){return(1-e)*i+e*t}function Um(i){return(i&i-1)===0&&i!==0}function Od(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function bi(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function fe(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var lt=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(on(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Zt=class i{constructor(t,e,n,s,r,a,o,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],y=s[0],m=s[3],p=s[6],_=s[1],x=s[4],w=s[7],C=s[2],E=s[5],A=s[8];return r[0]=a*y+o*_+l*C,r[3]=a*m+o*x+l*E,r[6]=a*p+o*w+l*A,r[1]=c*y+h*_+u*C,r[4]=c*m+h*x+u*E,r[7]=c*p+h*w+u*A,r[2]=d*y+f*_+g*C,r[5]=d*m+f*x+g*E,r[8]=d*p+f*w+g*A,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,g=e*u+n*d+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/g;return t[0]=u*y,t[1]=(s*c-h*n)*y,t[2]=(o*n-s*a)*y,t[3]=d*y,t[4]=(h*e-s*l)*y,t[5]=(s*r-o*e)*y,t[6]=f*y,t[7]=(n*l-c*e)*y,t[8]=(a*e-n*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(ed.makeScale(t,e)),this}rotate(t){return this.premultiply(ed.makeRotation(-t)),this}translate(t,e){return this.premultiply(ed.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},ed=new Zt;function G1(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function ic(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function M2(){let i=ic("canvas");return i.style.display="block",i}var Dm={};function Ka(i){i in Dm||(Dm[i]=!0,console.warn(i))}var Om=new Zt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),Nm=new Zt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),_l={[Te]:{transfer:Ql,primaries:tc,toReference:i=>i,fromReference:i=>i},[Ue]:{transfer:we,primaries:tc,toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[Mc]:{transfer:Ql,primaries:ec,toReference:i=>i.applyMatrix3(Nm),fromReference:i=>i.applyMatrix3(Om)},[bf]:{transfer:we,primaries:ec,toReference:i=>i.convertSRGBToLinear().applyMatrix3(Nm),fromReference:i=>i.applyMatrix3(Om).convertLinearToSRGB()}},T2=new Set([Te,Mc]),he={enabled:!0,_workingColorSpace:Te,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!T2.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,t,e){if(this.enabled===!1||t===e||!t||!e)return i;let n=_l[t].toReference,s=_l[e].fromReference;return s(n(i))},fromWorkingColorSpace:function(i,t){return this.convert(i,this._workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this._workingColorSpace)},getPrimaries:function(i){return _l[i].primaries},getTransfer:function(i){return i===Mn?Ql:_l[i].transfer}};function Vr(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function nd(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var _r,sc=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{_r===void 0&&(_r=ic("canvas")),_r.width=t.width,_r.height=t.height;let n=_r.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=_r}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ic("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Vr(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Vr(e[n]/255)*255):e[n]=Vr(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},E2=0,rc=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:E2++}),this.uuid=Mi(),this.data=t,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(id(s[a].image)):r.push(id(s[a]))}else r=id(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function id(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?sc.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var A2=0,An=class i extends ts{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Kn,s=Kn,r=Sn,a=Fs,o=Yn,l=ji,c=i.DEFAULT_ANISOTROPY,h=Mn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:A2++}),this.uuid=Mi(),this.name="",this.source=new rc(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new lt(0,0),this.repeat=new lt(1,1),this.center=new lt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Zt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof h=="string"?this.colorSpace=h:(Ka("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=h===Ns?Ue:Mn),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==P1)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Id:t.x=t.x-Math.floor(t.x);break;case Kn:t.x=t.x<0?0:1;break;case Ld:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Id:t.y=t.y-Math.floor(t.y);break;case Kn:t.y=t.y<0?0:1;break;case Ld:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return Ka("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===Ue?Ns:F1}set encoding(t){Ka("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=t===Ns?Ue:Mn}};An.DEFAULT_IMAGE=null;An.DEFAULT_MAPPING=P1;An.DEFAULT_ANISOTROPY=1;var ie=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],g=l[9],y=l[2],m=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-y)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+y)<.1&&Math.abs(g+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let x=(c+1)/2,w=(f+1)/2,C=(p+1)/2,E=(h+d)/4,A=(u+y)/4,F=(g+m)/4;return x>w&&x>C?x<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(x),s=E/n,r=A/n):w>C?w<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),n=E/s,r=F/s):C<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(C),n=A/r,s=F/r),this.set(n,s,r,e),this}let _=Math.sqrt((m-g)*(m-g)+(u-y)*(u-y)+(d-h)*(d-h));return Math.abs(_)<.001&&(_=1),this.x=(m-g)/_,this.y=(u-y)/_,this.z=(d-h)/_,this.w=Math.acos((c+f+p-1)/2),this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Nd=class extends ts{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new ie(0,0,t,e),this.scissorTest=!1,this.viewport=new ie(0,0,t,e);let s={width:t,height:e,depth:1};n.encoding!==void 0&&(Ka("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===Ns?Ue:Mn),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Sn,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new An(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(t,e,n=1){(this.width!==t||this.height!==e||this.depth!==n)&&(this.width=t,this.height=e,this.depth=n,this.texture.image.width=t,this.texture.image.height=e,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.texture=t.texture.clone(),this.texture.isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new rc(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ti=class extends Nd{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},ac=class extends An{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=je,this.minFilter=je,this.wrapR=Kn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Fd=class extends An{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=je,this.minFilter=je,this.wrapR=Kn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var es=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[a+0],f=r[a+1],g=r[a+2],y=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=d,t[e+1]=f,t[e+2]=g,t[e+3]=y;return}if(u!==y||l!==d||c!==f||h!==g){let m=1-o,p=l*d+c*f+h*g+u*y,_=p>=0?1:-1,x=1-p*p;if(x>Number.EPSILON){let C=Math.sqrt(x),E=Math.atan2(C,p*_);m=Math.sin(m*E)/C,o=Math.sin(o*E)/C}let w=o*_;if(l=l*m+d*w,c=c*m+f*w,h=h*m+g*w,u=u*m+y*w,m===1-o){let C=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=C,c*=C,h*=C,u*=C}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],d=r[a+1],f=r[a+2],g=r[a+3];return t[e]=o*g+h*u+l*f-c*d,t[e+1]=l*g+h*d+c*u-o*f,t[e+2]=c*g+h*f+o*d-l*u,t[e+3]=h*g-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),d=l(n/2),f=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"YZX":this._x=d*h*u+c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u-d*f*g;break;case"XZY":this._x=d*h*u-c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(on(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*t._w+n*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let f=1-e;return this._w=f*a+e*this._w,this._x=f*n+e*this._x,this._y=f*s+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,d=Math.sin(e*h)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=Math.random(),e=Math.sqrt(1-t),n=Math.sqrt(t),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(e*Math.cos(s),n*Math.sin(r),n*Math.cos(r),e*Math.sin(s))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},P=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Fm.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Fm.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return sd.copy(this).projectOnVector(t),this.sub(sd)}reflect(t){return this.sub(sd.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(on(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=(Math.random()-.5)*2,e=Math.random()*Math.PI*2,n=Math.sqrt(1-t**2);return this.x=n*Math.cos(e),this.y=n*Math.sin(e),this.z=t,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},sd=new P,Fm=new es,Ei=class{constructor(t=new P(1/0,1/0,1/0),e=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Wn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Wn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Wn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Wn):Wn.fromBufferAttribute(r,a),Wn.applyMatrix4(t.matrixWorld),this.expandByPoint(Wn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),vl.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),vl.copy(n.boundingBox)),vl.applyMatrix4(t.matrixWorld),this.union(vl)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return!(t.x<this.min.x||t.x>this.max.x||t.y<this.min.y||t.y>this.max.y||t.z<this.min.z||t.z>this.max.z)}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return!(t.max.x<this.min.x||t.min.x>this.max.x||t.max.y<this.min.y||t.min.y>this.max.y||t.max.z<this.min.z||t.min.z>this.max.z)}intersectsSphere(t){return this.clampPoint(t.center,Wn),Wn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ba),wl.subVectors(this.max,Ba),vr.subVectors(t.a,Ba),wr.subVectors(t.b,Ba),br.subVectors(t.c,Ba),Vi.subVectors(wr,vr),$i.subVectors(br,wr),As.subVectors(vr,br);let e=[0,-Vi.z,Vi.y,0,-$i.z,$i.y,0,-As.z,As.y,Vi.z,0,-Vi.x,$i.z,0,-$i.x,As.z,0,-As.x,-Vi.y,Vi.x,0,-$i.y,$i.x,0,-As.y,As.x,0];return!rd(e,vr,wr,br,wl)||(e=[1,0,0,0,1,0,0,0,1],!rd(e,vr,wr,br,wl))?!1:(bl.crossVectors(Vi,$i),e=[bl.x,bl.y,bl.z],rd(e,vr,wr,br,wl))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Wn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Wn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(gi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),gi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),gi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),gi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),gi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),gi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),gi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),gi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(gi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},gi=[new P,new P,new P,new P,new P,new P,new P,new P],Wn=new P,vl=new Ei,vr=new P,wr=new P,br=new P,Vi=new P,$i=new P,As=new P,Ba=new P,wl=new P,bl=new P,Rs=new P;function rd(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Rs.fromArray(i,r);let o=s.x*Math.abs(Rs.x)+s.y*Math.abs(Rs.y)+s.z*Math.abs(Rs.z),l=t.dot(Rs),c=e.dot(Rs),h=n.dot(Rs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var R2=new Ei,Ha=new P,ad=new P,Ai=class{constructor(t=new P,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):R2.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ha.subVectors(t,this.center);let e=Ha.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Ha,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ad.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ha.copy(t.center).add(ad)),this.expandByPoint(Ha.copy(t.center).sub(ad))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},yi=new P,od=new P,Sl=new P,Wi=new P,ld=new P,Ml=new P,cd=new P,oc=class{constructor(t=new P,e=new P(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,yi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=yi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(yi.copy(this.origin).addScaledVector(this.direction,e),yi.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){od.copy(t).add(e).multiplyScalar(.5),Sl.copy(e).sub(t).normalize(),Wi.copy(this.origin).sub(od);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Sl),o=Wi.dot(this.direction),l=-Wi.dot(Sl),c=Wi.lengthSq(),h=Math.abs(1-a*a),u,d,f,g;if(h>0)if(u=a*l-o,d=a*o-l,g=r*h,u>=0)if(d>=-g)if(d<=g){let y=1/h;u*=y,d*=y,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(od).addScaledVector(Sl,d),f}intersectSphere(t,e){yi.subVectors(t.center,this.origin);let n=yi.dot(this.direction),s=yi.dot(yi)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,yi)!==null}intersectTriangle(t,e,n,s,r){ld.subVectors(e,t),Ml.subVectors(n,t),cd.crossVectors(ld,Ml);let a=this.direction.dot(cd),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Wi.subVectors(this.origin,t);let l=o*this.direction.dot(Ml.crossVectors(Wi,Ml));if(l<0)return null;let c=o*this.direction.dot(ld.cross(Wi));if(c<0||l+c>a)return null;let h=-o*Wi.dot(cd);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},be=class i{constructor(t,e,n,s,r,a,o,l,c,h,u,d,f,g,y,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,u,d,f,g,y,m)}set(t,e,n,s,r,a,o,l,c,h,u,d,f,g,y,m){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=g,p[11]=y,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/Sr.setFromMatrixColumn(t,0).length(),r=1/Sr.setFromMatrixColumn(t,1).length(),a=1/Sr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=a*h,f=a*u,g=o*h,y=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+g*c,e[5]=d-y*c,e[9]=-o*l,e[2]=y-d*c,e[6]=g+f*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,f=l*u,g=c*h,y=c*u;e[0]=d+y*o,e[4]=g*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-g,e[6]=y+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,f=l*u,g=c*h,y=c*u;e[0]=d-y*o,e[4]=-a*u,e[8]=g+f*o,e[1]=f+g*o,e[5]=a*h,e[9]=y-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,f=a*u,g=o*h,y=o*u;e[0]=l*h,e[4]=g*c-f,e[8]=d*c+y,e[1]=l*u,e[5]=y*c+d,e[9]=f*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,f=a*c,g=o*l,y=o*c;e[0]=l*h,e[4]=y-d*u,e[8]=g*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+g,e[10]=d-y*u}else if(t.order==="XZY"){let d=a*l,f=a*c,g=o*l,y=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+y,e[5]=a*h,e[9]=f*u-g,e[2]=g*u-f,e[6]=o*h,e[10]=y*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(C2,t,P2)}lookAt(t,e,n){let s=this.elements;return Un.subVectors(t,e),Un.lengthSq()===0&&(Un.z=1),Un.normalize(),Xi.crossVectors(n,Un),Xi.lengthSq()===0&&(Math.abs(n.z)===1?Un.x+=1e-4:Un.z+=1e-4,Un.normalize(),Xi.crossVectors(n,Un)),Xi.normalize(),Tl.crossVectors(Un,Xi),s[0]=Xi.x,s[4]=Tl.x,s[8]=Un.x,s[1]=Xi.y,s[5]=Tl.y,s[9]=Un.y,s[2]=Xi.z,s[6]=Tl.z,s[10]=Un.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],y=n[6],m=n[10],p=n[14],_=n[3],x=n[7],w=n[11],C=n[15],E=s[0],A=s[4],F=s[8],v=s[12],T=s[1],B=s[5],q=s[9],j=s[13],L=s[2],N=s[6],W=s[10],Y=s[14],D=s[3],U=s[7],K=s[11],Z=s[15];return r[0]=a*E+o*T+l*L+c*D,r[4]=a*A+o*B+l*N+c*U,r[8]=a*F+o*q+l*W+c*K,r[12]=a*v+o*j+l*Y+c*Z,r[1]=h*E+u*T+d*L+f*D,r[5]=h*A+u*B+d*N+f*U,r[9]=h*F+u*q+d*W+f*K,r[13]=h*v+u*j+d*Y+f*Z,r[2]=g*E+y*T+m*L+p*D,r[6]=g*A+y*B+m*N+p*U,r[10]=g*F+y*q+m*W+p*K,r[14]=g*v+y*j+m*Y+p*Z,r[3]=_*E+x*T+w*L+C*D,r[7]=_*A+x*B+w*N+C*U,r[11]=_*F+x*q+w*W+C*K,r[15]=_*v+x*j+w*Y+C*Z,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],g=t[3],y=t[7],m=t[11],p=t[15];return g*(+r*l*u-s*c*u-r*o*d+n*c*d+s*o*f-n*l*f)+y*(+e*l*f-e*c*d+r*a*d-s*a*f+s*c*h-r*l*h)+m*(+e*c*u-e*o*f-r*a*u+n*a*f+r*o*h-n*c*h)+p*(-s*o*h-e*l*u+e*o*d+s*a*u-n*a*d+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],g=t[12],y=t[13],m=t[14],p=t[15],_=u*m*c-y*d*c+y*l*f-o*m*f-u*l*p+o*d*p,x=g*d*c-h*m*c-g*l*f+a*m*f+h*l*p-a*d*p,w=h*y*c-g*u*c+g*o*f-a*y*f-h*o*p+a*u*p,C=g*u*l-h*y*l-g*o*d+a*y*d+h*o*m-a*u*m,E=e*_+n*x+s*w+r*C;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/E;return t[0]=_*A,t[1]=(y*d*r-u*m*r-y*s*f+n*m*f+u*s*p-n*d*p)*A,t[2]=(o*m*r-y*l*r+y*s*c-n*m*c-o*s*p+n*l*p)*A,t[3]=(u*l*r-o*d*r-u*s*c+n*d*c+o*s*f-n*l*f)*A,t[4]=x*A,t[5]=(h*m*r-g*d*r+g*s*f-e*m*f-h*s*p+e*d*p)*A,t[6]=(g*l*r-a*m*r-g*s*c+e*m*c+a*s*p-e*l*p)*A,t[7]=(a*d*r-h*l*r+h*s*c-e*d*c-a*s*f+e*l*f)*A,t[8]=w*A,t[9]=(g*u*r-h*y*r-g*n*f+e*y*f+h*n*p-e*u*p)*A,t[10]=(a*y*r-g*o*r+g*n*c-e*y*c-a*n*p+e*o*p)*A,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*f-e*o*f)*A,t[12]=C*A,t[13]=(h*y*s-g*u*s+g*n*d-e*y*d-h*n*m+e*u*m)*A,t[14]=(g*o*s-a*y*s-g*n*l+e*y*l+a*n*m-e*o*m)*A,t[15]=(a*u*s-h*o*s+h*n*l-e*u*l-a*n*d+e*o*d)*A,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,g=r*u,y=a*h,m=a*u,p=o*u,_=l*c,x=l*h,w=l*u,C=n.x,E=n.y,A=n.z;return s[0]=(1-(y+p))*C,s[1]=(f+w)*C,s[2]=(g-x)*C,s[3]=0,s[4]=(f-w)*E,s[5]=(1-(d+p))*E,s[6]=(m+_)*E,s[7]=0,s[8]=(g+x)*A,s[9]=(m-_)*A,s[10]=(1-(d+y))*A,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=Sr.set(s[0],s[1],s[2]).length(),a=Sr.set(s[4],s[5],s[6]).length(),o=Sr.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Xn.copy(this);let c=1/r,h=1/a,u=1/o;return Xn.elements[0]*=c,Xn.elements[1]*=c,Xn.elements[2]*=c,Xn.elements[4]*=h,Xn.elements[5]*=h,Xn.elements[6]*=h,Xn.elements[8]*=u,Xn.elements[9]*=u,Xn.elements[10]*=u,e.setFromRotationMatrix(Xn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=Si){let l=this.elements,c=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s),f,g;if(o===Si)f=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===nc)f=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Si){let l=this.elements,c=1/(e-t),h=1/(n-s),u=1/(a-r),d=(e+t)*c,f=(n+s)*h,g,y;if(o===Si)g=(a+r)*u,y=-2*u;else if(o===nc)g=r*u,y=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=y,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Sr=new P,Xn=new be,C2=new P(0,0,0),P2=new P(1,1,1),Xi=new P,Tl=new P,Un=new P,Bm=new be,Hm=new es,lc=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(on(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-on(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(on(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-on(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(on(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-on(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Bm.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Bm,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Hm.setFromEuler(this),this.setFromQuaternion(Hm,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};lc.DEFAULT_ORDER="XYZ";var to=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},I2=0,zm=new P,Mr=new es,xi=new be,El=new P,za=new P,L2=new P,k2=new es,Gm=new P(1,0,0),Vm=new P(0,1,0),$m=new P(0,0,1),U2={type:"added"},D2={type:"removed"},Hn=class i extends ts{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:I2++}),this.uuid=Mi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new P,e=new lc,n=new es,s=new P(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new be},normalMatrix:{value:new Zt}}),this.matrix=new be,this.matrixWorld=new be,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new to,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Mr.setFromAxisAngle(t,e),this.quaternion.multiply(Mr),this}rotateOnWorldAxis(t,e){return Mr.setFromAxisAngle(t,e),this.quaternion.premultiply(Mr),this}rotateX(t){return this.rotateOnAxis(Gm,t)}rotateY(t){return this.rotateOnAxis(Vm,t)}rotateZ(t){return this.rotateOnAxis($m,t)}translateOnAxis(t,e){return zm.copy(t).applyQuaternion(this.quaternion),this.position.add(zm.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Gm,t)}translateY(t){return this.translateOnAxis(Vm,t)}translateZ(t){return this.translateOnAxis($m,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(xi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?El.copy(t):El.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),za.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?xi.lookAt(za,El,this.up):xi.lookAt(El,za,this.up),this.quaternion.setFromRotationMatrix(xi),s&&(xi.extractRotation(s.matrixWorld),Mr.setFromRotationMatrix(xi),this.quaternion.premultiply(Mr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.parent!==null&&t.parent.remove(t),t.parent=this,this.children.push(t),t.dispatchEvent(U2)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(D2)),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),xi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),xi.multiply(t.parent.matrixWorld)),t.applyMatrix4(xi),this.add(t),t.updateWorldMatrix(!1,!0),this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(za,t,L2),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(za,k2,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++){let r=e[n];(r.matrixWorldAutoUpdate===!0||t===!0)&&r.updateMatrixWorld(t)}}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),e===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++){let o=s[r];o.matrixWorldAutoUpdate===!0&&o.updateWorldMatrix(!1,!0)}}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),g=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Hn.DEFAULT_UP=new P(0,1,0);Hn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Hn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var qn=new P,_i=new P,hd=new P,vi=new P,Tr=new P,Er=new P,Wm=new P,ud=new P,dd=new P,fd=new P,Al=!1,Us=class i{constructor(t=new P,e=new P,n=new P){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),qn.subVectors(t,e),s.cross(qn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){qn.subVectors(s,e),_i.subVectors(n,e),hd.subVectors(t,e);let a=qn.dot(qn),o=qn.dot(_i),l=qn.dot(hd),c=_i.dot(_i),h=_i.dot(hd),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,g=(a*h-o*l)*d;return r.set(1-f-g,g,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,vi)===null?!1:vi.x>=0&&vi.y>=0&&vi.x+vi.y<=1}static getUV(t,e,n,s,r,a,o,l){return Al===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Al=!0),this.getInterpolation(t,e,n,s,r,a,o,l)}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,vi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,vi.x),l.addScaledVector(a,vi.y),l.addScaledVector(o,vi.z),l)}static isFrontFacing(t,e,n,s){return qn.subVectors(n,e),_i.subVectors(t,e),qn.cross(_i).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return qn.subVectors(this.c,this.b),_i.subVectors(this.a,this.b),qn.cross(_i).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getUV(t,e,n,s,r){return Al===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Al=!0),i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;Tr.subVectors(s,n),Er.subVectors(r,n),ud.subVectors(t,n);let l=Tr.dot(ud),c=Er.dot(ud);if(l<=0&&c<=0)return e.copy(n);dd.subVectors(t,s);let h=Tr.dot(dd),u=Er.dot(dd);if(h>=0&&u<=h)return e.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(Tr,a);fd.subVectors(t,r);let f=Tr.dot(fd),g=Er.dot(fd);if(g>=0&&f<=g)return e.copy(r);let y=f*c-l*g;if(y<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(n).addScaledVector(Er,o);let m=h*g-f*u;if(m<=0&&u-h>=0&&f-g>=0)return Wm.subVectors(r,s),o=(u-h)/(u-h+(f-g)),e.copy(s).addScaledVector(Wm,o);let p=1/(m+y+d);return a=y*p,o=d*p,e.copy(n).addScaledVector(Tr,a).addScaledVector(Er,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},V1={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},qi={h:0,s:0,l:0},Rl={h:0,s:0,l:0};function pd(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var kt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ue){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,he.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=he.workingColorSpace){return this.r=t,this.g=e,this.b=n,he.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=he.workingColorSpace){if(t=S2(t,1),e=on(e,0,1),n=on(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=pd(a,r,t+1/3),this.g=pd(a,r,t),this.b=pd(a,r,t-1/3)}return he.toWorkingColorSpace(this,s),this}setStyle(t,e=Ue){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ue){let n=V1[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Vr(t.r),this.g=Vr(t.g),this.b=Vr(t.b),this}copyLinearToSRGB(t){return this.r=nd(t.r),this.g=nd(t.g),this.b=nd(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ue){return he.fromWorkingColorSpace(an.copy(this),t),Math.round(on(an.r*255,0,255))*65536+Math.round(on(an.g*255,0,255))*256+Math.round(on(an.b*255,0,255))}getHexString(t=Ue){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=he.workingColorSpace){he.fromWorkingColorSpace(an.copy(this),e);let n=an.r,s=an.g,r=an.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=he.workingColorSpace){return he.fromWorkingColorSpace(an.copy(this),e),t.r=an.r,t.g=an.g,t.b=an.b,t}getStyle(t=Ue){he.fromWorkingColorSpace(an.copy(this),t);let e=an.r,n=an.g,s=an.b;return t!==Ue?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(qi),this.setHSL(qi.h+t,qi.s+e,qi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(qi),t.getHSL(Rl);let n=td(qi.h,Rl.h,e),s=td(qi.s,Rl.s,e),r=td(qi.l,Rl.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},an=new kt;kt.NAMES=V1;var O2=0,Bs=class extends ts{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:O2++}),this.uuid=Mi(),this.name="",this.type="Material",this.blending=Gr,this.side=Qi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ad,this.blendDst=Rd,this.blendEquation=Ls,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new kt(0,0,0),this.blendAlpha=0,this.depthFunc=Zl,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Lm,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=xr,this.stencilZFail=xr,this.stencilZPass=xr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Gr&&(n.blending=this.blending),this.side!==Qi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Ad&&(n.blendSrc=this.blendSrc),this.blendDst!==Rd&&(n.blendDst=this.blendDst),this.blendEquation!==Ls&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Zl&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Lm&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==xr&&(n.stencilFail=this.stencilFail),this.stencilZFail!==xr&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==xr&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Ri=class extends Bs{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new kt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=C1,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var ze=new P,Cl=new lt,En=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=kd,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=Yi,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Cl.fromBufferAttribute(this,e),Cl.applyMatrix3(t),this.setXY(e,Cl.x,Cl.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyMatrix3(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyMatrix4(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyNormalMatrix(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.transformDirection(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=bi(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=fe(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=bi(e,this.array)),e}setX(t,e){return this.normalized&&(e=fe(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=bi(e,this.array)),e}setY(t,e){return this.normalized&&(e=fe(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=bi(e,this.array)),e}setZ(t,e){return this.normalized&&(e=fe(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=bi(e,this.array)),e}setW(t,e){return this.normalized&&(e=fe(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array),s=fe(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array),s=fe(s,this.array),r=fe(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==kd&&(t.usage=this.usage),t}};var cc=class extends En{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var hc=class extends En{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Pe=class extends En{constructor(t,e,n){super(new Float32Array(t),e,n)}};var N2=0,Bn=new be,md=new Hn,Ar=new P,Dn=new Ei,Ga=new Ei,Ye=new P,ln=class i extends ts{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:N2++}),this.uuid=Mi(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(G1(t)?hc:cc)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Zt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Bn.makeRotationFromQuaternion(t),this.applyMatrix4(Bn),this}rotateX(t){return Bn.makeRotationX(t),this.applyMatrix4(Bn),this}rotateY(t){return Bn.makeRotationY(t),this.applyMatrix4(Bn),this}rotateZ(t){return Bn.makeRotationZ(t),this.applyMatrix4(Bn),this}translate(t,e,n){return Bn.makeTranslation(t,e,n),this.applyMatrix4(Bn),this}scale(t,e,n){return Bn.makeScale(t,e,n),this.applyMatrix4(Bn),this}lookAt(t){return md.lookAt(t),md.updateMatrix(),this.applyMatrix4(md.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ar).negate(),this.translate(Ar.x,Ar.y,Ar.z),this}setFromPoints(t){let e=[];for(let n=0,s=t.length;n<s;n++){let r=t[n];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new Pe(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ei);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Dn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ye.addVectors(this.boundingBox.min,Dn.min),this.boundingBox.expandByPoint(Ye),Ye.addVectors(this.boundingBox.max,Dn.max),this.boundingBox.expandByPoint(Ye)):(this.boundingBox.expandByPoint(Dn.min),this.boundingBox.expandByPoint(Dn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ai);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new P,1/0);return}if(t){let n=this.boundingSphere.center;if(Dn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Ga.setFromBufferAttribute(o),this.morphTargetsRelative?(Ye.addVectors(Dn.min,Ga.min),Dn.expandByPoint(Ye),Ye.addVectors(Dn.max,Ga.max),Dn.expandByPoint(Ye)):(Dn.expandByPoint(Ga.min),Dn.expandByPoint(Ga.max))}Dn.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Ye.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Ye));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ye.fromBufferAttribute(o,c),l&&(Ar.fromBufferAttribute(t,c),Ye.add(Ar)),s=Math.max(s,n.distanceToSquared(Ye))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.array,s=e.position.array,r=e.normal.array,a=e.uv.array,o=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new En(new Float32Array(4*o),4));let l=this.getAttribute("tangent").array,c=[],h=[];for(let T=0;T<o;T++)c[T]=new P,h[T]=new P;let u=new P,d=new P,f=new P,g=new lt,y=new lt,m=new lt,p=new P,_=new P;function x(T,B,q){u.fromArray(s,T*3),d.fromArray(s,B*3),f.fromArray(s,q*3),g.fromArray(a,T*2),y.fromArray(a,B*2),m.fromArray(a,q*2),d.sub(u),f.sub(u),y.sub(g),m.sub(g);let j=1/(y.x*m.y-m.x*y.y);isFinite(j)&&(p.copy(d).multiplyScalar(m.y).addScaledVector(f,-y.y).multiplyScalar(j),_.copy(f).multiplyScalar(y.x).addScaledVector(d,-m.x).multiplyScalar(j),c[T].add(p),c[B].add(p),c[q].add(p),h[T].add(_),h[B].add(_),h[q].add(_))}let w=this.groups;w.length===0&&(w=[{start:0,count:n.length}]);for(let T=0,B=w.length;T<B;++T){let q=w[T],j=q.start,L=q.count;for(let N=j,W=j+L;N<W;N+=3)x(n[N+0],n[N+1],n[N+2])}let C=new P,E=new P,A=new P,F=new P;function v(T){A.fromArray(r,T*3),F.copy(A);let B=c[T];C.copy(B),C.sub(A.multiplyScalar(A.dot(B))).normalize(),E.crossVectors(F,B);let j=E.dot(h[T])<0?-1:1;l[T*4]=C.x,l[T*4+1]=C.y,l[T*4+2]=C.z,l[T*4+3]=j}for(let T=0,B=w.length;T<B;++T){let q=w[T],j=q.start,L=q.count;for(let N=j,W=j+L;N<W;N+=3)v(n[N+0]),v(n[N+1]),v(n[N+2])}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new En(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new P,r=new P,a=new P,o=new P,l=new P,c=new P,h=new P,u=new P;if(t)for(let d=0,f=t.count;d<f;d+=3){let g=t.getX(d+0),y=t.getX(d+1),m=t.getX(d+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,y),a.fromBufferAttribute(e,m),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ye.fromBufferAttribute(t,e),Ye.normalize(),t.setXYZ(e,Ye.x,Ye.y,Ye.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,g=0;for(let y=0,m=l.length;y<m;y++){o.isInterleavedBufferAttribute?f=l[y]*o.data.stride+o.offset:f=l[y]*h;for(let p=0;p<h;p++)d[g++]=c[f++]}return new En(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Xm=new be,Cs=new oc,Pl=new Ai,qm=new P,Rr=new P,Cr=new P,Pr=new P,gd=new P,Il=new P,Ll=new lt,kl=new lt,Ul=new lt,Km=new P,Ym=new P,Zm=new P,Dl=new P,Ol=new P,Jt=class extends Hn{constructor(t=new ln,e=new Ri){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){Il.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(gd.fromBufferAttribute(u,t),a?Il.addScaledVector(gd,h):Il.addScaledVector(gd.sub(e),h))}e.add(Il)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Pl.copy(n.boundingSphere),Pl.applyMatrix4(r),Cs.copy(t.ray).recast(t.near),!(Pl.containsPoint(Cs.origin)===!1&&(Cs.intersectSphere(Pl,qm)===null||Cs.origin.distanceToSquared(qm)>(t.far-t.near)**2))&&(Xm.copy(r).invert(),Cs.copy(t.ray).applyMatrix4(Xm),!(n.boundingBox!==null&&Cs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Cs)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,y=d.length;g<y;g++){let m=d[g],p=a[m.materialIndex],_=Math.max(m.start,f.start),x=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let w=_,C=x;w<C;w+=3){let E=o.getX(w),A=o.getX(w+1),F=o.getX(w+2);s=Nl(this,p,t,n,c,h,u,E,A,F),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,f.start),y=Math.min(o.count,f.start+f.count);for(let m=g,p=y;m<p;m+=3){let _=o.getX(m),x=o.getX(m+1),w=o.getX(m+2);s=Nl(this,a,t,n,c,h,u,_,x,w),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,y=d.length;g<y;g++){let m=d[g],p=a[m.materialIndex],_=Math.max(m.start,f.start),x=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let w=_,C=x;w<C;w+=3){let E=w,A=w+1,F=w+2;s=Nl(this,p,t,n,c,h,u,E,A,F),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let m=g,p=y;m<p;m+=3){let _=m,x=m+1,w=m+2;s=Nl(this,a,t,n,c,h,u,_,x,w),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function F2(i,t,e,n,s,r,a,o){let l;if(t.side===Tn?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===Qi,o),l===null)return null;Ol.copy(o),Ol.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Ol);return c<e.near||c>e.far?null:{distance:c,point:Ol.clone(),object:i}}function Nl(i,t,e,n,s,r,a,o,l,c){i.getVertexPosition(o,Rr),i.getVertexPosition(l,Cr),i.getVertexPosition(c,Pr);let h=F2(i,t,e,n,Rr,Cr,Pr,Dl);if(h){s&&(Ll.fromBufferAttribute(s,o),kl.fromBufferAttribute(s,l),Ul.fromBufferAttribute(s,c),h.uv=Us.getInterpolation(Dl,Rr,Cr,Pr,Ll,kl,Ul,new lt)),r&&(Ll.fromBufferAttribute(r,o),kl.fromBufferAttribute(r,l),Ul.fromBufferAttribute(r,c),h.uv1=Us.getInterpolation(Dl,Rr,Cr,Pr,Ll,kl,Ul,new lt),h.uv2=h.uv1),a&&(Km.fromBufferAttribute(a,o),Ym.fromBufferAttribute(a,l),Zm.fromBufferAttribute(a,c),h.normal=Us.getInterpolation(Dl,Rr,Cr,Pr,Km,Ym,Zm,new P),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new P,materialIndex:0};Us.getNormal(Rr,Cr,Pr,u.normal),h.face=u}return h}var eo=class i extends ln{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;g("z","y","x",-1,-1,n,e,t,a,r,0),g("z","y","x",1,-1,n,e,-t,a,r,1),g("x","z","y",1,1,t,n,e,s,a,2),g("x","z","y",1,-1,t,n,-e,s,a,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Pe(c,3)),this.setAttribute("normal",new Pe(h,3)),this.setAttribute("uv",new Pe(u,2));function g(y,m,p,_,x,w,C,E,A,F,v){let T=w/A,B=C/F,q=w/2,j=C/2,L=E/2,N=A+1,W=F+1,Y=0,D=0,U=new P;for(let K=0;K<W;K++){let Z=K*B-j;for(let nt=0;nt<N;nt++){let H=nt*T-q;U[y]=H*_,U[m]=Z*x,U[p]=L,c.push(U.x,U.y,U.z),U[y]=0,U[m]=0,U[p]=E>0?1:-1,h.push(U.x,U.y,U.z),u.push(nt/A),u.push(1-K/F),Y+=1}}for(let K=0;K<F;K++)for(let Z=0;Z<A;Z++){let nt=d+Z+N*K,H=d+Z+N*(K+1),J=d+(Z+1)+N*(K+1),ht=d+(Z+1)+N*K;l.push(nt,H,ht),l.push(H,J,ht),D+=6}o.addGroup(f,D,v),f+=D,d+=Y}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Kr(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function gn(i){let t={};for(let e=0;e<i.length;e++){let n=Kr(i[e]);for(let s in n)t[s]=n[s]}return t}function B2(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function $1(i){return i.getRenderTarget()===null?i.outputColorSpace:he.workingColorSpace}var H2={clone:Kr,merge:gn},z2=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,G2=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,re=class extends Bs{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=z2,this.fragmentShader=G2,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Kr(t.uniforms),this.uniformsGroups=B2(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},uc=class extends Hn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new be,this.projectionMatrix=new be,this.projectionMatrixInverse=new be,this.coordinateSystem=Si}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},yn=class extends uc{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Dd*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Qu*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Dd*2*Math.atan(Math.tan(Qu*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Qu*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Ir=-90,Lr=1,Bd=class extends Hn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new yn(Ir,Lr,t,e);s.layers=this.layers,this.add(s);let r=new yn(Ir,Lr,t,e);r.layers=this.layers,this.add(r);let a=new yn(Ir,Lr,t,e);a.layers=this.layers,this.add(a);let o=new yn(Ir,Lr,t,e);o.layers=this.layers,this.add(o);let l=new yn(Ir,Lr,t,e);l.layers=this.layers,this.add(l);let c=new yn(Ir,Lr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Si)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===nc)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let y=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=y,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},dc=class extends An{constructor(t,e,n,s,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:Wr,super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Hd=class extends Ti{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];e.encoding!==void 0&&(Ka("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),e.colorSpace=e.encoding===Ns?Ue:Mn),this.texture=new dc(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Sn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new eo(5,5,5),r=new re({name:"CubemapFromEquirect",uniforms:Kr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Tn,blending:Zi});r.uniforms.tEquirect.value=e;let a=new Jt(s,r),o=e.minFilter;return e.minFilter===Fs&&(e.minFilter=Sn),new Bd(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},yd=new P,V2=new P,$2=new Zt,On=class{constructor(t=new P(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=yd.subVectors(n,e).cross(V2.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(yd),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||$2.getNormalMatrix(t),s=this.coplanarPoint(yd).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ps=new Ai,Fl=new P,fc=class{constructor(t=new On,e=new On,n=new On,s=new On,r=new On,a=new On){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Si){let n=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],u=s[6],d=s[7],f=s[8],g=s[9],y=s[10],m=s[11],p=s[12],_=s[13],x=s[14],w=s[15];if(n[0].setComponents(l-r,d-c,m-f,w-p).normalize(),n[1].setComponents(l+r,d+c,m+f,w+p).normalize(),n[2].setComponents(l+a,d+h,m+g,w+_).normalize(),n[3].setComponents(l-a,d-h,m-g,w-_).normalize(),n[4].setComponents(l-o,d-u,m-y,w-x).normalize(),e===Si)n[5].setComponents(l+o,d+u,m+y,w+x).normalize();else if(e===nc)n[5].setComponents(o,u,y,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ps.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ps.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ps)}intersectsSprite(t){return Ps.center.set(0,0,0),Ps.radius=.7071067811865476,Ps.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ps)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Fl.x=s.normal.x>0?t.max.x:t.min.x,Fl.y=s.normal.y>0?t.max.y:t.min.y,Fl.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Fl)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function W1(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function W2(i,t){let e=t.isWebGL2,n=new WeakMap;function s(c,h){let u=c.array,d=c.usage,f=u.byteLength,g=i.createBuffer();i.bindBuffer(h,g),i.bufferData(h,u,d),c.onUploadCallback();let y;if(u instanceof Float32Array)y=i.FLOAT;else if(u instanceof Uint16Array)if(c.isFloat16BufferAttribute)if(e)y=i.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else y=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)y=i.SHORT;else if(u instanceof Uint32Array)y=i.UNSIGNED_INT;else if(u instanceof Int32Array)y=i.INT;else if(u instanceof Int8Array)y=i.BYTE;else if(u instanceof Uint8Array)y=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)y=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:g,type:y,bytesPerElement:u.BYTES_PER_ELEMENT,version:c.version,size:f}}function r(c,h,u){let d=h.array,f=h._updateRange,g=h.updateRanges;if(i.bindBuffer(u,c),f.count===-1&&g.length===0&&i.bufferSubData(u,0,d),g.length!==0){for(let y=0,m=g.length;y<m;y++){let p=g[y];e?i.bufferSubData(u,p.start*d.BYTES_PER_ELEMENT,d,p.start,p.count):i.bufferSubData(u,p.start*d.BYTES_PER_ELEMENT,d.subarray(p.start,p.start+p.count))}h.clearUpdateRanges()}f.count!==-1&&(e?i.bufferSubData(u,f.offset*d.BYTES_PER_ELEMENT,d,f.offset,f.count):i.bufferSubData(u,f.offset*d.BYTES_PER_ELEMENT,d.subarray(f.offset,f.offset+f.count)),f.count=-1),h.onUploadCallback()}function a(c){return c.isInterleavedBufferAttribute&&(c=c.data),n.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);let h=n.get(c);h&&(i.deleteBuffer(h.buffer),n.delete(c))}function l(c,h){if(c.isGLBufferAttribute){let d=n.get(c);(!d||d.version<c.version)&&n.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}c.isInterleavedBufferAttribute&&(c=c.data);let u=n.get(c);if(u===void 0)n.set(c,s(c,h));else if(u.version<c.version){if(u.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(u.buffer,c,h),u.version=c.version}}return{get:a,remove:o,update:l}}var no=class i extends ln{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=t/o,d=e/l,f=[],g=[],y=[],m=[];for(let p=0;p<h;p++){let _=p*d-a;for(let x=0;x<c;x++){let w=x*u-r;g.push(w,-_,0),y.push(0,0,1),m.push(x/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let _=0;_<o;_++){let x=_+c*p,w=_+c*(p+1),C=_+1+c*(p+1),E=_+1+c*p;f.push(x,w,E),f.push(w,C,E)}this.setIndex(f),this.setAttribute("position",new Pe(g,3)),this.setAttribute("normal",new Pe(y,3)),this.setAttribute("uv",new Pe(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},X2=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,q2=`#ifdef USE_ALPHAHASH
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
#endif`,K2=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Y2=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Z2=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,J2=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,j2=`#ifdef USE_AOMAP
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
#endif`,Q2=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,tw=`#ifdef USE_BATCHING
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
#endif`,ew=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,nw=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,iw=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,sw=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,rw=`#ifdef USE_IRIDESCENCE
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
#endif`,aw=`#ifdef USE_BUMPMAP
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
#endif`,ow=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,lw=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,cw=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,hw=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,uw=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,dw=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,fw=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,pw=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,mw=`#define PI 3.141592653589793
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
} // validated`,gw=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,yw=`vec3 transformedNormal = objectNormal;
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
#endif`,xw=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,_w=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,vw=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ww=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,bw="gl_FragColor = linearToOutputTexel( gl_FragColor );",Sw=`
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
}`,Mw=`#ifdef USE_ENVMAP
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
#endif`,Tw=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Ew=`#ifdef USE_ENVMAP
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
#endif`,Aw=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Rw=`#ifdef USE_ENVMAP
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
#endif`,Cw=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Pw=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Iw=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Lw=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,kw=`#ifdef USE_GRADIENTMAP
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
}`,Uw=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,Dw=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ow=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Nw=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Fw=`uniform bool receiveShadow;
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
#endif`,Bw=`#ifdef USE_ENVMAP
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
#endif`,Hw=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,zw=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Gw=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Vw=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,$w=`PhysicalMaterial material;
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
#endif`,Ww=`struct PhysicalMaterial {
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
}`,Xw=`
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
#endif`,qw=`#if defined( RE_IndirectDiffuse )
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
#endif`,Kw=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Yw=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Zw=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Jw=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,jw=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,Qw=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,tb=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,eb=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,nb=`#if defined( USE_POINTS_UV )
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
#endif`,ib=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,sb=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,rb=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,ab=`#ifdef USE_MORPHNORMALS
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
#endif`,ob=`#ifdef USE_MORPHTARGETS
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
#endif`,lb=`#ifdef USE_MORPHTARGETS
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
#endif`,cb=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,hb=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,ub=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,db=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,fb=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,pb=`#ifdef USE_NORMALMAP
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
#endif`,mb=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,gb=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,yb=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,xb=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,_b=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,vb=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,wb=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,bb=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Sb=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Mb=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Tb=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Eb=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Ab=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Rb=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Cb=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Pb=`float getShadowMask() {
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
}`,Ib=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Lb=`#ifdef USE_SKINNING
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
#endif`,kb=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ub=`#ifdef USE_SKINNING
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
#endif`,Db=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ob=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Nb=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Fb=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Bb=`#ifdef USE_TRANSMISSION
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
#endif`,Hb=`#ifdef USE_TRANSMISSION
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
#endif`,zb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Gb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Vb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,$b=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Wb=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Xb=`uniform sampler2D t2D;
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
}`,qb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Kb=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Yb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Zb=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jb=`#include <common>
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
}`,jb=`#if DEPTH_PACKING == 3200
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
}`,Qb=`#define DISTANCE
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
}`,tS=`#define DISTANCE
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
}`,eS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,nS=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,iS=`uniform float scale;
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
}`,sS=`uniform vec3 diffuse;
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
}`,rS=`#include <common>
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
}`,aS=`uniform vec3 diffuse;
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
}`,oS=`#define LAMBERT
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
}`,lS=`#define LAMBERT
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
}`,cS=`#define MATCAP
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
}`,hS=`#define MATCAP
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
}`,uS=`#define NORMAL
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
}`,dS=`#define NORMAL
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
}`,fS=`#define PHONG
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
}`,pS=`#define PHONG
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
}`,mS=`#define STANDARD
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
}`,gS=`#define STANDARD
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
}`,yS=`#define TOON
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
}`,xS=`#define TOON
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
}`,_S=`uniform float size;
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
}`,vS=`uniform vec3 diffuse;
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
}`,wS=`#include <common>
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
}`,bS=`uniform vec3 color;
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
}`,SS=`uniform float rotation;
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
}`,MS=`uniform vec3 diffuse;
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
}`,Vt={alphahash_fragment:X2,alphahash_pars_fragment:q2,alphamap_fragment:K2,alphamap_pars_fragment:Y2,alphatest_fragment:Z2,alphatest_pars_fragment:J2,aomap_fragment:j2,aomap_pars_fragment:Q2,batching_pars_vertex:tw,batching_vertex:ew,begin_vertex:nw,beginnormal_vertex:iw,bsdfs:sw,iridescence_fragment:rw,bumpmap_pars_fragment:aw,clipping_planes_fragment:ow,clipping_planes_pars_fragment:lw,clipping_planes_pars_vertex:cw,clipping_planes_vertex:hw,color_fragment:uw,color_pars_fragment:dw,color_pars_vertex:fw,color_vertex:pw,common:mw,cube_uv_reflection_fragment:gw,defaultnormal_vertex:yw,displacementmap_pars_vertex:xw,displacementmap_vertex:_w,emissivemap_fragment:vw,emissivemap_pars_fragment:ww,colorspace_fragment:bw,colorspace_pars_fragment:Sw,envmap_fragment:Mw,envmap_common_pars_fragment:Tw,envmap_pars_fragment:Ew,envmap_pars_vertex:Aw,envmap_physical_pars_fragment:Bw,envmap_vertex:Rw,fog_vertex:Cw,fog_pars_vertex:Pw,fog_fragment:Iw,fog_pars_fragment:Lw,gradientmap_pars_fragment:kw,lightmap_fragment:Uw,lightmap_pars_fragment:Dw,lights_lambert_fragment:Ow,lights_lambert_pars_fragment:Nw,lights_pars_begin:Fw,lights_toon_fragment:Hw,lights_toon_pars_fragment:zw,lights_phong_fragment:Gw,lights_phong_pars_fragment:Vw,lights_physical_fragment:$w,lights_physical_pars_fragment:Ww,lights_fragment_begin:Xw,lights_fragment_maps:qw,lights_fragment_end:Kw,logdepthbuf_fragment:Yw,logdepthbuf_pars_fragment:Zw,logdepthbuf_pars_vertex:Jw,logdepthbuf_vertex:jw,map_fragment:Qw,map_pars_fragment:tb,map_particle_fragment:eb,map_particle_pars_fragment:nb,metalnessmap_fragment:ib,metalnessmap_pars_fragment:sb,morphcolor_vertex:rb,morphnormal_vertex:ab,morphtarget_pars_vertex:ob,morphtarget_vertex:lb,normal_fragment_begin:cb,normal_fragment_maps:hb,normal_pars_fragment:ub,normal_pars_vertex:db,normal_vertex:fb,normalmap_pars_fragment:pb,clearcoat_normal_fragment_begin:mb,clearcoat_normal_fragment_maps:gb,clearcoat_pars_fragment:yb,iridescence_pars_fragment:xb,opaque_fragment:_b,packing:vb,premultiplied_alpha_fragment:wb,project_vertex:bb,dithering_fragment:Sb,dithering_pars_fragment:Mb,roughnessmap_fragment:Tb,roughnessmap_pars_fragment:Eb,shadowmap_pars_fragment:Ab,shadowmap_pars_vertex:Rb,shadowmap_vertex:Cb,shadowmask_pars_fragment:Pb,skinbase_vertex:Ib,skinning_pars_vertex:Lb,skinning_vertex:kb,skinnormal_vertex:Ub,specularmap_fragment:Db,specularmap_pars_fragment:Ob,tonemapping_fragment:Nb,tonemapping_pars_fragment:Fb,transmission_fragment:Bb,transmission_pars_fragment:Hb,uv_pars_fragment:zb,uv_pars_vertex:Gb,uv_vertex:Vb,worldpos_vertex:$b,background_vert:Wb,background_frag:Xb,backgroundCube_vert:qb,backgroundCube_frag:Kb,cube_vert:Yb,cube_frag:Zb,depth_vert:Jb,depth_frag:jb,distanceRGBA_vert:Qb,distanceRGBA_frag:tS,equirect_vert:eS,equirect_frag:nS,linedashed_vert:iS,linedashed_frag:sS,meshbasic_vert:rS,meshbasic_frag:aS,meshlambert_vert:oS,meshlambert_frag:lS,meshmatcap_vert:cS,meshmatcap_frag:hS,meshnormal_vert:uS,meshnormal_frag:dS,meshphong_vert:fS,meshphong_frag:pS,meshphysical_vert:mS,meshphysical_frag:gS,meshtoon_vert:yS,meshtoon_frag:xS,points_vert:_S,points_frag:vS,shadow_vert:wS,shadow_frag:bS,sprite_vert:SS,sprite_frag:MS},ft={common:{diffuse:{value:new kt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Zt},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Zt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Zt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Zt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Zt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Zt},normalScale:{value:new lt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Zt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Zt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Zt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Zt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new kt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new kt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0},uvTransform:{value:new Zt}},sprite:{diffuse:{value:new kt(16777215)},opacity:{value:1},center:{value:new lt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Zt},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0}}},ci={basic:{uniforms:gn([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.fog]),vertexShader:Vt.meshbasic_vert,fragmentShader:Vt.meshbasic_frag},lambert:{uniforms:gn([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new kt(0)}}]),vertexShader:Vt.meshlambert_vert,fragmentShader:Vt.meshlambert_frag},phong:{uniforms:gn([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new kt(0)},specular:{value:new kt(1118481)},shininess:{value:30}}]),vertexShader:Vt.meshphong_vert,fragmentShader:Vt.meshphong_frag},standard:{uniforms:gn([ft.common,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.roughnessmap,ft.metalnessmap,ft.fog,ft.lights,{emissive:{value:new kt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag},toon:{uniforms:gn([ft.common,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.gradientmap,ft.fog,ft.lights,{emissive:{value:new kt(0)}}]),vertexShader:Vt.meshtoon_vert,fragmentShader:Vt.meshtoon_frag},matcap:{uniforms:gn([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,{matcap:{value:null}}]),vertexShader:Vt.meshmatcap_vert,fragmentShader:Vt.meshmatcap_frag},points:{uniforms:gn([ft.points,ft.fog]),vertexShader:Vt.points_vert,fragmentShader:Vt.points_frag},dashed:{uniforms:gn([ft.common,ft.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Vt.linedashed_vert,fragmentShader:Vt.linedashed_frag},depth:{uniforms:gn([ft.common,ft.displacementmap]),vertexShader:Vt.depth_vert,fragmentShader:Vt.depth_frag},normal:{uniforms:gn([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,{opacity:{value:1}}]),vertexShader:Vt.meshnormal_vert,fragmentShader:Vt.meshnormal_frag},sprite:{uniforms:gn([ft.sprite,ft.fog]),vertexShader:Vt.sprite_vert,fragmentShader:Vt.sprite_frag},background:{uniforms:{uvTransform:{value:new Zt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Vt.background_vert,fragmentShader:Vt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:Vt.backgroundCube_vert,fragmentShader:Vt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Vt.cube_vert,fragmentShader:Vt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Vt.equirect_vert,fragmentShader:Vt.equirect_frag},distanceRGBA:{uniforms:gn([ft.common,ft.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Vt.distanceRGBA_vert,fragmentShader:Vt.distanceRGBA_frag},shadow:{uniforms:gn([ft.lights,ft.fog,{color:{value:new kt(0)},opacity:{value:1}}]),vertexShader:Vt.shadow_vert,fragmentShader:Vt.shadow_frag}};ci.physical={uniforms:gn([ci.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Zt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Zt},clearcoatNormalScale:{value:new lt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Zt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Zt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Zt},sheen:{value:0},sheenColor:{value:new kt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Zt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Zt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Zt},transmissionSamplerSize:{value:new lt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Zt},attenuationDistance:{value:0},attenuationColor:{value:new kt(0)},specularColor:{value:new kt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Zt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Zt},anisotropyVector:{value:new lt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Zt}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag};var Bl={r:0,b:0,g:0};function TS(i,t,e,n,s,r,a){let o=new kt(0),l=r===!0?0:1,c,h,u=null,d=0,f=null;function g(m,p){let _=!1,x=p.isScene===!0?p.background:null;x&&x.isTexture&&(x=(p.backgroundBlurriness>0?e:t).get(x)),x===null?y(o,l):x&&x.isColor&&(y(x,1),_=!0);let w=i.xr.getEnvironmentBlendMode();w==="additive"?n.buffers.color.setClear(0,0,0,1,a):w==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||_)&&i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil),x&&(x.isCubeTexture||x.mapping===Sc)?(h===void 0&&(h=new Jt(new eo(1,1,1),new re({name:"BackgroundCubeMaterial",uniforms:Kr(ci.backgroundCube.uniforms),vertexShader:ci.backgroundCube.vertexShader,fragmentShader:ci.backgroundCube.fragmentShader,side:Tn,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(C,E,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),h.material.uniforms.envMap.value=x,h.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=p.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,h.material.toneMapped=he.getTransfer(x.colorSpace)!==we,(u!==x||d!==x.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=x,d=x.version,f=i.toneMapping),h.layers.enableAll(),m.unshift(h,h.geometry,h.material,0,0,null)):x&&x.isTexture&&(c===void 0&&(c=new Jt(new no(2,2),new re({name:"BackgroundMaterial",uniforms:Kr(ci.background.uniforms),vertexShader:ci.background.vertexShader,fragmentShader:ci.background.fragmentShader,side:Qi,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=x,c.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,c.material.toneMapped=he.getTransfer(x.colorSpace)!==we,x.matrixAutoUpdate===!0&&x.updateMatrix(),c.material.uniforms.uvTransform.value.copy(x.matrix),(u!==x||d!==x.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,u=x,d=x.version,f=i.toneMapping),c.layers.enableAll(),m.unshift(c,c.geometry,c.material,0,0,null))}function y(m,p){m.getRGB(Bl,$1(i)),n.buffers.color.setClear(Bl.r,Bl.g,Bl.b,p,a)}return{getClearColor:function(){return o},setClearColor:function(m,p=1){o.set(m),l=p,y(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(m){l=m,y(o,l)},render:g}}function ES(i,t,e,n){let s=i.getParameter(i.MAX_VERTEX_ATTRIBS),r=n.isWebGL2?null:t.get("OES_vertex_array_object"),a=n.isWebGL2||r!==null,o={},l=m(null),c=l,h=!1;function u(L,N,W,Y,D){let U=!1;if(a){let K=y(Y,W,N);c!==K&&(c=K,f(c.object)),U=p(L,Y,W,D),U&&_(L,Y,W,D)}else{let K=N.wireframe===!0;(c.geometry!==Y.id||c.program!==W.id||c.wireframe!==K)&&(c.geometry=Y.id,c.program=W.id,c.wireframe=K,U=!0)}D!==null&&e.update(D,i.ELEMENT_ARRAY_BUFFER),(U||h)&&(h=!1,F(L,N,W,Y),D!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(D).buffer))}function d(){return n.isWebGL2?i.createVertexArray():r.createVertexArrayOES()}function f(L){return n.isWebGL2?i.bindVertexArray(L):r.bindVertexArrayOES(L)}function g(L){return n.isWebGL2?i.deleteVertexArray(L):r.deleteVertexArrayOES(L)}function y(L,N,W){let Y=W.wireframe===!0,D=o[L.id];D===void 0&&(D={},o[L.id]=D);let U=D[N.id];U===void 0&&(U={},D[N.id]=U);let K=U[Y];return K===void 0&&(K=m(d()),U[Y]=K),K}function m(L){let N=[],W=[],Y=[];for(let D=0;D<s;D++)N[D]=0,W[D]=0,Y[D]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:W,attributeDivisors:Y,object:L,attributes:{},index:null}}function p(L,N,W,Y){let D=c.attributes,U=N.attributes,K=0,Z=W.getAttributes();for(let nt in Z)if(Z[nt].location>=0){let J=D[nt],ht=U[nt];if(ht===void 0&&(nt==="instanceMatrix"&&L.instanceMatrix&&(ht=L.instanceMatrix),nt==="instanceColor"&&L.instanceColor&&(ht=L.instanceColor)),J===void 0||J.attribute!==ht||ht&&J.data!==ht.data)return!0;K++}return c.attributesNum!==K||c.index!==Y}function _(L,N,W,Y){let D={},U=N.attributes,K=0,Z=W.getAttributes();for(let nt in Z)if(Z[nt].location>=0){let J=U[nt];J===void 0&&(nt==="instanceMatrix"&&L.instanceMatrix&&(J=L.instanceMatrix),nt==="instanceColor"&&L.instanceColor&&(J=L.instanceColor));let ht={};ht.attribute=J,J&&J.data&&(ht.data=J.data),D[nt]=ht,K++}c.attributes=D,c.attributesNum=K,c.index=Y}function x(){let L=c.newAttributes;for(let N=0,W=L.length;N<W;N++)L[N]=0}function w(L){C(L,0)}function C(L,N){let W=c.newAttributes,Y=c.enabledAttributes,D=c.attributeDivisors;W[L]=1,Y[L]===0&&(i.enableVertexAttribArray(L),Y[L]=1),D[L]!==N&&((n.isWebGL2?i:t.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](L,N),D[L]=N)}function E(){let L=c.newAttributes,N=c.enabledAttributes;for(let W=0,Y=N.length;W<Y;W++)N[W]!==L[W]&&(i.disableVertexAttribArray(W),N[W]=0)}function A(L,N,W,Y,D,U,K){K===!0?i.vertexAttribIPointer(L,N,W,D,U):i.vertexAttribPointer(L,N,W,Y,D,U)}function F(L,N,W,Y){if(n.isWebGL2===!1&&(L.isInstancedMesh||Y.isInstancedBufferGeometry)&&t.get("ANGLE_instanced_arrays")===null)return;x();let D=Y.attributes,U=W.getAttributes(),K=N.defaultAttributeValues;for(let Z in U){let nt=U[Z];if(nt.location>=0){let H=D[Z];if(H===void 0&&(Z==="instanceMatrix"&&L.instanceMatrix&&(H=L.instanceMatrix),Z==="instanceColor"&&L.instanceColor&&(H=L.instanceColor)),H!==void 0){let J=H.normalized,ht=H.itemSize,pt=e.get(H);if(pt===void 0)continue;let ut=pt.buffer,Et=pt.type,Rt=pt.bytesPerElement,Ct=n.isWebGL2===!0&&(Et===i.INT||Et===i.UNSIGNED_INT||H.gpuType===I1);if(H.isInterleavedBufferAttribute){let $t=H.data,S=$t.stride,st=H.offset;if($t.isInstancedInterleavedBuffer){for(let it=0;it<nt.locationSize;it++)C(nt.location+it,$t.meshPerAttribute);L.isInstancedMesh!==!0&&Y._maxInstanceCount===void 0&&(Y._maxInstanceCount=$t.meshPerAttribute*$t.count)}else for(let it=0;it<nt.locationSize;it++)w(nt.location+it);i.bindBuffer(i.ARRAY_BUFFER,ut);for(let it=0;it<nt.locationSize;it++)A(nt.location+it,ht/nt.locationSize,Et,J,S*Rt,(st+ht/nt.locationSize*it)*Rt,Ct)}else{if(H.isInstancedBufferAttribute){for(let $t=0;$t<nt.locationSize;$t++)C(nt.location+$t,H.meshPerAttribute);L.isInstancedMesh!==!0&&Y._maxInstanceCount===void 0&&(Y._maxInstanceCount=H.meshPerAttribute*H.count)}else for(let $t=0;$t<nt.locationSize;$t++)w(nt.location+$t);i.bindBuffer(i.ARRAY_BUFFER,ut);for(let $t=0;$t<nt.locationSize;$t++)A(nt.location+$t,ht/nt.locationSize,Et,J,ht*Rt,ht/nt.locationSize*$t*Rt,Ct)}}else if(K!==void 0){let J=K[Z];if(J!==void 0)switch(J.length){case 2:i.vertexAttrib2fv(nt.location,J);break;case 3:i.vertexAttrib3fv(nt.location,J);break;case 4:i.vertexAttrib4fv(nt.location,J);break;default:i.vertexAttrib1fv(nt.location,J)}}}}E()}function v(){q();for(let L in o){let N=o[L];for(let W in N){let Y=N[W];for(let D in Y)g(Y[D].object),delete Y[D];delete N[W]}delete o[L]}}function T(L){if(o[L.id]===void 0)return;let N=o[L.id];for(let W in N){let Y=N[W];for(let D in Y)g(Y[D].object),delete Y[D];delete N[W]}delete o[L.id]}function B(L){for(let N in o){let W=o[N];if(W[L.id]===void 0)continue;let Y=W[L.id];for(let D in Y)g(Y[D].object),delete Y[D];delete W[L.id]}}function q(){j(),h=!0,c!==l&&(c=l,f(c.object))}function j(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:u,reset:q,resetDefaultState:j,dispose:v,releaseStatesOfGeometry:T,releaseStatesOfProgram:B,initAttributes:x,enableAttribute:w,disableUnusedAttributes:E}}function AS(i,t,e,n){let s=n.isWebGL2,r;function a(h){r=h}function o(h,u){i.drawArrays(r,h,u),e.update(u,r,1)}function l(h,u,d){if(d===0)return;let f,g;if(s)f=i,g="drawArraysInstanced";else if(f=t.get("ANGLE_instanced_arrays"),g="drawArraysInstancedANGLE",f===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}f[g](r,h,u,d),e.update(u,r,d)}function c(h,u,d){if(d===0)return;let f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<d;g++)this.render(h[g],u[g]);else{f.multiDrawArraysWEBGL(r,h,0,u,0,d);let g=0;for(let y=0;y<d;y++)g+=u[y];e.update(g,r,1)}}this.setMode=a,this.render=o,this.renderInstances=l,this.renderMultiDraw=c}function RS(i,t,e){let n;function s(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let A=t.get("EXT_texture_filter_anisotropic");n=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let a=typeof WebGL2RenderingContext<"u"&&i.constructor.name==="WebGL2RenderingContext",o=e.precision!==void 0?e.precision:"highp",l=r(o);l!==o&&(console.warn("THREE.WebGLRenderer:",o,"not supported, using",l,"instead."),o=l);let c=a||t.has("WEBGL_draw_buffers"),h=e.logarithmicDepthBuffer===!0,u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),d=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),y=i.getParameter(i.MAX_VERTEX_ATTRIBS),m=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),p=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),x=d>0,w=a||t.has("OES_texture_float"),C=x&&w,E=a?i.getParameter(i.MAX_SAMPLES):0;return{isWebGL2:a,drawBuffers:c,getMaxAnisotropy:s,getMaxPrecision:r,precision:o,logarithmicDepthBuffer:h,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:g,maxAttributes:y,maxVertexUniforms:m,maxVaryings:p,maxFragmentUniforms:_,vertexTextures:x,floatFragmentTextures:w,floatVertexTextures:C,maxSamples:E}}function CS(i){let t=this,e=null,n=0,s=!1,r=!1,a=new On,o=new Zt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let g=u.clippingPlanes,y=u.clipIntersection,m=u.clipShadows,p=i.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{let _=r?0:n,x=_*4,w=p.clippingState||null;l.value=w,w=h(g,d,x,f);for(let C=0;C!==x;++C)w[C]=e[C];p.clippingState=w,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,g){let y=u!==null?u.length:0,m=null;if(y!==0){if(m=l.value,g!==!0||m===null){let p=f+y*4,_=d.matrixWorldInverse;o.getNormalMatrix(_),(m===null||m.length<p)&&(m=new Float32Array(p));for(let x=0,w=f;x!==y;++x,w+=4)a.copy(u[x]).applyMatrix4(_,o),a.normal.toArray(m,w),m[w+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,m}}function PS(i){let t=new WeakMap;function e(a,o){return o===Cd?a.mapping=Wr:o===Pd&&(a.mapping=Xr),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===Cd||o===Pd)if(t.has(a)){let l=t.get(a).texture;return e(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new Hd(l.height/2);return c.fromEquirectangularTexture(i,a),t.set(a,c),a.addEventListener("dispose",s),e(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var zd=class extends uc{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Br=4,Jm=[.125,.215,.35,.446,.526,.582],ks=20,xd=new zd,jm=new kt,_d=null,vd=0,wd=0,Is=(1+Math.sqrt(5))/2,kr=1/Is,Qm=[new P(1,1,1),new P(-1,1,1),new P(1,1,-1),new P(-1,1,-1),new P(0,Is,kr),new P(0,Is,-kr),new P(kr,0,Is),new P(-kr,0,Is),new P(Is,kr,0),new P(-Is,kr,0)],pc=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){_d=this._renderer.getRenderTarget(),vd=this._renderer.getActiveCubeFace(),wd=this._renderer.getActiveMipmapLevel(),this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=n1(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=e1(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(_d,vd,wd),t.scissorTest=!1,Hl(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Wr||t.mapping===Xr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),_d=this._renderer.getRenderTarget(),vd=this._renderer.getActiveCubeFace(),wd=this._renderer.getActiveMipmapLevel();let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Sn,minFilter:Sn,generateMipmaps:!1,type:Qa,format:Yn,colorSpace:Te,depthBuffer:!1},s=t1(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=t1(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=IS(r)),this._blurMaterial=LS(r,t,e)}return s}_compileMaterial(t){let e=new Jt(this._lodPlanes[0],t);this._renderer.compile(e,xd)}_sceneToCubeUV(t,e,n,s){let o=new yn(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(jm),h.toneMapping=Ji,h.autoClear=!1;let f=new Ri({name:"PMREM.Background",side:Tn,depthWrite:!1,depthTest:!1}),g=new Jt(new eo,f),y=!1,m=t.background;m?m.isColor&&(f.color.copy(m),t.background=null,y=!0):(f.color.copy(jm),y=!0);for(let p=0;p<6;p++){let _=p%3;_===0?(o.up.set(0,l[p],0),o.lookAt(c[p],0,0)):_===1?(o.up.set(0,0,l[p]),o.lookAt(0,c[p],0)):(o.up.set(0,l[p],0),o.lookAt(0,0,c[p]));let x=this._cubeSize;Hl(s,_*x,p>2?x:0,x,x),h.setRenderTarget(s),y&&h.render(g,o),h.render(t,o)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=d,h.autoClear=u,t.background=m}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===Wr||t.mapping===Xr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=n1()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=e1());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new Jt(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;Hl(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,xd)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){let r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=Qm[(s-1)%Qm.length];this._blur(t,s-1,s,r,a)}e.autoClear=n}_blur(t,e,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new Jt(this._lodPlanes[s],c),d=c.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*ks-1),y=r/g,m=isFinite(r)?1+Math.floor(h*y):ks;m>ks&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ks}`);let p=[],_=0;for(let A=0;A<ks;++A){let F=A/y,v=Math.exp(-F*F/2);p.push(v),A===0?_+=v:A<m&&(_+=2*v)}for(let A=0;A<p.length;A++)p[A]=p[A]/_;d.envMap.value=t.texture,d.samples.value=m,d.weights.value=p,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:x}=this;d.dTheta.value=g,d.mipInt.value=x-n;let w=this._sizeLods[s],C=3*w*(s>x-Br?s-x+Br:0),E=4*(this._cubeSize-w);Hl(e,C,E,3*w,2*w),l.setRenderTarget(e),l.render(u,xd)}};function IS(i){let t=[],e=[],n=[],s=i,r=i-Br+1+Jm.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>i-Br?l=Jm[a-i+Br-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,y=3,m=2,p=1,_=new Float32Array(y*g*f),x=new Float32Array(m*g*f),w=new Float32Array(p*g*f);for(let E=0;E<f;E++){let A=E%3*2/3-1,F=E>2?0:-1,v=[A,F,0,A+2/3,F,0,A+2/3,F+1,0,A,F,0,A+2/3,F+1,0,A,F+1,0];_.set(v,y*g*E),x.set(d,m*g*E);let T=[E,E,E,E,E,E];w.set(T,p*g*E)}let C=new ln;C.setAttribute("position",new En(_,y)),C.setAttribute("uv",new En(x,m)),C.setAttribute("faceIndex",new En(w,p)),t.push(C),s>Br&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function t1(i,t,e){let n=new Ti(i,t,e);return n.texture.mapping=Sc,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Hl(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function LS(i,t,e){let n=new Float32Array(ks),s=new P(0,1,0);return new re({name:"SphericalGaussianBlur",defines:{n:ks,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Sf(),fragmentShader:`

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
		`,blending:Zi,depthTest:!1,depthWrite:!1})}function e1(){return new re({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Sf(),fragmentShader:`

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
		`,blending:Zi,depthTest:!1,depthWrite:!1})}function n1(){return new re({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Sf(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Zi,depthTest:!1,depthWrite:!1})}function Sf(){return`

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
	`}function kS(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===Cd||l===Pd,h=l===Wr||l===Xr;if(c||h)if(o.isRenderTargetTexture&&o.needsPMREMUpdate===!0){o.needsPMREMUpdate=!1;let u=t.get(o);return e===null&&(e=new pc(i)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),t.set(o,u),u.texture}else{if(t.has(o))return t.get(o).texture;{let u=o.image;if(c&&u&&u.height>0||h&&u&&s(u)){e===null&&(e=new pc(i));let d=c?e.fromEquirectangular(o):e.fromCubemap(o);return t.set(o,d),o.addEventListener("dispose",r),d.texture}else return null}}}return o}function s(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function US(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(n){n.isWebGL2?(e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance")):(e("WEBGL_depth_texture"),e("OES_texture_float"),e("OES_texture_half_float"),e("OES_texture_half_float_linear"),e("OES_standard_derivatives"),e("OES_element_index_uint"),e("OES_vertex_array_object"),e("ANGLE_instanced_arrays")),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture")},get:function(n){let s=e(n);return s===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function DS(i,t,e,n){let s={},r=new WeakMap;function a(u){let d=u.target;d.index!==null&&t.remove(d.index);for(let g in d.attributes)t.remove(d.attributes[g]);for(let g in d.morphAttributes){let y=d.morphAttributes[g];for(let m=0,p=y.length;m<p;m++)t.remove(y[m])}d.removeEventListener("dispose",a),delete s[d.id];let f=r.get(d);f&&(t.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function o(u,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,e.memory.geometries++),d}function l(u){let d=u.attributes;for(let g in d)t.update(d[g],i.ARRAY_BUFFER);let f=u.morphAttributes;for(let g in f){let y=f[g];for(let m=0,p=y.length;m<p;m++)t.update(y[m],i.ARRAY_BUFFER)}}function c(u){let d=[],f=u.index,g=u.attributes.position,y=0;if(f!==null){let _=f.array;y=f.version;for(let x=0,w=_.length;x<w;x+=3){let C=_[x+0],E=_[x+1],A=_[x+2];d.push(C,E,E,A,A,C)}}else if(g!==void 0){let _=g.array;y=g.version;for(let x=0,w=_.length/3-1;x<w;x+=3){let C=x+0,E=x+1,A=x+2;d.push(C,E,E,A,A,C)}}else return;let m=new(G1(d)?hc:cc)(d,1);m.version=y;let p=r.get(u);p&&t.remove(p),r.set(u,m)}function h(u){let d=r.get(u);if(d){let f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function OS(i,t,e,n){let s=n.isWebGL2,r;function a(f){r=f}let o,l;function c(f){o=f.type,l=f.bytesPerElement}function h(f,g){i.drawElements(r,g,o,f*l),e.update(g,r,1)}function u(f,g,y){if(y===0)return;let m,p;if(s)m=i,p="drawElementsInstanced";else if(m=t.get("ANGLE_instanced_arrays"),p="drawElementsInstancedANGLE",m===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[p](r,g,o,f*l,y),e.update(g,r,y)}function d(f,g,y){if(y===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<y;p++)this.render(f[p]/l,g[p]);else{m.multiDrawElementsWEBGL(r,g,0,o,f,0,y);let p=0;for(let _=0;_<y;_++)p+=g[_];e.update(p,r,1)}}this.setMode=a,this.setIndex=c,this.render=h,this.renderInstances=u,this.renderMultiDraw=d}function NS(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function FS(i,t){return i[0]-t[0]}function BS(i,t){return Math.abs(t[1])-Math.abs(i[1])}function HS(i,t,e){let n={},s=new Float32Array(8),r=new WeakMap,a=new ie,o=[];for(let c=0;c<8;c++)o[c]=[c,0];function l(c,h,u){let d=c.morphTargetInfluences;if(t.isWebGL2===!0){let f=h.morphAttributes.position||h.morphAttributes.normal||h.morphAttributes.color,g=f!==void 0?f.length:0,y=r.get(h);if(y===void 0||y.count!==g){let L=function(){q.dispose(),r.delete(h),h.removeEventListener("dispose",L)};y!==void 0&&y.texture.dispose();let _=h.morphAttributes.position!==void 0,x=h.morphAttributes.normal!==void 0,w=h.morphAttributes.color!==void 0,C=h.morphAttributes.position||[],E=h.morphAttributes.normal||[],A=h.morphAttributes.color||[],F=0;_===!0&&(F=1),x===!0&&(F=2),w===!0&&(F=3);let v=h.attributes.position.count*F,T=1;v>t.maxTextureSize&&(T=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let B=new Float32Array(v*T*4*g),q=new ac(B,v,T,g);q.type=Yi,q.needsUpdate=!0;let j=F*4;for(let N=0;N<g;N++){let W=C[N],Y=E[N],D=A[N],U=v*T*4*N;for(let K=0;K<W.count;K++){let Z=K*j;_===!0&&(a.fromBufferAttribute(W,K),B[U+Z+0]=a.x,B[U+Z+1]=a.y,B[U+Z+2]=a.z,B[U+Z+3]=0),x===!0&&(a.fromBufferAttribute(Y,K),B[U+Z+4]=a.x,B[U+Z+5]=a.y,B[U+Z+6]=a.z,B[U+Z+7]=0),w===!0&&(a.fromBufferAttribute(D,K),B[U+Z+8]=a.x,B[U+Z+9]=a.y,B[U+Z+10]=a.z,B[U+Z+11]=D.itemSize===4?a.w:1)}}y={count:g,texture:q,size:new lt(v,T)},r.set(h,y),h.addEventListener("dispose",L)}let m=0;for(let _=0;_<d.length;_++)m+=d[_];let p=h.morphTargetsRelative?1:1-m;u.getUniforms().setValue(i,"morphTargetBaseInfluence",p),u.getUniforms().setValue(i,"morphTargetInfluences",d),u.getUniforms().setValue(i,"morphTargetsTexture",y.texture,e),u.getUniforms().setValue(i,"morphTargetsTextureSize",y.size)}else{let f=d===void 0?0:d.length,g=n[h.id];if(g===void 0||g.length!==f){g=[];for(let x=0;x<f;x++)g[x]=[x,0];n[h.id]=g}for(let x=0;x<f;x++){let w=g[x];w[0]=x,w[1]=d[x]}g.sort(BS);for(let x=0;x<8;x++)x<f&&g[x][1]?(o[x][0]=g[x][0],o[x][1]=g[x][1]):(o[x][0]=Number.MAX_SAFE_INTEGER,o[x][1]=0);o.sort(FS);let y=h.morphAttributes.position,m=h.morphAttributes.normal,p=0;for(let x=0;x<8;x++){let w=o[x],C=w[0],E=w[1];C!==Number.MAX_SAFE_INTEGER&&E?(y&&h.getAttribute("morphTarget"+x)!==y[C]&&h.setAttribute("morphTarget"+x,y[C]),m&&h.getAttribute("morphNormal"+x)!==m[C]&&h.setAttribute("morphNormal"+x,m[C]),s[x]=E,p+=E):(y&&h.hasAttribute("morphTarget"+x)===!0&&h.deleteAttribute("morphTarget"+x),m&&h.hasAttribute("morphNormal"+x)===!0&&h.deleteAttribute("morphNormal"+x),s[x]=0)}let _=h.morphTargetsRelative?1:1-p;u.getUniforms().setValue(i,"morphTargetBaseInfluence",_),u.getUniforms().setValue(i,"morphTargetInfluences",s)}}return{update:l}}function zS(i,t,e,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=t.get(l,h);if(s.get(u)!==c&&(t.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return u}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}var mc=class extends An{constructor(t,e,n,s,r,a,o,l,c,h){if(h=h!==void 0?h:Os,h!==Os&&h!==qr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Os&&(n=Ki),n===void 0&&h===qr&&(n=Ds),super(null,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:je,this.minFilter=l!==void 0?l:je,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},X1=new An,q1=new mc(1,1);q1.compareFunction=z1;var K1=new ac,Y1=new Fd,Z1=new dc,i1=[],s1=[],r1=new Float32Array(16),a1=new Float32Array(9),o1=new Float32Array(4);function ta(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=i1[s];if(r===void 0&&(r=new Float32Array(s),i1[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function We(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Xe(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Tc(i,t){let e=s1[t];e===void 0&&(e=new Int32Array(t),s1[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function GS(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function VS(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(We(e,t))return;i.uniform2fv(this.addr,t),Xe(e,t)}}function $S(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(We(e,t))return;i.uniform3fv(this.addr,t),Xe(e,t)}}function WS(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(We(e,t))return;i.uniform4fv(this.addr,t),Xe(e,t)}}function XS(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(We(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Xe(e,t)}else{if(We(e,n))return;o1.set(n),i.uniformMatrix2fv(this.addr,!1,o1),Xe(e,n)}}function qS(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(We(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Xe(e,t)}else{if(We(e,n))return;a1.set(n),i.uniformMatrix3fv(this.addr,!1,a1),Xe(e,n)}}function KS(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(We(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Xe(e,t)}else{if(We(e,n))return;r1.set(n),i.uniformMatrix4fv(this.addr,!1,r1),Xe(e,n)}}function YS(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function ZS(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(We(e,t))return;i.uniform2iv(this.addr,t),Xe(e,t)}}function JS(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(We(e,t))return;i.uniform3iv(this.addr,t),Xe(e,t)}}function jS(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(We(e,t))return;i.uniform4iv(this.addr,t),Xe(e,t)}}function QS(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function tM(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(We(e,t))return;i.uniform2uiv(this.addr,t),Xe(e,t)}}function eM(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(We(e,t))return;i.uniform3uiv(this.addr,t),Xe(e,t)}}function nM(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(We(e,t))return;i.uniform4uiv(this.addr,t),Xe(e,t)}}function iM(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r=this.type===i.SAMPLER_2D_SHADOW?q1:X1;e.setTexture2D(t||r,s)}function sM(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Y1,s)}function rM(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Z1,s)}function aM(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||K1,s)}function oM(i){switch(i){case 5126:return GS;case 35664:return VS;case 35665:return $S;case 35666:return WS;case 35674:return XS;case 35675:return qS;case 35676:return KS;case 5124:case 35670:return YS;case 35667:case 35671:return ZS;case 35668:case 35672:return JS;case 35669:case 35673:return jS;case 5125:return QS;case 36294:return tM;case 36295:return eM;case 36296:return nM;case 35678:case 36198:case 36298:case 36306:case 35682:return iM;case 35679:case 36299:case 36307:return sM;case 35680:case 36300:case 36308:case 36293:return rM;case 36289:case 36303:case 36311:case 36292:return aM}}function lM(i,t){i.uniform1fv(this.addr,t)}function cM(i,t){let e=ta(t,this.size,2);i.uniform2fv(this.addr,e)}function hM(i,t){let e=ta(t,this.size,3);i.uniform3fv(this.addr,e)}function uM(i,t){let e=ta(t,this.size,4);i.uniform4fv(this.addr,e)}function dM(i,t){let e=ta(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function fM(i,t){let e=ta(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function pM(i,t){let e=ta(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function mM(i,t){i.uniform1iv(this.addr,t)}function gM(i,t){i.uniform2iv(this.addr,t)}function yM(i,t){i.uniform3iv(this.addr,t)}function xM(i,t){i.uniform4iv(this.addr,t)}function _M(i,t){i.uniform1uiv(this.addr,t)}function vM(i,t){i.uniform2uiv(this.addr,t)}function wM(i,t){i.uniform3uiv(this.addr,t)}function bM(i,t){i.uniform4uiv(this.addr,t)}function SM(i,t,e){let n=this.cache,s=t.length,r=Tc(e,s);We(n,r)||(i.uniform1iv(this.addr,r),Xe(n,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||X1,r[a])}function MM(i,t,e){let n=this.cache,s=t.length,r=Tc(e,s);We(n,r)||(i.uniform1iv(this.addr,r),Xe(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Y1,r[a])}function TM(i,t,e){let n=this.cache,s=t.length,r=Tc(e,s);We(n,r)||(i.uniform1iv(this.addr,r),Xe(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||Z1,r[a])}function EM(i,t,e){let n=this.cache,s=t.length,r=Tc(e,s);We(n,r)||(i.uniform1iv(this.addr,r),Xe(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||K1,r[a])}function AM(i){switch(i){case 5126:return lM;case 35664:return cM;case 35665:return hM;case 35666:return uM;case 35674:return dM;case 35675:return fM;case 35676:return pM;case 5124:case 35670:return mM;case 35667:case 35671:return gM;case 35668:case 35672:return yM;case 35669:case 35673:return xM;case 5125:return _M;case 36294:return vM;case 36295:return wM;case 36296:return bM;case 35678:case 36198:case 36298:case 36306:case 35682:return SM;case 35679:case 36299:case 36307:return MM;case 35680:case 36300:case 36308:case 36293:return TM;case 36289:case 36303:case 36311:case 36292:return EM}}var Gd=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=oM(e.type)}},Vd=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=AM(e.type)}},$d=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},bd=/(\w+)(\])?(\[|\.)?/g;function l1(i,t){i.seq.push(t),i.map[t.id]=t}function RM(i,t,e){let n=i.name,s=n.length;for(bd.lastIndex=0;;){let r=bd.exec(n),a=bd.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){l1(e,c===void 0?new Gd(o,i,t):new Vd(o,i,t));break}else{let u=e.map[o];u===void 0&&(u=new $d(o),l1(e,u)),e=u}}}var $r=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);RM(r,a,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function c1(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var CM=37297,PM=0;function IM(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}function LM(i){let t=he.getPrimaries(he.workingColorSpace),e=he.getPrimaries(i),n;switch(t===e?n="":t===ec&&e===tc?n="LinearDisplayP3ToLinearSRGB":t===tc&&e===ec&&(n="LinearSRGBToLinearDisplayP3"),i){case Te:case Mc:return[n,"LinearTransferOETF"];case Ue:case bf:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",i),[n,"LinearTransferOETF"]}}function h1(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+IM(i.getShaderSource(t),a)}else return s}function kM(i,t){let e=LM(t);return`vec4 ${i}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function UM(i,t){let e;switch(t){case Jv:e="Linear";break;case jv:e="Reinhard";break;case Qv:e="OptimizedCineon";break;case t2:e="ACESFilmic";break;case n2:e="AgX";break;case e2:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function DM(i){return[i.extensionDerivatives||i.envMapCubeUVHeight||i.bumpMap||i.normalMapTangentSpace||i.clearcoatNormalMap||i.flatShading||i.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(i.extensionFragDepth||i.logarithmicDepthBuffer)&&i.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",i.extensionDrawBuffers&&i.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(i.extensionShaderTextureLOD||i.envMap||i.transmission)&&i.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Hr).join(`
`)}function OM(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(Hr).join(`
`)}function NM(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function FM(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Hr(i){return i!==""}function u1(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function d1(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var BM=/^[ \t]*#include +<([\w\d./]+)>/gm;function Wd(i){return i.replace(BM,zM)}var HM=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function zM(i,t){let e=Vt[t];if(e===void 0){let n=HM.get(t);if(n!==void 0)e=Vt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Wd(e)}var GM=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function f1(i){return i.replace(GM,VM)}function VM(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function p1(i){let t="precision "+i.precision+` float;
precision `+i.precision+" int;";return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function $M(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===R1?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Tv?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===wi&&(t="SHADOWMAP_TYPE_VSM"),t}function WM(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Wr:case Xr:t="ENVMAP_TYPE_CUBE";break;case Sc:t="ENVMAP_TYPE_CUBE_UV";break}return t}function XM(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Xr:t="ENVMAP_MODE_REFRACTION";break}return t}function qM(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case C1:t="ENVMAP_BLENDING_MULTIPLY";break;case Yv:t="ENVMAP_BLENDING_MIX";break;case Zv:t="ENVMAP_BLENDING_ADD";break}return t}function KM(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function YM(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=$M(e),c=WM(e),h=XM(e),u=qM(e),d=KM(e),f=e.isWebGL2?"":DM(e),g=OM(e),y=NM(r),m=s.createProgram(),p,_,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y].filter(Hr).join(`
`),p.length>0&&(p+=`
`),_=[f,"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y].filter(Hr).join(`
`),_.length>0&&(_+=`
`)):(p=[p1(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors&&e.isWebGL2?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Hr).join(`
`),_=[f,p1(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Ji?"#define TONE_MAPPING":"",e.toneMapping!==Ji?Vt.tonemapping_pars_fragment:"",e.toneMapping!==Ji?UM("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Vt.colorspace_pars_fragment,kM("linearToOutputTexel",e.outputColorSpace),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Hr).join(`
`)),a=Wd(a),a=u1(a,e),a=d1(a,e),o=Wd(o),o=u1(o,e),o=d1(o,e),a=f1(a),o=f1(o),e.isWebGL2&&e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,p=[g,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,_=["precision mediump sampler2DArray;","#define varying in",e.glslVersion===km?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===km?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+_);let w=x+p+a,C=x+_+o,E=c1(s,s.VERTEX_SHADER,w),A=c1(s,s.FRAGMENT_SHADER,C);s.attachShader(m,E),s.attachShader(m,A),e.index0AttributeName!==void 0?s.bindAttribLocation(m,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function F(q){if(i.debug.checkShaderErrors){let j=s.getProgramInfoLog(m).trim(),L=s.getShaderInfoLog(E).trim(),N=s.getShaderInfoLog(A).trim(),W=!0,Y=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(W=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,m,E,A);else{let D=h1(s,E,"vertex"),U=h1(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Program Info Log: `+j+`
`+D+`
`+U)}else j!==""?console.warn("THREE.WebGLProgram: Program Info Log:",j):(L===""||N==="")&&(Y=!1);Y&&(q.diagnostics={runnable:W,programLog:j,vertexShader:{log:L,prefix:p},fragmentShader:{log:N,prefix:_}})}s.deleteShader(E),s.deleteShader(A),v=new $r(s,m),T=FM(s,m)}let v;this.getUniforms=function(){return v===void 0&&F(this),v};let T;this.getAttributes=function(){return T===void 0&&F(this),T};let B=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return B===!1&&(B=s.getProgramParameter(m,CM)),B},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=PM++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=E,this.fragmentShader=A,this}var ZM=0,Xd=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new qd(t),e.set(t,n)),n}},qd=class{constructor(t){this.id=ZM++,this.code=t,this.usedTimes=0}};function JM(i,t,e,n,s,r,a){let o=new to,l=new Xd,c=[],h=s.isWebGL2,u=s.logarithmicDepthBuffer,d=s.vertexTextures,f=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(v){return v===0?"uv":`uv${v}`}function m(v,T,B,q,j){let L=q.fog,N=j.geometry,W=v.isMeshStandardMaterial?q.environment:null,Y=(v.isMeshStandardMaterial?e:t).get(v.envMap||W),D=Y&&Y.mapping===Sc?Y.image.height:null,U=g[v.type];v.precision!==null&&(f=s.getMaxPrecision(v.precision),f!==v.precision&&console.warn("THREE.WebGLProgram.getParameters:",v.precision,"not supported, using",f,"instead."));let K=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,Z=K!==void 0?K.length:0,nt=0;N.morphAttributes.position!==void 0&&(nt=1),N.morphAttributes.normal!==void 0&&(nt=2),N.morphAttributes.color!==void 0&&(nt=3);let H,J,ht,pt;if(U){let dn=ci[U];H=dn.vertexShader,J=dn.fragmentShader}else H=v.vertexShader,J=v.fragmentShader,l.update(v),ht=l.getVertexShaderID(v),pt=l.getFragmentShaderID(v);let ut=i.getRenderTarget(),Et=j.isInstancedMesh===!0,Rt=j.isBatchedMesh===!0,Ct=!!v.map,$t=!!v.matcap,S=!!Y,st=!!v.aoMap,it=!!v.lightMap,yt=!!v.bumpMap,vt=!!v.normalMap,ve=!!v.displacementMap,Wt=!!v.emissiveMap,R=!!v.metalnessMap,b=!!v.roughnessMap,V=v.anisotropy>0,ot=v.clearcoat>0,at=v.iridescence>0,ct=v.sheen>0,Mt=v.transmission>0,xt=V&&!!v.anisotropyMap,wt=ot&&!!v.clearcoatMap,Dt=ot&&!!v.clearcoatNormalMap,Xt=ot&&!!v.clearcoatRoughnessMap,rt=at&&!!v.iridescenceMap,ce=at&&!!v.iridescenceThicknessMap,Qt=ct&&!!v.sheenColorMap,Ft=ct&&!!v.sheenRoughnessMap,At=!!v.specularMap,bt=!!v.specularColorMap,Gt=!!v.specularIntensityMap,le=Mt&&!!v.transmissionMap,Le=Mt&&!!v.thicknessMap,Kt=!!v.gradientMap,dt=!!v.alphaMap,I=v.alphaTest>0,mt=!!v.alphaHash,gt=!!v.extensions,Ot=!!N.attributes.uv1,It=!!N.attributes.uv2,me=!!N.attributes.uv3,ge=Ji;return v.toneMapped&&(ut===null||ut.isXRRenderTarget===!0)&&(ge=i.toneMapping),{isWebGL2:h,shaderID:U,shaderType:v.type,shaderName:v.name,vertexShader:H,fragmentShader:J,defines:v.defines,customVertexShaderID:ht,customFragmentShaderID:pt,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:f,batching:Rt,instancing:Et,instancingColor:Et&&j.instanceColor!==null,supportsVertexTextures:d,outputColorSpace:ut===null?i.outputColorSpace:ut.isXRRenderTarget===!0?ut.texture.colorSpace:Te,map:Ct,matcap:$t,envMap:S,envMapMode:S&&Y.mapping,envMapCubeUVHeight:D,aoMap:st,lightMap:it,bumpMap:yt,normalMap:vt,displacementMap:d&&ve,emissiveMap:Wt,normalMapObjectSpace:vt&&v.normalMapType===m2,normalMapTangentSpace:vt&&v.normalMapType===p2,metalnessMap:R,roughnessMap:b,anisotropy:V,anisotropyMap:xt,clearcoat:ot,clearcoatMap:wt,clearcoatNormalMap:Dt,clearcoatRoughnessMap:Xt,iridescence:at,iridescenceMap:rt,iridescenceThicknessMap:ce,sheen:ct,sheenColorMap:Qt,sheenRoughnessMap:Ft,specularMap:At,specularColorMap:bt,specularIntensityMap:Gt,transmission:Mt,transmissionMap:le,thicknessMap:Le,gradientMap:Kt,opaque:v.transparent===!1&&v.blending===Gr,alphaMap:dt,alphaTest:I,alphaHash:mt,combine:v.combine,mapUv:Ct&&y(v.map.channel),aoMapUv:st&&y(v.aoMap.channel),lightMapUv:it&&y(v.lightMap.channel),bumpMapUv:yt&&y(v.bumpMap.channel),normalMapUv:vt&&y(v.normalMap.channel),displacementMapUv:ve&&y(v.displacementMap.channel),emissiveMapUv:Wt&&y(v.emissiveMap.channel),metalnessMapUv:R&&y(v.metalnessMap.channel),roughnessMapUv:b&&y(v.roughnessMap.channel),anisotropyMapUv:xt&&y(v.anisotropyMap.channel),clearcoatMapUv:wt&&y(v.clearcoatMap.channel),clearcoatNormalMapUv:Dt&&y(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Xt&&y(v.clearcoatRoughnessMap.channel),iridescenceMapUv:rt&&y(v.iridescenceMap.channel),iridescenceThicknessMapUv:ce&&y(v.iridescenceThicknessMap.channel),sheenColorMapUv:Qt&&y(v.sheenColorMap.channel),sheenRoughnessMapUv:Ft&&y(v.sheenRoughnessMap.channel),specularMapUv:At&&y(v.specularMap.channel),specularColorMapUv:bt&&y(v.specularColorMap.channel),specularIntensityMapUv:Gt&&y(v.specularIntensityMap.channel),transmissionMapUv:le&&y(v.transmissionMap.channel),thicknessMapUv:Le&&y(v.thicknessMap.channel),alphaMapUv:dt&&y(v.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(vt||V),vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,vertexUv1s:Ot,vertexUv2s:It,vertexUv3s:me,pointsUvs:j.isPoints===!0&&!!N.attributes.uv&&(Ct||dt),fog:!!L,useFog:v.fog===!0,fogExp2:L&&L.isFogExp2,flatShading:v.flatShading===!0,sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:u,skinning:j.isSkinnedMesh===!0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:Z,morphTextureStride:nt,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:v.dithering,shadowMapEnabled:i.shadowMap.enabled&&B.length>0,shadowMapType:i.shadowMap.type,toneMapping:ge,useLegacyLights:i._useLegacyLights,decodeVideoTexture:Ct&&v.map.isVideoTexture===!0&&he.getTransfer(v.map.colorSpace)===we,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===Re,flipSided:v.side===Tn,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionDerivatives:gt&&v.extensions.derivatives===!0,extensionFragDepth:gt&&v.extensions.fragDepth===!0,extensionDrawBuffers:gt&&v.extensions.drawBuffers===!0,extensionShaderTextureLOD:gt&&v.extensions.shaderTextureLOD===!0,extensionClipCullDistance:gt&&v.extensions.clipCullDistance&&n.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:h||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:h||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:h||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()}}function p(v){let T=[];if(v.shaderID?T.push(v.shaderID):(T.push(v.customVertexShaderID),T.push(v.customFragmentShaderID)),v.defines!==void 0)for(let B in v.defines)T.push(B),T.push(v.defines[B]);return v.isRawShaderMaterial===!1&&(_(T,v),x(T,v),T.push(i.outputColorSpace)),T.push(v.customProgramCacheKey),T.join()}function _(v,T){v.push(T.precision),v.push(T.outputColorSpace),v.push(T.envMapMode),v.push(T.envMapCubeUVHeight),v.push(T.mapUv),v.push(T.alphaMapUv),v.push(T.lightMapUv),v.push(T.aoMapUv),v.push(T.bumpMapUv),v.push(T.normalMapUv),v.push(T.displacementMapUv),v.push(T.emissiveMapUv),v.push(T.metalnessMapUv),v.push(T.roughnessMapUv),v.push(T.anisotropyMapUv),v.push(T.clearcoatMapUv),v.push(T.clearcoatNormalMapUv),v.push(T.clearcoatRoughnessMapUv),v.push(T.iridescenceMapUv),v.push(T.iridescenceThicknessMapUv),v.push(T.sheenColorMapUv),v.push(T.sheenRoughnessMapUv),v.push(T.specularMapUv),v.push(T.specularColorMapUv),v.push(T.specularIntensityMapUv),v.push(T.transmissionMapUv),v.push(T.thicknessMapUv),v.push(T.combine),v.push(T.fogExp2),v.push(T.sizeAttenuation),v.push(T.morphTargetsCount),v.push(T.morphAttributeCount),v.push(T.numDirLights),v.push(T.numPointLights),v.push(T.numSpotLights),v.push(T.numSpotLightMaps),v.push(T.numHemiLights),v.push(T.numRectAreaLights),v.push(T.numDirLightShadows),v.push(T.numPointLightShadows),v.push(T.numSpotLightShadows),v.push(T.numSpotLightShadowsWithMaps),v.push(T.numLightProbes),v.push(T.shadowMapType),v.push(T.toneMapping),v.push(T.numClippingPlanes),v.push(T.numClipIntersection),v.push(T.depthPacking)}function x(v,T){o.disableAll(),T.isWebGL2&&o.enable(0),T.supportsVertexTextures&&o.enable(1),T.instancing&&o.enable(2),T.instancingColor&&o.enable(3),T.matcap&&o.enable(4),T.envMap&&o.enable(5),T.normalMapObjectSpace&&o.enable(6),T.normalMapTangentSpace&&o.enable(7),T.clearcoat&&o.enable(8),T.iridescence&&o.enable(9),T.alphaTest&&o.enable(10),T.vertexColors&&o.enable(11),T.vertexAlphas&&o.enable(12),T.vertexUv1s&&o.enable(13),T.vertexUv2s&&o.enable(14),T.vertexUv3s&&o.enable(15),T.vertexTangents&&o.enable(16),T.anisotropy&&o.enable(17),T.alphaHash&&o.enable(18),T.batching&&o.enable(19),v.push(o.mask),o.disableAll(),T.fog&&o.enable(0),T.useFog&&o.enable(1),T.flatShading&&o.enable(2),T.logarithmicDepthBuffer&&o.enable(3),T.skinning&&o.enable(4),T.morphTargets&&o.enable(5),T.morphNormals&&o.enable(6),T.morphColors&&o.enable(7),T.premultipliedAlpha&&o.enable(8),T.shadowMapEnabled&&o.enable(9),T.useLegacyLights&&o.enable(10),T.doubleSided&&o.enable(11),T.flipSided&&o.enable(12),T.useDepthPacking&&o.enable(13),T.dithering&&o.enable(14),T.transmission&&o.enable(15),T.sheen&&o.enable(16),T.opaque&&o.enable(17),T.pointsUvs&&o.enable(18),T.decodeVideoTexture&&o.enable(19),v.push(o.mask)}function w(v){let T=g[v.type],B;if(T){let q=ci[T];B=H2.clone(q.uniforms)}else B=v.uniforms;return B}function C(v,T){let B;for(let q=0,j=c.length;q<j;q++){let L=c[q];if(L.cacheKey===T){B=L,++B.usedTimes;break}}return B===void 0&&(B=new YM(i,T,v,r),c.push(B)),B}function E(v){if(--v.usedTimes===0){let T=c.indexOf(v);c[T]=c[c.length-1],c.pop(),v.destroy()}}function A(v){l.remove(v)}function F(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:w,acquireProgram:C,releaseProgram:E,releaseShaderCache:A,programs:c,dispose:F}}function jM(){let i=new WeakMap;function t(r){let a=i.get(r);return a===void 0&&(a={},i.set(r,a)),a}function e(r){i.delete(r)}function n(r,a,o){i.get(r)[a]=o}function s(){i=new WeakMap}return{get:t,remove:e,update:n,dispose:s}}function QM(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function m1(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function g1(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(u,d,f,g,y,m){let p=i[t];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:y,group:m},i[t]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=y,p.group=m),t++,p}function o(u,d,f,g,y,m){let p=a(u,d,f,g,y,m);f.transmission>0?n.push(p):f.transparent===!0?s.push(p):e.push(p)}function l(u,d,f,g,y,m){let p=a(u,d,f,g,y,m);f.transmission>0?n.unshift(p):f.transparent===!0?s.unshift(p):e.unshift(p)}function c(u,d){e.length>1&&e.sort(u||QM),n.length>1&&n.sort(d||m1),s.length>1&&s.sort(d||m1)}function h(){for(let u=t,d=i.length;u<d;u++){let f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function tT(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new g1,i.set(n,[a])):s>=r.length?(a=new g1,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function eT(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new P,color:new kt};break;case"SpotLight":e={position:new P,direction:new P,color:new kt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new P,color:new kt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new P,skyColor:new kt,groundColor:new kt};break;case"RectAreaLight":e={color:new kt,position:new P,halfWidth:new P,halfHeight:new P};break}return i[t.id]=e,e}}}function nT(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new lt};break;case"SpotLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new lt};break;case"PointLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new lt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var iT=0;function sT(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function rT(i,t){let e=new eT,n=nT(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)s.probe.push(new P);let r=new P,a=new be,o=new be;function l(h,u){let d=0,f=0,g=0;for(let q=0;q<9;q++)s.probe[q].set(0,0,0);let y=0,m=0,p=0,_=0,x=0,w=0,C=0,E=0,A=0,F=0,v=0;h.sort(sT);let T=u===!0?Math.PI:1;for(let q=0,j=h.length;q<j;q++){let L=h[q],N=L.color,W=L.intensity,Y=L.distance,D=L.shadow&&L.shadow.map?L.shadow.map.texture:null;if(L.isAmbientLight)d+=N.r*W*T,f+=N.g*W*T,g+=N.b*W*T;else if(L.isLightProbe){for(let U=0;U<9;U++)s.probe[U].addScaledVector(L.sh.coefficients[U],W);v++}else if(L.isDirectionalLight){let U=e.get(L);if(U.color.copy(L.color).multiplyScalar(L.intensity*T),L.castShadow){let K=L.shadow,Z=n.get(L);Z.shadowBias=K.bias,Z.shadowNormalBias=K.normalBias,Z.shadowRadius=K.radius,Z.shadowMapSize=K.mapSize,s.directionalShadow[y]=Z,s.directionalShadowMap[y]=D,s.directionalShadowMatrix[y]=L.shadow.matrix,w++}s.directional[y]=U,y++}else if(L.isSpotLight){let U=e.get(L);U.position.setFromMatrixPosition(L.matrixWorld),U.color.copy(N).multiplyScalar(W*T),U.distance=Y,U.coneCos=Math.cos(L.angle),U.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),U.decay=L.decay,s.spot[p]=U;let K=L.shadow;if(L.map&&(s.spotLightMap[A]=L.map,A++,K.updateMatrices(L),L.castShadow&&F++),s.spotLightMatrix[p]=K.matrix,L.castShadow){let Z=n.get(L);Z.shadowBias=K.bias,Z.shadowNormalBias=K.normalBias,Z.shadowRadius=K.radius,Z.shadowMapSize=K.mapSize,s.spotShadow[p]=Z,s.spotShadowMap[p]=D,E++}p++}else if(L.isRectAreaLight){let U=e.get(L);U.color.copy(N).multiplyScalar(W),U.halfWidth.set(L.width*.5,0,0),U.halfHeight.set(0,L.height*.5,0),s.rectArea[_]=U,_++}else if(L.isPointLight){let U=e.get(L);if(U.color.copy(L.color).multiplyScalar(L.intensity*T),U.distance=L.distance,U.decay=L.decay,L.castShadow){let K=L.shadow,Z=n.get(L);Z.shadowBias=K.bias,Z.shadowNormalBias=K.normalBias,Z.shadowRadius=K.radius,Z.shadowMapSize=K.mapSize,Z.shadowCameraNear=K.camera.near,Z.shadowCameraFar=K.camera.far,s.pointShadow[m]=Z,s.pointShadowMap[m]=D,s.pointShadowMatrix[m]=L.shadow.matrix,C++}s.point[m]=U,m++}else if(L.isHemisphereLight){let U=e.get(L);U.skyColor.copy(L.color).multiplyScalar(W*T),U.groundColor.copy(L.groundColor).multiplyScalar(W*T),s.hemi[x]=U,x++}}_>0&&(t.isWebGL2?i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=ft.LTC_FLOAT_1,s.rectAreaLTC2=ft.LTC_FLOAT_2):(s.rectAreaLTC1=ft.LTC_HALF_1,s.rectAreaLTC2=ft.LTC_HALF_2):i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=ft.LTC_FLOAT_1,s.rectAreaLTC2=ft.LTC_FLOAT_2):i.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=ft.LTC_HALF_1,s.rectAreaLTC2=ft.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=d,s.ambient[1]=f,s.ambient[2]=g;let B=s.hash;(B.directionalLength!==y||B.pointLength!==m||B.spotLength!==p||B.rectAreaLength!==_||B.hemiLength!==x||B.numDirectionalShadows!==w||B.numPointShadows!==C||B.numSpotShadows!==E||B.numSpotMaps!==A||B.numLightProbes!==v)&&(s.directional.length=y,s.spot.length=p,s.rectArea.length=_,s.point.length=m,s.hemi.length=x,s.directionalShadow.length=w,s.directionalShadowMap.length=w,s.pointShadow.length=C,s.pointShadowMap.length=C,s.spotShadow.length=E,s.spotShadowMap.length=E,s.directionalShadowMatrix.length=w,s.pointShadowMatrix.length=C,s.spotLightMatrix.length=E+A-F,s.spotLightMap.length=A,s.numSpotLightShadowsWithMaps=F,s.numLightProbes=v,B.directionalLength=y,B.pointLength=m,B.spotLength=p,B.rectAreaLength=_,B.hemiLength=x,B.numDirectionalShadows=w,B.numPointShadows=C,B.numSpotShadows=E,B.numSpotMaps=A,B.numLightProbes=v,s.version=iT++)}function c(h,u){let d=0,f=0,g=0,y=0,m=0,p=u.matrixWorldInverse;for(let _=0,x=h.length;_<x;_++){let w=h[_];if(w.isDirectionalLight){let C=s.directional[d];C.direction.setFromMatrixPosition(w.matrixWorld),r.setFromMatrixPosition(w.target.matrixWorld),C.direction.sub(r),C.direction.transformDirection(p),d++}else if(w.isSpotLight){let C=s.spot[g];C.position.setFromMatrixPosition(w.matrixWorld),C.position.applyMatrix4(p),C.direction.setFromMatrixPosition(w.matrixWorld),r.setFromMatrixPosition(w.target.matrixWorld),C.direction.sub(r),C.direction.transformDirection(p),g++}else if(w.isRectAreaLight){let C=s.rectArea[y];C.position.setFromMatrixPosition(w.matrixWorld),C.position.applyMatrix4(p),o.identity(),a.copy(w.matrixWorld),a.premultiply(p),o.extractRotation(a),C.halfWidth.set(w.width*.5,0,0),C.halfHeight.set(0,w.height*.5,0),C.halfWidth.applyMatrix4(o),C.halfHeight.applyMatrix4(o),y++}else if(w.isPointLight){let C=s.point[f];C.position.setFromMatrixPosition(w.matrixWorld),C.position.applyMatrix4(p),f++}else if(w.isHemisphereLight){let C=s.hemi[m];C.direction.setFromMatrixPosition(w.matrixWorld),C.direction.transformDirection(p),m++}}}return{setup:l,setupView:c,state:s}}function y1(i,t){let e=new rT(i,t),n=[],s=[];function r(){n.length=0,s.length=0}function a(u){n.push(u)}function o(u){s.push(u)}function l(u){e.setup(n,u)}function c(u){e.setupView(n,u)}return{init:r,state:{lightsArray:n,shadowsArray:s,lights:e},setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function aT(i,t){let e=new WeakMap;function n(r,a=0){let o=e.get(r),l;return o===void 0?(l=new y1(i,t),e.set(r,[l])):a>=o.length?(l=new y1(i,t),o.push(l)):l=o[a],l}function s(){e=new WeakMap}return{get:n,dispose:s}}var Kd=class extends Bs{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=d2,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Yd=class extends Bs{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},oT=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,lT=`uniform sampler2D shadow_pass;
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
}`;function cT(i,t,e){let n=new fc,s=new lt,r=new lt,a=new ie,o=new Kd({depthPacking:f2}),l=new Yd,c={},h=e.maxTextureSize,u={[Qi]:Tn,[Tn]:Qi,[Re]:Re},d=new re({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new lt},radius:{value:4}},vertexShader:oT,fragmentShader:lT}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let g=new ln;g.setAttribute("position",new En(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new Jt(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=R1;let p=this.type;this.render=function(E,A,F){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||E.length===0)return;let v=i.getRenderTarget(),T=i.getActiveCubeFace(),B=i.getActiveMipmapLevel(),q=i.state;q.setBlending(Zi),q.buffers.color.setClear(1,1,1,1),q.buffers.depth.setTest(!0),q.setScissorTest(!1);let j=p!==wi&&this.type===wi,L=p===wi&&this.type!==wi;for(let N=0,W=E.length;N<W;N++){let Y=E[N],D=Y.shadow;if(D===void 0){console.warn("THREE.WebGLShadowMap:",Y,"has no shadow.");continue}if(D.autoUpdate===!1&&D.needsUpdate===!1)continue;s.copy(D.mapSize);let U=D.getFrameExtents();if(s.multiply(U),r.copy(D.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/U.x),s.x=r.x*U.x,D.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/U.y),s.y=r.y*U.y,D.mapSize.y=r.y)),D.map===null||j===!0||L===!0){let Z=this.type!==wi?{minFilter:je,magFilter:je}:{};D.map!==null&&D.map.dispose(),D.map=new Ti(s.x,s.y,Z),D.map.texture.name=Y.name+".shadowMap",D.camera.updateProjectionMatrix()}i.setRenderTarget(D.map),i.clear();let K=D.getViewportCount();for(let Z=0;Z<K;Z++){let nt=D.getViewport(Z);a.set(r.x*nt.x,r.y*nt.y,r.x*nt.z,r.y*nt.w),q.viewport(a),D.updateMatrices(Y,Z),n=D.getFrustum(),w(A,F,D.camera,Y,this.type)}D.isPointLightShadow!==!0&&this.type===wi&&_(D,F),D.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(v,T,B)};function _(E,A){let F=t.update(y);d.defines.VSM_SAMPLES!==E.blurSamples&&(d.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new Ti(s.x,s.y)),d.uniforms.shadow_pass.value=E.map.texture,d.uniforms.resolution.value=E.mapSize,d.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(A,null,F,d,y,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(A,null,F,f,y,null)}function x(E,A,F,v){let T=null,B=F.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(B!==void 0)T=B;else if(T=F.isPointLight===!0?l:o,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){let q=T.uuid,j=A.uuid,L=c[q];L===void 0&&(L={},c[q]=L);let N=L[j];N===void 0&&(N=T.clone(),L[j]=N,A.addEventListener("dispose",C)),T=N}if(T.visible=A.visible,T.wireframe=A.wireframe,v===wi?T.side=A.shadowSide!==null?A.shadowSide:A.side:T.side=A.shadowSide!==null?A.shadowSide:u[A.side],T.alphaMap=A.alphaMap,T.alphaTest=A.alphaTest,T.map=A.map,T.clipShadows=A.clipShadows,T.clippingPlanes=A.clippingPlanes,T.clipIntersection=A.clipIntersection,T.displacementMap=A.displacementMap,T.displacementScale=A.displacementScale,T.displacementBias=A.displacementBias,T.wireframeLinewidth=A.wireframeLinewidth,T.linewidth=A.linewidth,F.isPointLight===!0&&T.isMeshDistanceMaterial===!0){let q=i.properties.get(T);q.light=F}return T}function w(E,A,F,v,T){if(E.visible===!1)return;if(E.layers.test(A.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&T===wi)&&(!E.frustumCulled||n.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(F.matrixWorldInverse,E.matrixWorld);let j=t.update(E),L=E.material;if(Array.isArray(L)){let N=j.groups;for(let W=0,Y=N.length;W<Y;W++){let D=N[W],U=L[D.materialIndex];if(U&&U.visible){let K=x(E,U,v,T);E.onBeforeShadow(i,E,A,F,j,K,D),i.renderBufferDirect(F,null,j,K,E,D),E.onAfterShadow(i,E,A,F,j,K,D)}}}else if(L.visible){let N=x(E,L,v,T);E.onBeforeShadow(i,E,A,F,j,N,null),i.renderBufferDirect(F,null,j,N,E,null),E.onAfterShadow(i,E,A,F,j,N,null)}}let q=E.children;for(let j=0,L=q.length;j<L;j++)w(q[j],A,F,v,T)}function C(E){E.target.removeEventListener("dispose",C);for(let F in c){let v=c[F],T=E.target.uuid;T in v&&(v[T].dispose(),delete v[T])}}}function hT(i,t,e){let n=e.isWebGL2;function s(){let I=!1,mt=new ie,gt=null,Ot=new ie(0,0,0,0);return{setMask:function(It){gt!==It&&!I&&(i.colorMask(It,It,It,It),gt=It)},setLocked:function(It){I=It},setClear:function(It,me,ge,qe,dn){dn===!0&&(It*=qe,me*=qe,ge*=qe),mt.set(It,me,ge,qe),Ot.equals(mt)===!1&&(i.clearColor(It,me,ge,qe),Ot.copy(mt))},reset:function(){I=!1,gt=null,Ot.set(-1,0,0,0)}}}function r(){let I=!1,mt=null,gt=null,Ot=null;return{setTest:function(It){It?Rt(i.DEPTH_TEST):Ct(i.DEPTH_TEST)},setMask:function(It){mt!==It&&!I&&(i.depthMask(It),mt=It)},setFunc:function(It){if(gt!==It){switch(It){case Gv:i.depthFunc(i.NEVER);break;case Vv:i.depthFunc(i.ALWAYS);break;case $v:i.depthFunc(i.LESS);break;case Zl:i.depthFunc(i.LEQUAL);break;case Wv:i.depthFunc(i.EQUAL);break;case Xv:i.depthFunc(i.GEQUAL);break;case qv:i.depthFunc(i.GREATER);break;case Kv:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}gt=It}},setLocked:function(It){I=It},setClear:function(It){Ot!==It&&(i.clearDepth(It),Ot=It)},reset:function(){I=!1,mt=null,gt=null,Ot=null}}}function a(){let I=!1,mt=null,gt=null,Ot=null,It=null,me=null,ge=null,qe=null,dn=null;return{setTest:function(ye){I||(ye?Rt(i.STENCIL_TEST):Ct(i.STENCIL_TEST))},setMask:function(ye){mt!==ye&&!I&&(i.stencilMask(ye),mt=ye)},setFunc:function(ye,fn,Qn){(gt!==ye||Ot!==fn||It!==Qn)&&(i.stencilFunc(ye,fn,Qn),gt=ye,Ot=fn,It=Qn)},setOp:function(ye,fn,Qn){(me!==ye||ge!==fn||qe!==Qn)&&(i.stencilOp(ye,fn,Qn),me=ye,ge=fn,qe=Qn)},setLocked:function(ye){I=ye},setClear:function(ye){dn!==ye&&(i.clearStencil(ye),dn=ye)},reset:function(){I=!1,mt=null,gt=null,Ot=null,It=null,me=null,ge=null,qe=null,dn=null}}}let o=new s,l=new r,c=new a,h=new WeakMap,u=new WeakMap,d={},f={},g=new WeakMap,y=[],m=null,p=!1,_=null,x=null,w=null,C=null,E=null,A=null,F=null,v=new kt(0,0,0),T=0,B=!1,q=null,j=null,L=null,N=null,W=null,Y=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),D=!1,U=0,K=i.getParameter(i.VERSION);K.indexOf("WebGL")!==-1?(U=parseFloat(/^WebGL (\d)/.exec(K)[1]),D=U>=1):K.indexOf("OpenGL ES")!==-1&&(U=parseFloat(/^OpenGL ES (\d)/.exec(K)[1]),D=U>=2);let Z=null,nt={},H=i.getParameter(i.SCISSOR_BOX),J=i.getParameter(i.VIEWPORT),ht=new ie().fromArray(H),pt=new ie().fromArray(J);function ut(I,mt,gt,Ot){let It=new Uint8Array(4),me=i.createTexture();i.bindTexture(I,me),i.texParameteri(I,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(I,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ge=0;ge<gt;ge++)n&&(I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY)?i.texImage3D(mt,0,i.RGBA,1,1,Ot,0,i.RGBA,i.UNSIGNED_BYTE,It):i.texImage2D(mt+ge,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,It);return me}let Et={};Et[i.TEXTURE_2D]=ut(i.TEXTURE_2D,i.TEXTURE_2D,1),Et[i.TEXTURE_CUBE_MAP]=ut(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(Et[i.TEXTURE_2D_ARRAY]=ut(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Et[i.TEXTURE_3D]=ut(i.TEXTURE_3D,i.TEXTURE_3D,1,1)),o.setClear(0,0,0,1),l.setClear(1),c.setClear(0),Rt(i.DEPTH_TEST),l.setFunc(Zl),Wt(!1),R(j0),Rt(i.CULL_FACE),vt(Zi);function Rt(I){d[I]!==!0&&(i.enable(I),d[I]=!0)}function Ct(I){d[I]!==!1&&(i.disable(I),d[I]=!1)}function $t(I,mt){return f[I]!==mt?(i.bindFramebuffer(I,mt),f[I]=mt,n&&(I===i.DRAW_FRAMEBUFFER&&(f[i.FRAMEBUFFER]=mt),I===i.FRAMEBUFFER&&(f[i.DRAW_FRAMEBUFFER]=mt)),!0):!1}function S(I,mt){let gt=y,Ot=!1;if(I)if(gt=g.get(mt),gt===void 0&&(gt=[],g.set(mt,gt)),I.isWebGLMultipleRenderTargets){let It=I.texture;if(gt.length!==It.length||gt[0]!==i.COLOR_ATTACHMENT0){for(let me=0,ge=It.length;me<ge;me++)gt[me]=i.COLOR_ATTACHMENT0+me;gt.length=It.length,Ot=!0}}else gt[0]!==i.COLOR_ATTACHMENT0&&(gt[0]=i.COLOR_ATTACHMENT0,Ot=!0);else gt[0]!==i.BACK&&(gt[0]=i.BACK,Ot=!0);Ot&&(e.isWebGL2?i.drawBuffers(gt):t.get("WEBGL_draw_buffers").drawBuffersWEBGL(gt))}function st(I){return m!==I?(i.useProgram(I),m=I,!0):!1}let it={[Ls]:i.FUNC_ADD,[Av]:i.FUNC_SUBTRACT,[Rv]:i.FUNC_REVERSE_SUBTRACT};if(n)it[em]=i.MIN,it[nm]=i.MAX;else{let I=t.get("EXT_blend_minmax");I!==null&&(it[em]=I.MIN_EXT,it[nm]=I.MAX_EXT)}let yt={[Cv]:i.ZERO,[Pv]:i.ONE,[Iv]:i.SRC_COLOR,[Ad]:i.SRC_ALPHA,[Nv]:i.SRC_ALPHA_SATURATE,[Dv]:i.DST_COLOR,[kv]:i.DST_ALPHA,[Lv]:i.ONE_MINUS_SRC_COLOR,[Rd]:i.ONE_MINUS_SRC_ALPHA,[Ov]:i.ONE_MINUS_DST_COLOR,[Uv]:i.ONE_MINUS_DST_ALPHA,[Fv]:i.CONSTANT_COLOR,[Bv]:i.ONE_MINUS_CONSTANT_COLOR,[Hv]:i.CONSTANT_ALPHA,[zv]:i.ONE_MINUS_CONSTANT_ALPHA};function vt(I,mt,gt,Ot,It,me,ge,qe,dn,ye){if(I===Zi){p===!0&&(Ct(i.BLEND),p=!1);return}if(p===!1&&(Rt(i.BLEND),p=!0),I!==Ev){if(I!==_||ye!==B){if((x!==Ls||E!==Ls)&&(i.blendEquation(i.FUNC_ADD),x=Ls,E=Ls),ye)switch(I){case Gr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Yl:i.blendFunc(i.ONE,i.ONE);break;case Q0:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case tm:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}else switch(I){case Gr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Yl:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Q0:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case tm:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}w=null,C=null,A=null,F=null,v.set(0,0,0),T=0,_=I,B=ye}return}It=It||mt,me=me||gt,ge=ge||Ot,(mt!==x||It!==E)&&(i.blendEquationSeparate(it[mt],it[It]),x=mt,E=It),(gt!==w||Ot!==C||me!==A||ge!==F)&&(i.blendFuncSeparate(yt[gt],yt[Ot],yt[me],yt[ge]),w=gt,C=Ot,A=me,F=ge),(qe.equals(v)===!1||dn!==T)&&(i.blendColor(qe.r,qe.g,qe.b,dn),v.copy(qe),T=dn),_=I,B=!1}function ve(I,mt){I.side===Re?Ct(i.CULL_FACE):Rt(i.CULL_FACE);let gt=I.side===Tn;mt&&(gt=!gt),Wt(gt),I.blending===Gr&&I.transparent===!1?vt(Zi):vt(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),l.setFunc(I.depthFunc),l.setTest(I.depthTest),l.setMask(I.depthWrite),o.setMask(I.colorWrite);let Ot=I.stencilWrite;c.setTest(Ot),Ot&&(c.setMask(I.stencilWriteMask),c.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),c.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),V(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?Rt(i.SAMPLE_ALPHA_TO_COVERAGE):Ct(i.SAMPLE_ALPHA_TO_COVERAGE)}function Wt(I){q!==I&&(I?i.frontFace(i.CW):i.frontFace(i.CCW),q=I)}function R(I){I!==Sv?(Rt(i.CULL_FACE),I!==j&&(I===j0?i.cullFace(i.BACK):I===Mv?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ct(i.CULL_FACE),j=I}function b(I){I!==L&&(D&&i.lineWidth(I),L=I)}function V(I,mt,gt){I?(Rt(i.POLYGON_OFFSET_FILL),(N!==mt||W!==gt)&&(i.polygonOffset(mt,gt),N=mt,W=gt)):Ct(i.POLYGON_OFFSET_FILL)}function ot(I){I?Rt(i.SCISSOR_TEST):Ct(i.SCISSOR_TEST)}function at(I){I===void 0&&(I=i.TEXTURE0+Y-1),Z!==I&&(i.activeTexture(I),Z=I)}function ct(I,mt,gt){gt===void 0&&(Z===null?gt=i.TEXTURE0+Y-1:gt=Z);let Ot=nt[gt];Ot===void 0&&(Ot={type:void 0,texture:void 0},nt[gt]=Ot),(Ot.type!==I||Ot.texture!==mt)&&(Z!==gt&&(i.activeTexture(gt),Z=gt),i.bindTexture(I,mt||Et[I]),Ot.type=I,Ot.texture=mt)}function Mt(){let I=nt[Z];I!==void 0&&I.type!==void 0&&(i.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function xt(){try{i.compressedTexImage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function wt(){try{i.compressedTexImage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Dt(){try{i.texSubImage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Xt(){try{i.texSubImage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function rt(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function ce(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Qt(){try{i.texStorage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Ft(){try{i.texStorage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function At(){try{i.texImage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function bt(){try{i.texImage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Gt(I){ht.equals(I)===!1&&(i.scissor(I.x,I.y,I.z,I.w),ht.copy(I))}function le(I){pt.equals(I)===!1&&(i.viewport(I.x,I.y,I.z,I.w),pt.copy(I))}function Le(I,mt){let gt=u.get(mt);gt===void 0&&(gt=new WeakMap,u.set(mt,gt));let Ot=gt.get(I);Ot===void 0&&(Ot=i.getUniformBlockIndex(mt,I.name),gt.set(I,Ot))}function Kt(I,mt){let Ot=u.get(mt).get(I);h.get(mt)!==Ot&&(i.uniformBlockBinding(mt,Ot,I.__bindingPointIndex),h.set(mt,Ot))}function dt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),n===!0&&(i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null)),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),d={},Z=null,nt={},f={},g=new WeakMap,y=[],m=null,p=!1,_=null,x=null,w=null,C=null,E=null,A=null,F=null,v=new kt(0,0,0),T=0,B=!1,q=null,j=null,L=null,N=null,W=null,ht.set(0,0,i.canvas.width,i.canvas.height),pt.set(0,0,i.canvas.width,i.canvas.height),o.reset(),l.reset(),c.reset()}return{buffers:{color:o,depth:l,stencil:c},enable:Rt,disable:Ct,bindFramebuffer:$t,drawBuffers:S,useProgram:st,setBlending:vt,setMaterial:ve,setFlipSided:Wt,setCullFace:R,setLineWidth:b,setPolygonOffset:V,setScissorTest:ot,activeTexture:at,bindTexture:ct,unbindTexture:Mt,compressedTexImage2D:xt,compressedTexImage3D:wt,texImage2D:At,texImage3D:bt,updateUBOMapping:Le,uniformBlockBinding:Kt,texStorage2D:Qt,texStorage3D:Ft,texSubImage2D:Dt,texSubImage3D:Xt,compressedTexSubImage2D:rt,compressedTexSubImage3D:ce,scissor:Gt,viewport:le,reset:dt}}function uT(i,t,e,n,s,r,a){let o=s.isWebGL2,l=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new WeakMap,u,d=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,b){return f?new OffscreenCanvas(R,b):ic("canvas")}function y(R,b,V,ot){let at=1;if((R.width>ot||R.height>ot)&&(at=ot/Math.max(R.width,R.height)),at<1||b===!0)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap){let ct=b?Od:Math.floor,Mt=ct(at*R.width),xt=ct(at*R.height);u===void 0&&(u=g(Mt,xt));let wt=V?g(Mt,xt):u;return wt.width=Mt,wt.height=xt,wt.getContext("2d").drawImage(R,0,0,Mt,xt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+R.width+"x"+R.height+") to ("+Mt+"x"+xt+")."),wt}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+R.width+"x"+R.height+")."),R;return R}function m(R){return Um(R.width)&&Um(R.height)}function p(R){return o?!1:R.wrapS!==Kn||R.wrapT!==Kn||R.minFilter!==je&&R.minFilter!==Sn}function _(R,b){return R.generateMipmaps&&b&&R.minFilter!==je&&R.minFilter!==Sn}function x(R){i.generateMipmap(R)}function w(R,b,V,ot,at=!1){if(o===!1)return b;if(R!==null){if(i[R]!==void 0)return i[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let ct=b;if(b===i.RED&&(V===i.FLOAT&&(ct=i.R32F),V===i.HALF_FLOAT&&(ct=i.R16F),V===i.UNSIGNED_BYTE&&(ct=i.R8)),b===i.RED_INTEGER&&(V===i.UNSIGNED_BYTE&&(ct=i.R8UI),V===i.UNSIGNED_SHORT&&(ct=i.R16UI),V===i.UNSIGNED_INT&&(ct=i.R32UI),V===i.BYTE&&(ct=i.R8I),V===i.SHORT&&(ct=i.R16I),V===i.INT&&(ct=i.R32I)),b===i.RG&&(V===i.FLOAT&&(ct=i.RG32F),V===i.HALF_FLOAT&&(ct=i.RG16F),V===i.UNSIGNED_BYTE&&(ct=i.RG8)),b===i.RGBA){let Mt=at?Ql:he.getTransfer(ot);V===i.FLOAT&&(ct=i.RGBA32F),V===i.HALF_FLOAT&&(ct=i.RGBA16F),V===i.UNSIGNED_BYTE&&(ct=Mt===we?i.SRGB8_ALPHA8:i.RGBA8),V===i.UNSIGNED_SHORT_4_4_4_4&&(ct=i.RGBA4),V===i.UNSIGNED_SHORT_5_5_5_1&&(ct=i.RGB5_A1)}return(ct===i.R16F||ct===i.R32F||ct===i.RG16F||ct===i.RG32F||ct===i.RGBA16F||ct===i.RGBA32F)&&t.get("EXT_color_buffer_float"),ct}function C(R,b,V){return _(R,V)===!0||R.isFramebufferTexture&&R.minFilter!==je&&R.minFilter!==Sn?Math.log2(Math.max(b.width,b.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?b.mipmaps.length:1}function E(R){return R===je||R===im||R===Xu?i.NEAREST:i.LINEAR}function A(R){let b=R.target;b.removeEventListener("dispose",A),v(b),b.isVideoTexture&&h.delete(b)}function F(R){let b=R.target;b.removeEventListener("dispose",F),B(b)}function v(R){let b=n.get(R);if(b.__webglInit===void 0)return;let V=R.source,ot=d.get(V);if(ot){let at=ot[b.__cacheKey];at.usedTimes--,at.usedTimes===0&&T(R),Object.keys(ot).length===0&&d.delete(V)}n.remove(R)}function T(R){let b=n.get(R);i.deleteTexture(b.__webglTexture);let V=R.source,ot=d.get(V);delete ot[b.__cacheKey],a.memory.textures--}function B(R){let b=R.texture,V=n.get(R),ot=n.get(b);if(ot.__webglTexture!==void 0&&(i.deleteTexture(ot.__webglTexture),a.memory.textures--),R.depthTexture&&R.depthTexture.dispose(),R.isWebGLCubeRenderTarget)for(let at=0;at<6;at++){if(Array.isArray(V.__webglFramebuffer[at]))for(let ct=0;ct<V.__webglFramebuffer[at].length;ct++)i.deleteFramebuffer(V.__webglFramebuffer[at][ct]);else i.deleteFramebuffer(V.__webglFramebuffer[at]);V.__webglDepthbuffer&&i.deleteRenderbuffer(V.__webglDepthbuffer[at])}else{if(Array.isArray(V.__webglFramebuffer))for(let at=0;at<V.__webglFramebuffer.length;at++)i.deleteFramebuffer(V.__webglFramebuffer[at]);else i.deleteFramebuffer(V.__webglFramebuffer);if(V.__webglDepthbuffer&&i.deleteRenderbuffer(V.__webglDepthbuffer),V.__webglMultisampledFramebuffer&&i.deleteFramebuffer(V.__webglMultisampledFramebuffer),V.__webglColorRenderbuffer)for(let at=0;at<V.__webglColorRenderbuffer.length;at++)V.__webglColorRenderbuffer[at]&&i.deleteRenderbuffer(V.__webglColorRenderbuffer[at]);V.__webglDepthRenderbuffer&&i.deleteRenderbuffer(V.__webglDepthRenderbuffer)}if(R.isWebGLMultipleRenderTargets)for(let at=0,ct=b.length;at<ct;at++){let Mt=n.get(b[at]);Mt.__webglTexture&&(i.deleteTexture(Mt.__webglTexture),a.memory.textures--),n.remove(b[at])}n.remove(b),n.remove(R)}let q=0;function j(){q=0}function L(){let R=q;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),q+=1,R}function N(R){let b=[];return b.push(R.wrapS),b.push(R.wrapT),b.push(R.wrapR||0),b.push(R.magFilter),b.push(R.minFilter),b.push(R.anisotropy),b.push(R.internalFormat),b.push(R.format),b.push(R.type),b.push(R.generateMipmaps),b.push(R.premultiplyAlpha),b.push(R.flipY),b.push(R.unpackAlignment),b.push(R.colorSpace),b.join()}function W(R,b){let V=n.get(R);if(R.isVideoTexture&&ve(R),R.isRenderTargetTexture===!1&&R.version>0&&V.__version!==R.version){let ot=R.image;if(ot===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ot.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{ht(V,R,b);return}}e.bindTexture(i.TEXTURE_2D,V.__webglTexture,i.TEXTURE0+b)}function Y(R,b){let V=n.get(R);if(R.version>0&&V.__version!==R.version){ht(V,R,b);return}e.bindTexture(i.TEXTURE_2D_ARRAY,V.__webglTexture,i.TEXTURE0+b)}function D(R,b){let V=n.get(R);if(R.version>0&&V.__version!==R.version){ht(V,R,b);return}e.bindTexture(i.TEXTURE_3D,V.__webglTexture,i.TEXTURE0+b)}function U(R,b){let V=n.get(R);if(R.version>0&&V.__version!==R.version){pt(V,R,b);return}e.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+b)}let K={[Id]:i.REPEAT,[Kn]:i.CLAMP_TO_EDGE,[Ld]:i.MIRRORED_REPEAT},Z={[je]:i.NEAREST,[im]:i.NEAREST_MIPMAP_NEAREST,[Xu]:i.NEAREST_MIPMAP_LINEAR,[Sn]:i.LINEAR,[i2]:i.LINEAR_MIPMAP_NEAREST,[Fs]:i.LINEAR_MIPMAP_LINEAR},nt={[g2]:i.NEVER,[b2]:i.ALWAYS,[y2]:i.LESS,[z1]:i.LEQUAL,[x2]:i.EQUAL,[w2]:i.GEQUAL,[_2]:i.GREATER,[v2]:i.NOTEQUAL};function H(R,b,V){if(V?(i.texParameteri(R,i.TEXTURE_WRAP_S,K[b.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,K[b.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,K[b.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,Z[b.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,Z[b.minFilter])):(i.texParameteri(R,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(R,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,i.CLAMP_TO_EDGE),(b.wrapS!==Kn||b.wrapT!==Kn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),i.texParameteri(R,i.TEXTURE_MAG_FILTER,E(b.magFilter)),i.texParameteri(R,i.TEXTURE_MIN_FILTER,E(b.minFilter)),b.minFilter!==je&&b.minFilter!==Sn&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),b.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,nt[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){let ot=t.get("EXT_texture_filter_anisotropic");if(b.magFilter===je||b.minFilter!==Xu&&b.minFilter!==Fs||b.type===Yi&&t.has("OES_texture_float_linear")===!1||o===!1&&b.type===Qa&&t.has("OES_texture_half_float_linear")===!1)return;(b.anisotropy>1||n.get(b).__currentAnisotropy)&&(i.texParameterf(R,ot.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,s.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy)}}function J(R,b){let V=!1;R.__webglInit===void 0&&(R.__webglInit=!0,b.addEventListener("dispose",A));let ot=b.source,at=d.get(ot);at===void 0&&(at={},d.set(ot,at));let ct=N(b);if(ct!==R.__cacheKey){at[ct]===void 0&&(at[ct]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,V=!0),at[ct].usedTimes++;let Mt=at[R.__cacheKey];Mt!==void 0&&(at[R.__cacheKey].usedTimes--,Mt.usedTimes===0&&T(b)),R.__cacheKey=ct,R.__webglTexture=at[ct].texture}return V}function ht(R,b,V){let ot=i.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(ot=i.TEXTURE_2D_ARRAY),b.isData3DTexture&&(ot=i.TEXTURE_3D);let at=J(R,b),ct=b.source;e.bindTexture(ot,R.__webglTexture,i.TEXTURE0+V);let Mt=n.get(ct);if(ct.version!==Mt.__version||at===!0){e.activeTexture(i.TEXTURE0+V);let xt=he.getPrimaries(he.workingColorSpace),wt=b.colorSpace===Mn?null:he.getPrimaries(b.colorSpace),Dt=b.colorSpace===Mn||xt===wt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Dt);let Xt=p(b)&&m(b.image)===!1,rt=y(b.image,Xt,!1,s.maxTextureSize);rt=Wt(b,rt);let ce=m(rt)||o,Qt=r.convert(b.format,b.colorSpace),Ft=r.convert(b.type),At=w(b.internalFormat,Qt,Ft,b.colorSpace,b.isVideoTexture);H(ot,b,ce);let bt,Gt=b.mipmaps,le=o&&b.isVideoTexture!==!0&&At!==N1,Le=Mt.__version===void 0||at===!0,Kt=C(b,rt,ce);if(b.isDepthTexture)At=i.DEPTH_COMPONENT,o?b.type===Yi?At=i.DEPTH_COMPONENT32F:b.type===Ki?At=i.DEPTH_COMPONENT24:b.type===Ds?At=i.DEPTH24_STENCIL8:At=i.DEPTH_COMPONENT16:b.type===Yi&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),b.format===Os&&At===i.DEPTH_COMPONENT&&b.type!==wf&&b.type!==Ki&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),b.type=Ki,Ft=r.convert(b.type)),b.format===qr&&At===i.DEPTH_COMPONENT&&(At=i.DEPTH_STENCIL,b.type!==Ds&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),b.type=Ds,Ft=r.convert(b.type))),Le&&(le?e.texStorage2D(i.TEXTURE_2D,1,At,rt.width,rt.height):e.texImage2D(i.TEXTURE_2D,0,At,rt.width,rt.height,0,Qt,Ft,null));else if(b.isDataTexture)if(Gt.length>0&&ce){le&&Le&&e.texStorage2D(i.TEXTURE_2D,Kt,At,Gt[0].width,Gt[0].height);for(let dt=0,I=Gt.length;dt<I;dt++)bt=Gt[dt],le?e.texSubImage2D(i.TEXTURE_2D,dt,0,0,bt.width,bt.height,Qt,Ft,bt.data):e.texImage2D(i.TEXTURE_2D,dt,At,bt.width,bt.height,0,Qt,Ft,bt.data);b.generateMipmaps=!1}else le?(Le&&e.texStorage2D(i.TEXTURE_2D,Kt,At,rt.width,rt.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,rt.width,rt.height,Qt,Ft,rt.data)):e.texImage2D(i.TEXTURE_2D,0,At,rt.width,rt.height,0,Qt,Ft,rt.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){le&&Le&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Kt,At,Gt[0].width,Gt[0].height,rt.depth);for(let dt=0,I=Gt.length;dt<I;dt++)bt=Gt[dt],b.format!==Yn?Qt!==null?le?e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,dt,0,0,0,bt.width,bt.height,rt.depth,Qt,bt.data,0,0):e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,dt,At,bt.width,bt.height,rt.depth,0,bt.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):le?e.texSubImage3D(i.TEXTURE_2D_ARRAY,dt,0,0,0,bt.width,bt.height,rt.depth,Qt,Ft,bt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,dt,At,bt.width,bt.height,rt.depth,0,Qt,Ft,bt.data)}else{le&&Le&&e.texStorage2D(i.TEXTURE_2D,Kt,At,Gt[0].width,Gt[0].height);for(let dt=0,I=Gt.length;dt<I;dt++)bt=Gt[dt],b.format!==Yn?Qt!==null?le?e.compressedTexSubImage2D(i.TEXTURE_2D,dt,0,0,bt.width,bt.height,Qt,bt.data):e.compressedTexImage2D(i.TEXTURE_2D,dt,At,bt.width,bt.height,0,bt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):le?e.texSubImage2D(i.TEXTURE_2D,dt,0,0,bt.width,bt.height,Qt,Ft,bt.data):e.texImage2D(i.TEXTURE_2D,dt,At,bt.width,bt.height,0,Qt,Ft,bt.data)}else if(b.isDataArrayTexture)le?(Le&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Kt,At,rt.width,rt.height,rt.depth),e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,rt.width,rt.height,rt.depth,Qt,Ft,rt.data)):e.texImage3D(i.TEXTURE_2D_ARRAY,0,At,rt.width,rt.height,rt.depth,0,Qt,Ft,rt.data);else if(b.isData3DTexture)le?(Le&&e.texStorage3D(i.TEXTURE_3D,Kt,At,rt.width,rt.height,rt.depth),e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,rt.width,rt.height,rt.depth,Qt,Ft,rt.data)):e.texImage3D(i.TEXTURE_3D,0,At,rt.width,rt.height,rt.depth,0,Qt,Ft,rt.data);else if(b.isFramebufferTexture){if(Le)if(le)e.texStorage2D(i.TEXTURE_2D,Kt,At,rt.width,rt.height);else{let dt=rt.width,I=rt.height;for(let mt=0;mt<Kt;mt++)e.texImage2D(i.TEXTURE_2D,mt,At,dt,I,0,Qt,Ft,null),dt>>=1,I>>=1}}else if(Gt.length>0&&ce){le&&Le&&e.texStorage2D(i.TEXTURE_2D,Kt,At,Gt[0].width,Gt[0].height);for(let dt=0,I=Gt.length;dt<I;dt++)bt=Gt[dt],le?e.texSubImage2D(i.TEXTURE_2D,dt,0,0,Qt,Ft,bt):e.texImage2D(i.TEXTURE_2D,dt,At,Qt,Ft,bt);b.generateMipmaps=!1}else le?(Le&&e.texStorage2D(i.TEXTURE_2D,Kt,At,rt.width,rt.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,Qt,Ft,rt)):e.texImage2D(i.TEXTURE_2D,0,At,Qt,Ft,rt);_(b,ce)&&x(ot),Mt.__version=ct.version,b.onUpdate&&b.onUpdate(b)}R.__version=b.version}function pt(R,b,V){if(b.image.length!==6)return;let ot=J(R,b),at=b.source;e.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+V);let ct=n.get(at);if(at.version!==ct.__version||ot===!0){e.activeTexture(i.TEXTURE0+V);let Mt=he.getPrimaries(he.workingColorSpace),xt=b.colorSpace===Mn?null:he.getPrimaries(b.colorSpace),wt=b.colorSpace===Mn||Mt===xt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,wt);let Dt=b.isCompressedTexture||b.image[0].isCompressedTexture,Xt=b.image[0]&&b.image[0].isDataTexture,rt=[];for(let dt=0;dt<6;dt++)!Dt&&!Xt?rt[dt]=y(b.image[dt],!1,!0,s.maxCubemapSize):rt[dt]=Xt?b.image[dt].image:b.image[dt],rt[dt]=Wt(b,rt[dt]);let ce=rt[0],Qt=m(ce)||o,Ft=r.convert(b.format,b.colorSpace),At=r.convert(b.type),bt=w(b.internalFormat,Ft,At,b.colorSpace),Gt=o&&b.isVideoTexture!==!0,le=ct.__version===void 0||ot===!0,Le=C(b,ce,Qt);H(i.TEXTURE_CUBE_MAP,b,Qt);let Kt;if(Dt){Gt&&le&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Le,bt,ce.width,ce.height);for(let dt=0;dt<6;dt++){Kt=rt[dt].mipmaps;for(let I=0;I<Kt.length;I++){let mt=Kt[I];b.format!==Yn?Ft!==null?Gt?e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,I,0,0,mt.width,mt.height,Ft,mt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,I,bt,mt.width,mt.height,0,mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Gt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,I,0,0,mt.width,mt.height,Ft,At,mt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,I,bt,mt.width,mt.height,0,Ft,At,mt.data)}}}else{Kt=b.mipmaps,Gt&&le&&(Kt.length>0&&Le++,e.texStorage2D(i.TEXTURE_CUBE_MAP,Le,bt,rt[0].width,rt[0].height));for(let dt=0;dt<6;dt++)if(Xt){Gt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,0,0,rt[dt].width,rt[dt].height,Ft,At,rt[dt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,bt,rt[dt].width,rt[dt].height,0,Ft,At,rt[dt].data);for(let I=0;I<Kt.length;I++){let gt=Kt[I].image[dt].image;Gt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,I+1,0,0,gt.width,gt.height,Ft,At,gt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,I+1,bt,gt.width,gt.height,0,Ft,At,gt.data)}}else{Gt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,0,0,Ft,At,rt[dt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,bt,Ft,At,rt[dt]);for(let I=0;I<Kt.length;I++){let mt=Kt[I];Gt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,I+1,0,0,Ft,At,mt.image[dt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,I+1,bt,Ft,At,mt.image[dt])}}}_(b,Qt)&&x(i.TEXTURE_CUBE_MAP),ct.__version=at.version,b.onUpdate&&b.onUpdate(b)}R.__version=b.version}function ut(R,b,V,ot,at,ct){let Mt=r.convert(V.format,V.colorSpace),xt=r.convert(V.type),wt=w(V.internalFormat,Mt,xt,V.colorSpace);if(!n.get(b).__hasExternalTextures){let Xt=Math.max(1,b.width>>ct),rt=Math.max(1,b.height>>ct);at===i.TEXTURE_3D||at===i.TEXTURE_2D_ARRAY?e.texImage3D(at,ct,wt,Xt,rt,b.depth,0,Mt,xt,null):e.texImage2D(at,ct,wt,Xt,rt,0,Mt,xt,null)}e.bindFramebuffer(i.FRAMEBUFFER,R),vt(b)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ot,at,n.get(V).__webglTexture,0,yt(b)):(at===i.TEXTURE_2D||at>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&at<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ot,at,n.get(V).__webglTexture,ct),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Et(R,b,V){if(i.bindRenderbuffer(i.RENDERBUFFER,R),b.depthBuffer&&!b.stencilBuffer){let ot=o===!0?i.DEPTH_COMPONENT24:i.DEPTH_COMPONENT16;if(V||vt(b)){let at=b.depthTexture;at&&at.isDepthTexture&&(at.type===Yi?ot=i.DEPTH_COMPONENT32F:at.type===Ki&&(ot=i.DEPTH_COMPONENT24));let ct=yt(b);vt(b)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ct,ot,b.width,b.height):i.renderbufferStorageMultisample(i.RENDERBUFFER,ct,ot,b.width,b.height)}else i.renderbufferStorage(i.RENDERBUFFER,ot,b.width,b.height);i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.RENDERBUFFER,R)}else if(b.depthBuffer&&b.stencilBuffer){let ot=yt(b);V&&vt(b)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,ot,i.DEPTH24_STENCIL8,b.width,b.height):vt(b)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ot,i.DEPTH24_STENCIL8,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,i.DEPTH_STENCIL,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.RENDERBUFFER,R)}else{let ot=b.isWebGLMultipleRenderTargets===!0?b.texture:[b.texture];for(let at=0;at<ot.length;at++){let ct=ot[at],Mt=r.convert(ct.format,ct.colorSpace),xt=r.convert(ct.type),wt=w(ct.internalFormat,Mt,xt,ct.colorSpace),Dt=yt(b);V&&vt(b)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Dt,wt,b.width,b.height):vt(b)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Dt,wt,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,wt,b.width,b.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Rt(R,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,R),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(b.depthTexture).__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),W(b.depthTexture,0);let ot=n.get(b.depthTexture).__webglTexture,at=yt(b);if(b.depthTexture.format===Os)vt(b)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ot,0,at):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ot,0);else if(b.depthTexture.format===qr)vt(b)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ot,0,at):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ot,0);else throw new Error("Unknown depthTexture format")}function Ct(R){let b=n.get(R),V=R.isWebGLCubeRenderTarget===!0;if(R.depthTexture&&!b.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");Rt(b.__webglFramebuffer,R)}else if(V){b.__webglDepthbuffer=[];for(let ot=0;ot<6;ot++)e.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[ot]),b.__webglDepthbuffer[ot]=i.createRenderbuffer(),Et(b.__webglDepthbuffer[ot],R,!1)}else e.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer=i.createRenderbuffer(),Et(b.__webglDepthbuffer,R,!1);e.bindFramebuffer(i.FRAMEBUFFER,null)}function $t(R,b,V){let ot=n.get(R);b!==void 0&&ut(ot.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),V!==void 0&&Ct(R)}function S(R){let b=R.texture,V=n.get(R),ot=n.get(b);R.addEventListener("dispose",F),R.isWebGLMultipleRenderTargets!==!0&&(ot.__webglTexture===void 0&&(ot.__webglTexture=i.createTexture()),ot.__version=b.version,a.memory.textures++);let at=R.isWebGLCubeRenderTarget===!0,ct=R.isWebGLMultipleRenderTargets===!0,Mt=m(R)||o;if(at){V.__webglFramebuffer=[];for(let xt=0;xt<6;xt++)if(o&&b.mipmaps&&b.mipmaps.length>0){V.__webglFramebuffer[xt]=[];for(let wt=0;wt<b.mipmaps.length;wt++)V.__webglFramebuffer[xt][wt]=i.createFramebuffer()}else V.__webglFramebuffer[xt]=i.createFramebuffer()}else{if(o&&b.mipmaps&&b.mipmaps.length>0){V.__webglFramebuffer=[];for(let xt=0;xt<b.mipmaps.length;xt++)V.__webglFramebuffer[xt]=i.createFramebuffer()}else V.__webglFramebuffer=i.createFramebuffer();if(ct)if(s.drawBuffers){let xt=R.texture;for(let wt=0,Dt=xt.length;wt<Dt;wt++){let Xt=n.get(xt[wt]);Xt.__webglTexture===void 0&&(Xt.__webglTexture=i.createTexture(),a.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(o&&R.samples>0&&vt(R)===!1){let xt=ct?b:[b];V.__webglMultisampledFramebuffer=i.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let wt=0;wt<xt.length;wt++){let Dt=xt[wt];V.__webglColorRenderbuffer[wt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,V.__webglColorRenderbuffer[wt]);let Xt=r.convert(Dt.format,Dt.colorSpace),rt=r.convert(Dt.type),ce=w(Dt.internalFormat,Xt,rt,Dt.colorSpace,R.isXRRenderTarget===!0),Qt=yt(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,Qt,ce,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+wt,i.RENDERBUFFER,V.__webglColorRenderbuffer[wt])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(V.__webglDepthRenderbuffer=i.createRenderbuffer(),Et(V.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(at){e.bindTexture(i.TEXTURE_CUBE_MAP,ot.__webglTexture),H(i.TEXTURE_CUBE_MAP,b,Mt);for(let xt=0;xt<6;xt++)if(o&&b.mipmaps&&b.mipmaps.length>0)for(let wt=0;wt<b.mipmaps.length;wt++)ut(V.__webglFramebuffer[xt][wt],R,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+xt,wt);else ut(V.__webglFramebuffer[xt],R,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+xt,0);_(b,Mt)&&x(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(ct){let xt=R.texture;for(let wt=0,Dt=xt.length;wt<Dt;wt++){let Xt=xt[wt],rt=n.get(Xt);e.bindTexture(i.TEXTURE_2D,rt.__webglTexture),H(i.TEXTURE_2D,Xt,Mt),ut(V.__webglFramebuffer,R,Xt,i.COLOR_ATTACHMENT0+wt,i.TEXTURE_2D,0),_(Xt,Mt)&&x(i.TEXTURE_2D)}e.unbindTexture()}else{let xt=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(o?xt=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),e.bindTexture(xt,ot.__webglTexture),H(xt,b,Mt),o&&b.mipmaps&&b.mipmaps.length>0)for(let wt=0;wt<b.mipmaps.length;wt++)ut(V.__webglFramebuffer[wt],R,b,i.COLOR_ATTACHMENT0,xt,wt);else ut(V.__webglFramebuffer,R,b,i.COLOR_ATTACHMENT0,xt,0);_(b,Mt)&&x(xt),e.unbindTexture()}R.depthBuffer&&Ct(R)}function st(R){let b=m(R)||o,V=R.isWebGLMultipleRenderTargets===!0?R.texture:[R.texture];for(let ot=0,at=V.length;ot<at;ot++){let ct=V[ot];if(_(ct,b)){let Mt=R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,xt=n.get(ct).__webglTexture;e.bindTexture(Mt,xt),x(Mt),e.unbindTexture()}}}function it(R){if(o&&R.samples>0&&vt(R)===!1){let b=R.isWebGLMultipleRenderTargets?R.texture:[R.texture],V=R.width,ot=R.height,at=i.COLOR_BUFFER_BIT,ct=[],Mt=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xt=n.get(R),wt=R.isWebGLMultipleRenderTargets===!0;if(wt)for(let Dt=0;Dt<b.length;Dt++)e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Dt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Dt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,xt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,xt.__webglFramebuffer);for(let Dt=0;Dt<b.length;Dt++){ct.push(i.COLOR_ATTACHMENT0+Dt),R.depthBuffer&&ct.push(Mt);let Xt=xt.__ignoreDepthValues!==void 0?xt.__ignoreDepthValues:!1;if(Xt===!1&&(R.depthBuffer&&(at|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&(at|=i.STENCIL_BUFFER_BIT)),wt&&i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,xt.__webglColorRenderbuffer[Dt]),Xt===!0&&(i.invalidateFramebuffer(i.READ_FRAMEBUFFER,[Mt]),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[Mt])),wt){let rt=n.get(b[Dt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,rt,0)}i.blitFramebuffer(0,0,V,ot,0,0,V,ot,at,i.NEAREST),c&&i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ct)}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),wt)for(let Dt=0;Dt<b.length;Dt++){e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Dt,i.RENDERBUFFER,xt.__webglColorRenderbuffer[Dt]);let Xt=n.get(b[Dt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Dt,i.TEXTURE_2D,Xt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,xt.__webglMultisampledFramebuffer)}}function yt(R){return Math.min(s.maxSamples,R.samples)}function vt(R){let b=n.get(R);return o&&R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function ve(R){let b=a.render.frame;h.get(R)!==b&&(h.set(R,b),R.update())}function Wt(R,b){let V=R.colorSpace,ot=R.format,at=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||R.format===Ud||V!==Te&&V!==Mn&&(he.getTransfer(V)===we?o===!1?t.has("EXT_sRGB")===!0&&ot===Yn?(R.format=Ud,R.minFilter=Sn,R.generateMipmaps=!1):b=sc.sRGBToLinear(b):(ot!==Yn||at!==ji)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),b}this.allocateTextureUnit=L,this.resetTextureUnits=j,this.setTexture2D=W,this.setTexture2DArray=Y,this.setTexture3D=D,this.setTextureCube=U,this.rebindTextures=$t,this.setupRenderTarget=S,this.updateRenderTargetMipmap=st,this.updateMultisampleRenderTarget=it,this.setupDepthRenderbuffer=Ct,this.setupFrameBufferTexture=ut,this.useMultisampledRTT=vt}function dT(i,t,e){let n=e.isWebGL2;function s(r,a=Mn){let o,l=he.getTransfer(a);if(r===ji)return i.UNSIGNED_BYTE;if(r===L1)return i.UNSIGNED_SHORT_4_4_4_4;if(r===k1)return i.UNSIGNED_SHORT_5_5_5_1;if(r===s2)return i.BYTE;if(r===r2)return i.SHORT;if(r===wf)return i.UNSIGNED_SHORT;if(r===I1)return i.INT;if(r===Ki)return i.UNSIGNED_INT;if(r===Yi)return i.FLOAT;if(r===Qa)return n?i.HALF_FLOAT:(o=t.get("OES_texture_half_float"),o!==null?o.HALF_FLOAT_OES:null);if(r===a2)return i.ALPHA;if(r===Yn)return i.RGBA;if(r===o2)return i.LUMINANCE;if(r===l2)return i.LUMINANCE_ALPHA;if(r===Os)return i.DEPTH_COMPONENT;if(r===qr)return i.DEPTH_STENCIL;if(r===Ud)return o=t.get("EXT_sRGB"),o!==null?o.SRGB_ALPHA_EXT:null;if(r===c2)return i.RED;if(r===U1)return i.RED_INTEGER;if(r===h2)return i.RG;if(r===D1)return i.RG_INTEGER;if(r===O1)return i.RGBA_INTEGER;if(r===qu||r===Ku||r===Yu||r===Zu)if(l===we)if(o=t.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(r===qu)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===Ku)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===Yu)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===Zu)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=t.get("WEBGL_compressed_texture_s3tc"),o!==null){if(r===qu)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===Ku)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===Yu)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===Zu)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===sm||r===rm||r===am||r===om)if(o=t.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(r===sm)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===rm)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===am)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===om)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===N1)return o=t.get("WEBGL_compressed_texture_etc1"),o!==null?o.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===lm||r===cm)if(o=t.get("WEBGL_compressed_texture_etc"),o!==null){if(r===lm)return l===we?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(r===cm)return l===we?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===hm||r===um||r===dm||r===fm||r===pm||r===mm||r===gm||r===ym||r===xm||r===_m||r===vm||r===wm||r===bm||r===Sm)if(o=t.get("WEBGL_compressed_texture_astc"),o!==null){if(r===hm)return l===we?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===um)return l===we?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===dm)return l===we?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===fm)return l===we?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===pm)return l===we?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===mm)return l===we?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===gm)return l===we?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===ym)return l===we?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===xm)return l===we?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===_m)return l===we?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===vm)return l===we?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===wm)return l===we?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===bm)return l===we?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===Sm)return l===we?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===Ju||r===Mm||r===Tm)if(o=t.get("EXT_texture_compression_bptc"),o!==null){if(r===Ju)return l===we?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===Mm)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===Tm)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===u2||r===Em||r===Am||r===Rm)if(o=t.get("EXT_texture_compression_rgtc"),o!==null){if(r===Ju)return o.COMPRESSED_RED_RGTC1_EXT;if(r===Em)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===Am)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===Rm)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===Ds?n?i.UNSIGNED_INT_24_8:(o=t.get("WEBGL_depth_texture"),o!==null?o.UNSIGNED_INT_24_8_WEBGL:null):i[r]!==void 0?i[r]:null}return{convert:s}}var Zd=class extends yn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},Ze=class extends Hn{constructor(){super(),this.isGroup=!0,this.type="Group"}},fT={type:"move"},Ya=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ze,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ze,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ze,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let y of t.hand.values()){let m=e.getJointPose(y,n),p=this._getHandJoint(c,y);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(fT)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Ze;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Jd=class extends ts{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,g=null,y=e.getContextAttributes(),m=null,p=null,_=[],x=[],w=new lt,C=null,E=new yn;E.layers.enable(1),E.viewport=new ie;let A=new yn;A.layers.enable(2),A.viewport=new ie;let F=[E,A],v=new Zd;v.layers.enable(1),v.layers.enable(2);let T=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(H){let J=_[H];return J===void 0&&(J=new Ya,_[H]=J),J.getTargetRaySpace()},this.getControllerGrip=function(H){let J=_[H];return J===void 0&&(J=new Ya,_[H]=J),J.getGripSpace()},this.getHand=function(H){let J=_[H];return J===void 0&&(J=new Ya,_[H]=J),J.getHandSpace()};function q(H){let J=x.indexOf(H.inputSource);if(J===-1)return;let ht=_[J];ht!==void 0&&(ht.update(H.inputSource,H.frame,c||a),ht.dispatchEvent({type:H.type,data:H.inputSource}))}function j(){s.removeEventListener("select",q),s.removeEventListener("selectstart",q),s.removeEventListener("selectend",q),s.removeEventListener("squeeze",q),s.removeEventListener("squeezestart",q),s.removeEventListener("squeezeend",q),s.removeEventListener("end",j),s.removeEventListener("inputsourceschange",L);for(let H=0;H<_.length;H++){let J=x[H];J!==null&&(x[H]=null,_[H].disconnect(J))}T=null,B=null,t.setRenderTarget(m),f=null,d=null,u=null,s=null,p=null,nt.stop(),n.isPresenting=!1,t.setPixelRatio(C),t.setSize(w.width,w.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(H){r=H,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(H){o=H,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(H){c=H},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(H){if(s=H,s!==null){if(m=t.getRenderTarget(),s.addEventListener("select",q),s.addEventListener("selectstart",q),s.addEventListener("selectend",q),s.addEventListener("squeeze",q),s.addEventListener("squeezestart",q),s.addEventListener("squeezeend",q),s.addEventListener("end",j),s.addEventListener("inputsourceschange",L),y.xrCompatible!==!0&&await e.makeXRCompatible(),C=t.getPixelRatio(),t.getSize(w),s.renderState.layers===void 0||t.capabilities.isWebGL2===!1){let J={antialias:s.renderState.layers===void 0?y.antialias:!0,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,J),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),p=new Ti(f.framebufferWidth,f.framebufferHeight,{format:Yn,type:ji,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil})}else{let J=null,ht=null,pt=null;y.depth&&(pt=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,J=y.stencil?qr:Os,ht=y.stencil?Ds:Ki);let ut={colorFormat:e.RGBA8,depthFormat:pt,scaleFactor:r};u=new XRWebGLBinding(s,e),d=u.createProjectionLayer(ut),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),p=new Ti(d.textureWidth,d.textureHeight,{format:Yn,type:ji,depthTexture:new mc(d.textureWidth,d.textureHeight,ht,void 0,void 0,void 0,void 0,void 0,void 0,J),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0});let Et=t.properties.get(p);Et.__ignoreDepthValues=d.ignoreDepthValues}p.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),nt.setContext(s),nt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function L(H){for(let J=0;J<H.removed.length;J++){let ht=H.removed[J],pt=x.indexOf(ht);pt>=0&&(x[pt]=null,_[pt].disconnect(ht))}for(let J=0;J<H.added.length;J++){let ht=H.added[J],pt=x.indexOf(ht);if(pt===-1){for(let Et=0;Et<_.length;Et++)if(Et>=x.length){x.push(ht),pt=Et;break}else if(x[Et]===null){x[Et]=ht,pt=Et;break}if(pt===-1)break}let ut=_[pt];ut&&ut.connect(ht)}}let N=new P,W=new P;function Y(H,J,ht){N.setFromMatrixPosition(J.matrixWorld),W.setFromMatrixPosition(ht.matrixWorld);let pt=N.distanceTo(W),ut=J.projectionMatrix.elements,Et=ht.projectionMatrix.elements,Rt=ut[14]/(ut[10]-1),Ct=ut[14]/(ut[10]+1),$t=(ut[9]+1)/ut[5],S=(ut[9]-1)/ut[5],st=(ut[8]-1)/ut[0],it=(Et[8]+1)/Et[0],yt=Rt*st,vt=Rt*it,ve=pt/(-st+it),Wt=ve*-st;J.matrixWorld.decompose(H.position,H.quaternion,H.scale),H.translateX(Wt),H.translateZ(ve),H.matrixWorld.compose(H.position,H.quaternion,H.scale),H.matrixWorldInverse.copy(H.matrixWorld).invert();let R=Rt+ve,b=Ct+ve,V=yt-Wt,ot=vt+(pt-Wt),at=$t*Ct/b*R,ct=S*Ct/b*R;H.projectionMatrix.makePerspective(V,ot,at,ct,R,b),H.projectionMatrixInverse.copy(H.projectionMatrix).invert()}function D(H,J){J===null?H.matrixWorld.copy(H.matrix):H.matrixWorld.multiplyMatrices(J.matrixWorld,H.matrix),H.matrixWorldInverse.copy(H.matrixWorld).invert()}this.updateCamera=function(H){if(s===null)return;v.near=A.near=E.near=H.near,v.far=A.far=E.far=H.far,(T!==v.near||B!==v.far)&&(s.updateRenderState({depthNear:v.near,depthFar:v.far}),T=v.near,B=v.far);let J=H.parent,ht=v.cameras;D(v,J);for(let pt=0;pt<ht.length;pt++)D(ht[pt],J);ht.length===2?Y(v,E,A):v.projectionMatrix.copy(E.projectionMatrix),U(H,v,J)};function U(H,J,ht){ht===null?H.matrix.copy(J.matrixWorld):(H.matrix.copy(ht.matrixWorld),H.matrix.invert(),H.matrix.multiply(J.matrixWorld)),H.matrix.decompose(H.position,H.quaternion,H.scale),H.updateMatrixWorld(!0),H.projectionMatrix.copy(J.projectionMatrix),H.projectionMatrixInverse.copy(J.projectionMatrixInverse),H.isPerspectiveCamera&&(H.fov=Dd*2*Math.atan(1/H.projectionMatrix.elements[5]),H.zoom=1)}this.getCamera=function(){return v},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(H){l=H,d!==null&&(d.fixedFoveation=H),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=H)};let K=null;function Z(H,J){if(h=J.getViewerPose(c||a),g=J,h!==null){let ht=h.views;f!==null&&(t.setRenderTargetFramebuffer(p,f.framebuffer),t.setRenderTarget(p));let pt=!1;ht.length!==v.cameras.length&&(v.cameras.length=0,pt=!0);for(let ut=0;ut<ht.length;ut++){let Et=ht[ut],Rt=null;if(f!==null)Rt=f.getViewport(Et);else{let $t=u.getViewSubImage(d,Et);Rt=$t.viewport,ut===0&&(t.setRenderTargetTextures(p,$t.colorTexture,d.ignoreDepthValues?void 0:$t.depthStencilTexture),t.setRenderTarget(p))}let Ct=F[ut];Ct===void 0&&(Ct=new yn,Ct.layers.enable(ut),Ct.viewport=new ie,F[ut]=Ct),Ct.matrix.fromArray(Et.transform.matrix),Ct.matrix.decompose(Ct.position,Ct.quaternion,Ct.scale),Ct.projectionMatrix.fromArray(Et.projectionMatrix),Ct.projectionMatrixInverse.copy(Ct.projectionMatrix).invert(),Ct.viewport.set(Rt.x,Rt.y,Rt.width,Rt.height),ut===0&&(v.matrix.copy(Ct.matrix),v.matrix.decompose(v.position,v.quaternion,v.scale)),pt===!0&&v.cameras.push(Ct)}}for(let ht=0;ht<_.length;ht++){let pt=x[ht],ut=_[ht];pt!==null&&ut!==void 0&&ut.update(pt,J,c||a)}K&&K(H,J),J.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:J}),g=null}let nt=new W1;nt.setAnimationLoop(Z),this.setAnimationLoop=function(H){K=H},this.dispose=function(){}}};function pT(i,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,$1(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,_,x,w){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,w)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),y(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,_,x):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Tn&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Tn&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let _=t.get(p).envMap;if(_&&(m.envMap.value=_,m.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap){m.lightMap.value=p.lightMap;let x=i._useLegacyLights===!0?Math.PI:1;m.lightMapIntensity.value=p.lightMapIntensity*x,e(p.lightMap,m.lightMapTransform)}p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,_,x){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*_,m.scale.value=x*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),t.get(p).envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,_){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Tn&&m.clearcoatNormalScale.value.negate())),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function y(m,p){let _=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function mT(i,t,e,n){let s={},r={},a=[],o=e.isWebGL2?i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS):0;function l(_,x){let w=x.program;n.uniformBlockBinding(_,w)}function c(_,x){let w=s[_.id];w===void 0&&(g(_),w=h(_),s[_.id]=w,_.addEventListener("dispose",m));let C=x.program;n.updateUBOMapping(_,C);let E=t.render.frame;r[_.id]!==E&&(d(_),r[_.id]=E)}function h(_){let x=u();_.__bindingPointIndex=x;let w=i.createBuffer(),C=_.__size,E=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,w),i.bufferData(i.UNIFORM_BUFFER,C,E),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,x,w),w}function u(){for(let _=0;_<o;_++)if(a.indexOf(_)===-1)return a.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(_){let x=s[_.id],w=_.uniforms,C=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,x);for(let E=0,A=w.length;E<A;E++){let F=Array.isArray(w[E])?w[E]:[w[E]];for(let v=0,T=F.length;v<T;v++){let B=F[v];if(f(B,E,v,C)===!0){let q=B.__offset,j=Array.isArray(B.value)?B.value:[B.value],L=0;for(let N=0;N<j.length;N++){let W=j[N],Y=y(W);typeof W=="number"||typeof W=="boolean"?(B.__data[0]=W,i.bufferSubData(i.UNIFORM_BUFFER,q+L,B.__data)):W.isMatrix3?(B.__data[0]=W.elements[0],B.__data[1]=W.elements[1],B.__data[2]=W.elements[2],B.__data[3]=0,B.__data[4]=W.elements[3],B.__data[5]=W.elements[4],B.__data[6]=W.elements[5],B.__data[7]=0,B.__data[8]=W.elements[6],B.__data[9]=W.elements[7],B.__data[10]=W.elements[8],B.__data[11]=0):(W.toArray(B.__data,L),L+=Y.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,q,B.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(_,x,w,C){let E=_.value,A=x+"_"+w;if(C[A]===void 0)return typeof E=="number"||typeof E=="boolean"?C[A]=E:C[A]=E.clone(),!0;{let F=C[A];if(typeof E=="number"||typeof E=="boolean"){if(F!==E)return C[A]=E,!0}else if(F.equals(E)===!1)return F.copy(E),!0}return!1}function g(_){let x=_.uniforms,w=0,C=16;for(let A=0,F=x.length;A<F;A++){let v=Array.isArray(x[A])?x[A]:[x[A]];for(let T=0,B=v.length;T<B;T++){let q=v[T],j=Array.isArray(q.value)?q.value:[q.value];for(let L=0,N=j.length;L<N;L++){let W=j[L],Y=y(W),D=w%C;D!==0&&C-D<Y.boundary&&(w+=C-D),q.__data=new Float32Array(Y.storage/Float32Array.BYTES_PER_ELEMENT),q.__offset=w,w+=Y.storage}}}let E=w%C;return E>0&&(w+=C-E),_.__size=w,_.__cache={},this}function y(_){let x={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(x.boundary=4,x.storage=4):_.isVector2?(x.boundary=8,x.storage=8):_.isVector3||_.isColor?(x.boundary=16,x.storage=12):_.isVector4?(x.boundary=16,x.storage=16):_.isMatrix3?(x.boundary=48,x.storage=48):_.isMatrix4?(x.boundary=64,x.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),x}function m(_){let x=_.target;x.removeEventListener("dispose",m);let w=a.indexOf(x.__bindingPointIndex);a.splice(w,1),i.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function p(){for(let _ in s)i.deleteBuffer(s[_]);a=[],s={},r={}}return{bind:l,update:c,dispose:p}}var io=class{constructor(t={}){let{canvas:e=M2(),context:n=null,depth:s=!0,stencil:r=!0,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1}=t;this.isWebGLRenderer=!0;let d;n!==null?d=n.getContextAttributes().alpha:d=a;let f=new Uint32Array(4),g=new Int32Array(4),y=null,m=null,p=[],_=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ue,this._useLegacyLights=!1,this.toneMapping=Ji,this.toneMappingExposure=1;let x=this,w=!1,C=0,E=0,A=null,F=-1,v=null,T=new ie,B=new ie,q=null,j=new kt(0),L=0,N=e.width,W=e.height,Y=1,D=null,U=null,K=new ie(0,0,N,W),Z=new ie(0,0,N,W),nt=!1,H=new fc,J=!1,ht=!1,pt=null,ut=new be,Et=new lt,Rt=new P,Ct={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function $t(){return A===null?Y:1}let S=n;function st(M,O){for(let $=0;$<M.length;$++){let X=M[$],G=e.getContext(X,O);if(G!==null)return G}return null}try{let M={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${vf}`),e.addEventListener("webglcontextlost",dt,!1),e.addEventListener("webglcontextrestored",I,!1),e.addEventListener("webglcontextcreationerror",mt,!1),S===null){let O=["webgl2","webgl","experimental-webgl"];if(x.isWebGL1Renderer===!0&&O.shift(),S=st(O,M),S===null)throw st(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&S instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),S.getShaderPrecisionFormat===void 0&&(S.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(M){throw console.error("THREE.WebGLRenderer: "+M.message),M}let it,yt,vt,ve,Wt,R,b,V,ot,at,ct,Mt,xt,wt,Dt,Xt,rt,ce,Qt,Ft,At,bt,Gt,le;function Le(){it=new US(S),yt=new RS(S,it,t),it.init(yt),bt=new dT(S,it,yt),vt=new hT(S,it,yt),ve=new NS(S),Wt=new jM,R=new uT(S,it,vt,Wt,yt,bt,ve),b=new PS(x),V=new kS(x),ot=new W2(S,yt),Gt=new ES(S,it,ot,yt),at=new DS(S,ot,ve,Gt),ct=new zS(S,at,ot,ve),Qt=new HS(S,yt,R),Xt=new CS(Wt),Mt=new JM(x,b,V,it,yt,Gt,Xt),xt=new pT(x,Wt),wt=new tT,Dt=new aT(it,yt),ce=new TS(x,b,V,vt,ct,d,l),rt=new cT(x,ct,yt),le=new mT(S,ve,yt,vt),Ft=new AS(S,it,ve,yt),At=new OS(S,it,ve,yt),ve.programs=Mt.programs,x.capabilities=yt,x.extensions=it,x.properties=Wt,x.renderLists=wt,x.shadowMap=rt,x.state=vt,x.info=ve}Le();let Kt=new Jd(x,S);this.xr=Kt,this.getContext=function(){return S},this.getContextAttributes=function(){return S.getContextAttributes()},this.forceContextLoss=function(){let M=it.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){let M=it.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return Y},this.setPixelRatio=function(M){M!==void 0&&(Y=M,this.setSize(N,W,!1))},this.getSize=function(M){return M.set(N,W)},this.setSize=function(M,O,$=!0){if(Kt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}N=M,W=O,e.width=Math.floor(M*Y),e.height=Math.floor(O*Y),$===!0&&(e.style.width=M+"px",e.style.height=O+"px"),this.setViewport(0,0,M,O)},this.getDrawingBufferSize=function(M){return M.set(N*Y,W*Y).floor()},this.setDrawingBufferSize=function(M,O,$){N=M,W=O,Y=$,e.width=Math.floor(M*$),e.height=Math.floor(O*$),this.setViewport(0,0,M,O)},this.getCurrentViewport=function(M){return M.copy(T)},this.getViewport=function(M){return M.copy(K)},this.setViewport=function(M,O,$,X){M.isVector4?K.set(M.x,M.y,M.z,M.w):K.set(M,O,$,X),vt.viewport(T.copy(K).multiplyScalar(Y).floor())},this.getScissor=function(M){return M.copy(Z)},this.setScissor=function(M,O,$,X){M.isVector4?Z.set(M.x,M.y,M.z,M.w):Z.set(M,O,$,X),vt.scissor(B.copy(Z).multiplyScalar(Y).floor())},this.getScissorTest=function(){return nt},this.setScissorTest=function(M){vt.setScissorTest(nt=M)},this.setOpaqueSort=function(M){D=M},this.setTransparentSort=function(M){U=M},this.getClearColor=function(M){return M.copy(ce.getClearColor())},this.setClearColor=function(){ce.setClearColor.apply(ce,arguments)},this.getClearAlpha=function(){return ce.getClearAlpha()},this.setClearAlpha=function(){ce.setClearAlpha.apply(ce,arguments)},this.clear=function(M=!0,O=!0,$=!0){let X=0;if(M){let G=!1;if(A!==null){let _t=A.texture.format;G=_t===O1||_t===D1||_t===U1}if(G){let _t=A.texture.type,Tt=_t===ji||_t===Ki||_t===wf||_t===Ds||_t===L1||_t===k1,Lt=ce.getClearColor(),Nt=ce.getClearAlpha(),qt=Lt.r,Bt=Lt.g,Ht=Lt.b;Tt?(f[0]=qt,f[1]=Bt,f[2]=Ht,f[3]=Nt,S.clearBufferuiv(S.COLOR,0,f)):(g[0]=qt,g[1]=Bt,g[2]=Ht,g[3]=Nt,S.clearBufferiv(S.COLOR,0,g))}else X|=S.COLOR_BUFFER_BIT}O&&(X|=S.DEPTH_BUFFER_BIT),$&&(X|=S.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),S.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",dt,!1),e.removeEventListener("webglcontextrestored",I,!1),e.removeEventListener("webglcontextcreationerror",mt,!1),wt.dispose(),Dt.dispose(),Wt.dispose(),b.dispose(),V.dispose(),ct.dispose(),Gt.dispose(),le.dispose(),Mt.dispose(),Kt.dispose(),Kt.removeEventListener("sessionstart",dn),Kt.removeEventListener("sessionend",ye),pt&&(pt.dispose(),pt=null),fn.stop()};function dt(M){M.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),w=!0}function I(){console.log("THREE.WebGLRenderer: Context Restored."),w=!1;let M=ve.autoReset,O=rt.enabled,$=rt.autoUpdate,X=rt.needsUpdate,G=rt.type;Le(),ve.autoReset=M,rt.enabled=O,rt.autoUpdate=$,rt.needsUpdate=X,rt.type=G}function mt(M){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function gt(M){let O=M.target;O.removeEventListener("dispose",gt),Ot(O)}function Ot(M){It(M),Wt.remove(M)}function It(M){let O=Wt.get(M).programs;O!==void 0&&(O.forEach(function($){Mt.releaseProgram($)}),M.isShaderMaterial&&Mt.releaseShaderCache(M))}this.renderBufferDirect=function(M,O,$,X,G,_t){O===null&&(O=Ct);let Tt=G.isMesh&&G.matrixWorld.determinant()<0,Lt=O_(M,O,$,X,G);vt.setMaterial(X,Tt);let Nt=$.index,qt=1;if(X.wireframe===!0){if(Nt=at.getWireframeAttribute($),Nt===void 0)return;qt=2}let Bt=$.drawRange,Ht=$.attributes.position,Oe=Bt.start*qt,Pn=(Bt.start+Bt.count)*qt;_t!==null&&(Oe=Math.max(Oe,_t.start*qt),Pn=Math.min(Pn,(_t.start+_t.count)*qt)),Nt!==null?(Oe=Math.max(Oe,0),Pn=Math.min(Pn,Nt.count)):Ht!=null&&(Oe=Math.max(Oe,0),Pn=Math.min(Pn,Ht.count));let Ke=Pn-Oe;if(Ke<0||Ke===1/0)return;Gt.setup(G,X,Lt,$,Nt);let mi,Ae=Ft;if(Nt!==null&&(mi=ot.get(Nt),Ae=At,Ae.setIndex(mi)),G.isMesh)X.wireframe===!0?(vt.setLineWidth(X.wireframeLinewidth*$t()),Ae.setMode(S.LINES)):Ae.setMode(S.TRIANGLES);else if(G.isLine){let Yt=X.linewidth;Yt===void 0&&(Yt=1),vt.setLineWidth(Yt*$t()),G.isLineSegments?Ae.setMode(S.LINES):G.isLineLoop?Ae.setMode(S.LINE_LOOP):Ae.setMode(S.LINE_STRIP)}else G.isPoints?Ae.setMode(S.POINTS):G.isSprite&&Ae.setMode(S.TRIANGLES);if(G.isBatchedMesh)Ae.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else if(G.isInstancedMesh)Ae.renderInstances(Oe,Ke,G.count);else if($.isInstancedBufferGeometry){let Yt=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,mu=Math.min($.instanceCount,Yt);Ae.renderInstances(Oe,Ke,mu)}else Ae.render(Oe,Ke)};function me(M,O,$){M.transparent===!0&&M.side===Re&&M.forceSinglePass===!1?(M.side=Tn,M.needsUpdate=!0,Xo(M,O,$),M.side=Qi,M.needsUpdate=!0,Xo(M,O,$),M.side=Re):Xo(M,O,$)}this.compile=function(M,O,$=null){$===null&&($=M),m=Dt.get($),m.init(),_.push(m),$.traverseVisible(function(G){G.isLight&&G.layers.test(O.layers)&&(m.pushLight(G),G.castShadow&&m.pushShadow(G))}),M!==$&&M.traverseVisible(function(G){G.isLight&&G.layers.test(O.layers)&&(m.pushLight(G),G.castShadow&&m.pushShadow(G))}),m.setupLights(x._useLegacyLights);let X=new Set;return M.traverse(function(G){let _t=G.material;if(_t)if(Array.isArray(_t))for(let Tt=0;Tt<_t.length;Tt++){let Lt=_t[Tt];me(Lt,$,G),X.add(Lt)}else me(_t,$,G),X.add(_t)}),_.pop(),m=null,X},this.compileAsync=function(M,O,$=null){let X=this.compile(M,O,$);return new Promise(G=>{function _t(){if(X.forEach(function(Tt){Wt.get(Tt).currentProgram.isReady()&&X.delete(Tt)}),X.size===0){G(M);return}setTimeout(_t,10)}it.get("KHR_parallel_shader_compile")!==null?_t():setTimeout(_t,10)})};let ge=null;function qe(M){ge&&ge(M)}function dn(){fn.stop()}function ye(){fn.start()}let fn=new W1;fn.setAnimationLoop(qe),typeof self<"u"&&fn.setContext(self),this.setAnimationLoop=function(M){ge=M,Kt.setAnimationLoop(M),M===null?fn.stop():fn.start()},Kt.addEventListener("sessionstart",dn),Kt.addEventListener("sessionend",ye),this.render=function(M,O){if(O!==void 0&&O.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(w===!0)return;M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),Kt.enabled===!0&&Kt.isPresenting===!0&&(Kt.cameraAutoUpdate===!0&&Kt.updateCamera(O),O=Kt.getCamera()),M.isScene===!0&&M.onBeforeRender(x,M,O,A),m=Dt.get(M,_.length),m.init(),_.push(m),ut.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),H.setFromProjectionMatrix(ut),ht=this.localClippingEnabled,J=Xt.init(this.clippingPlanes,ht),y=wt.get(M,p.length),y.init(),p.push(y),Qn(M,O,0,x.sortObjects),y.finish(),x.sortObjects===!0&&y.sort(D,U),this.info.render.frame++,J===!0&&Xt.beginShadows();let $=m.state.shadowsArray;if(rt.render($,M,O),J===!0&&Xt.endShadows(),this.info.autoReset===!0&&this.info.reset(),ce.render(y,M),m.setupLights(x._useLegacyLights),O.isArrayCamera){let X=O.cameras;for(let G=0,_t=X.length;G<_t;G++){let Tt=X[G];Zp(y,M,Tt,Tt.viewport)}}else Zp(y,M,O);A!==null&&(R.updateMultisampleRenderTarget(A),R.updateRenderTargetMipmap(A)),M.isScene===!0&&M.onAfterRender(x,M,O),Gt.resetDefaultState(),F=-1,v=null,_.pop(),_.length>0?m=_[_.length-1]:m=null,p.pop(),p.length>0?y=p[p.length-1]:y=null};function Qn(M,O,$,X){if(M.visible===!1)return;if(M.layers.test(O.layers)){if(M.isGroup)$=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(O);else if(M.isLight)m.pushLight(M),M.castShadow&&m.pushShadow(M);else if(M.isSprite){if(!M.frustumCulled||H.intersectsSprite(M)){X&&Rt.setFromMatrixPosition(M.matrixWorld).applyMatrix4(ut);let Tt=ct.update(M),Lt=M.material;Lt.visible&&y.push(M,Tt,Lt,$,Rt.z,null)}}else if((M.isMesh||M.isLine||M.isPoints)&&(!M.frustumCulled||H.intersectsObject(M))){let Tt=ct.update(M),Lt=M.material;if(X&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),Rt.copy(M.boundingSphere.center)):(Tt.boundingSphere===null&&Tt.computeBoundingSphere(),Rt.copy(Tt.boundingSphere.center)),Rt.applyMatrix4(M.matrixWorld).applyMatrix4(ut)),Array.isArray(Lt)){let Nt=Tt.groups;for(let qt=0,Bt=Nt.length;qt<Bt;qt++){let Ht=Nt[qt],Oe=Lt[Ht.materialIndex];Oe&&Oe.visible&&y.push(M,Tt,Oe,$,Rt.z,Ht)}}else Lt.visible&&y.push(M,Tt,Lt,$,Rt.z,null)}}let _t=M.children;for(let Tt=0,Lt=_t.length;Tt<Lt;Tt++)Qn(_t[Tt],O,$,X)}function Zp(M,O,$,X){let G=M.opaque,_t=M.transmissive,Tt=M.transparent;m.setupLightsView($),J===!0&&Xt.setGlobalState(x.clippingPlanes,$),_t.length>0&&D_(G,_t,O,$),X&&vt.viewport(T.copy(X)),G.length>0&&Wo(G,O,$),_t.length>0&&Wo(_t,O,$),Tt.length>0&&Wo(Tt,O,$),vt.buffers.depth.setTest(!0),vt.buffers.depth.setMask(!0),vt.buffers.color.setMask(!0),vt.setPolygonOffset(!1)}function D_(M,O,$,X){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;let _t=yt.isWebGL2;pt===null&&(pt=new Ti(1,1,{generateMipmaps:!0,type:it.has("EXT_color_buffer_half_float")?Qa:ji,minFilter:Fs,samples:_t?4:0})),x.getDrawingBufferSize(Et),_t?pt.setSize(Et.x,Et.y):pt.setSize(Od(Et.x),Od(Et.y));let Tt=x.getRenderTarget();x.setRenderTarget(pt),x.getClearColor(j),L=x.getClearAlpha(),L<1&&x.setClearColor(16777215,.5),x.clear();let Lt=x.toneMapping;x.toneMapping=Ji,Wo(M,$,X),R.updateMultisampleRenderTarget(pt),R.updateRenderTargetMipmap(pt);let Nt=!1;for(let qt=0,Bt=O.length;qt<Bt;qt++){let Ht=O[qt],Oe=Ht.object,Pn=Ht.geometry,Ke=Ht.material,mi=Ht.group;if(Ke.side===Re&&Oe.layers.test(X.layers)){let Ae=Ke.side;Ke.side=Tn,Ke.needsUpdate=!0,Jp(Oe,$,X,Pn,Ke,mi),Ke.side=Ae,Ke.needsUpdate=!0,Nt=!0}}Nt===!0&&(R.updateMultisampleRenderTarget(pt),R.updateRenderTargetMipmap(pt)),x.setRenderTarget(Tt),x.setClearColor(j,L),x.toneMapping=Lt}function Wo(M,O,$){let X=O.isScene===!0?O.overrideMaterial:null;for(let G=0,_t=M.length;G<_t;G++){let Tt=M[G],Lt=Tt.object,Nt=Tt.geometry,qt=X===null?Tt.material:X,Bt=Tt.group;Lt.layers.test($.layers)&&Jp(Lt,O,$,Nt,qt,Bt)}}function Jp(M,O,$,X,G,_t){M.onBeforeRender(x,O,$,X,G,_t),M.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),G.onBeforeRender(x,O,$,X,M,_t),G.transparent===!0&&G.side===Re&&G.forceSinglePass===!1?(G.side=Tn,G.needsUpdate=!0,x.renderBufferDirect($,O,X,G,M,_t),G.side=Qi,G.needsUpdate=!0,x.renderBufferDirect($,O,X,G,M,_t),G.side=Re):x.renderBufferDirect($,O,X,G,M,_t),M.onAfterRender(x,O,$,X,G,_t)}function Xo(M,O,$){O.isScene!==!0&&(O=Ct);let X=Wt.get(M),G=m.state.lights,_t=m.state.shadowsArray,Tt=G.state.version,Lt=Mt.getParameters(M,G.state,_t,O,$),Nt=Mt.getProgramCacheKey(Lt),qt=X.programs;X.environment=M.isMeshStandardMaterial?O.environment:null,X.fog=O.fog,X.envMap=(M.isMeshStandardMaterial?V:b).get(M.envMap||X.environment),qt===void 0&&(M.addEventListener("dispose",gt),qt=new Map,X.programs=qt);let Bt=qt.get(Nt);if(Bt!==void 0){if(X.currentProgram===Bt&&X.lightsStateVersion===Tt)return Qp(M,Lt),Bt}else Lt.uniforms=Mt.getUniforms(M),M.onBuild($,Lt,x),M.onBeforeCompile(Lt,x),Bt=Mt.acquireProgram(Lt,Nt),qt.set(Nt,Bt),X.uniforms=Lt.uniforms;let Ht=X.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(Ht.clippingPlanes=Xt.uniform),Qp(M,Lt),X.needsLights=F_(M),X.lightsStateVersion=Tt,X.needsLights&&(Ht.ambientLightColor.value=G.state.ambient,Ht.lightProbe.value=G.state.probe,Ht.directionalLights.value=G.state.directional,Ht.directionalLightShadows.value=G.state.directionalShadow,Ht.spotLights.value=G.state.spot,Ht.spotLightShadows.value=G.state.spotShadow,Ht.rectAreaLights.value=G.state.rectArea,Ht.ltc_1.value=G.state.rectAreaLTC1,Ht.ltc_2.value=G.state.rectAreaLTC2,Ht.pointLights.value=G.state.point,Ht.pointLightShadows.value=G.state.pointShadow,Ht.hemisphereLights.value=G.state.hemi,Ht.directionalShadowMap.value=G.state.directionalShadowMap,Ht.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Ht.spotShadowMap.value=G.state.spotShadowMap,Ht.spotLightMatrix.value=G.state.spotLightMatrix,Ht.spotLightMap.value=G.state.spotLightMap,Ht.pointShadowMap.value=G.state.pointShadowMap,Ht.pointShadowMatrix.value=G.state.pointShadowMatrix),X.currentProgram=Bt,X.uniformsList=null,Bt}function jp(M){if(M.uniformsList===null){let O=M.currentProgram.getUniforms();M.uniformsList=$r.seqWithValue(O.seq,M.uniforms)}return M.uniformsList}function Qp(M,O){let $=Wt.get(M);$.outputColorSpace=O.outputColorSpace,$.batching=O.batching,$.instancing=O.instancing,$.instancingColor=O.instancingColor,$.skinning=O.skinning,$.morphTargets=O.morphTargets,$.morphNormals=O.morphNormals,$.morphColors=O.morphColors,$.morphTargetsCount=O.morphTargetsCount,$.numClippingPlanes=O.numClippingPlanes,$.numIntersection=O.numClipIntersection,$.vertexAlphas=O.vertexAlphas,$.vertexTangents=O.vertexTangents,$.toneMapping=O.toneMapping}function O_(M,O,$,X,G){O.isScene!==!0&&(O=Ct),R.resetTextureUnits();let _t=O.fog,Tt=X.isMeshStandardMaterial?O.environment:null,Lt=A===null?x.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Te,Nt=(X.isMeshStandardMaterial?V:b).get(X.envMap||Tt),qt=X.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,Bt=!!$.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Ht=!!$.morphAttributes.position,Oe=!!$.morphAttributes.normal,Pn=!!$.morphAttributes.color,Ke=Ji;X.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Ke=x.toneMapping);let mi=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,Ae=mi!==void 0?mi.length:0,Yt=Wt.get(X),mu=m.state.lights;if(J===!0&&(ht===!0||M!==v)){let Nn=M===v&&X.id===F;Xt.setState(X,M,Nn)}let ke=!1;X.version===Yt.__version?(Yt.needsLights&&Yt.lightsStateVersion!==mu.state.version||Yt.outputColorSpace!==Lt||G.isBatchedMesh&&Yt.batching===!1||!G.isBatchedMesh&&Yt.batching===!0||G.isInstancedMesh&&Yt.instancing===!1||!G.isInstancedMesh&&Yt.instancing===!0||G.isSkinnedMesh&&Yt.skinning===!1||!G.isSkinnedMesh&&Yt.skinning===!0||G.isInstancedMesh&&Yt.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&Yt.instancingColor===!1&&G.instanceColor!==null||Yt.envMap!==Nt||X.fog===!0&&Yt.fog!==_t||Yt.numClippingPlanes!==void 0&&(Yt.numClippingPlanes!==Xt.numPlanes||Yt.numIntersection!==Xt.numIntersection)||Yt.vertexAlphas!==qt||Yt.vertexTangents!==Bt||Yt.morphTargets!==Ht||Yt.morphNormals!==Oe||Yt.morphColors!==Pn||Yt.toneMapping!==Ke||yt.isWebGL2===!0&&Yt.morphTargetsCount!==Ae)&&(ke=!0):(ke=!0,Yt.__version=X.version);let _s=Yt.currentProgram;ke===!0&&(_s=Xo(X,O,G));let t0=!1,Ta=!1,gu=!1,sn=_s.getUniforms(),vs=Yt.uniforms;if(vt.useProgram(_s.program)&&(t0=!0,Ta=!0,gu=!0),X.id!==F&&(F=X.id,Ta=!0),t0||v!==M){sn.setValue(S,"projectionMatrix",M.projectionMatrix),sn.setValue(S,"viewMatrix",M.matrixWorldInverse);let Nn=sn.map.cameraPosition;Nn!==void 0&&Nn.setValue(S,Rt.setFromMatrixPosition(M.matrixWorld)),yt.logarithmicDepthBuffer&&sn.setValue(S,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&sn.setValue(S,"isOrthographic",M.isOrthographicCamera===!0),v!==M&&(v=M,Ta=!0,gu=!0)}if(G.isSkinnedMesh){sn.setOptional(S,G,"bindMatrix"),sn.setOptional(S,G,"bindMatrixInverse");let Nn=G.skeleton;Nn&&(yt.floatVertexTextures?(Nn.boneTexture===null&&Nn.computeBoneTexture(),sn.setValue(S,"boneTexture",Nn.boneTexture,R)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}G.isBatchedMesh&&(sn.setOptional(S,G,"batchingTexture"),sn.setValue(S,"batchingTexture",G._matricesTexture,R));let yu=$.morphAttributes;if((yu.position!==void 0||yu.normal!==void 0||yu.color!==void 0&&yt.isWebGL2===!0)&&Qt.update(G,$,_s),(Ta||Yt.receiveShadow!==G.receiveShadow)&&(Yt.receiveShadow=G.receiveShadow,sn.setValue(S,"receiveShadow",G.receiveShadow)),X.isMeshGouraudMaterial&&X.envMap!==null&&(vs.envMap.value=Nt,vs.flipEnvMap.value=Nt.isCubeTexture&&Nt.isRenderTargetTexture===!1?-1:1),Ta&&(sn.setValue(S,"toneMappingExposure",x.toneMappingExposure),Yt.needsLights&&N_(vs,gu),_t&&X.fog===!0&&xt.refreshFogUniforms(vs,_t),xt.refreshMaterialUniforms(vs,X,Y,W,pt),$r.upload(S,jp(Yt),vs,R)),X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&($r.upload(S,jp(Yt),vs,R),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&sn.setValue(S,"center",G.center),sn.setValue(S,"modelViewMatrix",G.modelViewMatrix),sn.setValue(S,"normalMatrix",G.normalMatrix),sn.setValue(S,"modelMatrix",G.matrixWorld),X.isShaderMaterial||X.isRawShaderMaterial){let Nn=X.uniformsGroups;for(let xu=0,B_=Nn.length;xu<B_;xu++)if(yt.isWebGL2){let e0=Nn[xu];le.update(e0,_s),le.bind(e0,_s)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return _s}function N_(M,O){M.ambientLightColor.needsUpdate=O,M.lightProbe.needsUpdate=O,M.directionalLights.needsUpdate=O,M.directionalLightShadows.needsUpdate=O,M.pointLights.needsUpdate=O,M.pointLightShadows.needsUpdate=O,M.spotLights.needsUpdate=O,M.spotLightShadows.needsUpdate=O,M.rectAreaLights.needsUpdate=O,M.hemisphereLights.needsUpdate=O}function F_(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(M,O,$){Wt.get(M.texture).__webglTexture=O,Wt.get(M.depthTexture).__webglTexture=$;let X=Wt.get(M);X.__hasExternalTextures=!0,X.__hasExternalTextures&&(X.__autoAllocateDepthBuffer=$===void 0,X.__autoAllocateDepthBuffer||it.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),X.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(M,O){let $=Wt.get(M);$.__webglFramebuffer=O,$.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(M,O=0,$=0){A=M,C=O,E=$;let X=!0,G=null,_t=!1,Tt=!1;if(M){let Nt=Wt.get(M);Nt.__useDefaultFramebuffer!==void 0?(vt.bindFramebuffer(S.FRAMEBUFFER,null),X=!1):Nt.__webglFramebuffer===void 0?R.setupRenderTarget(M):Nt.__hasExternalTextures&&R.rebindTextures(M,Wt.get(M.texture).__webglTexture,Wt.get(M.depthTexture).__webglTexture);let qt=M.texture;(qt.isData3DTexture||qt.isDataArrayTexture||qt.isCompressedArrayTexture)&&(Tt=!0);let Bt=Wt.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(Bt[O])?G=Bt[O][$]:G=Bt[O],_t=!0):yt.isWebGL2&&M.samples>0&&R.useMultisampledRTT(M)===!1?G=Wt.get(M).__webglMultisampledFramebuffer:Array.isArray(Bt)?G=Bt[$]:G=Bt,T.copy(M.viewport),B.copy(M.scissor),q=M.scissorTest}else T.copy(K).multiplyScalar(Y).floor(),B.copy(Z).multiplyScalar(Y).floor(),q=nt;if(vt.bindFramebuffer(S.FRAMEBUFFER,G)&&yt.drawBuffers&&X&&vt.drawBuffers(M,G),vt.viewport(T),vt.scissor(B),vt.setScissorTest(q),_t){let Nt=Wt.get(M.texture);S.framebufferTexture2D(S.FRAMEBUFFER,S.COLOR_ATTACHMENT0,S.TEXTURE_CUBE_MAP_POSITIVE_X+O,Nt.__webglTexture,$)}else if(Tt){let Nt=Wt.get(M.texture),qt=O||0;S.framebufferTextureLayer(S.FRAMEBUFFER,S.COLOR_ATTACHMENT0,Nt.__webglTexture,$||0,qt)}F=-1},this.readRenderTargetPixels=function(M,O,$,X,G,_t,Tt){if(!(M&&M.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Lt=Wt.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Tt!==void 0&&(Lt=Lt[Tt]),Lt){vt.bindFramebuffer(S.FRAMEBUFFER,Lt);try{let Nt=M.texture,qt=Nt.format,Bt=Nt.type;if(qt!==Yn&&bt.convert(qt)!==S.getParameter(S.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}let Ht=Bt===Qa&&(it.has("EXT_color_buffer_half_float")||yt.isWebGL2&&it.has("EXT_color_buffer_float"));if(Bt!==ji&&bt.convert(Bt)!==S.getParameter(S.IMPLEMENTATION_COLOR_READ_TYPE)&&!(Bt===Yi&&(yt.isWebGL2||it.has("OES_texture_float")||it.has("WEBGL_color_buffer_float")))&&!Ht){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=M.width-X&&$>=0&&$<=M.height-G&&S.readPixels(O,$,X,G,bt.convert(qt),bt.convert(Bt),_t)}finally{let Nt=A!==null?Wt.get(A).__webglFramebuffer:null;vt.bindFramebuffer(S.FRAMEBUFFER,Nt)}}},this.copyFramebufferToTexture=function(M,O,$=0){let X=Math.pow(2,-$),G=Math.floor(O.image.width*X),_t=Math.floor(O.image.height*X);R.setTexture2D(O,0),S.copyTexSubImage2D(S.TEXTURE_2D,$,0,0,M.x,M.y,G,_t),vt.unbindTexture()},this.copyTextureToTexture=function(M,O,$,X=0){let G=O.image.width,_t=O.image.height,Tt=bt.convert($.format),Lt=bt.convert($.type);R.setTexture2D($,0),S.pixelStorei(S.UNPACK_FLIP_Y_WEBGL,$.flipY),S.pixelStorei(S.UNPACK_PREMULTIPLY_ALPHA_WEBGL,$.premultiplyAlpha),S.pixelStorei(S.UNPACK_ALIGNMENT,$.unpackAlignment),O.isDataTexture?S.texSubImage2D(S.TEXTURE_2D,X,M.x,M.y,G,_t,Tt,Lt,O.image.data):O.isCompressedTexture?S.compressedTexSubImage2D(S.TEXTURE_2D,X,M.x,M.y,O.mipmaps[0].width,O.mipmaps[0].height,Tt,O.mipmaps[0].data):S.texSubImage2D(S.TEXTURE_2D,X,M.x,M.y,Tt,Lt,O.image),X===0&&$.generateMipmaps&&S.generateMipmap(S.TEXTURE_2D),vt.unbindTexture()},this.copyTextureToTexture3D=function(M,O,$,X,G=0){if(x.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}let _t=M.max.x-M.min.x+1,Tt=M.max.y-M.min.y+1,Lt=M.max.z-M.min.z+1,Nt=bt.convert(X.format),qt=bt.convert(X.type),Bt;if(X.isData3DTexture)R.setTexture3D(X,0),Bt=S.TEXTURE_3D;else if(X.isDataArrayTexture||X.isCompressedArrayTexture)R.setTexture2DArray(X,0),Bt=S.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}S.pixelStorei(S.UNPACK_FLIP_Y_WEBGL,X.flipY),S.pixelStorei(S.UNPACK_PREMULTIPLY_ALPHA_WEBGL,X.premultiplyAlpha),S.pixelStorei(S.UNPACK_ALIGNMENT,X.unpackAlignment);let Ht=S.getParameter(S.UNPACK_ROW_LENGTH),Oe=S.getParameter(S.UNPACK_IMAGE_HEIGHT),Pn=S.getParameter(S.UNPACK_SKIP_PIXELS),Ke=S.getParameter(S.UNPACK_SKIP_ROWS),mi=S.getParameter(S.UNPACK_SKIP_IMAGES),Ae=$.isCompressedTexture?$.mipmaps[G]:$.image;S.pixelStorei(S.UNPACK_ROW_LENGTH,Ae.width),S.pixelStorei(S.UNPACK_IMAGE_HEIGHT,Ae.height),S.pixelStorei(S.UNPACK_SKIP_PIXELS,M.min.x),S.pixelStorei(S.UNPACK_SKIP_ROWS,M.min.y),S.pixelStorei(S.UNPACK_SKIP_IMAGES,M.min.z),$.isDataTexture||$.isData3DTexture?S.texSubImage3D(Bt,G,O.x,O.y,O.z,_t,Tt,Lt,Nt,qt,Ae.data):$.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),S.compressedTexSubImage3D(Bt,G,O.x,O.y,O.z,_t,Tt,Lt,Nt,Ae.data)):S.texSubImage3D(Bt,G,O.x,O.y,O.z,_t,Tt,Lt,Nt,qt,Ae),S.pixelStorei(S.UNPACK_ROW_LENGTH,Ht),S.pixelStorei(S.UNPACK_IMAGE_HEIGHT,Oe),S.pixelStorei(S.UNPACK_SKIP_PIXELS,Pn),S.pixelStorei(S.UNPACK_SKIP_ROWS,Ke),S.pixelStorei(S.UNPACK_SKIP_IMAGES,mi),G===0&&X.generateMipmaps&&S.generateMipmap(Bt),vt.unbindTexture()},this.initTexture=function(M){M.isCubeTexture?R.setTextureCube(M,0):M.isData3DTexture?R.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?R.setTexture2DArray(M,0):R.setTexture2D(M,0),vt.unbindTexture()},this.resetState=function(){C=0,E=0,A=null,vt.reset(),Gt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Si}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=t===bf?"display-p3":"srgb",e.unpackColorSpace=he.workingColorSpace===Mc?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===Ue?Ns:F1}set outputEncoding(t){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=t===Ns?Ue:Te}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(t){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=t}},jd=class extends io{};jd.prototype.isWebGL1Renderer=!0;var gc=class extends Hn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e}},Qd=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=kd,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.version=0,this.uuid=Mi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.InterleavedBuffer: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Mi()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Mi()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},mn=new P,yc=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)mn.fromBufferAttribute(this,e),mn.applyMatrix4(t),this.setXYZ(e,mn.x,mn.y,mn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)mn.fromBufferAttribute(this,e),mn.applyNormalMatrix(t),this.setXYZ(e,mn.x,mn.y,mn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)mn.fromBufferAttribute(this,e),mn.transformDirection(t),this.setXYZ(e,mn.x,mn.y,mn.z);return this}setX(t,e){return this.normalized&&(e=fe(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=fe(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=fe(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=fe(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=bi(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=bi(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=bi(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=bi(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array),s=fe(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array),s=fe(s,this.array),r=fe(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new En(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},so=class extends Bs{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new kt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Ur,Va=new P,Dr=new P,Or=new P,Nr=new lt,$a=new lt,J1=new be,zl=new P,Wa=new P,Gl=new P,x1=new lt,Sd=new lt,_1=new lt,xc=class extends Hn{constructor(t=new so){if(super(),this.isSprite=!0,this.type="Sprite",Ur===void 0){Ur=new ln;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Qd(e,5);Ur.setIndex([0,1,2,0,2,3]),Ur.setAttribute("position",new yc(n,3,0,!1)),Ur.setAttribute("uv",new yc(n,2,3,!1))}this.geometry=Ur,this.material=t,this.center=new lt(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Dr.setFromMatrixScale(this.matrixWorld),J1.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Or.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Dr.multiplyScalar(-Or.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;Vl(zl.set(-.5,-.5,0),Or,a,Dr,s,r),Vl(Wa.set(.5,-.5,0),Or,a,Dr,s,r),Vl(Gl.set(.5,.5,0),Or,a,Dr,s,r),x1.set(0,0),Sd.set(1,0),_1.set(1,1);let o=t.ray.intersectTriangle(zl,Wa,Gl,!1,Va);if(o===null&&(Vl(Wa.set(-.5,.5,0),Or,a,Dr,s,r),Sd.set(0,1),o=t.ray.intersectTriangle(zl,Gl,Wa,!1,Va),o===null))return;let l=t.ray.origin.distanceTo(Va);l<t.near||l>t.far||e.push({distance:l,point:Va.clone(),uv:Us.getInterpolation(Va,zl,Wa,Gl,x1,Sd,_1,new lt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function Vl(i,t,e,n,s,r){Nr.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?($a.x=r*Nr.x-s*Nr.y,$a.y=s*Nr.x+r*Nr.y):$a.copy(Nr),i.copy(t),i.x+=$a.x,i.y+=$a.y,i.applyMatrix4(J1)}var Se=class extends En{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Fr=new be,v1=new be,$l=[],w1=new Ei,gT=new be,Xa=new Jt,qa=new Ai,Yr=class extends Jt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Se(new Float32Array(n*16),16),this.instanceColor=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,gT)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Ei),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Fr),w1.copy(t.boundingBox).applyMatrix4(Fr),this.boundingBox.union(w1)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ai),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Fr),qa.copy(t.boundingSphere).applyMatrix4(Fr),this.boundingSphere.union(qa)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}raycast(t,e){let n=this.matrixWorld,s=this.count;if(Xa.geometry=this.geometry,Xa.material=this.material,Xa.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),qa.copy(this.boundingSphere),qa.applyMatrix4(n),t.ray.intersectsSphere(qa)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Fr),v1.multiplyMatrices(n,Fr),Xa.matrixWorld=v1,Xa.raycast(t,$l);for(let a=0,o=$l.length;a<o;a++){let l=$l[a];l.instanceId=r,l.object=this,e.push(l)}$l.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Se(new Float32Array(this.instanceMatrix.count*3),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}};var Ci=class extends An{constructor(t,e,n,s,r,a,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},zn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let n=this.getLengths(),s=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let h=n[s],d=n[s+1]-h,f=(a-h)/d;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new lt:new P);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){let n=new P,s=[],r=[],a=[],o=new P,l=new be;for(let f=0;f<=t;f++){let g=f/t;s[f]=this.getTangentAt(g,new P)}r[0]=new P,a[0]=new P;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();let g=Math.acos(on(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,g))}a[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(on(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],f*g)),a[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},ro=class extends zn{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e){let n=e||new lt,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},tf=class extends ro{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Mf(){let i=0,t=0,e=0,n=0;function s(r,a,o,l){i=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,s(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return i+t*r+e*a+n*o}}}var Wl=new P,Md=new Mf,Td=new Mf,Ed=new Mf,ef=class extends zn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new P){let n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(Wl.subVectors(s[0],s[1]).add(s[0]),c=Wl);let u=s[o%r],d=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Wl.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Wl),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(u),f),y=Math.pow(u.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(h),f);y<1e-4&&(y=1),g<1e-4&&(g=y),m<1e-4&&(m=y),Md.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,g,y,m),Td.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,g,y,m),Ed.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,g,y,m)}else this.curveType==="catmullrom"&&(Md.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Td.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),Ed.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(Md.calc(l),Td.calc(l),Ed.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new P().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function b1(i,t,e,n,s){let r=(n-t)*.5,a=(s-e)*.5,o=i*i,l=i*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*i+e}function yT(i,t){let e=1-i;return e*e*t}function xT(i,t){return 2*(1-i)*i*t}function _T(i,t){return i*i*t}function Za(i,t,e,n){return yT(i,t)+xT(i,e)+_T(i,n)}function vT(i,t){let e=1-i;return e*e*e*t}function wT(i,t){let e=1-i;return 3*e*e*i*t}function bT(i,t){return 3*(1-i)*i*i*t}function ST(i,t){return i*i*i*t}function Ja(i,t,e,n,s){return vT(i,t)+wT(i,e)+bT(i,n)+ST(i,s)}var _c=class extends zn{constructor(t=new lt,e=new lt,n=new lt,s=new lt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new lt){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ja(t,s.x,r.x,a.x,o.x),Ja(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},nf=class extends zn{constructor(t=new P,e=new P,n=new P,s=new P){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new P){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ja(t,s.x,r.x,a.x,o.x),Ja(t,s.y,r.y,a.y,o.y),Ja(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},vc=class extends zn{constructor(t=new lt,e=new lt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new lt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new lt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},sf=class extends zn{constructor(t=new P,e=new P){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new P){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new P){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},wc=class extends zn{constructor(t=new lt,e=new lt,n=new lt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new lt){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Za(t,s.x,r.x,a.x),Za(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},rf=class extends zn{constructor(t=new P,e=new P,n=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new P){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Za(t,s.x,r.x,a.x),Za(t,s.y,r.y,a.y),Za(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},bc=class extends zn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new lt){let n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(b1(o,l.x,c.x,h.x,u.x),b1(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new lt().fromArray(s))}return this}},S1=Object.freeze({__proto__:null,ArcCurve:tf,CatmullRomCurve3:ef,CubicBezierCurve:_c,CubicBezierCurve3:nf,EllipseCurve:ro,LineCurve:vc,LineCurve3:sf,QuadraticBezierCurve:wc,QuadraticBezierCurve3:rf,SplineCurve:bc}),af=class extends zn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new S1[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new S1[s.type]().fromJSON(s))}return this}},ns=class extends af{constructor(t){super(),this.type="Path",this.currentPoint=new lt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new vc(this.currentPoint.clone(),new lt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new wc(this.currentPoint.clone(),new lt(t,e),new lt(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,a){let o=new _c(this.currentPoint.clone(),new lt(t,e),new lt(n,s),new lt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new bc(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,s,r,a),this}absarc(t,e,n,s,r,a){return this.absellipse(t,e,n,n,s,r,a),this}ellipse(t,e,n,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,r,a,o,l),this}absellipse(t,e,n,s,r,a,o,l){let c=new ro(t,e,n,s,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}};var Hs=class extends ns{constructor(t){super(t),this.uuid=Mi(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new ns().fromJSON(s))}return this}},MT={triangulate:function(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=j1(i,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c,h,u,d,f;if(n&&(r=CT(i,t,r,e)),i.length>80*e){o=c=i[0],l=h=i[1];for(let g=e;g<s;g+=e)u=i[g],d=i[g+1],u<o&&(o=u),d<l&&(l=d),u>c&&(c=u),d>h&&(h=d);f=Math.max(c-o,h-l),f=f!==0?32767/f:0}return ao(r,a,e,o,l,f,0),a}};function j1(i,t,e,n,s){let r,a;if(s===HT(i,t,e,n)>0)for(r=t;r<e;r+=n)a=M1(r,i[r],i[r+1],a);else for(r=e-n;r>=t;r-=n)a=M1(r,i[r],i[r+1],a);return a&&Ec(a,a.next)&&(lo(a),a=a.next),a}function zs(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Ec(e,e.next)||Ce(e.prev,e,e.next)===0)){if(lo(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function ao(i,t,e,n,s,r,a){if(!i)return;!a&&r&&UT(i,n,s,r);let o=i,l,c;for(;i.prev!==i.next;){if(l=i.prev,c=i.next,r?ET(i,n,s,r):TT(i)){t.push(l.i/e|0),t.push(i.i/e|0),t.push(c.i/e|0),lo(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=AT(zs(i),t,e),ao(i,t,e,n,s,r,2)):a===2&&RT(i,t,e,n,s,r):ao(zs(i),t,e,n,s,r,1);break}}}function TT(i){let t=i.prev,e=i,n=i.next;if(Ce(t,e,n)>=0)return!1;let s=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=s<r?s<a?s:a:r<a?r:a,u=o<l?o<c?o:c:l<c?l:c,d=s>r?s>a?s:a:r>a?r:a,f=o>l?o>c?o:c:l>c?l:c,g=n.next;for(;g!==t;){if(g.x>=h&&g.x<=d&&g.y>=u&&g.y<=f&&zr(s,o,r,l,a,c,g.x,g.y)&&Ce(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function ET(i,t,e,n){let s=i.prev,r=i,a=i.next;if(Ce(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,d=a.y,f=o<l?o<c?o:c:l<c?l:c,g=h<u?h<d?h:d:u<d?u:d,y=o>l?o>c?o:c:l>c?l:c,m=h>u?h>d?h:d:u>d?u:d,p=of(f,g,t,e,n),_=of(y,m,t,e,n),x=i.prevZ,w=i.nextZ;for(;x&&x.z>=p&&w&&w.z<=_;){if(x.x>=f&&x.x<=y&&x.y>=g&&x.y<=m&&x!==s&&x!==a&&zr(o,h,l,u,c,d,x.x,x.y)&&Ce(x.prev,x,x.next)>=0||(x=x.prevZ,w.x>=f&&w.x<=y&&w.y>=g&&w.y<=m&&w!==s&&w!==a&&zr(o,h,l,u,c,d,w.x,w.y)&&Ce(w.prev,w,w.next)>=0))return!1;w=w.nextZ}for(;x&&x.z>=p;){if(x.x>=f&&x.x<=y&&x.y>=g&&x.y<=m&&x!==s&&x!==a&&zr(o,h,l,u,c,d,x.x,x.y)&&Ce(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;w&&w.z<=_;){if(w.x>=f&&w.x<=y&&w.y>=g&&w.y<=m&&w!==s&&w!==a&&zr(o,h,l,u,c,d,w.x,w.y)&&Ce(w.prev,w,w.next)>=0)return!1;w=w.nextZ}return!0}function AT(i,t,e){let n=i;do{let s=n.prev,r=n.next.next;!Ec(s,r)&&Q1(s,n,n.next,r)&&oo(s,r)&&oo(r,s)&&(t.push(s.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),lo(n),lo(n.next),n=i=r),n=n.next}while(n!==i);return zs(n)}function RT(i,t,e,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&NT(a,o)){let l=tg(a,o);a=zs(a,a.next),l=zs(l,l.next),ao(a,t,e,n,s,r,0),ao(l,t,e,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function CT(i,t,e,n){let s=[],r,a,o,l,c;for(r=0,a=t.length;r<a;r++)o=t[r]*n,l=r<a-1?t[r+1]*n:i.length,c=j1(i,o,l,n,!1),c===c.next&&(c.steiner=!0),s.push(OT(c));for(s.sort(PT),r=0;r<s.length;r++)e=IT(s[r],e);return e}function PT(i,t){return i.x-t.x}function IT(i,t){let e=LT(i,t);if(!e)return t;let n=tg(e,i);return zs(n,n.next),zs(e,e.next)}function LT(i,t){let e=t,n=-1/0,s,r=i.x,a=i.y;do{if(a<=e.y&&a>=e.next.y&&e.next.y!==e.y){let d=e.x+(a-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=r&&d>n&&(n=d,s=e.x<e.next.x?e:e.next,d===r))return s}e=e.next}while(e!==t);if(!s)return null;let o=s,l=s.x,c=s.y,h=1/0,u;e=s;do r>=e.x&&e.x>=l&&r!==e.x&&zr(a<c?r:n,a,l,c,a<c?n:r,a,e.x,e.y)&&(u=Math.abs(a-e.y)/(r-e.x),oo(e,i)&&(u<h||u===h&&(e.x>s.x||e.x===s.x&&kT(s,e)))&&(s=e,h=u)),e=e.next;while(e!==o);return s}function kT(i,t){return Ce(i.prev,i,t.prev)<0&&Ce(t.next,i,i.next)<0}function UT(i,t,e,n){let s=i;do s.z===0&&(s.z=of(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,DT(s)}function DT(i){let t,e,n,s,r,a,o,l,c=1;do{for(e=i,i=null,r=null,a=0;e;){for(a++,n=e,o=0,t=0;t<c&&(o++,n=n.nextZ,!!n);t++);for(l=c;o>0||l>0&&n;)o!==0&&(l===0||!n||e.z<=n.z)?(s=e,e=e.nextZ,o--):(s=n,n=n.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;e=n}r.nextZ=null,c*=2}while(a>1);return i}function of(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function OT(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function zr(i,t,e,n,s,r,a,o){return(s-a)*(t-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(n-o)}function NT(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!FT(i,t)&&(oo(i,t)&&oo(t,i)&&BT(i,t)&&(Ce(i.prev,i,t.prev)||Ce(i,t.prev,t))||Ec(i,t)&&Ce(i.prev,i,i.next)>0&&Ce(t.prev,t,t.next)>0)}function Ce(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Ec(i,t){return i.x===t.x&&i.y===t.y}function Q1(i,t,e,n){let s=ql(Ce(i,t,e)),r=ql(Ce(i,t,n)),a=ql(Ce(e,n,i)),o=ql(Ce(e,n,t));return!!(s!==r&&a!==o||s===0&&Xl(i,e,t)||r===0&&Xl(i,n,t)||a===0&&Xl(e,i,n)||o===0&&Xl(e,t,n))}function Xl(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function ql(i){return i>0?1:i<0?-1:0}function FT(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Q1(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function oo(i,t){return Ce(i.prev,i,i.next)<0?Ce(i,t,i.next)>=0&&Ce(i,i.prev,t)>=0:Ce(i,t,i.prev)<0||Ce(i,i.next,t)<0}function BT(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function tg(i,t){let e=new lf(i.i,i.x,i.y),n=new lf(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function M1(i,t,e,n){let s=new lf(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function lo(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function lf(i,t,e){this.i=i,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function HT(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var ja=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];T1(t),E1(n,t);let a=t.length;e.forEach(T1);for(let l=0;l<e.length;l++)s.push(a),a+=e[l].length,E1(n,e[l]);let o=MT.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function T1(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function E1(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var Zr=class i extends ln{constructor(t=new Hs([new lt(0,.5),new lt(-.5,-.5),new lt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let n=[],s=[],r=[],a=[],o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new Pe(s,3)),this.setAttribute("normal",new Pe(r,3)),this.setAttribute("uv",new Pe(a,2));function c(h){let u=s.length/3,d=h.extractPoints(e),f=d.shape,g=d.holes;ja.isClockWise(f)===!1&&(f=f.reverse());for(let m=0,p=g.length;m<p;m++){let _=g[m];ja.isClockWise(_)===!0&&(g[m]=_.reverse())}let y=ja.triangulateShape(f,g);for(let m=0,p=g.length;m<p;m++){let _=g[m];f=f.concat(_)}for(let m=0,p=f.length;m<p;m++){let _=f[m];s.push(_.x,_.y,0),r.push(0,0,1),a.push(_.x,_.y)}for(let m=0,p=y.length;m<p;m++){let _=y[m],x=_[0]+u,w=_[1]+u,C=_[2]+u;n.push(x,w,C),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return zT(e,t)}static fromJSON(t,e){let n=[];for(let s=0,r=t.shapes.length;s<r;s++){let a=e[t.shapes[s]];n.push(a)}return new i(n,t.curveSegments)}};function zT(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,n=i.length;e<n;e++){let s=i[e];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t}function Kl(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function GT(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var Jr=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},cf=class extends Jr{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Cm,endingEnd:Cm}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Pm:r=t,o=2*e-n;break;case Im:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Pm:a=t,l=2*n-e;break;case Im:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,g=(n-e)/(s-e),y=g*g,m=y*g,p=-d*m+2*d*y-d*g,_=(1+d)*m+(-1.5-2*d)*y+(-.5+d)*g+1,x=(-1-f)*m+(1.5+f)*y+.5*g,w=f*m-f*y;for(let C=0;C!==o;++C)r[C]=p*a[h+C]+_*a[c+C]+x*a[l+C]+w*a[u+C];return r}},hf=class extends Jr{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(s-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},uf=class extends Jr{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Zn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Kl(e,this.TimeBufferType),this.values=Kl(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Kl(t.times,Array),values:Kl(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new uf(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new hf(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new cf(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Jl:e=this.InterpolantFactoryMethodDiscrete;break;case jl:e=this.InterpolantFactoryMethodLinear;break;case ju:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Jl;case this.InterpolantFactoryMethodLinear:return jl;case this.InterpolantFactoryMethodSmooth:return ju}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&GT(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===ju,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let u=o*n,d=u-n,f=u+n;for(let g=0;g!==n;++g){let y=e[u+g];if(y!==e[d+g]||y!==e[f+g]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)e[d+f]=e[u+f]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};Zn.prototype.TimeBufferType=Float32Array;Zn.prototype.ValueBufferType=Float32Array;Zn.prototype.DefaultInterpolation=jl;var Gs=class extends Zn{};Gs.prototype.ValueTypeName="bool";Gs.prototype.ValueBufferType=Array;Gs.prototype.DefaultInterpolation=Jl;Gs.prototype.InterpolantFactoryMethodLinear=void 0;Gs.prototype.InterpolantFactoryMethodSmooth=void 0;var df=class extends Zn{};df.prototype.ValueTypeName="color";var ff=class extends Zn{};ff.prototype.ValueTypeName="number";var pf=class extends Jr{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)es.slerpFlat(r,0,a,c-o,a,c,l);return r}},co=class extends Zn{InterpolantFactoryMethodLinear(t){return new pf(this.times,this.values,this.getValueSize(),t)}};co.prototype.ValueTypeName="quaternion";co.prototype.DefaultInterpolation=jl;co.prototype.InterpolantFactoryMethodSmooth=void 0;var Vs=class extends Zn{};Vs.prototype.ValueTypeName="string";Vs.prototype.ValueBufferType=Array;Vs.prototype.DefaultInterpolation=Jl;Vs.prototype.InterpolantFactoryMethodLinear=void 0;Vs.prototype.InterpolantFactoryMethodSmooth=void 0;var mf=class extends Zn{};mf.prototype.ValueTypeName="vector";var gf=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],g=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return g}return null}}},VT=new gf,yf=class{constructor(t){this.manager=t!==void 0?t:VT,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};yf.DEFAULT_MATERIAL_NAME="__DEFAULT";var cn=class extends ln{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var Tf="\\[\\]\\.:\\/",$T=new RegExp("["+Tf+"]","g"),Ef="[^"+Tf+"]",WT="[^"+Tf.replace("\\.","")+"]",XT=/((?:WC+[\/:])*)/.source.replace("WC",Ef),qT=/(WCOD+)?/.source.replace("WCOD",WT),KT=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ef),YT=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ef),ZT=new RegExp("^"+XT+qT+KT+YT+"$"),JT=["material","materials","bones","map"],xf=class{constructor(t,e,n){let s=n||Me.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Me=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace($T,"")}static parseTrackName(t){let e=ZT.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);JT.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Me.Composite=xf;Me.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Me.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Me.prototype.GetterByBindingType=[Me.prototype._getValue_direct,Me.prototype._getValue_array,Me.prototype._getValue_arrayElement,Me.prototype._getValue_toArray];Me.prototype.SetterByBindingTypeAndVersioning=[[Me.prototype._setValue_direct,Me.prototype._setValue_direct_setNeedsUpdate,Me.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Me.prototype._setValue_array,Me.prototype._setValue_array_setNeedsUpdate,Me.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Me.prototype._setValue_arrayElement,Me.prototype._setValue_arrayElement_setNeedsUpdate,Me.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Me.prototype._setValue_fromArray,Me.prototype._setValue_fromArray_setNeedsUpdate,Me.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var dP=new Float32Array(1);var jr=class{constructor(t,e,n=0,s=1/0){this.ray=new oc(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new to,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}intersectObject(t,e=!0,n=[]){return _f(t,this,n,e),n.sort(A1),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)_f(t[s],this,n,e);return n.sort(A1),n}};function A1(i,t){return i.distance-t.distance}function _f(i,t,e,n){if(i.layers.test(t.layers)&&i.raycast(t,e),n===!0){let s=i.children;for(let r=0,a=s.length;r<a;r++)_f(s[r],t,e,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:vf}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=vf);var eg={blossom:[.54,.12,1],green:[.52,.13,1],oak:[.52,.13,1],orange:[.53,.13,1],red:[.53,.13,1],yellow:[.53,.13,1],mossy:[.52,.13,.8],willow:[.52,.13,1],pine:[.52,.13,1],twisted:[.56,.12,.25],charred:[.5,.1,.12],bare:[.5,.1,.4],drowned:[.54,.12,.2],spar:[.56,.14,.08],bush:[.66,.2,.6],reeds:[.66,.2,.9],sedge:[.64,.2,.9],fern:[.6,.14,.5],mushroom:[.7,.1,0],boulder:[.5,.12,0],rock:[.62,.16,0],stump:[.62,.12,0],logs:[.66,.12,0],planks:[.66,.1,0],bones:[.56,.1,0],pads:[.72,.2,0],crate:[.62,.08,0],fence:[.56,0,0],milestone:[.6,0,0],slab:[.72,0,0],wolf:[.66,0,0],monolith:[.6,.08,0],stub:[.6,.06,0],column:[.58,.08,0],throne:[.9,0,0],tent:[.78,.08,.06],standard:[.66,0,.12],stakes:[.62,.08,0],lamp:[.56,0,0],candles:[.6,0,0],fire:[.62,0,0],brazier:[.66,0,0]},ng={lamp:[16761962,1.5,1.05],candles:[16763274,1.1,.72],fire:[16747060,1.6,.26],brazier:[16742956,1.5,.62]},is={"river-walk":{ground:{banks:"dirt"},tree:{main:{blossom:5,green:6},low:{bush:4,reeds:1},share:.74,extra:.35},rock:{main:{boulder:1},low:{rock:3,bush:1},share:.45,extra:.6},water:{main:{pads:1},share:.16},landmarks:[["lamp",8,2,{dx:-.4}],["lamp",15,8,{dx:.4,open:!0}],["lamp",8,9,{dx:-.4,open:!0}],["lamp",15,1,{dx:.4,open:!0}],["fence",13,10],["fence",9,13],["fence",13,8]],bridge:"whole",light:{sky:[5218268,9686e3,13231862,15660782],haze:13625070,land:[1.04,1.03,.98],units:[1.02,1.01,.99]},life:[["petal",30,[16761551,16770022,16752564]],["butterfly",8,[16777215,16767055,9422079]],["bird",5,[659496]]],sparkle:1.5},"marsh-land":{ground:{path:"dirt",stain:[[18,24,12,.34],.3]},tree:{main:{twisted:7,mossy:2},low:{reeds:3,fern:3,mushroom:1,stump:1},share:.7,extra:.6},rock:{main:{boulder:3,stump:1,bones:1},low:{rock:2,reeds:2,mushroom:1,bones:1},share:.5,extra:.7},water:{main:{pads:5,reeds:4},share:.52},light:{sky:[5005138,8360056,11121550,13028e3],haze:10135170,land:[.94,.98,.84],units:[.97,1,.93]},life:[["mist",18,[13227700]],["firefly",22,[14221162,11075450]],["leaf",6,[9079356,7240244]]],sparkle:.35},"ashen-woods":{ground:{path:"dirt",stain:[[10,7,9,.5],.42],flowers:!1},tree:{main:{charred:5,spar:5,stump:2},low:{logs:3,stump:2,rock:2,fire:2},share:.78,extra:.3},rock:{main:{boulder:1},low:{rock:3,logs:1,fire:1},share:.5,extra:.5},light:{sky:[4866120,8217696,12091484,14721640],haze:10517088,land:[1.06,.97,.91],units:[1.04,.98,.94]},life:[["ash",46,[14209228,10129552,6971492]],["ember",26,[16751164,16762976,16738858]]]},"broken-bridge":{ground:{decks:!0,lay:[["paving",8,0,10,3],["paving",8,8,10,14]]},tree:{main:{oak:4,pine:5},low:{bush:1},share:.72,extra:.3},rock:{main:{boulder:1},low:{rock:3,planks:2,crate:1},share:.45,extra:.6},bridge:"broken",light:{sky:[7307924,10465467,13029330,14541020],haze:12240072,land:[.97,.98,1],units:[.99,1,1.01]},life:[["leaf",18,[11842636,14201404,9214524]],["mist",4,[14674158]],["bird",5,[659496]]],sparkle:1.3},"the-long-march":{ground:{road:{material:"dirt",wide:!0},stain:[[40,30,24,.3],.3],flowers:!1},tree:{main:{bare:5,twisted:2,pine:2},low:{sedge:3,stump:1},share:.74,extra:.45},rock:{main:{boulder:1},low:{rock:3,crate:1,sedge:1},share:.45,extra:.6},water:{main:{sedge:1},share:.14},landmarks:[["tent",7,2,{piece:1}],["tent",10,2],["tent",14,2],["tent",7,3,{dx:-.1}],["tent",13,4,{piece:1}],["tent",16,4],["fire",6,3],["fire",15,6],["standard",19,4],["standard",10,7],["column",16,11],["column",14,11],["column",15,13],["column",8,13],["crate",2,4],["tent",3,4]],light:{sky:[6055278,8555408,10725800,12303540],haze:10199454,land:[.92,.93,.95],units:[.96,.97,.99]},life:[["rain",90,[13162212]],["mist",5,[12765384]]],sparkle:.5},"envoys-road":{ground:{road:{material:"paving",wide:!0,lamps:"lamp",every:2}},tree:{main:{orange:5,yellow:4,red:4},low:{bush:1},share:.8,extra:.3},rock:{main:{boulder:2,milestone:1},low:{rock:3,bush:1},share:.5,extra:.5},light:{sky:[7118020,11914708,15521968,16311484],haze:15128244,land:[1.04,.98,.9],units:[1.02,1,.96]},life:[["leaf",42,[15245356,14708778,13123614,15779912]],["bird",5,[659496]]]},"warlords-gate":{ground:{path:"dirt",lay:[["dirt",7,4,17,8],["dirt",11,9,13,14]],stain:[[52,26,16,.26],.3],flowers:!1},tree:{main:{pine:3,bare:4,stakes:4},low:{stakes:2,crate:1,bush:2},share:.8,extra:.25},rock:{main:{boulder:1},low:{rock:2,stakes:1},share:.6,extra:.5},landmarks:[["brazier",14,7],["brazier",10,6],["stakes",8,10],["stakes",13,10],["stakes",10,13],["stakes",15,13],["stakes",14,12]],walls:{height:.86,tower:1.3,crenels:!0,flag:"standard",flags:.8},gate:[11,14,6],light:{sky:[7038064,11111036,14462594,15781788],haze:13608580,land:[1.02,.95,.88],units:[1.02,.99,.95]},life:[["ash",16,[14729376,12097656]],["ember",10,[16751164,16762976]],["bird",5,[659496]]]},"sunken-keep":{ground:{path:"paving",lay:[["paving",8,2,14,13]],stain:[[6,34,50,.4],.45],flowers:!1},tree:{main:{drowned:5,willow:3,column:4},low:{reeds:3,fern:2,rock:1},share:.72,extra:.5},rock:{main:{column:4,boulder:2},low:{rock:2,reeds:1},share:.7,extra:.7},water:{main:{pads:3,reeds:2,column:2},share:.34},walls:{height:.74,ragged:.6},light:{sky:[2906732,5213336,8828596,11850438],haze:8368304,land:[.84,.98,1],units:[.94,1,1.02]},life:[["mist",12,[12576482]],["firefly",14,[9109482,10148095]]],sparkle:1.2},"final-vigil":{ground:{path:"dirt",stain:[[14,16,52,.3],.3]},tree:{main:{pine:1},low:{bush:3,rock:1},share:.76,extra:.3},rock:{main:{monolith:4,stub:3,boulder:2},low:{rock:1,stub:1},share:.75,extra:.3},landmarks:[["slab",10,13],["fire",9,13],["fire",11,13],["monolith",9,11,{piece:0}],["monolith",11,11,{piece:0}],["monolith",8,12,{piece:0}],["monolith",12,12,{piece:0}],["candles",8,13],["candles",12,13],["wolf",7,7],["wolf",16,7]],glows:{fire:[9404671,1.9,.26]},times:{day:{sky:[725030,1778768,3687036,5989020],haze:3423856,land:[.56,.62,.92],units:[.8,.84,1.02]},afternoon:{sky:[856624,2304602,4867716,8020632],haze:4867704,land:[.6,.62,.92],units:[.82,.84,1.01]},sunset:{sky:[3491710,9075376,15246490,16767396],haze:13607076,land:[.96,.84,.86],units:[1,.94,.95]}},life:[["firefly",34,[12101887,9425151,14731519]],["mist",6,[9212112]]],sparkle:1.4},"iron-throne":{ground:{path:"paving",lay:[["paving",8,5,18,5]],stain:[[10,4,12,.5],.4],flowers:!1},tree:{main:{twisted:5,bare:3,pine:2},low:{bones:2,rock:2},share:.8,extra:.25},rock:{main:{column:3,boulder:1},low:{rock:2,bones:2},share:.8,extra:.3},landmarks:[["throne",13,3,{dz:-.46,open:!0}],["brazier",11,4],["brazier",15,4],["brazier",11,9],["brazier",17,9],["brazier",12,6],["brazier",16,8]],walls:{height:.92,tower:1.35,crenels:!0,mass:.3,flag:"standard",flags:.5},light:{sky:[1838620,4856364,9186868,13129788],haze:6958136,land:[1.06,.92,.98],units:[1.03,.97,.99]},life:[["ember",34,[16742972,16756816,16730666]],["ash",22,[10128018,6181472]],["bird",5,[656392]]],sparkle:.5}};var ig={"river-walk":{size:[1024,592],wet:.206,props:{blossom:[[664,4,188,186],[4,4,188,200]],green:[[4,212,188,186],[200,4,188,200],[200,212,188,186],[396,4,188,200]],bush:[[722,406,64,64],[794,406,64,64],[866,406,64,64],[938,406,64,64],[4,522,64,64],[76,522,64,64]],reeds:[[130,406,64,108],[202,406,64,108],[274,406,64,108],[346,406,64,92],[418,406,64,92],[490,406,64,92]],pads:[[592,522,64,48],[664,522,64,48],[946,522,56,32],[736,522,64,48],[808,522,64,48]],boulder:[[396,212,128,182],[868,212,100,126],[4,406,118,108]],rock:[[396,522,116,60],[880,522,58,48],[148,522,110,62],[520,522,64,60],[266,522,122,60]],fence:[[562,406,152,64]],lamp:[[592,4,64,192]]},tiles:{wall:[532,212,192,128],wallTop:[732,212,128,128]}},"marsh-land":{size:[1024,472],wet:.027,props:{twisted:[[4,4,160,212],[172,4,160,212]],mossy:[[536,4,188,186],[340,4,188,200]],reeds:[[314,224,64,108],[386,224,64,108],[458,224,64,108],[648,224,64,92],[720,224,64,92],[792,224,64,92]],fern:[[530,224,110,102],[4,224,176,112]],pads:[[650,344,64,48],[722,344,64,48],[98,416,56,32],[794,344,64,48],[866,344,64,48]],mushroom:[[48,416,42,42],[604,344,38,52],[4,416,36,46]],boulder:[[732,4,128,182],[868,4,100,126],[188,224,118,108]],rock:[[408,344,116,60],[938,344,58,48],[160,344,110,62],[532,344,64,60],[278,344,122,60]],bones:[[4,344,72,64],[84,344,68,64]],stump:[[864,224,92,72]]},tiles:{}},"ashen-woods":{size:[1024,464],wet:.031,props:{charred:[[4,4,192,252],[204,4,160,212],[372,4,160,212]],spar:[[540,4,88,184],[772,4,88,160],[868,4,88,132]],stump:[[502,264,92,72]],logs:[[4,398,108,60],[120,398,108,60]],boulder:[[636,4,128,182],[4,264,100,126],[112,264,118,108]],rock:[[850,264,116,60],[308,398,58,48],[602,264,110,62],[236,398,64,60],[720,264,122,60]],fire:[[238,264,64,72,4]]},tiles:{}},"broken-bridge":{size:[1024,632],wet:.172,props:{oak:[[752,4,188,186],[360,4,188,200],[4,234,188,186],[556,4,188,200]],pine:[[182,4,170,208],[4,4,170,222]],bush:[[640,428,64,64],[712,428,64,64],[784,428,64,64],[422,428,110,102],[112,428,176,112]],boulder:[[200,234,128,182],[4,428,100,126],[296,428,118,108]],rock:[[252,562,116,60],[880,562,58,48],[4,562,110,62],[608,562,64,60],[122,562,122,60]],planks:[[376,562,108,60],[492,562,108,60],[680,562,92,56],[780,562,92,56]],crate:[[856,428,64,64],[928,428,64,64]],stump:[[540,428,92,72]]},tiles:{wall:[336,234,192,128],wallTop:[736,234,128,128],timber:[536,234,192,128],paving:[872,234,128,128]}},"the-long-march":{size:[1024,640],wet:.007,props:{bare:[[4,4,192,252]],twisted:[[382,4,160,212],[550,4,160,212]],pine:[[718,4,170,208],[204,4,170,222]],sedge:[[130,454,64,108],[202,454,64,108],[274,454,64,108],[346,454,64,92],[418,454,64,92],[490,454,64,92]],boulder:[[4,264,128,182],[340,264,100,126],[4,454,118,108]],rock:[[396,570,116,60],[592,570,58,48],[148,570,110,62],[520,570,64,60],[266,570,122,60]],tent:[[448,264,140,124],[596,264,140,124]],standard:[[744,264,80,124]],column:[[832,264,80,124]],crate:[[4,570,64,64],[76,570,64,64],[562,454,64,80]],fire:[[634,454,64,72,4]],stump:[[898,454,92,72]]},tiles:{timber:[140,264,192,128]}},"envoys-road":{size:[1024,480],wet:.091,props:{orange:[[664,4,188,186],[4,4,188,200]],red:[[4,212,188,186],[200,4,188,200]],yellow:[[200,212,188,186],[396,4,188,200]],bush:[[4,406,64,64],[76,406,64,64],[148,406,64,64],[220,406,64,64],[292,406,64,64]],boulder:[[396,212,128,182],[668,212,100,126],[848,212,118,108]],rock:[[612,406,116,60],[808,406,58,48],[364,406,110,62],[736,406,64,60],[482,406,122,60]],lamp:[[592,4,64,192]],milestone:[[776,212,64,112]]},tiles:{paving:[532,212,128,128]}},"warlords-gate":{size:[1024,576],wet:.09,props:{pine:[[382,4,170,208],[204,4,170,222]],bare:[[4,4,192,252]],boulder:[[560,4,128,182],[340,264,100,126],[800,264,118,108]],rock:[[894,400,116,60],[76,508,58,48],[646,400,110,62],[4,508,64,60],[764,400,122,60]],stakes:[[4,400,108,100],[120,400,86,100]],brazier:[[536,264,64,116,4]],standard:[[448,264,80,124]],crate:[[430,400,64,64],[502,400,64,64],[358,400,64,80]],bush:[[574,400,64,64],[214,400,64,92],[286,400,64,92]]},tiles:{wall:[696,4,192,128],wallTop:[204,264,128,128],timber:[4,264,192,128]}},"sunken-keep":{size:[1024,528],wet:.198,props:{drowned:[[4,4,160,212],[172,4,160,212]],willow:[[608,4,188,186],[340,4,188,200]],column:[[536,4,64,192],[940,4,64,148],[894,224,64,108]],reeds:[[4,360,64,108],[76,360,64,108],[148,360,64,108],[338,360,64,92],[410,360,64,92],[482,360,64,92]],fern:[[220,360,110,102],[584,224,176,112]],pads:[[4,476,64,48],[76,476,64,48],[358,476,56,32],[148,476,64,48],[220,476,64,48]],boulder:[[804,4,128,182],[476,224,100,126],[768,224,118,108]],rock:[[802,360,116,60],[292,476,58,48],[554,360,110,62],[926,360,64,60],[672,360,122,60]]},tiles:{wall:[4,224,192,128],wallTop:[204,224,128,128],paving:[340,224,128,128]}},"final-vigil":{size:[1024,424],wet:.228,props:{pine:[[182,4,170,208],[4,4,170,222]],monolith:[[360,4,64,192],[568,4,64,156]],stub:[[386,234,64,108]],wolf:[[640,4,128,128]],slab:[[840,234,108,68]],boulder:[[432,4,128,182],[776,4,100,126],[260,234,118,108]],rock:[[324,354,116,60],[520,354,58,48],[76,354,110,62],[448,354,64,60],[194,354,122,60]],bush:[[956,234,64,64],[4,354,64,64],[458,234,110,102],[4,234,176,112]],candles:[[188,234,64,112]],fire:[[576,234,64,72,4]]},tiles:{}},"iron-throne":{size:[1024,632],wet:.032,props:{twisted:[[382,4,160,212],[550,4,160,212]],bare:[[4,4,192,252]],pine:[[718,4,170,208],[204,4,170,222]],column:[[896,4,64,192],[268,264,64,136]],boulder:[[4,264,128,182],[812,264,100,126],[268,454,118,108]],rock:[[798,454,116,60],[4,578,58,48],[550,454,110,62],[922,454,64,60],[668,454,122,60]],bones:[[394,454,72,64],[474,454,68,64]],brazier:[[4,454,64,116,4]],standard:[[920,264,80,124]],throne:[[140,264,120,168]]},tiles:{wall:[340,264,192,128],wallTop:[540,264,128,128],paving:[676,264,128,128]}}};var jT=/\/src\/[^/]*$/.test(import.meta.url),QT=new URL(jT?"../assets/":"./assets/",import.meta.url).href;function Gn(i){return QT+i}var Ac=new Map,ho=new Map;function Rc(i){if(!Ac.has(i)){let t=new Image;t.src=Gn(`sprites/${i}`);let e=t.decode().then(()=>t);e.catch(()=>Ac.delete(i)),Ac.set(i,e)}return Ac.get(i)}function Af(i){return i.colorSpace=Mn,i.premultiplyAlpha=!0,i.magFilter=Sn,i.minFilter=Fs,i.generateMipmaps=!0,i.needsUpdate=!0,i}var tE=Math.min(window.screen.width,window.screen.height)*Math.min(window.devicePixelRatio,1.5)<700;function eE(i){let t=document.createElement("canvas");t.width=Math.ceil(i.naturalWidth/2),t.height=Math.ceil(i.naturalHeight/2);let e=t.getContext("2d");return e.imageSmoothingQuality="high",e.drawImage(i,0,0,t.width,t.height),t}function ea(i,{adaptive:t=!1}={}){if(!ho.has(i)){let e=Rc(i).then(n=>{let s=Af(new An(t&&tE?eE(n):n));return s.flipY=!1,s});e.catch(()=>ho.delete(i)),ho.set(i,e)}return ho.get(i)}function Cc(i,t){for(let[e,n]of ho)e.startsWith(`${i}/`)&&!t.has(e)&&n.then(s=>s.dispose(),()=>{})}var Pc=24,te={uTime:{value:0},uFogColor:{value:new kt},uFogRange:{value:new lt(38,100)},uFocus:{value:Array.from({length:Pc},()=>new ie)},uAspect:{value:1},uBlast:{value:new ie},uDaylight:{value:new P(1,1,1)},uUnitLight:{value:new P(1,1,1)}};var hn=`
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
`,Ic=`
  vec4 groundShadow(vec3 anchor, vec2 local) {
    vec3 right = vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]);
    right = normalize(right);
    vec3 away = vec3(right.z, 0.0, -right.x);
    vec3 fall = away * 0.42 - right * 0.4;
    vec3 p = anchor + right * local.x + fall * local.y;
    p.y += 0.018;
    return projectionMatrix * viewMatrix * vec4(p, 1.0);
  }
`,na=`
  varying float vFogDepth;
`,ia=`
  varying float vFogDepth;
  uniform vec3 uFogColor;
  uniform vec2 uFogRange;
  vec3 applyFog(vec3 c) {
    return mix(c, uFogColor, smoothstep(uFogRange.x, uFogRange.y, vFogDepth));
  }
`,Lc=`
  uniform vec4 uFocus[${Pc}];
  uniform float uAspect;
  varying vec3 vVeil; // offset from the hidden unit in hole radii, z = 1 when hiding one
  void veil(vec2 middle, float depth) {
    // Find the unit this piece hides most, if any. Runs per vertex, so it is cheap.
    vec2 square = vec2(uAspect, 1.0);
    vVeil = vec3(0.0);
    float nearest = 1e9;
    for (int i = 0; i < ${Pc}; i++) {
      vec4 unit = uFocus[i];
      if (unit.w <= 0.0) break; // the units come first, the rest is empty
      if (depth > unit.z - 0.25) continue;
      float d = length((middle - unit.xy) * square);
      if (d < nearest) {
        nearest = d;
        vVeil = vec3((gl_Position.xy / gl_Position.w - unit.xy) * square / unit.w, 1.0);
      }
    }
  }
`,kc=`
  varying vec3 vVeil;
  bool seenThrough() {
    if (vVeil.z < 0.5) return false;
    float hole = 1.0 - smoothstep(0.55, 1.0, length(vVeil.xy));
    vec2 cell = mod(floor(gl_FragCoord.xy), 2.0);
    float dither = (cell.x + cell.y * 2.0 + 0.5) * 0.25;
    return hole * 0.8 > dither;
  }
`;function Qe(i=1){let t=[],e=[];for(let s=0;s<=i;s++)if(t.push(-.5,s/i,0,.5,s/i,0),s){let r=(s-1)*2;e.push(r,r+1,r+3,r,r+3,r+2)}let n=new ln;return n.setAttribute("position",new Pe(t,3)),n.setIndex(e),n}var Uc={transparent:!0,depthWrite:!1,stencilWrite:!0,stencilRef:1,stencilFunc:H1,stencilZPass:B1};var sa={grass:[0,512,192,128],grassEdge:[288,0,192,192],grassInner:[384,512,128,128],dirt:[192,512,192,128],waterEdge:[0,320,192,192],waterInner:[0,640,128,128],water:[128,640,128,128],stoneRed:[256,640,128,128],stoneBlue:[384,640,128,128],stoneGold:[0,768,128,128],wallTurf:[192,320,128,192],wallEarth:[320,320,128,192],flowers:[0,0,288,320]},sg=[1024,552],rg={oak:[[752,4,188,186],[360,4,188,200],[4,234,188,186]],darkOak:[[200,234,188,186],[556,4,188,200]],pine:[[182,4,170,208],[4,4,170,222]],bush:[[4,428,64,64],[76,428,64,64],[148,428,64,64],[220,428,64,64],[640,234,64,116],[712,234,58,114],[904,234,110,102],[292,428,64,64],[364,428,64,64],[436,428,64,64]],boulder:[[396,234,128,182],[532,234,100,126],[778,234,118,108]],rock:[[756,428,116,60],[4,500,58,48],[508,428,110,62],[880,428,64,60],[626,428,122,60]],mushroom:[[114,500,42,42],[952,428,38,52],[70,500,36,46]]};function _e(i,t,e=0){let n=Math.imul(i+1,374761393)^Math.imul(t+1,668265263)^Math.imul(e+1,1274126177);return n=Math.imul(n^n>>>13,1274126177),((n^n>>>16)>>>0)/4294967296}function $s(i,t,e,n){let s=i/e,r=t/e,a=Math.floor(s),o=Math.floor(r),l=f=>f*f*(3-2*f),c=l(s-a),h=l(r-o),u=_e(a,o,n)*(1-c)+_e(a+1,o,n)*c,d=_e(a,o+1,n)*(1-c)+_e(a+1,o+1,n)*c;return u*(1-h)+d*h}var ag=[[0,-1],[1,0],[0,1],[-1,0]],nE=new Set([Q.TREE,Q.ROCK,Q.WATER]),iE=[[-1,0],[0,-1],[-1,-1],[-2,0],[0,-2],[-1,-2],[-2,-1]],sE=1.6,Rf=(i,t,e)=>t>=0&&e>=0&&t<i.w&&e<i.h,ra=(i,t,e)=>Rf(i,t,e)?i.type[e][t]:null,uo=(i,t)=>`${i},${t}`;function aa(i,{ground:t={}}){let e=new Map,n=(o,l)=>ra(i,o,l)===Q.WATER,s=(o,l)=>ra(i,o,l)===Q.GRASS||ra(i,o,l)===Q.PATH,r=(o,l,c)=>{s(o,l)&&e.set(uo(o,l),c)};for(let o=0;o<i.h;o++)for(let l=0;l<i.w;l++)t.path&&i.type[o][l]===Q.PATH&&r(l,o,t.path),t.banks&&a(l,o)&&r(l,o,t.banks);for(let[o,l,c,h,u]of t.lay??[])for(let d=c;d<=u;d++)for(let f=l;f<=h;f++)r(f,d,o);if(t.road)for(let[o,l]of rE(i,t.road.wide))r(o,l,t.road.material);if(t.decks)for(let o=0;o<i.h;o++)for(let l=0;l<i.w;l++)n(l-1,o)&&n(l+1,o)&&r(l,o,"planks");return e;function a(o,l){for(let c=-2;c<=2;c++)for(let h=-2;h<=2;h++)if(n(o+h,l+c))return!0;return!1}}function og(i){let t=[i.botBaseX,i.botBaseY],e=[i.topBaseX,i.topBaseY],n=new Map,s=[{x:t[0],y:t[1],dir:0,cost:0,back:null}];for(;s.length;){s.sort((o,l)=>l.cost-o.cost);let r=s.pop(),a=`${r.x},${r.y},${r.dir}`;if(!n.has(a)){if(n.set(a,r),r.x===e[0]&&r.y===e[1]){let o=[];for(let l=r;l;l=l.back)o.unshift([l.x,l.y]);return o}ag.forEach(([o,l],c)=>{let h=r.x+o,u=r.y+l;Rf(i,h,u)&&i.path[u][h]&&s.push({x:h,y:u,dir:c,cost:r.cost+1+(c===r.dir?0:sE),back:r})})}}return[]}function rE(i,t){let e=og(i);return t?e.flatMap(([n,s])=>[[n,s],[n+1,s],[n,s+1]]):e}function lg(i,t,{material:e,every:n=3}){let s=[],r=(a,o)=>t.get(uo(a,o))===e;return og(i).forEach(([a,o],l)=>{if(l%n!==1||!r(a,o))return;let c=(Math.floor(l/n)%2?[[-1,0],[0,-1]]:[[2,0],[0,2]]).filter(([h,u])=>ra(i,a+h,o+u)===Q.GRASS&&!r(a+h,o+u));c.length&&s.push([a+c[0][0],o+c[0][1],-Math.sign(c[0][0])*.36,-Math.sign(c[0][1])*.36])}),s}function Cf(i,{landmarks:t=[]}){return t.filter(([,e,n,s])=>s?.open||nE.has(ra(i,e,n)))}function ss(i,t){let{walls:e}=t,n=new Map;if(!e)return n;let s=new Set(Cf(i,t).map(([,o,l])=>uo(o,l))),r=(o,l)=>ra(i,o,l)===Q.ROCK&&!s.has(uo(o,l)),a=(o,l)=>Rf(i,o,l)&&i.path[l][o];for(let o=0;o<i.h;o++)for(let l=0;l<i.w;l++){if(!r(l,o))continue;let c=ag.filter(([g,y])=>r(l+g,o+y)).length;if(!c)continue;let h=!!e.tower&&c===1,u=iE.some(([g,y])=>a(l+g,o+y)),d=e.mass&&c===4&&!u?e.mass*(1+2*_e(l,o,7)):0,f=1-(e.ragged??0)*_e(l,o,8);n.set(uo(l,o),{x:l,y:o,tower:h,height:((h?e.tower:e.height)+d)*f})}return n}var Dc=64*3,xn=64/2,aE=64*.3125,oE=[-1,0,1].flatMap(i=>[-1,0,1].map(t=>[t,i])),lE=new Set(["water","planks"]),cg={[Q.BASE_TOP]:"stoneRed",[Q.BASE_BOTTOM]:"stoneBlue",[Q.CENTER]:"stoneGold"};function Pf(i,t,e){let n=i.type[e][t];return n===Q.WATER?"water":cg[n]?cg[n]:n===Q.PATH&&$s(t,e,3.2,7)>.66?"dirt":"grass"}function Oc(i,t,e=Pf,n=null){let s=document.createElement("canvas");s.width=i.w*64,s.height=i.h*64+Dc;let r=s.getContext("2d");r.imageSmoothingEnabled=!1;let a=n&&aa(i,n.look),o=Array.from({length:i.h},(g,y)=>Array.from({length:i.w},(m,p)=>a?.get(`${p},${y}`)??e(i,p,y))),l=(g,y,m)=>y<0||y>=i.h||g<0||g>=i.w?m:o[y][g],c=(g,y,m,p,_,x=64,w=x)=>r.drawImage(t,sa[g][0]+y,sa[g][1]+m,x,w,p,_,x,w),h=(g,y,m,p=0)=>{let[,,_,x]=sa[g],w=_/64,C=x/64,E=Math.floor(_e(y,m,p)*w*C);c(g,E%w*64,Math.floor(E/w)*64,y*64,m*64)},u=(g,y,m)=>{if(g!=="paving"){h("dirt",y,m);return}let[p,_]=n.sprites.tiles.paving;r.drawImage(n.props,p+y%2*64,_+m%2*64,64,64,y*64,m*64,64,64)},d=g=>g==="dirt"||g==="paving",f=(g,y,m,p,_,x,w=0)=>{for(let C=0;C<2;C++)for(let E=0;E<2;E++){let A=E?1:-1,F=C?1:-1,v=_(m+A,p),T=_(m,p+F),B=_(m+A,p+F);if(v&&T&&B){x&&x(E,C);continue}let q=v&&T?y:g,j=v&&T?1-E:v?1:E*2,L=v&&T?1-C:T?1:C*2,N=v===T,W=N||!v?-A*w:0,Y=N||!T?-F*w:0;c(q,j*64+E*xn+W,L*64+C*xn+Y,m*64+E*xn,p*64+C*xn,xn)}};for(let g=0;g<i.h;g++)for(let y=0;y<i.w;y++){let m=o[g][y];d(m)?u(m,y,g):m.startsWith("stone")?c(m,y%2*64,g%2*64,y*64,g*64):m==="grass"&&h("dirt",y,g)}for(let g=0;g<i.h;g++)for(let y=0;y<i.w;y++){if(o[g][y]!=="grass")continue;h("grass",y,g,1);let m=(_,x)=>!d(l(_,x,"grass")),p=oE.find(([_,x])=>!m(y+_,g+x));p&&(u(l(y+p[0],g+p[1]),y,g),f("grassEdge","grassInner",y,g,m,(_,x)=>c("grass",_*xn,x*xn,y*64+_*xn,g*64+x*xn,xn)))}for(let g=0;g<i.h;g++)for(let y=0;y<i.w;y++){if(o[g][y]!=="water")continue;let m=(_,x)=>lE.has(l(_,x,"water")),p=[(y+g)%2*64,g%2*64];f("waterEdge","waterInner",y,g,m,(_,x)=>c("water",p[0]+_*xn,p[1]+x*xn,y*64+_*xn,g*64+x*xn,xn),aE)}n&&cE(r,i,o,c,n),hE(r,i,o,c,n?.look);for(let g=0;g<i.w;g+=2)r.drawImage(t,...sa.wallTurf,g*64,i.h*64,64*2,Dc);return s}function cE(i,t,e,n,{look:s,sprites:r,props:a}){let{stain:o}=s.ground??{};for(let l=0;l<t.h;l++)for(let c=0;c<t.w;c++){let h=c*64,u=l*64;if(e[l][c]==="planks"){n("water",(c+l)%2*64,l%2*64,h,u);let[d,f,g]=r.tiles.timber,y=64*.08;i.fillStyle="rgba(8, 14, 30, 0.45)",i.fillRect(h,u,y*1.6,64),i.drawImage(a,d+l*24%(g-64),f+l%2*64,64-y*2,64,h+y,u,64-y*2,64)}else if(o&&e[l][c]!=="water"&&!e[l][c].startsWith("stone")&&_e(c,l,72)<o[1]){let[d,f,g,y]=o[0],m=h+_e(c,l,73)*64,p=u+_e(c,l,74)*64,_=64*(.5+.7*_e(c,l,75)),x=i.createRadialGradient(m,p,0,m,p,_);x.addColorStop(0,`rgba(${d}, ${f}, ${g}, ${y})`),x.addColorStop(.55,`rgba(${d}, ${f}, ${g}, ${y*.6})`),x.addColorStop(1,`rgba(${d}, ${f}, ${g}, 0)`),i.fillStyle=x,i.fillRect(m-_,p-_,_*2,_*2)}}for(let{x:l,y:c,height:h}of ss(t,s).values()){let u=i.createLinearGradient(l*64,0,(l-h*.75)*64,0);u.addColorStop(0,"rgba(10, 12, 34, 0.42)"),u.addColorStop(.7,"rgba(10, 12, 34, 0.3)"),u.addColorStop(1,"rgba(10, 12, 34, 0)"),i.fillStyle=u,i.fillRect((l-h*.75)*64,c*64,h*.75*64,64)}}function hE(i,t,e,n,s){let[,,r,a]=sa.flowers,o=64/2,l=64/32;for(let c=0;c<t.h;c++)for(let h=0;h<t.w;h++){let u=h*64,d=c*64,f=t.type[c][h];if(e[c][h]==="grass"&&s?.ground?.flowers!==!1&&$s(h,c,2.4,21)>.58){let m=Math.floor($s(h,c,5,33)*(a/o));for(let p=0;p<3;p++){let _=Math.floor(_e(h,c,40+p)*(r/o));n("flowers",_*o,m*o,u+Math.floor(_e(h,c,50+p)*o),d+Math.floor(_e(h,c,60+p)*o),o)}}!t.path[c][h]&&f!==Q.WATER&&(i.fillStyle="rgba(14, 26, 44, 0.3)",i.fillRect(u,d,64,64));let g=t.height[c][h],y=(m,p)=>p>=0&&p<t.h&&m>=0&&m<t.w&&t.height[p][m]>g;i.fillStyle="rgba(12, 18, 36, 0.28)",y(h,c-1)&&i.fillRect(u,d,64,4*l),y(h-1,c)&&i.fillRect(u,d,4*l,64),y(h+1,c)&&i.fillRect(u+64-3*l,d,3*l,64),t.path[c][h]&&(i.fillStyle="rgba(10, 20, 20, 0.16)",i.fillRect(u,d,64,l),i.fillRect(u,d+l,l,64-l))}}var hi=`
  uniform float uTime;
  const vec2 WIND = vec2(0.97, -0.243); // where it blows, across the ground

  /** Strength of the wind, 0..1: long fronts rolling downwind, with calm spells between. */
  float gustAt(vec2 ground) {
    float along = dot(ground, WIND), across = dot(ground, vec2(-WIND.y, WIND.x));
    float front = sin(along * 0.42 - uTime * 1.5 + 0.9 * sin(across * 0.21 + uTime * 0.11));
    float spell = smoothstep(-0.8, 0.5, sin(uTime * 0.23) + 0.5 * sin(uTime * 0.13));
    return smoothstep(-0.2, 1.0, front) * mix(0.25, 1.0, spell);
  }

  /** Brightness under the drifting clouds. */
  float cloudAt(vec2 ground) {
    float cloud = sin(ground.x * 0.21 - uTime * 0.15) + sin(ground.y * 0.27 + uTime * 0.05) + sin((ground.x + ground.y) * 0.13 + 1.7);
    return 1.0 - 0.13 * smoothstep(0.7, 1.7, cloud);
  }
`;var uE=-1.6,dE=64/.95;function ui(i,t,e){return .35+i.height[e][t]*.175}var fE=`
  attribute vec2 px;
  attribute vec2 look; // x = brightness, y = 1 on water
  varying vec2 vPx;
  uniform vec3 uDaylight;
  varying vec3 vLight;
  varying vec2 vAir; // strength of the wind, 1 on water
  ${hi}
  ${na}
  void main() {
    vPx = px;
    vLight = look.x * cloudAt(position.xz) * uDaylight;
    vAir = vec2(gustAt(position.xz), look.y);
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vFogDepth = -view.z;
    gl_Position = projectionMatrix * view;
  }
`,pE=`
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform float uTime;
  uniform vec2 uWater; // how much bluer than red water is, and how much it glitters
  varying vec2 vPx;
  varying vec3 vLight;
  varying vec2 vAir;
  ${ia}
  bool wet(vec3 c) { return c.b > c.r + uWater.x; }
  float dry(vec2 px) { return wet(texture2D(uMap, px / uSize).rgb) ? 0.0 : 1.0; }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    vec3 c = texture2D(uMap, vPx / uSize).rgb;
    if (vAir.y > 0.5 && wet(c)) {
      // Water: let the surface drift sideways and small glints wander across.
      float sway = sin(vPx.y * ${(13.4/64).toFixed(3)} + uTime * 1.7) * ${(64*.045).toFixed(2)};
      vec2 tile = floor(vPx / ${64}.0) * ${64}.0;
      vec2 px = vec2(clamp(vPx.x + sway, tile.x + 1.0, tile.x + ${63}.0), vPx.y);
      vec3 w = texture2D(uMap, px / uSize).rgb;
      if (wet(w)) c = w;
      vec2 p = vPx * ${(32/64).toFixed(3)};
      float glint = sin(p.x * 0.31 + uTime * 0.9) * sin(p.y * 0.83 - uTime * 0.6) * sin((p.x + p.y) * 0.17 + uTime * 0.4);
      c += uWater.y * smoothstep(0.62, 0.86, glint) * vec3(0.2, 0.23, 0.22);
      // Now and then something stirs below, and a ring spreads.
      vec2 cell = floor(p / 40.0);
      float beat = uTime * 0.24 + hash(cell) * 9.0, turn = floor(beat), age = (beat - turn) * 2.2;
      vec2 spot = (cell + 0.3 + 0.4 * vec2(hash(cell + turn), hash(cell - turn))) * 40.0;
      float ring = abs(length(floor(p) + 0.5 - spot) - age * 10.0);
      c += step(ring, 0.75) * max(1.0 - age, 0.0) * mix(0.5, 1.0, uWater.y) * vec3(0.24, 0.27, 0.26);
      // Foam laps at the banks.
      float reach = ${(64/32).toFixed(1)} * (2.0 + 1.3 * sin(uTime * 1.2 + (p.x - p.y) * 0.13));
      float shore = max(max(dry(vPx + vec2(reach, 0.0)), dry(vPx - vec2(reach, 0.0))), max(dry(vPx + vec2(0.0, reach)), dry(vPx - vec2(0.0, reach))));
      c = mix(c, vec3(0.8, 0.93, 0.95), 0.38 * min(uWater.y, 1.0) * shore);
    } else {
      // Blades of grass catch the light as a gust bends them.
      float blade = smoothstep(0.42, 0.62, c.g);
      c += vAir.x * (0.35 + blade) * smoothstep(0.02, 0.12, c.g - max(c.r, c.b)) * vec3(0.12, 0.12, 0.03);
    }
    c *= vLight;
    gl_FragColor = vec4(applyFog(c), 1.0);
  }
`;function hg(i,t,e=null){let n=[],s=[],r=[],a=[],o=i.w*.95/2,l=i.h*.95/2,c=(x,w,C,E=0)=>{let A=n.length/3;x.forEach((F,v)=>{n.push(...F),s.push(...w[v]),r.push(C,E)}),a.push(A,A+1,A+2,A,A+2,A+3)};for(let x=0;x<i.h;x++)for(let w=0;w<i.w;w++){let C=ui(i,w,x),E=w*.95-o,A=E+.95,F=x*.95-l,v=F+.95,T=w*64,B=T+64,q=x*64,j=q+64,L=i.type[x][w]===Q.WATER?1:0;c([[E,C,v],[A,C,v],[A,C,F],[E,C,F]],[[T,j],[B,j],[B,q],[T,q]],1,L);let N=(W,Y,D,U,K)=>{let nt=W>=0&&W<i.w&&Y>=0&&Y<i.h?ui(i,W,Y):uE;if(nt>=C-1e-4)return;let H=(w+x)%2*64,J=i.h*64+.5,ht=Math.min(J+(C-nt)*dE,i.h*64+Dc-.5);c([[D[0],nt,D[1]],[U[0],nt,U[1]],[U[0],C,U[1]],[D[0],C,D[1]]],[[H,ht],[H+64,ht],[H+64,J],[H,J]],K)};N(w,x+1,[E,v],[A,v],.92),N(w,x-1,[A,F],[E,F],.62),N(w+1,x,[A,v],[A,F],.76),N(w-1,x,[E,F],[E,v],.7)}let h=new ln;h.setAttribute("position",new Pe(n,3)),h.setAttribute("px",new Pe(s,2)),h.setAttribute("look",new Pe(r,2)),h.setIndex(a);let u=Oc(i,t,void 0,e),d=Af(new Ci(u));d.flipY=!1,d.anisotropy=4;let{uTime:f,uDaylight:g,uFogColor:y,uFogRange:m}=te,p=new re({vertexShader:fE,fragmentShader:pE,uniforms:{uMap:{value:d},uSize:{value:new lt(u.width,u.height)},uWater:{value:new lt(e?.sprites.wet??.12,e?.look.sparkle??1)},uTime:f,uDaylight:g,uFogColor:y,uFogRange:m}});p.addEventListener("dispose",()=>d.dispose());let _=new Jt(h,p);return _.userData.boardGround=!0,_}var ug=.95/64,mE=1,gE=2,dg=(i,t)=>i[Math.floor(t*i.length)%i.length];function Nc(i,t){let e=Object.entries(i),n=t*e.reduce((s,[,r])=>s+r,0);return(e.find(([,s])=>(n-=s)<0)??e.at(-1))[0]}function fo(i,t=null){let e=[],n=(d,f,g)=>{for(let y of g)e.push({x:d,y:f,up:0,frames:1,...y})};if(!t){for(let d=0;d<i.h;d++)for(let f=0;f<i.w;f++)n(f,d,yE(i,f,d));return e}let{look:s,sprites:r}=t,{walls:a,ground:o={}}=s,l=ss(i,s),c=(d,f,{scale:g=1,piece:y,...m}={})=>{let[p,_,x]=eg[d],[w,C,E,A,F=1]=y!=null?r.props[d][y]:dg(r.props[d],f(1));return{kind:d,rect:[w,C,E,A],frames:F,scale:(p+_*(f(2)-.5))*g,sway:x,flip:F===1&&d!=="standard"&&f(3)>.5,dx:0,dz:0,...m}},h=Cf(i,s),u=new Set(h.map(([,d,f])=>`${d},${f}`));for(let[d,f,g,y]of h)n(f,g,[c(d,m=>_e(f,g,200+m),{flip:!1,...y})]);for(let d=0;d<i.h;d++)for(let f=0;f<i.w;f++){let g=`${f},${d}`,y=l.get(g),m=C=>_e(f,d,100+C);if(y){y.tower&&a.flag&&m(20)<(a.flags??1)&&n(f,d,[c(a.flag,m,{up:y.height})]);continue}let p={[Q.TREE]:s.tree,[Q.ROCK]:s.rock,[Q.WATER]:s.water}[i.type[d][f]];if(!p||u.has(g))continue;let _=i.type[d][f]===Q.WATER,x=C=>E=>m(C*10+E),w=(C,E)=>(m(C)-.5)*E;if(m(1)<p.share){let C=Nc(p.main,($s(f,d,2.6,11)*1.4+m(2)*.6)%1);n(f,d,[c(C,x(1),{dx:w(4,.24),dz:w(5,.2)})]),!_&&m(6)<p.extra&&n(f,d,[c(Nc(p.low,m(7)),x(2),{scale:.8,dx:m(8)<.5?-.32:.32,dz:.3})])}else _||(n(f,d,[c(Nc(p.low,m(9)),x(3),{scale:1.1,dx:w(10,.3),dz:w(11,.16)})]),m(12)<.5&&n(f,d,[c(Nc(p.low,m(13)),x(4),{scale:.8,dx:m(14)<.5?-.3:.3,dz:.28})]))}if(o.road?.lamps)for(let[d,f,g,y]of lg(i,aa(i,s),o.road))n(d,f,[c(o.road.lamps,m=>_e(d,f,220+m),{dx:g,dz:y})]);return e}function yE(i,t,e){let n=i.type[e][t],s=l=>_e(t,e,100+l),r=(l,c)=>(s(l)-.5)*c,a=[],o=(l,c,h,u=0,d=0,f=0)=>a.push({rect:dg(rg[l],s(c)),scale:h,dx:u,dz:d,sway:f,flip:s(c+50)>.5});if(n===Q.TREE){let l=$s(t,e,4.5,11),c=l>.54?"pine":l>.42?"darkOak":"oak";s(1)<.72?(o(c,2,.52+s(3)*.13,r(4,.24),r(5,.2),1),s(6)<.3&&o("bush",7,.55,s(8)<.5?-.32:.32,.3,.6)):(o("bush",9,.85,r(10,.2),r(11,.1),.7),s(12)<.55&&o("bush",13,.6,s(14)<.5?-.28:.28,.28,.7),s(15)<.18&&o("mushroom",16,.7,r(17,.5),.36))}else n===Q.ROCK&&(s(1)<.6?(o("boulder",2,.48+s(3)*.12,r(4,.2),r(5,.16)),s(6)<.7&&o("rock",7,.5,s(8)<.5?-.28:.28,.3)):(o("rock",9,.8,r(10,.16),-.08),o("rock",11,.55,s(12)<.5?-.24:.24,.26),s(13)<.4&&o("bush",14,.5,s(12)<.5?.26:-.26,.24,.5)));return a}var fg=`
  attribute vec3 aAnchor;
  attribute vec4 aRect;  // atlas pixels: x, y, w, h
  attribute vec4 aLook;  // size scale (negative = mirrored), sway (negative = frames of a fire), phase, shade
  uniform vec4 uBlast;
  uniform vec2 uAtlas;   // size of the art, pixels
  varying vec2 vPx;
  ${hi}
  ${na}

  /** How far the top leans to the right of the screen: with the wind, and away from a blast. */
  float lean() {
    vec2 right = vec2(viewMatrix[0][0], viewMatrix[2][0]);
    float gust = gustAt(aAnchor.xz);
    float flutter = sin(uTime * 1.3 + aLook.z) + 0.5 * sin(uTime * 2.9 + aLook.z * 1.7);
    float bend = flutter * (0.012 + 0.026 * gust) + 0.09 * gust * dot(WIND, right);
    vec2 away = aAnchor.xz - uBlast.xy;
    float dist = length(away);
    float swing = max(uBlast.z - dist * 0.09, 0.0); // farther trees are reached later
    float push = uBlast.w * exp(-dist * 0.4 - swing * 3.4) * sin(swing * 11.0);
    return bend + 0.75 * push * dot(away / max(dist, 0.01), right);
  }

  // Quad corner in world units; the foot stays put and the canopy bends.
  vec2 propLocal() {
    float s = abs(aLook.x) * ${ug.toFixed(6)};
    vec2 local = vec2(position.x * aRect.z, position.y * aRect.w) * s;
    if (aLook.y > 0.0 && position.y > 0.0) local.x += lean() * aLook.y * position.y * position.y;
    vPx = aRect.xy + vec2(aLook.x < 0.0 ? 0.5 - position.x : position.x + 0.5, 1.0 - position.y) * aRect.zw;
    if (aLook.y < 0.0) vPx.x += aRect.z * floor(mod(uTime * 9.0 + aLook.z * 3.0, -aLook.y));
    return local;
  }
`,xE=`
  ${fg}
  ${hn}
  ${Lc}
  uniform vec3 uDaylight;
  varying vec3 vLight;
  void main() {
    vLight = aLook.w * cloudAt(aAnchor.xz) * uDaylight;
    gl_Position = billboard(aAnchor, propLocal());
    float depth = -(viewMatrix * vec4(aAnchor, 1.0)).z;
    vFogDepth = depth;
    vec4 foot = projectionMatrix * viewMatrix * vec4(aAnchor, 1.0);
    veil(foot.xy / foot.w + vec2(0.0, 0.5 * aRect.w * abs(aLook.x) * ${ug.toFixed(6)} * projectionMatrix[1][1] / foot.w), depth);
  }
`,_E=`
  uniform sampler2D uMap;
  uniform vec2 uAtlas;
  varying vec2 vPx;
  varying vec3 vLight;
  ${kc}
  ${ia}
  void main() {
    vec4 c = texture2D(uMap, vPx / uAtlas, -0.5);
    if (c.a < 0.5) discard;
    if (seenThrough()) discard;
    gl_FragColor = vec4(applyFog(c.rgb / c.a * vLight), 1.0);
  }
`,vE=`
  ${fg}
  ${Ic}
  void main() {
    vec2 local = propLocal();
    gl_Position = groundShadow(aAnchor, local);
    vFogDepth = gl_Position.w;
  }
`,wE=`
  uniform sampler2D uMap;
  uniform vec2 uAtlas;
  varying vec2 vPx;
  void main() {
    if (texture2D(uMap, vPx / uAtlas).a < 0.5) discard;
    gl_FragColor = vec4(0.04, 0.06, 0.16, 0.34);
  }
`;function pg(i,t,e=null){let n=[],s=[],r=[],a=i.w*.95/2,o=i.h*.95/2;for(let{x:A,y:F,...v}of fo(i,e))n.push((A+.5+v.dx)*.95-a,ui(i,A,F)+v.up,(F+.5+v.dz)*.95-o),s.push(...v.rect),r.push(v.flip?-v.scale:v.scale,v.frames>1?-v.frames:v.sway,_e(A,F,90)*6.283+A*.35,.9+_e(A,F,91)*.14);let l=new Ze,c=n.length/3;if(!c)return l;let h=Qe(gE),u=new cn;u.instanceCount=c,u.setIndex(h.index),u.setAttribute("position",h.attributes.position),u.setAttribute("aAnchor",new Se(new Float32Array(n),3)),u.setAttribute("aRect",new Se(new Float32Array(s),4)),u.setAttribute("aLook",new Se(new Float32Array(r),4));let{uTime:d,uBlast:f,uDaylight:g,uFogColor:y,uFogRange:m,uFocus:p,uAspect:_}=te,x={value:t},w={value:new lt(...e?.sprites.size??sg)},C=new Jt(u,new re({vertexShader:xE,fragmentShader:_E,uniforms:{uMap:x,uAtlas:w,uTime:d,uBlast:f,uDaylight:g,uFogColor:y,uFogRange:m,uFocus:p,uAspect:_}})),E=new Jt(u,new re({vertexShader:vE,fragmentShader:wE,uniforms:{uMap:x,uAtlas:w,uTime:d,uBlast:f},side:Re,...Uc}));E.renderOrder=mE;for(let A of[C,E])A.frustumCulled=!1,A.raycast=()=>{},l.add(A);return l}var bE=`
  attribute vec3 aAt;
  attribute vec4 aGlow; // reach, height, phase, 1 for the pool on the ground
  attribute vec3 aColor;
  uniform float uTime;
  uniform vec3 uDaylight;
  varying vec2 vUv;
  varying vec3 vColor;
  ${hn}
  void main() {
    vec2 q = vec2(position.x, position.y - 0.5) * 2.0;
    vUv = q;
    float flicker = 0.88 + 0.08 * sin(uTime * 7.3 + aGlow.z) + 0.06 * sin(uTime * 12.1 + aGlow.z * 2.3);
    float dark = clamp(1.5 - dot(uDaylight, vec3(0.333)), 0.35, 1.0);
    vColor = aColor * flicker * dark * (aGlow.w > 0.5 ? 0.42 : 0.5);
    if (aGlow.w > 0.5) gl_Position = projectionMatrix * viewMatrix * vec4(aAt + vec3(q.x, 0.02, q.y) * aGlow.x, 1.0);
    else gl_Position = billboard(aAt, q * aGlow.x * 0.55 + vec2(0.0, aGlow.y));
  }
`,SE=`
  varying vec2 vUv;
  varying vec3 vColor;
  void main() {
    float fall = max(0.0, 1.0 - length(vUv));
    gl_FragColor = vec4(vColor * fall * fall, 1.0);
  }
`;function mg(i,t){let e={...ng,...t.look.glows},n=[],s=[],r=[],a=new kt,o=i.w*.95/2,l=i.h*.95/2;if(fo(i,t).filter(d=>e[d.kind]).forEach((d,f)=>{let[g,y,m]=e[d.kind];for(let p of[0,1])n.push((d.x+.5+d.dx)*.95-o,ui(i,d.x,d.y)+d.up,(d.y+.5+d.dz)*.95-l),s.push(y,m,f*1.7,p),r.push(...a.setHex(g,Te).toArray())}),!n.length)return new Ze;let c=Qe(),h=new cn;h.instanceCount=n.length/3,h.setIndex(c.index),h.setAttribute("position",c.attributes.position),h.setAttribute("aAt",new Se(new Float32Array(n),3)),h.setAttribute("aGlow",new Se(new Float32Array(s),4)),h.setAttribute("aColor",new Se(new Float32Array(r),3));let u=new Jt(h,new re({vertexShader:bE,fragmentShader:SE,uniforms:{uTime:te.uTime,uDaylight:te.uDaylight},transparent:!0,blending:Yl,depthWrite:!1,side:Re}));return u.renderOrder=-1,u.frustumCulled=!1,u.raycast=()=>{},u}var ME=64/.95,po={top:1.06,south:.9,north:.58,east:.74,west:.66},TE={wide:.26,deep:.17,high:.2},EE=[.78,1.02,.74],AE=`
  attribute vec2 px;
  attribute vec3 tint;
  attribute vec3 middle; // of the block
  varying vec2 vPx;
  varying vec3 vLight;
  uniform vec3 uDaylight;
  ${hi}
  ${na}
  ${Lc}
  void main() {
    vPx = px;
    vLight = tint * cloudAt(position.xz) * uDaylight;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vFogDepth = -view.z;
    gl_Position = projectionMatrix * view;
    vec4 heart = projectionMatrix * modelViewMatrix * vec4(middle, 1.0);
    veil(heart.xy / heart.w, heart.w);
  }
`,RE=`
  uniform sampler2D uMap;
  uniform vec2 uAtlas;
  varying vec2 vPx;
  varying vec3 vLight;
  ${ia}
  ${kc}
  void main() {
    if (seenThrough()) discard;
    vec4 c = texture2D(uMap, vPx / uAtlas, -0.5);
    gl_FragColor = vec4(applyFog(c.rgb / max(c.a, 0.01) * vLight), 1.0);
  }
`,If=class{constructor(t,e){Object.assign(this,{world:t,art:e,pos:[],px:[],tint:[],middle:[],index:[]})}add([t,e,n,s],r,a,{side:o="wall",top:l="wallTop",color:c=[1,1,1],topColor:h=c,skip:u=""}={}){let{world:d}=this,f=d.w*.95/2,g=d.h*.95/2,y=Math.min(d.w-1,Math.max(0,Math.floor((t+n)/2))),m=Math.min(d.h-1,Math.max(0,Math.floor((e+s)/2))),p=ui(d,y,m),_=j=>j*.95-f,x=j=>j*.95-g,w=_(t),C=_(n),E=x(e),A=x(s),F=p+r,v=p+a,T=[(w+C)/2,(F+v)/2,(E+A)/2],B=(j,L,N,W,Y,D,U,K)=>{if(u.includes(j))return;let[Z,nt,H,J]=this.art.tiles[D]??this.art.tiles.wall,ht=Math.min(W*64,H),pt=Math.min(Y*ME,J),ut=Z+(N*64%H+H)%H,Et=Math.min(ut,Z+H-ht),Rt=this.pos.length/3;L.forEach(Ct=>{this.pos.push(...Ct),this.tint.push(...K.map($t=>$t*U)),this.middle.push(...T)}),this.px.push(Et,nt+pt,Et+ht,nt+pt,Et+ht,nt,Et,nt),this.index.push(Rt,Rt+1,Rt+2,Rt,Rt+2,Rt+3)},q=a-r;B("s",[[w,F,A],[C,F,A],[C,v,A],[w,v,A]],t,n-t,q,o,po.south,c),B("n",[[C,F,E],[w,F,E],[w,v,E],[C,v,E]],t,n-t,q,o,po.north,c),B("e",[[C,F,A],[C,F,E],[C,v,E],[C,v,A]],e,s-e,q,o,po.east,c),B("w",[[w,F,E],[w,F,A],[w,v,A],[w,v,E]],e,s-e,q,o,po.west,c),B("t",[[w,v,A],[C,v,A],[C,v,E],[w,v,E]],t,n-t,(s-e)*.95,l,po.top,h)}build(t){let e=new ln;e.setAttribute("position",new Pe(this.pos,3)),e.setAttribute("px",new Pe(this.px,2)),e.setAttribute("tint",new Pe(this.tint,3)),e.setAttribute("middle",new Pe(this.middle,3)),e.setIndex(this.index);let{uTime:n,uDaylight:s,uFogColor:r,uFogRange:a,uFocus:o,uAspect:l}=te,c=new Jt(e,new re({vertexShader:AE,fragmentShader:RE,uniforms:{uMap:{value:t},uAtlas:{value:new lt(...this.art.size)},uTime:n,uDaylight:s,uFogColor:r,uFogRange:a,uFocus:o,uAspect:l}}));return c.raycast=()=>{},c}};function CE(i,t,e){let{walls:n}=e,s=ss(t,e),r=(a,o)=>s.get(`${a},${o}`)?.height??0;for(let{x:a,y:o,height:l,tower:c}of s.values()){if(n.ragged){for(let[C,E]of[[0,0],[1,0],[0,1],[1,1]]){let A=Math.max(.12,l*(.45+.85*_e(a*2+C,o*2+E,9)));i.add([a+C/2,o+E/2,a+(C+1)/2,o+(E+1)/2],0,A,{topColor:EE})}continue}let h=c?.07:0,u={n:r(a,o-1),s:r(a,o+1),w:r(a-1,o),e:r(a+1,o)},d=c?"":Object.keys(u).filter(C=>u[C]>=l).join(""),f=Object.fromEntries(Object.entries(u).map(([C,E])=>[C,!E||c&&E<l]));if(i.add([a-h,o-h,a+1+h,o+1+h],0,l,{skip:d}),!n.crenels)continue;let{wide:g,deep:y,high:m}=TE,p=a-h,_=o-h,x=a+1+h,w=o+1+h;for(let C of[.04,.53])f.s&&i.add([p+C*(x-p),w-y,p+C*(x-p)+g,w],l,l+m),f.n&&i.add([p+C*(x-p),_,p+C*(x-p)+g,_+y],l,l+m),f.e&&i.add([x-y,_+C*(w-_),x,_+C*(w-_)+g],l,l+m),f.w&&i.add([p,_+C*(w-_),p+y,_+C*(w-_)+g],l,l+m)}}function PE(i,t,e){let n={side:"timber",top:"timber",color:[.8,.74,.7],topColor:[1.05,1,.95]};for(let[s,r]of aa(t,e)){if(r!=="planks")continue;let[a,o]=s.split(",").map(Number);for(let l of[a+.03,a+.91]){for(let c of[o+.02,o+.5])i.add([l,c,l+.07,c+.07],0,.36,n);i.add([l+.01,o,l+.06,o+1],.25,.31,n)}}}function IE(i,[t,e,n]){let s={side:"timber",top:"timber",color:[.72,.62,.58]};for(let r of[t+.02,e-.1]){i.add([r,n+.06,r+.08,n+.98],0,.98,s);for(let a of[.2,.7])i.add([r-.015,n+.05,r+.095,n+.99],a,a+.07,{...s,color:[.3,.28,.34]})}}var Xs=(i,t,e)=>i.type[e]?.[t]===Q.WATER;function LE(i,t){for(let{gx:e,gy:n}of t.centerTiles)for(let[s,r]of[[-1,n],[1,n+.86]])if(!(!Xs(t,e,n+s)&&!Xs(t,e-1,n+s)&&!Xs(t,e+1,n+s))&&!t.centerTiles.some(a=>a.gx===e&&a.gy===n+s)){i.add([e,r,e+1,r+.14],0,.26);for(let a of[-1,1]){if(t.centerTiles.some(l=>l.gx===e+a&&l.gy===n))continue;let o=a<0?e-.05:e+.83;i.add([o,r-.04,o+.22,r+.18],0,.46)}}}function kE(i,t){let e=[...new Set(t.centerTiles.map(l=>l.gx))],n=Math.min(...t.centerTiles.map(l=>l.gy)),s=Math.min(...e),r=Math.max(...e);for(let l of e){let c=n-1;for(;c>0&&!Xs(t,l,c);)c--;if(!Xs(t,l,c))continue;let h=c;for(;Xs(t,l,h-1);)h--;for(let u of[0,1]){let d=p=>_e(l*2+u,3,p),f=l+u/2,g=f+.5,y=[.3+.62*d(21),.2+.55*d(22)];i.add([f,c+1-y[0],g,c+1.04],0,.11),i.add([f,h-.04,g,h+y[1]],0,.11);let m=l===s&&!u?f:l===r&&u?g-.16:null;if(m!=null&&(i.add([m,c+1.02-y[0]*.8,m+.16,c+1.04],.11,.4),i.add([m,h-.04,m+.16,h+y[1]*.7],.11,.36)),d(23)<.6){let p=h+.9+(c-h-.5)*d(24),_=.16+.16*d(25);i.add([f+.1,p,f+.1+_,p+_*.8],0,.05+.1*d(26),{color:[.8,.86,.9]})}}}let a=t.centerTiles.length?(s+r+1)/2:0,o=n-1;for(;o>0&&!Xs(t,Math.floor(a),o);)o--;for(let l of[-1,1])i.add([a+l-.2,o-.2,a+l+.2,o+.2],0,l<0?.3:.16,{color:[.86,.9,.94]})}function gg(i,t,{look:e,sprites:n}){let s=new If(i,n);return e.walls&&CE(s,i,e),e.gate&&IE(s,e.gate),e.ground?.decks&&PE(s,i,e),e.bridge==="whole"&&LE(s,i),e.bridge==="broken"&&kE(s,i),s.index.length?s.build(t):new Ze}function yg(i){return i.w*.95/2}function xg(i){return i.h*.95/2}var Fc=(i,t)=>is[i]?`stages/${i}-${t}.webp`:null;async function Lf(i){let[t,e]=await Promise.all([Rc(Fc(i,"ground")??"terrain.webp"),Rc(Fc(i,"props")??"props.webp")]);return{tiles:t,props:e,stage:is[i]?{look:is[i],sprites:ig[i],props:e}:null}}async function kf(i){let[t,e]=await Promise.all([Lf(i),ea(Fc(i,"props")??"props.webp")]);return{...t,texture:e}}function _g(i){Cc("stages",new Set([Fc(i,"props")]))}function vg(i,{tiles:t,texture:e,stage:n}){let s=new Ze;return s.add(hg(i,t,n),pg(i,e,n)),n&&s.add(gg(i,e,n),mg(i,n)),s}var UE=[38,100],DE=1e3/30,OE=500,Uf=window.matchMedia("(prefers-reduced-motion: reduce)");function NE(i){i.traverse(t=>{t.geometry&&t.geometry.dispose(),t.material&&t.material.dispose()})}var Bc=class{constructor(t,e){this.container=t,this._useWorld(e),this.scene=new gc,te.uFogRange.value.set(...UE),this.camera=new yn(50,t.clientWidth/t.clientHeight,.1,200),this.renderer=new io({antialias:!1,stencil:!0,powerPreference:"high-performance"}),this.renderer.setSize(t.clientWidth,t.clientHeight),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5)),t.appendChild(this.renderer.domElement),this.needsRender=!0,this.lastInteractionTime=0,this.lastFrameTime=0,this._frameCount=0,this._loopActive=!1,this._cameraActive=!1,this._tweensActive=!1,this._blastStart=0,this.frameHooks=[],this.pulseMaterials=[],this.tilesGroup=new Ze,this.scene.add(this.tilesGroup),this.terrainReady=this._rebuildTerrain(),this._resize=this._resize.bind(this),this._animate=this._animate.bind(this),window.addEventListener("resize",this._resize),this._resize()}_useWorld(t){this.world=t,this.hw=yg(t),this.hh=xg(t)}worldPos(t,e,n){let s=n||new P;return s.set(t*.95-this.hw+.95/2,this.surfaceY(t,e),e*.95-this.hh+.95/2),s}surfaceY(t,e){return ui(this.world,t,e)}async warmUp(){await this.renderer.compileAsync(this.scene,this.camera);let t=[];this.scene.traverse(e=>{!e.material||e.visible||(e.visible=!0,t.push(e))}),this.renderer.render(this.scene,this.camera);for(let e of t)e.visible=!1;this.markDirty()}markDirty(){this.needsRender=!0,this._loopActive||this.start()}setPresentationActive({camera:t=this._cameraActive,tweens:e=this._tweensActive}={}){this._cameraActive=t,this._tweensActive=e,(t||e)&&this.markDirty()}requestRender(){this.lastInteractionTime=performance.now(),this.markDirty()}setWorld(t){this._useWorld(t),this.terrainReady=this._rebuildTerrain()}async _rebuildTerrain(){let{world:t}=this;try{let e=await kf(t.look).catch(n=>(console.error(`[terrain] art of ${t.look??"the land"} failed to load`,n),kf()));if(t!==this.world)return;this.scene.remove(this.tilesGroup),NE(this.tilesGroup),this.tilesGroup=vg(t,e),this.scene.add(this.tilesGroup),_g(t.look),this.requestRender()}catch(e){console.error("[terrain] the board could not be built",e)}}_resize(){let t=this.container.clientWidth,e=this.container.clientHeight;this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),te.uAspect.value=this.camera.aspect,this.renderer.setSize(t,e),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5)),this.requestRender()}start(){this._loopActive||(this._loopActive=!0,requestAnimationFrame(this._animate))}_animate(t){if(requestAnimationFrame(this._animate),this._frameCount++,!(this._cameraActive||this._tweensActive)&&!this.needsRender){let n=t-this.lastInteractionTime>OE;if(n&&(Uf.matches||t-this.lastFrameTime<DE-2)||!n&&this._frameCount%2!==0)return}this.lastFrameTime=t,this._render(t)}_render(t){te.uTime.value=t/1e3%3600,te.uBlast.value.z=Math.max(0,t-this._blastStart)/1e3,this.camera.updateMatrixWorld();for(let s of this.frameHooks)s(t);let e=.6+.4*Math.sin(t*.004),n=this.pulseMaterials;for(let s=0;s<n.length;s++)n[s].opacity=(s%2===0?.4:.7)*e;this._drawShaken(t),this.needsRender=!1}shake(t,e=220){this._shake={strength:Math.min(.22,t),start:performance.now(),duration:e}}blast({x:t,z:e},n=1){Uf.matches||(this._blastStart=performance.now(),te.uBlast.value.set(t,e,0,n))}_drawShaken(t){let e=this._shake,n=e?1-(t-e.start)/e.duration:0;if(n<=0||Uf.matches){this._shake=null,this.renderer.render(this.scene,this.camera);return}let s=this.camera.position,r=s.x,a=s.y,o=s.z,l=e.strength*Math.min(1,n)**2;s.set(r+Math.sin(t*.09)*l,a+Math.sin(t*.13+1)*l*.7,o+Math.cos(t*.11)*l),this.renderer.render(this.scene,this.camera),s.set(r,a,o)}};var wg=[3120639,8015359],bg={knight:[3844351,16751135],mage:[9449727,65456],monk:[16754688,16770560],ghoul:[65458,16722492],lancer:[2063359,16761856],hunter:[16753152,16730650],assassin:[10493951,16728024],berserker:[16718362,3112447],witch:[16716868,3524863],ninja:[46335,16719706],samurai:[16727967,4902143],werewolf:[3833087,4190463],paladin:[16761370,2068479],exorcist:[13644031,16765471],bandit:[16727314,16756736],ranger:[2096970,12779290],blacksmith:[16742912,16764928],alchemist:[16723888,7077674],vampire:[16714298,9379839],necromancer:[1245066,16763946],barbarian:[16747050,16726554],cannibal:[11075346,16742930],shaman:[1237247,2817960],oracle:[16764703,16747039],amazon:[1245120,16753706],gladiator:[16758062,16723502],druid:[5963562,16758858],demon:[16722442,16747034],fallen:[11061503,5918207],treant:[16745504,9109306]},FE={style:"slash",weight:1},BE={mage:{style:"blow"},monk:{style:"blow",weight:.85},bandit:{weight:.85},barbarian:{weight:1.3},knight:{weight:1.15},ghoul:{style:"claw"},lancer:{style:"stab"},hunter:{projectile:"arrow"},assassin:{weight:.8},berserker:{weight:1.4},witch:{projectile:"orb"},ninja:{weight:.8},werewolf:{style:"claw"},exorcist:{style:"blow",weight:1.2},ranger:{projectile:"arrow"},blacksmith:{style:"blow",weight:1.25},alchemist:{projectile:"potion",arc:.9,spin:9,bubbles:!0},vampire:{style:"claw"},necromancer:{style:"blow"},cannibal:{projectile:"dart",drive:!0,speed:17},shaman:{projectile:"orb"},oracle:{projectile:"orb"},amazon:{projectile:"spear",arc:.45,drive:!0,speed:11},gladiator:{style:"blow",weight:1.1},druid:{weight:1.25},demon:{style:"claw"},fallen:{weight:1.1},treant:{projectile:"branch",arc:.6,spin:7,drive:!0,speed:10,weight:1.3}};function mo(i){let[t,e]=bg[i]??wg;return{...FE,color:t,accent:e,...BE[i]}}var Df=2097018,HE={brave:{kind:"aura",color:16747034},dominate:{kind:"strike",windUp:"hop",steal:!0},arcaneBolt:{kind:"bolt",stage:"spell"},manaDrain:{kind:"bolt",steal:!0},mantra:{kind:"aura",color:16762911},chakra:{kind:"aura",heal:!0,color:Df},weaken:{kind:"strike",windUp:"prowl",style:"claw",steal:!0},feast:{kind:"strike",stage:"skill",windUp:"prowl",style:"claw",steal:!0},impale:{kind:"strike",windUp:"pump"},pierce:{kind:"strike",stage:"skill",windUp:"pump"},focus:{kind:"aura",color:16761370},snipe:{kind:"bolt",stage:"skill",windUp:"aim",role:"attack",projectile:"arrow"},cripple:{kind:"strike",windUp:"hop",steal:!0},execute:{kind:"strike",stage:"skill",windUp:"hop"},berserk:{kind:"strike",stage:"skill",windUp:"spin"},bloodlust:{kind:"aura",color:16718382},hex:{kind:"bolt",steal:!0},drain:{kind:"bolt",stage:"spell",steal:!0},blind:{kind:"strike",windUp:"spin",steal:!0},shuriken:{kind:"bolt",stage:"skill",windUp:"spin",role:"attack",style:"slash",projectile:"shuriken",spin:26},iaido:{kind:"aura",color:3847423},chokuto:{kind:"strike",stage:"skill",windUp:"hop"},bite:{kind:"strike",stage:"skill",windUp:"prowl",style:"claw"},howl:{kind:"aura",color:5926399},sacrifice:{kind:"holy",heal:!0,color:Df},judgement:{kind:"strike",stage:"spell"},sanctuary:{kind:"holy",color:16769066},exorcise:{kind:"holy",stage:"spell"},raid:{kind:"strike",windUp:"hop",steal:!0},ambush:{kind:"strike",stage:"skill",windUp:"hop"},windWalk:{kind:"aura",color:2817976},powerShot:{kind:"bolt",stage:"skill",windUp:"aim",role:"attack",projectile:"arrow"},forge:{kind:"aura",color:16742930},fortify:{kind:"aura",color:16753178},poison:{kind:"bolt",role:"attack",projectile:"potion",arc:.9,spin:9,bubbles:!0,color:7077658},concoct:{kind:"bolt",stage:"spell",role:"attack",projectile:"potion",arc:.9,spin:9,bubbles:!0},gaze:{kind:"bolt",steal:!0},bloodSuck:{kind:"strike",stage:"skill",windUp:"prowl",style:"claw",steal:!0},debilitate:{kind:"bolt",steal:!0},reanimate:{kind:"holy",color:1245066},warCry:{kind:"aura",color:16734746},meteorKick:{kind:"leap",windUp:"spring"},gnaw:{kind:"strike",stage:"skill",windUp:"prowl",style:"claw",steal:!0},infect:{kind:"bolt",role:"attack",projectile:"dart",drive:!0,speed:17,bubbles:!0,color:7077658},vodoo:{kind:"bolt"},spiritForm:{kind:"holy"},foresight:{kind:"aura",color:2802943},overheal:{kind:"aura",heal:!0,color:Df},skewer:{kind:"bolt",stage:"skill",windUp:"pump",role:"attack",projectile:"spear",arc:.45,drive:!0,speed:14},rapid:{kind:"aura",color:16769055},charge:{kind:"aura",color:16726554},endure:{kind:"aura",color:16765471},link:{kind:"aura",color:5963562},bearForm:{kind:"holy",color:3866474},possess:{kind:"aura",color:16722442},hellFire:{kind:"strike",stage:"spell",color:16734738},unholyLight:{kind:"holy",stage:"spell",color:8011263},repent:{kind:"holy",stage:"spell",color:16771504},entangle:{kind:"aura",color:13141034},crushingBough:{kind:"strike",stage:"skill",windUp:"pump",style:"blow"}};function Hc(i,t){let[e,n]=bg[t]??wg,s=HE[i?.effectKey]??zE(i);return{stage:"support",color:e,accent:s.color?e:n,...s}}function zE(i){return i?.target!=="enemy"?{kind:"aura",color:16762911}:(i.range||1)>2?{kind:"bolt"}:{kind:"strike",windUp:"hop"}}var Sg={1:{color:11128063,strength:.3},2:{color:16752688,strength:.85},3:{color:11820287,strength:1.05}};var Of=[512,1472],Mg={slash:[[292,4,144,144],[4,236,144,144],[156,236,144,144],[308,236,144,144],[4,388,144,144],[156,388,144,144],[308,388,144,144]],claw:[[244,932,96,96],[348,932,96,96],[4,1052,96,96],[108,1052,96,96],[212,1052,96,96],[316,1052,96,96]],hit:[[4,812,112,112],[124,812,112,112],[244,812,112,112],[364,812,112,112],[4,932,112,112],[124,932,112,112]],stab:[[4,1156,144,56],[156,1156,144,56],[308,1156,144,56],[4,1220,144,56],[156,1220,144,56],[308,1220,144,56]],ripple:[[4,540,128,128],[140,540,128,128],[276,540,128,128],[4,676,128,128],[140,676,128,128],[276,676,128,128]],sigil:[[92,4,192,192]],orb:[[4,1284,56,56],[68,1284,56,56],[132,1284,56,56],[196,1284,56,56]],twinkle:[[318,1348,36,36],[362,1348,36,36],[406,1348,36,36],[450,1348,36,36],[4,1412,36,36]],plus:[[300,1412,24,24]],puff:[[260,1284,56,56],[324,1284,56,56],[388,1284,56,56],[452,1284,56,56],[4,1348,56,56],[68,1348,56,56]],pillar:[[4,4,80,224]],bubble:[[48,1412,28,28],[84,1412,28,28],[120,1412,28,28],[156,1412,28,28],[192,1412,28,28]],gem:[[132,1348,40,48]],cursor:[[270,1348,40,36]],chevron:[[420,1052,60,68]],dart:[[52,1456,28,12]],arrow:[[420,1412,56,12]],dagger:[[4,1456,40,12]],spear:[[332,1412,80,12]],shuriken:[[228,1412,28,28]],potion:[[264,1412,28,26]],branch:[[180,1348,82,36]]};var Nf=128,GE=6,VE={grass:13485979,dirt:14267527,water:14085362,stoneRed:14204084,stoneBlue:12371162,stoneGold:14864284},$E=window.matchMedia("(prefers-reduced-motion: reduce)"),WE=`
  attribute vec4 aBirth; // where it rose (x, y, z) and when
  attribute vec4 aThrow; // speed over the ground (x, z), height it climbs, seconds it lasts
  attribute vec4 aLook;  // color, size
  uniform vec3 uDaylight;
  varying vec2 vUv;      // -1..1 across the puff
  varying vec3 vColor;
  varying vec3 vPuff;    // age 0..1, art pixels across, seed
  ${hi}
  ${hn}
  void main() {
    float seconds = uTime - aBirth.w, age = seconds / aThrow.w;
    vUv = vec2(position.x, position.y - 0.5) * 2.0;
    vColor = aLook.rgb * uDaylight;
    if (age < 0.0 || age >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } // spent
    float glide = 1.0 - exp(-5.0 * seconds); // off quickly, then held back by the air
    vec2 at = aBirth.xz + aThrow.xy * glide * 0.2 + WIND * 0.3 * seconds * age;
    float size = aLook.w * (0.45 + 0.55 * glide + 0.25 * age);
    vPuff = vec3(age, floor(size * 32.0) + 1.0, fract(aBirth.w * 7.3 + aThrow.x));
    gl_Position = billboard(vec3(at.x, aBirth.y, at.y), vUv * 0.5 * size + vec2(0.0, size * 0.32 + aThrow.z * glide));
  }
`,XE=`
  varying vec2 vUv;
  varying vec3 vColor;
  varying vec3 vPuff;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    vec2 cell = floor((vUv * 0.5 + 0.5) * vPuff.y), p = (cell + 0.5) / vPuff.y * 2.0 - 1.0; // drawn in art pixels
    float side = vPuff.z * 1.2 - 0.6; // three billows, never quite the same
    float body = min(length(p + vec2(0.0, 0.18)) - 0.66, min(length(p - vec2(-0.42 + side * 0.3, -0.12)) - 0.5, length(p - vec2(0.36, 0.2 + side * 0.3)) - 0.52));
    if (body > 0.0 || hash(cell + vPuff.z) < smoothstep(0.42, 1.0, vPuff.x) * (1.2 + body)) discard; // crumbles from the rim
    float shade = p.y + 0.5 * p.x * side > 0.12 ? 1.0 : p.y > -0.4 ? 0.88 : 0.74;
    float a = 0.8 * (1.0 - 0.55 * vPuff.x);
    gl_FragColor = vec4(vColor * shade * a, a); // premultiplied
  }
`,zc=class{constructor(t){this.view=t,this._next=0,this._clearAt=-1,this._color=new kt;let e=Qe(),n=new cn;n.instanceCount=Nf,n.setIndex(e.index),n.setAttribute("position",e.attributes.position);let s=r=>{let a=new Se(new Float32Array(Nf*4).fill(-1),4);return a.setUsage(Qr),n.setAttribute(r,a),a};this._birth=s("aBirth"),this._throw=s("aThrow"),this._look=s("aLook"),this.mesh=new Jt(n,new re({vertexShader:WE,fragmentShader:XE,uniforms:{uTime:te.uTime,uDaylight:te.uDaylight},transparent:!0,premultipliedAlpha:!0,depthWrite:!1})),this.mesh.visible=!1,this.mesh.frustumCulled=!1,this.mesh.renderOrder=GE,this.mesh.raycast=()=>{},t.scene.add(this.mesh),t.frameHooks.push(()=>{this.mesh.visible=te.uTime.value<this._clearAt})}kick(t,{size:e=1,count:n=4,dx:s=0,dz:r=0,pace:a=1}={}){if($E.matches)return;let o=te.uTime.value,l=s!==0||r!==0,c=Math.atan2(r,s);this._color.setHex(this._colorAt(t),Te);let{r:h,g:u,b:d}=this._color;for(let f=0;f<n;f++){let g=(f+Math.random())/n,y=l?c+(g-.5)*1.9:g*Math.PI*2,m=e*(1.5+Math.random()*1.7),p=(.5+Math.random()*.35)*(.7+.3*e),_=this._next;this._next=(_+1)%Nf,this._birth.setXYZW(_,t.x+Math.cos(y)*.12*e,t.y+.01,t.z+Math.sin(y)*.12*e,o),this._throw.setXYZW(_,Math.cos(y)*m,Math.sin(y)*m,e*(.05+Math.random()*.14),p/Math.max(1,a)),this._look.setXYZW(_,h,u,d,(.34+Math.random()*.2)*(.5+.5*e)),this._clearAt=Math.max(this._clearAt>o+5?0:this._clearAt,o+p)}this._birth.needsUpdate=this._throw.needsUpdate=this._look.needsUpdate=!0}_colorAt(t){let{world:e}=this.view,n=Ca(e,t);return VE[n?Pf(e,n.gx,n.gy):"grass"]}};var se=(i,t,e)=>i+(t-i)*e,rs=i=>i<0?0:i>1?1:i,ae=i=>1-(1-i)**3,go=i=>i**3,ee=i=>Math.sin(rs(i)*Math.PI),as=(i,t=1.5,e=4.5)=>Math.exp(-e*i)*Math.cos(i*t*Math.PI*2)*(1-i),zt=(i,t,e)=>rs((i-t)/(e-t));var Gc=160,Tg=.95/32/2,Ff=Math.PI*2,os=.62,yo=1.15,KE=`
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
  ${hn}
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
`,YE=`
  uniform sampler2D uMap;
  varying vec2 vPx;
  varying vec2 vEdge;
  varying vec4 vColor;
  varying float vGlow;
  varying float vBlur;
  void main() {
    vec2 uv = vPx / vec2(${Of[0]}.0, ${Of[1]}.0);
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
`,Bf=new Set(["slash","claw","hit","stab","ripple","sigil","orb","twinkle","plus","pillar","bubble","cursor","chevron"]),Vc=class{constructor(t,e){this.view=t,this.tween=e,this._free=Array.from({length:Gc},(o,l)=>Gc-1-l),this._color=new kt,this.shine=.6,this._dust=new zc(t);let n=Qe(),s=new cn;s.instanceCount=0,s.setIndex(n.index),s.setAttribute("position",n.attributes.position);let r=(o,l)=>{let c=new Se(new Float32Array(Gc*l),l);return c.setUsage(Qr),s.setAttribute(o,c),c};this._attrs={anchor:r("aAnchor",3),rect:r("aRect",4),shape:r("aShape",4),color:r("aColor",4),kind:r("aKind",2)},this._geo=s,this._live=0;let a=new re({vertexShader:KE,fragmentShader:YE,uniforms:{uMap:{value:null}},transparent:!0,premultipliedAlpha:!0,depthWrite:!1,side:Re});this.mesh=new Jt(s,a),this.mesh.frustumCulled=!1,this.mesh.visible=!1,this.mesh.renderOrder=10,this.mesh.raycast=()=>{},t.scene.add(this.mesh),this.ready=ea("fx.webp").then(o=>{a.uniforms.uMap.value=o,this._ready=!0,this._refresh()}).catch(o=>console.error("[effects] art failed to load",o))}_refresh(){this.mesh.visible=!!this._ready&&this._live>0,this._geo.instanceCount=this.mesh.visible?Gc:0}sprite(t,{color:e=16777215}={}){let n=this._free.pop();if(n==null)return null;this._live++,this._refresh();let{anchor:s,rect:r,shape:a,color:o,kind:l}=this._attrs,c=Mg[t];this._color.setHex(e,Te);let{r:h,g:u,b:d}=this._color,f=Bf.has(t)?1:0;return{set:(g,y,m,{up:p=0,scale:_=1,stretch:x=1,roll:w=0,alpha:C=1,t:E=0,flat:A=!1}={})=>{let F=c[Math.min(c.length-1,Math.floor(E*c.length))];s.setXYZ(n,g,y,m),l.setXY(n,f,p),r.setXYZW(n,...F),a.setXYZW(n,F[2]*Tg*_,F[3]*Tg*_*x,w,A?1:0),o.setXYZW(n,h,u,d,C),s.needsUpdate=l.needsUpdate=r.needsUpdate=a.needsUpdate=o.needsUpdate=!0},free:()=>{a.setXYZW(n,0,0,0,0),a.needsUpdate=!0,this._free.push(n),this._live--,this._refresh()}}}play(t,e,n,{color:s,delay:r=0}={}){let a=Bf.has(t)?this.shine:1,o=()=>{let l=this.sprite(t,{color:s});if(!l)return;let c=h=>{let u=n(h);l.set(u.x,u.y,u.z,{t:h,...u,alpha:(u.alpha??1)*a})};c(0),this.tween.add({duration:e,ease:Gi,onUpdate:c,onComplete:l.free})};r>0?this.tween.add({duration:r,onUpdate(){},onComplete:o}):o()}screenAngle(t,e){let n=this.view.camera.matrixWorldInverse.elements;return Math.atan2(n[1]*t+n[9]*e,n[0]*t+n[8]*e)}slash(t,e,n,{color:s,claw:r=!1,mirrored:a=!1,scale:o=1}){let l=this.screenAngle(e,n)+(a?Math.PI:0),c=r?"claw":"slash";this.play(c,r?260:240,()=>({x:t.x,y:t.y,z:t.z,up:os,roll:r?a?Math.PI/2:0:l,scale:o*(r?.95:.85),stretch:a&&!r?-1:1,alpha:yo}),{color:s})}stab(t,e,n,{color:s}){let r=this.screenAngle(e,n);this.play("stab",260,()=>({x:t.x,y:t.y,z:t.z,up:os,roll:r,scale:1.1,alpha:yo}),{color:s})}lightBlow(t,e,n,s,{color:r,accent:a,scale:o=1}){let l=this.screenAngle(n,s),c=(h,u,d,f,g)=>this.play(h,d,y=>({x:e.x,y:e.y,z:e.z,up:os,...f,alpha:Math.min(1,(1-y)*3)}),{color:g,delay:u});if(t==="claw")for(let[h,u]of[-.35,.95].entries())c("claw",h*85,300,{roll:u,scale:(1.2+h*.2)*o},h?a:r);else if(t==="stab")for(let[h,u]of[.14,0].entries())c("stab",h*80,280,{roll:l+u,scale:(1.1+h*.3)*o,stretch:.6},h?r:a);else c("slash",0,280,{roll:l+.5,scale:1.15*o},r),c("slash",85,300,{roll:l+Math.PI-.5,scale:1.25*o,stretch:-1},a);this.shards(e,l,{colors:[r,a],reach:o})}shards(t,e,{colors:n,count:s=4,reach:r=1}){let a=this.view.camera.matrixWorldInverse.elements;for(let o=0;o<s;o++){let l=e+((o+Math.random())/s-.5)*2.2,c=r*(.8+Math.random()*.7);this.play("stab",260+Math.random()*160,h=>{let u=.25+c*xl(h),d=Math.cos(l)*u;return{x:t.x+a[0]*d,y:t.y,z:t.z+a[8]*d,up:os+Math.sin(l)*u,roll:l,scale:.42*(1-.4*h),alpha:1-h*h,t:.35}},{color:n[o%n.length],delay:40})}}glint(t,{color:e,up:n=.75}){this.play("twinkle",300,s=>({x:t.x,y:t.y,z:t.z,up:n,roll:-s*1.2,scale:1.4,alpha:1-s*s}),{color:e})}impact(t,{color:e,scale:n=1,alpha:s=1}){let r=Math.random()*Ff;this.play("hit",300,()=>({x:t.x,y:t.y,z:t.z,up:os,roll:r,scale:.8*n,alpha:s}),{color:e}),this.burst(t,{color:e,count:4,spread:.55})}burst(t,{color:e=16777215,count:n=6,spread:s=.7,sprite:r="twinkle"}={}){for(let a=0;a<n;a++){let o=Math.random()*Ff,l=s*(.5+Math.random()*.7),c=.5+Math.random()*.5;this.play(r,380+Math.random()*160,h=>({x:t.x+Math.cos(o)*l*h,z:t.z+Math.sin(o)*l*h,y:t.y,up:os+c*h-1.1*h*h,scale:.5,alpha:1-h*h}),{color:e})}}dust(t,e=1,{count:n=4,dx:s=0,dz:r=0}={}){this._dust.kick(t,{size:e,count:n,dx:s,dz:r,pace:this.tween.timeScale})}sigil(t,e,n){this.play("sigil",e,s=>({x:t.x,y:t.y+.03,z:t.z,flat:!0,roll:s*1.6,scale:.42+.16*xl(Math.min(1,s*3)),alpha:Math.min(1,s*6,(1-s)*4)}),{color:n}),this.rise(t,{color:n,count:7,duration:e})}rise(t,{color:e=16777215,count:n=8,duration:s=600,sprite:r="twinkle",radius:a=.42}={}){for(let o=0;o<n;o++){let l=o/n*Ff+Math.random(),c=a*(.5+Math.random()*.5);this.play(r,s*.6,h=>({x:t.x+Math.cos(l)*c,z:t.z+Math.sin(l)*c,y:t.y,up:.1+h*1.25,scale:r==="plus"?.75:.55,alpha:Math.min(1,(1-h)*2.5)}),{color:e,delay:o/n*s*.4})}}ripple(t,{color:e=16777215,scale:n=1,closing:s=!1}={}){this.play("ripple",380,r=>({x:t.x,y:t.y+.03,z:t.z,flat:!0,scale:.8*n,t:s?1-r:r}),{color:e})}empower(t,e){this._strands(t,e,{rising:!0}),this._arrows(t,e[0],1),this.ripple(t,{color:e[1],scale:1.1})}afflict(t,e){this._strands(t,e,{rising:!1}),this._arrows(t,e[0],-1),this.ripple(t,{color:e[1],scale:1.2,closing:!0})}mend(t,e){this._strands(t,e,{rising:!0,sprite:"plus"}),this.pillar(t,{color:e[0],duration:900})}_strands(t,e,{rising:n,sprite:s="twinkle",scale:r=.75,count:a=12}){for(let o=0;o<a;o++){let l=o%2,c=l*Math.PI-(o>>1)*.55;this.play(l?"twinkle":s,700,h=>{let u=n?h:1-h,d=n?.46-.16*h:.52-.34*h,f=c+h*5.5;return{x:t.x+Math.cos(f)*d,y:t.y,z:t.z+Math.sin(f)*d,up:.08+u*1.35,scale:r,alpha:Math.min(1,h*8,(1-h)*3)}},{color:e[l],delay:o*42})}}_arrows(t,e,n){let s=this.view.camera.matrixWorldInverse.elements;for(let[r,a]of[-.36,.36].entries())this.play("chevron",620,o=>({x:t.x+s[0]*a,y:t.y,z:t.z+s[8]*a,up:.72+n*(xl(o)-.5)*.9,roll:n*Math.PI/2,scale:.42,alpha:Math.min(1,o*6,(1-o)*3)*.9}),{color:e,delay:r*150})}stream(t,e,n,{count:s=9,duration:r=430}={}){for(let a=0;a<s;a++){let o=.25+.45*(a*.37%1),l=(a%3-1)*.3;this.play(a%3?"twinkle":"orb",r,c=>{let h=c*c*(3-2*c),u=4*c*(1-c),d=e.x-t.x,f=e.z-t.z;return{x:t.x+d*h-f*l*u*.4,y:t.y+(e.y-t.y)*h,z:t.z+f*h+d*l*u*.4,up:os+o*u,scale:a%3?.85:.55,alpha:Math.min(1,c*6,(1-c)*5)}},{color:n[a%2],delay:a*36})}return new Promise(a=>{this.tween.add({duration:r,onUpdate(){},onComplete:a})})}pillar(t,{color:e=16762911,duration:n=700}={}){this.play("pillar",n,s=>({x:t.x,y:t.y,z:t.z,up:1.5,scale:.9,alpha:Math.min(1,s*5,(1-s)*2.5)*.7}),{color:e}),this.ripple(t,{color:e})}projectile(t,e,n,{color:s,speed:r=13,arc:a=0,spin:o=0,scale:l=1,comet:c,glow:h=1,onMove:u=null}){let d=n.x-e.x,f=n.y-e.y,g=n.z-e.z,y=Math.max(160,Math.hypot(d,g)/r*1e3),m=this.screenAngle(d,g),p=Math.sign(Math.cos(m))||1,_=this.sprite("stab",{color:c[0]}),x=this.sprite("orb",{color:c[1]}),w=Bf.has(t),C=this.sprite(t,{color:w?s:void 0}),E=h*this.shine,A=w?Math.max(1,this.shine):1,F=se(.16,.08,h),v=d/(Math.hypot(d,g)||1),T=g/(Math.hypot(d,g)||1),B=0;return new Promise(q=>{this.tween.add({duration:y,ease:Gi,onUpdate:j=>{let L=e.x+d*j,N=e.y+f*j,W=e.z+g*j,Y=os+a*4*j*(1-j);u?.(L,N,W,Y,j);let D=m+a*(1-2*j)*p;C?.set(L,N,W,{up:Y,t:j*3%1,roll:o?j*o:D,scale:.9*l,alpha:A});let U=Math.min(1,j*5);x?.set(L,N,W,{up:Y,t:j*5%1,scale:1.3+.1*Math.sin(j*40),alpha:.6*E}),_?.set(L-v*.75*U,N,W-T*.75*U,{up:Y,t:.35,roll:D,scale:.4+.75*U,stretch:.9,alpha:E}),j-B>F&&(B=j,this.play("twinkle",260,K=>({x:L,y:N,z:W,up:Y,scale:.6*l*(1-K*.5),alpha:1-K}),{color:c[1]}))},onComplete:()=>{for(let j of[C,x,_])j?.free();q()}})})}};var oa={knight:{size:[512,2440],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:97,h:128,ox:-51,oy:120,at:[0,855,97,855,194,855,291,855,388,855,0,983,97,983,194,983,291,983]},null,{w:77,h:108,ox:-40,oy:98,at:[356,1903,433,1903,0,2011,77,2011,154,2011,231,2011,308,2011,385,2011,0,2119]},{w:103,h:126,ox:-36,oy:118,at:[388,983,0,1111,103,1111,206,1111,309,1111,0,1237,103,1237,206,1237,309,1237]}],slash:[{w:220,h:155,ox:-90,oy:147,at:[0,0,220,0,0,155,220,155,0,310,220,310]},null,{w:219,h:130,ox:-89,oy:99,at:[0,465,219,465,0,595,219,595,0,725,219,725]},{w:232,h:108,ox:-66,oy:98,at:[0,1363,232,1363,0,1471,232,1471,0,1579,232,1579]}],spellcast:[{w:108,h:106,ox:-54,oy:100,at:[77,2119,185,2119,293,2119,401,2119,0,2227,108,2227,216,2227]},null,{w:108,h:108,ox:-54,oy:98,at:[0,1687,108,1687,216,1687,324,1687,0,1795,108,1795,216,1795]},{w:74,h:106,ox:-42,oy:98,at:[324,2227,398,2227,0,2333,74,2333,148,2333,222,2333,296,2333]}],hurt:[{w:89,h:108,ox:-34,oy:98,at:[324,1795,413,1795,0,1903,89,1903,178,1903,267,1903]}]}},mage:{size:[512,1224],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"thrust",death:"hurt"},anims:{walk:[{w:74,h:111,ox:-32,oy:101,at:[416,246,0,358,74,358,148,358,222,358,296,358,370,358,0,469,74,469]},null,{w:74,h:108,ox:-32,oy:100,at:[360,580,434,580,0,689,74,689,148,689,222,689,296,689,370,689,0,797]},{w:90,h:104,ox:-36,oy:98,at:[114,1009,204,1009,294,1009,384,1009,0,1113,90,1113,180,1113,270,1113,360,1113]}],thrust:[{w:92,h:123,ox:-32,oy:113,at:[0,0,92,0,184,0,276,0,368,0,0,123,92,123,184,123]},null,{w:90,h:109,ox:-38,oy:100,at:[148,469,238,469,328,469,418,469,0,580,90,580,180,580,270,580]},{w:114,h:104,ox:-34,oy:98,at:[74,797,188,797,302,797,0,905,114,905,228,905,342,905,0,1009]}],hurt:[{w:104,h:112,ox:-48,oy:100,at:[276,123,380,123,0,246,104,246,208,246,312,246]}]}},monk:{size:[1024,656],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:109,ox:-34,oy:101,at:[468,0,536,0,604,0,672,0,740,0,808,0,876,0,944,0,0,111]},null,{w:68,h:109,ox:-34,oy:101,at:[68,111,136,111,204,111,272,111,340,111,408,111,476,111,544,111,612,111]},{w:66,h:107,ox:-36,oy:101,at:[692,436,758,436,824,436,890,436,956,436,0,543,66,543,132,543,198,543]}],thrust:[{w:68,h:109,ox:-34,oy:99,at:[680,111,748,111,816,111,884,111,952,111,0,220,68,220,136,220]},null,{w:68,h:107,ox:-34,oy:101,at:[148,436,216,436,284,436,352,436,420,436,488,436,556,436,624,436]},{w:78,h:107,ox:-34,oy:101,at:[0,329,78,329,156,329,234,329,312,329,390,329,468,329,546,329]}],spellcast:[{w:108,h:105,ox:-54,oy:99,at:[264,543,372,543,480,543,588,543,696,543,804,543,912,543]},null,{w:108,h:107,ox:-54,oy:101,at:[204,220,312,220,420,220,528,220,636,220,744,220,852,220]},{w:74,h:107,ox:-42,oy:101,at:[624,329,698,329,772,329,846,329,920,329,0,436,74,436]}],hurt:[{w:78,h:111,ox:-34,oy:101,at:[0,0,78,0,156,0,234,0,312,0,390,0]}]}},ghoul:{size:[1024,632],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:107,ox:-34,oy:99,at:[468,0,536,0,604,0,672,0,740,0,808,0,876,0,944,0,0,108]},null,{w:68,h:106,ox:-34,oy:98,at:[68,108,136,108,204,108,272,108,340,108,408,108,476,108,544,108,612,108]},{w:66,h:104,ox:-36,oy:98,at:[600,424,666,424,732,424,798,424,864,424,930,424,0,528,66,528,132,528]}],slash:[{w:88,h:105,ox:-34,oy:97,at:[680,108,768,108,856,108,0,215,88,215,176,215]},null,{w:90,h:104,ox:-34,oy:98,at:[0,320,90,320,180,320,270,320,360,320,450,320]},{w:82,h:104,ox:-30,oy:98,at:[540,320,622,320,704,320,786,320,868,320,0,424]}],spellcast:[{w:108,h:103,ox:-54,oy:97,at:[198,528,306,528,414,528,522,528,630,528,738,528,846,528]},null,{w:108,h:104,ox:-54,oy:98,at:[264,215,372,215,480,215,588,215,696,215,804,215,912,215]},{w:74,h:104,ox:-42,oy:98,at:[82,424,156,424,230,424,304,424,378,424,452,424,526,424]}],hurt:[{w:78,h:108,ox:-34,oy:98,at:[0,0,78,0,156,0,234,0,312,0,390,0]}]}},lancer:{size:[2048,864],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"spellcast",death:"hurt"},anims:{walk:[{w:173,h:111,ox:-74,oy:101,at:[895,222,1068,222,1241,222,1414,222,1587,222,1760,222,0,431,173,431,346,431]},null,{w:181,h:110,ox:-83,oy:100,at:[519,431,700,431,881,431,1062,431,1243,431,1424,431,1605,431,1786,431,0,542]},{w:193,h:106,ox:-94,oy:98,at:[1075,652,1268,652,1461,652,1654,652,1847,652,0,758,193,758,386,758,579,758]}],thrust:[{w:179,h:222,ox:-105,oy:212,at:[0,0,179,0,358,0,537,0,716,0,895,0,1074,0,1253,0]},null,{w:179,h:209,ox:-74,oy:135,at:[1432,0,1611,0,1790,0,0,222,179,222,358,222,537,222,716,222]},{w:215,h:106,ox:-70,oy:98,at:[1309,542,1524,542,1739,542,0,652,215,652,430,652,645,652,860,652]}],spellcast:[{w:96,h:105,ox:-48,oy:99,at:[1276,758,1372,758,1468,758,1564,758,1660,758,1756,758,1852,758]},null,{w:96,h:110,ox:-48,oy:100,at:[181,542,277,542,373,542,469,542,565,542,661,542,757,542]},{w:72,h:106,ox:-40,oy:98,at:[772,758,844,758,916,758,988,758,1060,758,1132,758,1204,758]}],hurt:[{w:76,h:110,ox:-32,oy:100,at:[853,542,929,542,1005,542,1081,542,1157,542,1233,542]}]}},hunter:{size:[2048,624],roles:{walk:"walk",attack:"shoot",strike:"shoot",cast:"spellcast",death:"hurt"},anims:{walk:[{w:120,h:111,ox:-38,oy:101,at:[797,280,917,280,1037,280,1157,280,1277,280,1397,280,1517,280,1637,280,1757,280]},null,{w:106,h:108,ox:-44,oy:100,at:[1877,280,0,407,106,407,212,407,318,407,424,407,530,407,636,407,742,407]},{w:122,h:104,ox:-52,oy:98,at:[192,515,314,515,436,515,558,515,680,515,802,515,924,515,1046,515,1168,515]}],shoot:[{w:103,h:145,ox:-56,oy:135,at:[0,0,103,0,206,0,309,0,412,0,515,0,618,0,721,0,824,0,927,0,1030,0,1133,0,1236,0]},null,{w:101,h:127,ox:-49,oy:119,at:[784,145,885,145,986,145,1087,145,1188,145,1289,145,1390,145,1491,145,1592,145,1693,145,1794,145,1895,145,0,280]},{w:112,h:135,ox:-44,oy:129,at:[1339,0,1451,0,1563,0,1675,0,1787,0,1899,0,0,145,112,145,224,145,336,145,448,145,560,145,672,145]}],spellcast:[{w:96,h:105,ox:-48,oy:99,at:[1520,407,1616,407,1712,407,1808,407,1904,407,0,515,96,515]},null,{w:96,h:106,ox:-48,oy:100,at:[848,407,944,407,1040,407,1136,407,1232,407,1328,407,1424,407]},{w:78,h:104,ox:-40,oy:98,at:[1290,515,1368,515,1446,515,1524,515,1602,515,1680,515,1758,515]}],hurt:[{w:116,h:112,ox:-48,oy:100,at:[101,280,217,280,333,280,449,280,565,280,681,280]}]}},assassin:{size:[2048,352],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:64,h:120,ox:-32,oy:110,at:[588,0,652,0,716,0,780,0,844,0,908,0,972,0,1036,0,1100,0]},null,{w:64,h:108,ox:-32,oy:100,at:[93,238,157,238,221,238,285,238,349,238,413,238,477,238,541,238,605,238]},{w:77,h:118,ox:-34,oy:112,at:[1734,0,1811,0,1888,0,1965,0,0,120,77,120,154,120,231,120,308,120]}],slash:[{w:98,h:120,ox:-32,oy:112,at:[0,0,98,0,196,0,294,0,392,0,490,0]},null,{w:99,h:106,ox:-32,oy:100,at:[669,238,768,238,867,238,966,238,1065,238,1164,238]},{w:95,h:118,ox:-28,oy:112,at:[1164,0,1259,0,1354,0,1449,0,1544,0,1639,0]}],spellcast:[{w:96,h:116,ox:-48,oy:110,at:[889,120,985,120,1081,120,1177,120,1273,120,1369,120,1465,120]},null,{w:96,h:106,ox:-48,oy:100,at:[1263,238,1359,238,1455,238,1551,238,1647,238,1743,238,1839,238]},{w:72,h:118,ox:-40,oy:112,at:[385,120,457,120,529,120,601,120,673,120,745,120,817,120]}],hurt:[{w:93,h:113,ox:-32,oy:103,at:[1561,120,1654,120,1747,120,1840,120,1933,120,0,238]}]}},berserker:{size:[1024,1536],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"spellcast",death:"hurt"},anims:{walk:[{w:99,h:147,ox:-34,oy:137,at:[740,736,839,736,0,885,99,885,198,885,297,885,396,885,495,885,594,885]},null,{w:99,h:147,ox:-65,oy:137,at:[693,885,792,885,891,885,0,1032,99,1032,198,1032,297,1032,396,1032,495,1032]},{w:101,h:131,ox:-68,oy:123,at:[594,1032,695,1032,796,1032,897,1032,0,1179,101,1179,202,1179,303,1179,404,1179]}],thrust:[{w:99,h:178,ox:-34,oy:168,at:[800,0,899,0,0,232,99,232,198,232,297,232,396,232,495,232]},null,{w:100,h:232,ox:-65,oy:168,at:[0,0,100,0,200,0,300,0,400,0,500,0,600,0,700,0]},{w:218,h:163,ox:-88,oy:154,at:[594,232,0,410,218,410,436,410,654,410,0,573,218,573,436,573]}],spellcast:[{w:108,h:118,ox:-54,oy:110,at:[0,1310,108,1310,216,1310,324,1310,432,1310,540,1310,648,1310]},null,{w:108,h:108,ox:-54,oy:100,at:[756,1310,864,1310,0,1428,108,1428,216,1428,324,1428,432,1428]},{w:74,h:120,ox:-42,oy:112,at:[505,1179,579,1179,653,1179,727,1179,801,1179,875,1179,949,1179]}],hurt:[{w:185,h:149,ox:-58,oy:133,at:[654,573,839,573,0,736,185,736,370,736,555,736]}]}},witch:{size:[512,1120],roles:{walk:"walk",attack:"spellcast",strike:"spellcast",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:126,ox:-34,oy:116,at:[0,126,68,126,136,126,204,126,272,126,340,126,408,126,0,252,68,252]},null,{w:68,h:124,ox:-34,oy:114,at:[136,252,204,252,272,252,340,252,408,252,0,378,68,378,136,378,204,378]},{w:66,h:124,ox:-34,oy:114,at:[272,378,338,378,404,378,0,502,66,502,132,502,198,502,264,502,330,502]}],spellcast:[{w:96,h:121,ox:-48,oy:113,at:[158,870,254,870,350,870,0,992,96,992,192,992,288,992]},null,{w:96,h:122,ox:-48,oy:114,at:[396,502,0,626,96,626,192,626,288,626,384,626,0,748]},{w:79,h:122,ox:-42,oy:114,at:[96,748,175,748,254,748,333,748,412,748,0,870,79,870]}],hurt:[{w:78,h:126,ox:-34,oy:114,at:[0,0,78,0,156,0,234,0,312,0,390,0]}]}},ninja:{size:[512,1856],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:126,ox:-34,oy:116,at:[0,0,68,0,136,0,204,0,272,0,340,0,408,0,0,126,68,126]},null,{w:71,h:116,ox:-34,oy:108,at:[297,252,368,252,439,252,0,372,71,372,142,372,213,372,284,372,355,372]},{w:88,h:114,ox:-34,oy:108,at:[0,1288,88,1288,176,1288,264,1288,352,1288,0,1402,88,1402,176,1402,264,1402]}],slash:[{w:153,h:115,ox:-53,oy:107,at:[0,488,153,488,306,488,0,603,153,603,306,603]},null,{w:155,h:114,ox:-54,oy:108,at:[0,718,155,718,310,718,0,832,155,832,310,832]},{w:121,h:114,ox:-30,oy:108,at:[0,946,121,946,242,946,363,946,0,1060,121,1060]}],spellcast:[{w:96,h:111,ox:-48,oy:105,at:[360,1516,0,1630,96,1630,192,1630,288,1630,384,1630,0,1741]},null,{w:96,h:114,ox:-48,oy:108,at:[242,1060,338,1060,0,1174,96,1174,192,1174,288,1174,384,1174]},{w:72,h:114,ox:-40,oy:108,at:[352,1402,424,1402,0,1516,72,1516,144,1516,216,1516,288,1516]}],hurt:[{w:99,h:120,ox:-34,oy:108,at:[136,126,235,126,334,126,0,252,99,252,198,252]}]}},samurai:{size:[1024,936],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:79,h:109,ox:-42,oy:101,at:[390,388,469,388,548,388,627,388,706,388,785,388,864,388,943,388,0,499]},null,{w:78,h:109,ox:-41,oy:101,at:[79,499,157,499,235,499,313,499,391,499,469,499,547,499,625,499,703,499]},{w:117,h:107,ox:-36,oy:101,at:[781,499,898,499,0,608,117,608,234,608,351,608,468,608,585,608,702,608]}],slash:[{w:153,h:150,ox:-59,oy:142,at:[0,0,153,0,306,0,459,0,612,0,765,0]},null,{w:153,h:123,ox:-59,oy:101,at:[0,150,153,150,306,150,459,150,612,150,765,150]},{w:146,h:115,ox:-35,oy:101,at:[0,273,146,273,292,273,438,273,584,273,730,273]}],spellcast:[{w:108,h:105,ox:-54,oy:99,at:[148,822,256,822,364,822,472,822,580,822,688,822,796,822]},null,{w:108,h:107,ox:-54,oy:101,at:[819,608,0,715,108,715,216,715,324,715,432,715,540,715]},{w:74,h:107,ox:-42,oy:101,at:[648,715,722,715,796,715,870,715,944,715,0,822,74,822]}],hurt:[{w:78,h:111,ox:-34,oy:101,at:[876,273,0,388,78,388,156,388,234,388,312,388]}]}},werewolf:{size:[1024,824],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:84,h:121,ox:-42,oy:112,at:[0,0,84,0,168,0,252,0,336,0,420,0,504,0,588,0,672,0]},null,{w:84,h:113,ox:-42,oy:103,at:[600,479,684,479,768,479,852,479,936,479,0,595,84,595,168,595,252,595]},{w:84,h:120,ox:-52,oy:112,at:[0,241,84,241,168,241,252,241,336,241,420,241,504,241,588,241,672,241]}],slash:[{w:94,h:118,ox:-40,oy:110,at:[756,241,850,241,0,361,94,361,188,361,282,361]},null,{w:98,h:111,ox:-42,oy:103,at:[108,708,206,708,304,708,402,708,500,708,598,708]},{w:105,h:120,ox:-53,oy:112,at:[756,0,861,0,0,121,105,121,210,121,315,121]}],spellcast:[{w:108,h:116,ox:-54,oy:110,at:[376,361,484,361,592,361,700,361,808,361,916,361,0,479]},null,{w:108,h:111,ox:-54,oy:103,at:[336,595,444,595,552,595,660,595,768,595,876,595,0,708]},{w:86,h:120,ox:-54,oy:112,at:[420,121,506,121,592,121,678,121,764,121,850,121,936,121]}],hurt:[{w:82,h:115,ox:-36,oy:103,at:[108,479,190,479,272,479,354,479,436,479,518,479]}]}},paladin:{size:[1024,888],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:84,h:109,ox:-50,oy:101,at:[940,450,0,560,84,560,168,560,252,560,336,560,420,560,504,560,588,560]},null,{w:84,h:110,ox:-50,oy:100,at:[184,450,268,450,352,450,436,450,520,450,604,450,688,450,772,450,856,450]},{w:109,h:108,ox:-48,oy:100,at:[672,560,781,560,890,560,0,669,109,669,218,669,327,669,436,669,545,669]}],slash:[{w:158,h:117,ox:-56,oy:109,at:[0,0,158,0,316,0,474,0,632,0,790,0]},null,{w:146,h:110,ox:-62,oy:100,at:[0,230,146,230,292,230,438,230,584,230,730,230]},{w:148,h:113,ox:-48,oy:103,at:[0,117,148,117,296,117,444,117,592,117,740,117]}],spellcast:[{w:108,h:105,ox:-54,oy:99,at:[148,777,256,777,364,777,472,777,580,777,688,777,796,777]},null,{w:108,h:110,ox:-54,oy:100,at:[876,230,0,340,108,340,216,340,324,340,432,340,540,340]},{w:74,h:108,ox:-42,oy:100,at:[654,669,728,669,802,669,876,669,950,669,0,777,74,777]}],hurt:[{w:92,h:110,ox:-48,oy:100,at:[648,340,740,340,832,340,924,340,0,450,92,450]}]}},exorcist:{size:[1024,1248],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"thrust",death:"hurt"},anims:{walk:[{w:103,h:135,ox:-34,oy:127,at:[684,691,787,691,890,691,0,848,103,848,206,848,309,848,412,848,515,848]},null,{w:103,h:135,ox:-69,oy:127,at:[618,848,721,848,824,848,0,983,103,983,206,983,309,983,412,983,515,983]},{w:94,h:123,ox:-62,oy:117,at:[618,983,712,983,806,983,900,983,0,1118,94,1118,188,1118,282,1118,376,1118]}],thrust:[{w:104,h:165,ox:-35,oy:155,at:[0,206,104,206,208,206,312,206,416,206,520,206,624,206,728,206]},null,{w:116,h:206,ox:-69,oy:155,at:[0,0,116,0,232,0,348,0,464,0,580,0,696,0,812,0]},{w:194,h:160,ox:-76,oy:144,at:[0,371,194,371,388,371,582,371,776,371,0,531,194,531,388,531]}],hurt:[{w:171,h:157,ox:-57,oy:123,at:[582,531,753,531,0,691,171,691,342,691,513,691]}]}},bandit:{size:[512,1560],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:74,h:112,ox:-37,oy:102,at:[432,343,0,456,74,456,148,456,222,456,296,456,370,456,0,568,74,568]},null,{w:72,h:113,ox:-36,oy:103,at:[291,230,363,230,435,230,0,343,72,343,144,343,216,343,288,343,360,343]},{w:79,h:109,ox:-36,oy:101,at:[291,1013,370,1013,0,1122,79,1122,158,1122,237,1122,316,1122,395,1122,0,1231]}],slash:[{w:105,h:115,ox:-39,oy:105,at:[0,0,105,0,210,0,315,0,0,115,105,115]},null,{w:105,h:111,ox:-38,oy:103,at:[0,791,105,791,210,791,315,791,0,902,105,902]},{w:97,h:109,ox:-30,oy:101,at:[210,902,307,902,404,902,0,1013,97,1013,194,1013]}],spellcast:[{w:108,h:108,ox:-54,oy:100,at:[148,1340,256,1340,364,1340,0,1449,108,1449,216,1449,324,1449]},null,{w:108,h:111,ox:-54,oy:103,at:[148,568,256,568,364,568,0,680,108,680,216,680,324,680]},{w:74,h:109,ox:-42,oy:101,at:[79,1231,153,1231,227,1231,301,1231,375,1231,0,1340,74,1340]}],hurt:[{w:97,h:113,ox:-36,oy:103,at:[210,115,307,115,404,115,0,230,97,230,194,230]}]}},ranger:{size:[1024,1216],roles:{walk:"walk",attack:"shoot",strike:"shoot",cast:"spellcast",death:"hurt"},anims:{walk:[{w:111,h:120,ox:-38,oy:110,at:[770,278,881,278,0,411,111,411,222,411,333,411,444,411,555,411,666,411]},null,{w:93,h:106,ox:-37,oy:98,at:[136,1003,229,1003,322,1003,415,1003,508,1003,601,1003,694,1003,787,1003,880,1003]},{w:110,h:118,ox:-42,oy:112,at:[0,651,110,651,220,651,330,651,440,651,550,651,660,651,770,651,880,651]}],shoot:[{w:98,h:139,ox:-52,oy:129,at:[0,0,98,0,196,0,294,0,392,0,490,0,588,0,686,0,784,0,882,0,0,139,98,139,196,139]},null,{w:92,h:120,ox:-44,oy:112,at:[777,411,869,411,0,531,92,531,184,531,276,531,368,531,460,531,552,531,644,531,736,531,828,531,920,531]},{w:110,h:133,ox:-42,oy:127,at:[294,139,404,139,514,139,624,139,734,139,844,139,0,278,110,278,220,278,330,278,440,278,550,278,660,278]}],spellcast:[{w:96,h:116,ox:-48,oy:110,at:[546,769,642,769,738,769,834,769,0,887,96,887,192,887]},null,{w:96,h:104,ox:-48,oy:98,at:[0,1111,96,1111,192,1111,288,1111,384,1111,480,1111,576,1111]},{w:78,h:118,ox:-40,oy:112,at:[0,769,78,769,156,769,234,769,312,769,390,769,468,769]}],hurt:[{w:136,h:108,ox:-68,oy:98,at:[288,887,424,887,560,887,696,887,832,887,0,1003]}]}},blacksmith:{size:[512,1728],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:75,h:110,ox:-32,oy:100,at:[420,127,0,254,75,254,150,254,225,254,300,254,375,254,0,364,75,364]},null,{w:64,h:106,ox:-32,oy:98,at:[306,474,370,474,434,474,0,582,64,582,128,582,192,582,256,582,320,582]},{w:89,h:104,ox:-34,oy:98,at:[192,1312,281,1312,370,1312,0,1416,89,1416,178,1416,267,1416,356,1416,0,1520]}],slash:[{w:140,h:127,ox:-52,oy:119,at:[0,0,140,0,280,0,0,127,140,127,280,127]},null,{w:156,h:104,ox:-59,oy:98,at:[0,688,156,688,312,688,0,792,156,792,312,792]},{w:121,h:104,ox:-28,oy:98,at:[0,896,121,896,242,896,363,896,0,1e3,121,1e3]}],spellcast:[{w:96,h:104,ox:-48,oy:98,at:[242,1e3,338,1e3,0,1104,96,1104,192,1104,288,1104,384,1104]},null,{w:96,h:104,ox:-48,oy:98,at:[0,1208,96,1208,192,1208,288,1208,384,1208,0,1312,96,1312]},{w:72,h:104,ox:-40,oy:98,at:[89,1520,161,1520,233,1520,305,1520,377,1520,0,1624,72,1624]}],hurt:[{w:102,h:108,ox:-58,oy:98,at:[150,364,252,364,354,364,0,474,102,474,204,474]}]}},alchemist:{size:[512,1288],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:64,h:111,ox:-32,oy:101,at:[0,0,64,0,128,0,192,0,256,0,320,0,384,0,448,0,0,111]},null,{w:64,h:108,ox:-32,oy:100,at:[78,222,142,222,206,222,270,222,334,222,398,222,0,332,64,332,128,332]},{w:62,h:104,ox:-34,oy:98,at:[360,1074,422,1074,0,1178,62,1178,124,1178,186,1178,248,1178,310,1178,372,1178]}],slash:[{w:86,h:107,ox:-32,oy:99,at:[192,332,278,332,364,332,0,440,86,440,172,440]},null,{w:88,h:106,ox:-32,oy:100,at:[0,653,88,653,176,653,264,653,352,653,0,759]},{w:80,h:104,ox:-28,oy:98,at:[288,865,368,865,0,970,80,970,160,970,240,970]}],spellcast:[{w:96,h:105,ox:-48,oy:99,at:[88,759,184,759,280,759,376,759,0,865,96,865,192,865]},null,{w:96,h:106,ox:-48,oy:100,at:[258,440,354,440,0,547,96,547,192,547,288,547,384,547]},{w:72,h:104,ox:-40,oy:98,at:[320,970,392,970,0,1074,72,1074,144,1074,216,1074,288,1074]}],hurt:[{w:78,h:110,ox:-34,oy:100,at:[64,111,142,111,220,111,298,111,376,111,0,222]}]}},vampire:{size:[2048,624],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:136,h:126,ox:-68,oy:116,at:[0,0,136,0,272,0,408,0,544,0,680,0,816,0,952,0,1088,0]},null,{w:136,h:126,ox:-68,oy:116,at:[1224,0,1360,0,1496,0,1632,0,1768,0,1904,0,0,126,136,126,272,126]},{w:96,h:124,ox:-68,oy:116,at:[103,500,199,500,295,500,391,500,487,500,583,500,679,500,775,500,871,500]}],slash:[{w:136,h:126,ox:-68,oy:116,at:[408,126,544,126,680,126,816,126,952,126,1088,126]},null,{w:136,h:124,ox:-68,oy:116,at:[0,252,136,252,272,252,408,252,544,252,680,252]},{w:118,h:124,ox:-66,oy:116,at:[680,376,798,376,916,376,1034,376,1152,376,1270,376]}],spellcast:[{w:136,h:124,ox:-68,oy:116,at:[816,252,952,252,1088,252,1224,252,1360,252,1496,252,1632,252]},null,{w:136,h:124,ox:-68,oy:116,at:[1768,252,1904,252,0,376,136,376,272,376,408,376,544,376]},{w:103,h:124,ox:-66,oy:116,at:[1388,376,1491,376,1594,376,1697,376,1800,376,1903,376,0,500]}],hurt:[{w:136,h:126,ox:-68,oy:116,at:[1224,126,1360,126,1496,126,1632,126,1768,126,1904,126]}]}},necromancer:{size:[512,1888],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"thrust",death:"hurt"},anims:{walk:[{w:81,h:137,ox:-37,oy:129,at:[0,1472,81,1472,162,1472,243,1472,324,1472,405,1472,0,1609,81,1609,162,1609]},null,{w:78,h:137,ox:-36,oy:129,at:[243,1609,321,1609,399,1609,0,1746,78,1746,156,1746,234,1746,312,1746,390,1746]},{w:127,h:145,ox:-63,oy:139,at:[170,477,297,477,0,626,127,626,254,626,381,626,0,771,127,771,254,771]}],thrust:[{w:85,h:149,ox:-37,oy:139,at:[0,328,85,328,170,328,255,328,340,328,425,328,0,477,85,477]},null,{w:120,h:164,ox:-64,oy:129,at:[0,0,120,0,240,0,360,0,0,164,120,164,240,164,360,164]},{w:160,h:137,ox:-58,oy:131,at:[125,1057,285,1057,0,1198,160,1198,320,1198,0,1335,160,1335,320,1335]}],hurt:[{w:125,h:141,ox:-64,oy:129,at:[381,771,0,916,125,916,250,916,375,916,0,1057]}]}},barbarian:{size:[1024,936],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:74,h:111,ox:-37,oy:101,at:[80,387,154,387,228,387,302,387,376,387,450,387,524,387,598,387,672,387]},null,{w:81,h:110,ox:-43,oy:100,at:[746,387,827,387,908,387,0,499,81,499,162,499,243,499,324,499,405,499]},{w:115,h:109,ox:-36,oy:101,at:[486,499,601,499,716,499,831,499,0,609,115,609,230,609,345,609,460,609]}],slash:[{w:145,h:150,ox:-57,oy:140,at:[0,0,145,0,290,0,435,0,580,0,725,0]},null,{w:145,h:120,ox:-57,oy:100,at:[870,0,0,150,145,150,290,150,435,150,580,150]},{w:146,h:117,ox:-37,oy:101,at:[725,150,871,150,0,270,146,270,292,270,438,270]}],spellcast:[{w:108,h:107,ox:-54,oy:99,at:[830,718,0,827,108,827,216,827,324,827,432,827,540,827]},null,{w:108,h:108,ox:-54,oy:100,at:[74,718,182,718,290,718,398,718,506,718,614,718,722,718]},{w:74,h:109,ox:-42,oy:101,at:[575,609,649,609,723,609,797,609,871,609,945,609,0,718]}],hurt:[{w:80,h:112,ox:-36,oy:100,at:[584,270,664,270,744,270,824,270,904,270,0,387]}]}},cannibal:{size:[1024,1376],roles:{walk:"walk",attack:"shoot",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:96,h:112,ox:-38,oy:104,at:[324,822,420,822,516,822,612,822,708,822,804,822,900,822,0,934,96,934]},null,{w:104,h:114,ox:-36,oy:106,at:[518,593,622,593,726,593,830,593,0,708,104,708,208,708,312,708,416,708]},{w:134,h:115,ox:-66,oy:109,at:[0,133,134,133,268,133,402,133,536,133,670,133,804,133,0,248,134,248]}],shoot:[{w:78,h:133,ox:-39,oy:123,at:[0,0,78,0,156,0,234,0,312,0,390,0,468,0,546,0,624,0,702,0,780,0,858,0,936,0]},null,{w:76,h:112,ox:-42,oy:106,at:[756,934,832,934,908,934,0,1046,76,1046,152,1046,228,1046,304,1046,380,1046,456,1046,532,1046,608,1046,684,1046]},{w:106,h:115,ox:-42,oy:109,at:[130,363,236,363,342,363,448,363,554,363,660,363,766,363,872,363,0,478,106,478,212,478,318,478,424,478]}],slash:[{w:93,h:110,ox:-39,oy:102,at:[760,1046,853,1046,0,1158,93,1158,186,1158,279,1158]},null,{w:94,h:112,ox:-38,oy:106,at:[192,934,286,934,380,934,474,934,568,934,662,934]},{w:82,h:115,ox:-30,oy:109,at:[530,478,612,478,694,478,776,478,858,478,940,478]}],spellcast:[{w:108,h:108,ox:-54,oy:102,at:[372,1158,480,1158,588,1158,696,1158,804,1158,912,1158,0,1268]},null,{w:108,h:112,ox:-54,oy:106,at:[520,708,628,708,736,708,844,708,0,822,108,822,216,822]},{w:74,h:115,ox:-42,oy:109,at:[0,593,74,593,148,593,222,593,296,593,370,593,444,593]}],hurt:[{w:130,h:115,ox:-62,oy:103,at:[268,248,398,248,528,248,658,248,788,248,0,363]}]}},shaman:{size:[1024,648],roles:{walk:"walk",attack:"spellcast",strike:"spellcast",cast:"spellcast",death:"hurt"},anims:{walk:[{w:88,h:115,ox:-51,oy:107,at:[455,412,543,412,631,412,719,412,807,412,895,412,0,527,88,527,176,527]},null,{w:85,h:116,ox:-36,oy:108,at:[0,296,85,296,170,296,255,296,340,296,425,296,510,296,595,296,680,296]},{w:77,h:114,ox:-36,oy:108,at:[264,527,341,527,418,527,495,527,572,527,649,527,726,527,803,527,880,527]}],spellcast:[{w:108,h:148,ox:-54,oy:142,at:[0,0,108,0,216,0,324,0,432,0,540,0,648,0]},null,{w:108,h:148,ox:-54,oy:142,at:[756,0,864,0,0,148,108,148,216,148,324,148,432,148]},{w:91,h:115,ox:-42,oy:109,at:[765,296,856,296,0,412,91,412,182,412,273,412,364,412]}],hurt:[{w:80,h:120,ox:-36,oy:108,at:[540,148,620,148,700,148,780,148,860,148,940,148]}]}},oracle:{size:[512,984],roles:{walk:"walk",attack:"spellcast",strike:"spellcast",cast:"spellcast",death:"hurt"},anims:{walk:[{w:64,h:113,ox:-32,oy:103,at:[0,0,64,0,128,0,192,0,256,0,320,0,384,0,448,0,0,113]},null,{w:64,h:108,ox:-32,oy:100,at:[76,226,140,226,204,226,268,226,332,226,396,226,0,336,64,336,128,336]},{w:62,h:107,ox:-34,oy:101,at:[0,658,62,658,124,658,186,658,248,658,310,658,372,658,434,658,0,765]}],spellcast:[{w:96,h:107,ox:-48,oy:101,at:[192,336,288,336,384,336,0,444,96,444,192,444,288,444]},null,{w:96,h:106,ox:-48,oy:100,at:[62,765,158,765,254,765,350,765,0,872,96,872,192,872]},{w:79,h:107,ox:-42,oy:101,at:[384,444,0,551,79,551,158,551,237,551,316,551,395,551]}],hurt:[{w:76,h:110,ox:-32,oy:100,at:[64,113,140,113,216,113,292,113,368,113,0,226]}]}},amazon:{size:[1024,1160],roles:{walk:"walk",attack:"shoot",strike:"shoot",cast:"spellcast",death:"hurt"},anims:{walk:[{w:112,h:114,ox:-57,oy:104,at:[888,478,0,595,112,595,224,595,336,595,448,595,560,595,672,595,784,595]},null,{w:112,h:112,ox:-47,oy:104,at:[896,595,0,709,112,709,224,709,336,709,448,709,560,709,672,709,784,709]},{w:131,h:117,ox:-64,oy:111,at:[0,127,131,127,262,127,393,127,524,127,655,127,786,127,0,244,131,244]}],shoot:[{w:72,h:127,ox:-36,oy:117,at:[0,0,72,0,144,0,216,0,288,0,360,0,432,0,504,0,576,0,648,0,720,0,792,0,864,0]},null,{w:86,h:112,ox:-54,oy:104,at:[896,709,0,821,86,821,172,821,258,821,344,821,430,821,516,821,602,821,688,821,774,821,860,821,0,933]},{w:107,h:117,ox:-62,oy:111,at:[262,244,369,244,476,244,583,244,690,244,797,244,904,244,0,361,107,361,214,361,321,361,428,361,535,361]}],spellcast:[{w:96,h:108,ox:-48,oy:102,at:[758,933,854,933,0,1045,96,1045,192,1045,288,1045,384,1045]},null,{w:96,h:110,ox:-48,oy:104,at:[86,933,182,933,278,933,374,933,470,933,566,933,662,933]},{w:72,h:117,ox:-40,oy:111,at:[642,361,714,361,786,361,858,361,930,361,0,478,72,478]}],hurt:[{w:124,h:116,ox:-59,oy:104,at:[144,478,268,478,392,478,516,478,640,478,764,478]}]}},gladiator:{size:[512,1840],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:69,h:120,ox:-37,oy:110,at:[288,1020,357,1020,426,1020,0,1140,69,1140,138,1140,207,1140,276,1140,345,1140]},null,{w:68,h:116,ox:-32,oy:106,at:[96,1494,164,1494,232,1494,300,1494,368,1494,436,1494,0,1610,68,1610,136,1610]},{w:86,h:120,ox:-34,oy:112,at:[411,654,0,780,86,780,172,780,258,780,344,780,0,900,86,900,172,900]}],slash:[{w:170,h:127,ox:-55,oy:119,at:[0,274,170,274,340,274,0,401,170,401,340,401]},null,{w:162,h:137,ox:-56,oy:106,at:[0,0,162,0,324,0,0,137,162,137,324,137]},{w:137,h:126,ox:-28,oy:112,at:[0,528,137,528,274,528,0,654,137,654,274,654]}],spellcast:[{w:96,h:116,ox:-48,oy:110,at:[380,1260,0,1378,96,1378,192,1378,288,1378,384,1378,0,1494]},null,{w:96,h:114,ox:-48,oy:106,at:[204,1610,300,1610,396,1610,0,1726,96,1726,192,1726,288,1726]},{w:72,h:120,ox:-40,oy:112,at:[258,900,330,900,402,900,0,1020,72,1020,144,1020,216,1020]}],hurt:[{w:76,h:118,ox:-32,oy:106,at:[414,1140,0,1260,76,1260,152,1260,228,1260,304,1260]}]}},druid:{size:[1024,1448],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"spellcast",death:"hurt"},anims:{walk:[{w:94,h:144,ox:-37,oy:136,at:[188,546,282,546,376,546,470,546,564,546,658,546,752,546,846,546,0,709]},null,{w:93,h:144,ox:-57,oy:136,at:[94,709,187,709,280,709,373,709,466,709,559,709,652,709,745,709,838,709]},{w:89,h:134,ox:-56,oy:128,at:[180,995,269,995,358,995,447,995,536,995,625,995,714,995,803,995,892,995]}],thrust:[{w:94,h:163,ox:-37,oy:153,at:[368,374,462,374,556,374,650,374,744,374,838,374,0,546,94,546]},null,{w:93,h:202,ox:-57,oy:153,at:[0,0,93,0,186,0,279,0,372,0,465,0,558,0,651,0]},{w:184,h:172,ox:-71,oy:151,at:[744,0,0,202,184,202,368,202,552,202,736,202,0,374,184,374]}],spellcast:[{w:108,h:103,ox:-54,oy:97,at:[296,1241,404,1241,512,1241,620,1241,728,1241,836,1241,0,1345]},null,{w:108,h:104,ox:-54,oy:98,at:[0,1137,108,1137,216,1137,324,1137,432,1137,540,1137,648,1137]},{w:74,h:104,ox:-42,oy:98,at:[756,1137,830,1137,904,1137,0,1241,74,1241,148,1241,222,1241]}],hurt:[{w:180,h:142,ox:-66,oy:130,at:[0,853,180,853,360,853,540,853,720,853,0,995]}]}},fallen:{size:[512,2336],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:120,h:113,ox:-56,oy:103,at:[112,1772,232,1772,352,1772,0,1886,120,1886,240,1886,360,1886,0,1999,120,1999]},null,{w:120,h:116,ox:-56,oy:108,at:[288,846,0,962,120,962,240,962,360,962,0,1078,120,1078,240,1078,360,1078]},{w:118,h:116,ox:-58,oy:110,at:[0,1194,118,1194,236,1194,354,1194,0,1310,118,1310,236,1310,354,1310,0,1426]}],slash:[{w:162,h:129,ox:-60,oy:121,at:[0,0,162,0,324,0,0,129,162,129,324,129]},null,{w:144,h:116,ox:-58,oy:110,at:[248,612,0,730,144,730,288,730,0,846,144,846]},{w:166,h:118,ox:-58,oy:112,at:[0,258,166,258,332,258,0,376,166,376,332,376]}],spellcast:[{w:112,h:109,ox:-56,oy:103,at:[240,1999,352,1999,0,2112,112,2112,224,2112,336,2112,0,2221]},null,{w:112,h:114,ox:-56,oy:108,at:[285,1542,397,1542,0,1658,112,1658,224,1658,336,1658,0,1772]},{w:95,h:116,ox:-58,oy:110,at:[118,1426,213,1426,308,1426,403,1426,0,1542,95,1542,190,1542]}],hurt:[{w:124,h:118,ox:-56,oy:108,at:[0,494,124,494,248,494,372,494,0,612,124,612]}]}},bear:{size:[1024,2280],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:128,h:171,ox:-63,oy:158,at:[176,1771,304,1771,432,1771,560,1771,688,1771,816,1771,0,1943,128,1943,256,1943]},null,{w:128,h:165,ox:-65,oy:149,at:[384,1943,512,1943,640,1943,768,1943,896,1943,0,2114,128,2114,256,2114,384,2114]},{w:88,h:172,ox:-37,oy:156,at:[396,1594,484,1594,572,1594,660,1594,748,1594,836,1594,924,1594,0,1771,88,1771]}],slash:[{w:133,h:216,ox:-62,oy:206,at:[0,0,133,0,266,0,399,0,532,0,665,0]},null,{w:133,h:211,ox:-71,oy:192,at:[798,0,0,216,133,216,266,216,399,216,532,216]},{w:213,h:187,ox:-88,oy:173,at:[242,1220,455,1220,668,1220,0,1407,213,1407,426,1407]}],spellcast:[{w:202,h:203,ox:-84,oy:195,at:[665,216,0,427,202,427,404,427,606,427,808,427,0,630]},null,{w:202,h:200,ox:-118,oy:189,at:[202,630,404,630,606,630,808,630,0,833,202,833,404,833]},{w:99,h:177,ox:-50,oy:163,at:[639,1407,738,1407,837,1407,0,1594,99,1594,198,1594,297,1594]}],hurt:[{w:242,h:187,ox:-63,oy:150,at:[606,833,0,1033,242,1033,484,1033,726,1033,0,1220]}]},tall:145},demon:{size:[1024,1168],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:106,h:99,ox:-53,oy:82,at:[308,954,414,954,520,954,626,954,732,954,838,954,0,1062,106,1062,212,1062]},null,{w:106,h:117,ox:-53,oy:92,at:[472,386,578,386,684,386,790,386,896,386,0,505,106,505,212,505,318,505]},{w:149,h:111,ox:-68,oy:85,at:[424,505,573,505,722,505,871,505,0,622,149,622,298,622,447,622,596,622]}],slash:[{w:118,h:111,ox:-55,oy:97,at:[745,622,863,622,0,733,118,733,236,733,354,733]},null,{w:118,h:119,ox:-63,oy:91,at:[756,261,874,261,0,386,118,386,236,386,354,386]},{w:154,h:108,ox:-68,oy:96,at:[402,844,556,844,710,844,864,844,0,954,154,954]}],spellcast:[{w:134,h:110,ox:-67,oy:96,at:[472,733,606,733,740,733,874,733,0,844,134,844,268,844]},null,{w:134,h:129,ox:-67,oy:107,at:[0,132,134,132,268,132,402,132,536,132,670,132,804,132]},{w:139,h:132,ox:-68,oy:107,at:[0,0,139,0,278,0,417,0,556,0,695,0,834,0]}],hurt:[{w:126,h:125,ox:-64,oy:92,at:[0,261,126,261,252,261,378,261,504,261,630,261]}]},tall:86},treant:{size:[2048,1624],roles:{walk:"walk",attack:"shoot",strike:"shoot",cast:"spellcast",death:"hurt"},anims:{walk:[{w:149,h:205,ox:-76,oy:190,at:[0,425,149,425,298,425,447,425,596,425,745,425,894,425,1043,425,1192,425]},null,{w:149,h:190,ox:-73,oy:174,at:[1416,1236,1565,1236,1714,1236,1863,1236,0,1429,149,1429,298,1429,447,1429,596,1429]},{w:131,h:203,ox:-62,oy:185,at:[1890,630,0,834,131,834,262,834,393,834,524,834,655,834,786,834,917,834]}],shoot:[{w:177,h:212,ox:-77,oy:201,at:[1632,0,1809,0,0,213,177,213,354,213,531,213,708,213,885,213,1062,213,1239,213,1416,213,1593,213,1770,213]},null,{w:177,h:193,ox:-100,oy:182,at:[1127,1037,1304,1037,1481,1037,1658,1037,1835,1037,0,1236,177,1236,354,1236,531,1236,708,1236,885,1236,1062,1236,1239,1236]},{w:189,h:204,ox:-112,oy:187,at:[1341,425,1530,425,1719,425,0,630,189,630,378,630,567,630,756,630,945,630,1134,630,1323,630,1512,630,1701,630]}],spellcast:[{w:161,h:199,ox:-80,oy:188,at:[0,1037,161,1037,322,1037,483,1037,644,1037,805,1037,966,1037]},null,{w:161,h:187,ox:-81,oy:176,at:[745,1429,906,1429,1067,1429,1228,1429,1389,1429,1550,1429,1711,1429]},{w:129,h:202,ox:-67,oy:185,at:[1048,834,1177,834,1306,834,1435,834,1564,834,1693,834,1822,834]}],hurt:[{w:272,h:213,ox:-68,oy:177,at:[0,0,272,0,544,0,816,0,1088,0,1360,0]}]},tall:170}};var Rg=.95/32/2*.86,Ks=52*2,ls=i=>(i*2).toFixed(1),qs={UP:0,LEFT:1,DOWN:2,RIGHT:3},Wc=Math.PI*2,ZE={slash:[5,3,1.6,1.4,2.6,5],thrust:[2,2.4,2.8,2,1.4,4,2.4,2],shoot:[1,1.2,1.4,1.4,1.4,1.6,1.8,2,2.4,1,1.4,1.6,1.4],spellcast:[1.4,1.6,1.8,2,2.4,4.2,1.6],hurt:[2,1.6,1.4,1.6,2,6]},xo={slash:.5,thrust:.5,shoot:.72,spellcast:.55},Eg=8,JE=1.7,jE=9,Ag=4.2,QE=Object.fromEntries(Object.entries(ZE).map(([i,t])=>{let e=t.reduce((s,r)=>s+r,0),n=0;return[i,t.map(s=>n+=s/e)]}));function t3(i,t){let e=QE[i],n=e.findIndex(s=>t<s);return n<0?e.length-1:n}var Cg=`
  uniform vec4 uRect;   // atlas cell in pixels
  uniform vec2 uOff;    // cell's top-left corner relative to the feet, pixels
  uniform float uSide;  // -1 mirrors the art
  uniform vec4 uPose;   // stretch x, stretch y, bend, lift (world units)
  uniform float uTilt;  // turned about the hips, clockwise
  uniform vec4 uIdle;   // resting amount, phase, how labored, body size (1 = a person)
  uniform float uTime;
  varying vec2 vPx;
  vec2 figureLocal() {
    vPx = uRect.xy + vec2(position.x + 0.5, 1.0 - position.y) * uRect.zw;
    vec2 p = vec2((uOff.x + (position.x + 0.5) * uRect.z) * uSide, uOff.y - (1.0 - position.y) * uRect.w);
    float rise = p.y / uIdle.w;
    p *= uPose.xy;
    float h = max(p.y, 0.0) / ${Ks.toFixed(1)};
    // Resting units give in the knees and chest with each breath, and shift their weight
    // from foot to foot every other one. The upper body follows a moment later.
    float t = uTime + uIdle.y * 3.0 - h * 0.14;
    float sway = (sin(t * ${(Ag/2).toFixed(2)}) * 0.7 + sin(t * 0.65 + uIdle.y) * 0.3) * uIdle.x / uIdle.w;
    float sunk = (0.5 - 0.5 * sin(t * ${Ag.toFixed(2)})) * uIdle.x * uIdle.w;
    p.y -= sunk * (smoothstep(${ls(2)}, ${ls(14)}, rise) * ${ls(1.9)}
      + smoothstep(${ls(15)}, ${ls(32)}, rise) * (${ls(2.5)} + ${ls(1.5)} * uIdle.z));
    // Bend like a sapling: feet planted, the curve growing towards the head.
    float curve = h < 1.0 ? h * h : 2.0 * h - 1.0;
    p.x += (uPose.z + sway * 0.07) * curve * ${Ks.toFixed(1)};
    vec2 hips = vec2(0.0, ${(Ks*.45).toFixed(1)});
    float c = cos(uTilt), s = sin(uTilt);
    p = hips + mat2(c, -s, s, c) * (p - hips);
    return p * ${Rg.toFixed(6)};
  }
`,Pg=`
  ${Cg}
  ${hn}
  void main() {
    vec3 anchor = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    gl_Position = billboard(anchor, figureLocal() + vec2(0.0, uPose.w));
  }
`,Ig=`
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform vec4 uTint;     // color + amount: hit flash, buffs, wounds
  uniform vec2 uFade;     // greyscale, opacity
  uniform vec4 uOutline;  // color + strength
  uniform vec3 uUnitLight;
  uniform float uTime;
  varying vec2 vPx;
  void main() {
    vec4 c = texture2D(uMap, vPx / uSize, -0.5); // favor the sharper mip level
    c.rgb *= uUnitLight;
    if (uOutline.a > 0.0 && c.a < 0.5) {
      vec2 s = uSize;
      float o = ${ls(1)};
      float near = max(
        max(texture2D(uMap, (vPx + vec2(1.0, 0.0) * o) / s).a, texture2D(uMap, (vPx - vec2(1.0, 0.0) * o) / s).a),
        max(texture2D(uMap, (vPx + vec2(0.0, 1.0) * o) / s).a, texture2D(uMap, (vPx - vec2(0.0, 1.0) * o) / s).a));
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
`,e3=`
  ${Cg}
  ${Ic}
  void main() {
    // Airborne units leave a smaller shadow, right below them.
    vec3 anchor = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    gl_Position = groundShadow(anchor, figureLocal() * (1.0 - clamp(uPose.w * 0.35, 0.0, 0.45)));
  }
`,n3=`
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform vec2 uFade;
  varying vec2 vPx;
  void main() {
    if (texture2D(uMap, vPx / uSize).a < 0.5) discard;
    gl_FragColor = vec4(0.04, 0.06, 0.16, 0.36 * uFade.y);
  }
`,Xc=Qe(10);Xc.boundingSphere=new Ai(new P(0,.8,0),3);var Lg=i=>`heroes/${i}.webp`,kg=i=>ea(Lg(i),{adaptive:!0});function Ug(i){oa[i]&&kg(i).catch(()=>{})}function Dg(i){Cc("heroes",new Set(Array.from(i,t=>Lg(t.hero))))}var qc=class{constructor(t,e=6){this.pool=Array.from({length:e},()=>{let n={uMap:{value:null},uSize:{value:new lt},uRect:{value:new ie},uOff:{value:new lt},uSide:{value:1},uPose:{value:new ie},uTilt:{value:0},uTint:{value:new ie},uFade:{value:new lt},uIdle:{value:new ie(0,0,0,1)},uOutline:{value:new ie},uTime:te.uTime,uUnitLight:te.uUnitLight},s=new Jt(Xc,new re({vertexShader:Pg,fragmentShader:Ig,uniforms:n,transparent:!0,premultipliedAlpha:!0,depthWrite:!1,side:Re}));return s.visible=!1,s.renderOrder=4,s.raycast=()=>{},t.add(s),s}),this._next=0}capture(t,e){let n=this.pool[this._next];this._next=(this._next+1)%this.pool.length;let s=t.uniforms,r=n.material.uniforms;r.uMap.value=s.uMap.value;for(let a of["uSide","uTilt"])r[a].value=s[a].value;for(let a of["uSize","uRect","uOff","uPose"])r[a].value.copy(s[a].value);return r.uTint.value.set((e>>16&255)/255,(e>>8&255)/255,(e&255)/255,.65),t.body.getWorldPosition(n.position),n.visible=!!r.uMap.value,a=>{r.uFade.value.y=a,a<=0&&(n.visible=!1)}}},Kc=class extends Ze{constructor(t){super();let e=oa[t]?t:"knight";this.art=oa[e],this.facingYaw=0,this._dir=qs.DOWN,this._anim="walk",this._frame=0,this._shown="",this._stretch=[1,1],this._lean=0,this._sway=0,this._tilt=0,this._idle=1,this._clock=0;let n=Math.random()*Wc;this.uniforms={uMap:{value:null},uSize:{value:new lt(...this.art.size)},uRect:{value:new ie},uOff:{value:new lt},uSide:{value:1},uPose:{value:new ie(1,1,0,0)},uTilt:{value:0},uTint:{value:new ie(1,1,1,0)},uFade:{value:new lt(0,1)},uIdle:{value:new ie(1,n,0,1)},uOutline:{value:new ie(1,1,1,0)},uTime:te.uTime,uUnitLight:te.uUnitLight},this.body=new Jt(Xc,new re({vertexShader:Pg,fragmentShader:Ig,uniforms:this.uniforms,transparent:!0,premultipliedAlpha:!0,side:Re})),this.body.renderOrder=5,this.shadow=new Jt(Xc,new re({vertexShader:e3,fragmentShader:n3,uniforms:this.uniforms,side:Re,...Uc})),this.shadow.renderOrder=1;for(let s of[this.body,this.shadow])s.visible=!1,s.raycast=()=>{},this.add(s);this.wear(e)}wear(t){let e=this.hero=oa[t]?t:"knight";this.ready=kg(e).then(n=>{this.art=oa[e],this.uniforms.uMap.value=n,this.uniforms.uSize.value.set(...this.art.size),this.uniforms.uIdle.value.w=Math.max(1,(this.art.tall??0)/Ks),this._shown="",this.stand(),this.body.visible=this.shadow.visible=!0}).catch(n=>console.error(`[sprites] ${e} failed to load`,n))}get headroom(){return Math.max(0,(this.art.tall??0)-Ks)*Rg}animFor(t){return this.art.roles[t]}stand(){this._anim="walk",this._frame=0}walk(t){this._anim="walk";let e=t/JE;return this._frame=1+Math.floor(e*Eg)%Eg,e*2%1}pose(t,e){this._anim=this.animFor(t),this._frame=t3(this._anim,e)}setFacing(t){this.facingYaw=t}stretch(t,e){this._stretch[0]=t,this._stretch[1]=e}set lean(t){this._lean=t}set sway(t){this._sway=t}set tilt(t){this._tilt=t}get flying(){return this._tilt!==0}nudge(t,e){this.body.position.set(t,0,e),this.shadow.position.set(t,0,e)}set lift(t){this.uniforms.uPose.value.w=t}tint(t,e){this.uniforms.uTint.value.set((t>>16&255)/255,(t>>8&255)/255,(t&255)/255,e)}outline(t,e){this.uniforms.uOutline.value.set((t>>16&255)/255,(t>>8&255)/255,(t&255)/255,e)}set grey(t){this.uniforms.uFade.value.x=t}set opacity(t){this.uniforms.uFade.value.y=t}idle(t,e=0){this._idle=t,this.uniforms.uIdle.value.z=e}update(t){let e=this.uniforms.uIdle.value,n=te.uTime.value;e.x+=(this._idle-e.x)*Math.min(1,Math.max(0,n-this._clock)*jE),this._clock=n;let s=this.art.anims[this._anim];s.length>1&&(this._dir=this._viewDirection(t));let r=s.length>1&&this._dir===qs.LEFT,a=s.length<2?0:r?qs.RIGHT:this._dir,o=this.facingYaw-t,l=this.uniforms.uPose.value;l.x=this._stretch[0],l.y=this._stretch[1]*(1-.22*Math.abs(this._lean*Math.cos(o))),l.z=(this._lean*Math.sin(o)+this._sway)*Ks/Math.max(Ks,this.art.tall??0);let c=Math.sin(this._tilt)*Math.sin(o),h=Math.max(.35,Math.cos(this._tilt));this.uniforms.uTilt.value=this._tilt?Math.atan2(c,h):0,this._tilt&&(l.y*=Math.hypot(c,h)),this.uniforms.uSide.value=r?-1:1;let u=`${this._anim}${a}:${this._frame}`;if(u===this._shown)return;this._shown=u;let d=s[a];this.uniforms.uRect.value.set(d.at[this._frame*2],d.at[this._frame*2+1],d.w,d.h),this.uniforms.uOff.value.set(d.ox,d.oy)}_viewDirection(t){let e=this.facingYaw-t,n=a=>Math.abs(((e-a)%Wc+Wc+Math.PI)%Wc-Math.PI),s={[qs.DOWN]:n(0),[qs.RIGHT]:n(Math.PI/2),[qs.UP]:n(Math.PI),[qs.LEFT]:n(-Math.PI/2)},r=this._dir;for(let a of[0,1,2,3])s[a]<s[r]-.12&&(r=a);return r}dispose(){this.body.material.dispose(),this.shadow.material.dispose()}};var Og=64,i3=`
  attribute vec4 aAnchor; // feet position, height off the ground
  attribute vec4 aLook;   // color, strength
  attribute float aPhase;
  varying vec2 vUv;
  varying vec4 vLook;
  varying float vPhase;
  ${hn}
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
`,s3=`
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
`,Yc=class{constructor(t){let e=Qe(),n=new cn;n.setIndex(e.index),n.setAttribute("position",e.attributes.position);let s=(a,o)=>{let l=new Se(new Float32Array(Og*o),o);return l.setUsage(Qr),n.setAttribute(a,l),l};this._anchor=s("aAnchor",4),this._look=s("aLook",4),this._phase=s("aPhase",1),n.instanceCount=0,this._geo=n,this._color=new kt;let r=new Jt(n,new re({vertexShader:i3,fragmentShader:s3,uniforms:{uTime:te.uTime},transparent:!0,premultipliedAlpha:!0,depthWrite:!1}));r.frustumCulled=!1,r.renderOrder=3,r.raycast=()=>{},t.add(r)}update(t){let e=0;for(let[n,s]of t){let r=Sg[s.level];if(!r||s.dying||e===Og)continue;let{x:a,y:o,z:l}=s.position;this._anchor.setXYZW(e,a+s.body.position.x,o,l+s.body.position.z,s.uniforms.uPose.value.w),this._color.setHex(r.color,Te),this._look.setXYZW(e,this._color.r,this._color.g,this._color.b,r.strength),this._phase.setX(e,n*1.7%6.283),e++}this._geo.instanceCount=e,this._anchor.needsUpdate=this._look.needsUpdate=this._phase.needsUpdate=!0}};var a3=260,o3=420,l3=360,zf=.62,c3=8,h3=11,u3=`
  varying vec2 vNdc;
  void main() {
    vNdc = vec2(position.x * 2.0, position.y * 2.0 - 1.0);
    gl_Position = vec4(vNdc, 0.0, 1.0);
  }
`,d3=`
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
`,Fg=34,Bg=7,f3={spell:{darkness:.74,sparks:Fg+Bg+1,shine:1.6},skill:{darkness:.42,sparks:9,shine:.6},support:{darkness:.3,sparks:14,shine:.6}},p3=`
  attribute vec4 aSeed; // angle, two random numbers, kind: 0 = mote, 1 = arc, 2 = core
  uniform vec3 uAnchor;
  uniform float uUp;
  uniform float uAge;    // seconds since the casting began
  uniform float uCharge; // 0..1
  varying vec2 vUv;      // -1..1 across the quad
  varying vec2 vCells;   // art pixels across the quad, so the light matches the sprites
  varying vec3 vLook;    // kind, brightness, arc shape
  varying float vAccent; // share of the accent color
  ${hn}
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
`,m3=`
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
`,Ng=i=>new re({transparent:!0,premultipliedAlpha:!0,depthWrite:!1,side:Re,...i}),Zc=class{constructor(t,e){this.view=t,this.tween=e,this._darkness=0,this._fade=null,this.lights=[2.1,1.7,1.9].map(n=>({at:new P,up:zf,radius:n,strength:0})),this._point=new P,this._up=new P,this.shade=this._addShade(),this.sparks=this._addSparks(),t.frameHooks.push(()=>{this.shade.visible&&this._placeLights()})}_addShade(){let t=new Jt(Qe(),Ng({vertexShader:u3,fragmentShader:d3,depthTest:!1,uniforms:{uLights:{value:this.lights.map(()=>new ie)},uColor:{value:new kt},uAccent:{value:new kt},uDark:{value:0},uAspect:{value:1},uShine:{value:0}}}));return t.renderOrder=c3,this._add(t)}_addSparks(){let t=Qe(),e=new cn,n=[];for(let r=0;r<Fg;r++)n.push(Math.random()*6.283,Math.random(),Math.random(),0);for(let r=0;r<Bg;r++)n.push(Math.random()*6.283,Math.random(),Math.random(),1);n.push(0,0,0,2),e.setIndex(t.index),e.setAttribute("position",t.attributes.position),e.setAttribute("aSeed",new Se(new Float32Array(n),4));let s=new Jt(e,Ng({vertexShader:p3,fragmentShader:m3,uniforms:{uAnchor:{value:new P},uUp:{value:zf},uAge:{value:0},uCharge:{value:0},uColor:this.shade.material.uniforms.uColor,uAccent:this.shade.material.uniforms.uAccent,uShine:this.shade.material.uniforms.uShine}}));return s.renderOrder=h3,this._add(s)}_add(t){return t.visible=!1,t.frustumCulled=!1,t.raycast=()=>{},this.view.scene.add(t),t}_placeLights(){let{camera:t,container:e}=this.view,{uLights:n,uAspect:s}=this.shade.material.uniforms;s.value=e.clientWidth/Math.max(1,e.clientHeight),this._up.setFromMatrixColumn(t.matrixWorld,1),this.lights.forEach((r,a)=>{let o=this._point.copy(r.at).addScaledVector(this._up,r.up),l=o.distanceTo(t.position);o.project(t),n.value[a].set(o.x,o.y,r.radius*t.projectionMatrix.elements[5]/l,r.strength)})}_dimTo(t,e){this._fade?.cancel();let n=this._darkness;this.shade.visible=!0,this.view.container.style.setProperty("--darkness",t),this._fade=this.tween.add({duration:e,ease:Gi,onUpdate:s=>{this._darkness=se(n,t,s),this.shade.material.uniforms.uDark.value=this._darkness},onComplete:()=>{t||(this.shade.visible=!1)}})}_flare(t,e){this.tween.add({duration:l3,ease:Gi,onUpdate:n=>{t.value=e*(1+.6*(1-n)**2)}})}begin({kind:t,caster:e,target:n,hands:s,up:r=zf,color:a,accent:o}){let[l,c,h]=this.lights,{darkness:u,sparks:d,shine:f}=f3[t],{uniforms:g}=this.sparks.material;return l.at=e,h.at=n,l.strength=c.strength=h.strength=0,g.uColor.value.setHex(a,Te),g.uAccent.value.setHex(o,Te),g.uShine.value=f,g.uUp.value=r,g.uCharge.value=0,this.sparks.geometry.instanceCount=d,this._dimTo(u,a3),{kind:t,shine:f,charge:(y,m)=>{this.sparks.visible=!0,g.uAnchor.value.addVectors(e,s),g.uCharge.value=ae(y),g.uAge.value=m,l.strength=.55+.4*y+.05*Math.sin(m*31),h.strength=.5*rs(y*2)},release:()=>{this.sparks.visible=!1},fly:(y,m,p,_,x)=>{c.at.set(y,m,p),c.up=_,c.strength=1,l.strength=se(.95,.5,x),h.strength=se(.5,.85,x)},land:()=>{c.strength=0,h.strength=1,t==="spell"&&this._flare(g.uShine,f)},end:()=>{this.sparks.visible=!1,this._dimTo(0,o3)}}}};var g3={draw:0,step:0,side:0,turn:0,lift:0,lean:0,sway:0,wide:1,tall:1},la=i=>({...g3,...i}),Ys=i=>i*i*(3-2*i),Hg={hop:{glint:-.4,at(i){let t=ee(zt(i,0,.3)),e=zt(i,.2,.56),n=ae(zt(i,.42,.85));return la({draw:Math.max(.3*t,n),step:.16*t-.5*Ys(e),lift:.24*ee(e),lean:.45*t-.5*n,wide:1+.06*t-.08*ee(e)+.14*n,tall:1-.1*t+.1*ee(e)-.19*n})}},spin:{glint:-.4,at(i){let t=ee(zt(i,0,.26)),e=zt(i,.16,.74),n=ae(zt(i,.68,.94));return la({draw:Math.max(.6*Ys(e),n),step:-.36*Ys(e),turn:Ys(e),lift:.3*ee(e),lean:.3*t-.46*n,wide:1+.12*t-.1*ee(e)+.12*n,tall:1-.15*t+.12*ee(e)-.16*n})}},prowl:{glint:.2,at(i){let t=ae(zt(i,0,.3)),e=ae(zt(i,.6,.95)),n=Math.sin(zt(i,.08,.8)*Math.PI*3)*(1-.3*i);return la({draw:.35*t+.65*e,step:-.38*Ys(zt(i,.2,.9)),side:.2*n,lift:.05*Math.abs(n),lean:.12*t-.5*e,sway:.24*n,wide:1+.1*t+.05*e,tall:1-.14*t-.07*e})}},spring:{glint:.1,at(i){let t=zt(i,.04,.42),e=ae(zt(i,.44,.84));return la({draw:.3*e,step:-.42*Ys(t),lift:.16*ee(t),lean:.16*ee(t)+.3*e,wide:1+.16*e,tall:1+.05*ee(t)-.26*e})}},pump:{glint:.45,at(i){let t=i<.44?se(0,.65,ee(zt(i,0,.44))):ae(zt(i,.44,.86)),e=ee(zt(i,.44,.72)),n=ee(zt(i,.26,.52));return la({draw:t,step:.14*n-.46*t,lift:.14*e,lean:.34*n-.52*t,wide:1+.1*t,tall:1-.13*t+.06*e})}},aim:{glint:.3,at(i){let t=zt(i,.04,.38),e=ee(zt(i,.3,.68)),n=ae(zt(i,.34,.88));return la({draw:n,step:-.36*Ys(t),lift:.24*ee(t),lean:.22*ee(t)-.36*n,wide:1+.13*e-.04*n,tall:1-.17*e+.06*n})}}};var y3=90,x3=155,_3=85,zg=75,v3=210,w3=230,b3=115,S3=230,M3=52,T3=300,E3=240,Gg=-1.35,Vg={slash:460,thrust:460,shoot:660,spellcast:560},Jc=680,jc={spell:1050,skill:520,support:600},A3=1.4,$g=340,R3=4,Wg=.75,Xg=700,C3=460,P3=340,I3=280,L3=760,k3=420,U3=620,D3=350,O3=360,qg={1:3368703,2:13382451},Kg={1:8102901,2:15628943},N3=.035,Gf=.35,F3=1.5,Yg={1:.95*.72,2:.95*1.72},B3=.6,H3=.72;function z3(i){return i===1?Math.PI:0}function Vf(i){let t=i.facing;return t&&(t.dx!==0||t.dy!==0)?Math.atan2(t.dx,t.dy):z3(i.player)}var G3=i=>i<.25?.8*ae(i/.25):se(.8,1,zt(i,.86,1));function V3(i){let t=Math.min(.5,.5/i),e=1-t;return n=>n<t?n*n/(2*t)/e:n>1-t?1-(1-n)*(1-n)/(2*t)/e:(n-t/2)/e}var Qc=class{constructor(t,e,n,s,r){this.view=t,this.state=e,this.bus=n,this.tween=s,this.fx=r,this.afterimages=new qc(t.scene),this.spells=new Zc(t,s),this.auras=new Yc(t.scene),this.figures=new Map,this.cameraFollow=null,this.borders=this._makeBorders(),this.view.scene.add(this.borders),this._pointer=null,this._arrow=null,this._facingMode=!1,this._lastHp=new Map,this._blow=null,this._scratch=new P,this.view.frameHooks.push(a=>this._onFrame(a)),this._subscribe()}_subscribe(){let t=this.bus;t.on("draftPickChosen",({classKey:e})=>Ug(e)),t.on("unitPlaced",({unit:e})=>{this.addUnit(e),this.updateBorders()}),t.on("unitSummoned",({unit:e})=>{this.addUnit(e),this.fx.pillar(this.figures.get(e.id).position,{color:1245066}),this.updateBorders(),this.updatePointer()}),t.on("unitRemoved",({unit:e})=>this.removeUnit(e)),t.on("unitTransformed",({unit:e})=>this.changeShape(e)),t.on("unitStatsChanged",({unit:e,selfCost:n})=>{let s=this._lastHp.get(e.id),r=s!=null&&e.hp<s&&e.hp>0;this._lastHp.set(e.id,e.hp),this.updateLowHp(e),r&&!n&&this.animateDamageFlinch(e,(s-e.hp)/Math.max(1,e.maxHp))}),t.on("unitKnockback",({unit:e,to:n})=>this.animateKnockback(e,n)),t.on("unitFacingChanged",({unit:e})=>this.syncFacing(e)),t.on("unitMoved",()=>{this.updateBorders(),this.updatePointer()}),t.on("moveUndone",({unit:e})=>this.animateReturn(e)),t.on("buffAnimation",({unit:e})=>this.animatePulse(e)),t.on("levelUp",({unit:e})=>this.animateLevelUp(e)),t.on("floatingText",e=>this._reactToText(e)),t.on("turnChanged",()=>this.updatePointer()),t.on("playingStarted",()=>{this.updateBorders(),this.updatePointer()}),t.on("actionResolved",()=>this.updatePointer()),t.on("initiativeChanged",()=>this.updatePointer()),t.on("controlPassed",()=>this.updatePointer()),t.on("gameOver",()=>this.updatePointer()),t.on("worldRebuilt",()=>{this.clear(),queueMicrotask(()=>Dg(this.figures.values()))})}_reactToText({gx:t,gy:e,kind:n}){let s=this.state.getUnitAtTile(t,e),r=s&&this.figures.get(s.id);if(!r)return;let a=r.position;n==="miss"?this.animateDodge(r):n==="heal"?this.fx.rise(a,{sprite:"plus",color:2097018,count:7}):n==="buff"?this.fx.rise(a,{color:16762911,count:6}):n==="debuff"?this.fx.rise(a,{sprite:"bubble",color:11546879,count:5}):n==="poison"?this.fx.rise(a,{sprite:"bubble",color:7077658,count:7}):n==="vodoo"?this.fx.impact(a,{color:12595455}):n==="link"?this.fx.impact(a,{color:5963562}):n==="mana"&&this.fx.impact(a,{color:3841023})}_onFrame(t){let e=this.view.camera,n=e.matrixWorld.elements,s=Math.atan2(n[8],n[10]);for(let a of this.figures.values())a.update(s);this.auras.update(this.figures);let r=this._pointer&&this.figures.get(this._pointer.unitId);if(r){let{x:a,y:o,z:l}=r.position;this._pointer.sprite?.set(a,o,l,{up:F3+r.headroom+.05*Math.sin(t*.006),scale:r.flying?0:.8})}if(this._arrow?.sprite){let a=this.figures.get(this._arrow.unitId);if(a){let o=Math.sin(a.facingYaw),l=Math.cos(a.facingYaw),c=.95*(.72+.05*Math.sin(t*.008));this._arrow.sprite.set(a.position.x+o*c,a.position.y+.04,a.position.z+l*c,{flat:!0,roll:Math.atan2(-l,o),scale:.75})}}this._updateFocus(e)}_updateFocus(t){let e=te.uFocus.value,n=this._scratch,s=0;for(let r of this.figures.values()){if(s===e.length)break;n.setFromMatrixColumn(t.matrixWorld,1).multiplyScalar(B3).add(r.position);let a=-n.applyMatrix4(t.matrixWorldInverse).z;a<=0||(n.applyMatrix4(t.projectionMatrix),e[s++].set(n.x,n.y,a,H3*t.projectionMatrix.elements[5]/a))}for(;s<e.length;)e[s++].w=0}addUnit(t){this.figures.has(t.id)&&this.removeUnit(t);let e=new Kc(ur(t));e.position.copy(this.view.worldPos(t.x,t.y)),e.setFacing(Vf(t)),e.busy=0,e.level=t.level||1,t.isReanimated&&(e.grey=.85),this.view.scene.add(e),this.figures.set(t.id,e),this._lastHp.set(t.id,t.hp),this.updateLowHp(t),e.ready.then(()=>this.view.requestRender())}removeUnit(t){let e=typeof t=="object"?t.id:t,n=this.figures.get(e);if(n){for(let s of["_pointer","_arrow"])this[s]?.unitId===e&&this._dropMarker(s);this.view.scene.remove(n),n.dispose(),this.figures.delete(e),this._lastHp.delete(e),this.updateBorders()}}changeShape(t){let e=this.figures.get(t.id);e&&(e.wear(ur(t)),e.ready.then(()=>this.view.requestRender()),this._lastHp.set(t.id,t.hp),this.updateLowHp(t))}clear(){for(let t of Array.from(this.figures.keys()))this.removeUnit(t);this.bare=!1}updateLowHp(t){let e=this.figures.get(t.id);if(!e||e.dying)return;let n=t.maxHp>0?t.hp/t.maxHp:1;e.severity=t.hp>0&&n<Gf?(Gf-n)/Gf:0,e.busy||this._rest(e),this.view.requestRender()}_rest(t){let e=t.severity||0;t.stand(),t.lift=0,t.stretch(1+e*.03,1-e*.05),t.lean=e*.12,t.sway=0,t.tilt=0,t.nudge(0,0),t.tint(8000544,e*.28),t.idle(1,e)}syncFacing(t){this.figures.get(t.id)?.setFacing(Vf(t)),this.view.requestRender()}setFacingMode(t){this._facingMode=!!t,this.updatePointer()}showFacingArrow(t){this.figures.has(t)&&(this._dropMarker("_arrow"),this._arrow={unitId:t,sprite:this.fx.sprite("chevron",{color:4500223})},this.view.requestRender())}setFacingPreview(t,e){let n=this.figures.get(t);!n||!e||(n.setFacing(Math.atan2(e.dx,e.dy)),this.view.requestRender())}hideFacingArrow(){this._dropMarker("_arrow"),this.view.requestRender()}_dropMarker(t){this[t]?.sprite?.free(),this[t]=null}_makeBorders(){let t=.95/2,e=t-N3,n=o=>[[-o,-o],[o,-o],[o,o],[-o,o]].map(([l,c])=>new lt(l,c)),s=new Hs(n(t));s.holes.push(new ns(n(e)));let r=new Zr(s);r.rotateX(-Math.PI/2);let a=new Yr(r,new Ri({transparent:!0,opacity:.85}),64);return a.count=0,a.frustumCulled=!1,a.raycast=()=>{},a}updateBorders(t=null){let e=this.state.units.filter(a=>a.hp>0&&a.id!==t),n=new be,s=new kt,r=new P;this.borders.count=Math.min(e.length,this.borders.instanceMatrix.count);for(let a=0;a<this.borders.count;a++){let o=e[a];this.view.worldPos(o.x,o.y,r),this.borders.setMatrixAt(a,n.makeTranslation(r.x,r.y+.014,r.z)),this.borders.setColorAt(a,s.setHex(qg[o.player]??qg[1]))}this.borders.instanceMatrix.needsUpdate=!0,this.borders.instanceColor&&(this.borders.instanceColor.needsUpdate=!0),this.view.requestRender()}updatePointer(){let{state:t}=this,n=t.phase==="playing"&&t.initiativeOrder.length>0&&!this._facingMode?t.getActiveUnit():null,s=n&&n.hp>0?this.figures.get(n.id):null;if(this._pointer&&this.figures.get(this._pointer.unitId)?.outline(0,0),this._dropMarker("_pointer"),s){let r=Kg[n.player]??Kg[1];this._pointer={unitId:n.id,sprite:this.fx.sprite("cursor",{color:r})},s.outline(r,1)}this.view.requestRender()}_run(t,e,n=Gi){return new Promise(s=>{this.tween.add({duration:t,ease:n,onUpdate:r=>{e(r),this.view.requestRender()},onComplete:s})})}async _perform(t,e){t.busy++,t.idle(0);try{await e()}finally{t.busy--,!t.busy&&!t.dying&&this._rest(t),this.view.requestRender()}}_aim(t,e){let n=this.view.worldPos(e.x,e.y),s=n.x-t.position.x,r=n.z-t.position.z,a=Math.hypot(s,r);return a>.001&&t.setFacing(Math.atan2(s,r)),{to:n,dist:a,dx:a?s/a:0,dz:a?r/a:1}}_posOf(t){return this.figures.get(t.id)?.position??this.view.worldPos(t.x,t.y)}_afterimage(t,e=16777215,n=.35){let s=this.afterimages.capture(t,e);this._run(210,r=>s(n*(1-r)))}async _leap(t,e,n,s,r,a,o=null){let l=0;await this._run(s,c=>{t.position.lerpVectors(e,n,c),t.lift=ee(c)*r,a?.(c),o!=null&&c>(l+.5)/3&&(l++,this._afterimage(t,o))}),t.lift=0}_strikeFx({style:t,color:e,accent:n,weight:s,skilled:r},a,o,l){let c=this._posOf(a),h=l%2===1;if(r)this.fx.lightBlow(t,c,o.dx,o.dz,{color:e,accent:n,scale:.85+.15*s});else if(t==="claw")this.fx.slash(c,o.dx,o.dz,{color:e,claw:!0,mirrored:h,scale:1.32});else if(t==="stab"){let u=Math.min(.35,o.dist*.2);this.fx.stab(new P(c.x-o.dx*u,c.y,c.z-o.dz*u),o.dx,o.dz,{color:e})}else t==="slash"&&this.fx.slash(c,o.dx,o.dz,{color:e,mirrored:h,scale:1.22*s});this.fx.impact(c,{color:e,scale:(t==="blow"?1.35:1)*s,alpha:r?1:yo}),r||this._slivers(c,o,e,n,s),(r||t==="blow"||s>1.2)&&this.fx.ripple(c,{color:r?n:e,scale:s}),this.view.shake((r?.065:.045)*s**2),(r||s>1.2)&&this.view.blast(c,.55*s),this.fx.dust(c,(r?1.15:.75)*s,{count:r?9:5,dx:o.dx,dz:o.dz})}_slivers(t,e,n,s,r=1){this.fx.shards(t,this.fx.screenAngle(e.dx,e.dz),{colors:[s,n],count:3,reach:.7*r})}_land(t,e,{color:n,flash:s},r){this._blow={dx:t.dx,dz:t.dz,weight:e,color:n,flash:s},r?.(),this._blow=null}async _melee(t,e,{style:n,color:s,accent:r,weight:a=1,range:o=1,strikes:l=1,windUp:c=null,stage:h=null,onStrike:u}){let d=!!h&&h.kind!=="support",f="strike",g=xo[t.animFor(f)]??.5,y=t.position.clone(),m=this._aim(t,e),p=new P(m.dx,0,m.dz),_=o>=2,x=Math.max(0,m.dist-Yg[_?2:1]),w=y.clone().addScaledVector(p,x),C=y.clone().addScaledVector(p,_?-.14:-.24),E=c?.7:.35,A=c?-.5:-.3;c?(await this._coil(t,c,{role:f,reach:g*E,aim:m,color:s,accent:r,stage:h}),this._release(t,h,"blowReleased"),C.copy(t.position)):await this._run(y3*a,v=>{let T=ae(v);t.position.lerpVectors(y,C,T),t.pose(f,g*E*v),t.lean=A*T,t.stretch(1+.1*T,1-.15*T)});let F=_?.05:.2+x*.16;this.fx.dust(C,.75*a,{count:4,dx:-m.dx,dz:-m.dz}),await this._leap(t,C,w,(x3+x*55)*(_?.7:1)*a,F,v=>{t.pose(f,g*se(E,.85,v)),t.lean=se(A,-.5,ae(v)),t.stretch(se(1.1,.95,v),se(.85,1.1,ae(v)))},s);for(let v=0;v<l;v++)v>0&&await this._run(b3*a,T=>{t.pose(f,g*se(.4,.85,T)),t.lean=se(.2,-.45,ae(T)),t.stretch(1+.05*ee(T),1-.06*ee(T))}),await this._whip(t,f,g,a,_),h?.land(),this._strikeFx({style:n,color:s,accent:r,weight:a,skilled:d},e,m,v),this._land(m,a,{color:s,flash:h?.3:.24},()=>u?.(v)),await this._followThrough(t,f,g,a*(h?1.25:1),v<l-1?.45:1);await this._leap(t,w,y,w3*(_?.7:1),_?.04:.17,v=>{t.walk(v*.8),t.lean=-.18*ee(v);let T=zt(v,.8,1);t.stretch(1+.09*T,1-.1*T)}),t.position.copy(y),_||this.fx.dust(y,.55*a,{count:3})}async _dropKick(t,e,n,{look:s,weight:r,stage:a,onHit:o}){let{color:l,accent:c,windUp:h}=s,u=this._aim(t,n),d=u.dist/.95,f=u.to.clone().add(new P(-u.dx,0,-u.dz).multiplyScalar(Math.min(u.dist,Yg[1]))),g=t.position.clone(),y=()=>{this.cameraFollow?.(t.position,t.position.distanceTo(g)),g.copy(t.position)};a&&(await this._coil(t,h,{role:"strike",reach:.3,aim:u,color:l,accent:c,stage:a}),this._release(t,a,"blowReleased")),this.updateBorders(e.id);let m=t.position.clone();this.fx.dust(m,1.1*r,{count:7,dx:-u.dx,dz:-u.dz}),this.fx.ripple(m,{color:l,scale:.8}),await this._leap(t,m,f,S3+d*M3,.5+d*.16,_=>{t.tilt=Gg*ae(zt(_,.15,.75)),t.lean=se(.3,0,zt(_,0,.3)),t.stretch(se(1.1,.96,_),se(.8,1.08,zt(_,0,.3))),y()},l),a?.land(),this._strikeFx({style:"blow",color:l,accent:c,weight:r*1.15},n,u,0),this._land(u,r,{color:l,flash:.3},()=>{o(),this.animateDamageFlinch(n,.3)}),await this._run(zg*r,()=>{});let p=this.view.worldPos(e.x,e.y);await this._leap(t,f,p,T3+p.distanceTo(f)*60,.45+p.distanceTo(f)*.12,_=>{t.tilt=Gg*(1-ae(zt(_,0,.8))),t.dying||t.stretch(1,1),y()}),t.setFacing(Vf(e)),this.updateBorders(),this.fx.dust(p,.95*r,{count:6}),!t.dying&&await this._run(E3,_=>{let x=as(_,.9,3);t.lean=.24*x,t.stretch(1+.16*x,1-.2*x)})}_whip(t,e,n,s,r=!1){return this._run(_3*s,a=>{let o=go(a);t.pose(e,n*se(.85,1.02,a)),t.lean=se(-.5,r?.62:.55,o),t.stretch(se(.95,r?1.12:1.08,o),se(1.1,.9,o))})}async _followThrough(t,e,n,s,r=1){await this._run(zg*s*r,()=>t.pose(e,n*1.02)),await this._run(v3*s*r,a=>{t.pose(e,se(n*1.02,1,a*r));let o=as(a,.9,2.6);t.lean=.55*o,t.stretch(1+.08*o,1-.1*o)})}_windUp(t,e,n,s){if(!n)return this._run(e,s);let r=jc[n.kind],a=0;return this._run(r,o=>{n.charge(o,o*r/1e3),n.kind==="spell"&&o>(a+.6)/4&&this.fx.dust(t.position,.7+.15*a++,{count:5}),s(G3(o),o)})}async _coil(t,e,{role:n,reach:s,aim:r,color:a,accent:o,stage:l}){let c=t.position.clone(),h=t.facingYaw,{at:u,glint:d}=Hg[e],f=jc[l.kind],g=0,y=!1,m=!1;this.fx.dust(c,.9),await this._run(f,p=>{let _=u(p);t.position.set(c.x+r.dx*_.step-r.dz*_.side,c.y,c.z+r.dz*_.step+r.dx*_.side),t.setFacing(h+_.turn*Math.PI*2),t.pose(n,s*_.draw),t.lift=_.lift,t.lean=_.lean,t.sway=_.sway,m&&_.lift<.02&&this.fx.dust(t.position,.85),m=_.lift>.02,t.stretch(_.wide,_.tall),this._shiver(t,.02*zt(p,.8,.9),p),l.charge(p,p*f/1e3),p>(g+1)*.2&&g<3&&(g++,this._afterimage(t,a,.22)),p>.78&&!y&&(y=!0,this.fx.glint(this._scratch.set(r.dx*d,0,r.dz*d).add(t.position).clone(),{color:o}))}),t.setFacing(h)}_strain(t,e,n){let s=zt(e,0,.35)*(1-go(zt(e,.88,1)));t.lift=s*(n+.05*Math.sin(e*9)),this._shiver(t,.018*s*e,e)}_shiver(t,e,n){t.nudge(e*Math.sin(n*190),e*Math.cos(n*230))}async _shoot(t,e,n,s,r,a,o=null){let l=this._aim(t,e),c=t.position.clone(),{color:h,accent:u}=n,d=o?.kind==="skill",f=o?.kind==="spell",g=t.animFor(s),y=xo[g]??.5,m=g==="shoot"&&!n.drive?-.42:.55,p=n.arc||g!=="shoot"?-.45:-.2;d?await this._coil(t,n.windUp,{role:s,reach:y,aim:l,color:h,accent:u,stage:o}):await this._windUp(t,r*y*Wg,o,(E,A)=>{t.pose(s,y*E);let F=ae(E),v=m>0?go(zt(E,.82,1)):0;t.lean=se(p*F,m,v),t.stretch(1-.04*F+.1*v,1+.06*F-.14*v),o&&this._strain(t,A,.14)}),o&&this._release(t,o,f?"spellReleased":n.role&&"shotReleased");let _=t.position.clone(),x=this._scratch.set(l.dx*.35,0,l.dz*.35).add(_).clone(),w=this.fx.projectile(n.projectile||"orb",x,l.to,{...n,scale:f?1.6:d?1.25:1,comet:[h,u],glow:o?1:.75,onMove:o?.fly});this.fx.dust(t.position,.8,{count:3,dx:m*l.dx,dz:m*l.dz});let C=this._run(r*(1-y)+120,E=>{t.position.lerpVectors(_,c,ae(E)),t.pose(s,se(y,1,E));let A=as(E,1.1,3.2);t.lean=m*A,t.stretch(1+.07*A,1-.09*A),m<0&&t.nudge(-l.dx*.16*A,-l.dz*.16*A)});if(await w,o?.land(),this.fx.impact(l.to,{color:h,scale:f?1.7:d?1.2:1.1,alpha:o?1:yo}),d)this.fx.lightBlow(n.style??"stab",this._posOf(e),l.dx,l.dz,{color:h,accent:u}),this.fx.ripple(l.to,{color:u,scale:1.2});else if(f){this.fx.ripple(l.to,{color:u,scale:1.7});for(let E of[h,u])this.fx.burst(l.to,{color:E,count:5,spread:1.1});this.fx.shards(this._posOf(e),this.fx.screenAngle(l.dx,l.dz),{colors:[h,u],count:6})}else o||this._slivers(this._posOf(e),l,h,u);n.bubbles&&(this.fx.burst(l.to,{color:h,count:7,sprite:"bubble"}),this.fx.ripple(l.to,{color:h})),this.view.shake(f||d?.07:.03),(f||d)&&this.view.blast(l.to,f?1.1:.6),f?this.fx.dust(l.to,1.7,{count:16}):this.fx.dust(l.to,d?1.15:.65,{count:d?9:4,dx:l.dx,dz:l.dz}),this._land(l,f||d?1.1:.8,{color:h,flash:o?.3:.24},a),await C}async _cast(t,e,n,s=null){let r=xo[t.animFor("cast")]??.5;await this._windUp(t,Jc*r*Wg,s,o=>{t.pose("cast",r*o);let l=ae(o),c=go(zt(o,.84,1));t.lift=se(.3*l+.02*Math.sin(o*20),0,c),t.lean=se(-.2*l,.3,c),t.stretch(se(1-.06*l,1.16,c),se(1+.1*l,.82,c))}),t.lift=0,s&&this._release(t,s,s.kind==="spell"&&"spellReleased"),this.fx.ripple(t.position,{color:e,scale:.8}),this.fx.dust(t.position,s?.kind==="spell"?1.2:.9,{count:8}),this.view.shake(.03);let a=n();await this._run(Jc*(1-r)*(s?.kind==="support"?A3:1),o=>{t.pose("cast",se(r,1,o));let l=as(o,1.2,3.4);t.lean=.3*l,t.stretch(1+.16*l,1-.18*l)}),await a}async _gather(t,e){let n=xo[t.animFor("cast")]??.5;await this._windUp(t,0,e,(s,r)=>{t.pose("cast",n*s),this._strain(t,r,.14)}),this._release(t,e,"spellReleased")}_release(t,e,n){t.lift=0,t.nudge(0,0),e.release(),n&&this.bus.emit(n,{})}_stageFor(t,e,n){if(this.tween.timeScale>R3)return null;let s=new P;if(e){let r=this._aim(t,e);(n.kind==="strike"||n.kind==="bolt")&&s.set(r.dx*.35,0,r.dz*.35)}return this.spells.begin({kind:n.stage,caster:t.position,target:e?this._posOf(e):t.position,hands:s,up:n.kind==="holy"?1.5:.7,color:n.color,accent:n.accent})}async animateMove(t,e){let n=this.figures.get(t.id);if(!n||e.length<2)return;this.updateBorders(t.id);let s=e.map(c=>this.view.worldPos(c.x,c.y)),r=e.length-1,a=(this.state.settings.moveDurationMs||300)*r;n.stretch(1,1),n.lean=0;let o=0,l=s[0].clone();await this._perform(n,()=>this._run(a,c=>{let h=Math.min(r-1e-6,c*r),u=Math.floor(h),d=s[u],f=s[u+1];n.position.lerpVectors(d,f,h-u),n.setFacing(Math.atan2(f.x-d.x,f.z-d.z));let g=n.walk(h);g<o&&(this.bus.emit("footstep",{unit:t}),this.fx.dust(n.position,.5,{count:3,dx:d.x-f.x,dz:d.z-f.z})),o=g,n.lift=ee(g)*.06*rs(3*Math.min(h,r-h)),this.cameraFollow?.(n.position,n.position.distanceTo(l)),l.copy(n.position)},V3(r))),n.position.copy(s[r]),this.updateBorders()}animateReturn(t){let e=this.figures.get(t.id);if(!e)return;let n=e.position.clone(),s=this.view.worldPos(t.x,t.y);this.syncFacing(t),this.updateBorders(),this._perform(e,()=>this._run(160,r=>e.position.lerpVectors(n,s,ae(r))))}async animateAttack(t,e,n,s){let r=this.figures.get(t.id);if(!r)return;let a=mo(t.class),o=t.range??1,l=Math.max(1,n?.length||1);await this._perform(r,async()=>{if(o>2){let c=Vg[r.animFor("attack")];for(let h=0;h<l;h++)await this._shoot(r,e,a,"attack",c,()=>s?.(h))}else await this._melee(r,e,{...a,range:o,strikes:l,onStrike:s})})}async animateSkill(t,e,n,s){let r=this.figures.get(t.id);if(!r){s?.();return}let a=Hc(n,t.class),o=mo(t.class),l=!e||e.x===t.x&&e.y===t.y,c=this._stageFor(r,l?null:e,a),h=this.fx.shine;c&&(this.fx.shine=c.shine);try{await this._perform(r,()=>this._playSkill(r,t,e,{skill:n,look:a,basic:o,onSelf:l,stage:c,onHit:s}))}finally{this.fx.shine=h,c?.end()}}async _playSkill(t,e,n,{skill:s,look:r,basic:a,onSelf:o,stage:l,onHit:c}){let h=[r.color,r.accent],u=()=>{c?.(),r.stage==="support"&&this._mark(n,r,!0),r.steal&&l&&this.fx.stream(this._posOf(n),t.position,h)};if(r.kind==="strike"&&!o){let m=l&&r.windUp;l&&!m?await this._gather(t,l):this.fx.rise(t.position,{color:r.color,count:6,duration:l?jc[l.kind]:320}),await this._melee(t,n,{style:r.style||a.style,color:r.color,accent:r.accent,weight:a.weight*1.15,range:Math.min(2,e.range??1),windUp:m,stage:l,onStrike:u});return}if(r.kind==="leap"&&!o){await this._dropKick(t,e,n,{look:r,weight:a.weight,stage:l,onHit:u});return}if(r.windUp||this.fx.sigil(t.position.clone(),(l?jc[l.kind]:Jc)+200,r.color),r.kind==="bolt"&&!o){let m=r.role||"cast";await this._shoot(t,n,r,m,r.role?Vg[t.animFor(m)]:Jc,u,l),l&&(r.steal||r.stage==="support")&&await this._run($g,()=>{});return}o||this._aim(t,n);let d=!o&&s?.target==="ally",f=s?.radius?$n(this.state.units,e,s):[],g=s?.affects==="enemy"&&r.stage==="support",y=d?[e,n]:g?f:[o?e:n,...f];await this._cast(t,r.color,async()=>{f.length&&this.fx.ripple(t.position,{color:r.accent,scale:s.radius*2}),d&&l&&await this.fx.stream(t.position,this._posOf(n),h),l?.land();for(let m of y)r.kind==="holy"&&!r.heal&&this.fx.pillar(this._posOf(m),{color:r.color}),r.stage==="support"?this._mark(m,r,g):(this.fx.rise(this._posOf(m),{color:r.accent,count:9}),this.view.blast(this._posOf(m),1.1),this.fx.dust(this._posOf(m),1.7,{count:16}));c?.(),l&&await this._run($g,()=>{})},l)}_mark(t,e,n=!1){let s=this._posOf(t),r=[e.color,e.accent];n?this.fx.afflict(s,r):e.heal?this.fx.mend(s,r):this.fx.empower(s,r);let a=this.figures.get(t.id);a&&this._run(Xg,o=>{a.dying||a.tint(e.color,.18*ee(o))}).then(()=>{!a.busy&&!a.dying&&this._rest(a)})}animateDeath(t){let e=this.figures.get(t.id);if(!e)return this.updateBorders(),this.updatePointer(),Promise.resolve();let n=this.state.getUnitById(t.id);if(!n||n.hp>0)return Promise.resolve();let s=this._blow??{dx:0,dz:0,weight:1};e.dying=!0,e.busy++,e.outline(0,0),e.idle(0),e.sway=0;let r=!1;return this._run(L3,a=>{let o=zt(a,0,.5);e.pose("death",a),e.nudge(s.dx*.4*ae(o),s.dz*.4*ae(o)),e.lift=ee(o)*.34;let l=a<.5?0:as(zt(a,.5,1),1.4,4);e.stretch(1+.16*l,1-.2*l+.08*ee(o)),e.lean=-.3*ee(o),e.tint(s.color??16777215,Math.max(0,.4-a*2.5)),!r&&a>=.5&&(r=!0,this.fx.dust(e.position,1.3,{count:8}),this.view.shake(.05))}).then(()=>n.downed?this.updateBorders():this._fade(t,e))}_fade(t,e){return this._run(k3,n=>{e.grey=n,e.opacity=1-n}).then(()=>{this.removeUnit(t),this.updatePointer()})}async animateGetUp(t){let e=this.figures.get(t.id);e?.dying&&(e.position.copy(this.view.worldPos(t.x,t.y)),this.changeShape(t),this.fx.pillar(e.position,{color:16765471}),await this._run(U3,n=>e.pose("death",1-ae(n))),e.dying=!1,e.busy--,this.updateBorders(),this.updateLowHp(t))}set bare(t){this.borders.visible=!t}async animateArrive(t){let e=this.figures.get(t.id);e.opacity=0,await e.ready,await this._run(D3,n=>{e.opacity=n})}animateSpeak(t){let e=this.figures.get(t.id);!e||e.busy||e.dying||this._perform(e,()=>this._run(O3,n=>this._hop(e,n,.1)))}animateVanish(t){let e=this.figures.get(t.id);return e?(e.dying=!0,e.busy++,e.idle(0),this.fx.rise(e.position,{color:12577023,count:9,duration:900}),this._fade(t,e)):Promise.resolve()}animateDamageFlinch(t,e){let n=this.figures.get(t.id);if(!n||n.dying)return;let s=this._blow,r=Math.min(1.2,.5+e*1.5)*(s?.weight??.8),a=new P().setFromMatrixColumn(this.view.camera.matrixWorld,0),o=s?s.dx*a.x+s.dz*a.z:Math.random()-.5;this._perform(n,()=>this._run(C3,l=>{if(n.dying)return;let c=s?.3*r*(l<.16?ae(l/.16):1-ae(zt(l,.3,1))):0,h=as(l,1.8,3.6);n.nudge((s?.dx??0)*c,(s?.dz??0)*c),n.lift=ee(zt(l,0,.5))*.14*r,n.sway=(Math.abs(o)>.2?Math.sign(o):o*2)*.55*r*h,n.stretch(1+.16*r*h,1-.18*r*h),l<.18?n.tint(s?.color??16734826,s?.flash??.3):n.tint(13639728,.45*Math.min(1,r)*(1-l))}))}animateDodge(t){if(t.busy||t.dying)return;let e=new P().setFromMatrixColumn(this.view.camera.matrixWorld,0),n=!1;this._perform(t,()=>this._run(P3,s=>{let r=s<.35?ae(s/.35):1-ae(zt(s,.5,1));t.nudge(e.x*r*.42,e.z*r*.42),t.sway=r*.35,t.lift=ee(zt(s,0,.5))*.12,t.stretch(1+.05*r,1-.08*r),!n&&s>.08&&(n=!0,this._afterimage(t,14674687,.6))}))}animateKnockback(t,e){let n=this.figures.get(t.id);if(!n)return;let s=n.position.clone(),r=this.view.worldPos(e.gx,e.gy);this.updateBorders(),this.fx.dust(s,.9,{count:5,dx:r.x-s.x,dz:r.z-s.z}),this._perform(n,()=>this._run(I3,a=>{n.position.lerpVectors(s,r,ae(a))}).then(()=>{n.position.copy(r),this.fx.dust(r,1.2)}))}animatePulse(t){let e=this.figures.get(t.id);!e||e.dying||(this.fx.ripple(e.position,{color:16762911}),this._perform(e,()=>this._run(Xg,n=>this._hop(e,n,.42))))}_hop(t,e,n){let s=ee(zt(e,0,.22)),r=zt(e,.18,.68),a=zt(e,.68,1),o=e>.68?as(a,1.2,3.4):0;return t.lift=ee(r)*n,t.stretch(1+.12*s-.07*ee(r)+.13*o,1-.16*s+.11*ee(r)-.16*o),r}animateLevelUp(t){let e=this.figures.get(t.id);if(!e||e.dying)return;e.level=t.level,this.fx.pillar(e.position,{duration:1e3}),this.fx.rise(e.position,{color:16765471,count:14,duration:900});let n=e.facingYaw;this._perform(e,()=>this._run(1e3,s=>{let r=this._hop(e,s,.75);e.setFacing(n+ae(r)*Math.PI*2),r>.2&&e.pose("cast",Math.min(.85,r)),e.tint(16762911,.3*ee(s))}).then(()=>e.setFacing(n)))}};var $f=.82,Wf=.93,_o={move:{glow:3381759,square:6730751},attack:{glow:11543074,square:14698568},skill:{glow:8926122,square:11563224},placement:{glow:2271812,square:5953146},facing:{glow:2263244,square:4500223}},$3=16769697,W3=16765503;function X3(){let i=document.createElement("canvas");i.width=i.height=32;let t=i.getContext("2d");t.fillStyle="rgba(255,255,255,0.28)",t.fillRect(0,0,32,32),t.strokeStyle="#fff",t.lineWidth=5;for(let n=-32;n<=32;n+=16)t.beginPath(),t.moveTo(n,36),t.lineTo(n+40,-4),t.stroke();let e=new Ci(i);return e.colorSpace=Ue,e}function q3(){let i=document.createElement("canvas");i.width=16,i.height=24;let t=i.getContext("2d"),e=(s,r,a,o,l)=>{t.fillStyle=s,t.fillRect(r,a,o,l)};e("#14162b",1,0,4,24),e("#14162b",4,1,12,12),e("#b98b52",2,1,2,22),e("#ffd23f",5,2,10,5),e("#e2a127",5,7,10,5),e("#fff1b8",5,2,10,1),t.clearRect(13,5,3,4),e("#14162b",12,5,1,4);let n=new Ci(i);return n.colorSpace=Ue,n.magFilter=je,n}var th=class{constructor(t){this.view=t,this.danger=this._layer(1,{color:14694960,opacity:.4,map:X3()}),this.glow=this._layer(Wf),this.square=this._layer($f),this.targetGlow=this._layer(Wf,{color:_o.attack.glow}),this.targetSquare=this._layer($f,{color:_o.attack.square}),this.landing=this._layer($f,{color:_o.move.square,opacity:.85}),this.pointer=this._pointer(),this.rally=this._layer(Wf,{color:W3,opacity:.42}),this.flag=this._flag(),this.materials=[this.glow,this.square,this.targetGlow,this.targetSquare].map(e=>e.material)}_layer(t,e={}){let n=new no(t,t);n.rotateX(-Math.PI/2);let s=new Yr(n,new Ri({transparent:!0,depthWrite:!1,...e}),128);return s.count=0,s.frustumCulled=!1,s.raycast=()=>{},this.view.scene.add(s),s}_pointer(){let n=o=>[[-o,-o],[o,-o],[o,o],[-o,o]].map(([l,c])=>new lt(l,c)),s=new Hs(n(.49));s.holes.push(new ns(n(.42)));let r=new Zr(s);r.rotateX(-Math.PI/2);let a=new Jt(r,new Ri({color:$3,transparent:!0,depthWrite:!1}));return a.visible=!1,a.raycast=()=>{},this.view.scene.add(a),a}_flag(){let t=new xc(new so({map:q3(),alphaTest:.5,depthTest:!1}));return t.renderOrder=7,t.center.set(.16,0),t.scale.set(.8,1.2,1),t.visible=!1,t.raycast=()=>{},this.view.scene.add(t),t}_fill(t,e,n){let s=new P,r=new be;t.instanceMatrix.count<e.length&&(t.instanceMatrix=new Se(new Float32Array(e.length*2*16),16)),t.count=e.length,e.forEach(({gx:a,gy:o},l)=>{this.view.worldPos(a,o,s),t.setMatrixAt(l,r.makeTranslation(s.x,s.y+n,s.z))}),t.instanceMatrix.needsUpdate=!0}_changed(){this.view.pulseMaterials=this.glow.count+this.targetGlow.count?this.materials:[],this.view.requestRender()}clear(){this.glow.count=this.square.count=this.targetGlow.count=this.targetSquare.count=this.landing.count=0,this._changed()}show(t,e,n=[]){let s=_o[e]||_o.move;this.glow.material.color.setHex(s.glow),this.square.material.color.setHex(s.square),this._fill(this.glow,t,.01),this._fill(this.square,t,.016),this._fill(this.targetGlow,n,.018),this._fill(this.targetSquare,n,.02),this._changed()}showLanding(t){this._fill(this.landing,t?[t]:[],.022),this._changed()}showDanger(t){this._fill(this.danger,t,.007),this._changed()}showRally({spot:t=null,tiles:e=[]}={}){this._fill(this.rally,e,.012),this.flag.visible=!!t,t&&this.view.worldPos(t.gx,t.gy,this.flag.position),this._changed()}point(t){this.pointer.visible=!!t,t&&(this.view.worldPos(t.gx,t.gy,this.pointer.position),this.pointer.position.y+=.024),this.view.requestRender()}};var K3=1.22,Y3=11,Z3=.75,J3=520;function Zg(i,t){i.classList.remove(t),requestAnimationFrame(()=>i.classList.add(t))}var eh=class{constructor(t,e,n,s){this.view=t,this.units=e,this.state=n,this.layer=document.createElement("div"),this.layer.id="unit-tags",this.layer.setAttribute("aria-hidden","true"),t.container.appendChild(this.layer),this._tags=new Map,this._anchor=null,this._point=new P,this._up=new P,t.frameHooks.push(()=>this._place()),s.on("unitStatsChanged",({unit:r})=>this._refresh(r)),s.on("levelUp",({unit:r})=>this._refresh(r)),s.on("unitTransformed",({unit:r})=>{let a=this._tags.get(r.id);a&&(a.hp=r.hp),this._refresh(r)})}follow(t,e){this._anchor=t!=null&&e?{unitId:t,el:e}:null,this.view.requestRender()}preview(t,e){for(let[n,s]of this._tags){let r=this.state.getUnitById(n),a=n===t&&r;s.el.classList.toggle("previewed",!!a),s.fill.style.transform=`scaleX(${(a?e:r?.hp??0)/Math.max(1,r?.maxHp??1)})`}}_create(t){let e=this.state.getUnitById(t),n=document.createElement("div");n.className=`unit-tag player-${e?.player??1}`,n.innerHTML='<span class="unit-tag-badge"><b></b></span><span class="unit-tag-bar"><i class="loss"></i><i class="fill"></i></span>',this.layer.appendChild(n);let s={el:n,badge:n.querySelector("b"),loss:n.querySelector(".loss"),fill:n.querySelector(".fill"),x:NaN,y:NaN};return this._tags.set(t,s),e&&this._refresh(e),s}_refresh(t){let e=this._tags.get(t?.id);if(!e)return;t.hp<e.hp&&Zg(e.el,"hit"),t.level>e.level&&Zg(e.el,"raised"),e.hp=t.hp,e.level=t.level;let n=`scaleX(${Math.max(0,t.hp)/Math.max(1,t.maxHp)})`;e.fill.style.transform=n,e.loss.style.transform=n,e.badge.textContent=t.level,e.el.classList.toggle("low",t.hp>0&&t.hp<=t.maxHp*.25),e.el.classList.toggle("blessed",!!t.tempBuffs?.length),e.el.classList.toggle("cursed",!!t.tempDebuffs?.length)}_place(){let{camera:t,container:e}=this.view,n=e.clientWidth,s=e.clientHeight,r=this.state.phase==="playing";this.layer.hidden=!r;for(let[a,o]of this._tags){let l=this.units.figures.get(a);(!l||l.dying)&&(o.el.remove(),this._tags.delete(a))}if(r){this._up.setFromMatrixColumn(t.matrixWorld,1);for(let[a,o]of this.units.figures){if(o.dying)continue;let l=this._tags.get(a)??this._create(a);l.el.style.visibility=o.flying?"hidden":"";let c=this._point.copy(o.position).addScaledVector(this._up,K3+o.headroom),h=Math.max(Z3,Math.min(1,Y3/c.distanceTo(t.position)));c.project(t);let u=Math.round((c.x*.5+.5)*n*2)/2,d=Math.round((.5-c.y*.5)*s*2)/2;(u!==l.x||d!==l.y||h!==l.scale)&&(l.x=u,l.y=d,l.scale=h,l.el.style.transform=`translate(${u}px, ${d}px) translate(-50%, -100%) scale(${h.toFixed(3)})`)}this._anchor&&this._placeAnchor(n,s)}}_placeAnchor(t,e){let{unitId:n,el:s}=this._anchor,r=this._tags.get(n);if(!r)return;let{offsetWidth:a,offsetHeight:o}=s,l=46,c=10,h=e<J3?82:108,d=r.x+l+a+c<t?r.x+l:r.x-l-a,f=Math.max(c,Math.min(Math.max(h-10,r.y-o*.25),e-o-h));s.style.transform=`translate(${Math.max(c,d).toFixed(0)}px, ${f.toFixed(0)}px)`}};var nh=class{constructor(t,e,n){this.view=t,this.fx=n,this.byKey=new Map,e.on("powerupSpawned",({gx:s,gy:r,type:a})=>this.add(s,r,a)),e.on("powerupCollected",({gx:s,gy:r})=>this.remove(s,r)),e.on("worldRebuilt",()=>this.clear()),t.frameHooks.push(s=>this._float(s))}_key(t,e){return e*this.view.world.w+t}add(t,e,n){let s=Y0[n];this.remove(t,e);let r=this.view.worldPos(t,e);this.byKey.set(this._key(t,e),{pos:r,phase:t*1.3+e,gem:this.fx.sprite("gem",{color:s}),glow:this.fx.sprite("sigil",{color:s})}),this.fx.pillar(r,{color:s}),this.view.requestRender()}_float(t){for(let{pos:e,phase:n,gem:s,glow:r}of this.byKey.values()){let a=t*.001;s?.set(e.x,e.y,e.z,{up:.55+Math.sin(a*2.4+n)*.07,scale:.85}),r?.set(e.x,e.y+.02,e.z,{flat:!0,roll:a*.7,scale:.32,alpha:.75+.25*Math.sin(a*3+n)})}}remove(t,e){let n=this._key(t,e),s=this.byKey.get(n);s&&(s.gem?.free(),s.glow?.free(),this.fx.burst(s.pos,{count:8}),this.byKey.delete(n),this.view.requestRender())}clear(){for(let{gem:t,glow:e}of this.byKey.values())t?.free(),e?.free();this.byKey.clear()}};var ih=class{constructor(t){this.view=t,this.layer=document.createElement("div"),this.layer.id="combat-text-layer",t.container.appendChild(this.layer)}_spawn(t,e,n,s,r){let a=document.createElement("div");a.className=n,a.textContent=e,a.style.position="absolute",this.layer.appendChild(a);let o=this.view,l=performance.now(),c=0,h=o.worldPos(0,0),u=new P,d=()=>{t(h),h.addScaledVector(u.setFromMatrixColumn(o.camera.matrixWorld,1),s),h.project(o.camera);let g=o.container.clientWidth,y=o.container.clientHeight;a.style.left=(h.x*.5+.5)*g+"px",a.style.top=(1-(h.y*.5+.5))*y+"px"},f=()=>{c%2===0&&d(),c++,performance.now()-l<r?requestAnimationFrame(f):a.remove()};requestAnimationFrame(f)}showCombat(t,e,n,s,r){let a="combat-text-float "+(s?"miss":"damage")+(r?" "+r:""),o=r==="skill-name"?1.75:1.3;this._spawn(l=>this.view.worldPos(t,e,l),n,a,o,1400)}showLevelUp(t,e,n){let s="combat-text-float "+(n||"levelup");this._spawn(r=>this.view.worldPos(t,e,r),"LEVEL UP!",s,1.5,1500)}};var j3=["leaf","petal","butterfly","bird","ash","ember","firefly","mist","rain"],Xf=[["leaf",22,[14209614,11850828,15775804,15239732]],["petal",12,[16765920,16774134,16230596]],["butterfly",5,[16777215,16767055,9422079]],["bird",5,[659496]]],Jn=20,Jg=.35+.36,Q3=window.matchMedia("(prefers-reduced-motion: reduce)"),t4=`
  attribute vec4 aSeed; // three random numbers and the kind
  attribute vec3 aColor;
  uniform vec2 uCenter; // of the field
  uniform vec2 uBoard;  // half the size of the board
  uniform vec3 uDaylight;
  varying vec2 vUv;     // -1..1 across the sprite
  varying vec4 vColor;
  varying vec2 vLook;   // kind, wing beat
  ${hi}
  ${hn}
  float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  vec2 wrap(vec2 p) { return uCenter + mod(p - uCenter + ${(Jn/2).toFixed(1)}, ${Jn.toFixed(1)}) - ${(Jn/2).toFixed(1)}; }

  void main() {
    float kind = aSeed.w, phase = aSeed.z * 6.283;
    vec2 at, q = vec2(position.x, position.y - 0.5);
    float alpha, up = 0.0, roll = 0.0, beat = 1.0, size = ${(.95/32).toFixed(5)};
    if (kind < 1.5) {
      // Falling: each turn starts somewhere new and is blown downwind while it sinks.
      float life = uTime * (0.13 + 0.05 * aSeed.y) + aSeed.z * 7.0, turn = floor(life), age = life - turn;
      float seed = aSeed.x * 91.0 + turn;
      vec2 weave = vec2(-WIND.y, WIND.x) * 0.4 * sin(age * 11.0 + phase);
      at = wrap(vec2(hash(seed), hash(seed + 0.37)) * ${Jn.toFixed(1)} + WIND * age * 6.0 + weave);
      up = mix(kind < 0.5 ? 1.9 : 1.0, 0.04, age) + 0.12 * sin(age * 17.0 + phase);
      roll = phase + 1.3 * sin(age * 13.0 + phase);
      alpha = smoothstep(0.0, 0.12, age) * (1.0 - smoothstep(0.84, 1.0, age)) * mix(0.6, 1.0, gustAt(at));
      size *= kind < 0.5 ? 9.0 : 6.0;
    } else if (kind < 2.5) {
      float t = uTime + aSeed.z * 50.0;
      at = wrap(aSeed.xy * ${Jn.toFixed(1)} + 2.4 * vec2(sin(t * 0.31), cos(t * 0.23)) + 0.35 * vec2(sin(t * 1.9), cos(t * 1.5)));
      up = 0.62 + 0.2 * sin(t * 1.3) + 0.06 * sin(t * 5.0);
      beat = 0.25 + 0.75 * abs(sin(t * 10.0));
      roll = 0.45 * sin(t * 1.9);
      alpha = 1.0;
      size *= 11.0;
    } else if (kind < 3.5) {
      // Birds cross the field together in a loose wedge, then stay away for a while.
      float pass = uTime / 34.0 + 0.6, turn = floor(pass), age = (pass - turn) * 34.0 / 9.0;
      float heading = hash(turn) * 6.283, side = aSeed.x - 0.5;
      vec2 ahead = vec2(cos(heading), sin(heading)), across = vec2(-ahead.y, ahead.x);
      at = uCenter + ahead * ((age - 0.5) * 34.0 - abs(side) * 3.0) + across * (side * 5.0 + (hash(turn + 0.5) - 0.5) * 7.0);
      alpha = age < 1.0 ? 0.34 : 0.0;
      beat = 0.45 + 0.55 * sin(uTime * 9.0 + phase);
      q = ahead * q.y + across * q.x;
      size *= 38.0;
    } else if (kind < 4.5) {
      // Flakes of ash sink slowly, weaving.
      float life = uTime * (0.07 + 0.03 * aSeed.y) + aSeed.z * 7.0, turn = floor(life), age = life - turn, seed = aSeed.x * 91.0 + turn;
      at = wrap(vec2(hash(seed), hash(seed + 0.37)) * ${Jn.toFixed(1)} + WIND * age * 4.0 + 0.3 * vec2(sin(age * 19.0 + phase), cos(age * 15.0 + phase)));
      up = mix(2.3, 0.04, age);
      roll = phase + age * 9.0;
      alpha = smoothstep(0.0, 0.1, age) * (1.0 - smoothstep(0.86, 1.0, age)) * 0.85;
      size *= 3.0 + 3.0 * aSeed.y;
    } else if (kind < 5.5) {
      // Sparks rise and burn out.
      float life = uTime * (0.2 + 0.16 * aSeed.y) + aSeed.z * 7.0, turn = floor(life), age = life - turn, seed = aSeed.x * 91.0 + turn;
      at = wrap(vec2(hash(seed), hash(seed + 0.37)) * ${Jn.toFixed(1)} + WIND * age * 2.2 + 0.22 * vec2(sin(age * 13.0 + phase), cos(age * 17.0 + phase)));
      up = 0.05 + 2.4 * age;
      alpha = smoothstep(0.0, 0.08, age) * (1.0 - age) * (0.65 + 0.35 * sin(uTime * 17.0 + phase));
      size *= 9.0;
    } else if (kind < 6.5) {
      // Little lights that wander, and glow in their own time.
      float t = uTime + aSeed.z * 50.0;
      at = wrap(aSeed.xy * ${Jn.toFixed(1)} + 1.6 * vec2(sin(t * 0.21), cos(t * 0.17)) + 0.4 * vec2(sin(t * 0.9), cos(t * 0.7)));
      up = 0.55 + 0.35 * sin(t * 0.6 + phase);
      alpha = smoothstep(-0.2, 0.9, sin(t * 1.1 + phase));
      size *= 15.0;
    } else if (kind < 7.5) {
      // Banks of mist creep along the ground.
      at = wrap(aSeed.xy * ${Jn.toFixed(1)} + WIND * uTime * (0.16 + 0.14 * aSeed.z));
      up = 0.16 + 0.1 * aSeed.y;
      alpha = 0.3 + 0.1 * sin(uTime * 0.3 + phase);
      size *= 150.0 + 110.0 * aSeed.z;
    } else {
      // Rain: every drop falls somewhere new.
      float life = uTime * (1.5 + 0.5 * aSeed.y) + aSeed.z * 7.0, turn = floor(life), age = life - turn, seed = aSeed.x * 91.0 + turn;
      at = wrap(vec2(hash(seed), hash(seed + 0.37)) * ${Jn.toFixed(1)});
      up = mix(3.4, 0.0, age);
      roll = 0.14;
      alpha = 0.5;
      size *= 24.0;
    }
    vec2 rim = abs(at - uCenter) / ${(Jn/2).toFixed(1)}, edge = uBoard - abs(at);
    if (abs(kind - 3.0) > 0.5) alpha *= 1.0 - smoothstep(0.82, 1.0, max(rim.x, rim.y));
    alpha *= smoothstep(0.0, kind > 6.5 && kind < 7.5 ? 2.0 : 0.6, min(edge.x, edge.y));
    vUv = vec2(position.x, position.y - 0.5) * 2.0;
    vColor = vec4(kind > 4.5 && kind < 6.5 ? aColor : aColor * uDaylight, alpha); // sparks and fireflies bring their own light
    vLook = vec2(kind, kind > 6.5 && kind < 7.5 ? phase : beat);
    vec3 anchor = vec3(at.x, ${Jg.toFixed(3)}, at.y);
    if (alpha < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // off the screen
    else if (kind > 2.5 && kind < 3.5 || kind > 6.5 && kind < 7.5) gl_Position = projectionMatrix * viewMatrix * vec4(anchor + vec3(q.x, 0.0, q.y) * size, 1.0);
    else {
      float c = cos(roll), s = sin(roll);
      if (kind > 1.5) q.x *= beat;
      gl_Position = billboard(anchor, vec2(q.x * c - q.y * s, q.x * s + q.y * c) * size + vec2(0.0, up));
    }
  }
`,e4=`
  varying vec2 vUv;
  varying vec4 vColor;
  varying vec2 vLook;
  /** The story stages' own: ash, embers, fireflies, mist and rain. */
  void glimmer() {
    float far = length(vUv), a = vColor.a, light = 1.0; // light 0 adds to what is behind instead of covering it
    if (vLook.x < 4.5) a *= step(max(abs(vUv.x), abs(vUv.y)), 0.8);
    else if (vLook.x < 5.5) { a *= far < 0.3 ? 1.0 : 0.5 * pow(max(0.0, 1.0 - far), 2.0); light = 0.0; }
    else if (vLook.x < 6.5) { a *= far < 0.16 ? 1.0 : 0.6 * pow(max(0.0, 1.0 - far), 2.0); light = 0.0; }
    else if (vLook.x < 7.5) {
      float wisp = 0.6 + 0.4 * sin(vUv.x * 5.0 + vLook.y) * sin(vUv.y * 7.0 - vLook.y * 2.0);
      a *= pow(max(0.0, 1.0 - far), 1.4) * wisp;
    } else a *= step(abs(vUv.x), 0.05) * smoothstep(-1.0, 0.6, vUv.y);
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor.rgb * a, a * light); // premultiplied
  }
  void main() {
    if (vLook.x > 3.5) { glimmer(); return; }
    float cells = vLook.x < 0.5 ? 9.0 : vLook.x < 1.5 ? 6.0 : vLook.x < 2.5 ? 11.0 : 19.0; // drawn in art pixels
    vec2 p = (floor((vUv * 0.5 + 0.5) * cells) + 0.5) / cells * 2.0 - 1.0;
    float x = abs(p.x), shade = 1.0;
    bool inside;
    if (vLook.x < 0.5) {
      inside = abs(p.y) < 0.6 * (1.0 - p.x * p.x);
      shade = p.y < -0.1 ? 0.7 : 1.0;
    } else if (vLook.x < 1.5) {
      inside = dot(p, p) < 0.8;
      shade = p.y < -0.2 ? 0.86 : 1.0;
    } else if (vLook.x < 2.5) {
      // Two pairs of wings with dark rims: the upper ones reach up and out.
      float upper = length(vec2(x - 0.52, p.y - 0.42 - 0.35 * (x - 0.52)) / vec2(0.5, 0.46));
      float lower = length(vec2(x - 0.38, p.y + 0.42) / vec2(0.36, 0.42));
      float wing = min(upper, lower);
      bool body = x < 0.1;
      inside = body ? abs(p.y) < 0.6 : wing < 1.0;
      shade = body || wing > 0.78 ? 0.3 : p.y < 0.0 ? 0.86 : 1.0;
    } else {
      inside = abs(p.y - 0.1 + 0.55 * x * x) < 0.3 - 0.22 * x && x < 0.55 + 0.45 * vLook.y || x < 0.14 && abs(p.y) < 0.52;
    }
    if (!inside) discard;
    gl_FragColor = vec4(vColor.rgb * shade, 1.0) * vColor.a; // premultiplied
  }
`,sh=class{constructor(t){this.view=t,this._ahead=new P,this._life=Xf,this.mesh=new Jt(this._populate(Xf),new re({vertexShader:t4,fragmentShader:e4,uniforms:{uTime:te.uTime,uDaylight:te.uDaylight,uCenter:{value:new lt},uBoard:{value:new lt}},transparent:!0,premultipliedAlpha:!0,depthWrite:!1,side:Re})),this.mesh.renderOrder=-1,this.mesh.frustumCulled=!1,this.mesh.raycast=()=>{},t.scene.add(this.mesh),t.frameHooks.push(()=>this._follow())}dress(t=Xf){t!==this._life&&(this._life=t,this.mesh.geometry.dispose(),this.mesh.geometry=this._populate(t))}_populate(t){let e=[],n=[],s=new kt;for(let[o,l,c]of t)for(let h=0;h<l;h++)e.push((h+Math.random())/l,Math.random(),Math.random(),j3.indexOf(o)),n.push(...s.setHex(c[h%c.length],Te).toArray());let r=Qe(),a=new cn;return a.instanceCount=n.length/3,a.setIndex(r.index),a.setAttribute("position",r.attributes.position),a.setAttribute("aSeed",new Se(new Float32Array(e),4)),a.setAttribute("aColor",new Se(new Float32Array(n),3)),a}_follow(){this.mesh.visible=!Q3.matches;let{camera:t,hw:e,hh:n}=this.view,{uCenter:s,uBoard:r}=this.mesh.material.uniforms,{x:a,y:o,z:l}=t.position;t.getWorldDirection(this._ahead);let c=this._ahead.y<-.05?(Jg-o)/this._ahead.y:0;s.value.set(a+this._ahead.x*c,l+this._ahead.z*c),r.value.set(e,n)}};var vo=["day","afternoon","sunset"];function ty({turnCount:i,maxTurns:t,roundsLeft:e}){return i<t/2?"day":e<=3&&i>=t*(2/3)?"sunset":"afternoon"}var jg={day:{sky:[6001356,9617382,12769775,14477556],haze:12900588,land:[1,1,1],units:[1,1,1]},afternoon:{sky:[7643336,11848402,14866880,15787724],haze:14473412,land:[1.05,.99,.88],units:[1.02,1,.95]},sunset:{sky:[9728138,13668230,15643784,16308394],haze:14855310,land:[1.1,.88,.8],units:[1.03,.96,.92]}},Qg=(i,t,e)=>[16,8,0].reduce((n,s)=>n|Math.round((i>>s&255)*(1-e)+(t>>s&255)*e)<<s,0);function wo({light:i,times:t}={}){return t||!i?t??jg:Object.fromEntries(vo.map(e=>{let n=jg[e];return[e,e==="day"?i:{sky:i.sky.map((s,r)=>Qg(s,n.sky[r],.5)),haze:Qg(i.haze,n.haze,.5),land:i.land.map((s,r)=>s*n.land[r]),units:i.units.map((s,r)=>s*n.units[r])}]}))}var n4=3e3,i4=[0,.48,.82,1],s4=window.matchMedia("(prefers-reduced-motion: reduce)"),ey=i=>[i>>16&255,i>>8&255,i&255],r4=({sky:i,haze:t,land:e,units:n})=>[...i.flatMap(ey),...ey(t),...e,...n],ny=i=>Object.fromEntries(vo.map(t=>[t,r4(i[t])])),rh=class{constructor(t,e,n){this.view=t,this.time="day",this._look=void 0,this._lights=ny(wo()),this._shown=[...this._lights.day],this._fade=null,this._canvas=document.createElement("canvas"),this._canvas.width=4,this._canvas.height=512,this._sky=new Ci(this._canvas),this._sky.colorSpace=Ue,t.scene.background=this._sky,this._show(this._lights.day),n.on("worldRebuilt",()=>this._enter(t.world.look)),n.on("turnChanged",()=>this._follow(e)),t.frameHooks.push(s=>this._step(s))}_enter(t){if(t!==this._look)this._look=t,this._lights=ny(wo(is[t]));else if(this.time==="day")return;this.set("day")}set(t){this.time=t,this._fade=null,this._show(this._lights[t])}_follow(t){let e=ty({turnCount:t.turnCount,maxTurns:t.settings.maxTurns,roundsLeft:t.roundsLeft()});vo.indexOf(e)<=vo.indexOf(this.time)||(this.time=e,s4.matches?this._show(this._lights[e]):this._fade={from:[...this._shown],start:null},this.view.requestRender())}_step(t){if(!this._fade)return;this._fade.start??=t;let e=rs((t-this._fade.start)/n4),n=e*e*(3-2*e),{from:s}=this._fade,r=this._lights[this.time];this._show(s.map((a,o)=>se(a,r[o],n))),e===1&&(this._fade=null)}_show(t){this._shown=t;let e=this._canvas.getContext("2d"),n=e.createLinearGradient(0,0,0,512);i4.forEach((s,r)=>n.addColorStop(s,`rgb(${t.slice(r*3,r*3+3).map(Math.round).join(" ")})`)),e.fillStyle=n,e.fillRect(0,0,4,512),this._sky.needsUpdate=!0,te.uFogColor.value.setRGB(t[12]/255,t[13]/255,t[14]/255,Te),te.uDaylight.value.fromArray(t,15),te.uUnitLight.value.fromArray(t,18)}};function iy(i,t,e){let n=new Bc(i,t.world),s=new yl;s.onFrame=()=>n.setPresentationActive({camera:n._cameraActive,tweens:s.active});let r=new Vc(n,s),a=new Qc(n,t,e,s,r),o=new th(n),l=new eh(n,a,t,e),c=new nh(n,e,r),h=new ih(n),u=new sh(n);e.on("worldRebuilt",()=>u.dress(is[n.world.look]?.life));let d=new rh(n,t,e);return e.on("floatingText",({gx:f,gy:g,text:y,kind:m})=>{let p=m==="miss",_=m==="damage"||m==="miss"?void 0:m;h.showCombat(f,g,y,p,_)}),e.on("levelUp",({unit:f})=>{let g=f.level>=3?"levelup level3":f.level>=2?"levelup level2":"levelup";h.showLevelUp(f.x,f.y,g)}),n.start(),r.ready.then(()=>n.warmUp()),{view:n,tween:s,units:a,highlights:o,tags:l,powerups:c,floatingText:h,daylight:d,animator:a}}var qf=17,a4=12,o4=520,l4={close:1.8,loose:6},c4=400,h4=1.8*1.8,u4=1,d4=40,f4=-Math.PI*.4,p4=Math.PI*.4,ah=.004,oh=class{constructor(t,e){this.view=t,this.tween=e,this.camera=t.camera,this.target=new P;let{clientWidth:n,clientHeight:s}=t.container,r=Math.min(n,s)<o4?a4:qf;this.offset=new P(12,38,16).normalize().multiplyScalar(r),this.followEnabled=!0,this._cameraTween=null,this._zoomDir=new P,this._orbitOffset=new P,this._panPlane=new On(new P(0,1,0),0),this._panHit=new P,this._panPrev=new P,this._raycaster=new jr,this._endTarget=new P,this._endPosition=new P,this._camScratch=new P,this._startTarget=new P,this._startPosition=new P,this._lastCenterKey=null;let a=t.world;this.target.copy(t.worldPos(a.w/2|0,a.h/2|0)),this.camera.position.copy(this.target).add(this.offset),this.camera.lookAt(this.target)}disableFollow(){this.followEnabled=!1}_setCameraActive(t){this.view.setPresentationActive({camera:t,tweens:this.tween.active})}_cancelCameraTween(){this._cameraTween&&(this._cameraTween.cancel(),this._cameraTween=null),this._setCameraActive(!1)}_orbitDir(t){return t.copy(this.camera.position).sub(this.target),t.lengthSq()<.01&&t.copy(this.offset),t.normalize()}zoom(t,e=.005){let n=this.camera.position.distanceTo(this.target),s=Math.max(u4,Math.min(d4,n+t*e));this._orbitDir(this._zoomDir),this.camera.position.copy(this.target).add(this._zoomDir.multiplyScalar(s)),this.camera.lookAt(this.target),this.view.requestRender()}rotate(t,e){this._orbitOffset.copy(this.camera.position).sub(this.target);let n=this._orbitOffset.length();if(n<.001)return;let s=Math.atan2(this._orbitOffset.x,this._orbitOffset.z),r=Math.asin(Math.max(-1,Math.min(1,this._orbitOffset.y/n)));s-=t*ah,r+=e*ah,r=Math.max(f4,Math.min(p4,r)),this._orbitOffset.x=n*Math.cos(r)*Math.sin(s),this._orbitOffset.y=n*Math.sin(r),this._orbitOffset.z=n*Math.cos(r)*Math.cos(s),this.camera.position.copy(this.target).add(this._orbitOffset),this.camera.lookAt(this.target),this.view.requestRender()}panFromNdc(t,e){this._panPlane.setFromNormalAndCoplanarPoint(new P(0,1,0),new P(0,this.target.y,0)),this._raycaster.setFromCamera(new lt(t.x,t.y),this.camera),this._raycaster.ray.intersectPlane(this._panPlane,this._panPrev),this._raycaster.setFromCamera(new lt(e.x,e.y),this.camera),this._raycaster.ray.intersectPlane(this._panPlane,this._panHit);let n=this._panPrev.sub(this._panHit);this.target.add(n),this.camera.position.add(n),this.camera.lookAt(this.target),this.view.requestRender()}follow(t,e,n="loose"){if(!this.followEnabled||this._cameraTween)return;let s=this.camera.position.distanceTo(this.target);s<.1&&(s=qf),this._orbitDir(this._zoomDir),this.target.lerp(t,1-Math.exp(-e/l4[n])),this._camScratch.copy(this._zoomDir).multiplyScalar(s),this.camera.position.copy(this.target).add(this._camScratch),this.camera.lookAt(this.target)}centerOn(t,e,n=!1){let s=`${t},${e}`;if(this.view.worldPos(t,e,this._endTarget),this.target.distanceToSquared(this._endTarget)<h4&&this._lastCenterKey===s&&!this._cameraTween)return;this._lastCenterKey=s,this.followEnabled=!0;let a=this.camera.position.distanceTo(this.target);if(a<.1&&(a=qf),this._orbitDir(this._zoomDir),this._endPosition.copy(this._endTarget).add(this._camScratch.copy(this._zoomDir).multiplyScalar(a)),n){this._cancelCameraTween(),this.target.copy(this._endTarget),this.camera.position.copy(this._endPosition),this.camera.lookAt(this.target),this.view.markDirty();return}this._travel(c4,o=>o*(2-o))}stance(){return this.camera.position.clone().sub(this.target)}stand(t){this._cancelCameraTween(),this.camera.position.copy(this.target).add(t),this.camera.lookAt(this.target),this.view.markDirty()}glide(t,e,n){return this._lastCenterKey=null,this._endTarget.copy(t),this._endPosition.copy(t).add(e),new Promise(s=>this._travel(n,r=>r*r*(3-2*r),s))}_travel(t,e,n){this._cancelCameraTween(),this._startTarget.copy(this.target),this._startPosition.copy(this.camera.position),this._setCameraActive(!0),this.view.requestRender(),this._cameraTween=this.tween.add({duration:t,ease:e,onUpdate:s=>{this.target.lerpVectors(this._startTarget,this._endTarget,s),this.camera.position.lerpVectors(this._startPosition,this._endPosition,s),this.camera.lookAt(this.target),this.view.markDirty()},onComplete:()=>{this._cameraTween=null,this._setCameraActive(!1),this.view.markDirty(),n?.()}})}};function lh(i,t,e){let n=i.getBoundingClientRect();return{x:(t-n.left)/n.width*2-1,y:-((e-n.top)/n.height)*2+1}}function m4(i,t){return t.object.userData.boardGround?Ca(i,t.point):null}var g4=(.35+.35*.35)/2+.35/2;function sy(i){let t=new jr,e=new lt,n=new On(new P(0,1,0),-g4),s=new P;return function(a,o){if(e.set(a,o),t.setFromCamera(e,i.camera),t.ray.intersectPlane(n,s)){let h=Ca(i.world,s);if(h)return h}let l=t.intersectObjects(i.tilesGroup.children,!0),c=null;for(let h of l){let u=m4(i.world,h);if(u){if(i.world.path[u.gy][u.gx])return u;c||(c=u)}}return c}}var ry=5,y4=.15,x4=.001,ay={draw:"crosshair",pan:"grabbing",rotate:"grabbing"};function Kf(i){for(;i>Math.PI;)i-=2*Math.PI;for(;i<-Math.PI;)i+=2*Math.PI;return i}var ca=class{constructor({view:t,camera:e,isActive:n,onTap:s,onHover:r,onSteer:a=()=>!1,draws:o=()=>!1,onDraw:l,onEnd:c}){Object.assign(this,{camera:e,isActive:n,onTap:s,onHover:r,onSteer:a,draws:o,onDraw:l,onEnd:c}),this.container=t.container,this._pickTile=sy(t),this._press=null,this._pinch=null,this._bind()}tileAt(t,e){let{x:n,y:s}=lh(this.container,t,e);return this._pickTile(n,s)}cancel(){this._press=null,this._pinch=null,this.container.style.cursor="grab"}_bind(){let t=this.container,e={passive:!1};t.style.cursor="grab";let n=r=>a=>{this.isActive()&&!this._isUiTarget(a.target)&&r(a)},s=r=>a=>{a.pointerType!=="touch"&&r(a)};window.addEventListener("pointerdown",s(n(r=>this._begin(r.clientX,r.clientY,{button:r.button,ctrl:r.ctrlKey,shift:r.shiftKey})))),window.addEventListener("pointermove",s(r=>this._onPointerMove(r))),window.addEventListener("pointerup",s(r=>{this.isActive()&&this._end(r.clientX,r.clientY)})),window.addEventListener("wheel",n(r=>{r.preventDefault(),this.camera.disableFollow(),this.camera.zoom(r.deltaY)}),e),t.addEventListener("touchstart",n(r=>this._onTouchStart(r)),e),t.addEventListener("touchmove",n(r=>this._onTouchMove(r)),e);for(let r of["touchend","touchcancel"])t.addEventListener(r,a=>{this.isActive()&&this._onTouchEnd(a)},e)}_isUiTarget(t){return!!(t&&(t.nodeType===1?t:t.parentElement))?.closest("app-root, button, input, select, textarea, a")}_begin(t,e,{button:n=0,ctrl:s=!1,shift:r=!1}={}){let a={x:t,y:e,ndc:lh(this.container,t,e),button:n,ctrl:s,shift:r,drag:null};this.draws(a)&&(a.drag="draw"),this._press=a,this.container.style.cursor=ay[a.drag??"pan"]}_onPointerMove(t){this.isActive()&&(!this._press?.drag&&this.onSteer(t.clientX,t.clientY)||(this._press?this._move(t.clientX,t.clientY,t):this._isUiTarget(t.target)||this.onHover?.(t.clientX,t.clientY)))}_move(t,e,{ctrlKey:n=!1,shiftKey:s=!1}={}){let r=this._press;if(!r)return;let a=t-r.x,o=e-r.y;if(!r.drag&&(Math.abs(a)>ry||Math.abs(o)>ry)&&(n||r.ctrl?r.drag="rotate":r.drag=this.draws({...r,shift:r.shift||s})?"draw":"pan",this.camera.disableFollow(),this.container.style.cursor=ay[r.drag]),r.drag==="rotate")this.camera.rotate(a,o),Object.assign(r,{x:t,y:e});else if(r.drag==="pan"){let l=lh(this.container,t,e);this.camera.panFromNdc(r.ndc,l),r.ndc=l}else r.drag==="draw"&&this._draw(t,e)}_draw(t,e){let n=this.tileAt(t,e);n&&this.onDraw(n)}_end(t,e){let n=this._press;if(this._press=null,this.container.style.cursor="grab",n?.drag==="draw")this._draw(t,e);else if(n&&!n.drag){let s=this.tileAt(t,e);s&&this.onTap(s,n)}this.onEnd?.()}_onTouchStart({touches:t}){t.length===2?this._beginPinch(t):t.length===1&&(this._pinch=null,this._begin(t[0].clientX,t[0].clientY))}_onTouchMove(t){let{touches:e}=t;if(e.length!==1&&e.length!==2)return;if(t.preventDefault(),e.length===2){this._movePinch(e);return}let{clientX:n,clientY:s}=e[0];!this._press?.drag&&this.onSteer(n,s)||this._move(n,s)}_onTouchEnd({touches:t,changedTouches:e}){if(t.length===1){this._pinch=null,this._begin(t[0].clientX,t[0].clientY),this._press.drag="pan";return}if(t.length)return;this._pinch=null;let{clientX:n=0,clientY:s=0}=e[0]??{};this._end(n,s)}_beginPinch(t){this._pinch=oy(t),this._press=null}_movePinch(t){let e=this._pinch,n=oy(t);if(this._pinch=n,!e){this._press=null;return}this.camera.disableFollow(),e.dist>0&&this.camera.zoom(e.dist-n.dist,y4);let s=Kf(n.angle-e.angle);Math.abs(s)>x4&&this.camera.rotate(-s/ah,0)}};function oy([i,t]){let e=t.clientX-i.clientX,n=t.clientY-i.clientY;return{dist:Math.hypot(e,n),angle:Math.atan2(n,e)}}function ch({rng:i,round:t,turnCount:e},n,s=0){return t>2?0:i.noise(e,n.id,s)}var _4=.25,v4=.03,hh=.5,uh=.8,dh=new Set(["chakra","sacrifice"]),fh=new Set(["brave","focus","bloodlust","iaido","howl","mantra","sanctuary","windWalk","forge","fortify","warCry","foresight","overheal","rapid","spiritForm","charge","endure","link","bearForm","entangle"]),ph=new Set(["impale","poison","gaze","debilitate","meteorKick","infect","vodoo","hex"]),mh=new Set(["dominate","manaDrain","weaken","cripple","blind","raid"]),gh=new Set(["reanimate"]);function oe(i,t,e,n){return Math.abs(i-e)+Math.abs(t-n)}function cs(i){return i.settings.maxTurns-i.turnCount}function ha(i){return i.turnCount<i.settings.maxTurns/3}function Ge(i){return i.maxHp>0?i.hp/i.maxHp:1}function Yf(i){return i.maxHp>0&&Ge(i)<v4}function ua(i){return i.maxHp>0&&Ge(i)<_4}function en(i,t){return i.units.filter(e=>e.hp>0&&e.player!==t.player)}function hs(i,t){return i.units.filter(e=>e.hp>0&&e.player===t.player&&e.id!==t.id)}function bo(i,t=null){let e=new Set;for(let n of i.units)n.hp<=0||n.id===t||e.add(i.tileKey(n.x,n.y));return e}function Vn(i,t){let{world:e}=i,n=Je(t),s=Di(e,t.x,t.y,n,i.units,t),r=bo(i,t.id),a=[];return s.forEach((o,l)=>{o===0||r.has(l)||a.push({gx:l%e.w,gy:l/e.w|0,dist:o})}),a}function So(i,t,{skipSkills:e=!1}={}){let n=t.range!=null?t.range:1;if(e)return n;let s=Ln(i,t).filter(a=>!a.disabled&&t.mp>=a.cost&&a.target==="enemy"&&!a.leap),r=s.length?Math.max(...s.map(a=>a.range||0)):0;return Math.max(n,r)}function ly(i,t,e){return e?!1:i.level>=2&&t>=2}function us(i,t,e=1){return Math.min(1,Be(i,"dex")*e/Mu(t))}function Mo(i,t,e){return Hi({x:i,y:t},e)}function ds(i,t,e,n,s){let r=[];for(let a of n){let o=oe(t,e,a.x,a.y);o>0&&o<=s&&Fe(i,t,e,a.x,a.y)&&r.push({target:a,dist:o})}return r}function cy(i,t,e){let n=en(i,t),s=So(i,t,e);return[{gx:t.x,gy:t.y},...Vn(i,t)].some(r=>ds(i.world,r.gx,r.gy,n,s).length>0)}function Zf(i,t,e,n){if(!i||i.length<=1)return null;let s=Math.min(t,i.length-1);for(let r=s;r>=1;r--){let a=i[r];if(!e.has(a.y*n.w+a.x))return{gx:a.x,gy:a.y}}return null}function w4(i,t){if(!t.length||!i.length)return null;let e=null,n=1/0;for(let s of i){let r=1/0;for(let a of t)r=Math.min(r,oe(s.gx,s.gy,a.gx,a.gy));r<n&&(n=r,e=s)}return e}function yh(i,t,e,n,s=null){let r=0;for(let a of n){let o=oe(t,e,a.x,a.y);if(o===0)continue;let l=a.range!=null?a.range:1;if(o<=l&&Fe(i,t,e,a.x,a.y)){let h=s?Hi(a,{x:t,y:e,facing:s}):1;r+=2*h;continue}let c=l+Math.max(1,Je(a));o<=c&&(r+=1)}return r}function xh(i,t,e,n=null){if(!t.length)return null;if(!e.length)return t[0];let s=null,r=1/0,a=-1;for(let o of t){let l=n?In(n.x,n.y,o.gx,o.gy)||n.facing:null,c=yh(i,o.gx,o.gy,e,l),h=1/0;for(let u of e)h=Math.min(h,oe(o.gx,o.gy,u.x,u.y));(c<r||c===r&&h>a)&&(r=c,a=h,s=o)}return s}function hy(i,t,e){let{world:n}=i,s=new Set;for(let r of t){let a=r.range!=null?r.range:1;for(let o of e){let l=oe(r.x,r.y,o.x,o.y);if(l>0&&l<=a&&Fe(n,r.x,r.y,o.x,o.y)){s.add(r.id);break}}}return s}function uy(i,t,e,n){if(!i.length)return null;if(!e.length)return i[0];let s=Ge(t)>=.6,r=null,a=-1/0;for(let o of i){let l=1/0;for(let u of e)l=Math.min(l,oe(o.gx,o.gy,u.x,u.y));let c=n.length?1/0:999;for(let u of n)c=Math.min(c,oe(o.gx,o.gy,u.x,u.y));let h=s?c<l?l-1e3:l:l-c;h>a&&(a=h,r=o)}return r}function dy(i,t,e,n){if(!t.length)return null;let s=null,r=-1;for(let a of i){let o=1/0;for(let c of t)o=Math.min(o,oe(a.gx,a.gy,c.x,c.y));let l=!1;for(let c of t){let h=oe(a.gx,a.gy,c.x,c.y);if(h>0&&h<=e&&Fe(n,a.gx,a.gy,c.x,c.y)){l=!0;break}}l&&o>r&&(r=o,s=a)}return s}function Jf(i){let t=[];return i.powerups.forEach((e,n)=>{t.push({gx:n%i.world.w,gy:n/i.world.w|0})}),t}function To(i,t,e){let n=vu(i.world,t.x,t.y,e,i.units,t);return!n||n.path.length<=1?null:n}function tn(i,t,e){return{type:"move",unitId:i.id,toGx:t,toGy:e}}var fy=[{dx:0,dy:1},{dx:0,dy:-1},{dx:1,dy:0},{dx:-1,dy:0}];function jf(i,t){let{world:e}=i;return fy.filter(({dx:n,dy:s})=>{let r=t.x+n,a=t.y+s;return r>=0&&r<e.w&&a>=0&&a<e.h}).map(({dx:n,dy:s})=>({dx:n,dy:s}))}function Qf(i,t){let{world:e}=i,n=[];for(let{dx:s,dy:r}of fy){let a=t.x+s,o=t.y+r;if(!(a<0||a>=e.w||o<0||o>=e.h)){if(i.getUnitAtTile(a,o)){n.push({gx:a,gy:o});continue}Ne(e,a,o)&&n.push({gx:a,gy:o})}}return n}function b4(i,t){return Qf(i,t).map(({gx:e,gy:n})=>({dx:e-t.x,dy:n-t.y,gx:e,gy:n}))}function S4(i,t,e){let{world:n}=i,s=null,r=1/0,a=3;for(let o of e){if(!o||o.hp<=0)continue;let l=oe(t.x,t.y,o.x,o.y);if(l===0)continue;let c=o.range!=null?o.range:1,h=Fe(n,t.x,t.y,o.x,o.y),u=l<=c&&h?0:h?1:2;u>a||(u<a||l<r)&&(s=o,r=l,a=u)}return s}function M4(i,t,e){if(!e.length||!t)return i.facing;let n=In(i.x,i.y,t.x,t.y);if(n&&e.some(c=>c.dx===n.dx&&c.dy===n.dy))return n;let s=t.x-i.x,r=t.y-i.y,a=Math.hypot(s,r)||1,o=e[0],l=-1/0;for(let c of e){let h=s/a*c.dx+r/a*c.dy;h>l&&(l=h,o=c)}return o}function T4(i,t,e){let n=b4(i,t).map(({dx:r,dy:a})=>({dx:r,dy:a}));if(n.length||(n=jf(i,t)),!n.length)return t.facing;let s=S4(i,t,e);return s?M4(t,s,n):t.facing}function E4(i,t=null){let e={type:"endTurn",unitId:i.id};return t&&(e.facing=t),e}function _n(i,t){let e=i.units.filter(n=>n.player!==t.player&&n.hp>0);return E4(t,T4(i,t,e))}function py(i,t){return{type:"attack",unitId:i.id,targetId:t.id}}function di(i,t,e){return{type:"skill",unitId:i.id,skillIndex:t,targetId:e?.id??i.id}}function A4(i,t,e){let n=en(i,t),s=null,r=0;for(let a of e)for(let{target:o}of ds(i.world,a.gx,a.gy,n,t.range??1)){let l=Mo(a.gx,a.gy,o),c=La(t,o)*l*us(t,o,l);c>r&&(s=a,r=c)}return s}function my(i,t,e,n,s){let{world:r}=i;if(!e.length||!n.length)return null;if(!i.hasAttacked){let c=new Set(e.map(u=>i.tileKey(u.gx,u.gy))),h=A4(i,t,n.filter(u=>c.has(i.tileKey(u.gx,u.gy))));if(h)return tn(t,h.gx,h.gy)}let a=Je(t)-Math.floor(ch(i,t)*2),o=To(i,t,e);if(o){let c=Zf(o.path,a,s,r);if(c&&(c.gx!==t.x||c.gy!==t.y))return tn(t,c.gx,c.gy)}let l=w4(n,e);return l&&(l.gx!==t.x||l.gy!==t.y)?tn(t,l.gx,l.gy):null}function gy(i,t,e){let{world:n}=i,s=zi(n),r=gr(n,t.player),a=s.filter(l=>!e.has(i.tileKey(l.gx,l.gy))),o=r.filter(l=>!e.has(i.tileKey(l.gx,l.gy)));return{centerTiles:s,enemyBaseTiles:r,centerTargets:a.length?a:s,baseTargets:o.length?o:r}}function yy(i,t,e,n,s){let r=n.map(u=>{let d=s.filter(f=>{let g=oe(f.gx,f.gy,u.x,u.y);return g>0&&g<=e&&Fe(i.world,f.gx,f.gy,u.x,u.y)});return{enemy:u,tiles:d,walk:Math.min(...d.map(f=>f.dist))}}).filter(u=>u.tiles.length);if(!r.length)return null;let a=r.filter(u=>ua(u.enemy)),[{enemy:o,tiles:l}]=a.length?a.sort((u,d)=>u.enemy.hp-d.enemy.hp||u.walk-d.walk):r.sort((u,d)=>u.walk-d.walk||u.enemy.hp-d.enemy.hp),c=u=>Mo(u.gx,u.gy,o),[h]=l.sort((u,d)=>c(d)-c(u)||u.dist-d.dist);return tn(t,h.gx,h.gy)}function xy(i,t,e){let n=i.units.filter(r=>r.hp>0&&r.player===t),s=r=>n.reduce((a,o)=>a+oe(r.gx,r.gy,o.x,o.y),0);return e.reduce((r,a)=>!r||s(a)<s(r)?a:r,null)}var tp={str:.45,dex:.35,vit:.3,luk:.25,agi:.2,int:.1},R4=.5,C4=.12,wy=4,by=Object.keys(tp);function Zs(i,t){return{damage:La(i,t)*ws(i),chance:us(i,t),dodgeable:!0,heal:0,selfHeal:0,selfCost:0,push:0,status:0,effects:[]}}function vn(i,t,e,n=wy,s=[]){let r=hl(e.effectKey),a={damage:0,chance:1,dodgeable:!1,heal:0,selfHeal:0,selfCost:0,push:0,status:0,effects:[]};if(!r)return a;let o={...i,mp:i.mp-(e.lender?0:e.cost||0)},l=t===i||!t?o:{...t},{effectKey:c}=e,h=s.map(g=>({...g,x:i.x,y:i.y})),u=new Map([[l,t],[o,i],...h.map((g,y)=>[g,s[y]])]),d=(g,y)=>(m,p,_)=>{y(m,{...p,effectKey:c,duration:_}),a.effects.push({on:u.get(m),kind:g,stats:p})},f={u:o,t:l,effectKey:c,skill:e,lender:e.lender,state:{units:h},getEff:Be,statText(){},buff:d("buff",hr),debuff:d("debuff",nl),knockback(g,y,m){a.push=m},damage(g,y,m={}){return m.heal?a[g===o?"selfHeal":"heal"]+=Math.min(y,g.maxHp-g.hp):g===o?a.selfCost+=y:(a.damage+=y,m.spell||(a.dodgeable=!0,a.chance=us(i,t))),!0}};for(let g=ws(i,e);g>0;g--)r(f);for(let[g,y]of u)a.status+=P4(y,g,n)*(y.player===i.player?1:-1);return a}function Sy(i,t,e){let n=Zs(i,t);n.range=i.range??1;for(let s of e){let r=vn(i,t,s);r.damage*r.chance>n.damage*n.chance&&(n={...r,range:s.range})}return n}function Pi(i,t){return Ln(i,t).map((e,n)=>({...e,index:n})).filter(e=>!e.disabled)}function P4(i,t,e){let n=i.int>i.str?R4:tp.int,s=o=>o==="int"?n:tp[o],r=0;for(let o of by)r+=(t[o]-i[o])*s(o)*Math.min(wy,e);r+=t.hp-i.hp+(t.mp-i.mp)*C4;let a=o=>vy(t[o],s,e,i)-vy(i[o],s,e,i);return r+=a("tempBuffs")-a("tempDebuffs"),r+=_y(t.tempBuffs,i)-_y(i.tempBuffs,i),r}function _y(i=[],t){let e=i.reduce((n,s)=>n+(s.heal||0)*Math.max(0,s.duration-1),0);return Math.min(t.maxHp-t.hp,e)}function vy(i=[],t,e,n){let s=0;for(let r of i){let a=r.poison||0;for(let o of by)a+=Math.min(r[o]||0,Math.max(8,n[o]))*t(o);s+=a*Math.min(Math.max(0,r.duration-1),e)}return s}var ep={[Ms]:{label:"From behind",tone:"good"},[Su]:{label:"From the side",tone:"good"},[bu]:{label:"Head on",tone:"bad"}};function Eo({cost:i,hpCost:t,allIn:e}){return e?"All HP and MP":[i&&`${i} MP`,t&&`${t} HP`].filter(Boolean).join(" + ")||"Free"}function I4(i,t,e){let n=ll(i,t,e);return n.length?n.map(s=>{let{damage:r}=vn(t,t,e,void 0,[s]);if(!r)return{label:`Reaches ${s.name}`,tone:"good"};let a=Math.max(1,Math.round(r*Hi(t,s)));return{label:a>=bn(s)?`Defeats ${s.name}`:`${s.name} takes ${a}`,tone:"good"}}):[{label:`No ${e.affects} in reach`,tone:"bad"}]}function My(i,t,e,n=null){let s=n?vn(t,e,n):Zs(t,e),r=e.player!==t.player,a=n?.leap?Oa(i,t,e):null,o=a?{...t,x:a.gx,y:a.gy}:t,l=r&&s.damage>0?Hi(o,e):1,c=r&&s.damage>0?ei(i.units,e).length:0,{own:h,each:u}=Bi(s.damage>0?Math.max(1,Math.round(s.damage*l)):0,c),d=r?dr(i.units,e):null,f=d?fr(h):0,g=h-f,y=Math.round(e===t?s.selfHeal-s.selfCost:s.heal),m=s.push&&g<bn(e)?Bi(Ua(i,o,e,s.push).collisionDamage,c).own:0,p={...e},_=Ss(p,g+m),x=Math.max(0,Math.min(e.maxHp,p.hp+y)),w=[],C=Math.abs(o.x-e.x)+Math.abs(o.y-e.y);a&&C>1&&w.push({label:`No room beside ${e.name}: you land ${C} tiles away`,tone:"bad"}),ep[l]&&w.push({...ep[l],label:`${ep[l].label} ${l>1?"+":"\u2212"}${Math.abs(Math.round((l-1)*100))}%`}),ws(t,n)>1&&w.push({label:"Strikes twice",tone:"good"}),_.mp>0&&w.push({label:`Takes ${_.mp} MP before HP`,tone:"bad"}),u>0&&c&&w.push({label:`Vodoo costs ${c>1?`${c} of your units ${u} HP each`:`one of your units ${u} HP`}`,tone:"bad"}),f>0&&w.push({label:`${d.name} takes ${f} of it`,tone:"bad"}),n?.radius&&w.push(...I4(i,t,n)),s.effects.some(A=>A.stats.rest)&&w.push({label:"You lose your next turn",tone:"bad"});let E=r?pr(i.units,e):[];return E.length&&bs(g)>0&&w.push({label:`Vodoo deals ${bs(g)} to ${E.length>1?`${E.length} more enemies`:E[0].name}`,tone:"good"}),m>0&&w.push({label:`Pushed into an obstacle for ${m} more`,tone:"good"}),g>0&&s.selfHeal>0&&w.push({label:`Heals you ${Math.round(s.selfHeal)}`,tone:"good"}),s.selfCost>0&&t.hp+s.selfHeal<=s.selfCost?w.push({label:"Kills you",tone:"bad"}):s.selfCost>0&&e!==t&&w.push({label:`Costs you ${s.selfCost} HP`,tone:"bad"}),{targetId:e.id,landing:a,verb:n?`Use ${n.name}`:"Attack",title:n?n.name:"Attack",targetName:e===t?"yourself":e.name,damage:g,heal:y,hit:g>0?Math.round((s.dodgeable?us(t,e,l):1)*100):null,hp:e.hp,hpAfter:x,defeats:g+m>=bn(e),description:n&&!g&&y<=0?n.description:"",cost:n?Eo(n):"",notes:w}}function Ty(i,t,e,n){let s=In(i.x,i.y,t,e)?{dx:t-i.x,dy:e-i.y}:i.facing,r=Math.atan2(s.dx,s.dy),a=o=>Math.abs(Kf(r-Math.atan2(o.dx,o.dy)));return n.reduce((o,l)=>a(l)<a(o)?l:o,n[0]??i.facing)}var _h=class{constructor({view:t,state:e,controller:n,camera:s,highlights:r,bus:a,dispatch:o,units:l,rally:c,choosesFacing:h=()=>!1}){this.state=e,this.controller=n,this.dispatch=o||(u=>n.dispatch(u)),this.highlights=r,this.units=l,this.rally=c,this.choosesFacing=h,this.bus=a,this.selectedUnitId=null,this.mode="move",this.skillIndex=-1,this.rangeKeys=new Set,this.targets=new Map,this.focused=null,this.cursor=null,this._hoverFrame=null,this._allowedFacings=[],this.busy=!1,this.enabled=!0,this.gestures=new ca({view:t,camera:s,isActive:()=>this.enabled,onTap:({gx:u,gy:d})=>this.activateTile(u,d),onHover:(u,d)=>this._hover(u,d),onSteer:(u,d)=>this._steerFacing(u,d)}),this._subscribe()}_key(t,e){return e*this.state.world.w+t}_subscribe(){let t=()=>this.onTurnRefreshed();this.bus.on("turnChanged",()=>{this._exitFacingMode(),t()}),this.bus.on("playingStarted",t),this.bus.on("actionResolved",t),this.bus.on("rallyChanged",()=>{(this.mode==="rally"?!this.rally.plan:this.rally.controls())&&t()}),this.bus.on("turnEndRequested",()=>{this.state.phase!=="playing"||!this.state.isHumanTurn()||this._finishTurn()})}onTurnRefreshed(){if(this.mode==="facing")return;this.clearSelection();let t=this._activeHumanUnit();t&&this.selectUnitForMove(t)}selectUnitForMove(t){this._begin(t,"move");let{world:e}=this.state,n=[];this.state.hasMoved||Di(e,t.x,t.y,Je(t),this.state.units,t).forEach((r,a)=>{r!==0&&(n.push({gx:a%e.w,gy:a/e.w|0}),this.rangeKeys.add(a))}),this.state.hasAttacked||this._addTargets(this._enemiesInReach(t)),this.highlights.show(n,"move",this._targetTiles()),this._emitSelection()}enterAttackMode(){let t=this._activeHumanUnit();if(!t||this.state.hasAttacked)return;this._begin(t,"attack");let{world:e}=this.state,n=[];cr(e,t.x,t.y,t.range??1).forEach((s,r)=>{let a=r%e.w,o=r/e.w|0;Fe(e,t.x,t.y,a,o)&&(n.push({gx:a,gy:o}),this.rangeKeys.add(r))}),this._addTargets(this._enemiesInReach(t)),this.highlights.show(n,"attack",this._targetTiles()),this._emitSelection()}enterSkillMode(t){let e=this._activeHumanUnit();if(!e||this.state.hasAttacked)return;let n=Ln(this.state,e)[t];if(!n||n.disabled)return;this._begin(e,"skill",t);let s=mr(this.state,e,n);this._addTargets(s.map(r=>r.targetUnit??e)),this.rangeKeys=new Set(this.targets.keys()),this.highlights.show(O0(this.state,e,n),"skill"),this._emitSelection(),n.target==="self"&&this.focusTarget(e)}enterRallyMode(){let t=this._activeHumanUnit();!t||this.busy||this.mode==="facing"||(this._begin(t,"rally"),this.highlights.clear(),this.rally.begin(t.player),this._emitSelection())}_begin(t,e,n=-1){this.selectedUnitId=t.id,this.mode=e,this.skillIndex=n,this.rangeKeys=new Set,this.targets=new Map,this.focusTarget(null),e!=="rally"&&this.rally.cancelPlan(),this._closeTappedCard()}_addTargets(t){for(let e of t)this.targets.set(this._key(e.x,e.y),e)}_targetTiles(){return[...this.targets.values()].map(t=>({gx:t.x,gy:t.y}))}_enemiesInReach(t){let{world:e}=this.state;return this.state.getLivingUnits().filter(n=>n.player!==t.player&&Math.abs(n.x-t.x)+Math.abs(n.y-t.y)<=(t.range??1)&&Fe(e,t.x,t.y,n.x,n.y))}focusTarget(t){if((this.focused?.id??null)===(t?.id??null))return;this.focused=t;let e=t&&this._activeHumanUnit(),n=e&&this.mode==="skill"?Ln(this.state,e)[this.skillIndex]:null,s=e?My(this.state,e,t,n):null;this.highlights.showLanding(s?.landing),this.bus.emit("actionPreview",{preview:s})}async commitFocused(){let t=this._activeHumanUnit(),e=this.focused;if(!t||!e||this.busy||this.state.hasAttacked)return;let{mode:n,skillIndex:s}=this;this.focusTarget(null),n==="skill"?await this._dispatch({type:"skill",unitId:t.id,targetId:e===t?null:e.id,skillIndex:s}):await this._dispatch({type:"attack",unitId:t.id,targetId:e.id})}cancel(){let t=this._activeHumanUnit();return this.focused&&this.mode==="move"?(this.focusTarget(null),!0):!t||!["attack","skill","rally"].includes(this.mode)?!1:(this.selectUnitForMove(t),!0)}async undoMove(){let t=this._activeHumanUnit();!t||!this.state.lastMove||this.busy||(this.focusTarget(null),await this._dispatch({type:"undoMove",unitId:t.id}))}endTurn(){!this._activeHumanUnit()||this.mode==="facing"||this.busy||this._finishTurn()}_finishTurn(){let t=this._activeHumanUnit();t&&(this.focusTarget(null),this.choosesFacing()?this.enterFacingMode():this._confirmEndTurn(t,_n(this.state,t).facing))}enterFacingMode(){let t=this._activeHumanUnit();if(!t)return;this._begin(t,"facing"),this._allowedFacings=jf(this.state,t);let e=Qf(this.state,t);if(this.rangeKeys=new Set(e.map(n=>this._key(n.gx,n.gy))),this.highlights.show(e,"facing"),this.units){this.units.setFacingMode(!0),this.units.showFacingArrow(t.id);let n=_n(this.state,t).facing||t.facing;this._facing=n,this.units.setFacingPreview(t.id,n)}this._emitSelection()}_exitFacingMode(){this.mode==="facing"&&(this.units&&(this.units.hideFacingArrow(),this.units.setFacingMode(!1)),this._allowedFacings=[])}clearSelection(){this._exitFacingMode(),this.selectedUnitId=null,this.mode="move",this.skillIndex=-1,this.rangeKeys=new Set,this.targets=new Map,this.focusTarget(null),this.rally.cancelPlan(),this._closeTappedCard(),this.highlights.clear(),this._emitSelection()}_closeTappedCard(){this.cursor||this.bus.emit("previewUnit",{unit:null})}_activeHumanUnit(){let t=this.state;if(t.phase!=="playing"||!t.isHumanTurn()||this.rally.controls())return null;let e=t.getActiveUnit();return e&&e.hp>0?e:null}_emitSelection(){let t=this.selectedUnitId!=null?this.state.getUnitById(this.selectedUnitId):null;this.bus.emit("selectionChanged",{unit:t,mode:this.mode,skillIndex:this.skillIndex,targets:this.targets.size})}_steerFacing(t,e){if(this.mode!=="facing")return!1;let n=this._activeHumanUnit()&&this._allowedFacings.length?this.gestures.tileAt(t,e):null;return n&&this.turnToward(n.gx,n.gy),!0}turnToward(t,e){let n=this._activeHumanUnit();!n||this.mode!=="facing"||(this._facing=Ty(n,t,e,this._allowedFacings),this.units?.setFacingPreview(n.id,this._facing))}confirmFacing(){let t=this._activeHumanUnit();t&&this.mode==="facing"&&this._confirmEndTurn(t,this._facing)}_hover(t,e){cancelAnimationFrame(this._hoverFrame),this._hoverFrame=requestAnimationFrame(()=>this.pointAt(this.gestures.tileAt(t,e)))}pointAt(t){if(t?.gx===this.cursor?.gx&&t?.gy===this.cursor?.gy||(this.cursor=t,this.highlights.point(t),!t||this.state.phase!=="playing"||this.busy||this.mode==="facing"))return;let e=this.targets.get(this._key(t.gx,t.gy));e?this.focusTarget(e):this.focused&&!this._isSelfSkill()&&this.focusTarget(null),this.bus.emit("previewUnit",{unit:this._otherUnitAt(t)})}_isSelfSkill(){return this.mode==="skill"&&this.focused?.id===this.selectedUnitId}_otherUnitAt({gx:t,gy:e}){let n=this.state.getUnitAtTile(t,e);return n&&n!==this.state.getActiveUnit()?n:null}async activateTile(t,e){if(this.busy)return;let n=this.state;if(n.phase==="draft"){if(n.gameMode==="online"&&this.controller.currentDraftPlayer!==n.localPlayerNumber)return;let o=n.draft;o&&o.pendingClassKey&&o.placementTiles&&o.placementTiles.some(l=>l.gx===t&&l.gy===e)&&(this.busy=!0,await this.dispatch({type:"draftPlace",gx:t,gy:e}),this.busy=!1);return}if(n.phase!=="playing"||n.gameMode==="cvcpu")return;let s=this._activeHumanUnit();if(this.mode==="facing"&&s){let o=Ty(s,t,e,this._allowedFacings);await this._confirmEndTurn(s,o);return}if(this.mode==="rally"){let o=this.rally.plan?.spot;o?.gx===t&&o?.gy===e?this.rally.confirm():this.rally.aim(t,e);return}let r=s&&this.targets.get(this._key(t,e));if(r){this.focused?.id===r.id?await this.commitFocused():this.focusTarget(r);return}if(this.mode==="attack"||this.mode==="skill")return;this.focusTarget(null);let a=this._otherUnitAt({gx:t,gy:e});this.bus.emit("previewUnit",{unit:a}),!(a||!s)&&(t===s.x&&e===s.y?this.selectUnitForMove(s):this.selectedUnitId===s.id&&!n.hasMoved&&this.rangeKeys.has(this._key(t,e))&&await this._dispatch({type:"move",unitId:s.id,toGx:t,toGy:e}))}async _confirmEndTurn(t,e){this.busy=!0,this._exitFacingMode(),this.highlights.clear(),this.rangeKeys=new Set,this.targets=new Map,this.mode="move";try{await this.dispatch({type:"endTurn",unitId:t.id,facing:e||t.facing})}finally{this.busy=!1}}async _dispatch(t){this.busy=!0,this.highlights.clear(),this.rangeKeys=new Set,this.targets=new Map;try{await this.dispatch(t)}finally{this.busy=!1}}};var L4=new Set(["ranged","caster"]),k4=6,U4=20;function Ey(i){return L4.has(ne[i.class].role)}function np(i,t,e){if(!Ey(i)||!t.length)return()=>0;let n=t.filter(s=>!Ey(s));return({gx:s,gy:r})=>{let a=Math.max(0,D4(t,s,r)-k4);if(!n.length||!e.length)return a;let o=Ay(e,s,r),l=Ay(n,o.x,o.y),c=Math.max(0,oe(l.x,l.y,o.x,o.y)+1-oe(s,r,o.x,o.y));return a+c}}function Ry(i,t,e){if(e?.type!=="move"||cs(i)<=U4)return e;let n=en(i,t),s=np(t,hs(i,t),n),r={gx:e.toGx,gy:e.toGy};if(!s(r))return e;let a=So(i,t,{skipSkills:Fi(t)}),o=d=>!i.hasAttacked&&ds(i.world,d.gx,d.gy,n,a).length>0,l=o(r),c={gx:t.x,gy:t.y},h=d=>oe(d.gx,d.gy,r.gx,r.gy),u=[c,...Vn(i,t)].filter(d=>!l||o(d)).reduce((d,f)=>(s(f)-s(d)||h(f)-h(d))<0?f:d);return u===c?_n(i,t):tn(t,u.gx,u.gy)}function D4(i,t,e){let n=i.map(s=>oe(t,e,s.x,s.y)).sort((s,r)=>s-r);return n[n.length>>1]}function Ay(i,t,e){return i.reduce((n,s)=>oe(t,e,s.x,s.y)<oe(t,e,n.x,n.y)?s:n)}var O4=99,ip=new WeakMap;function fs(i,t){ip.has(i)||ip.set(i,new Map);let e=ip.get(i),n=t.map(a=>a.gy*i.w+a.gx).join();if(e.has(n))return e.get(n);let s=new Float64Array(i.w*i.h).fill(1/0),r=t.map(a=>a.gy*i.w+a.gx);for(let a of r)s[a]=0;for(let a=0;a<r.length;a++){let o=r[a],l=o%i.w,c=o/i.w|0;for(let[h,u]of[[l+1,c],[l-1,c],[l,c+1],[l,c-1]]){let d=u*i.w+h;!Ne(i,h,u)||s[d]!==1/0||(s[d]=s[o]+1,r.push(d))}}return e.size>32&&e.clear(),e.set(n,s),s}function Js(i,t,e,n){let s=e[i.tileKey(n.gx,n.gy)];return s===1/0?O4:s/Math.max(1,Je(t))}function N4(i,t,e){let{world:n}=i,s=Sy(t,e,Pi(i,t).filter(l=>l.target==="enemy")),r=Je(t),a=Di(n,t.x,t.y,r,i.units,t),{range:o}=s;return{enemy:t,damage:s.damage*s.chance,strikes(l,c){let h=oe(l,c,t.x,t.y);return h>r+o?!1:h<=o&&Fe(n,l,c,t.x,t.y)?!0:o>1?r>0:[[1,0],[-1,0],[0,1],[0,-1]].some(([u,d])=>Ne(n,l+u,c+d)&&a.has((c+d)*n.w+l+u))}}}var vh=class{constructor(t,e,n){this.state=t,this.unit=e,this.aims=n,this.caution=ha(t)?n.caution:0,this.enemies=en(t,e),this.allies=hs(t,e),this.moves=Math.max(1,Je(e)),this.threats=this.enemies.map(a=>N4(t,a,e));let s=ei(t.units,e).length;for(let a of this.threats){let o=this.allies.filter(l=>a.strikes(l.x,l.y)).length;a.expected=a.damage/(1+xe.crowd*o)/(1+s)}let r=Pi(t,e);this.reach=Math.max(e.range??1,...r.filter(a=>a.target==="enemy"&&!a.leap).map(a=>a.range)),this.supportRange=Math.max(0,...r.filter(a=>a.target==="ally").map(a=>a.range)),this.straying=np(e,this.allies,this.enemies),this.growth=this._growthField(),this.center=this._centerField(),this._tiles=new Map}_growthField(){let{state:t,unit:e,aims:n}=this;if(e.level>=n.growTo)return null;let s=e.level===1?zi(t.world):gr(t.world,e.player);return s.length?fs(t.world,s):null}_centerField(){let{state:t,aims:e}=this,n=e.holdCenter?zi(t.world):[];if(this.urgency=0,!n.length)return null;let s=cs(t)/Math.max(1,t.getLivingUnits().length);return this.urgency=Math.min(1,Math.max(.08,(3.5-s)/2)),fs(t.world,n)}levelsUp(t){return!!this.growth&&this.growth[this.state.tileKey(t.gx,t.gy)]===0}danger(t,e=null,n=0){let s=this._tile(t),r=0,a=0;for(let u of s.threats)u.enemy!==e&&(r+=u.expected,a++);let o=Math.max(1,bn(this.unit)+n),l=Math.min(1,Math.max(0,(r/o-.6)/.8)),c=Math.max(0,a-1-s.backers),h=Math.min(r,o)*xe.threat+l*xe.death+c*xe.outnumbered;return{expected:r,cost:h*this.caution}}value(t,e=null,n=0){return this._tile(t).base-this.danger(t,e,n).cost}_tile(t){let e=this.state.tileKey(t.gx,t.gy),n=this._tiles.get(e);return n||(n={base:this._baseValue(t,e),threats:this.threats.filter(s=>s.strikes(t.gx,t.gy)),backers:this.allies.filter(s=>this._backs(s,t)).length},this._tiles.set(e,n)),n}_backs(t,e){return oe(t.x,t.y,e.gx,e.gy)<=Je(t)+(t.range??1)}_baseValue(t,e){let{state:n,unit:s,growth:r,center:a}=this,o=this.aims.position(t);if(r&&(o+=this.levelsUp(t)?xe.levelUp:-xe.approach*Math.min(8,Js(n,s,r,t))),a&&(o+=this.urgency*(a[e]===0?xe.center:-xe.center*.25*Math.min(8,Js(n,s,a,t)))),n.powerups.has(e)&&(o+=xe.powerup),this.enemies.length){let l=Math.min(...this.enemies.map(c=>oe(t.gx,t.gy,c.x,c.y)));o-=xe.engage*Math.max(0,l-this.reach-this.moves)/this.moves,o+=.05*Math.min(l,this.reach)}if(this.supportRange&&this.allies.length){let l=Math.min(...this.allies.map(c=>oe(t.gx,t.gy,c.x,c.y)));o-=xe.company*Math.max(0,l-this.supportRange)}return o-=xe.formation*(1-this.urgency)*this.straying(t),o+=xe.whim*ch(n,s,e),o}};var F4=240,B4=200,wh=class{constructor({state:t,bus:e,dispatch:n,speed:s}){Object.assign(this,{state:t,bus:e,dispatch:n,speed:s}),this.orders=new Map,this.plan=null,this._unitId=null,e.on("playingStarted",()=>this._beginTurn()),e.on("turnChanged",()=>this._beginTurn()),e.on("gameOver",()=>this.reset()),e.on("unitDied",({unit:r})=>{this.orders.get(r.player)?.members.delete(r.id)&&this._membersChanged(r.player)})}controls(){return this._unitId!=null&&this.state.getActiveUnit()?.id===this._unitId}reset(){this.orders.clear(),this.plan=null,this._unitId=null,this._changed()}begin(t){let e=this.orders.get(t),n=new Set(e?.members??this._units(t).map(s=>s.id));this.plan={player:t,spot:e?.spot??null,members:n},this._changed()}aim(t,e){!this.plan||!Ne(this.state.world,t,e)||(this.plan.spot={gx:t,gy:e},this._changed())}confirm(){let{plan:t,state:e}=this;if(!t?.spot||!t.members.size||(this.plan=null,this.orders.set(t.player,{spot:t.spot,members:t.members}),this._finishIfDone(t.player)))return;let n=e.getActiveUnit();this._follows(n)&&!e.hasMoved&&!e.hasAttacked?this._carryOut(n):this._changed()}cancelPlan(){this.plan&&(this.plan=null,this._changed())}toggle(t,e){let n=this.plan?.player===t,s=(n?this.plan:this.orders.get(t))?.members;s&&(s.delete(e)||s.add(e),n?this._changed():this._membersChanged(t))}stop(t){this.orders.delete(t)&&this._changed()}_membersChanged(t){this.orders.get(t).members.size?this._finishIfDone(t)||this._changed():this.stop(t)}_changed(){this.bus.emit("rallyChanged",{})}views(){return[1,2].filter(t=>this.state.isLocalHuman(t)).filter(t=>this._current(t)).map(t=>this._view(t))}_current(t){return this.plan?.player===t?this.plan:this.orders.get(t)}_view(t){let{spot:e,members:n}=this._current(t),s=e&&this._area({spot:e,members:n}),r=this._units(t).map(a=>({id:a.id,class:a.class,name:a.name,joined:n.has(a.id),arrived:!!s&&n.has(a.id)&&s.holds(a)}));return{player:t,planning:this.plan?.player===t,started:this.orders.has(t),spot:e,tiles:s?.tiles??[],units:r}}_units(t){return this.state.getLivingUnitsForPlayer(t)}_follows(t){return!!t&&t.hp>0&&this.state.isHumanTurn()&&!!this.orders.get(t.player)?.members.has(t.id)}_beginTurn(){this._unitId=null;let t=this.state.getActiveUnit();this._follows(t)&&!this._finishIfDone(t.player)&&this._carryOut(t)}async _carryOut(t){let{player:e}=t,n=this.state.turnCount,s={...this.orders.get(e)},r=()=>this.controls()&&this.state.phase==="playing"&&this.state.turnCount===n;if(this._unitId=t.id,this._changed(),await this._beat(),!r())return;let a=this._step(t,s);a&&(await this.dispatch(tn(t,a.gx,a.gy)),this._finishIfDone(e),await this._beat(),!r())||(await this.dispatch(_n(this.state,t)),r()&&(this._unitId=null,this._changed()))}_finishIfDone(t){let e=this.orders.get(t);if(!e)return!1;let{holds:n}=this._area(e);return this._units(t).some(s=>e.members.has(s.id)&&!n(s))?!1:(this.orders.delete(t),this.bus.emit("rallyDone",{player:t}),this._changed(),!0)}_area({spot:t,members:e}){let{state:n}=this,{world:s}=n,r=fs(s,[t]),a=new Set(n.getLivingUnits().filter(u=>!e.has(u.id)).map(u=>n.tileKey(u.x,u.y))),o=[...r.keys()].filter(u=>r[u]!==1/0&&!a.has(u)).sort((u,d)=>r[u]-r[d]),l=r[o[Math.min(o.length,Math.max(1,e.size))-1]]??0,c=o.filter(u=>r[u]<=l).map(u=>({gx:u%s.w,gy:u/s.w|0}));return{field:r,tiles:c,holds:u=>{let d=r[n.tileKey(u.x,u.y)];return d<=l||d===1/0}}}_step(t,e){let{state:n}=this,{field:s,tiles:r,holds:a}=this._area(e);if(a(t))return null;let o=bo(n,t.id),l=r.filter(f=>!o.has(n.tileKey(f.gx,f.gy))),c=To(n,t,l),h=c&&Zf(c.path,Je(t),o,n.world);if(h)return h;let u=f=>s[n.tileKey(f.gx,f.gy)],[d]=Vn(n,t).sort((f,g)=>u(f)-u(g)||f.dist-g.dist);return d&&u(d)<s[n.tileKey(t.x,t.y)]?d:null}async _beat(){let t=e=>new Promise(n=>setTimeout(n,e));for(;this.speed()<=0;)await t(B4);await t(F4/this.speed())}};var H4=Symbol.for("preact-signals");function sp(){if(js>1)js--;else{var i,t=!1;for(function(){var s=Sh;for(Sh=void 0;s!==void 0;)s.S.v===s.v&&(s.S.i=s.i),s=s.o}();Ao!==void 0;){var e=Ao;for(Ao=void 0,bh++;e!==void 0;){var n=e.u;if(e.u=void 0,e.f&=-3,!(8&e.f)&&ky(e))try{e.c()}catch(s){t||(i=s,t=!0)}e=n}}if(bh=0,js--,t)throw i}}var Ee=void 0;function Th(i){var t=Ee;Ee=void 0;try{return i()}finally{Ee=t}}var Cy,Ao=void 0,js=0,bh=0;var Py=0,Sh=void 0,Mh=0;function Iy(i){if(Ee!==void 0){var t=i.n;if(t===void 0||t.t!==Ee)return t={i:0,S:i,p:Ee.s,n:void 0,t:Ee,e:void 0,x:void 0,r:t},Ee.s!==void 0&&(Ee.s.n=t),Ee.s=t,i.n=t,32&Ee.f&&i.S(t),t;if(t.i===-1)return t.i=0,t.n!==void 0&&(t.n.p=t.p,t.p!==void 0&&(t.p.n=t.n),t.p=Ee.s,t.n=void 0,Ee.s.n=t,Ee.s=t),t}}function wn(i,t){this.v=i,this.i=0,this.n=void 0,this.t=void 0,this.l=0,this.W=t?.watched,this.Z=t?.unwatched,this.name=t?.name}wn.prototype.brand=H4;wn.prototype.h=function(){return!0};wn.prototype.S=function(i){var t=this,e=this.t;e!==i&&i.e===void 0&&(i.x=e,this.t=i,e!==void 0?e.e=i:Th(function(){var n;(n=t.W)==null||n.call(t)}))};wn.prototype.U=function(i){var t=this;if(this.t!==void 0){var e=i.e,n=i.x;e!==void 0&&(e.x=n,i.e=void 0),n!==void 0&&(n.e=e,i.x=void 0),i===this.t&&(this.t=n,n===void 0&&Th(function(){var s;(s=t.Z)==null||s.call(t)}))}};wn.prototype.subscribe=function(i){var t=this;return fi(function(){var e=t.value;Th(function(){return i(e)})},{name:"sub"})};wn.prototype.valueOf=function(){return this.value};wn.prototype.toString=function(){return this.value+""};wn.prototype.toJSON=function(){return this.value};wn.prototype.peek=function(){var i=this;return Th(function(){return i.value})};Object.defineProperty(wn.prototype,"value",{get:function(){var i=Iy(this);return i!==void 0&&(i.i=this.i),this.v},set:function(i){if(i!==this.v){if(bh>100)throw new Error("Cycle detected");(function(e){js!==0&&bh===0&&e.l!==Py&&(e.l=Py,Sh={S:e,v:e.v,i:e.i,o:Sh})})(this),this.v=i,this.i++,Mh++,js++;try{for(var t=this.t;t!==void 0;t=t.x)t.t.N()}finally{sp()}}}});function Ly(i,t){return new wn(i,t)}function ky(i){for(var t=i.s;t!==void 0;t=t.n)if(t.S.i!==t.i||!t.S.h()||t.S.i!==t.i)return!0;return!1}function Uy(i){for(var t=i.s;t!==void 0;t=t.n){var e=t.S.n;if(e!==void 0&&(t.r=e),t.S.n=t,t.i=-1,t.n===void 0){i.s=t;break}}}function Dy(i){for(var t=i.s,e=void 0;t!==void 0;){var n=t.p;t.i===-1?(t.S.U(t),n!==void 0&&(n.n=t.n),t.n!==void 0&&(t.n.p=n)):e=t,t.S.n=t.r,t.r!==void 0&&(t.r=void 0),t=n}i.s=e}function Qs(i,t){wn.call(this,void 0,t),this.x=i,this.s=void 0,this.g=Mh-1,this.f=4}Qs.prototype=new wn;Qs.prototype.h=function(){if(this.f&=-3,1&this.f)return!1;if((36&this.f)==32||(this.f&=-5,this.g===Mh))return!0;if(this.g=Mh,this.f|=1,this.i>0&&!ky(this))return this.f&=-2,!0;var i=Ee;try{Uy(this),Ee=this;var t=this.x();(16&this.f||this.v!==t||this.i===0)&&(this.v=t,this.f&=-17,this.i++)}catch(e){this.v=e,this.f|=16,this.i++}return Ee=i,Dy(this),this.f&=-2,!0};Qs.prototype.S=function(i){if(this.t===void 0){this.f|=36;for(var t=this.s;t!==void 0;t=t.n)t.S.S(t)}wn.prototype.S.call(this,i)};Qs.prototype.U=function(i){if(this.t!==void 0&&(wn.prototype.U.call(this,i),this.t===void 0)){this.f&=-33;for(var t=this.s;t!==void 0;t=t.n)t.S.U(t)}};Qs.prototype.N=function(){if(!(2&this.f)){this.f|=6;for(var i=this.t;i!==void 0;i=i.x)i.t.N()}};Object.defineProperty(Qs.prototype,"value",{get:function(){if(1&this.f)throw new Error("Cycle detected");var i=Iy(this);if(this.h(),i!==void 0&&(i.i=this.i),16&this.f)throw this.v;return this.v}});function Eh(i,t){return new Qs(i,t)}function Oy(i){var t=i.m;if(i.m=void 0,typeof t=="function"){js++;var e=Ee;Ee=void 0;try{t()}catch(n){throw i.f&=-2,i.f|=8,rp(i),n}finally{Ee=e,sp()}}}function rp(i){for(var t=i.s;t!==void 0;t=t.n)t.S.U(t);i.x=void 0,i.s=void 0,Oy(i)}function z4(i){if(Ee!==this)throw new Error("Out-of-order effect");Dy(this),Ee=i,this.f&=-2,8&this.f&&rp(this),sp()}function da(i,t){this.x=i,this.m=void 0,this.s=void 0,this.u=void 0,this.f=32,this.name=t?.name,Cy&&Cy.push(this)}da.prototype.c=function(){var i=this.S();try{if(8&this.f||this.x===void 0)return;var t=this.x();typeof t=="function"&&(this.m=t)}finally{i()}};da.prototype.S=function(){if(1&this.f)throw new Error("Cycle detected");this.f|=1,this.f&=-9,Oy(this),Uy(this),js++;var i=Ee;return Ee=this,z4.bind(this,i)};da.prototype.N=function(){2&this.f||(this.f|=2,this.u=Ao,Ao=this)};da.prototype.d=function(){this.f|=8,1&this.f||rp(this)};da.prototype.dispose=function(){this.d()};function fi(i,t){var e=new da(i,t);try{e.c()}catch(s){throw e.d(),s}var n=e.d.bind(e);return n[Symbol.dispose]=n,n}var Ah=globalThis,Ch=Ah.ShadowRoot&&(Ah.ShadyCSS===void 0||Ah.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Fy=Symbol(),Ny=new WeakMap,Rh=class{constructor(t,e,n){if(this._$cssResult$=!0,n!==Fy)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(Ch&&t===void 0){let n=e!==void 0&&e.length===1;n&&(t=Ny.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),n&&Ny.set(e,t))}return t}toString(){return this.cssText}},By=i=>new Rh(typeof i=="string"?i:i+"",void 0,Fy);var Hy=(i,t)=>{if(Ch)i.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let n=document.createElement("style"),s=Ah.litNonce;s!==void 0&&n.setAttribute("nonce",s),n.textContent=e.cssText,i.appendChild(n)}},ap=Ch?i=>i:i=>i instanceof CSSStyleSheet?(t=>{let e="";for(let n of t.cssRules)e+=n.cssText;return By(e)})(i):i;var{is:G4,defineProperty:V4,getOwnPropertyDescriptor:$4,getOwnPropertyNames:W4,getOwnPropertySymbols:X4,getPrototypeOf:q4}=Object,Ph=globalThis,zy=Ph.trustedTypes,K4=zy?zy.emptyScript:"",Y4=Ph.reactiveElementPolyfillSupport,Ro=(i,t)=>i,op={toAttribute(i,t){switch(t){case Boolean:i=i?K4:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,t){let e=i;switch(t){case Boolean:e=i!==null;break;case Number:e=i===null?null:Number(i);break;case Object:case Array:try{e=JSON.parse(i)}catch{e=null}}return e}},Vy=(i,t)=>!G4(i,t),Gy={attribute:!0,type:String,converter:op,reflect:!1,useDefault:!1,hasChanged:Vy};Symbol.metadata??=Symbol("metadata"),Ph.litPropertyMetadata??=new WeakMap;var Ii=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=Gy){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let n=Symbol(),s=this.getPropertyDescriptor(t,n,e);s!==void 0&&V4(this.prototype,t,s)}}static getPropertyDescriptor(t,e,n){let{get:s,set:r}=$4(this.prototype,t)??{get(){return this[e]},set(a){this[e]=a}};return{get:s,set(a){let o=s?.call(this);r?.call(this,a),this.requestUpdate(t,o,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Gy}static _$Ei(){if(this.hasOwnProperty(Ro("elementProperties")))return;let t=q4(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Ro("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Ro("properties"))){let e=this.properties,n=[...W4(e),...X4(e)];for(let s of n)this.createProperty(s,e[s])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[n,s]of e)this.elementProperties.set(n,s)}this._$Eh=new Map;for(let[e,n]of this.elementProperties){let s=this._$Eu(e,n);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let n=new Set(t.flat(1/0).reverse());for(let s of n)e.unshift(ap(s))}else t!==void 0&&e.push(ap(t));return e}static _$Eu(t,e){let n=e.attribute;return n===!1?void 0:typeof n=="string"?n:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let n of e.keys())this.hasOwnProperty(n)&&(t.set(n,this[n]),delete this[n]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Hy(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,n){this._$AK(t,n)}_$ET(t,e){let n=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,n);if(s!==void 0&&n.reflect===!0){let r=(n.converter?.toAttribute!==void 0?n.converter:op).toAttribute(e,n.type);this._$Em=t,r==null?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(t,e){let n=this.constructor,s=n._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let r=n.getPropertyOptions(s),a=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:op;this._$Em=s;let o=a.fromAttribute(e,r.type);this[s]=o??this._$Ej?.get(s)??o,this._$Em=null}}requestUpdate(t,e,n,s=!1,r){if(t!==void 0){let a=this.constructor;if(s===!1&&(r=this[t]),n??=a.getPropertyOptions(t),!((n.hasChanged??Vy)(r,e)||n.useDefault&&n.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(a._$Eu(t,n))))return;this.C(t,e,n)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:n,reflect:s,wrapped:r},a){n&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,a??e??this[t]),r!==!0||a!==void 0)||(this._$AL.has(t)||(this.hasUpdated||n||(e=void 0),this._$AL.set(t,e)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,r]of this._$Ep)this[s]=r;this._$Ep=void 0}let n=this.constructor.elementProperties;if(n.size>0)for(let[s,r]of n){let{wrapped:a}=r,o=this[s];a!==!0||this._$AL.has(s)||o===void 0||this.C(s,void 0,r,o)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(n=>n.hostUpdate?.()),this.update(e)):this._$EM()}catch(n){throw t=!1,this._$EM(),n}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};Ii.elementStyles=[],Ii.shadowRootOptions={mode:"open"},Ii[Ro("elementProperties")]=new Map,Ii[Ro("finalized")]=new Map,Y4?.({ReactiveElement:Ii}),(Ph.reactiveElementVersions??=[]).push("2.1.2");var cp=globalThis,$y=i=>i,Ih=cp.trustedTypes,Wy=Ih?Ih.createPolicy("lit-html",{createHTML:i=>i}):void 0,hp="$lit$",Li=`lit$${Math.random().toFixed(9).slice(2)}$`,up="?"+Li,Z4=`<${up}>`,nr=document,Po=()=>nr.createComment(""),Io=i=>i===null||typeof i!="object"&&typeof i!="function",dp=Array.isArray,Jy=i=>dp(i)||typeof i?.[Symbol.iterator]=="function",lp=`[ 	
\f\r]`,Co=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Xy=/-->/g,qy=/>/g,tr=RegExp(`>|${lp}(?:([^\\s"'>=/]+)(${lp}*=${lp}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ky=/'/g,Yy=/"/g,jy=/^(?:script|style|textarea|title)$/i,fp=i=>(t,...e)=>({_$litType$:i,strings:t,values:e}),k=fp(1),Ie=fp(2),yL=fp(3),jn=Symbol.for("lit-noChange"),pe=Symbol.for("lit-nothing"),Zy=new WeakMap,er=nr.createTreeWalker(nr,129);function Qy(i,t){if(!dp(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return Wy!==void 0?Wy.createHTML(t):t}var tx=(i,t)=>{let e=i.length-1,n=[],s,r=t===2?"<svg>":t===3?"<math>":"",a=Co;for(let o=0;o<e;o++){let l=i[o],c,h,u=-1,d=0;for(;d<l.length&&(a.lastIndex=d,h=a.exec(l),h!==null);)d=a.lastIndex,a===Co?h[1]==="!--"?a=Xy:h[1]!==void 0?a=qy:h[2]!==void 0?(jy.test(h[2])&&(s=RegExp("</"+h[2],"g")),a=tr):h[3]!==void 0&&(a=tr):a===tr?h[0]===">"?(a=s??Co,u=-1):h[1]===void 0?u=-2:(u=a.lastIndex-h[2].length,c=h[1],a=h[3]===void 0?tr:h[3]==='"'?Yy:Ky):a===Yy||a===Ky?a=tr:a===Xy||a===qy?a=Co:(a=tr,s=void 0);let f=a===tr&&i[o+1].startsWith("/>")?" ":"";r+=a===Co?l+Z4:u>=0?(n.push(c),l.slice(0,u)+hp+l.slice(u)+Li+f):l+Li+(u===-2?o:f)}return[Qy(i,r+(i[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),n]},Lo=class i{constructor({strings:t,_$litType$:e},n){let s;this.parts=[];let r=0,a=0,o=t.length-1,l=this.parts,[c,h]=tx(t,e);if(this.el=i.createElement(c,n),er.currentNode=this.el.content,e===2||e===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(s=er.nextNode())!==null&&l.length<o;){if(s.nodeType===1){if(s.hasAttributes())for(let u of s.getAttributeNames())if(u.endsWith(hp)){let d=h[a++],f=s.getAttribute(u).split(Li),g=/([.?@])?(.*)/.exec(d);l.push({type:1,index:r,name:g[2],strings:f,ctor:g[1]==="."?kh:g[1]==="?"?Uh:g[1]==="@"?Dh:sr}),s.removeAttribute(u)}else u.startsWith(Li)&&(l.push({type:6,index:r}),s.removeAttribute(u));if(jy.test(s.tagName)){let u=s.textContent.split(Li),d=u.length-1;if(d>0){s.textContent=Ih?Ih.emptyScript:"";for(let f=0;f<d;f++)s.append(u[f],Po()),er.nextNode(),l.push({type:2,index:++r});s.append(u[d],Po())}}}else if(s.nodeType===8)if(s.data===up)l.push({type:2,index:r});else{let u=-1;for(;(u=s.data.indexOf(Li,u+1))!==-1;)l.push({type:7,index:r}),u+=Li.length-1}r++}}static createElement(t,e){let n=nr.createElement("template");return n.innerHTML=t,n}};function ir(i,t,e=i,n){if(t===jn)return t;let s=n!==void 0?e._$Co?.[n]:e._$Cl,r=Io(t)?void 0:t._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),r===void 0?s=void 0:(s=new r(i),s._$AT(i,e,n)),n!==void 0?(e._$Co??=[])[n]=s:e._$Cl=s),s!==void 0&&(t=ir(i,s._$AS(i,t.values),s,n)),t}var Lh=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:n}=this._$AD,s=(t?.creationScope??nr).importNode(e,!0);er.currentNode=s;let r=er.nextNode(),a=0,o=0,l=n[0];for(;l!==void 0;){if(a===l.index){let c;l.type===2?c=new fa(r,r.nextSibling,this,t):l.type===1?c=new l.ctor(r,l.name,l.strings,this,t):l.type===6&&(c=new Oh(r,this,t)),this._$AV.push(c),l=n[++o]}a!==l?.index&&(r=er.nextNode(),a++)}return er.currentNode=nr,s}p(t){let e=0;for(let n of this._$AV)n!==void 0&&(n.strings!==void 0?(n._$AI(t,n,e),e+=n.strings.length-2):n._$AI(t[e])),e++}},fa=class i{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,n,s){this.type=2,this._$AH=pe,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=n,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=ir(this,t,e),Io(t)?t===pe||t==null||t===""?(this._$AH!==pe&&this._$AR(),this._$AH=pe):t!==this._$AH&&t!==jn&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Jy(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==pe&&Io(this._$AH)?this._$AA.nextSibling.data=t:this.T(nr.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:n}=t,s=typeof n=="number"?this._$AC(t):(n.el===void 0&&(n.el=Lo.createElement(Qy(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===s)this._$AH.p(e);else{let r=new Lh(s,this),a=r.u(this.options);r.p(e),this.T(a),this._$AH=r}}_$AC(t){let e=Zy.get(t.strings);return e===void 0&&Zy.set(t.strings,e=new Lo(t)),e}k(t){dp(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,n,s=0;for(let r of t)s===e.length?e.push(n=new i(this.O(Po()),this.O(Po()),this,this.options)):n=e[s],n._$AI(r),s++;s<e.length&&(this._$AR(n&&n._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let n=$y(t).nextSibling;$y(t).remove(),t=n}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},sr=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,n,s,r){this.type=1,this._$AH=pe,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=r,n.length>2||n[0]!==""||n[1]!==""?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=pe}_$AI(t,e=this,n,s){let r=this.strings,a=!1;if(r===void 0)t=ir(this,t,e,0),a=!Io(t)||t!==this._$AH&&t!==jn,a&&(this._$AH=t);else{let o=t,l,c;for(t=r[0],l=0;l<r.length-1;l++)c=ir(this,o[n+l],e,l),c===jn&&(c=this._$AH[l]),a||=!Io(c)||c!==this._$AH[l],c===pe?t=pe:t!==pe&&(t+=(c??"")+r[l+1]),this._$AH[l]=c}a&&!s&&this.j(t)}j(t){t===pe?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},kh=class extends sr{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===pe?void 0:t}},Uh=class extends sr{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==pe)}},Dh=class extends sr{constructor(t,e,n,s,r){super(t,e,n,s,r),this.type=5}_$AI(t,e=this){if((t=ir(this,t,e,0)??pe)===jn)return;let n=this._$AH,s=t===pe&&n!==pe||t.capture!==n.capture||t.once!==n.once||t.passive!==n.passive,r=t!==pe&&(n===pe||s);s&&this.element.removeEventListener(this.name,this,n),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Oh=class{constructor(t,e,n){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(t){ir(this,t)}},ex={M:hp,P:Li,A:up,C:1,L:tx,R:Lh,D:Jy,V:ir,I:fa,H:sr,N:Uh,U:Dh,B:kh,F:Oh},J4=cp.litHtmlPolyfillSupport;J4?.(Lo,fa),(cp.litHtmlVersions??=[]).push("3.3.3");var nx=(i,t,e)=>{let n=e?.renderBefore??t,s=n._$litPart$;if(s===void 0){let r=e?.renderBefore??null;n._$litPart$=s=new fa(t.insertBefore(Po(),r),r,void 0,e??{})}return s._$AI(i),s};var pp=globalThis,Ut=class extends Ii{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=nx(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return jn}};Ut._$litElement$=!0,Ut.finalized=!0,pp.litElementHydrateSupport?.({LitElement:Ut});var j4=pp.litElementPolyfillSupport;j4?.({LitElement:Ut});(pp.litElementVersions??=[]).push("4.2.2");var ix="tactics.story.unlocked",sx="tactics.story.difficulty",rx="tactics.story.stars",ax="tactics.story.scenes";function mp(){try{return JSON.parse(localStorage.getItem(rx)||"{}")}catch{return{}}}function ox(i,t){let e=mp();e[i]=[...new Set([...e[i]||[],...t])];try{localStorage.setItem(rx,JSON.stringify(e))}catch{}return e}function gp(){try{return JSON.parse(localStorage.getItem(ax)||"[]")}catch{return[]}}function lx(i){let t=[...new Set([...gp(),i])];try{localStorage.setItem(ax,JSON.stringify(t))}catch{}return t}function cx(){try{let i=localStorage.getItem(sx);return Ui[i]?i:_u}catch{return _u}}function hx(i){try{localStorage.setItem(sx,i)}catch{}return i}function Nh(){try{let i=localStorage.getItem(ix),t=Number(i);return!Number.isFinite(t)||t<0?0:Math.floor(t)}catch{return 0}}function Q4(i){let t=Math.max(0,Math.floor(Number(i)||0)),e=Nh();if(t<=e)return e;try{localStorage.setItem(ix,String(t))}catch{}return t}function ux(i){return Q4((i|0)+1)}var dx="tactics.preferences",Fh={volume:.6,musicVolume:.4,speed:1,chooseFacing:!1,tips:!0,seenTips:[]};function fx(){try{return{...Fh,...JSON.parse(localStorage.getItem(dx)||"{}")}}catch{return{...Fh}}}function px(i){try{localStorage.setItem(dx,JSON.stringify(i))}catch{}return i}var et=Ly(tA());function tA(){return{screen:"mode-select",phase:"draft",gameMode:"pvp",unlockedStageIndex:0,storyDifficulty:cx(),stars:mp(),seenScenes:gp(),preferences:fx(),currentPlayer:1,turnCount:0,maxTurns:200,turnsLeft:null,round:1,roundsLeft:null,turnOrder:[],isHumanTurn:!0,canUndo:!1,rallies:[],rallying:!1,skipping:!1,danger:!1,banner:null,log:[],cursorText:"",selectedUnit:null,previewUnit:null,actionPreview:null,skillsOpen:!1,availableSkills:[],actionState:{attackMode:!1,skillMode:!1,choosingFacing:!1,hasMoved:!1,hasAttacked:!1},draft:null,battleStart:!1,gameOver:null,menuOpen:!1,online:null,clock:null,rotate:!1,editor:null,story:null,cutscene:null}}function St(i){et.value={...et.value,...i}}function jt(i=Ut){return class extends i{_disposeEffect=null;connectedCallback(){super.connectedCallback(),this._startEffect()}disconnectedCallback(){super.disconnectedCallback(),this._disposeEffect&&(this._disposeEffect(),this._disposeEffect=null)}_startEffect(){this._disposeEffect=fi(()=>{et.value,this.requestUpdate()})}}}var Bh=i=>!!i.objectives?.win?.some(t=>t.type==="survive");function ko(i){return[{id:"clear",label:"Clear the stage"},{id:"together",label:"Bring everyone home"},{id:"healthy",label:"Finish with half your squad\u2019s health or more"},{id:"swift",label:Bh(i)?`Defeat at least ${i.swift} enemies`:`Win in ${i.swift} rounds or fewer`},{id:"daring",label:"Clear it on Normal or Hard"}]}function mx(i,t,e){let n=t.units.filter(r=>r.player===1),s=r=>n.reduce((a,o)=>a+Math.max(0,o[r]),0);return["clear",e[1]===0&&"together",s("hp")*2>=s("maxHp")&&"healthy",(Bh(i)?e[2]>=i.swift:t.round<=i.swift)&&"swift",t.aiDifficulty!=="easy"&&"daring"].filter(Boolean)}var gx={version:1,name:"Humble Beginnings",w:23,h:17,type:[[2,2,2,2,2,1,1,1,2,3,3,3,3,3,2,1,1,1,2,2,2,2,2],[2,2,2,2,1,1,1,1,2,3,3,3,3,3,2,1,1,1,1,2,2,2,2],[2,2,2,4,1,1,1,1,2,3,3,3,3,3,2,1,1,1,1,4,2,2,2],[2,2,2,1,1,4,4,1,1,2,7,7,7,2,1,1,4,4,1,1,2,2,2],[2,2,4,1,1,1,1,1,1,1,7,7,7,1,1,1,1,1,1,1,4,2,2],[2,4,1,1,1,1,1,1,1,4,7,7,7,2,1,1,1,1,1,1,1,4,2],[2,2,4,1,1,1,2,2,2,2,3,3,3,4,2,2,2,1,1,1,4,2,2],[2,4,4,1,1,4,1,1,2,4,3,3,3,2,2,1,1,4,1,1,4,4,2],[2,2,4,1,1,1,1,1,1,4,3,3,3,2,1,1,1,1,1,1,4,2,2],[2,4,4,1,1,1,1,1,1,2,3,3,3,4,1,1,1,1,1,1,4,4,2],[2,2,4,1,1,4,2,1,1,2,3,3,3,4,1,1,2,4,1,1,4,2,2],[2,2,2,1,1,2,4,1,1,4,3,3,3,2,1,1,4,2,1,1,2,2,2],[2,2,1,1,1,2,1,1,1,2,3,3,3,4,1,1,1,2,1,1,1,2,2],[2,1,1,1,2,2,1,1,1,4,3,3,3,2,1,1,1,2,2,1,1,1,2],[4,1,1,2,2,2,1,1,2,4,3,3,3,2,2,1,1,2,2,2,1,1,4],[2,2,1,5,5,5,5,1,2,2,3,3,3,4,2,1,6,6,6,6,1,2,2],[4,2,2,5,5,5,5,2,2,2,3,3,3,2,2,2,6,6,6,6,2,2,4]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"bandit",level:1,x:4,y:15,facing:{dx:1,dy:0}},{player:2,class:"hunter",level:1,x:5,y:15,facing:{dx:1,dy:0}},{player:2,class:"vampire",level:1,x:4,y:16,facing:{dx:1,dy:0}},{player:2,class:"amazon",level:1,x:5,y:16,facing:{dx:1,dy:0},tag:"boss"}]};var yx={version:1,name:"Marshland",w:23,h:17,type:[[2,2,2,4,1,1,1,1,1,1,1,2,4,3,0,3,3,1,1,4,2,2,2],[2,2,2,4,1,1,1,3,1,1,3,1,2,3,0,0,3,1,3,1,4,2,2],[2,2,4,1,1,3,3,1,1,3,1,3,3,1,3,0,0,0,0,1,1,4,2],[2,2,1,1,3,3,1,4,3,1,1,3,0,0,0,3,0,3,0,1,1,4,2],[4,4,1,3,3,1,1,3,0,0,0,0,0,3,0,0,0,3,0,3,1,1,4],[1,1,1,3,1,3,1,3,0,3,3,3,0,3,4,3,0,0,0,0,1,1,1],[1,1,1,0,0,0,0,0,0,3,3,3,0,0,3,3,1,1,0,0,0,1,1],[5,5,1,0,3,4,3,1,0,0,7,7,7,0,0,3,1,3,0,3,0,6,6],[5,5,3,0,3,3,1,3,1,0,7,7,7,3,3,4,3,1,0,0,3,6,6],[5,5,0,0,1,3,1,1,1,0,7,7,7,4,3,3,1,4,3,0,3,6,6],[5,5,0,3,3,3,3,1,3,0,0,3,0,3,4,3,3,3,0,0,3,6,6],[1,1,0,0,0,1,4,3,3,0,3,3,0,3,3,0,0,0,0,3,1,1,1],[1,1,1,3,0,0,3,1,1,0,0,3,0,3,0,0,3,3,0,1,3,1,4],[4,1,1,1,3,0,0,0,3,1,3,0,0,3,0,0,0,0,0,3,1,4,2],[2,4,1,1,1,3,0,0,4,3,1,3,0,0,0,1,3,4,3,3,1,4,2],[2,2,4,4,1,1,3,0,0,0,0,2,4,0,3,3,3,3,1,1,4,2,2],[2,2,2,4,1,1,1,1,1,0,3,3,2,2,3,1,1,1,1,4,2,2,2]],height:[[2,2,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,2,2],[2,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,2],[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,1,1],[2,2,0,1,0,0,0,0,0,1,2,2,2,1,0,0,0,0,0,0,1,2,2],[2,2,0,1,0,0,0,0,0,1,2,2,2,0,0,0,0,0,0,0,0,2,2],[2,2,1,1,0,0,0,0,0,1,2,2,2,0,0,0,0,0,0,0,0,2,2],[2,2,1,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,2,2],[1,1,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,1],[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[1,1,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,1,1],[2,1,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,1,2,2]],units:[{player:2,class:"witch",level:1,x:0,y:7,facing:{dx:1,dy:0}},{player:2,class:"necromancer",level:1,x:0,y:8,facing:{dx:1,dy:0}},{player:2,class:"cannibal",level:1,x:1,y:8,facing:{dx:1,dy:0}},{player:2,class:"vampire",level:1,x:0,y:9,facing:{dx:1,dy:0}}]};var xx={version:1,name:"Ashen Woods",w:21,h:15,type:[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,5,1,1,1,1,1,1,1,1,1,1],[1,2,1,2,1,1,5,4,1,1,2,1,1,1,1,1,1,1,2,1,2],[2,1,1,1,2,1,1,2,5,1,1,1,5,2,1,4,2,1,1,1,4],[2,1,1,1,5,1,1,1,2,1,1,2,1,1,1,1,5,1,2,1,1],[2,1,1,1,2,1,1,2,1,2,2,2,1,1,1,2,1,1,1,2,2],[2,2,2,2,2,2,1,1,1,7,7,7,2,1,1,2,2,2,2,2,2],[2,2,2,2,2,2,1,1,1,7,7,7,1,1,1,2,2,2,2,2,2],[2,4,2,4,2,2,1,1,1,1,1,2,1,2,1,2,2,2,2,2,2],[2,1,1,2,1,1,1,4,4,1,1,1,1,1,2,1,1,2,1,2,4],[1,1,2,1,2,2,4,1,1,1,1,1,1,2,1,1,1,1,2,2,1],[1,1,2,1,2,1,2,2,4,2,1,1,1,1,1,1,1,1,2,1,1],[1,1,1,2,1,2,2,2,1,1,2,1,1,1,1,2,1,1,1,1,1],[1,1,1,1,1,1,1,1,6,6,6,6,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,6,6,6,6,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"hunter",level:1,x:4,y:4,facing:{dx:0,dy:1}},{player:2,class:"bandit",level:1,x:16,y:4,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:8,y:3,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:12,y:3,facing:{dx:0,dy:1}},{player:2,class:"alchemist",level:1,x:6,y:2,facing:{dx:0,dy:1}},{player:2,class:"gladiator",level:1,x:11,y:2,facing:{dx:0,dy:1},from:"normal"},{player:2,class:"samurai",level:1,x:9,y:2,facing:{dx:0,dy:1},from:"hard"},{player:2,class:"berserker",level:3,x:10,y:1,facing:{dx:0,dy:1},tag:"boss"}]};var _x={version:1,name:"Broken Bridge",w:19,h:15,type:[[1,1,1,1,1,1,5,1,1,1,1,1,5,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,5,1,1,1,1,1,1,1,1,1],[1,1,1,5,1,1,1,1,1,1,1,1,1,1,1,5,1,1,1],[1,1,1,1,5,1,1,1,1,1,1,1,1,1,5,1,1,1,1],[3,3,3,3,0,3,3,3,3,3,3,3,3,3,0,3,3,3,3],[3,3,3,3,0,3,3,3,3,3,3,3,3,3,0,3,3,3,3],[1,1,1,1,1,1,1,1,7,7,7,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,7,7,7,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[2,2,2,1,1,1,1,2,2,1,2,2,1,1,4,2,4,4,1],[1,1,1,2,1,1,1,1,1,1,1,2,1,1,1,1,1,1,1],[1,1,1,2,1,1,1,2,4,1,1,1,1,1,4,1,1,4,2],[1,1,1,1,4,1,4,1,2,2,1,2,1,1,1,1,2,1,1],[1,1,1,1,1,1,6,6,6,6,6,6,1,1,1,1,1,1,1],[1,1,1,1,1,1,6,6,6,6,6,6,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"lancer",level:1,x:4,y:3,facing:{dx:0,dy:1}},{player:2,class:"lancer",level:1,x:14,y:3,facing:{dx:0,dy:1}},{player:2,class:"werewolf",level:1,x:3,y:2,facing:{dx:0,dy:1}},{player:2,class:"werewolf",level:1,x:15,y:2,facing:{dx:0,dy:1},from:"hard"},{player:2,class:"hunter",level:1,x:9,y:1,facing:{dx:0,dy:1}},{player:2,class:"ghoul",level:1,x:6,y:0,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:12,y:0,facing:{dx:0,dy:1}}]};var vx={version:1,name:"The Long March",w:25,h:17,type:[[1,1,1,1,1,1,1,1,1,1,5,5,5,5,5,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,5,5,5,5,5,1,1,1,1,1,1,1,1,1,1],[2,1,1,1,1,1,1,2,1,1,2,1,1,1,2,1,1,1,1,1,1,1,1,1,1],[1,2,1,1,1,1,4,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,2,2,1,1,4,1,1,1,1,1,1,2,1,1,2,1,1,2,1,1,1,1,2],[3,3,3,3,3,3,4,3,3,3,3,3,3,3,3,3,3,1,1,1,1,1,1,1,1],[1,2,1,1,1,1,2,1,1,1,1,1,1,1,1,2,1,1,1,1,2,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,2,7,7,7,1,2,2,1,2,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,2,1,1,7,7,7,1,1,1,1,4,1,1,2,2,1,1],[1,1,1,1,1,1,1,1,1,1,1,2,2,1,1,1,2,2,4,1,1,1,1,1,1],[1,1,1,2,1,1,1,1,3,3,3,3,3,3,3,3,3,3,4,3,3,3,3,3,3],[1,1,1,1,1,1,2,1,1,1,1,1,1,1,2,1,2,1,4,1,1,1,1,1,1],[1,1,1,1,1,1,2,1,1,1,1,1,1,1,1,1,1,1,1,2,1,1,1,1,1],[2,1,1,1,2,1,2,1,2,1,1,1,1,1,1,2,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,1,1],[1,1,1,1,1,1,1,1,1,1,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"ranger",level:1,x:5,y:3,facing:{dx:0,dy:1}},{player:2,class:"ranger",level:1,x:19,y:3,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:10,y:6,facing:{dx:0,dy:1}},{player:2,class:"blacksmith",level:1,x:14,y:6,facing:{dx:0,dy:1}},{player:2,class:"paladin",level:1,x:12,y:2,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:8,y:2,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:16,y:2,facing:{dx:0,dy:1},from:"normal"}]};var wx={version:1,name:"Envoy's Road",w:23,h:15,type:[[1,1,1,1,1,1,1,1,1,5,5,5,5,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,5,5,5,5,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[2,2,2,2,2,1,1,2,1,2,1,1,1,1,1,1,1,2,2,2,2,2,2],[2,2,2,2,2,1,1,2,1,1,1,4,1,1,1,4,1,1,2,2,2,2,2],[2,2,2,2,2,1,1,1,1,1,2,2,4,1,1,1,1,1,2,2,2,2,2],[2,2,2,2,2,2,2,1,1,1,7,7,7,1,1,2,1,1,2,2,2,2,2],[2,2,2,2,2,2,1,1,4,1,7,7,7,2,1,1,1,2,2,2,2,2,2],[2,2,2,2,2,1,1,1,1,4,1,1,1,2,1,1,1,1,2,2,2,2,2],[2,2,2,2,2,2,1,1,1,2,1,1,2,1,1,1,1,4,2,2,2,2,2],[2,2,2,2,2,1,1,2,1,1,1,1,4,1,4,1,1,1,2,2,2,2,2],[2,2,2,2,2,1,1,2,1,2,1,1,1,1,1,1,1,1,2,2,2,2,2],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,1,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:1,class:"oracle",level:2,x:11,y:12,facing:{dx:0,dy:-1},tag:"envoy"},{player:2,class:"assassin",level:1,x:6,y:8,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:16,y:8,facing:{dx:0,dy:1}},{player:2,class:"treant",level:1,x:9,y:5,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:13,y:5,facing:{dx:0,dy:1}},{player:2,class:"druid",level:1,x:11,y:3,facing:{dx:0,dy:1}},{player:2,class:"ninja",level:1,x:8,y:2,facing:{dx:0,dy:1}}]};var bx={version:1,name:"Warlord's Gate",w:25,h:17,type:[[1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,0,4,0,4,0,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,0,0,0,0,5,4,0,4,0,0,0,0,1,1,1,1,1,1,1],[1,1,1,1,1,1,0,0,0,4,4,4,4,4,4,4,0,0,1,1,1,1,1,1,1],[1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1],[1,1,1,1,1,1,4,4,4,4,4,0,0,0,4,4,4,4,4,1,1,1,1,1,1],[1,2,1,1,1,1,4,1,1,5,2,0,0,0,1,5,1,1,4,1,2,1,1,1,1],[1,1,1,1,1,1,4,1,1,1,0,7,7,7,2,1,1,1,4,1,1,1,1,1,1],[1,2,2,1,2,2,4,1,1,1,0,7,7,7,1,1,1,1,4,1,1,1,1,1,1],[1,1,1,1,1,1,4,1,1,1,0,0,0,0,1,2,1,1,2,2,1,1,1,1,2],[1,1,1,1,1,1,1,1,2,1,2,0,0,2,1,1,1,1,1,1,1,1,1,1,2],[1,1,1,1,1,1,2,1,1,1,0,0,0,0,1,1,1,1,1,2,1,1,1,1,1],[1,1,1,1,1,2,1,1,1,1,0,0,0,0,2,1,1,1,1,2,1,1,1,1,1],[1,2,1,1,1,2,1,1,1,1,2,0,0,0,1,2,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,2,1,2,0,0,0,1,1,2,1,2,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,2,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,1,1,2,2,2,0,0,0,2,2,2,1,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"knight",level:1,x:9,y:6,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:15,y:6,facing:{dx:0,dy:1}},{player:2,class:"gladiator",level:1,x:12,y:6,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:7,y:3,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:17,y:3,facing:{dx:0,dy:1},from:"hard"},{player:2,class:"samurai",level:1,x:10,y:2,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:14,y:2,facing:{dx:0,dy:1}},{player:2,class:"barbarian",level:3,x:12,y:1,facing:{dx:0,dy:1},tag:"boss"}]};var Sx={version:1,name:"Sunken Keep",w:23,h:17,type:[[1,1,1,1,1,1,1,1,1,7,7,7,7,7,1,1,1,1,1,2,2,4,1],[1,1,1,1,1,1,1,4,2,0,0,0,0,0,2,2,1,1,1,2,4,1,1],[1,2,1,1,1,1,1,4,4,2,2,2,2,2,4,4,1,2,1,1,1,1,1],[1,1,1,1,1,2,1,2,1,1,1,0,2,1,2,1,2,1,2,1,1,2,1],[2,1,2,4,1,1,2,1,1,2,1,0,1,1,1,1,1,1,1,1,2,1,1],[4,1,1,1,1,2,1,1,3,3,3,0,3,3,3,2,2,1,1,2,1,2,1],[1,2,1,2,1,1,1,2,3,2,1,0,1,2,3,2,2,2,1,1,1,2,1],[1,1,1,2,2,2,2,2,3,1,4,0,4,2,3,1,1,2,2,2,2,1,1],[4,1,2,1,1,1,1,1,0,0,0,0,0,0,0,2,1,1,1,1,2,1,1],[1,1,1,1,2,1,1,2,3,1,4,4,4,1,3,1,1,2,1,1,1,2,1],[1,4,2,4,1,4,1,2,3,2,2,0,1,1,3,2,1,2,2,2,1,1,1],[4,4,1,1,1,1,1,1,3,3,3,0,3,3,3,1,1,1,1,2,1,1,4],[2,2,1,2,4,1,1,1,1,0,0,0,0,0,1,1,1,1,1,1,2,2,2],[1,1,1,1,1,1,1,1,1,2,2,4,4,0,2,1,1,4,2,1,1,4,4],[1,1,1,1,1,1,2,1,1,0,0,0,0,0,1,4,2,1,1,1,1,1,4],[1,1,1,1,1,1,1,1,1,6,6,6,6,6,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,6,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"exorcist",level:1,x:11,y:8,facing:{dx:0,dy:1}},{player:2,class:"monk",level:1,x:10,y:8,facing:{dx:0,dy:1}},{player:2,class:"monk",level:1,x:12,y:8,facing:{dx:0,dy:1},from:"hard"},{player:2,class:"hunter",level:1,x:4,y:4,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:18,y:4,facing:{dx:0,dy:1},from:"hard"},{player:2,class:"fallen",level:1,x:11,y:3,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:6,y:12,facing:{dx:0,dy:1}}]};var Mx={version:1,name:"Final Vigil",w:21,h:17,type:[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,2,1,2,1,5,1,1,1,1,2,1,2,1,1,2],[1,4,1,1,1,1,5,1,1,4,1,1,1,1,5,2,2,1,2,1,2],[1,1,5,1,1,4,1,4,1,1,1,1,2,1,4,1,1,1,5,1,1],[1,4,1,1,1,1,1,2,1,1,1,1,1,1,1,1,2,1,1,1,1],[1,1,2,1,1,1,1,1,1,1,5,1,1,1,2,1,1,2,1,1,1],[1,1,2,1,1,1,1,4,1,7,7,7,1,1,1,1,4,1,1,1,1],[2,1,1,5,1,2,1,2,4,7,7,7,2,2,1,1,1,5,2,1,1],[1,1,1,1,1,1,1,1,1,0,0,0,1,1,1,1,1,1,1,1,1],[1,4,1,1,1,2,2,1,1,0,0,0,1,4,1,1,1,1,1,2,2],[1,1,1,1,1,1,1,0,0,4,0,4,0,0,1,1,1,1,1,1,1],[1,1,1,1,1,4,4,0,4,0,0,0,4,0,4,4,1,1,1,1,1],[1,1,1,1,1,1,1,0,2,4,4,4,2,0,1,1,1,1,1,1,1],[1,1,1,4,4,3,3,0,0,0,0,0,0,0,3,3,4,4,1,1,1],[1,1,2,4,3,3,3,6,6,6,6,6,6,6,3,3,3,2,2,1,1],[1,2,2,3,3,3,3,6,6,6,6,6,6,6,3,3,3,3,2,2,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,1,1,0,0,0,0,0,0,0,1,1,0,0,0,0,0],[0,0,0,0,1,0,0,1,1,1,1,1,1,1,0,0,1,0,0,0,0],[0,0,0,1,0,0,0,1,1,1,1,1,1,1,0,0,0,1,0,0,0],[0,0,1,0,0,0,0,2,2,2,2,2,2,2,0,0,0,0,1,0,0]],units:[{player:2,class:"werewolf",level:1,x:3,y:8,facing:{dx:0,dy:1}},{player:2,class:"werewolf",level:1,x:17,y:8,facing:{dx:0,dy:1}},{player:2,class:"berserker",level:1,x:10,y:6,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:6,y:3,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:14,y:3,facing:{dx:0,dy:1},from:"hard"},{player:2,class:"demon",level:1,x:10,y:2,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:2,y:4,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:18,y:4,facing:{dx:0,dy:1},from:"hard"},{player:1,class:"shaman",level:2,x:10,y:12,facing:{dx:0,dy:-1},tag:"seer"}]};var Tx={version:1,name:"The Iron Throne",w:27,h:19,type:[[1,4,4,4,4,4,4,4,0,0,0,0,0,0,0,0,0,0,0,4,4,4,4,4,4,1,1],[1,1,4,4,4,4,4,4,0,2,4,4,0,0,0,4,4,2,0,4,4,4,4,4,1,1,1],[1,1,1,1,4,4,4,4,0,0,4,4,0,0,0,4,4,0,0,4,4,4,1,1,1,1,1],[1,1,1,1,1,4,4,4,0,0,0,4,0,5,0,4,4,0,0,4,4,1,1,1,1,1,1],[1,1,1,1,1,1,5,4,0,0,0,2,4,4,4,2,0,0,0,4,5,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,4,1,0,4,0,0,4,0,0,4,0,0,4,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,4,1,0,4,0,0,4,0,0,5,0,0,4,2,2,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,0,0,0,0,7,7,7,0,4,0,5,2,2,2,1,1,1,1,1],[1,1,3,3,3,3,3,3,3,0,0,4,7,7,7,0,0,4,3,3,3,3,3,3,3,1,1],[1,1,1,1,1,1,1,1,2,4,4,4,0,0,0,0,0,0,1,1,1,2,1,1,1,1,2],[1,1,2,2,1,4,2,1,2,2,2,4,0,0,0,4,0,0,2,2,1,2,1,2,1,1,2],[1,4,2,1,1,1,1,1,2,2,2,2,0,4,2,2,0,2,2,1,1,2,1,1,1,1,2],[4,2,1,1,1,1,2,1,1,1,1,1,2,0,0,0,0,0,2,1,2,1,1,1,1,1,2],[2,2,2,1,4,1,2,2,1,1,2,1,0,0,0,0,0,0,1,1,1,2,1,1,1,1,1],[2,4,2,2,1,1,1,1,1,1,2,2,0,0,0,0,2,0,1,2,4,1,1,1,1,1,1],[4,4,4,4,2,2,1,2,1,1,1,1,0,0,0,0,0,0,2,4,1,1,1,1,1,2,2],[4,4,4,4,4,2,1,1,1,1,6,6,6,6,6,6,6,0,1,1,1,1,1,2,2,2,2],[4,4,4,4,2,1,1,1,1,1,6,6,6,6,6,6,6,0,1,1,1,1,1,2,2,2,2]],height:[[0,0,0,1,1,2,2,2,0,0,0,0,0,0,0,0,0,0,0,2,2,2,1,0,0,0,0],[0,0,0,0,1,2,2,2,0,0,2,2,0,0,0,2,2,0,0,2,2,1,0,0,0,0,0],[0,0,0,0,0,1,2,2,0,0,2,2,1,1,1,2,2,0,0,2,1,0,0,0,0,0,0],[0,0,0,0,0,0,1,2,0,0,0,2,2,2,2,2,2,0,0,1,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,1,0,0,0,2,2,2,2,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[2,2,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,2],[2,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,2]],units:[{player:2,class:"knight",level:1,x:8,y:8,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:18,y:8,facing:{dx:0,dy:1}},{player:2,class:"samurai",level:1,x:11,y:7,facing:{dx:0,dy:1}},{player:2,class:"samurai",level:1,x:15,y:7,facing:{dx:0,dy:1},from:"normal"},{player:2,class:"paladin",level:1,x:13,y:6,facing:{dx:0,dy:1}},{player:2,class:"fallen",level:1,x:6,y:4,facing:{dx:0,dy:1}},{player:2,class:"demon",level:1,x:20,y:4,facing:{dx:0,dy:1}},{player:2,class:"ranger",level:1,x:9,y:2,facing:{dx:0,dy:1}},{player:2,class:"ranger",level:1,x:17,y:2,facing:{dx:0,dy:1},from:"hard"},{player:2,class:"necromancer",level:3,x:13,y:3,facing:{dx:0,dy:1},tag:"boss"}]};function Hh(i){let t=[...$e];if(i?.allow?.length){let e=new Set(i.allow);t=t.filter(n=>e.has(n))}if(i?.ban?.length){let e=new Set(i.ban);t=t.filter(n=>!e.has(n))}return new Set(t)}function ki(i){return Rn.find(t=>t.id===i)||null}function zh(i){return{...Fa(i.map),look:i.id}}function pa(i){return Rn.findIndex(t=>t.id===i)}var Ex=i=>lr.findIndex(t=>t.value===i);function ma({map:i},t){return(i.units??[]).filter(e=>Ex(t)>=Ex(e.from??"easy"))}function Ax(i,t){return i.rounds*(i.maxPlayerUnits+ma(i,t).length)}function Rx(i,t){let{objectives:e,rounds:n}=i,s=ma(i,t),r=o=>{let l=s.find(c=>c.tag===o);return l?Es(l):o},a=[];for(let o of e?.win||[])if(o.type==="eliminate")a.push("Defeat all enemies");else if(o.type==="boss")a.push(`Defeat ${r(o.tag||"boss")}`);else if(o.type==="survive")a.push(`Hold out for at least ${n} rounds`);else if(o.type==="hold")a.push("Hold the center when time runs out, or defeat all enemies");else if(o.type==="reach")if(o.unitTag)a.push(`Escort ${r(o.unitTag)} to the enemy base`);else if(o.target==="enemyBase")a.push("Reach the enemy base");else{let l=(o.tiles||[]).length;a.push(`Reach the objective (${l} tile${l===1?"":"s"})`)}for(let o of e?.lose||[])o.type==="protect"&&a.push(`Keep ${r(o.tag)} alive`);return a.length===0&&a.push("Defeat all enemies"),a}var Rn=[{id:"river-walk",name:"River Walk",description:"Draft a small squad and hold the only crossing against the bandits of the western camp.",map:gx,maxPlayerUnits:4,classPool:{allow:["knight","mage","monk","hunter","lancer","assassin","ranger","paladin"]},rounds:11,swift:8,objectives:{win:[{type:"hold"}],lose:[]}},{id:"marsh-land",name:"Marsh Land",description:"Push through the wetlands and seize the enemy base before your squad falls.",map:yx,maxPlayerUnits:3,classPool:{allow:["witch","shaman","necromancer","alchemist","ghoul","vampire","cannibal","berserker","druid","demon"]},rounds:11,swift:4,objectives:{win:[{type:"reach",target:"enemyBase"}],lose:[]}},{id:"ashen-woods",name:"Ashen Woods",description:"A bandit warlord hides in the burnt forest. Cut through the trees and take his head.",map:xx,maxPlayerUnits:5,classPool:{allow:["knight","monk","lancer","hunter","assassin","samurai","werewolf","ranger","bandit","treant"]},rounds:7,swift:5,objectives:{win:[{type:"boss",tag:"boss"}],lose:[]}},{id:"broken-bridge",name:"Broken Bridge",description:"Two bridges are all that hold the river. Dig in and hold out until the assault breaks.",map:_x,maxPlayerUnits:4,classPool:{allow:["knight","paladin","monk","blacksmith","mage","ranger","hunter","amazon"]},rounds:5,swift:2,objectives:{win:[{type:"survive"}],lose:[]}},{id:"the-long-march",name:"The Long March",description:"Fight across the flooded lowlands and seize the enemy base at the far end.",map:vx,maxPlayerUnits:4,classPool:{ban:["barbarian","necromancer","vampire","cannibal","ghoul"]},rounds:6,swift:4,objectives:{win:[{type:"reach",target:"enemyBase"}],lose:[]}},{id:"envoys-road",name:"Envoy's Road",description:"Guide the envoy up the ambushed road to the enemy base. If she falls, all is lost.",map:wx,maxPlayerUnits:3,classPool:{allow:["knight","paladin","monk","lancer","samurai","werewolf","berserker","amazon","gladiator"]},rounds:5,swift:3,objectives:{win:[{type:"reach",target:"enemyBase",unitTag:"envoy"}],lose:[{type:"protect",tag:"envoy"}]}},{id:"warlords-gate",name:"Warlord's Gate",description:"Storm the fortress. Slay the warlord and hold the ground before his gate.",map:bx,maxPlayerUnits:7,classPool:{allow:["knight","mage","monk","lancer","hunter","assassin","paladin","samurai","ranger","ninja","bandit","gladiator"]},rounds:7,swift:8,objectives:{win:[{type:"boss",tag:"boss"},{type:"hold"}],lose:[]}},{id:"sunken-keep",name:"Sunken Keep",description:"A moat rings the shrine. Break the garrison and hold the central dais.",map:Sx,maxPlayerUnits:4,classPool:{allow:["mage","witch","shaman","oracle","exorcist","alchemist","ranger","hunter","assassin","ninja","druid","fallen"]},rounds:6,swift:4,objectives:{win:[{type:"reach",tiles:[{x:9,y:0},{x:10,y:0},{x:11,y:0},{x:12,y:0},{x:13,y:0}]}],lose:[]}},{id:"final-vigil",name:"Final Vigil",description:"The seer must complete his rite. Hold the redoubt until it is done and keep him alive.",map:Mx,maxPlayerUnits:4,classPool:{allow:["knight","paladin","monk","blacksmith","berserker","barbarian","samurai","amazon","lancer"]},rounds:6,swift:4,objectives:{win:[{type:"survive"}],lose:[{type:"protect",tag:"seer"}]}},{id:"iron-throne",name:"The Iron Throne",description:"The last army guards the necromancer king. Destroy them all and end his reign.",map:Tx,maxPlayerUnits:8,classPool:{},rounds:11,swift:10,objectives:{win:[{type:"eliminate"},{type:"boss",tag:"boss"}],lose:[]}}];var Gh=class{constructor(t){this.byUnit=new Map,this.fallen={1:0,2:0},t.on("playingStarted",()=>{this.byUnit.clear(),this.fallen={1:0,2:0}}),t.on("unitDamaged",({attacker:e,victim:n,amount:s})=>{e&&e.player!==n.player&&(this._of(e).damage+=s)}),t.on("unitHealed",({healer:e,amount:n})=>{e&&(this._of(e).healing+=n)}),t.on("unitDied",({unit:e,killer:n})=>{this.fallen[e.player]+=1,n&&n.player!==e.player&&(this._of(n).kills+=1)})}_of(t){return this.byUnit.has(t.id)||this.byUnit.set(t.id,{damage:0,kills:0,healing:0}),this.byUnit.get(t.id)}for(t){return this.byUnit.get(t.id)??{damage:0,kills:0,healing:0}}best(t){let e=s=>{let r=this.for(s);return r.damage+r.healing+r.kills*10},n=[...t].sort((s,r)=>e(r)-e(s))[0];return n&&e(n)>0?n:null}};var uA=6,dA=.25;function Cx(i,t,e){let n=new Gh(t),s=()=>i.isHumanTurn()&&!e.controls(),r=()=>i.phase==="playing"?i.getActiveUnit():null,a=y=>y?Ln(i,y).map((m,p)=>({index:p,name:m.name,cost:m.cost||0,hpCost:m.hpCost||0,allIn:!!m.allIn,deadly:!!m.allIn||m.hpCost>=y.hp,paidBy:m.lender?.name??null,level:m.level||1,range:m.range||0,description:m.description||"",disabled:m.disabled,missing:m.missing,locked:m.missing==="level",target:m.target})):[],o=()=>{let{initiativeOrder:y,currentTurnIndex:m}=i,p=i.getActiveUnit();return[...y.slice(m),...y.slice(0,m)].map(_=>i.getUnitById(_)).filter(si).map(_=>({id:_.id,class:_.class,name:_.name,player:_.player,level:_.level,active:_===p,low:_.hp<=_.maxHp*dA}))},l=()=>{let y=r(),m=i.phase==="playing";St({phase:i.phase,gameMode:i.gameMode,currentPlayer:i.currentPlayer,turnCount:i.turnCount,maxTurns:i.settings.maxTurns,turnsLeft:m?i.settings.maxTurns-i.turnCount:null,round:i.round,roundsLeft:m?i.roundsLeft():null,turnOrder:m?o():[],isHumanTurn:m&&s(),canUndo:m&&s()&&!!i.lastMove,rallies:m?e.views():[],rallying:m&&e.controls(),selectedUnit:Ia(y),availableSkills:a(y),story:i.story&&{stageId:i.story.stageId,stageIndex:i.story.stageIndex,name:ki(i.story.stageId)?.name,objectives:$0(i)},actionState:{attackMode:!1,skillMode:!1,choosingFacing:!1,targets:0,hasMoved:i.hasMoved,hasAttacked:i.hasAttacked}})},c=()=>{let y=i.draft;if(!y){St({draft:null});return}let m=kn(i),p=_=>i.units.filter(x=>x.player===_).map(x=>x.class);St({phase:"draft",gameMode:i.gameMode,currentPlayer:m,draft:{player:m,pickCount:fl(i),pendingClassKey:y.pendingClassKey||null,availableClasses:y.availableClasses?Array.from(y.availableClasses):[],teams:{1:p(1),2:p(2)},drafts:{1:y.order.includes(1),2:y.order.includes(2)},yours:{1:i.isLocalHuman(1),2:i.isLocalHuman(2)},picksPerPlayer:i.settings.draftPicksPerPlayer,isHumanTurn:i.isLocalHuman(m)}})};for(let y of["playingStarted","turnChanged","afterEndTurn","actionResolved","initiativeChanged","unitDied","unitDowned","unitTransformed","controlPassed","rallyChanged"])t.on(y,l);t.on("unitMoved",()=>{i.story&&l()}),t.on("unitStatsChanged",({unit:y})=>{let m=r();y===m?St({selectedUnit:Ia(m),availableSkills:a(m)}):y.id===et.value.previewUnit?.id&&h(y)}),t.on("selectionChanged",({unit:y,mode:m,targets:p})=>{St({selectedUnit:Ia(y||r()),availableSkills:a(y||r()),skillsOpen:!1,actionState:{...et.value.actionState,attackMode:m==="attack",skillMode:m==="skill",choosingFacing:m==="facing",targets:p??0}})});let h=y=>St({previewUnit:y&&{...Ia(y),skills:a(y)}});t.on("previewUnit",({unit:y})=>{(y?.id??null)!==(et.value.previewUnit?.id??null)&&h(y)});for(let y of["unitDied","unitDowned"])t.on(y,({unit:m})=>{m.id===et.value.previewUnit?.id&&h(null)});t.on("actionPreview",({preview:y})=>St({actionPreview:y}));let u=null,d=()=>{let y=s()?i.currentPlayer:0;if(y&&y!==u){let m=i.gameMode==="pvp"?`Player ${y}\u2019s turn`:"Your turn";St({banner:{text:m,player:i.currentPlayer,id:i.turnCount}})}u=y};t.on("playingStarted",()=>{u=null,d()}),t.on("turnChanged",d),t.on("rallyDone",({player:y})=>{St({banner:{text:"Everyone has gathered",player:y,id:`rally-${i.turnCount}`}}),f("Everyone in the rally has gathered.")}),t.on("timeUp",({player:y,missed:m})=>{let p=i.isLocalHuman(y),_=m?`Time\u2019s up: missed ${m} of ${Ko}`:"Time\u2019s up";p&&St({banner:{text:_,player:y,id:`time up, ${i.turnId()}`}}),f(p?`${_}.`:"Your opponent ran out of time.")});let f=y=>St({log:[...et.value.log,{id:performance.now()+Math.random(),text:y}].slice(-uA)});t.on("turnChanged",({unit:y})=>{if(!y)return;let m=i.isHumanTurn()?e.controls()?"Rally":"Your turn":"Enemy turn";f(`Round ${i.round}. ${m}: ${y.name}, ${y.hp} of ${y.maxHp} HP.`)}),t.on("unitDamaged",({victim:y,amount:m})=>f(`${y.name} takes ${m} damage. ${y.hp} HP left.`)),t.on("unitHealed",({target:y,amount:m})=>{m>0&&f(`${y.name} recovers ${m} HP.`)}),t.on("unitDied",({unit:y})=>f(`${y.name} is defeated.`)),t.on("unitDowned",({unit:y})=>f(`${y.name} is down, but will get up again.`)),t.on("controlPassed",({unit:y})=>f(`${y.name} acts now.`)),t.on("levelUp",({unit:y})=>f(`${y.name} reaches level ${y.level}.`)),t.on("floatingText",({kind:y,gx:m,gy:p})=>{let _=y==="miss"&&i.getUnitAtTile(m,p);_&&f(`The attack misses ${_.name}.`)}),t.on("draftStarted",()=>{St({banner:null,log:[],skipping:!1,danger:!1,actionPreview:null,previewUnit:null}),c()}),t.on("draftPickChosen",c),t.on("draftTurnChanged",c),t.on("unitPlaced",c),t.on("draftComplete",()=>St({draft:null}));let g=y=>({id:y.id,class:y.class,name:y.name,level:y.level,player:y.player,hp:Math.max(0,y.hp),maxHp:y.maxHp,...n.for(y)});t.on("gameOver",({winner:y,title:m,classRecord:p,outcome:_,stageId:x})=>{let{units:w}=i,C=n.best(y!=null?w.filter(F=>F.player===y):w),E=null,A=null;if(x){let F=ki(x),v=et.value.stars[x]||[],T=_==="win"?mx(F,i,n.fallen):[],B=T.length?ox(x,T):et.value.stars;if(St({stars:B}),A={stageId:x,kept:B[x]||[],fresh:T.filter(q=>!v.includes(q))},_==="win"){let q=pa(x);ux(q),E=Rn[q+1]?q+1:null}}f(m||"The battle is over."),St({phase:"gameover",actionPreview:null,previewUnit:null,banner:null,skipping:!1,gameOver:{winner:y,title:m||(y?`Player ${y} wins!`:"Draw"),rounds:i.round,best:C&&g(C),teams:[1,2].map(F=>({player:F,units:w.filter(v=>v.player===F).map(g)})),stars:A,classRecord:p||null,outcome:_||null,stageId:x||null,nextStageIndex:E}})})}var z={startMatch:i=>{},toModeSelect:()=>{},openStorySelect:()=>{},setStoryDifficulty:i=>{},startStage:i=>{},retryStage:()=>{},nextStage:()=>{},watchScenes:i=>{},nextLine:()=>{},skipCutscene:()=>{},draftPick:i=>{},attack:()=>{},skill:i=>{},openSkills:()=>{},confirmAction:()=>{},undoMove:()=>{},endTurn:()=>{},confirmFacing:()=>{},cancel:()=>{},planRally:()=>{},startRally:()=>{},toggleRallyUnit:(i,t)=>{},stopRally:i=>{},toggleDanger:()=>{},followUnit:(i,t)=>{},previewDamage:(i,t)=>{},openMenu:()=>{},closeMenu:()=>{},restart:()=>{},quit:()=>{},setPreference:(i,t)=>{},toggleMusic:()=>{},cycleSpeed:()=>{},skipTurn:()=>{},playSound:i=>{},onlineStart:i=>{},onlineHost:i=>{},onlineHostConnect:i=>{},onlineJoin:(i,t)=>{},onlineCancel:()=>{},openEditor:()=>{},closeEditor:()=>{},editorSetTool:i=>{},editorSetTileType:i=>{},editorSetHeight:i=>{},editorSetUnitPlayer:i=>{},editorSetUnitClass:i=>{},editorSetUnitLevel:i=>{},editorSetUnitFacing:i=>{},editorSetName:i=>{},editorResize:(i,t)=>{},editorNew:()=>{},editorSave:()=>{},editorLoad:i=>{},editorError:i=>{}};var Px={paladin:.623,exorcist:.586,knight:.579,berserker:.576,blacksmith:.569,werewolf:.562,demon:.547,mage:.519,gladiator:.514,druid:.51,oracle:.507,fallen:.504,samurai:.501,bandit:.485,ranger:.481,ghoul:.48,cannibal:.476,alchemist:.475,treant:.474,monk:.473,hunter:.47,vampire:.47,shaman:.469,ninja:.463,witch:.462,barbarian:.455,lancer:.452,necromancer:.451,amazon:.438,assassin:.433};var Ix=[{value:"auto",label:"Match difficulty"},{value:"strongest",label:"Strongest (best win rates)"},{value:"balanced",label:"Balanced (lineup mix)"},{value:"tanky",label:"Tanky (HP + VIT)"},{value:"aggressive",label:"Aggressive (STR + AGI)"},{value:"scout",label:"Scout (high AGI)"},{value:"ranged",label:"Ranged (DEX + range)"},{value:"caster",label:"Caster (INT + MP)"},{value:"random",label:"Random"},{value:"custom",label:"Custom order"}];function Do(i){let t=e=>Px[e]??.5;return[...i].sort((e,n)=>t(n)-t(e))}var Lx=Do($e),yp={tanky:["hp","vit"],aggressive:["str","agi"],scout:["agi","dex"],ranged:["range","dex"],caster:["int","mp"]},Uo={tank:2,melee:2,support:1,ranged:1,caster:1},ga={tank:{name:"Tank",hint:"Tough front line"},melee:{name:"Fighter",hint:"Fast, hard-hitting at close range"},support:{name:"Support",hint:"Heals and strengthens allies"},ranged:{name:"Ranged",hint:"Attacks from a distance"},caster:{name:"Caster",hint:"Powerful skills, fragile body"}};function kx(i){let t=Math.max(1,i),e=Object.keys(Uo),n=e.reduce((l,c)=>l+(Uo[c]??0),0),s={},r=0;for(let l of e){let c=Math.floor(t*(Uo[l]??0)/n);s[l]=c,r+=c}let a=t-r,o=[...e].sort((l,c)=>s[l]!==s[c]?s[l]-s[c]:(Uo[c]??0)-(Uo[l]??0));for(let l=0;a>0&&l<o.length;l++)s[o[l]]++,a--;return s}var fA={attack:Ie`<path d="M5 19l3-3M6.5 14.5l3 3M9 15 19 5V4h-1L8 14z"/>`,skill:Ie`<path d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>`,rally:Ie`<path d="M6 21V3.5M6 4.5h12l-3.2 4 3.2 4H6"/>`,goals:Ie`<path d="m4 6.8 1.7 1.7L9 5.2M12.5 7H20M4 13.8l1.7 1.7L9 12.2M12.5 14H20M12.5 19.5H17"/>`,check:Ie`<path d="m5 12.5 4.5 4.5L19 7.5"/>`,end:Ie`<path d="M7 4h10M7 20h10M8 4c0 5 8 5 8 8s-8 3-8 8M16 4c0 5-8 5-8 8s8 3 8 8"/>`,undo:Ie`<path d="M8 5 4 9l4 4M4 9h9.5a5 5 0 0 1 0 10H11"/>`,danger:Ie`<path d="M12 4 21 20H3zM12 10v4.5M12 17.2v.3"/>`,menu:Ie`<path d="M5 7h14M5 12h14M5 17h14"/>`,skip:Ie`<path d="m5 6 7 6-7 6zM12 6l7 6-7 6z"/>`,lock:Ie`<path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>`,star:Ie`<path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8z"/>`,tank:Ie`<path d="m12 3 7 2.6v5.6c0 4.4-3 7.8-7 9.8-4-2-7-5.4-7-9.8V5.6z"/>`,melee:Ie`<path d="M5 19l3-3M6.5 14.5l3 3M9 15 19 5V4h-1L8 14z"/>`,support:Ie`<path d="M12 5v14M5 12h14"/>`,ranged:Ie`<path d="M6 4c8 1 13 6 14 14M6 4l14 14M4 20 15 9M4 16v4h4"/>`,caster:Ie`<path d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>`,story:Ie`<path d="M5 5.5c3-1 5-1 7 .5 2-1.5 4-1.5 7-.5V19c-3-1-5-1-7 .5-2-1.5-4-1.5-7-.5zM12 6v13.5"/>`,pvp:Ie`<path d="M4 4l11 11M4 4v3l9 9M20 4 9 15M20 4v3l-9 9M6 14l4 4M18 14l-4 4M4 20l3-3M20 20l-3-3"/>`,pvcpu:Ie`<path d="m12 3 7 2.6v5.6c0 4.4-3 7.8-7 9.8-4-2-7-5.4-7-9.8V5.6zM9 11l2.2 2.2L15.5 9"/>`,cvcpu:Ie`<path d="M2.5 12C5 7.5 8.3 5.5 12 5.5s7 2 9.5 6.5c-2.5 4.5-5.8 6.5-9.5 6.5S5 16.5 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>`,online:Ie`<path d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17"/>`};function ue(i,t=""){return k`<svg class="icon ${t}" viewBox="0 0 24 24" aria-hidden="true">${fA[i]}</svg>`}var Ux=[{id:"story",title:"Story",desc:"Ten stages with their own maps and goals.",start:"Open the story map"},{id:"pvcpu",title:"Player vs CPU",desc:"Draft an army and fight the computer.",start:"Start battle"},{id:"pvp",title:"Player vs Player",desc:"Two players on this device.",start:"Start battle"},{id:"online",title:"Online match",desc:"Play a friend over the internet.",start:"Connect"},{id:"cvcpu",title:"CPU vs CPU",desc:"Watch two armies fight.",start:"Start watching"}],pA=[{value:"long",label:"Normal"},{value:"short",label:"Small"}],xp=class extends jt(Ut){createRenderRoot(){return this}constructor(){super(),this.mode="story",this.form={mapMode:"long",numUnits:de.draftPicksPerPlayer,aiDifficulty:ti,aiDraftPreference:"auto",numGames:1,moveDurationMs:de.moveDurationMs,gridW:de.gridW,gridH:de.gridH,centerPlazaRadius:de.centerPlazaRadius,maxTurns:de.maxTurns}}_setMode(t){this.mode=t,this.requestUpdate()}_upd(t,e){this.form={...this.form,[t]:e},t==="numUnits"&&(this.form.maxTurns=Ea(e)),this.requestUpdate()}_play(){if(this.mode==="story"){z.openStorySelect();return}let t={mode:this.mode,...this.form};this.mode==="online"?z.onlineStart(t):z.startMatch(t)}_number(t,e,{min:n=1,max:s=999,step:r=1}={}){return k`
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
      ${t?"":this._segments("mapMode","Map size",pA)}
      ${t?this._segments("aiDifficulty","AI difficulty",lr):""}
      ${this._number("numUnits","Units per army",{max:12})}
      ${t?this._select("aiDraftPreference","How the AI drafts",Ix):""}
      ${this.mode==="cvcpu"?this._number("numGames","Matches to play"):""}
      ${Aa?k`
        <details>
          <summary>Developer settings</summary>
          ${this._number("moveDurationMs","Walk time per tile (ms)",{min:0,max:5e3,step:50})}
          ${this._number("gridW","Grid width",{min:5,max:50})}
          ${this._number("gridH","Grid height",{min:5,max:50})}
          ${this._number("centerPlazaRadius","Center size",{min:.1,max:.9,step:.01})}
          ${this._number("maxTurns","Unit turns before time runs out",{min:10})}
        </details>`:""}`}render(){if(et.value.screen!=="mode-select")return k``;let t=Ux.find(e=>e.id===this.mode);return k`
      <main id="mode-select">
        <h1 class="title">Tactics</h1>
        <div class="mode-body">
          <ul class="mode-list" aria-label="Game mode">
            ${Ux.map(e=>k`
              <li><button type="button" class="panel mode-card ${e.id===this.mode?"on":""}" aria-pressed=${e.id===this.mode}
                @click=${()=>this._setMode(e.id)}>
                ${ue(e.id)}<span><strong>${e.title}</strong><small>${e.desc}</small></span>
              </button></li>`)}
          </ul>
          <section class="panel mode-setup" aria-label="${t.title} setup">
            <h2 class="title">${t.title}</h2>
            <div class="mode-fields">${this._settings()}</div>
            <button type="button" class="btn btn-gold mode-start" @click=${()=>this._play()}>${t.start}</button>
          </section>
        </div>
        <footer>
          <button type="button" class="link-btn" @click=${()=>z.openEditor()}>Open the map maker</button>
          <button type="button" class="link-btn" @click=${()=>z.toggleMusic()}>
            Turn music ${et.value.preferences.musicVolume>0?"off":"on"}</button>
          <a href=${Gn("sprites/CREDITS.txt")} target="_blank" rel="noopener">Sprite art by the Liberated Pixel Cup artists</a>
        </footer>
      </main>`}};customElements.define("mode-select-screen",xp);var Vh={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},ya=i=>(...t)=>({_$litDirective$:i,values:t}),ps=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,n){this._$Ct=t,this._$AM=e,this._$Ci=n}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var{I:mA}=ex,Dx=i=>i;var Ox=()=>document.createComment(""),xa=(i,t,e)=>{let n=i._$AA.parentNode,s=t===void 0?i._$AB:t._$AA;if(e===void 0){let r=n.insertBefore(Ox(),s),a=n.insertBefore(Ox(),s);e=new mA(r,a,i,i.options)}else{let r=e._$AB.nextSibling,a=e._$AM,o=a!==i;if(o){let l;e._$AQ?.(i),e._$AM=i,e._$AP!==void 0&&(l=i._$AU)!==a._$AU&&e._$AP(l)}if(r!==s||o){let l=e._$AA;for(;l!==r;){let c=Dx(l).nextSibling;Dx(n).insertBefore(l,s),l=c}}}return e},ms=(i,t,e=i)=>(i._$AI(t,e),i),gA={},$h=(i,t=gA)=>i._$AH=t,Nx=i=>i._$AH,Wh=i=>{i._$AR(),i._$AA.remove()};var Cn=ya(class extends ps{constructor(){super(...arguments),this.key=pe}render(i,t){return this.key=i,t}update(i,[t,e]){return t!==this.key&&($h(i),this.key=t),e}});var Fx=(i,t,e)=>{let n=new Map;for(let s=t;s<=e;s++)n.set(i[s],s);return n},Xh=ya(class extends ps{constructor(i){if(super(i),i.type!==Vh.CHILD)throw Error("repeat() can only be used in text expressions")}dt(i,t,e){let n;e===void 0?e=t:t!==void 0&&(n=t);let s=[],r=[],a=0;for(let o of i)s[a]=n?n(o,a):a,r[a]=e(o,a),a++;return{values:r,keys:s}}render(i,t,e){return this.dt(i,t,e).values}update(i,[t,e,n]){let s=Nx(i),{values:r,keys:a}=this.dt(t,e,n);if(!Array.isArray(s))return this.ut=a,r;let o=this.ut??=[],l=[],c,h,u=0,d=s.length-1,f=0,g=r.length-1;for(;u<=d&&f<=g;)if(s[u]===null)u++;else if(s[d]===null)d--;else if(o[u]===a[f])l[f]=ms(s[u],r[f]),u++,f++;else if(o[d]===a[g])l[g]=ms(s[d],r[g]),d--,g--;else if(o[u]===a[g])l[g]=ms(s[u],r[g]),xa(i,l[g+1],s[u]),u++,g--;else if(o[d]===a[f])l[f]=ms(s[d],r[f]),xa(i,s[u],s[d]),d--,f++;else if(c===void 0&&(c=Fx(a,f,g),h=Fx(o,u,d)),c.has(o[u]))if(c.has(o[d])){let y=h.get(a[f]),m=y!==void 0?s[y]:null;if(m===null){let p=xa(i,s[u]);ms(p,r[f]),l[f]=p}else l[f]=ms(m,r[f]),xa(i,s[u],m),s[y]=null;f++}else Wh(s[d]),d--;else Wh(s[u]),u++;for(;f<=g;){let y=xa(i,l[g+1]);ms(y,r[f]),l[f++]=y}for(;u<=d;){let y=s[u++];y!==null&&Wh(y)}return this.ut=a,$h(i,l),jn}});function _a({cutscene:i}){return!!i&&!i.leaving}function qh(i){return i?.objectives?.length?i.objectives:[{text:"Defeat every enemy"},{text:"Or hold the center when the rounds run out"}]}var Bx=window.matchMedia("(prefers-reduced-motion: reduce)"),Kh="cubic-bezier(0.2, 1.35, 0.4, 1)",yA="cubic-bezier(0.2, 0.8, 0.3, 1)";function rr(i,t,e){return!i||Bx.matches?null:i.animate(t,{duration:200,easing:yA,...e})}function gs(i,t={opacity:0,scale:.97}){if(!i||Bx.matches)return;let{left:e,top:n,width:s}=i.getBoundingClientRect(),r=i.cloneNode(!0);r.removeAttribute("id"),r.setAttribute("aria-hidden","true"),r.inert=!0,Object.assign(r.style,{position:"fixed",inset:"auto",left:`${e}px`,top:`${n}px`,width:`${s}px`,margin:0,transform:"none",animation:"none",pointerEvents:"none"}),document.querySelector("app-root").appendChild(r),r.animate(t,{duration:130,easing:"ease-in",fill:"forwards"}).finished.finally(()=>r.remove())}function Hx(i,t){let e=new Map([...i()].map(n=>[t(n),n.getBoundingClientRect()]));return()=>{for(let n of i()){let s=e.get(t(n)),r=n.getBoundingClientRect();if(!r.width)continue;if(!s?.width){rr(n,[{opacity:0,scale:.6},{}],{duration:240,easing:Kh});continue}let a=s.left-r.left,o=s.top-r.top;Math.abs(a)+Math.abs(o)<1||rr(n,[{transformOrigin:"0 0",transform:`translate(${a}px, ${o}px) scale(${s.width/r.width})`},{transformOrigin:"0 0",transform:"none"}],{duration:340,easing:Kh})}}}var zx={knight:[.55,.26,.37],mage:[.51,.26,.33],monk:[.51,.28,.4],ghoul:[.49,.3,.41],lancer:[.52,.27,.34],hunter:[.47,.25,.36],assassin:[.5,.28,.46],berserker:[.5,.25,.36],witch:[.51,.28,.38],ninja:[.48,.28,.4],samurai:[.51,.28,.42],werewolf:[.5,.28,.4],paladin:[.54,.21,.4],exorcist:[.5,.28,.37],bandit:[.52,.22,.42],ranger:[.5,.24,.35],blacksmith:[.5,.24,.42],alchemist:[.51,.24,.34],vampire:[.52,.29,.34],necromancer:[.51,.24,.38],barbarian:[.5,.29,.4],cannibal:[.5,.35,.48],shaman:[.5,.28,.4],oracle:[.51,.2,.37],amazon:[.51,.3,.37],gladiator:[.5,.28,.4],druid:[.5,.29,.42],demon:[.49,.37,.39],fallen:[.49,.31,.35],treant:[.51,.49,.52]};var xA=i=>{i.target.style.visibility="hidden"},_A=i=>{i.target.style.visibility=""};function Ve(i,t=""){let e=zx[i],n=e?`--cx:${e[0]};--cy:${e[1]};--head:${e[2]}`:pe,s=(ne[i]?.name||"").charAt(0);return k`
    <span class="class-portrait ${t}" data-initial=${s}>
      ${i?k`<img class=${e?"framed":""} style=${n} src=${Gn(`portraits/${i}.webp`)}
        alt="" @error=${xA} @load=${_A} />`:""}
    </span>`}function Gx({player:i,units:t}){let e=n=>n.arrived?", arrived":"";return k`
    <div class="rally-units" role="group" aria-label="Units in the rally">
      ${t.map(n=>k`
        <button type="button" class="rally-unit player-${i} ${n.arrived?"arrived":""}" aria-pressed=${n.joined}
          aria-label="${n.name}${e(n)}" title=${n.name} @click=${()=>z.toggleRallyUnit(i,n.id)}>
          ${Ve(n.class)}<span class="rally-check">${ue("check")}</span>
        </button>`)}
    </div>`}var vp=i=>i.units.filter(t=>t.joined).length,vA=i=>i===1?"1 unit":`${i} units`;function Vx(i){let t=vp(i),e=t?i.spot?`${vA(t)} will gather at the flag.`:"Now pick a spot on the board.":"Choose at least one unit.";return k`
    <section class="panel rally-plan" aria-label="Plan a rally">
      <p>Choose who joins. <strong role="status">${e}</strong></p>
      ${Gx(i)}
    </section>`}function $x(i){return k`
    <button type="button" class="btn action" @click=${()=>z.cancel()}>Cancel</button>
    <button type="button" class="btn btn-gold action" ?disabled=${!i.spot||!vp(i)} @click=${()=>z.startRally()}>
      ${ue("rally")}<span>${i.started?"Update":"Start"}<span class="wide"> rally</span></span>
    </button>`}function Wx(i,t,e){let n=i.units.filter(r=>r.arrived).length,s=vp(i);return k`
    <section class="panel rally-status" aria-label="Rally">
      <header>
        <h2 class="title">Rally <small>${n} of ${s} arrived</small></h2>
        <button type="button" class="rally-toggle" aria-expanded=${t} aria-label="Rally, ${n} of ${s} arrived. Units" @click=${e}>
          ${ue("rally")}${n}/${s}
        </button>
        <button type="button" class="btn" @click=${()=>z.stopRally(i.player)}>Stop</button>
      </header>
      <div class="rally-more ${t?"open":""}">
        ${Gx(i)}
        <p>Changes apply from each unit’s next turn.</p>
      </div>
    </section>`}function va(i,t,e,n){return k`
    <span class="meter-label">${i}</span>
    <span class="meter meter-${t}"><i style="transform:scaleX(${n?Math.max(0,e)/n:0})"></i></span>
    <span class="meter-value">${Cn(e,k`<b class="bump">${e}</b>`)}/${n}</span>`}function Yh(i){let t=n=>({name:s,detail:r})=>k`<li class="chip chip-${n}">${s}${r?k` <small>${r}</small>`:""}</li>`,e=[...(i.buffs??[]).map(t("good")),...(i.debuffs??[]).map(t("bad"))];return e.length?k`<ul class="chips">${e}</ul>`:""}function ys(i){return k`<span class="crest player-${i}" aria-hidden="true"></span>`}var wA=10,wp=class extends jt(Ut){createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this._beat=setInterval(()=>{et.value.clock&&this.requestUpdate()},250)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._beat)}render(){let{clock:t}=et.value;if(!t)return k``;let e=Math.max(0,Math.ceil((t.endsAt-Date.now())/1e3));return k`
      <p class="turn-timer ${t.mine?e<=wA?"low":"":"theirs"}" role="timer" aria-label="${e} seconds left">
        ${ue("end")}<span>${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}</span>
      </p>`}};customElements.define("turn-timer",wp);var bA=3,bp=class extends jt(Ut){static properties={_open:{state:!0}};createRenderRoot(){return this}constructor(){super(),this._open=null,window.addEventListener("pointerdown",t=>{this._open&&!t.target.closest?.(".hud-left")&&(this._open=null)})}_toggle(t){this._open=this._open===t?null:t}willUpdate(){let t=et.value,e=t.turnOrder.map(s=>s.id).join(),n=e!==this._lastOrder&&!!this._lastOrder&&!t.skipping;this._lastOrder=e,this._slide=n?Hx(()=>this.querySelectorAll(".order-unit"),s=>s.dataset.id):null}updated(){this._slide?.(),this._slide=null;let{round:t,phase:e}=et.value;e==="playing"&&this._lastRound&&t>this._lastRound&&rr(this.querySelector(".hud-round strong"),[{scale:1.35},{}],{duration:420,easing:Kh}),this._lastRound=e==="playing"?t:null}_goals(t){let e=qh(t.story),n=this._open==="goals";return k`
      <button type="button" class="panel round-btn goals-btn ${e.some(s=>s.danger)?"warning":""}" aria-label="Goals"
        aria-expanded=${n} @click=${()=>this._toggle("goals")}>${ue("goals")}</button>
      <section class="panel hud-goals ${n?"open":""}" aria-label="Goals">
        <h2 class="title">${t.story?.name??"Battle"}</h2>
        <ul>
          ${e.map(s=>k`<li class="${s.done?"done":""} ${s.danger?"warning":""}">${s.text}</li>`)}
        </ul>
      </section>`}_order(t){let e=t.roundsLeft;return k`
      <section class="panel hud-order" aria-label="Turn order">
        <ol>
          ${Xh(t.turnOrder,n=>n.id,n=>k`
            <li data-id=${n.id} class="order-unit player-${n.player} ${n.active?"now":""} ${n.low?"low":""}"
              aria-label="${n.name}, ${n.player===1?"blue":"red"}${n.active?", acting now":""}">
              ${Ve(n.class)}${ys(n.player)}
            </li>`)}
        </ol>
        <p class="hud-round ${e<=bA?"ending":""}">
          <strong>Round ${t.round}</strong>
          <span>${e===1?k`Last<span class="wide"> round</span>`:k`${e} <span class="wide">rounds </span>left`}</span>
        </p>
        <turn-timer></turn-timer>
      </section>`}render(){let t=et.value;if(t.screen!=="game"||t.phase==="gameover"||_a(t))return k``;let e=t.phase==="playing",{speed:n}=t.preferences;return k`
      <div id="hud">
        ${e?k`
          <div class="hud-left">
            ${this._goals(t)}
            ${t.rallies.filter(s=>!s.planning).map(s=>Wx(s,this._open===`rally-${s.player}`,()=>this._toggle(`rally-${s.player}`)))}
          </div>
          ${this._order(t)}`:""}
        <div class="hud-buttons">
          ${e?k`
            <button type="button" class="panel round-btn" aria-label="Game speed ${n}×. Press to change." title="Game speed (F)"
              @click=${()=>z.cycleSpeed()}>${Cn(n,k`<span class="speed pop">${n}×</span>`)}</button>`:""}
          <button type="button" class="panel round-btn" aria-label="Menu" title="Menu (Esc)"
            @click=${()=>z.openMenu()}>${ue("menu")}</button>
        </div>
      </div>`}};customElements.define("hud-bar",bp);var Oo=class extends ps{constructor(t){if(super(t),this.it=pe,t.type!==Vh.CHILD)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(t){if(t===pe||t==null)return this._t=void 0,this.it=t;if(t===jn)return t;if(typeof t!="string")throw Error(this.constructor.directiveName+"() called with a non-string value");if(t===this.it)return this._t;this.it=t;let e=[t];return e.raw=e,this._t={_$litType$:this.constructor.resultType,strings:e,values:[]}}};Oo.directiveName="unsafeHTML",Oo.resultType=1;var Zh=ya(Oo);var SA=["str","agi","vit","dex","luk","int"],MA=window.matchMedia("(max-height: 520px), (max-width: 900px)"),Jh=i=>k`<span class="wide">${i}</span>`,Sp=class extends jt(Ut){createRenderRoot(){return this}constructor(){super(),this._showStats=!MA.matches}willUpdate(){let t=et.value;(!t.skillsOpen||!t.isHumanTurn)&&gs(this.querySelector(".skill-list"),{opacity:0,translate:"0 8px"})}updated(){let t=et.value,e=t.phase==="playing"?t.selectedUnit?.id:null;e!=null&&this._unitId!=null&&e!==this._unitId&&!t.skipping&&(rr(this.querySelector(".unit-card-portrait"),[{opacity:0,translate:"-14px 0"},{}],{duration:240}),rr(this.querySelector(".unit-card-body"),[{opacity:0,translate:"-8px 0"},{}],{duration:240,delay:40,fill:"backwards"})),this._unitId=e}_toggleStats(){this._showStats=!this._showStats,this.requestUpdate()}_unitCard(t){return k`
      <section class="panel unit-card player-${t.player} level-${t.level}" aria-label="Active unit">
        ${Ve(t.class,"unit-card-portrait")}
        <div class="unit-card-body">
          <h2 class="title">${t.name} <small>${Jh("Level ")}<span class="narrow">Lv </span>${t.level}</small></h2>
          <div class="meters">
            ${va("HP",t.lowHp?"low":"hp",t.hp,t.maxHp)}
            ${va("MP","mp",t.mp,t.maxMp)}
          </div>
          ${Yh(t)}
          <button type="button" class="link-btn card-toggle" aria-label="Stats" aria-expanded=${this._showStats} @click=${()=>this._toggleStats()}>
            ${Jh(this._showStats?"Hide stats":"Show stats")}
          </button>
          ${this._showStats?k`
            <dl class="stats">
              ${SA.map(e=>k`<div><dt>${e.toUpperCase()}</dt><dd>${Zh(t.statsHtml[e])}</dd></div>`)}
              <div><dt>Range</dt><dd>${t.range??1}</dd></div>
            </dl>`:""}
        </div>
      </section>`}_skillNote(t){let e=Eo(t)+(t.paidBy?` from ${t.paidBy}`:"");switch(t.missing){case"level":return`Unlocks at level ${t.level}`;case"possession":return"For an ally under Possess";case"possessing":return"You already control an ally";case"fallen":return"Nobody has fallen yet";case"cost":return`Needs ${e}`;default:return e}}_skillList(t){return k`
      <div class="panel skill-list" id="skill-list" role="group" aria-label="Skills">
        ${t.map(e=>k`
          <button type="button" class="skill" ?disabled=${e.disabled} @click=${()=>z.skill(e.index)}>
            <span class="skill-name">${e.name}</span>
            <span class="skill-cost">${e.locked?ue("lock"):""}${this._skillNote(e)}</span>
            <span class="skill-text">${e.description}</span>
            ${e.deadly&&!e.disabled?k`<span class="skill-warning">Costs your last HP: this hero will die</span>`:""}
          </button>`)}
      </div>`}_action(t,e,n,s,{on:r=!1,disabled:a=!1,expanded:o}={}){return k`
      <button type="button" class="btn action ${r?"on":""}" ?disabled=${a} aria-pressed=${r}
        aria-expanded=${o??pe} aria-keyshortcuts=${n} @click=${s}>
        ${ue(t)}<span>${e}</span><kbd>${n}</kbd>
      </button>`}_actions(t){let{attackMode:e,skillMode:n,choosingFacing:s,hasAttacked:r}=t.actionState;return s?k`
        <p class="action-hint wide">Choose where to face, then confirm.</p>
        <button type="button" class="btn btn-gold action" @click=${()=>z.confirmFacing()}>Face this way</button>`:k`
      ${this._action("attack","Attack","1",()=>e?z.cancel():z.attack(),{on:e,disabled:r})}
      ${this._action("skill","Skill","2",()=>n?z.cancel():z.openSkills(),{on:n||t.skillsOpen,disabled:r||!t.availableSkills.length,expanded:t.skillsOpen})}
      ${this._action("rally","Rally","3",()=>z.planRally())}
      ${t.canUndo?this._action("undo",k`Undo${Jh(" move")}`,"Z",()=>z.undoMove()):""}
      ${this._action("end","End turn","E",()=>z.endTurn())}`}_waiting(t){let e=t.gameMode==="online";return k`
      <p class="action-hint ${e?"":"wide"}">${t.rallying?`${t.selectedUnit?.name} is on the way to the rally\u2026`:e?"Waiting for your opponent\u2026":t.selectedUnit?`${t.selectedUnit.name} is acting\u2026`:"Enemy turn"}</p>
      ${e?"":k`
        <button type="button" class="btn action" ?disabled=${t.skipping} @click=${()=>z.skipTurn()}>
          ${ue("skip")}<span>Skip${Jh(t.gameMode==="cvcpu"?" turn":" to my turn")}</span>
        </button>`}`}render(){let t=et.value;if(t.screen!=="game"||t.phase!=="playing")return k``;let e=t.selectedUnit,n=t.rallies.find(s=>s.planning);return k`
      <div id="turn-menu">
        ${e?this._unitCard(e):""}
        <div class="action-area">
          ${t.skillsOpen&&t.isHumanTurn?this._skillList(t.availableSkills):""}
          ${n?Vx(n):""}
          <section class="panel action-bar" aria-label="Actions">
            ${n?$x(n):t.isHumanTurn?this._actions(t):this._waiting(t)}
          </section>
        </div>
        <button type="button" class="panel danger-btn ${t.danger?"on":""}" aria-label="Enemy range" aria-pressed=${t.danger} aria-keyshortcuts="R"
          @click=${()=>z.toggleDanger()}>
          ${ue("danger")}<span>Enemy range</span><kbd>R</kbd>
        </button>
      </div>`}};customElements.define("turn-menu",Sp);var Mp=class extends jt(Ut){createRenderRoot(){return this}willUpdate(){et.value.actionPreview||gs(this.querySelector(".action-preview"))}updated(){let t=et.value.actionPreview;z.followUnit(t?.targetId??null,this.querySelector(".action-preview")),z.previewDamage(t?.targetId??null,t?.hpAfter)}_figure(t,e){return k`<div><strong>${t}</strong><span>${e}</span></div>`}render(){let t=et.value.actionPreview;return t?k`${Cn(`${t.targetId}:${t.title}`,k`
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
        <button type="button" class="btn btn-gold" @click=${()=>z.confirmAction()}>${t.verb}</button>
      </section>`)}`:k``}};customElements.define("action-preview",Mp);var TA=[["HP","hp"],["MP","mp"],["STR","str"],["AGI","agi"],["VIT","vit"],["DEX","dex"],["LUK","luk"],["INT","int"],["Range","range"]],Tp=class extends jt(Ut){createRenderRoot(){return this}constructor(){super(),this._selected=null,this._role=null}_set(t){Object.assign(this,t),this.requestUpdate()}_confirm(t){this._selected=null,z.draftPick(t)}_teamName(t,e){return t.gameMode==="pvp"||t.gameMode==="cvcpu"?e===1?"Blue army":"Red army":t.draft.yours[e]?"Your army":"Enemy army"}_team(t,e,n){let s=e.teams[n],r=e.drafts[n]?Math.max(0,e.picksPerPlayer-s.length):0,a=e.pendingClassKey&&e.player===n?e.pendingClassKey:null;return k`
      <section class="draft-team player-${n} ${e.player===n?"picking":""}" aria-label="${this._teamName(t,n)}">
        <h3>${ys(n)}${this._teamName(t,n)}</h3>
        <ul>
          ${s.map(o=>k`<li title=${ne[o].name} aria-label=${ne[o].name}>${Ve(o)}</li>`)}
          ${a?k`<li class="placing" aria-label="${ne[a].name}, being placed">${Ve(a)}</li>`:""}
          ${Array.from({length:r-(a?1:0)},()=>k`<li class="empty" aria-hidden="true"></li>`)}
        </ul>
      </section>`}_teams(t,e){return k`<div class="draft-teams">${this._team(t,e,1)}${this._team(t,e,2)}</div>`}_roleTag(t){let{role:e}=ne[t];return k`<span class="role role-${e}">${ue(e)}${ga[e].name}</span>`}_details(t,e){let n=ne[t];return k`
      <section class="draft-details" aria-live="polite" aria-label="${n.name} details">
        <header>
          ${Ve(t,"draft-details-portrait")}
          <div>
            <h2 class="title">${n.name}</h2>
            ${this._roleTag(t)}
            <p>${ga[n.role].hint}</p>
          </div>
        </header>
        <dl class="stats">${TA.map(([s,r])=>k`<div><dt>${s}</dt><dd>${n[r]}</dd></div>`)}</dl>
        <ul class="draft-skills">
          ${(Oi[t]||[]).map(s=>k`
            <li><strong>${s.name}</strong> <small>${Eo(s)}, level ${s.level}</small><span>${s.description}</span></li>`)}
        </ul>
        <button type="button" class="btn btn-gold" ?disabled=${!e.isHumanTurn} @click=${()=>this._confirm(t)}>Choose ${n.name}</button>
      </section>`}_picker(t,e){let n=Object.keys(ga).filter(l=>e.availableClasses.some(c=>ne[c].role===l)),s=n.includes(this._role)?this._role:null,r=e.availableClasses.filter(l=>!s||ne[l].role===s),a=e.availableClasses.includes(this._selected)?this._selected:r[0],o=e.isHumanTurn?`${t.gameMode==="pvp"?`${this._teamName(t,e.player)}: c`:"C"}hoose unit ${e.pickCount} of ${e.picksPerPlayer}`:"The enemy is choosing\u2026";return k`
      <main class="panel draft-panel ${e.isHumanTurn?"":"waiting"}">
        ${this._teams(t,e)}
        <div class="draft-head">
          <h1 class="title" aria-live="polite">${o}</h1>
          <turn-timer></turn-timer>
          <div class="segments" role="group" aria-label="Show">
            <button type="button" aria-pressed=${!s} @click=${()=>this._set({_role:null})}>All</button>
            ${n.map(l=>k`<button type="button" aria-pressed=${s===l} @click=${()=>this._set({_role:l,_selected:null})}>${ga[l].name}</button>`)}
          </div>
        </div>
        <div class="draft-body">
          <div class="draft-grid" role="group" aria-label="Classes">
            ${r.map(l=>k`
              <button type="button" class="draft-card ${l===a?"on":""}" aria-pressed=${l===a} ?disabled=${!e.isHumanTurn}
                @click=${()=>this._set({_selected:l})} @dblclick=${()=>e.isHumanTurn&&this._confirm(l)}>
                ${Ve(l)}
                <span class="draft-card-name">${ne[l].name}</span>
                <span class="draft-card-role" title=${ga[ne[l].role].name}>${ue(ne[l].role)}</span>
              </button>`)}
          </div>
          ${a?Cn(a,this._details(a,e)):""}
        </div>
      </main>`}_placement(t,e){let{name:n}=ne[e.pendingClassKey];return k`
      <section class="panel draft-placement">
        ${this._teams(t,e)}
        <p role="status">${e.isHumanTurn?k`Place <strong>${n}</strong> on one of the green tiles.`:k`The enemy is placing <strong>${n}</strong>…`}</p>
        <turn-timer></turn-timer>
      </section>`}render(){let t=et.value,e=t.draft;return t.screen!=="game"||t.phase!=="draft"||!e?k``:e.pendingClassKey?this._placement(t,e):this._picker(t,e)}};customElements.define("draft-panel",Tp);var EA=["str","agi","vit","dex","luk","int"],Ep=class extends jt(Ut){static properties={_fullFor:{state:!0}};createRenderRoot(){return this}willUpdate(){et.value.previewUnit||gs(this.querySelector(".unit-preview"),{opacity:0,translate:"14px 0"})}render(){let t=et.value,e=t.previewUnit;if(!e||t.screen!=="game"||t.phase!=="playing")return k``;let n=this._fullFor===e.id;return k`${Cn(e.id,k`
      <section class="panel unit-preview player-${e.player} ${n?"full":""}" aria-label="${e.name} details">
        <header>
          ${Ve(e.class,"unit-preview-portrait")}
          <div>
            <h2 class="title">${ys(e.player)}${e.name} <small><span class="wide">Level </span><span class="narrow">Lv </span>${e.level}</small></h2>
            <div class="meters">
              ${va("HP",e.lowHp?"low":"hp",e.hp,e.maxHp)}
              ${va("MP","mp",e.mp,e.maxMp)}
            </div>
          </div>
        </header>
        <button type="button" class="card-toggle" aria-label="Skill details" aria-expanded=${n} @click=${()=>{this._fullFor=n?null:e.id}}></button>
        ${Yh(e)}
        <dl class="stats">
          ${EA.map(s=>k`<div><dt>${s.toUpperCase()}</dt><dd>${Zh(e.statsHtml[s])}</dd></div>`)}
          <div><dt>Range</dt><dd>${e.range??1}</dd></div>
        </dl>
        <ul class="unit-preview-skills">
          ${e.skills.map(s=>k`
            <li class="${s.locked?"locked":""}">
              <strong>${s.name}</strong> ${s.locked?`(level ${s.level})`:""}
              <span>${s.description}</span>
            </li>`)}
        </ul>
      </section>`)}`}};customElements.define("unit-preview",Ep);var Ap=class extends jt(Ut){createRenderRoot(){return this}updated(){let t=et.value.banner?.id??null;t!=null&&t!==this._seen&&z.playSound("turn"),this._seen=t}render(){let{banner:t,phase:e,screen:n}=et.value;return!t||e==="gameover"||n!=="game"?k``:k`${Cn(t.id,k`
      <div class="turn-banner player-${t.player}" aria-hidden="true"><span>${t.text}</span></div>`)}`}};customElements.define("turn-banner",Ap);var AA=[{id:"move",when:i=>!i.actionState.hasMoved&&!i.actionState.targets,text:i=>`${i.selectedUnit.name} can walk to any blue tile. Pick one to move.`},{id:"attack",when:i=>!i.actionState.hasAttacked&&i.actionState.targets>0,text:()=>"The red tile marks an enemy in reach. Point at it to see what an attack would do, then press it."},{id:"undo",when:i=>i.canUndo,text:()=>"Changed your mind? Undo move works until this unit attacks or uses a skill."},{id:"range",when:i=>i.turnCount>6,text:()=>"Enemy range shows every tile the enemies could strike next. Stay out of it, or go in together."},{id:"level",when:i=>i.turnCount>10&&i.selectedUnit.level===1&&i.gameMode!=="story",text:()=>"End a turn on the sandstone tiles in the center to reach level 2, then on the enemy base for level 3."},{id:"angle",when:i=>i.turnCount>14,text:()=>"Hits from the side or from behind do more damage. Try to get around an enemy."}],Rp=class extends jt(Ut){createRenderRoot(){return this}_dismiss(t){gs(this.querySelector(".tip"),{opacity:0,translate:"0 10px"}),z.setPreference("seenTips",[...et.value.preferences.seenTips,t])}render(){let t=et.value,{tips:e,seenTips:n}=t.preferences,r=e&&t.screen==="game"&&t.phase==="playing"&&t.isHumanTurn&&t.selectedUnit&&!t.actionPreview&&!t.skillsOpen&&!t.actionState.choosingFacing&&!t.rallies.some(a=>a.planning)&&AA.find(a=>!n.includes(a.id)&&a.when(t));return r?k`${Cn(r.id,k`
      <aside class="panel tip" aria-label="Tip">
        <p>${r.text(t)}</p>
        <div>
          <button type="button" class="link-btn" @click=${()=>z.setPreference("tips",!1)}>Turn off tips</button>
          <button type="button" class="btn" @click=${()=>this._dismiss(r.id)}>Got it</button>
        </div>
      </aside>`)}`:k``}};customElements.define("game-tips",Rp);var Zx=[["Arrow keys","Move the cursor"],["Enter","Walk, attack or confirm"],["1","Attack"],["2","Skills"],["3","Rally units"],["Z","Undo move"],["E","End turn"],["R","Show enemy range"],["C","Back to the active unit"],["+ and \u2212","Zoom"],["Q and W","Rotate the board"],["F","Change game speed"],["Esc","Cancel, or open the menu"]],Xx={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]},qx=.82,Kx=120,Yx=60,jh=class{constructor({input:t,state:e,view:n,camera:s,actions:r,isPlaying:a,describe:o}){Object.assign(this,{input:t,state:e,view:n,camera:s,actions:r,isPlaying:a,describe:o}),this._point=new P,window.addEventListener("keydown",l=>this._onKey(l))}_onKey(t){if(t.ctrlKey||t.metaKey||t.altKey||!this.isPlaying())return;let e=document.activeElement;if(e?.closest?.("input, select, textarea, dialog"))return;let n=!!e?.closest?.("button, a");if(Xx[t.key])n&&e.blur(),this._step(...Xx[t.key]);else if((t.key==="Enter"||t.key===" ")&&!n)this._press();else if(!this._shortcut(t.key))return;t.preventDefault()}_shortcut(t){let{actions:e,camera:n}=this,s=this.state.phase==="playing"?this.state.getActiveUnit():null;switch(t.toLowerCase()){case"1":return e.attack(),this._toNearestTarget(),!0;case"2":return e.openSkills(),!0;case"3":return e.planRally(),!0;case"z":return e.undoMove(),!0;case"e":return e.endTurn(),!0;case"r":return e.toggleDanger(),!0;case"f":return e.cycleSpeed(),!0;case"c":return s&&(n.centerOn(s.x,s.y),this._moveTo(s.x,s.y)),!0;case"+":case"=":return n.zoom(-Kx),!0;case"-":return n.zoom(Kx),!0;case"q":return n.rotate(Yx,0),!0;case"w":return n.rotate(-Yx,0),!0;case"escape":return this.input.cancel()||e.openMenu(),!0;default:return!1}}_press(){this.input.mode==="facing"?this.input.confirmFacing():this.input.cursor&&this.input.activateTile(this.input.cursor.gx,this.input.cursor.gy)}_step(t,e){let n=this.view.camera.matrixWorld.elements,s=Math.abs(n[0])>=Math.abs(n[2])?[Math.sign(n[0]),0]:[0,Math.sign(n[2])],r=[-n[8],-n[10]],a=s[0]?[0,Math.sign(r[1])||1]:[Math.sign(r[0])||1,0],o=t*s[0]+e*a[0],l=t*s[1]+e*a[1],c=this.state.phase==="playing"?this.state.getActiveUnit():null;if(this.input.mode==="facing"&&c){this.input.turnToward(c.x+o,c.y+l);return}let h=this.input.cursor??this._start(c),{w:u,h:d}=this.state.world;this._moveTo(Math.min(u-1,Math.max(0,h.gx+o)),Math.min(d-1,Math.max(0,h.gy+l)))}_start(t){if(t)return{gx:t.x,gy:t.y};let[e]=this.state.draft?.placementTiles??[];return e??{gx:this.state.world.w>>1,gy:this.state.world.h>>1}}_toNearestTarget(){let t=this.state.getActiveUnit(),[e]=[...this.input.targets.values()].sort((n,s)=>Math.abs(n.x-t.x)+Math.abs(n.y-t.y)-Math.abs(s.x-t.x)-Math.abs(s.y-t.y));e&&this._moveTo(e.x,e.y)}_moveTo(t,e){this.input.pointAt({gx:t,gy:e}),this.describe({gx:t,gy:e});let n=this.view.worldPos(t,e,this._point).project(this.view.camera);(Math.abs(n.x)>qx||Math.abs(n.y)>qx)&&this.camera.centerOn(t,e)}};var RA=window.matchMedia("(hover: hover) and (pointer: fine)"),Cp=class extends jt(Ut){createRenderRoot(){return this}constructor(){super(),this._leaving=null}updated(){let t=this.querySelector("dialog"),e=et.value.menuOpen;e&&!t.open?(this._leaving=null,t.showModal()):!e&&t.open&&t.close()}_leave(t){if(this._leaving!==t){this._leaving=t,this.requestUpdate();return}this._leaving=null,z[t]()}render(){let t=et.value,e=t.preferences,n=t.gameMode==="online",s=r=>a=>z.setPreference(r,a.target.type==="checkbox"?a.target.checked:Number(a.target.value));return k`
      <dialog class="panel match-menu" aria-labelledby="match-menu-title" @close=${()=>z.closeMenu()}>
        <h2 class="title" id="match-menu-title">${n?"Menu":"Paused"}</h2>
        <div class="match-menu-actions">
          <button type="button" class="btn btn-gold" @click=${()=>z.closeMenu()}>Resume</button>
          ${n?"":k`
            <button type="button" class="btn" @click=${()=>this._leave("restart")}>${this._leaving==="restart"?"Restart now?":"Restart"}</button>`}
          <button type="button" class="btn btn-danger" @click=${()=>this._leave("quit")}>${this._leaving==="quit"?"Quit now?":"Quit battle"}</button>
        </div>
        <div class="match-menu-settings">
          <label for="pref-music">Music volume</label>
          <input id="pref-music" type="range" min="0" max="1" step="0.1" .value=${String(e.musicVolume)} @change=${s("musicVolume")} />
          <label for="pref-volume">Sound effects volume</label>
          <input id="pref-volume" type="range" min="0" max="1" step="0.1" .value=${String(e.volume)}
            @change=${r=>{s("volume")(r),z.playSound("select")}} />
          <span id="pref-speed">Game speed</span>
          <div class="segments" role="group" aria-labelledby="pref-speed">
            ${[1,2].map(r=>k`
              <button type="button" aria-pressed=${e.speed===r} @click=${()=>z.setPreference("speed",r)}>${r}×</button>`)}
          </div>
          <label for="pref-facing">Choose facing at the end of each turn</label>
          <input id="pref-facing" type="checkbox" .checked=${e.chooseFacing} @change=${s("chooseFacing")} />
          <label for="pref-tips">Show tips</label>
          <input id="pref-tips" type="checkbox" .checked=${e.tips} @change=${s("tips")} />
        </div>
        ${RA.matches?k`
          <details>
            <summary>Keyboard shortcuts</summary>
            <dl class="shortcuts">${Zx.map(([r,a])=>k`<div><dt>${r}</dt><dd>${a}</dd></div>`)}</dl>
          </details>`:""}
      </dialog>`}};customElements.define("match-menu",Cp);var Pp=class extends jt(Ut){createRenderRoot(){return this}render(){let{log:t,cursorText:e}=et.value;return k`
      <div class="sr-only" role="log" aria-label="Battle log">
        ${Xh(t,n=>n.id,n=>k`<p>${n.text}</p>`)}
      </div>
      <div class="sr-only" role="status">${e}</div>`}};customElements.define("game-announcer",Pp);function Qh(i,t,e=[]){return k`
    <span class="stars" role="img" aria-label="${t.length} of ${i.length} stars">
      ${i.map(({id:n},s)=>ue("star",`${t.includes(n)?"kept":""} ${e.includes(n)?`fresh fresh-${s}`:""}`))}
    </span>`}function tu(i,t,e=[]){return k`
    <ul class="star-goals">
      ${i.map(({id:n,label:s})=>k`
        <li class="${t.includes(n)?"kept":""}">${ue("star",t.includes(n)?"kept":"")}
          <span>${s}${e.includes(n)?k` <strong>New</strong>`:""}</span></li>`)}
    </ul>`}var Jx=[["battles","Battles"],["kills","Kills"],["deaths","Deaths"],["wins","Wins"],["losses","Losses"],["winRate","Win %"],["lossRate","Loss %"]],Ip=class extends jt(Ut){createRenderRoot(){return this}_best(t){let e=[[t.damage,"damage dealt"],[t.kills,t.kills===1?"defeat":"defeats"],[t.healing,"HP healed"]].filter(([n])=>n>0);return k`
      <section class="panel best-unit player-${t.player}" aria-label="Best unit">
        ${Ve(t.class,"best-unit-portrait")}
        <div>
          <p>Best unit</p>
          <h2 class="title">${t.name} <small>Level ${t.level}</small></h2>
          <ul class="figures">${e.map(([n,s])=>k`<li><strong>${n}</strong><span>${s}</span></li>`)}</ul>
        </div>
      </section>`}_team(t,{player:e,units:n}){return k`
      <table class="panel results player-${e}">
        <caption>${ys(e)}${e===1?"Blue army":"Red army"}${t.winner===e?k` <strong>Winner</strong>`:""}</caption>
        <thead><tr><th scope="col">Unit</th><th scope="col">HP</th><th scope="col">Damage</th><th scope="col">Defeats</th><th scope="col">Healing</th></tr></thead>
        <tbody>
          ${n.map(s=>k`
            <tr class="${s.hp>0?"":"fallen"}">
              <th scope="row">${Ve(s.class)}<span>${s.name}<small>Level ${s.level}</small></span></th>
              <td>${s.hp>0?`${s.hp}/${s.maxHp}`:"Fallen"}</td><td>${s.damage}</td><td>${s.kills}</td><td>${s.healing}</td>
            </tr>`)}
        </tbody>
      </table>`}_classRecord(t){return k`
      <details class="panel class-record">
        <summary>Class record</summary>
        <table>
          <thead><tr><th scope="col">Class</th>${Jx.map(([,e])=>k`<th scope="col">${e}</th>`)}</tr></thead>
          <tbody>${t.map(e=>k`<tr><th scope="row">${e.class}</th>${Jx.map(([n])=>k`<td>${e[n]}</td>`)}</tr>`)}</tbody>
        </table>
      </details>`}_buttons(t){let e=t.nextStageIndex!=null;return k`
      <nav class="game-over-actions" aria-label="What next">
        ${e?k`<button type="button" class="btn btn-gold" @click=${()=>z.nextStage()}>Next stage</button>`:""}
        ${et.value.gameMode!=="online"?k`<button type="button" class="btn ${e?"":"btn-gold"}" @click=${()=>z.restart()}>${t.outcome?"Try again":"Play again"}</button>`:""}
        ${t.outcome?k`<button type="button" class="btn" @click=${()=>z.openStorySelect()}>Story map</button>`:""}
        <button type="button" class="btn" @click=${()=>z.toModeSelect()}>Main menu</button>
      </nav>`}render(){let t=et.value.gameOver;if(!t||_a(et.value))return k``;let e=t.stars&&ki(t.stars.stageId),n=e&&ko(e);return k`
      <main id="game-over" class="${t.outcome?`story-${t.outcome}`:""}">
        <h1 class="title">${t.title}</h1>
        <p class="game-over-rounds">Decided in round ${t.rounds}</p>
        ${n?k`${Qh(n,t.stars.kept,t.stars.fresh)}`:""}
        <div class="game-over-top">
          ${t.best?this._best(t.best):""}
          ${n?k`<section class="panel star-panel" aria-label="Stage stars">${tu(n,t.stars.kept,t.stars.fresh)}</section>`:""}
        </div>
        ${this._buttons(t)}
        <div class="game-over-teams">${t.teams.map(s=>this._team(t,s))}</div>
        ${t.classRecord?this._classRecord(t.classRecord):""}
      </main>`}};customElements.define("game-over-screen",Ip);var Lp=class extends jt(Ut){createRenderRoot(){return this}render(){return et.value.battleStart?k`<div class="battle-start" role="status"><span class="title">Battle start</span>
      <ul>${qh(et.value.story).map(t=>k`<li>${t.text}</li>`)}</ul></div>`:k``}};customElements.define("battle-start",Lp);var CA=["700 1em Almendra","500 1em Outfit"];function jx(){let i=document.getElementById("game-styles");return i.media!=="print"?Promise.resolve():new Promise(t=>i.addEventListener("load",t,{once:!0}))}async function Qx(i){let t=Promise.allSettled([i,...CA.map(e=>document.fonts.load(e))]);await Promise.race([t,new Promise(e=>setTimeout(e,4e3))]),kp()}function kp(){let i=document.getElementById("loading");i?.addEventListener("transitionend",()=>i.remove(),{once:!0}),i?.classList.add("done")}var t_="game-frame",PA=600,e_=document.documentElement,n_=window.matchMedia("(hover: none) and (pointer: coarse)").matches,Up=typeof window.screen.orientation?.lock=="function",eu=n_&&!!document.fullscreenEnabled,wa=!1;function i_(){let{width:i,height:t}=window.screen;if(window.parent!==window||Up||!n_||Math.min(i,t)>=PA)return!1;let e=document.createElement("iframe"),n=new URL(window.location.href);return n.searchParams.set("framed",""),Object.assign(e,{id:t_,title:document.title,src:n.href}),e.addEventListener("load",kp),document.body.replaceChildren(e,...document.querySelectorAll("#loading")),!0}function s_(){let i=window.frameElement?.id===t_?window.frameElement:null,t=i&&window.parent.matchMedia("(orientation: portrait)"),e=()=>{let n=wa&&t.matches;i.classList.toggle("sideways",n),e_.classList.toggle("sideways",n)};t?.addEventListener("change",e),fi(()=>{let n=et.value.screen==="game";n!==wa&&(wa=n,i?e():wa?No():r_())})}async function No(){if(!(!eu||!wa)){try{document.fullscreenElement||await e_.requestFullscreen({navigationUI:"hide"})}catch{window.addEventListener("pointerup",No,{once:!0});return}wa?Up&&window.screen.orientation.lock("landscape").catch(()=>{}):r_()}}function r_(){window.removeEventListener("pointerup",No),document.fullscreenElement&&(Up&&window.screen.orientation.unlock(),document.exitFullscreen().catch(()=>{}))}var Dp=class extends jt(Ut){createRenderRoot(){return this}render(){return et.value.screen!=="game"?k``:k`
      <div id="rotate-overlay" role="status">
        <div class="rotate-overlay-icon" aria-hidden="true">↻</div>
        <p>${eu?"The board needs the wider screen.":"Turn your phone sideways. The board needs the wider screen."}</p>
        ${eu?k`<button type="button" class="btn btn-gold" @click=${No}>Play full screen</button>`:""}
      </div>
    `}};customElements.define("rotate-overlay",Dp);var Op=class extends jt(Ut){createRenderRoot(){return this}constructor(){super(),this._name="",this._reply="",this._offerIn=""}_upd(t,e){this[t]=e,this.requestUpdate()}async _copy(t){try{navigator.clipboard&&t&&await navigator.clipboard.writeText(t)}catch{}}render(){let t=et.value.online;if(!t)return k``;let e=t.view||"menu";return k`
      <div id="online-connect-overlay" class="online-connect-overlay">
        <div class="online-connect-inner">
          <h2 class="online-connect-title">Online Match</h2>
          ${t.error?k`<p class="online-error">${t.error}</p>`:""}
          ${this._renderView(t,e)}
        </div>
      </div>`}_renderView(t,e){return e==="hosting"?this._renderHosting(t):e==="joining"?this._renderJoining():e==="joined"?this._renderJoined(t):e==="lost"?this._renderLost():this._renderMenu()}_renderMenu(){return k`
      <label for="online-player-name">Your name</label>
      <input id="online-player-name" type="text" .value=${this._name}
        placeholder="Enter your name"
        @input=${t=>this._upd("_name",t.target.value)} />
      <div class="online-connect-actions">
        <button type="button" @click=${()=>z.onlineHost(this._name)}>Host game</button>
        <button type="button" @click=${()=>this._goJoin()}>Join game</button>
        <button type="button" @click=${()=>z.onlineCancel()}>Cancel</button>
      </div>`}_goJoin(){et.value={...et.value,online:{view:"joining",error:""}}}_renderHosting(t){return k`
      <div class="online-section">
        <p class="online-instruction">1. Send this invite code to your opponent.</p>
        <textarea readonly .value=${t.offer||""}></textarea>
        <button type="button" @click=${()=>this._copy(t.offer)}>Copy invite code</button>
      </div>
      <div class="online-section">
        <p class="online-instruction">2. Paste their reply code and connect.</p>
        <textarea placeholder="Paste reply code here" .value=${this._reply}
          @input=${e=>this._upd("_reply",e.target.value)}></textarea>
        <button type="button" @click=${()=>z.onlineHostConnect(this._reply)}>Connect</button>
        ${t.waiting?k`<p class="online-waiting">Connecting…</p>`:""}
      </div>
      <div class="online-connect-actions">
        <button type="button" @click=${()=>z.onlineCancel()}>Cancel</button>
      </div>`}_renderJoining(){return k`
      <div class="online-section">
        <p class="online-instruction">Paste the invite code from the host.</p>
        <textarea placeholder="Paste invite code here" .value=${this._offerIn}
          @input=${t=>this._upd("_offerIn",t.target.value)}></textarea>
        <button type="button" @click=${()=>z.onlineJoin(this._offerIn,this._name)}>Generate reply code</button>
      </div>
      <div class="online-connect-actions">
        <button type="button" @click=${()=>z.onlineCancel()}>Cancel</button>
      </div>`}_renderJoined(t){return k`
      <div class="online-section" id="online-join-answer-section">
        <p class="online-instruction">Send this reply code back to the host.</p>
        <textarea readonly .value=${t.answer||""}></textarea>
        <button type="button" @click=${()=>this._copy(t.answer)}>Copy reply code</button>
        <p class="online-waiting">Waiting for the host to connect…</p>
      </div>
      <div class="online-connect-actions">
        <button type="button" @click=${()=>z.onlineCancel()}>Cancel</button>
      </div>`}_renderLost(){return k`
      <p class="online-instruction" role="alert">Your opponent left or lost their connection, so this match cannot go on.</p>
      <div class="online-connect-actions">
        <button type="button" @click=${()=>{z.onlineCancel(),z.quit()}}>Leave match</button>
      </div>`}};customElements.define("online-connect",Op);var IA=[{id:Q.GRASS,label:"Grass"},{id:Q.PATH,label:"Path"},{id:Q.TREE,label:"Tree"},{id:Q.WATER,label:"Water"},{id:Q.ROCK,label:"Rock"},{id:Q.BASE_BOTTOM,label:"Base P1"},{id:Q.BASE_TOP,label:"Base P2"},{id:Q.CENTER,label:"Center"}],LA=[{label:"North",glyph:"\u2191",facing:{dx:0,dy:-1}},{label:"East",glyph:"\u2192",facing:{dx:1,dy:0}},{label:"South",glyph:"\u2193",facing:{dx:0,dy:1}},{label:"West",glyph:"\u2190",facing:{dx:-1,dy:0}}];function kA(i){return`#${(i>>>0).toString(16).padStart(6,"0")}`}var Np=class extends jt(Ut){createRenderRoot(){return this}_ed(){return et.value.editor||{}}_download(){z.editorSave()}_onFile(t){let e=t.target.files&&t.target.files[0];if(t.target.value="",!e)return;let n=new FileReader;n.onload=()=>{try{let s=JSON.parse(String(n.result));z.editorLoad(s)}catch(s){z.editorError(s.message||"Failed to load map.")}},n.readAsText(e)}render(){if(et.value.screen!=="editor")return k``;let t=this._ed(),e=t.tool||"terrain",n=t.tileType!=null?t.tileType:Q.PATH,s=t.height!=null?t.height:1,r=t.unitPlayer||1,a=t.unitClass||"knight",o=t.unitLevel||1,l=t.unitFacing||(r===1?{dx:0,dy:-1}:{dx:0,dy:1}),c=t.w||35,h=t.h||25;return k`
      <aside id="map-editor-panel" aria-label="Map editor">
        <header class="me-header">
          <h2 class="me-title">Map Maker</h2>
          <button type="button" class="me-btn me-btn-ghost" @click=${()=>z.closeEditor()}>Back</button>
        </header>

        <div class="me-field">
          <label for="me-name">Map name</label>
          <input id="me-name" type="text" .value=${t.mapName||"Untitled"}
            @input=${u=>z.editorSetName(u.target.value)} />
        </div>

        <div class="me-row">
          <div class="me-field me-field-half">
            <label for="me-w">Width</label>
            <input id="me-w" type="number" min="5" max="50" .value=${String(c)}
              @change=${u=>z.editorResize(Number(u.target.value),h)} />
          </div>
          <div class="me-field me-field-half">
            <label for="me-h">Height</label>
            <input id="me-h" type="number" min="5" max="50" .value=${String(h)}
              @change=${u=>z.editorResize(c,Number(u.target.value))} />
          </div>
        </div>

        <section class="me-section">
          <h3 class="me-section-title">Terrain</h3>
          <div class="me-swatches" role="group" aria-label="Tile type">
            ${IA.map(u=>k`
              <button type="button"
                class="me-swatch ${e==="terrain"&&n===u.id?"selected":""}"
                title=${u.label}
                style="--swatch:${kA(r0[u.id])}"
                @click=${()=>z.editorSetTileType(u.id)}>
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
                  @click=${()=>z.editorSetHeight(u)}>${u}</button>
              `)}
            </div>
          </div>
        </section>

        <section class="me-section">
          <h3 class="me-section-title">Units</h3>
          <div class="me-team-row" role="group" aria-label="Team">
            <button type="button"
              class="me-btn me-team-btn ${e==="unit"&&r===1?"selected":""}"
              @click=${()=>z.editorSetUnitPlayer(1)}>Player 1</button>
            <button type="button"
              class="me-btn me-team-btn p2 ${e==="unit"&&r===2?"selected":""}"
              @click=${()=>z.editorSetUnitPlayer(2)}>Player 2</button>
          </div>
          <div class="me-field">
            <label for="me-class">Class</label>
            <select id="me-class"
              @change=${u=>z.editorSetUnitClass(u.target.value)}>
              ${$e.map(u=>k`
                <option value=${u} ?selected=${a===u}>${ne[u].name}</option>
              `)}
            </select>
          </div>
          <div class="me-field">
            <label>Level</label>
            <div class="me-height-row" role="group" aria-label="Unit level">
              ${[1,2,3].map(u=>k`
                <button type="button"
                  class="me-btn me-height-btn ${e==="unit"&&o===u?"selected":""}"
                  @click=${()=>z.editorSetUnitLevel(u)}>${u}</button>
              `)}
            </div>
          </div>
          <div class="me-field">
            <label>Facing</label>
            <div class="me-facing-grid" role="group" aria-label="Unit facing direction">
              ${LA.map(({label:u,glyph:d,facing:f})=>k`
                <button type="button"
                  class="me-btn me-facing-btn ${e==="unit"&&l.dx===f.dx&&l.dy===f.dy?"selected":""}"
                  title=${u}
                  aria-label=${u}
                  @click=${()=>z.editorSetUnitFacing(f)}>${d}</button>
              `)}
            </div>
          </div>
          <button type="button"
            class="me-btn me-btn-block ${e==="erase"?"selected":""}"
            @click=${()=>z.editorSetTool("erase")}>Erase unit</button>
          <p class="me-hint">${t.unitCount||0} unit(s) placed</p>
        </section>

        <section class="me-actions">
          <button type="button" class="me-btn me-btn-block" @click=${()=>z.editorNew()}>New</button>
          <button type="button" class="me-btn me-btn-block me-btn-primary" @click=${()=>this._download()}>Save JSON</button>
          <label class="me-btn me-btn-block me-file-btn">
            Load JSON
            <input type="file" accept="application/json,.json" hidden @change=${u=>this._onFile(u)} />
          </label>
        </section>

        ${t.error?k`<p class="me-error">${t.error}</p>`:""}
        <p class="me-hint">Click to paint. Drag to pan. Shift+drag to brush. Ctrl+drag to rotate. Scroll to zoom.</p>
      </aside>
    `}};customElements.define("map-editor",Np);var a_={w:48,h:27},nu=[{stage:"river-walk",at:[5.5,22.8]},{stage:"marsh-land",at:[16.5,23.2],via:[[10.4,23.4]]},{stage:"ashen-woods",at:[27,22.8],via:[[21.5,24]]},{stage:"broken-bridge",at:[36.6,22.4],via:[[32,23.6]]},{stage:"the-long-march",at:[43.2,14.6],via:[[41.5,22.5],[44.8,21],[45.2,17.6]]},{stage:"envoys-road",at:[31.8,14.8],via:[[38,14.6]]},{stage:"warlords-gate",at:[21.5,14.6],via:[[26.6,15.2]]},{stage:"sunken-keep",at:[9,14.6],via:[[15.2,15.6]]},{stage:"final-vigil",at:[20,6.2],via:[[14.8,12.8],[15,8.6]]},{stage:"iron-throne",at:[37,6.8],via:[[26,7.6],[31.5,6.4]]}];function UA(i,t=.25){let e=[i[0]];for(let n=0;n<i.length-1;n++){let s=i[n],r=i[n+1],a=i[n-1]??s,o=i[n+2]??r,l=Math.max(1,Math.ceil(Math.hypot(r[0]-s[0],r[1]-s[1])/t));for(let c=1;c<=l;c++){let h=c/l;e.push([0,1].map(u=>.5*(2*s[u]+(r[u]-a[u])*h+(2*a[u]-5*s[u]+4*r[u]-o[u])*h*h+(3*s[u]-a[u]-3*r[u]+o[u])*h*h*h)))}}return e}function Fp(i){return UA(nu.slice(0,i+1).flatMap(({at:t,via:e=[]})=>[...e,t]))}var DA={1:"#5b8cff",2:"#ef5a50"},un=28,Bp=class extends Ut{static properties={stage:{attribute:!1},difficulty:{attribute:!1}};createRenderRoot(){return this}updated(t){(t.has("stage")||t.has("difficulty"))&&this._paint(this.stage,this.difficulty)}async _paint(t,e){let n=zh(t),{w:s,h:r}=n,a=await Lf(n.look);if(t!==this.stage||e!==this.difficulty)return;let o=this.querySelector("canvas");o.width=s*un,o.height=r*un;let l=o.getContext("2d");l.imageSmoothingQuality="high",l.drawImage(Oc(n,a.tiles,void 0,a.stage),0,0,s*64,r*64,0,0,o.width,o.height);let c=[...fo(n,a.stage).map(h=>({...h,z:h.y+h.dz})),...a.stage?ss(n,a.stage.look).values():[]];for(let h of c.sort((u,d)=>(u.z??u.y)-(d.z??d.y)))h.rect?this._prop(l,a.props,h):this._wall(l,a,h);this._tint(l,a.stage?.look,o);for(let h of ma(t,e))this._crest(l,h)}_prop(t,e,{x:n,y:s,rect:[r,a,o,l],scale:c,dx:h,dz:u,up:d}){let f=c*un/64;t.drawImage(e,r,a,o,l,(n+.5+h)*un-o*f/2,(s+.8+u-d)*un-l*f,o*f,l*f)}_wall(t,{props:e,stage:{sprites:n}},{x:s,y:r,height:a}){let[o,l,c]=n.tiles.wall,[h,u]=n.tiles.wallTop,d=a*.8*un;t.drawImage(e,o+s*64%c,l,64,a*.8*64,s*un,(r+1)*un-d,un,d),t.drawImage(e,h+s%2*64,u+r%2*64,64,64,s*un,r*un-d,un,un)}_tint(t,e,{width:n,height:s}){let r=e&&wo(e).day.land;r&&(t.globalCompositeOperation="multiply",t.fillStyle=`rgb(${r.map(a=>Math.min(255,Math.round(a*255))).join(" ")})`,t.fillRect(0,0,n,s),t.globalCompositeOperation="source-over")}_crest(t,{x:e,y:n,player:s}){let r=(a,o)=>[(e+a)*un,(n+o)*un];if(t.fillStyle=DA[s],t.strokeStyle="#0d1022",t.lineWidth=4,t.beginPath(),s===1)t.arc(...r(.5,.5),un*.44,0,Math.PI*2);else for(let[a,o]of[[.5,-.05],[1.05,.5],[.5,1.05],[-.05,.5]])t.lineTo(...r(a,o));t.closePath(),t.stroke(),t.fill()}render(){return k`<canvas role="img" aria-label="Map of ${this.stage.name}"></canvas>`}};customElements.define("stage-preview",Bp);var{w:Fo,h:Bo}=a_,OA=9.5,o_=i=>i.map(([t,e],n)=>`${n?"L":"M"}${t.toFixed(2)} ${e.toFixed(2)}`).join(""),Hp=class extends jt(Ut){createRenderRoot(){return this}constructor(){super(),this._picked=null}_stop(t,e,n,s,r){let a=e>s,[o,l]=nu[e].at,c=ko(t),h=r[t.id]||[];return k`
      <li style="left:${o/Fo*100}%;top:${l/Bo*100}%">
        <button type="button" class="stop ${e===n?"on":""} ${a?"locked":""}" aria-pressed=${e===n}
          aria-label="Stage ${e+1}, ${t.name}${a?", locked":`, ${h.length} of ${c.length} stars`}"
          @click=${()=>{this._picked=e,this.requestUpdate()}}>
          <span class="stop-mark">${a?ue("lock"):e+1}</span>
          <span class="stop-plate">
            <span class="stop-name">${t.name}</span>
            ${a?"":Qh(c,h)}
          </span>
        </button>
      </li>`}_road(t){let e=o_(Fp(t));return k`
      <svg viewBox="0 0 ${Fo} ${Bo}" aria-hidden="true">
        <filter id="mist-edge" filterUnits="userSpaceOnUse" x="-9" y="-9" width=${Fo+18} height=${Bo+18}><feGaussianBlur stdDeviation="1.5" /></filter>
        <mask id="mist"><rect width=${Fo} height=${Bo} fill="#fff" />
          <path d=${e||"M0 0"} fill="none" stroke="#000" stroke-width=${OA} stroke-linecap="round" stroke-linejoin="round" filter="url(#mist-edge)" /></mask>
        <rect class="mist" width=${Fo} height=${Bo} mask="url(#mist)" />
        <path class="trail" d=${o_(Fp(nu.length-1))} />
        <path class="trail walked" d=${e} />
      </svg>`}updated(){let t=et.value.screen==="story-select";if(t&&!this._shown){let e=this.querySelector(".story-map"),n=this.querySelector(".stop.on").parentElement;e.scrollLeft=n.offsetLeft-e.clientWidth/2}this._shown=t}_details(t,{locked:e,watchable:n,stars:s,difficulty:r}){let a=Hh(t.classPool),o=ko(t),l=s[t.id]||[];return k`
      <section class="panel stage-details" aria-live="polite" aria-label="${t.name}">
        <stage-preview .stage=${t} .difficulty=${r}></stage-preview>
        <h2 class="title">${t.name}</h2>
        <p>${t.description}</p>
        ${n?k`<button type="button" class="link-btn" @click=${()=>z.watchScenes(t.id)}>Watch the cutscenes</button>`:""}
        <ul class="stage-goals">${Rx(t,r).map(c=>k`<li>${c}</li>`)}</ul>
        <p class="stage-facts">Bring ${t.maxPlayerUnits} units.${Bh(t)?"":` You have at least ${t.rounds} rounds.`}</p>
        ${tu(o,l)}
        <h3>${a.size===$e.length?"Every class can join":"Classes you can bring"}</h3>
        ${a.size===$e.length?"":k`
          <ul class="stage-classes">${[...a].map(c=>k`<li title=${ne[c].name} aria-label=${ne[c].name}>${Ve(c)}</li>`)}</ul>`}
        <button type="button" class="btn btn-gold stage-play" ?disabled=${e} @click=${()=>z.startStage(t.id)}>
          ${e?k`${ue("lock")}Clear the stage before it first`:"Play"}
        </button>
      </section>`}render(){let t=et.value;if(t.screen!=="story-select")return this._picked=null,k``;let e=Math.min(t.unlockedStageIndex,Rn.length-1),n=this._picked??e,s=Rn.reduce((r,a)=>r+(t.stars[a.id]?.length??0),0);return k`
      <main id="story-select">
        <header>
          <button type="button" class="btn" @click=${()=>z.toModeSelect()}>Main menu</button>
          <h1 class="title">Story</h1>
          <p class="star-total">${ue("star","kept")}${s} of ${Rn.length*5}</p>
          <div class="segments" role="group" aria-label="AI difficulty">
            ${lr.map(({value:r,label:a})=>k`
              <button type="button" aria-pressed=${t.storyDifficulty===r} @click=${()=>z.setStoryDifficulty(r)}>${a}</button>`)}
          </div>
        </header>
        <div class="story-body">
          <div class="panel story-map">
            <div class="story-land">
              <img src=${Gn("sprites/story-map.webp")} alt="" />
              ${this._road(e)}
              <ol>${Rn.map((r,a)=>this._stop(r,a,n,e,t.stars))}</ol>
            </div>
          </div>
          ${this._details(Rn[n],{locked:n>e,watchable:!!t.stars[Rn[n].id]||t.seenScenes.includes(`${Rn[n].id}/before`),stars:t.stars,difficulty:t.storyDifficulty})}
        </div>
      </main>`}};customElements.define("story-select-screen",Hp);var NA=30,FA=2,BA=window.matchMedia("(prefers-reduced-motion: reduce)"),zp=class extends jt(Ut){static properties={_typed:{state:!0}};createRenderRoot(){return this}constructor(){super(),this._typed=0,this._onKey=t=>this._press(t)}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),clearInterval(this._typing)}get _line(){return et.value.cutscene?.line}willUpdate(){let t=this._line;t?.id!==this._lineId&&(this._lineId=t?.id,clearInterval(this._typing),t&&(this._typed=BA.matches?t.text.length:0,this._typing=setInterval(()=>{this._typed+=FA,this._typed>=t.text.length&&clearInterval(this._typing)},NA)))}_next(){let t=this._line;if(t&&this._typed<t.text.length){this._typed=t.text.length;return}t&&z.playSound("click"),z.nextLine()}_press(t){if(!(!_a(et.value)||t.ctrlKey||t.metaKey||t.altKey)){if(t.key==="Escape")z.skipCutscene();else if(["Enter"," ","ArrowRight"].includes(t.key)&&!t.target.closest?.("button"))t.repeat||this._next();else return;t.preventDefault()}}_dialogue({text:t,name:e,class:n,player:s}){let r=this._typed;return k`
      <div class="panel dialogue ${e?`player-${s}`:"told"}">
        ${e?Ve(n,"speaker"):""}
        <div class="dialogue-words">
          ${e?k`<h2 class="title">${e}</h2>`:""}
          <p class="sr-only" aria-live="polite">${e?`${e}: `:""}${t}</p>
          <p aria-hidden="true">${t.slice(0,r)}<span class="unsaid">${t.slice(r)}</span></p>
        </div>
        <i class="dialogue-next ${r>=t.length?"on":""}"></i>
      </div>`}render(){let{cutscene:t}=et.value;if(!t)return k``;let{title:e,line:n,curtain:s,leaving:r}=t;return k`
      <section id="cutscene" class=${r?"leaving":""} aria-label="Cutscene" @click=${()=>this._next()}>
        ${e?k`<div class="title-card"><p>${e.over}</p><h1 class="title">${e.name}</h1></div>`:""}
        ${n?this._dialogue(n):""}
        <div class="curtain ${s?"down":""}"></div>
        ${r||s?"":k`
          <button type="button" class="btn cutscene-skip" @click=${a=>{a.stopPropagation(),z.skipCutscene()}}>${ue("skip")}Skip</button>`}
      </section>`}};customElements.define("cut-scene",zp);var Gp=class extends jt(Ut){createRenderRoot(){return this}render(){return k`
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
      <cut-scene></cut-scene>
      <match-menu></match-menu>
      <game-announcer></game-announcer>
    `}};customElements.define("app-root",Gp);var HA=[{urls:"stun:stun.l.google.com:19302"}];function l_(i){return btoa(JSON.stringify(i))}function c_(i){return JSON.parse(atob(i.trim()))}var Ho=class{constructor(){this.pc=null,this.channel=null,this.onOpen=null,this.onMessage=null,this.onClose=null}_newPc(){let t=new RTCPeerConnection({iceServers:HA});return t.onconnectionstatechange=()=>{["failed","closed"].includes(t.connectionState)&&this.onClose?.()},this.pc=t,t}_wireChannel(t){this.channel=t,t.onopen=()=>this.onOpen?.(),t.onclose=()=>this.onClose?.(),t.onmessage=e=>{try{this.onMessage?.(JSON.parse(e.data))}catch(n){console.error("[online] message",n)}}}_waitIceComplete(t){return new Promise(e=>{if(t.iceGatheringState==="complete")return e();let n=()=>{t.iceGatheringState==="complete"&&(t.removeEventListener("icegatheringstatechange",n),e())};t.addEventListener("icegatheringstatechange",n),setTimeout(e,4e3)})}async createOffer(){let t=this._newPc();this._wireChannel(t.createDataChannel("game",{ordered:!0}));let e=await t.createOffer();return await t.setLocalDescription(e),await this._waitIceComplete(t),l_(t.localDescription)}async acceptAnswer(t){await this.pc.setRemoteDescription(c_(t))}async acceptOffer(t){let e=this._newPc();e.ondatachannel=s=>this._wireChannel(s.channel),await e.setRemoteDescription(c_(t));let n=await e.createAnswer();return await e.setLocalDescription(n),await this._waitIceComplete(e),l_(e.localDescription)}send(t){this.channel&&this.channel.readyState==="open"&&this.channel.send(JSON.stringify(t))}close(){this.onClose=null,this.channel?.close(),this.pc?.close(),this.channel=null,this.pc=null}};var iu=class{constructor({transport:t,controller:e,localPlayerNumber:n,onOutOfStep:s}){this.transport=t,this.controller=e,this.localPlayerNumber=n,this.onOutOfStep=s,this.clock=null,this._opponent=3-n,this._outSeq=0,this._inSeq=0,this._lastSent=new Map,this._queue=[],this._ready=!1,t.onMessage=r=>this._onMessage(r)}markReady(){this._ready=!0;for(let t of this._queue.splice(0))this._receive(t)}hold(){this._ready=!1}sendLocal(t){let e=this.controller.state.turnId(),n=++this._outSeq;return this._lastSent.set(e,n),this.transport.send({kind:"intent",seq:n,intent:{...t,at:e}}),this.controller.dispatch({...t,at:e})}announceTurn(t){this.transport.send({kind:"turnBegan",at:t})}callTime(t,e){return this.transport.send({kind:"timeUp",player:t,after:this._inSeq,intent:e}),this.controller.dispatch(e,t)}_onMessage(t){if(t?.kind==="turnBegan"){this.clock?.opponentBegan(t.at);return}if(t?.kind==="intent"){if(!(t.seq>this._inSeq))return;this._inSeq=t.seq}else if(t?.kind!=="timeUp"||t.intent?.type!=="timeUp")return;this._ready?this._receive(t):this._queue.push(t)}_receive({kind:t,player:e,after:n,intent:s}){let r=t==="timeUp"&&e===this.localPlayerNumber;r&&!this._accepts(s.at,n)?this.onOutOfStep?.():this.controller.dispatch(s,r?e:this._opponent)}_accepts(t,e){return!!this.clock?.allowsCall(t)&&(this._lastSent.get(t)??0)<=e}};var zA=3,su=class{constructor({state:t,controller:e,bus:n,isCPU:s}){this.state=t,this.controller=e,this.bus=n,this.isCPU=s,this._busy=!1;let r=()=>this._maybeAct();n.on("draftStarted",r),n.on("draftPickChosen",r),n.on("draftTurnChanged",r),n.on("unitPlaced",r)}_maybeAct(){let t=this.state;if(t.phase!=="draft"||this._busy||this._draftComplete())return;let e=kn(t);e==null||!this.isCPU(e)||(this._busy=!0,setTimeout(()=>this._act(e),400))}_draftComplete(){let t=this.state.draft,e=t.totalPicks!=null?t.totalPicks:2*this.state.settings.draftPicksPerPlayer;return t.pickIndex>=e}async _act(t){let e=this.state;try{if(e.phase!=="draft"||this._draftComplete()||kn(e)!==t)return;let n=e.draft;if(n.pendingClassKey){let s=xy(this.state,t,n.placementTiles);s&&await this.controller.dispatch({type:"draftPlace",gx:s.gx,gy:s.gy})}else{let s=this._pickClass(t);s&&await this.controller.dispatch({type:"draftPick",classKey:s})}}finally{this._busy=!1,this._maybeAct()}}_pickClass(t){let{rng:e,aiDifficulty:n,aiDraftPreference:s}=this.state,r=s||"auto";return r==="auto"&&(r=(Ui[n]??Ui[ti]).draft),d_({preference:r,...h_(this.state,t),rng:e})}};function h_({draft:i,units:t,settings:e},n){return{available:$e.filter(s=>i.availableClasses.has(s)),lineup:t.filter(s=>s.player===n).map(s=>s.class),lineupSize:e.draftPicksPerPlayer}}function u_(i){return d_({preference:"balanced",...h_(i,kn(i))})}function d_({preference:i,available:t,lineup:e,lineupSize:n,rng:s}){if(!t.length)return null;let r=a=>a[Math.floor(s.next()*a.length)];return i==="random"?r(t):i==="strongest"?r(Do(t).slice(0,zA)):i==="custom"?Lx.find(a=>t.includes(a))??t[0]:yp[i]?GA(t,yp[i]):Do(VA(t,e,n))[0]}function GA(i,[t,e]){let n=s=>(r,a)=>(ne[a][s]??0)-(ne[r][s]??0);return Do(i).sort((s,r)=>n(t)(s,r)||n(e)(s,r))[0]}function VA(i,t,e){let n=kx(e),s=a=>{let{role:o}=ne[a];return Math.max(0,(n[o]??0)-t.filter(l=>ne[l].role===o).length)},r=Math.max(...i.map(s));return i.filter(a=>s(a)===r)}var $A=250,f_=5e3,WA=15e3,XA=4e3,qA=1e4,KA=1e3,ru=class{constructor({state:t,bus:e,netplay:n,onChange:s=()=>{},now:r=Date.now,isHidden:a=()=>document.hidden}){Object.assign(this,{state:t,netplay:n,onChange:s,now:r,isHidden:a}),this._turn=null,this._began=new Map,this._over=new Set,this._lastTick=r(),this._awakeSince=-1/0,n.clock=this,this._off=[...["draftStarted","draftTurnChanged","turnChanged"].map(o=>e.on(o,()=>this._begin())),...["draftComplete","gameOver"].map(o=>e.on(o,()=>this._finish()))],this._timer=setInterval(()=>this.tick(),$A)}stop(){clearInterval(this._timer),this._off.forEach(t=>t()),this._finish()}tick(){let t=this.now(),e=this._turn;(this.isHidden()||t-this._lastTick>XA)&&(this._awakeSince=t),this._lastTick=t,!(!e||e.called)&&t>=(e.mine?e.endsAt:Math.max(e.callAt,this._awakeSince+f_))&&this._call(e)}opponentBegan(t){let e=this._turn;e?.id!==t?this._began.has(t)||this._began.set(t,this.now()):!e.mine&&!e.began&&this._count(e,this.now())}allowsCall(t){if(t==null)return!1;this.tick();let e=this.now(),n=this._turn;return this._over.has(t)||e-this._awakeSince<qA||n?.id===t&&e>=n.endsAt-KA}_begin(){let{state:t,netplay:e}=this,n=t.turnId();if(this._turn?.id===n)return;this._finish();let s=e.controller.playerToAct(),r=s===e.localPlayerNumber;r&&e.announceTurn(n);let a=1e3*(t.phase==="draft"?s0:i0);this._count({id:n,player:s,mine:r,limit:a},r?void 0:this._began.get(n)),this._began.delete(n)}_count(t,e){let n=(e??this.now())+t.limit;this._turn={...t,began:e,endsAt:n,callAt:n+f_+(e?0:WA)},this.onChange({mine:t.mine,endsAt:n})}_finish(){this._turn&&(this._over.add(this._turn.id),this._turn=null,this.onChange(null))}async _call(t){let{state:e,netplay:n}=this;if(t.called=!0,t.mine||await n.controller.settled,this._turn!==t)return;let s=e.phase==="draft"&&{classKey:u_(e)};n.callTime(t.player,{type:"timeUp",at:t.id,...s})}};var YA=null;function ba(){let i=window.AudioContext||window.webkitAudioContext;return YA??=i?new i:null}function au(i){for(let t of["pointerdown","keydown","touchend"])window.addEventListener(t,i,{once:!0})}var ZA=35,De=(i,t,e,n,s,r="triangle")=>({kind:"tone",at:i,from:t,to:e,length:n,volume:s,wave:r}),nn=(i,t,e,n,s,r="bandpass",a=.012)=>({kind:"noise",at:i,from:t,to:e,length:n,volume:s,filter:r,swell:a}),pi=(i,t,e,n,s)=>i.map((r,a)=>De(a*t,r,r,e,n,s)),JA={click:[De(0,660,520,.05,.12)],select:[De(0,520,780,.07,.12)],step:[nn(0,420,180,.07,.1,"lowpass")],swing:[nn(0,700,2600,.13,.16)],shot:[nn(0,2600,900,.1,.14),De(0,240,120,.09,.12)],hit:[nn(0,1500,260,.12,.42,"lowpass"),De(0,190,70,.14,.4)],heavyHit:[nn(0,1100,120,.24,.55,"lowpass"),De(0,130,42,.28,.55,"sine")],miss:[nn(0,1800,3400,.16,.1)],spell:[De(0,420,980,.32,.12,"sine"),De(.05,634,1480,.3,.08,"sine")],charge:[De(0,130,520,1,.11,"sine"),De(.1,196,1040,.92,.05,"sine"),nn(0,500,5200,1.02,.05)],spellCast:[nn(0,600,5200,.26,.2),De(0,260,1560,.24,.12,"sine")],spellHit:[nn(0,9e3,1400,.12,.3,"lowpass"),nn(0,3e3,80,1.5,.5,"lowpass"),De(0,160,30,1.1,.42,"sine"),De(0,92,38,.35,.14,"square"),nn(.08,460,55,3.2,.5,"lowpass",.1),...[[.28,2600],[.4,1700],[.49,3100],[.66,2100],[.88,1400]].map(([i,t])=>nn(i,t,t*.45,.09,.12))],heal:pi([523,659,784],.07,.22,.13,"sine"),buff:pi([440,587],.08,.18,.13),debuff:pi([392,294],.09,.22,.13),poison:[De(0,230,150,.2,.14,"sawtooth")],pickup:pi([784,1047,1319],.055,.14,.12),death:[De(0,210,48,.55,.32),nn(.18,500,90,.35,.3,"lowpass")],levelUp:pi([523,659,784,1047],.09,.26,.16),turn:pi([587,880],.1,.22,.13),victory:[...pi([523,523,523,698,880],.15,.24,.17),...pi([784,880,1047],.2,.5,.17).map(i=>({...i,at:i.at+.85})),De(.85,262,262,1.2,.12),De(.85,330,330,1.2,.1)],defeat:pi([392,349,311,262],.26,.5,.16),breeze:[nn(0,240,420,7,.17,"lowpass",1.75),nn(.6,700,460,5,.05,"bandpass",1.25)],gust:[nn(0,260,620,5.2,.24,"lowpass",1.3),nn(.3,520,1050,4.4,.08,"bandpass",1.1)],wren:[0,.09,.18,.27,.41].map((i,t)=>De(i,3900-t*130,3100+t*90,.07,.05,"sine")),finch:[De(0,2700,3500,.11,.055,"sine"),De(.17,3500,2900,.13,.055,"sine"),De(.37,2500,2650,.2,.045,"sine")],warbler:[...pi([3150,3550,3150,3550,3150],.065,.06,.045,"sine"),De(.4,3700,2700,.18,.05,"sine")]},ou=class{constructor(t=.6){this.volume=t,this.muted=!1,this._ctx=null,this._last=new Map,au(()=>this._context()?.resume())}setVolume(t){this.volume=t,this._out&&(this._out.gain.value=t)}play(t){let e=JA[t];if(!e||this.muted||this.volume<=0)return;let n=performance.now();if(n-(this._last.get(t)??-1/0)<ZA)return;this._last.set(t,n);let s=this._context();if(!(!s||s.state!=="running"))for(let r of e)this._play(s,r)}_context(){if(this._ctx)return this._ctx;if(this._ctx=ba(),!this._ctx)return null;this._out=this._ctx.createGain(),this._out.gain.value=this.volume,this._out.connect(this._ctx.destination);let t=this._ctx.sampleRate;this._noise=this._ctx.createBuffer(1,t,t);let e=this._noise.getChannelData(0);for(let n=0;n<t;n++)e[n]=Math.random()*2-1;return this._ctx}_play(t,{kind:e,at:n,from:s,to:r,length:a,volume:o,wave:l,filter:c,swell:h=.012}){let u=t.currentTime+n,d=u+a,f=t.createGain();f.gain.setValueAtTime(1e-4,u),f.gain.exponentialRampToValueAtTime(o,u+Math.min(h,a/4)),f.gain.exponentialRampToValueAtTime(1e-4,d),f.connect(this._out);let g,y;if(e==="tone")g=t.createOscillator(),g.type=l,y=g.frequency,g.connect(f);else{g=t.createBufferSource(),g.buffer=this._noise,g.loop=!0;let m=t.createBiquadFilter();m.type=c,y=m.frequency,g.connect(m).connect(f)}y.setValueAtTime(s,u),y.exponentialRampToValueAtTime(r,d),g.start(u),g.stop(d+.02)}};var jA={miss:"miss",heal:"heal",buff:"buff",debuff:"debuff",poison:"poison",vodoo:"debuff",link:"debuff"};function p_(i,t,e){let n=null,s=!1;i.on("footstep",()=>e.play("step")),i.on("unitAttack",({attacker:r})=>{n=r,s=!1,e.play((r.range??1)>2?"shot":"swing")}),i.on("unitSkill",({unit:r,skill:a})=>{n=r,s=Hc(a).stage==="spell",e.play(s?"charge":"spell")}),i.on("turnChanged",()=>{s=!1}),i.on("spellReleased",()=>e.play("spellCast")),i.on("blowReleased",()=>e.play("swing")),i.on("shotReleased",()=>e.play("shot")),i.on("unitLeapt",()=>e.play("heavyHit")),i.on("floatingText",({kind:r})=>{r!=="damage"?e.play(jA[r]):s?e.play("spellHit"):e.play((mo(n?.class)?.weight??1)>1.15?"heavyHit":"hit")}),i.on("powerupCollected",()=>e.play("pickup"));for(let r of["unitDied","unitDowned"])i.on(r,()=>e.play("death"));i.on("levelUp",()=>e.play("levelUp")),i.on("gameOver",({winner:r,outcome:a})=>{let o=a==="lose"||t.gameMode==="pvcpu"&&r===2||t.gameMode==="online"&&r!==t.localPlayerNumber;e.play(o?"defeat":"victory")})}var QA={menu:["old-tower-inn"],battle:["exploration","bards-tale"]},m_=.8,lu=class{constructor(){this._scene=null,this._volume=0,this._track=0,this._changing=null,this._allowed=!1,this._audio=new Audio,this._audio.preload="none",this._audio.addEventListener("ended",()=>this._cue(this._track+1)),document.addEventListener("visibilitychange",()=>this._update()),au(()=>{this._allowed=!0,this._update()})}setScene(t){t!==this._scene&&(this._scene=t,this._fadeTo(0),clearTimeout(this._changing),this._changing=setTimeout(()=>{this._changing=null,this._cue(0)},this._audio.paused?0:m_*1e3))}setVolume(t){t!==this._volume&&(this._volume=t,this._update())}_cue(t){let e=QA[this._scene];e&&(this._track=t%e.length,this._audio.src=Gn(`music/${e[this._track]}.mp3`)),this._update()}_update(){if(!this._changing){if(!this._scene||!this._allowed||this._volume<=0||document.hidden){this._audio.pause();return}this._output()&&(ba().resume(),this._audio.play().catch(()=>{}),this._fadeTo(this._volume))}}_output(){let t=ba();return!t||this._gain?this._gain:(this._gain=t.createGain(),this._gain.gain.value=0,t.createMediaElementSource(this._audio).connect(this._gain).connect(t.destination),this._gain)}_fadeTo(t){if(!this._gain)return;let{gain:e}=this._gain,n=ba().currentTime;e.cancelScheduledValues(n),e.setValueAtTime(e.value,n),e.linearRampToValueAtTime(t,n+m_)}};var Vp=[{sounds:["breeze","breeze","gust"],pause:[6,13]},{sounds:["wren","finch","warbler"],pause:[5,16]}],tR=([i,t])=>i+Math.random()*(t-i),cu=class{constructor(t){this._play=t,this._timers=null}setActive(t){if(t!==!!this._timers){if(!t){this._timers.forEach(clearTimeout),this._timers=null;return}this._timers=Vp.map(()=>0),Vp.forEach((e,n)=>this._wait(n))}}_wait(t){let{sounds:e,pause:n}=Vp[t];this._timers[t]=setTimeout(()=>{document.hidden||this._play(e[Math.floor(Math.random()*e.length)]),this._wait(t)},tR(n)*1e3)}};function eR(i,t){let{world:e}=i,n=t.range??1,s=new Set,r=new Set(i.getLivingUnits().filter(o=>o!==t).map(o=>i.tileKey(o.x,o.y)));return Di(e,t.x,t.y,Je(t),i.units,t).forEach((o,l)=>{if(r.has(l))return;let c=l%e.w,h=l/e.w|0;cr(e,c,h,n).forEach((u,d)=>{s.has(d)||(n===1||Fe(e,c,h,d%e.w,d/e.w|0))&&s.add(d)})}),s}function g_(i,t){let{world:e}=i,n=new Set;for(let s of t)for(let r of eR(i,s))n.add(r);return[...n].map(s=>({gx:s%e.w,gy:s/e.w|0})).filter(s=>e.path[s.gy][s.gx])}var nR={[Q.PATH]:"Grass",[Q.GRASS]:"Rough ground",[Q.TREE]:"Tree",[Q.WATER]:"Water",[Q.ROCK]:"Rock",[Q.BASE_TOP]:"Red base",[Q.BASE_BOTTOM]:"Blue base",[Q.CENTER]:"Center"};function y_(i,t,{gx:e,gy:n}){let s=`Column ${e+1}, row ${n+1}. ${nR[i.world.type[n][e]]??""}`;if(i.phase==="draft"){let c=i.draft.placementTiles?.some(h=>h.gx===e&&h.gy===n);return`${s}. ${c?"You can place your unit here.":""}`}let r=i.tileKey(e,n),a=i.getUnitAtTile(e,n),o=i.getActiveUnit(),l=[s];if(a){let c=a===o?"active unit":a.player===o?.player?"ally":"enemy";l.push(`${a.name}, ${c}, level ${a.level}, ${a.hp} of ${a.maxHp} HP`)}return t.mode==="rally"?l.push("Press Enter to rally here"):t.targets.has(r)?l.push("Press Enter to act on this target"):t.mode==="move"&&t.rangeKeys.has(r)&&!a&&l.push("Press Enter to walk here"),`${l.filter(Boolean).join(". ")}.`}var iR=.4,sR=.5;function xs(i,{hpCost:t=0,allIn:e=!1},n=()=>!1){return e?Ge(i)<sR:t?i.hp>t&&(Ge(i)>=iR||n()):!0}var rR=.5,aR=3,oR={warCry:(i,t)=>Ge(t)<.8,charge:(i,t)=>i.hasMoved&&!ds(i.world,t.x,t.y,en(i,t),t.range??1).length,endure:(i,t)=>Ge(t)<=.6,link:(i,t)=>Ge(t)>=.5,bearForm:(i,t)=>{let e=Pa(i.units,t);return e.length>0&&[t,...e].some(n=>Ge(n)<=.7)},entangle:(i,t,e)=>$n(i.units,t,e).filter(n=>!n.tempDebuffs?.some(s=>s.effectKey===e.effectKey)).length>=aR};function ar(i,t,e,n){if(oR[n.effectKey]?.(i,t,n)===!1)return!1;let{effects:s,damage:r}=vn(t,e,n);if(!s.length||r>0)return!0;let a=s.filter(o=>o.on===e);return a.some(cR)||a.some(lR)?!1:e.player!==t.player?Ge(e)>=rR:cy(i,e,{skipSkills:s.some(o=>o.stats.doubleAttack)})}function __(i,t,e){return vn(i,t,e).effects.filter(s=>s.on===i).flatMap(s=>Object.values(s.stats)).reduce((s,r)=>s+r,0)}function lR({stats:i}){return Object.values(i).includes(0)}function cR({on:i,kind:t,stats:e}){let n=x_(e);return!!(t==="buff"?i.tempBuffs:i.tempDebuffs)?.some(s=>x_(s)===n)}function x_({effectKey:i,duration:t,...e}){return Object.keys(e).sort().join()}var zo={caution:1,holdCenter:!0,growTo:3,bounty:()=>0,focus:()=>1,position:()=>0},hR=40,uR=24,dR=8,fR=3;function v_(i,t){if(!i.story||t.player!==2)return zo;let{win:e=[],lose:n=[]}=i.story.objectives||{},s=o=>o.type==="boss"&&t.tag===(o.tag||"boss");if(ul(i.story)&&!e.some(s))return zo;let r={...zo,holdCenter:!1},a=en(i,t);for(let o of e)o.type==="survive"?r.caution=Math.min(r.caution,.6):s(o)?(r.caution=2,r.growTo=1):o.type==="boss"?mR(i,t,oi(i,o.tag||"boss"),r):o.type==="reach"&&gR(i,t,o,a,r);for(let o of n){let l=o.type==="protect"?oi(i,o.tag):null;l?.hp>0&&pR(i,t,l,r)}return r}function pR(i,t,e,n){let{bounty:s,focus:r,position:a}=n,o=fs(i.world,[{gx:e.x,gy:e.y}]);n.bounty=l=>s(l)+(l===e?hR:0),n.focus=l=>r(l)*(l===e?1.8:1),n.position=l=>a(l)-.8*Js(i,t,o,l)}function mR(i,t,e,n){if(!e||e.hp<=0)return;let s=fs(i.world,[{gx:e.x,gy:e.y}]),r=l=>Js(i,l,s,{gx:l.x,gy:l.y})<=1.5,{focus:a,position:o}=n;n.growTo=Math.min(n.growTo,2),n.focus=l=>a(l)*(r(l)?1.3:1),n.position=l=>o(l)-1.5*Math.max(0,Js(i,t,s,l)-1.5)}function gR(i,t,e,n,s){let r=Uu(i,e).map(p=>({gx:p.x??p.gx,gy:p.y??p.gy})),a=e.unitTag?n.filter(p=>p.tag===e.unitTag):n;if(!r.length||!a.length)return;s.growTo=Math.min(s.growTo,2);let o=fs(i.world,r),l=new Map(a.map(p=>[p,Js(i,p,o,{gx:p.x,gy:p.y})])),c=a.reduce((p,_)=>l.get(_)<l.get(p)?_:p),h=3/(.5+l.get(c)),u=new Set(r.map(p=>i.tileKey(p.gx,p.gy))),{bounty:d,focus:f,position:g}=s,y=p=>l.has(p)?1/(.5+l.get(p)):0;s.bounty=p=>d(p)+uR*Math.min(1,y(p));let m=e.unitTag?1:fR;s.focus=p=>f(p)*(1+Math.min(1,y(p)))*(p===c?m:1),s.position=p=>{let _=l.get(c)<=1.5&&u.has(i.tileKey(p.gx,p.gy))?dR:0;return g(p)+_-.25*h*oe(p.gx,p.gy,c.x,c.y)}}function $p(i,t,e){return n=>{let s=oe(n.gx,n.gy,t.x,t.y);return s<=e&&(s<=1||Fe(i,n.gx,n.gy,t.x,t.y))}}function Sa(i,t,e=zo,n){let s=Pi(i,t),r=s.filter(o=>o.target==="enemy");return s.filter(o=>o.allIn&&xs(t,o)).map(o=>yR(i,t,o,e)).concat(en(i,t).flatMap(o=>{let l=w_(i,t,o,e,Zs(t,o)),c=u=>l.reaches(u)&&l.worth(u).kills,h=r.filter(u=>ar(i,t,o,u)).map(u=>{let d=vn(t,o,u,n),f=w_(i,t,o,e,d,u),g=f.damages&&!d.selfHeal?c:()=>!1,y=m=>xs(t,u,()=>f.worth(m).surelyKills);return{...f,reaches:m=>f.reaches(m)&&!g(m)&&y(m)}});return[l,...h]}))}function Ma(i,t){let e=null,n=-1/0;for(let s of i){if(!s.reaches(t))continue;let{value:r}=s.worth(t);r>n&&(e=s,n=r)}return e}function Go(i,t){let e=b_(i,t),n={value:0,surelyKills:!1};for(let s of Sa(i,t))if(s.damages)for(let r of e){if(!s.reaches(r))continue;let a=s.worth(r);a.value>n.value&&(n=a)}return n}function b_(i,t){let e={gx:t.x,gy:t.y};return i.hasMoved&&t===i.getActiveUnit()?[e]:[e,...Vn(i,t)]}function Wp(i,t,e,n){let s=Math.round(t*Mo(e.gx,e.gy,i)),r=bn(i);return Math.min(r,s)*n.focus(i)+(s>=r?xe.kill+n.bounty(i):0)}function yR(i,t,e,n){let s=en(i,t).map(c=>({foe:c,damage:vn(t,t,e,void 0,[c]).damage})),r=c=>s.filter(({foe:h})=>oe(c.gx,c.gy,h.x,h.y)<=e.radius),a=c=>({kills:!1,value:r(c).reduce((h,{foe:u,damage:d})=>h+Wp(u,d,c,n),-xe.sacrifice)}),l=b_(i,t).map(c=>({tile:c,count:r(c).length,value:a(c).value})).reduce((c,h)=>(h.count-c.count||h.value-c.value)>0?h:c);return{target:t,skill:e,worth:a,forecast:{chance:1,selfHeal:0,selfCost:0},damages:!0,dies:!0,most:0,healed:0,spot:l.count&&l.value>0?l.tile:null,reaches:c=>l.value>0&&r(c).length===l.count,intent:()=>di(t,e.index,t)}}function w_(i,t,e,n,s,r=null){let{damage:a,dodgeable:o,selfHeal:l,selfCost:c,push:h,status:u}=s,d=bn(e),f=ei(i.units,e),g=pr(i.units,e),y=dr(i.units,e),m=x=>{let{own:w,each:C}=Bi(a>0?Math.max(1,Math.round(a*x)):0,f.length),E=y?fr(w):0;return{own:w-E,each:C,passed:E}},p=(x,w)=>{if(!h||w>=d)return 0;let{collisionDamage:C}=Ua(i,{...t,x:x.gx,y:x.gy},e,h);return Bi(C,f.length).own},_=r?.leap?x=>Oa(i,{...t,x:x.gx,y:x.gy},e):x=>x;return{target:e,skill:r,forecast:s,endsOn:_,damages:a>0,most:m(Ms).own,healed:l-c,reaches:$p(i.world,e,r?r.range:t.range??1),worth(x){let w=_(x),C=Mo(w.gx,w.gy,e),E=o?us(t,e,C):1,{own:A,each:F,passed:v}=m(C),T=A+p(w,A),B=T>=d,q=(N,W)=>N.reduce((Y,D)=>Y+Math.min(bn(D),W)+(W>=bn(D)?xe.kill:0),0),j=q(g,bs(A))+(v?q([y],v):0)-q(f,F);return{value:E*(Math.min(d,T)*n.focus(e)+j)+(B?E*(xe.kill+n.bounty(e)):0)+(a>0?(1-Ge(e))*xe.finishing:0)+l*xe.heal-c*xe.threat+u,kills:B&&E>=uh,surelyKills:B&&E>=1}},intent:()=>r?di(t,r.index,e):py(t,e)}}var or=20;function qp(i,t,e){return mr(i,t,e).map(n=>n.targetUnit).filter(Boolean)}var S_=(i,t)=>i.hp-t.hp;function Xp(i,t,e,n,s=()=>0){for(let r of e){let[a]=qp(i,t,r).filter(o=>n(o,r)).sort((o,l)=>s(l,r)-s(o,r)||S_(o,l));if(a)return di(t,r.index,a)}return null}function xR(i,t,e){let n=i.units.some(s=>s.hp<=0&&!s.downed&&!s.isReanimated);return e.length&&n?di(t,e[0].index,t):null}function _R(i,t,e){let n=(s,r)=>(r.effectKey!=="overheal"||Ge(s)<=.7)&&ar(i,t,s,r);for(let s of[...e].sort((r,a)=>(a.level||1)-(r.level||1))){if(s.effectKey==="bloodlust"&&Ge(t)>.8)continue;let a=(s.target==="self"?[t]:qp(i,t,s).sort(S_)).find(o=>n(o,s));if(a)return di(t,s.index,a)}return null}function vR(i,t,e,n,s){let r=qp(i,t,e).map(a=>({ally:a,chance:Go(i,a)})).filter(({chance:a})=>a.value>n+(e.hpCost??0)&&xs(t,e,()=>a.surelyKills)).sort((a,o)=>o.chance.value-a.chance.value).find(({ally:a})=>s(a,e));return r?di(t,e.index,r.ally):null}function wR(i,t,{here:e,strikes:n,hasLowHpEnemyInRange:s,hasLowHpEnemyReachable:r},a){let o=()=>{let f=Ma(n,e);return f?.skill?f.intent():null},l=Pi(i,t),c=l.filter(f=>xs(t,f)),h=l.find(f=>f.effectKey==="possess"),u=h&&vR(i,t,h,Ma(n,e)?.worth(e).value??0,a);if(u)return u;if(Fi(t)||s||!i.hasMoved&&r)return o();let d=f=>c.filter(g=>f.has(g.effectKey));return Xp(i,t,d(dh),f=>Ge(f)<hh)??xR(i,t,d(gh))??_R(i,t,d(fh))??o()??Xp(i,t,d(mh),(f,g)=>vn(t,f,g).status>0)??Xp(i,t,d(ph),(f,g)=>ar(i,t,f,g),(f,g)=>__(t,f,g))}function M_({here:i,prioritizeEnemyBase:t,enemyBaseTiles:e,baseTargets:n,toward:s}){return t&&!hu(i,e)?s(n):null}function T_(i){return M_(i)??i.toward(i.centerTargets)}function E_(i,t,{reachableTiles:e,enemies:n}){if(!ha(i)||!ua(t))return null;let{world:s}=i,r=yh(s,t.x,t.y,n,t.facing),a=r>0?xh(s,e,n,t):null;if(!a)return null;let o=In(t.x,t.y,a.gx,a.gy)||t.facing;return yh(s,a.gx,a.gy,n,o)<r?tn(t,a.gx,a.gy):null}function bR(i,t,{here:e,reachableTiles:n,centerTiles:s,centerTargets:r,weakFrom:a,toward:o}){if(!s.length)return null;let l=d=>Math.min(...s.map(f=>oe(d.gx,d.gy,f.gx,f.gy))),c=To(i,t,r)?.path,h=d=>c?c.findIndex(f=>f.x===d.gx&&f.y===d.gy):0,u=n.filter(d=>l(d)<=l(e)&&h(d)>=0&&a(d).length).sort((d,f)=>h(f)-h(d));return u.length?tn(t,u[0].gx,u[0].gy):o(r)}function SR({reachableTiles:i,weakFrom:t}){let e=null,n=1/0;for(let s of i){let r=Math.min(...t(s).map(a=>a.hp));r<n&&(e=s,n=r)}return e}var hu=(i,t)=>t.some(e=>e.gx===i.gx&&e.gy===i.gy);function MR(i,{here:t,strikes:e,enemies:n,allies:s}){let r=e.filter(l=>!l.skill&&l.reaches(t));if(!r.length)return null;let a=hy(i,n,s);return(Ma(r.filter(l=>a.has(l.target.id)),t)??Ma(r,t)).intent()}function TR(i,t,e){let{enemies:n,reachableTiles:s,effRange:r,skipSkills:a,centerTiles:o,centerTargets:l,tl:c,toward:h}=e,u=ha(i),d=()=>yy(i,t,r,n,s),f=()=>{let g=xh(i.world,s,n,t);return g&&tn(t,g.gx,g.gy)};return a&&d()||!e.hasLowHpEnemyReachable&&(E_(i,t,e)||h(Jf(i)))||c<=or&&!hu(e.here,o)&&bR(i,t,e)||c<=or/2&&h(l)||M_(e)||u&&c>or&&Yf(t)&&f()||d()||c>or&&(!u||!ua(t))&&T_(e)||null}function ER(i,t,e){let{here:n,enemies:s,allies:r,reachableTiles:a,effRange:o,isRangedAi:l,centerTiles:c,centerTargets:h,tl:u,toward:d}=e,{world:f}=i,g=ha(i),y=l&&d(Jf(i));if(y)return y;if(u<=or&&c.length)return hu(n,c)?null:d(h);let m=E_(i,t,e);if(m)return m;let p=(!g||!ua(t))&&T_(e);if(p)return p;if(!g)return null;let _=Yf(t)&&u>or?SR(e)??xh(f,a,s,t):l&&dy(a,s,o,f)||uy(a,t,s,r);return _&&tn(t,_.gx,_.gy)}function AR(i,t){let e=en(i,t),n=Vn(i,t),s=bo(i,t.id),r=Fi(t),a=So(i,t,{skipSkills:r}),o={gx:t.x,gy:t.y},l=cs(i),c=e.filter(ua),h=(d,f=a)=>ds(i.world,d.gx,d.gy,c,f).map(g=>g.target),u=h(o,t.range??1).length>0;return{here:o,enemies:e,reachableTiles:n,skipSkills:r,effRange:a,tl:l,weakFrom:h,hasLowHpEnemyInRange:u,allies:hs(i,t),isRangedAi:ly(t,a,r),prioritizeEnemyBase:t.level===2&&l>or,hasLowHpEnemyReachable:u||n.some(d=>h(d).length>0),strikes:i.hasAttacked?[]:Sa(i,t).filter(d=>d.damages),toward:d=>my(i,t,d,n,s),...gy(i,t,s)}}function A_(i,t,e=()=>!0){let n=AR(i,t),{here:s,strikes:r,toward:a}=n,o=()=>_n(i,t);if(!n.enemies.length)return!i.hasMoved&&a(n.prioritizeEnemyBase?n.baseTargets:n.centerTargets)||o();if(i.hasAttacked)return i.hasMoved?null:ER(i,t,n)||o();let l=Ma(r.filter(h=>(!h.skill||h.healed>0)&&h.worth(s).kills),s);if(l)return l.intent();let{spot:c}=r.find(h=>h.dies)??{};return c?hu(s,[c])?r.find(h=>h.dies).intent():tn(t,c.gx,c.gy):wR(i,t,n,e)||MR(i,n)||!i.hasMoved&&TR(i,t,n)||o()}function Kp(i,t,e,n,s){let r={...e},a={...t,mp:t.mp-n.cost},o=Object.assign(Object.create(i),{possession:{unitId:e.id,by:t.id,hasMoved:i.hasMoved},hasMoved:!1,hasAttacked:!1,lastMove:null,units:i.units.map(c=>c===e?r:c===t?a:c),unitById:new Map,unitAtTileKey:new Map});o.rebuildIndexes();let l=s(o,r);return l?.type==="move"&&(Object.assign(r,{x:l.toGx,y:l.toGy}),o.hasMoved=!0,o.rebuildIndexes(),l=s(o,r)),l?.type==="attack"||l?.type==="skill"}var RR=.4;function uu(i,t){let e=Ui[i.aiDifficulty]??Ui[ti];if(e.plans)return PR(i,t,e);let n=R_(i,t);return CR(i,t,n)?n:Ry(i,t,n)}function CR(i,t,e){return e?.type==="move"&&!i.hasAttacked&&Sa(i,t).some(({spot:n})=>n?.gx===e.toGx&&n.gy===e.toGy)}var R_=(i,t)=>A_(i,t,(e,n)=>Kp(i,t,e,n,uu));function PR(i,t,{weighs:e}){let n={gx:t.x,gy:t.y},s=i.hasMoved?[n]:[n,...Vn(i,t)],r=new vh(i,t,v_(i,t)),a=P_(r,s);if(!i.hasAttacked){let o=DR(i,t,r.aims,r.danger(n).expected),l=p=>kR(r,s,n,o.filter(p)),c=p=>p&&p.value>a.value,h=o.some(p=>p.healed>0&&s.some(p.reaches));if($o(t)&&!h){let p=l(_=>_.damages);if(p)return Vo(t,p,n)}let u=l(p=>p.sure||p.urgent);if(c(u))return Vo(t,u,n);let d=R_(i,t),f=d?.type==="attack"||d?.type==="skill",g=e||r.levelsUp(a.tile);if(IR(i,t,d)){let p=l(_=>_.skill?.leap);if(c(p))return Vo(t,p,n)}else if(f&&(!g||LR(i,t,d)))return d;let y=l(p=>f?p.damages:g&&!p.topsUp||p.basic);if(c(y))return Vo(t,y,n);let m=!f&&g&&l(p=>p.topsUp);if(c(m))return Vo(t,m,n)}return a.tile!==n?tn(t,a.tile.gx,a.tile.gy):_n(i,t)}var C_=(i,t,e)=>e?.type==="skill"?Ln(i,t)[e.skillIndex]:null,IR=(i,t,e)=>!!C_(i,t,e)?.leap;function LR(i,t,e){let n=C_(i,t,e);return!!n&&[fh,ph,mh,gh].some(s=>s.has(n.effectKey))}function Vo(i,t,e){return t.tile===e?t.action.intent():tn(i,t.tile.gx,t.tile.gy)}function P_(i,t,e=null,n=0){let s=null;for(let r of t){let a=i.value(r,e,n);(!s||a>s.value+1e-6)&&(s={tile:r,value:a})}return s}function kR(i,t,e,n){let s=null,r=o=>{(!s||o.value>s.value)&&(s=o)},a=i.danger(e).expected;for(let o of n)for(let l of t){if(!o.reaches(l))continue;let{value:c,kills:h}=o.worth(l),u=h?o.target:null;if(o.dies){r({action:o,tile:l,value:c});continue}let d=o.endsOn?.(l)??l;if(l===e){let f=d===e?t:UR(i,d);r({action:o,tile:l,value:c+P_(i,f,u,o.healed).value});continue}if(o.heals&&i.caution){let f=i.danger(l).expected;if(f>a&&f>bn(i.unit)*RR)continue}r({action:o,tile:l,value:c+i.value(d,u,o.healed)})}return s}function UR({state:i,unit:t},e){return i.hasMoved?[e]:[e,...Vn(i,{...t,x:e.gx,y:e.gy})]}var $o=i=>Ge(i)<hh;function DR(i,t,e,n){let s=en(i,t),r=hs(i,t),a=cs(i)/Math.max(1,i.getLivingUnits().length),o=2*n/(ei(i.units,t).length+2),l=Sa(i,t,e,a).map(c=>{let{chance:h,selfHeal:u,selfCost:d}=c.forecast,f=c.skill?.effectKey==="vodoo"?o:0;return{...c,basic:!c.skill,worth:g=>{let{value:y,kills:m}=c.worth(g);return{value:y+f,kills:m}},urgent:u>d&&$o(t),sure:c.damages&&h*Ms>=uh&&c.most>=bn(c.target)}});for(let c of Pi(i,t))if(!(c.target==="enemy"||c.allIn))for(let h of c.target==="ally"?[t,...r]:[t]){if(!ar(i,t,h,c)||c.notSelf&&h===t)continue;let u=c.effectKey==="possess"?Go(i,h):null;if(u&&!(u.value>0&&Kp(i,t,h,c,uu))||!xs(t,c,()=>!!u?.surelyKills))continue;let d=c.radius?ll(i,t,c):[],f=(u?.value??0)+OR(t,c,d,e);l.push(NR(i,t,h,c,a,s,d,f))}return l}function OR(i,t,e,n){let s={gx:i.x,gy:i.y};return e.reduce((r,a)=>{let{damage:o}=vn(i,i,t,void 0,[a]);return o?r+Wp(a,o,s,n):r},0)}function NR(i,t,e,n,s,r,a,o){let l=vn(t,e,n,s,a),c=(d,f)=>d*xe.heal*($o(f)?xe.urgentHeal:1),h=c(l.heal,e)+c(l.selfHeal-l.selfCost,t)+l.status+o;n.effectKey==="reanimate"&&(h+=xe.reanimate),n.effectKey==="rapid"&&(h+=Math.max(0,...r.map(d=>{let f=Zs(t,d);return f.damage*f.chance}))*.6),l.effects.some(d=>d.stats.rest)&&(h-=Go(i,t).value);let u=l.heal>0&&$o(e)||l.selfHeal>l.selfCost&&$o(t);return{target:e,healed:l.selfHeal-l.selfCost,heals:l.heal>0,damages:o>0,urgent:u,topsUp:dh.has(n.effectKey)&&!u,reaches:e===t?d=>d.gx===t.x&&d.gy===t.y:$p(i.world,e,n.range),worth:()=>({value:h,kills:!1}),intent:()=>di(t,n.index,e)}}var I_=i=>{let t=i.getActiveUnit();return`${i.turnCount}:${i.hasMoved}:${i.hasAttacked}:${t?.id}:${t?.class}`},FR=350,BR=200,du=class{constructor({state:t,controller:e,bus:n,isCPU:s,speed:r=()=>1}){this.state=t,this.controller=e,this.bus=n,this.isCPU=s,this.speed=r,this._busy=!1;let a=()=>this._maybeAct(),o=()=>this._endWithFacing();n.on("playingStarted",a),n.on("turnChanged",a),n.on("actionResolved",a),n.on("initiativeChanged",a),n.on("turnEndRequested",o)}async _endWithFacing(){let t=this.state;if(t.phase!=="playing"||!this.isCPU(t.currentPlayer)||!t.hasMoved||!t.hasAttacked)return;let e=t.getActiveUnit();if(!e||e.hp<=0){await this.controller.dispatch({type:"endTurn"});return}await this.controller.dispatch(_n(t,e))}_maybeAct(){let t=this.state;t.phase!=="playing"||this._busy||this.isCPU(t.currentPlayer)&&(this._busy=!0,this._think())}_think(){let t=this.speed();t>0?setTimeout(()=>this._act(),FR/t):setTimeout(()=>this._think(),BR)}async _act(){let t=this.state;try{if(t.phase!=="playing"||!this.isCPU(t.currentPlayer))return;let e=t.getActiveUnit();if(!e||e.hp<=0){await this.controller.dispatch({type:"endTurn"});return}let n=I_(t);await this.controller.dispatch(uu(t,e)||_n(t,e)),t.phase==="playing"&&I_(t)===n&&await this.controller.dispatch(_n(t,e))}finally{this._busy=!1,t.hasMoved&&t.hasAttacked||this._maybeAct()}}};var fu=class{constructor({view:t,state:e,camera:n,units:s,bus:r}){this.view=t,this.state=e,this.units=s,this.bus=r,this.enabled=!1,this.mapName="Untitled",this.tool="terrain",this.tileType=Q.PATH,this.height=1,this.unitPlayer=1,this.unitClass="knight",this.unitLevel=1,this.unitFacing=ni(this.unitPlayer),this._dirty=!1,this._lastPaintKey=-1;let a=({button:o,ctrl:l})=>o===0&&!l;this.gestures=new ca({view:t,camera:n,isActive:()=>this.enabled,onTap:({gx:o,gy:l},c)=>{a(c)&&this.applyTile(o,l)},draws:o=>o.shift&&a(o),onDraw:({gx:o,gy:l})=>this.applyTile(o,l),onEnd:()=>{this._flushTerrain(),this._lastPaintKey=-1}}),t.container.addEventListener("contextmenu",o=>{this.enabled&&o.preventDefault()})}setEnabled(t){this.enabled=!!t,this._dirty=!1,this.gestures.cancel()}_syncUi(t={}){let e=et.value.editor||{};St({editor:{...e,mapName:this.mapName,tool:this.tool,tileType:this.tileType,height:this.height,unitPlayer:this.unitPlayer,unitClass:this.unitClass,unitLevel:this.unitLevel,unitFacing:{...this.unitFacing},w:this.state.world?.w??0,h:this.state.world?.h??0,unitCount:this.state.units.length,...t}})}setTool(t){this.tool=t,this._syncUi()}setTileType(t){this.tileType=t,this.tool="terrain",this._syncUi()}setHeight(t){this.height=Math.max(0,Math.min(2,t|0)),this.tool="terrain",this._syncUi()}setUnitPlayer(t){this.unitPlayer=t===2?2:1,this.unitFacing=ni(this.unitPlayer),this.tool="unit",this._syncUi()}setUnitClass(t){this.unitClass=t,this.tool="unit",this._syncUi()}setUnitLevel(t){this.unitLevel=Math.max(1,Math.min(3,t|0)),this.tool="unit",this._syncUi()}setUnitFacing(t){let e=Math.sign(t?.dx||0),n=Math.sign(t?.dy||0);Math.abs(e)+Math.abs(n)===1&&(this.unitFacing={dx:e,dy:n},this.tool="unit",this._syncUi())}setMapName(t){this.mapName=String(t||"Untitled"),this._syncUi()}open(t=de.gridW,e=de.gridH){let n=$u(t,e,"Untitled");this.load(n),this.setEnabled(!0)}load(t){let e=ml(t);if(!e.ok)throw new Error(e.error);this.mapName=t.name||"Untitled",this.state.clearUnits(),this.units.clear();let n=Fa(t);this.state.world=n,this.view.setWorld(n),this.bus.emit("worldRebuilt",{}),gl(this.state,t).forEach(s=>this.units.addUnit(s)),this.units.updateBorders(),this.view.requestRender(),this._syncUi({error:""})}serialize(){return Wu(this.state.world,this.state.units,this.mapName)}newBlank(t,e){let n=$u(t||this.state.world.w,e||this.state.world.h,this.mapName);this.load(n)}resize(t,e){t=Math.max(5,Math.min(50,t|0)),e=Math.max(5,Math.min(50,e|0));let n=this.state.world;if(!n||n.w===t&&n.h===e){this._syncUi();return}let s=Array.from({length:e},(l,c)=>Array.from({length:t},(h,u)=>c<n.h&&u<n.w?n.type[c][u]:Q.GRASS)),r=Array.from({length:e},(l,c)=>Array.from({length:t},(h,u)=>c<n.h&&u<n.w?n.height[c][u]:0)),a=this.state.units.filter(l=>l.x<t&&l.y<e),o={version:1,name:this.mapName,w:t,h:e,type:s,height:r,units:a.map(l=>{let c={player:l.player,class:l.class,level:l.level,x:l.x,y:l.y,facing:l.facing||ni(l.player)};return l.tag&&(c.tag=l.tag),l.from&&(c.from=l.from),c})};this.load(o)}_rebuildWorldMeta(){let t=this.state.world,e=Wu(t,[],this.mapName),n=Fa(e);t.path=n.path,t.centerTiles=n.centerTiles,t.topBaseX=n.topBaseX,t.topBaseY=n.topBaseY,t.botBaseX=n.botBaseX,t.botBaseY=n.botBaseY}_flushTerrain(){if(this._dirty){this._rebuildWorldMeta(),this.view.setWorld(this.state.world),this.bus.emit("worldRebuilt",{}),this.units.clear();for(let t of this.state.units)this.units.addUnit(t);this.units.updateBorders(),this.view.requestRender(),this._dirty=!1,this._syncUi()}}applyTile(t,e){let n=this.state.world;if(!n||t<0||t>=n.w||e<0||e>=n.h)return;let s=e*n.w+t;if(s!==this._lastPaintKey){if(this._lastPaintKey=s,this.tool==="erase"){let r=this.state.getUnitAtTile(t,e);r&&(this.state.removeUnit(r),this.units.removeUnit(r),this._syncUi());return}if(this.tool==="unit"){if(!Ne(n,t,e))return;let r=this.state.getUnitAtTile(t,e);r&&(this.state.removeUnit(r),this.units.removeUnit(r));let a=ii({id:this.state.ids.next(),player:this.unitPlayer,classKey:this.unitClass,x:t,y:e,level:this.unitLevel});a.facing={...this.unitFacing},this.state.addUnit(a),this.units.addUnit(a),this.units.updateBorders(),this.view.requestRender(),this._syncUi();return}if(n.type[e][t]=this.tileType,n.height[e][t]=this.height,n.path[e][t]=Ne(n,t,e),this._dirty=!0,!Ne(n,t,e)){let r=this.state.getUnitAtTile(t,e);r&&(this.state.removeUnit(r),this.units.removeUnit(r))}}}};var HR=6e4,zR=Eh(()=>et.value.turnCount),GR=Eh(()=>{let{screen:i,phase:t,menuOpen:e,isHumanTurn:n,draft:s}=et.value;return i!=="game"||e?!1:t==="playing"?!n:t==="draft"&&!!s&&!s.isHumanTurn});function L_(){if(!navigator.wakeLock)return;let i=!1,t=!1,e=null,n=0,s=async()=>{if(!(!i||t||document.hidden||e&&!e.released)){t=!0;try{e=await navigator.wakeLock.request("screen")}catch{}t=!1,i||e?.release()}},r=()=>{i=!1,e?.release()};document.addEventListener("visibilitychange",s),fi(()=>{zR.value,clearTimeout(n),GR.value?(i=!0,s()):n=setTimeout(r,HR)})}var k_=400,Yp=2400,VR=1e3,$R=.54,U_=.7,pu=class{constructor({state:t,units:e,powerups:n,view:s,camera:r,daylight:a,tween:o,playSound:l}){Object.assign(this,{state:t,units:e,powerups:n,view:s,camera:r,daylight:a,tween:o,playSound:l}),this._run=null,this._actors=new Map,this._lastId=0,this._turnPage=null,this._pages=0}get playing(){return!!this._run}async play(t,{title:e=null,hush:n=0,emptied:s=!1,next:r}={}){this.stop();let a=this._run={over:!1},o=()=>this._run!==a,l=this.camera.stance();if(St({cutscene:{title:null,line:null,curtain:!n,skipping:!1,leaving:!1,calm:s}}),!(n&&(await this._wait(n),o()||(await this._drop(),o())))&&(s&&(this.units.clear(),this.powerups.clear()),this.units.bare=!0,await this._set(t),!o())){this._patch({curtain:a.over,title:a.over?null:e}),t.from&&this._look(t.at,Yp),e&&await this._hold(Yp);for(let c of t.beats){if(a.over||o())break;await this._play(c)}o()||(await this._drop(),!o()&&(this._strike(s),this.camera.stand(l),this._run=null,r?.(),!this._run&&(this._patch({curtain:!1,leaving:!0,skipping:!1}),await this._wait(k_),this._run||St({cutscene:null}))))}}next(){let t=this._turnPage;this._turnPage=null,t?.()}async skip(){let t=this._run;if(!t||t.over)return;t.over=!0;let e=this._drop();this.next(),await e,this._run===t&&this._patch({skipping:!0})}stop(){this._run&&this._strike(!1),this._run=this._turnPage=null,et.value.cutscene&&St({cutscene:null})}async _set(t){this._preload(t);for(let[r,[a,o]]of Object.entries(t.cast??{}))this._place(r,Ts[r],a,o);for(let[r,[,,a]]of Object.entries(t.cast??{}))a&&this._face(r,a);let[e,n]=t.at;this.state.units.filter(r=>r.player===1&&r.hp>0&&!r.tag).slice(0,t.squad?.length??0).forEach((r,a)=>{let[o,l]=t.squad[a],c=`squad-${a}`;this._place(c,r,o,l),this._face(c,[e,n])}),t.light&&this.daylight.set(t.light),this._look(t.from??t.at,0),await Promise.all([this.view.terrainReady,...[...this._actors.values()].map(r=>this.units.figures.get(r.id).ready)])}_preload({beats:t}){let e=new Set(t.map(n=>n.say).filter(Boolean));for(let n of e)new Image().src=Gn(`portraits/${Ts[n].class}.webp`)}_place(t,{class:e,player:n,level:s=1},r,a){let o=ii({id:--this._lastId,player:n,classKey:e,x:r,y:a,level:s});return this._actors.set(t,o),this.units.addUnit(o),o}_actor(t){if(!this._actors.has(t)){let{class:e,player:n,tag:s}=Ts[t],r=this.state.units.find(a=>a.class===e&&a.player===n&&(!s||a.tag===s));this._actors.set(t,{...r})}return this._actors.get(t)}_strike(t){if(!t){for(let e of this._actors.values()){let n=this.state.getUnitById(e.id);n?this.units.addUnit(n):this.units.removeUnit(e)}this.units.bare=!1}this._actors.clear()}_play(t){return t.say?this._say(t.say,t.text):t.tell?this._read({text:t.tell}):t.all?Promise.all(t.all.map(e=>this._play(e))):(et.value.cutscene.line&&this._patch({line:null}),t.title?this._title(t.title):t.look?this._look(t.look):t.enter?this._enter(t):t.walk?this._walk(this._actor(t.walk),t.to):t.face?this._face(t.face,t.to):t.cast?this._cast(this._actor(t.cast),t.skill):t.fade?this._fade(t.fade):t.sound?this.playSound(t.sound):t.shake?this.view.shake(t.shake,900):this._wait(t.wait))}_say(t,e){let{name:n,class:s,player:r}=Ts[t];return this.units.animateSpeak(this._actor(t)),this._read({text:e,name:n,class:s,player:r})}_read(t){return this._patch({line:{...t,id:++this._pages}}),new Promise(e=>{this._turnPage=e})}async _title(t){this._patch({title:{name:t}}),await this._hold(Yp*1.5)}_tile(t){return Array.isArray(t)?{x:t[0],y:t[1]}:this._actor(t)}_look(t,e=VR){let{x:n,y:s}=this._tile(t),r=this.camera.offset.clone().multiplyScalar($R),a=this.view.worldPos(n,s),o=Math.hypot(r.x,r.z)||1;return a.x+=r.x/o*U_,a.z+=r.z/o*U_,this.camera.glide(a,r,e)}async _enter({enter:t,at:[e,n],to:s}){let r=this._place(t,Ts[t],e,n);this.units.animateArrive(r),await this._walk(r,s)}async _walk(t,[e,n]){let s=Qo(this.state.world,t.x,t.y,e,n,[],t);if(!s||s.length<2)return;await this.units.animateMove(t,s);let r=s.at(-1),a=s.at(-2);Object.assign(t,{x:e,y:n,facing:{dx:r.x-a.x,dy:r.y-a.y}})}_face(t,e){let n=this._actor(t),{x:s,y:r}=this._tile(e);s===n.x&&r===n.y||(n.facing={dx:s-n.x,dy:r-n.y},this.units.syncFacing(n))}_cast(t,e){return this.playSound("spell"),this.units.animateSkill(t,null,Oi[t.class].find(n=>n.name===e))}async _fade(t){await this.units.animateVanish(this._actor(t))}_patch(t){let{cutscene:e}=et.value;e&&St({cutscene:{...e,...t}})}_drop(){return this._patch({curtain:!0,line:null,title:null}),this._wait(k_)}_wait(t){return new Promise(e=>{this.tween.add({duration:t,onUpdate(){},onComplete:e})})}async _hold(t){let e=this._run;await Promise.race([this._wait(t),new Promise(n=>{this._turnPage=n})]),this._run===e&&(this._turnPage=null,this._patch({title:null}))}};var WR=14,XR=60,qR=1600,KR=1100;function YR(){if(i_())return;let i=document.getElementById("canvas-wrap"),t=new qo,e=new jo({seed:Date.now()});e.world=Lu({w:de.gridW,h:de.gridH,centerPlazaRadius:de.centerPlazaRadius,seed:e.rng.next()*1e9});let n=new pl(e,t),s=iy(i,e,t);n.setAnimator(s.animator);let r=new oh(s.view,s.tween),a=S=>n.dispatch(S),o=S=>a(S),l=()=>et.value.preferences,c=new wh({state:e,bus:t,dispatch:o,speed:()=>m()}),h=new _h({view:s.view,state:e,controller:n,camera:r,highlights:s.highlights,bus:t,dispatch:o,rally:c,units:s.units,choosesFacing:()=>l().chooseFacing}),u=new fu({view:s.view,state:e,camera:r,units:s.units,bus:t});Cx(e,t,c);let d=new ou(l().volume);p_(t,e,d);let f=new pu({state:e,units:s.units,powerups:s.powerups,view:s.view,camera:r,daylight:s.daylight,tween:s.tween,playSound:S=>d.play(S)}),g=new lu,y=new cu(S=>d.play(S));fi(()=>{let{screen:S,gameOver:st,cutscene:it}=et.value;it?.calm?g.setScene("menu"):g.setScene(st?null:S==="game"?"battle":"menu"),g.setVolume(l().musicVolume),y.setActive(S==="game"&&(!st||!!it))});let m=()=>{let{menuOpen:S,gameMode:st,skipping:it,cutscene:yt}=et.value;return yt?yt.skipping?XR:1:S&&st!=="online"?0:it?WR:l().speed};fi(()=>{s.tween.timeScale=m(),d.muted=et.value.skipping,d.setVolume(l().volume)}),t.on("turnChanged",()=>{let S=e.isHumanTurn()&&!c.controls();et.value.skipping&&(S||e.gameMode==="cvcpu")&&St({skipping:!1})});let p=()=>s.highlights.clear();t.on("draftStarted",p),t.on("draftTurnChanged",()=>{e.draft.pendingClassKey||p()}),t.on("draftPickChosen",({placementTiles:S})=>{if(!S?.length||(s.highlights.show(S,"placement"),!et.value.draft?.isHumanTurn))return;let st=S[S.length>>1];r.centerOn(st.gx,st.gy)}),t.on("unitPlaced",p),t.on("draftComplete",p);let _=S=>e.isCPUPlayer(S);new su({state:e,controller:n,bus:t,isCPU:_}),new du({state:e,controller:n,bus:t,isCPU:_,speed:m});let x=({unit:S}={})=>{S&&r.centerOn(S.x,S.y)};t.on("turnChanged",x),t.on("playingStarted",x),t.on("controlPassed",x),s.units.cameraFollow=(S,st)=>{f.playing||r.follow(S,st,e.isHumanTurn()&&!c.controls()?"loose":"close")};let w=null;t.on("draftComplete",()=>{St({battleStart:!0,draft:null}),Z?.netplay.hold(),w=setTimeout(()=>{n.startPlaying(),Z?.netplay.markReady(),St({battleStart:!1})},qR)});let C=()=>{let S=et.value.danger&&e.phase==="playing",st=e.isHumanTurn()?e.currentPlayer:e.localPlayerNumber;s.highlights.showDanger(S?g_(e,e.getLivingUnits().filter(it=>it.player!==st)):[])};for(let S of["turnChanged","actionResolved","unitDied","worldRebuilt","gameOver"])t.on(S,C);let E=()=>{let S=e.phase==="playing"?c.views():[];s.highlights.showRally(S.find(st=>st.player===e.currentPlayer)??S[0])};for(let S of["rallyChanged","turnChanged","actionResolved","unitDied"])t.on(S,E);let A=null,F=1,v=0,T=null;function B(){T!=null&&(clearTimeout(T),T=null)}function q(){clearTimeout(w),f.stop(),c.reset(),St({menuOpen:!1,battleStart:!1,skipping:!1,actionPreview:null,previewUnit:null,danger:!1})}let j=null;function L(S,{continueSeries:st=!1}={}){B(),q(),j=S,u.setEnabled(!1),h.enabled=!0,e.gameMode=S.mode,e.story=null,e.aiDifficulty=S.aiDifficulty||ti,e.aiDraftPreference=S.aiDraftPreference||"auto";let it=S.seed!=null?S.seed:Date.now()>>>0;S.mode==="cvcpu"?st||(A={...S},delete A.seed,F=Math.max(1,Number(S.numGames)||1),v=0,v0()):(A=null,F=1,v=0);let yt=(S.mode==="pvp"||S.mode==="online")&&S.mapMode==="short",vt=Math.min(S.numUnits||de.draftPicksPerPlayer,12);e.settings=Ra({gridW:yt?27:S.gridW||de.gridW,gridH:yt?15:S.gridH||de.gridH,centerPlazaRadius:yt?.35:S.centerPlazaRadius||de.centerPlazaRadius,maxTurns:yt?Ea(vt,n0.maxTurns):S.maxTurns||Ea(vt),draftPicksPerPlayer:vt,moveDurationMs:S.moveDurationMs!=null?S.moveDurationMs:de.moveDurationMs}),e.rng.reseed(it),e.clearUnits(),e.world=Lu({w:e.settings.gridW,h:e.settings.gridH,centerPlazaRadius:e.settings.centerPlazaRadius,seed:it}),s.view.setWorld(e.world),t.emit("worldRebuilt",{}),h.clearSelection(),St({screen:"game",phase:"draft",gameMode:S.mode,gameOver:null,battleStart:!1,previewUnit:null,story:null}),Bu(n.ctx)}function N(S){B(),q(),A=null,u.setEnabled(!1),h.enabled=!0,ut();let st=pa(S.id),it=Date.now()>>>0;e.gameMode="story",e.story={stageId:S.id,stageIndex:st,objectives:S.objectives||{win:[{type:"eliminate"}],lose:[]}},e.aiDifficulty=et.value.storyDifficulty,e.aiDraftPreference="auto",e.playerNames={1:"You",2:"Enemy"},e.localPlayerNumber=1,e.settings=Ra({gridW:S.map.w,gridH:S.map.h,maxTurns:Ax(S,e.aiDifficulty),draftPicksPerPlayer:S.maxPlayerUnits||de.draftPicksPerPlayer,moveDurationMs:de.moveDurationMs}),e.rng.reseed(it),e.clearUnits(),s.units.clear(),e.world=zh(S),s.view.setWorld(e.world),t.emit("worldRebuilt",{}),gl(e,{...S.map,units:ma(S,e.aiDifficulty)}).forEach(yt=>s.units.addUnit(yt)),s.units.updateBorders(),h.clearSelection(),St({screen:"game",phase:"draft",gameMode:"story",gameOver:null,battleStart:!1,previewUnit:null,story:{stageId:S.id,stageIndex:st,objectives:[]}})}function W(S){let st=ki(S);st&&(N(st),D(st,"before",()=>{Bu(n.ctx,{players:[1],picksPerPlayer:st.maxPlayerUnits,classPool:Hh(st.classPool)}),r.centerOn(Math.floor(e.world.w/2),Math.floor(e.world.h/2))}))}function Y(S,st,it,yt=0){h.enabled=!1,f.play(ku[S.id][st],{title:st==="before"?{over:`Stage ${pa(S.id)+1}`,name:S.name}:null,emptied:st==="after",hush:yt,next(){h.enabled=!0,St({seenScenes:lx(`${S.id}/${st}`)}),it?.()}})}function D(S,st,it,yt){et.value.seenScenes.includes(`${S.id}/${st}`)||!ku[S.id]?.[st]?it?.():Y(S,st,it,yt)}t.on("gameOver",({outcome:S,stageId:st})=>{S==="win"&&st&&D(ki(st),"after",null,KR)}),t.on("gameOver",()=>{if(e.gameMode!=="cvcpu"||!A)return;if(v++,v<F){let st=et.value.gameOver;st&&St({gameOver:{...st,classRecord:null}}),B(),T=setTimeout(()=>{T=null,L({...A},{continueSeries:!0})},2e3)}});function U(){B(),q(),A=null,F=1,v=0,e.phase="draft",e.story=null,u.setEnabled(!1),h.enabled=!0,h.clearSelection(),s.units.clear(),e.clearUnits(),St({screen:"mode-select",gameOver:null,battleStart:!1,draft:null,previewUnit:null,selectedUnit:null,editor:null,story:null})}function K(S){let st=new Blob([JSON.stringify(S,null,2)],{type:"application/json"}),it=URL.createObjectURL(st),yt=document.createElement("a"),vt=String(S.name||"map").replace(/[^\w-]+/g,"_").slice(0,40);yt.href=it,yt.download=`${vt||"map"}.json`,yt.click(),URL.revokeObjectURL(it)}let Z=null,nt=null,H=0,J="",ht="Player 1",pt="Player 2";function ut(){Z?.clock?.stop(),Z?.transport.close(),Z=null,a=S=>n.dispatch(S)}function Et(S,st){e.localPlayerNumber=S,e.playerNames={1:st[1]||"Player 1",2:st[2]||"Player 2"},a=it=>Z.netplay.sendLocal(it),L({mode:"online",mapMode:nt.mapMode,numUnits:nt.numUnits,seed:H}),Z.netplay.markReady(),St({online:null})}function Rt(S,st){Z.netplay=new iu({transport:Z.transport,controller:n,localPlayerNumber:S,onOutOfStep:Ct}),Z.clock=new ru({state:e,bus:t,netplay:Z.netplay,onChange:it=>St({clock:it})}),Et(S,st)}function Ct(){Z.transport.close(),$t()}function $t(){Z?.clock?.stop();let{online:S,screen:st,gameOver:it}=et.value;S?.view!=="lost"&&(S?St({online:{...S,waiting:!1,error:"Connection lost."}}):st==="game"&&!it&&St({online:{view:"lost",error:""}}))}z.onlineStart=S=>{nt=S,ut(),St({online:{view:"menu",error:""}})},z.onlineCancel=()=>{ut(),St({online:null})},z.onlineHost=async S=>{J=S||"Player 1",H=(Date.now()^Math.random()*4294967295)>>>0;let st=new Ho;Z={transport:st,netplay:null},st.onOpen=()=>Rt(1,{1:J,2:pt}),st.onClose=$t;try{let it=await st.createOffer(),yt=btoa(JSON.stringify({sdp:it,seed:H,cfg:nt,name:J}));St({online:{view:"hosting",offer:yt,error:""}})}catch(it){St({online:{view:"menu",error:it.message||"Failed to create offer."}})}},z.onlineHostConnect=async S=>{if(!(!Z||!Z.transport))try{let{sdp:st,name:it}=JSON.parse(atob(String(S).trim()));pt=it||"Player 2";let yt=et.value.online||{};St({online:{...yt,error:"",waiting:!0}}),await Z.transport.acceptAnswer(st)}catch(st){let it=et.value.online||{};St({online:{...it,waiting:!1,error:st.message||"Invalid reply code."}})}},z.onlineJoin=async(S,st)=>{J=st||"Player 2";try{let it=JSON.parse(atob(String(S).trim()));H=it.seed,nt=it.cfg||{mapMode:"long",numUnits:de.draftPicksPerPlayer},ht=it.name||"Player 1";let yt=new Ho;Z={transport:yt,netplay:null},yt.onOpen=()=>Rt(2,{1:ht,2:J}),yt.onClose=$t;let vt=await yt.acceptOffer(it.sdp),ve=btoa(JSON.stringify({sdp:vt,name:J}));St({online:{view:"joined",answer:ve,error:""}})}catch(it){St({online:{view:"joining",error:it.message||"Invalid host code."}})}},z.startMatch=S=>L(S),z.toModeSelect=()=>{ut(),U()},z.openStorySelect=()=>{ut(),q(),e.phase="draft",B(),A=null,u.setEnabled(!1),h.enabled=!0,h.clearSelection(),s.units.clear(),e.clearUnits(),e.story=null,St({screen:"story-select",gameOver:null,battleStart:!1,draft:null,previewUnit:null,selectedUnit:null,editor:null,story:null,unlockedStageIndex:Nh()})},z.startStage=S=>W(S),z.watchScenes=S=>{let st=ki(S),it=Nh()>pa(S)||!!et.value.stars[S];N(st),Y(st,"before",()=>{it?Y(st,"after",z.openStorySelect):z.openStorySelect()})},z.nextLine=()=>f.next(),z.skipCutscene=()=>f.skip(),z.setStoryDifficulty=S=>St({storyDifficulty:hx(S)}),z.retryStage=()=>{let S=e.story?.stageId||et.value.gameOver?.stageId;S&&W(S)},z.nextStage=()=>{let S=et.value.gameOver,st=S?.nextStageIndex!=null?S.nextStageIndex:e.story?e.story.stageIndex+1:-1,it=Rn[st];it?W(it.id):z.openStorySelect()},z.draftPick=S=>{e.gameMode==="online"&&n.currentDraftPlayer!==e.localPlayerNumber||o({type:"draftPick",classKey:S})},z.attack=()=>h.enterAttackMode(),z.skill=S=>h.enterSkillMode(S),z.endTurn=()=>h.endTurn(),z.confirmFacing=()=>h.confirmFacing(),z.undoMove=()=>h.undoMove(),z.confirmAction=()=>h.commitFocused(),z.cancel=()=>h.cancel(),z.planRally=()=>h.enterRallyMode(),z.startRally=()=>c.confirm(),z.toggleRallyUnit=(S,st)=>c.toggle(S,st),z.stopRally=S=>c.stop(S),z.openSkills=()=>{let{isHumanTurn:S,actionState:st,availableSkills:it,skillsOpen:yt}=et.value;S&&!st.hasAttacked&&it.length&&St({skillsOpen:!yt})},z.toggleDanger=()=>{St({danger:!et.value.danger}),C()},z.followUnit=(S,st)=>s.tags.follow(S,st),z.previewDamage=(S,st)=>s.tags.preview(S,st),z.setPreference=(S,st)=>St({preferences:px({...l(),[S]:st})}),z.toggleMusic=()=>z.setPreference("musicVolume",l().musicVolume>0?0:Fh.musicVolume),z.cycleSpeed=()=>z.setPreference("speed",l().speed===2?1:2),z.skipTurn=()=>St({skipping:!0}),z.playSound=S=>d.play(S),z.openMenu=()=>St({menuOpen:!0}),z.closeMenu=()=>St({menuOpen:!1}),z.restart=()=>e.story?W(e.story.stageId):L(j),z.quit=()=>e.story?z.openStorySelect():z.toModeSelect(),new jh({input:h,state:e,view:s.view,camera:r,actions:z,isPlaying:()=>et.value.screen==="game"&&!et.value.menuOpen&&!et.value.gameOver&&!f.playing,describe:S=>St({cursorText:y_(e,h,S)})}),z.openEditor=()=>{ut(),B(),A=null,e.story=null,h.clearSelection(),h.enabled=!1,s.units.clear(),e.clearUnits(),St({screen:"editor",gameOver:null,battleStart:!1,draft:null,previewUnit:null,selectedUnit:null,editor:{},story:null}),u.open(de.gridW,de.gridH),r.centerOn(Math.floor(e.world.w/2),Math.floor(e.world.h/2))},z.closeEditor=()=>{u.setEnabled(!1),U()},z.editorSetTool=S=>u.setTool(S),z.editorSetTileType=S=>u.setTileType(S),z.editorSetHeight=S=>u.setHeight(S),z.editorSetUnitPlayer=S=>u.setUnitPlayer(S),z.editorSetUnitClass=S=>u.setUnitClass(S),z.editorSetUnitLevel=S=>u.setUnitLevel(S),z.editorSetUnitFacing=S=>u.setUnitFacing(S),z.editorSetName=S=>u.setMapName(S),z.editorResize=(S,st)=>u.resize(S,st),z.editorNew=()=>u.newBlank(),z.editorSave=()=>K(u.serialize()),z.editorLoad=S=>{try{u.load(S)}catch(st){St({editor:{...et.value.editor||{},error:st.message||"Invalid map."}})}},z.editorError=S=>{St({editor:{...et.value.editor||{},error:S||"Error."}})},St({screen:"mode-select"}),s_(),L_(),Qx(s.view.terrainReady)}await jx();YR();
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
