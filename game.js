var To=class{constructor(){this._handlers=new Map}on(t,e){let n=this._handlers.get(t);return n||(n=new Set,this._handlers.set(t,n)),n.add(e),()=>n.delete(e)}emit(t,e){let n=this._handlers.get(t);if(n)for(let s of[...n])s(e)}};var oe={gridW:35,gridH:25,centerPlazaRadius:.29,maxTurns:200,draftPicksPerPlayer:7,moveDurationMs:300},mp={gridW:27,gridH:15,centerPlazaRadius:.35,maxTurns:100},R_=20;function ca(i,t=oe.maxTurns){return t+Math.max(0,i-oe.draftPicksPerPlayer)*R_}var gp=45,yp=30,Eo=3,ha=typeof window<"u"&&(window.location.hostname==="localhost"||window.location.hostname==="127.0.0.1"||window.location.search.includes("dev=1"));function ua(i={}){return{...oe,...i}}var Ao=class{constructor(t=1){this._next=t}next(){return this._next++}reset(t=1){this._next=t}};function C_(i){let t=0;for(let e=0;e<i.length;e++)t=Math.imul(31,t)+i.charCodeAt(e),t=t>>>0;return t}function Gh(i){let t=typeof i=="string"?C_(i):i>>>0;return function(){t=t+1831565813>>>0;let n=Math.imul(t^t>>>15,t|1);return n=(n^n>>>7)>>>0,n/4294967296}}var Ro=class{constructor(t=Date.now()){this.reseed(t)}reseed(t){this.seed=t,this._next=Gh(t)}next(){return this._next()}range(t,e){return t+this._next()*(e-t)}int(t,e){return Math.floor(t+this._next()*(e-t+1))}pick(t){return t[Math.floor(this._next()*t.length)]}shuffle(t){for(let e=t.length-1;e>0;e--){let n=Math.floor(this._next()*(e+1));[t[e],t[n]]=[t[n],t[e]]}return t}};var Co=[{value:"easy",label:"Easy"},{value:"normal",label:"Normal"},{value:"hard",label:"Hard"}],jn="normal",$h="easy",Ri={easy:{plans:!1,weighs:!1,draft:"balanced"},normal:{plans:!0,weighs:!1,draft:"balanced"},hard:{plans:!0,weighs:!0,draft:"strongest"}},ye={kill:12,finishing:1.5,threat:.15,crowd:.4,outnumbered:3,death:25,heal:.9,urgentHeal:1.5,reanimate:14,sacrifice:6,levelUp:14,approach:2.6,engage:1.5,center:14,powerup:4,company:.15,formation:.6};var Po=class{constructor({seed:t}={}){this.settings=ua(),this.rng=new Ro(t??Date.now()),this.ids=new Ao(1),this.world=null,this.units=[],this.unitById=new Map,this.unitAtTileKey=new Map,this.phase="draft",this.gameMode="pvp",this.turnCount=0,this.round=1,this.currentPlayer=1,this.initiativeOrder=[],this.currentTurnIndex=0,this.hasMoved=!1,this.hasAttacked=!1,this.possession=null,this.lastMove=null,this.deadCorpseCount=0,this.deathOrderSeq=0,this.powerups=new Map,this.powerupSpawnedTurnsLeft={30:!1,20:!1,10:!1},this.draft=P_(),this.story=null,this.localPlayerNumber=1,this.playerNames={1:"Player 1",2:"Player 2"},this.missedTurns={1:0,2:0},this.aiDifficulty=jn,this.aiDraftPreference="auto"}tileKey(t,e){return e*this.world.w+t}addUnit(t){return this.units.push(t),this.unitById.set(t.id,t),t.hp>0&&this.unitAtTileKey.set(this.tileKey(t.x,t.y),t),t}getUnitById(t){return this.unitById.get(t)||null}getUnitAtTile(t,e){let n=this.unitAtTileKey.get(this.tileKey(t,e));return n&&n.hp>0?n:null}updateUnitTileIndex(t,e,n){if(e!=null&&n!=null){let s=this.tileKey(e,n);this.unitAtTileKey.get(s)===t&&this.unitAtTileKey.delete(s)}t.hp>0&&this.unitAtTileKey.set(this.tileKey(t.x,t.y),t)}removeUnitFromTileIndex(t){let e=this.tileKey(t.x,t.y);this.unitAtTileKey.get(e)===t&&this.unitAtTileKey.delete(e)}removeUnit(t){let e=this.units.indexOf(t);e>=0&&this.units.splice(e,1),this.unitById.delete(t.id),this.removeUnitFromTileIndex(t)}rebuildIndexes(){this.unitById.clear(),this.unitAtTileKey.clear();for(let t of this.units)this.unitById.set(t.id,t),t.hp>0&&this.unitAtTileKey.set(this.tileKey(t.x,t.y),t)}clearUnits(){this.units=[],this.unitById.clear(),this.unitAtTileKey.clear(),this.ids.reset(1),this.deadCorpseCount=0,this.deathOrderSeq=0}getLivingUnits(){return this.units.filter(t=>t.hp>0)}getLivingUnitsForPlayer(t){return this.units.filter(e=>e.hp>0&&e.player===t)}roundsLeft(){let t=this.settings.maxTurns-this.turnCount;return Math.ceil(t/Math.max(1,this.getLivingUnits().length))}getTurnUnit(){return this.initiativeOrder.length?this.getUnitById(this.initiativeOrder[this.currentTurnIndex]):null}getActiveUnit(){return this.possession?this.getUnitById(this.possession.unitId):this.getTurnUnit()}turnId(){return this.phase==="draft"?`pick ${this.draft.pickIndex}`:`turn ${this.turnCount}`}isHumanTurn(){return this.isLocalHuman(this.currentPlayer)}isLocalHuman(t){return this.gameMode==="online"?t===this.localPlayerNumber:!this.isCPUPlayer(t)}isCPUPlayer(t){return this.gameMode==="pvcpu"&&t===2||this.gameMode==="story"&&t===2||this.gameMode==="cvcpu"}};function P_(){return{order:[],totalPicks:0,pickIndex:0,pickCountByPlayer:{1:0,2:0},availableClasses:new Set,classOrder:[],pendingClassKey:null,selectedClassKey:null,placementTiles:[]}}var st={PATH:0,GRASS:1,TREE:2,WATER:3,ROCK:4,BASE_TOP:5,BASE_BOTTOM:6,CENTER:7},_p={[st.PATH]:2976557,[st.GRASS]:2968109,[st.TREE]:1719578,[st.WATER]:1989278,[st.ROCK]:4872778,[st.BASE_TOP]:8014410,[st.BASE_BOTTOM]:4872826,[st.CENTER]:13940810};var kn=(i,t,e)=>e*i.w+t;function Be(i,t,e){if(t<0||t>=i.w||e<0||e>=i.h)return!1;let n=i.type[e][t];return!(n===st.TREE||n===st.WATER||n===st.ROCK)}function xp(i,t,e,n,s){let r=n.x,a=n.y,o=n.x-e.x,l=n.y-e.y,c=Math.abs(o)>=Math.abs(l)?o>0?1:o<0?-1:0:0,h=Math.abs(l)>Math.abs(o)?l>0?1:l<0?-1:0:0;if(c===0&&h===0)return{newGx:r,newGy:a,collisionDamage:0};let u=0;for(let d=0;d<s;d++){let f=r+c,g=a+h,y=f<0||f>=i.w||g<0||g>=i.h,p=!Be(i,f,g),m=t.some(x=>x.hp>0&&x.id!==n.id&&x.x===f&&x.y===g);if(y||p||m){let x=Math.max(1,u*3+Math.ceil((e.str||0)*.3));return{newGx:r,newGy:a,collisionDamage:x}}r=f,a=g,u++}return{newGx:r,newGy:a,collisionDamage:0}}function I_(i,t,e,n){let s=[],r=i,a=t,o=e,l=n,c=Math.abs(o-r),h=Math.abs(l-a),u=r<o?1:-1,d=a<l?1:-1,f=c-h;for(;s.push({x:r,y:a}),!(r===o&&a===l);){let g=2*f;g>-h&&(f-=h,r+=u),g<c&&(f+=c,a+=d)}return s}function Ue(i,t,e,n,s){let r=I_(t,e,n,s);for(let a=1;a<r.length-1;a++){let o=r[a];if(!Be(i,o.x,o.y))return!1}return!0}function Ci(i,t,e,n,s,r){let a=new Map;a.set(kn(i,t,e),0);let o=[{x:t,y:e,d:0}],l=0,c=[[0,1],[0,-1],[1,0],[-1,0]],h=s!=null&&r!=null,u=h?new Set(s.filter(d=>d.hp>0&&d.player!==r.player).map(d=>kn(i,d.x,d.y))):null;for(;l<o.length;){let{x:d,y:f,d:g}=o[l++];if(!(g>=n))for(let[y,p]of c){let m=d+y,x=f+p;if(!Be(i,m,x)||h&&u.has(kn(i,m,x)))continue;let _=kn(i,m,x);if(a.has(_))continue;let M=g+1;a.set(_,M),o.push({x:m,y:x,d:M})}}return a}function Zs(i,t,e,n){let s=new Map,r=Math.max(0,t-n),a=Math.min(i.w-1,t+n),o=Math.max(0,e-n),l=Math.min(i.h-1,e+n);for(let c=o;c<=l;c++)for(let h=r;h<=a;h++){let u=Math.abs(h-t)+Math.abs(c-e);u>=1&&u<=n&&s.set(kn(i,h,c),u)}return s}function vp(i,t,e,n,s,r,a){return Wh(i,t,e,[{gx:n,gy:s}],r,a)?.path??null}function Wh(i,t,e,n,s,r){if(!n||n.length===0)return null;let a=kn(i,t,e),o=new Set;for(let g=0;g<n.length;g++){let y=n[g];y&&y.gx!=null&&y.gy!=null&&o.add(kn(i,y.gx,y.gy))}if(o.size===0)return null;if(o.has(a))return{path:[{x:t,y:e}],target:{gx:t,gy:e}};let l=new Set(s.filter(g=>g.hp>0&&g.player!==r.player).map(g=>kn(i,g.x,g.y))),c=new Map,h=[{x:t,y:e}],u=0;c.set(a,null);let d=[[0,1],[0,-1],[1,0],[-1,0]],f=(g,y)=>Be(i,g,y)&&!l.has(kn(i,g,y));for(;u<h.length;){let{x:g,y}=h[u++],p=kn(i,g,y);if(o.has(p)){let m=[],x={x:g,y};for(;x;)m.unshift(x),x=c.get(kn(i,x.x,x.y));return{path:m,target:{gx:g,gy:y}}}for(let m=0;m<d.length;m++){let x=g+d[m][0],_=y+d[m][1],M=kn(i,x,_);c.has(M)||f(x,_)&&(c.set(M,{x:g,y}),h.push({x,y:_}))}}return null}function L_(i){return{hw:i.w*.95/2,hh:i.h*.95/2}}function da(i,t){let{hw:e,hh:n}=L_(i),s=Math.floor((t.x+e)/.95),r=Math.floor((t.z+n)/.95);return s<0||s>=i.w||r<0||r>=i.h?null:{gx:s,gy:r}}var He=["knight","mage","monk","ghoul","lancer","hunter","assassin","berserker","witch","ninja","samurai","werewolf","paladin","exorcist","bandit","ranger","blacksmith","alchemist","vampire","necromancer","barbarian","cannibal","shaman","oracle","amazon","gladiator","druid","demon","fallen","treant"],ie={knight:{name:"Knight",gender:"male",role:"tank",hp:27,maxHp:27,mp:5,maxMp:5,str:14,agi:8,vit:14,dex:10,luk:4,int:7,range:1},mage:{name:"Mage",gender:"female",role:"caster",hp:16,maxHp:16,mp:22,maxMp:22,str:3,agi:3,vit:5,dex:4,luk:13,int:17,range:1},monk:{name:"Monk",gender:"male",role:"support",hp:24,maxHp:24,mp:13,maxMp:13,str:10,agi:10,vit:12,dex:9,luk:11,int:10,range:1},ghoul:{name:"Ghoul",gender:"male",role:"tank",hp:23,maxHp:23,mp:6,maxMp:6,str:12,agi:9,vit:9,dex:11,luk:9,int:5,range:1},lancer:{name:"Lancer",gender:"female",role:"melee",hp:22,maxHp:22,mp:7,maxMp:7,str:13,agi:11,vit:10,dex:7,luk:5,int:8,range:2},hunter:{name:"Hunter",gender:"female",role:"ranged",hp:18,maxHp:18,mp:9,maxMp:9,str:7,agi:5,vit:7,dex:16,luk:12,int:5,range:8},assassin:{name:"Assassin",gender:"female",role:"melee",hp:20,maxHp:20,mp:10,maxMp:10,str:9,agi:14,vit:6,dex:14,luk:10,int:4,range:1},berserker:{name:"Berserker",gender:"male",role:"tank",hp:30,maxHp:30,mp:3,maxMp:3,str:15,agi:7,vit:13,dex:8,luk:6,int:1,range:1},witch:{name:"Witch",gender:"female",role:"caster",hp:16,maxHp:16,mp:24,maxMp:24,str:5,agi:6,vit:4,dex:5,luk:14,int:14,range:3},ninja:{name:"Ninja",gender:"female",role:"melee",hp:21,maxHp:21,mp:11,maxMp:11,str:8,agi:15,vit:7,dex:12,luk:8,int:9,range:1},samurai:{name:"Samurai",gender:"male",role:"melee",hp:24,maxHp:24,mp:8,maxMp:8,str:11,agi:12,vit:8,dex:14,luk:7,int:6,range:1},werewolf:{name:"Werewolf",gender:"male",role:"tank",hp:25,maxHp:25,mp:4,maxMp:4,str:14,agi:13,vit:11,dex:6,luk:6,int:3,range:1},paladin:{name:"Paladin",gender:"male",role:"support",hp:26,maxHp:26,mp:12,maxMp:12,str:12,agi:8,vit:16,dex:8,luk:10,int:11,range:1},exorcist:{name:"Exorcist",gender:"male",role:"support",hp:21,maxHp:21,mp:14,maxMp:14,str:7,agi:5,vit:9,dex:6,luk:15,int:13,range:1},bandit:{name:"Bandit",gender:"male",role:"melee",hp:20,maxHp:20,mp:6,maxMp:6,str:9,agi:14,vit:6,dex:15,luk:13,int:4,range:1},ranger:{name:"Ranger",gender:"female",role:"ranged",hp:19,maxHp:19,mp:10,maxMp:10,str:8,agi:10,vit:8,dex:13,luk:7,int:6,range:5},blacksmith:{name:"Blacksmith",gender:"female",role:"support",hp:25,maxHp:25,mp:8,maxMp:8,str:13,agi:8,vit:12,dex:11,luk:12,int:2,range:1},alchemist:{name:"Alchemist",gender:"female",role:"ranged",hp:17,maxHp:17,mp:13,maxMp:13,str:6,agi:6,vit:10,dex:5,luk:8,int:11,range:5},vampire:{name:"Vampire",gender:"female",role:"caster",hp:18,maxHp:18,mp:16,maxMp:16,str:10,agi:12,vit:3,dex:4,luk:3,int:12,range:1},necromancer:{name:"Necromancer",gender:"male",role:"caster",hp:20,maxHp:20,mp:20,maxMp:20,str:4,agi:4,vit:7,dex:3,luk:11,int:15,range:1},barbarian:{name:"Barbarian",gender:"male",role:"tank",hp:40,maxHp:40,mp:4,maxMp:4,str:16,agi:4,vit:15,dex:6,luk:3,int:2,range:1},cannibal:{name:"Cannibal",gender:"male",role:"ranged",hp:22,maxHp:22,mp:7,maxMp:7,str:6,agi:11,vit:2,dex:13,luk:9,int:7,range:4},shaman:{name:"Shaman",gender:"male",role:"tank",hp:17,maxHp:17,mp:21,maxMp:21,str:4,agi:3,vit:3,dex:3,luk:16,int:16,range:4},oracle:{name:"Oracle",gender:"female",role:"support",hp:19,maxHp:19,mp:19,maxMp:19,str:5,agi:7,vit:4,dex:10,luk:14,int:10,range:3},amazon:{name:"Amazon",gender:"female",role:"ranged",hp:23,maxHp:23,mp:5,maxMp:5,str:11,agi:9,vit:11,dex:7,luk:4,int:3,range:3},gladiator:{name:"Gladiator",gender:"female",role:"melee",hp:23,maxHp:23,mp:8,maxMp:8,str:12,agi:11,vit:10,dex:9,luk:7,int:5,range:2},druid:{name:"Druid",gender:"male",role:"support",hp:22,maxHp:22,mp:13,maxMp:13,str:9,agi:7,vit:12,dex:8,luk:11,int:8,range:2},demon:{name:"Demon",gender:"female",role:"caster",hp:20,maxHp:20,mp:19,maxMp:19,str:4,agi:9,vit:6,dex:6,luk:6,int:9,range:1},fallen:{name:"Fallen",gender:"female",role:"caster",hp:18,maxHp:18,mp:17,maxMp:17,str:8,agi:10,vit:3,dex:11,luk:2,int:12,range:2},treant:{name:"Treant",gender:"male",role:"ranged",hp:29,maxHp:29,mp:6,maxMp:6,str:17,agi:2,vit:14,dex:5,luk:10,int:1,range:9}};var Js={knight:[{name:"Brave",description:"Gain +1 STR and +1 VIT for 2 turns.",cost:4,target:"self",range:0,level:2,effectKey:"brave"},{name:"Dominate",description:"Steal 1 STR and 1 VIT from an enemy.",cost:6,target:"enemy",range:1,level:3,effectKey:"dominate"}],mage:[{name:"Arcane Bolt",description:"Deal INT-based damage to one enemy.",cost:9,target:"enemy",range:6,level:1,effectKey:"arcaneBolt"},{name:"Mana Drain",description:"Drain enemy MP based on INT.",cost:3,target:"enemy",range:6,level:2,effectKey:"manaDrain"}],monk:[{name:"Mantra",description:"Gain LUK based on INT for ally (3 turns) and self (2 turns).",cost:3,target:"ally",range:1,level:2,effectKey:"mantra"},{name:"Chakra",description:"Heal HP for both ally and self.",cost:6,target:"ally",range:4,level:3,effectKey:"chakra"}],ghoul:[{name:"Weaken",description:"Steal 2 VIT from an enemy.",cost:3,target:"enemy",range:1,level:2,effectKey:"weaken"},{name:"Feast",description:"Deal STR-based damage to enemy and heal self.",cost:4,target:"enemy",range:1,level:3,effectKey:"feast"}],lancer:[{name:"Impale",description:"Reduce target's AGI by 2 for 4 turns.",cost:3,target:"enemy",range:2,level:2,effectKey:"impale"},{name:"Pierce",description:"Deal STR-based damage through the defense.",cost:5,target:"enemy",range:2,level:3,effectKey:"pierce"}],hunter:[{name:"Focus",description:"Gain +3 DEX for 2 turns.",cost:3,target:"self",range:0,level:1,effectKey:"focus"},{name:"Snipe",description:"Deal long-ranged, DEX-based damage to one enemy.",cost:6,target:"enemy",range:12,level:2,effectKey:"snipe"}],assassin:[{name:"Cripple",description:"Steal 1 AGI from an enemy.",cost:3,target:"enemy",range:1,level:2,effectKey:"cripple"},{name:"Execute",description:"Deal AGI-based damage to one enemy.",cost:4,target:"enemy",range:1,level:3,effectKey:"execute"}],berserker:[{name:"Berserk",description:"Deal STR-based damage for -4 HP.",cost:0,hpCost:4,target:"enemy",range:1,level:2,effectKey:"berserk"},{name:"Bloodlust",description:"Gain STR and VIT based on lost HP for 1 turn.",cost:5,target:"self",range:0,level:3,effectKey:"bloodlust"}],witch:[{name:"Hex",description:"Steal 2 INT permanently and 3 VIT for 3 turns.",cost:5,target:"enemy",range:4,level:1,effectKey:"hex"},{name:"Drain",description:"Steal HP and MP from an enemy based on INT.",cost:8,target:"enemy",range:4,level:2,effectKey:"drain"}],ninja:[{name:"Blind",description:"Steal 1 DEX from an enemy.",cost:3,target:"enemy",range:1,level:2,effectKey:"blind"},{name:"Shuriken",description:"Deal DEX-based ranged attack.",cost:6,target:"enemy",range:4,level:3,effectKey:"shuriken"}],samurai:[{name:"Iaido",description:"Gain +1 STR and +1 DEX for 2 turns.",cost:4,target:"self",range:0,level:2,effectKey:"iaido"},{name:"Chokuto",description:"Deal STR+DEX-based damage to one enemy.",cost:7,target:"enemy",range:1,level:3,effectKey:"chokuto"}],werewolf:[{name:"Bite",description:"Deal STR+AGI-based damage to one enemy.",cost:5,target:"enemy",range:1,level:2,effectKey:"bite"},{name:"Howl",description:"Gain +2 STR and +2 AGI for 2 turns.",cost:6,target:"self",range:0,level:3,effectKey:"howl"}],paladin:[{name:"Sacrifice",description:"Heal ally for -3 HP.",cost:3,hpCost:3,target:"ally",range:3,level:2,effectKey:"sacrifice"},{name:"Judgement",description:"Deal damage based on lost HP.",cost:8,target:"enemy",range:1,level:3,effectKey:"judgement"}],exorcist:[{name:"Sanctuary",description:"Gain +1 ALL stats for ally (4 turns) and self (3 turns).",cost:6,target:"ally",range:4,level:1,effectKey:"sanctuary"},{name:"Exorcise",description:"Deal damage based on enemy lost HP.",cost:8,target:"enemy",range:3,level:2,effectKey:"exorcise"}],bandit:[{name:"Raid",description:"Steal 2 LUK from an enemy.",cost:3,target:"enemy",range:1,level:2,effectKey:"raid"},{name:"Ambush",description:"Deal LUK-based damage to one enemy.",cost:5,target:"enemy",range:1,level:3,effectKey:"ambush"}],ranger:[{name:"Wind walk",description:"Gain +3 AGI for 4 turns.",cost:4,target:"self",range:0,level:1,effectKey:"windWalk"},{name:"Power Shot",description:"Deal knockback damage to one enemy.",cost:7,target:"enemy",range:7,level:3,effectKey:"powerShot"}],blacksmith:[{name:"Forge",description:"Gain +2 STR for both ally and self for 2 turns.",cost:5,target:"ally",range:1,level:2,effectKey:"forge"},{name:"Fortify",description:"Gain +1 STR and +3 VIT for both ally and self for 2 turns.",cost:6,target:"ally",range:2,level:3,effectKey:"fortify"}],alchemist:[{name:"Poison",description:"Poison enemy for 3 turns.",cost:4,target:"enemy",range:5,level:1,effectKey:"poison"},{name:"Concoct",description:"Deal INT-based damage and add 50% of it to your LUK",cost:7,target:"enemy",range:7,level:2,effectKey:"concoct"}],vampire:[{name:"Gaze",description:"Steal 3 AGI and 3 VIT for 3 turns",cost:5,target:"enemy",range:4,level:1,effectKey:"gaze"},{name:"Blood Suck",description:"Absorb enemy HP based on your MP",cost:6,target:"enemy",range:1,level:2,effectKey:"bloodSuck"}],necromancer:[{name:"Debilitate",description:"Steal target's 3 HP and 3 VIT for 4 turns",cost:5,target:"enemy",range:5,level:1,effectKey:"debilitate"},{name:"Reanimate",description:"Resurrect dead unit to your control",cost:9,target:"self",range:0,level:2,effectKey:"reanimate"}],barbarian:[{name:"War Cry",description:"Gain VIT and DEX based on lost HP for 3 turns, for -2 HP",cost:0,hpCost:2,target:"self",range:0,level:1,effectKey:"warCry"},{name:"Bash",description:"Reduce target's AGI to 0 for 3 turns",cost:3,target:"enemy",range:1,level:2,effectKey:"bash"}],cannibal:[{name:"Gnaw",description:"Deal STR based damage to heal self",cost:3,target:"enemy",range:1,level:2,effectKey:"gnaw"},{name:"Infect",description:"Poison enemy for 4 turns",cost:4,target:"enemy",range:6,level:3,effectKey:"infect"}],shaman:[{name:"Vodoo",description:"For 5 turns, share damage you take evenly with every target under Vodoo, and when one of them takes damage the others take 40% of it",cost:3,target:"enemy",range:5,level:1,effectKey:"vodoo"},{name:"Spirit Form",description:"Turn into the hero who died last, with their stats and skills at your level, for 3 turns. You keep Vodoo, your MP and your percentage of HP, lose MP before HP, and can move and act again right away",cost:4,target:"self",range:0,level:2,effectKey:"spiritForm"}],oracle:[{name:"Foresight",description:"Gain INT, DEX and MP based on INT for ally (3 turns) and self (2 turns)",cost:4,target:"ally",range:6,level:1,effectKey:"foresight"},{name:"Overheal",description:"Heal ally (3 turns) and self (2 turns)",cost:7,target:"ally",range:6,level:2,effectKey:"overheal"}],amazon:[{name:"Skewer",description:"Deal DEX-based damage, and lower AGI by the same amount for 3 turns",cost:4,target:"enemy",range:3,level:2,effectKey:"skewer"},{name:"Rapid",description:"Double attack for 1 turn",cost:5,target:"self",range:0,level:3,effectKey:"rapid"}],gladiator:[{name:"Charge",description:"Halve your VIT and add as much to your STR until the end of your next turn",cost:3,target:"self",range:0,level:2,effectKey:"charge"},{name:"Endure",description:"For 3 turns, if you fall you get up again on your next turn with 1 HP",cost:7,target:"self",range:0,level:3,effectKey:"endure"}],druid:[{name:"Link",description:"For 5 turns, split the damage an ally takes: 70% to them, 30% to you. Works for several allies at once",cost:4,target:"ally",notSelf:!0,range:4,level:2,effectKey:"link"},{name:"Bear Form",description:"Turn into a bear for 3 turns and regain HP each turn based on your MP. Linked allies regain half as much",cost:6,target:"self",range:0,level:3,effectKey:"bearForm"}],demon:[{name:"Possess",description:"Take control of an ally, who moves and acts right away, for -2 HP",cost:3,hpCost:2,target:"ally",notSelf:!0,range:4,level:1,effectKey:"possess"},{name:"Hell Fire",description:"Only for an ally under Possess, with your MP: deal damage based on your INT, and burn for 2 turns based on your LUK",cost:3,target:"enemy",possessed:!0,range:1,level:2,effectKey:"hellFire"}],fallen:[{name:"Unholy Light",description:"Deal INT+LUK-based damage to both HP and MP",cost:5,target:"enemy",range:5,level:1,effectKey:"unholyLight"},{name:"Repent",description:"Give up all your HP and MP to damage every enemy within 4 tiles, based on what you had left",cost:0,allIn:!0,target:"self",range:0,radius:4,affects:"enemy",level:2,effectKey:"repent"}],treant:[{name:"Bark Skin",description:"You and allies within 4 tiles gain a quarter of your VIT for 2 turns, but you lose your next turn",cost:2,target:"self",range:0,radius:4,affects:"ally",level:1,effectKey:"barkSkin"},{name:"Crushing Bough",description:"Deal STR+VIT-based damage to one enemy. Never misses",cost:4,target:"enemy",range:1,level:2,effectKey:"crushingBough"}]},U_=new Map(Object.values(Js).flat().map(i=>[i.effectKey,i.name]));function Io(i){return U_.get(i)??i.replace(/([A-Z])/g," $1").replace(/^./,t=>t.toUpperCase()).trim()}var k_=[["hp","maxHp",1],["mp","maxMp",0]];function js(i,t){i.tempBuffs=Ep(i,i.tempBuffs,t,1)}function Uo(i,t){i.tempDebuffs=Ep(i,i.tempDebuffs,t,-1)}function bp(i){i.hp<=0||(i.tempBuffs=wp(i,i.tempBuffs,1),i.tempDebuffs=wp(i,i.tempDebuffs,-1))}function Mp(i){for(let t of i.tempBuffs??[])Lo(i,t,{},1);for(let t of i.tempDebuffs??[])Lo(i,t,{},-1);i.tempBuffs=[],i.tempDebuffs=[]}function pn(i,t){let e=0;for(let n of i??[])e+=n[t]||0;return e}function Pi(i,t){return pn(i.tempBuffs,t)-pn(i.tempDebuffs,t)}function zn(i){return!!i.tempBuffs?.some(t=>t.doubleAttack)}function Sp(i){return!!i.tempBuffs?.some(t=>t.endure)}function Tp(i){let t=!!i.tempDebuffs?.some(e=>e.rest);return t&&(i.tempDebuffs=i.tempDebuffs.filter(e=>!e.rest)),t}function Qs(i){return i.tempBuffs?.findLast(t=>t.look)?.look??i.class}var D_=.3;function tr(i,t){let e=t.tempBuffs?.find(n=>n.guard)?.guard;return e&&i.find(n=>n.id===e&&n.hp>0)||null}function ko(i,t){return i.filter(e=>e.hp>0&&e.tempBuffs?.some(n=>n.guard===t.id))}function er(i){return Math.floor(i*D_)}function Qn(i,t){return i.filter(e=>e.hp>0&&e.player!==t.player&&e.tempDebuffs?.some(n=>n.vodoo===t.id))}function Ii(i,t){let e=Math.floor(i/(t+1));return{own:i-e*t,each:e}}var O_=.4;function nr(i,t){let e=(t.tempDebuffs??[]).map(n=>n.vodoo).filter(Boolean);return e.length?i.filter(n=>n.id!==t.id&&n.hp>0&&n.tempDebuffs?.some(s=>e.includes(s.vodoo))):[]}function fs(i){return i>0?Math.max(1,Math.floor(i*O_)):0}function Ep(i,t=[],e,n){let s=t.find(r=>r.effectKey===e.effectKey);return[...t.filter(r=>r!==s),Lo(i,s,e,n)]}function wp(i,t=[],e){let n=t.map(s=>({...s,duration:s.duration-1}));for(let s of n)s.duration<=0&&Lo(i,s,{},e);return n.filter(s=>s.duration>0)}function Lo(i,t={},e,n){let s={...e};for(let[r,a,o]of k_){if(!t[a]&&!e[a])continue;let l=i[r];i[a]+=n*((e[a]||0)-(t[a]||0)),i[r]=Math.max(o,l+n*((e[r]||0)-(t[r]||0))),s[r]=(t[r]||0)+n*(i[r]-l)}return s}function ti(i){return i===1?{dx:0,dy:-1}:{dx:0,dy:1}}function Vn(i,t,e,n){let s=Math.sign(e-i),r=Math.sign(n-t);return s===0&&r===0?null:{dx:s,dy:r}}function Li({id:i,player:t,classKey:e,x:n,y:s,level:r=1,tag:a=null}){let o=ie[e],l={id:i,player:t,x:n,y:s,level:1,tag:a,facing:ti(t),name:o.name,class:e,hp:o.hp,maxHp:o.maxHp,mp:o.mp,maxMp:o.maxMp,str:o.str,agi:o.agi,vit:o.vit,dex:o.dex,luk:o.luk,int:o.int,range:o.range};for(;l.level<r;)Xh(l);return l}function Xh(i){i.level+=1;let t=e=>Math.max(1,Math.ceil(e*1.1));for(let[e,n]of[["hp","maxHp"],["mp","maxMp"]]){let s=Pi(i,n);i[n]=t(i[n]-s)+s,i[e]=Math.min(i[n],i[e]+Math.ceil(i[n]*.24))}for(let e of[i,i.trueForm])if(e){for(let n of Do)e[n]=t(e[n]);e.range>3&&(e.range=t(e.range))}i.trueForm&&(i.trueForm.maxHp=t(i.trueForm.maxHp))}function ve(i,t){return Math.max(0,(i[t]??0)+pn(i.tempBuffs,t)-pn(i.tempDebuffs,t))}function Ke(i){let t=ve(i,"agi");return t>0?4+Math.floor(t*.48):0}function z_(i,t){let e=pn(i.tempBuffs,t),n=pn(i.tempDebuffs,t),s=String(i[t]??0);return e>0&&(s+=` <span class="stat-val-buff">+${e}</span>`),n>0&&(s+=` <span class="stat-val-debuff">-${n}</span>`),s}function ei(i){return!!i&&(i.hp>0||!!i.downed)}function V_(i){return i&&i.hp>0&&i.hp<=i.maxHp*.25}var Do=["str","agi","vit","dex","luk","int"];function G_(i){return{buffs:Ap(i?.tempBuffs),debuffs:Ap(i?.tempDebuffs)}}function Ap(i=[]){return i.filter(t=>t.effectKey).map(t=>({name:Io(t.effectKey),detail:$_(t)}))}function $_({poison:i,heal:t,form:e,mpShield:n,rest:s}){return i>0?`${i} dmg/turn`:t>0?`${t} HP/turn`:[e&&ie[e].name,n&&"MP as HP",s&&"loses next turn"].filter(Boolean).join(", ")}function fa(i){if(!i)return null;let t={};for(let s of Do)t[s]=z_(i,s);let{buffs:e,debuffs:n}=G_(i);return{id:i.id,player:i.player,name:i.name,class:i.class,level:i.level,hp:i.hp,maxHp:i.maxHp,mp:i.mp,maxMp:i.maxMp,range:i.range,lowHp:V_(i),poison:pn(i.tempDebuffs,"poison"),autoHeal:pn(i.tempBuffs,"heal"),buffs:e,debuffs:n,statsHtml:t}}function Rp(i){return!!i.tempBuffs?.some(t=>t.mpShield)}function mn(i){return i.hp+(Rp(i)?i.mp:0)}function ps(i,t){let e=Rp(i)?Math.min(i.mp,t):0,n=Math.min(i.hp,t-e);return i.mp-=e,i.hp-=n,{hp:n,mp:e}}var qh=.95,Yh=1.03,ms=1.12;function Ui(i,t){let e=t&&t.facing;if(!i||!e||e.dx===0&&e.dy===0)return 1;let n=i.x-t.x,s=i.y-t.y;if(n===0&&s===0)return 1;let r=Math.hypot(n,s),a=Math.hypot(e.dx,e.dy),o=n/r*(e.dx/a)+s/r*(e.dy/a);return o>=.5?qh:o<=-.5?ms:Yh}function Kh(i){return Math.max(.001,ve(i,"agi")*.9+ve(i,"luk")*.3)}function Pp(i,t,e){return e.next()*Kh(t)<=ve(i,"dex")*Ui(i,t)}function pa(i,t){let e=ve(i,"str")*.6+ve(i,"dex")*.2+ve(i,"int")*.1-(ve(t,"vit")*.3+ve(t,"luk")*.2);return Math.max(1,Math.floor(e))}function Cp(i,t,e){let n=Pp(i,t,e);return{isHit:n,damage:n?pa(i,t):0}}function Ip(i,t,e){let n=[Cp(i,t,e)];return zn(i)&&t.hp>0&&n.push(Cp(i,t,e)),n}function Zh(i,t,e,n,s="vodoo"){if(!(n<=0))for(let r of e)ps(r,n),i.emit("floatingText",{gx:r.x,gy:r.y,text:String(n),kind:s}),i.emit("unitStatsChanged",{unit:r}),r.hp<=0&&i.onDeath&&i.onDeath(r,t)}function Jh(i,t,e,n){Zh(i,n,nr(i.state.units,t),fs(e))}function jh(i,t,e,n){let s=tr(i.state.units,t),r=s?er(e):0;return Zh(i,n,[s],r,"link"),e-r}function ma(i,t){let{attacker:e,victim:n}=t,s=t.amount;if(t.isHeal){let o=n.hp;return n.hp=Math.min(n.maxHp,n.hp+s),i.emit("unitHealed",{healer:e,target:n,amount:n.hp-o}),i.emit("floatingText",{gx:n.x,gy:n.y,text:`+${s}`,kind:"heal"}),i.emit("unitStatsChanged",{unit:n}),!0}let r=n===e,a=!0;if(t.preHit!==void 0?a=t.preHit:!r&&!t.isSpell&&(a=Pp(e,n,i.rng)),a){!r&&!t.ignoreFacing&&(s=Math.max(1,Math.round(s*Ui(e,n))));let o=r?[]:Qn(i.state.units,n),l=Ii(s,o.length);s=r?l.own:jh(i,n,l.own,e);let c=ps(n,s);i.emit("unitDamaged",{attacker:e,victim:n,amount:c.hp+c.mp}),c.mp&&i.emit("floatingText",{gx:n.x,gy:n.y,text:`-${c.mp} MP`,kind:"mana"}),s>c.mp&&i.emit("floatingText",{gx:n.x,gy:n.y,text:String(s-c.mp),kind:"damage"}),i.emit("unitStatsChanged",{unit:n,selfCost:!!t.selfCost}),Zh(i,n,o,l.each),r||Jh(i,n,s,e),n.hp<=0&&i.onDeath&&i.onDeath(n,e)}else i.emit("floatingText",{gx:n.x,gy:n.y,text:"MISS",kind:"miss"});return a}function ga(i,t,e,n){let s=i.units.filter(a=>a.id!==t.id),r={x:t.x,y:t.y,str:ve(t,"str")};return xp(i.world,s,r,e,n)}function Lp(i,t,e,n){if(e.hp<=0)return;let{state:s}=i,r=ga(s,t,e,n),a=e.x,o=e.y;e.x=r.newGx,e.y=r.newGy,s.updateUnitTileIndex(e,a,o),i.emit("unitKnockback",{unit:e,from:{gx:a,gy:o},to:{gx:r.newGx,gy:r.newGy}}),r.collisionDamage>0?(ma(i,{attacker:t,victim:e,amount:r.collisionDamage,preHit:!0,ignoreFacing:!0}),e.hp>0&&i.emit("powerupCheck",{unit:e})):e.hp>0&&i.emit("powerupCheck",{unit:e})}function Dn(i,t,{radius:e,affects:n},s=t){return i.filter(r=>r.hp>0&&r.id!==t.id&&r.player===t.player==(n==="ally")&&Math.abs(r.x-s.x)+Math.abs(r.y-s.y)<=e)}var W_=new Set(["hp","maxHp"]);function ni(i,t,e,n){let s=Math.min(n,Math.max(0,(t[e]??0)-1));return t[e]-=s,i[e]+=s,s}function Oo(i,t,e){let{u:n,t:s,getEff:r,effectKey:a}=i,o=s.tempDebuffs?.find(h=>h.effectKey===a)??{},l=h=>(W_.has(h)?s[h]:r(s,h))+(o[h]||0),c=Object.fromEntries(Object.entries(t).map(([h,u])=>[h,Math.min(u,Math.max(0,l(h)-1))]));return i.debuff(s,c,e),i.buff(n,c,e+1),c}var Up={brave(i){let{u:t}=i,e=1;i.buff(t,{str:e,vit:e},3),i.statText(t.x,t.y,`+${e} STR, +${e} VIT`,!0)},dominate(i){let{u:t,t:e}=i;if(!e)return;let n=ni(t,e,"str",1),s=ni(t,e,"vit",1);i.statText(e.x,e.y,`-${n} STR and -${s} VIT`,!1),i.statText(t.x,t.y,`+${n} STR and +${s} VIT`,!0)},mantra(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"int")*.3));i.buff(t,{luk:s},3),i.statText(t.x,t.y,`+${s} LUK`,!0),i.buff(e,{luk:s},3),i.statText(e.x,e.y,`+${s} LUK`,!0)},weaken(i){let{u:t,t:e}=i;if(!e)return;let n=ni(t,e,"vit",2);i.statText(e.x,e.y,`-${n} VIT`,!1),i.statText(t.x,t.y,`+${n} VIT`,!0)},impale(i){let{t}=i;if(!t)return;let e=2;i.debuff(t,{agi:e},4),i.statText(t.x,t.y,`-${e} AGI`,!1)},focus(i){let{u:t}=i,e=3;i.buff(t,{dex:e},3),i.statText(t.x,t.y,`+${e} DEX`,!0)},cripple(i){let{u:t,t:e}=i;if(!e)return;let n=ni(t,e,"agi",1);i.statText(e.x,e.y,`-${n} AGI`,!1),i.statText(t.x,t.y,`+${n} AGI`,!0)},bloodlust(i){let{u:t}=i,e=Math.max(1,Math.floor((t.maxHp-t.hp)*.2));i.buff(t,{str:e,vit:e},2),i.statText(t.x,t.y,`+${e} STR, +${e} VIT`,!0)},hex(i){let{u:t,t:e}=i;if(!e)return;let n=ni(t,e,"int",2),{vit:s}=Oo(i,{vit:3},3);i.statText(e.x,e.y,`-${n} INT, -${s} VIT`,!1),i.statText(t.x,t.y,`+${n} INT, +${s} VIT`,!0)},blind(i){let{u:t,t:e}=i;if(!e)return;let n=ni(t,e,"dex",1);i.statText(e.x,e.y,`-${n} DEX`,!1),i.statText(t.x,t.y,`+${n} DEX`,!0)},iaido(i){let{u:t}=i,e=1;i.buff(t,{str:e,dex:e},3),i.statText(t.x,t.y,`+${e} STR, +${e} DEX`,!0)},howl(i){let{u:t}=i,e=2;i.buff(t,{str:e,agi:e},3),i.statText(t.x,t.y,`+${e} STR, +${e} AGI`,!0)},sanctuary(i){let{u:t,t:e}=i,n=1;for(let s of new Set([t,e]))i.buff(s,{str:n,vit:n,dex:n,agi:n,int:n,luk:n},4),s.hp<s.maxHp&&(s.hp+=n),i.statText(s.x,s.y,`+${n} ALL STATS`,!0)},raid(i){let{u:t,t:e}=i,n=ni(t,e,"luk",2);i.statText(e.x,e.y,`-${n} LUK`,!1),i.statText(t.x,t.y,`+${n} LUK`,!0)},windWalk(i){let{u:t}=i,e=3;i.buff(t,{agi:e},5),i.statText(t.x,t.y,`+${e} AGI`,!0)},forge(i){let{u:t,t:e}=i,n=2;i.buff(e,{str:n},2),i.buff(t,{str:n},3),i.statText(t.x,t.y,`+${n} STR`,!0),i.statText(e.x,e.y,`+${n} STR`,!0)},fortify(i){let{u:t,t:e}=i,n={str:1,vit:3};for(let s of[e,t])i.buff(s,n,s===t?3:2),i.statText(s.x,s.y,`+${n.str} STR, +${n.vit} VIT`,!0)},gaze(i){let{u:t,t:e}=i;if(!e)return;let{agi:n,vit:s}=Oo(i,{agi:3,vit:3},3);i.statText(e.x,e.y,`-${n} AGI, -${s} VIT`,!1),i.statText(t.x,t.y,`+${n} AGI, +${s} VIT`,!0)},debilitate(i){let{u:t,t:e}=i;if(!e)return;let{hp:n,vit:s}=Oo(i,{hp:3,maxHp:3,vit:3},4);i.statText(e.x,e.y,`-${n} HP, -${s} VIT`,!1),i.statText(t.x,t.y,`+${n} HP, +${s} VIT`,!0)},warCry(i){let{u:t}=i,e=Math.max(2,Math.ceil((t.maxHp-t.hp)*.3));i.buff(t,{vit:e,dex:e},4),i.statText(t.x,t.y,`+${e} VIT, +${e} DEX`,!0),i.damage(t,2,{selfCost:!0})},bash(i){let{t}=i;if(!t)return;let e=t.agi+pn(t.tempBuffs,"agi");i.debuff(t,{agi:e},3),i.statText(t.x,t.y,`-${e} AGI`,!1)},foresight(i){let{u:t,t:e,getEff:n}=i,s=Math.max(2,Math.floor(n(t,"int")*.3));i.buff(t,{int:s,dex:s,mp:s,maxMp:s},3),i.statText(t.x,t.y,`+${s} INT, +${s} DEX, +${s} MP`,!0),e&&(i.buff(e,{int:s,dex:s,mp:s,maxMp:s},3),i.statText(e.x,e.y,`+${s} INT, +${s} DEX, +${s} MP`,!0))},overheal(i){let{u:t,t:e,getEff:n}=i,s=Math.max(1,Math.floor(n(t,"int")*.3+n(t,"luk")*.2));i.buff(t,{heal:s},3),i.statText(t.x,t.y,"Auto heal for 2 turns",!0),!(!e||e===t)&&(i.buff(e,{heal:s},3),i.statText(e.x,e.y,"Auto heal for 3 turns",!0))},rapid(i){let{u:t}=i;i.buff(t,{doubleAttack:!0},2),i.statText(t.x,t.y,"Double attack for 1 turn",!0)},charge(i){let{u:t,getEff:e,effectKey:n}=i,s=t.tempDebuffs?.find(a=>a.effectKey===n)?.vit??0,r=Math.floor((e(t,"vit")+s)/2);i.debuff(t,{vit:r},2),i.buff(t,{str:r},2),i.statText(t.x,t.y,`+${r} STR, -${r} VIT`,!0)},endure(i){let{u:t}=i;i.buff(t,{endure:!0},4),i.statText(t.x,t.y,"Endure for 3 turns",!0)},link(i){let{u:t,t:e}=i;e&&(i.buff(e,{guard:t.id},5),i.statText(e.x,e.y,"Linked for 5 turns",!0))},bearForm(i){let{u:t,state:e}=i,n=Math.max(1,Math.floor(t.mp*.7));i.buff(t,{heal:n,look:"bear"},4),i.changeLook?.(t),i.statText(t.x,t.y,`+${n} HP a turn`,!0);let s=Math.max(1,Math.floor(n/2));for(let r of ko(e.units,t))i.buff(r,{heal:s},3),i.statText(r.x,r.y,`+${s} HP a turn`,!0)},barkSkin(i){let{u:t,state:e,skill:n,getEff:s}=i,r=Math.max(1,Math.floor(s(t,"vit")/4));for(let a of[t,...Dn(e.units,t,n)])i.buff(a,{vit:r},a===t?3:2),i.statText(a.x,a.y,`+${r} VIT`,!0);i.debuff(t,{rest:!0},3)}};var kp={arcaneBolt(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"int")*.8-(n(e,"int")*.4+n(e,"luk")*.3)));i.damage(e,s,{spell:!0})},pierce(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.7));i.damage(e,s)},snipe(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"dex")*.7-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},execute(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"agi")*.8-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},berserk(i){let{u:t,t:e,getEff:n}=i;e&&(i.damage(e,Math.max(1,Math.floor(n(t,"str")*.85-(n(e,"vit")*.3+n(e,"luk")*.2)))),i.damage(t,4,{selfCost:!0}))},drain(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=n(e,"int")*.4+n(e,"luk")*.3,r=Math.max(1,Math.ceil(n(t,"int")*.6-s)),a=Math.min(e.mp,Math.max(1,Math.ceil(n(t,"int")*.4-s)));i.damage(e,r,{spell:!0}),i.damage(t,r,{heal:!0}),e.mp=Math.max(0,e.mp-a),t.mp=Math.min(t.maxMp,t.mp+a),i.statText(t.x,t.y,`+${r} HP and +${a} MP`,!0),i.statText(e.x,e.y,`-${r} HP and -${a} MP`,!1)},shuriken(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"dex")*.8-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},chokuto(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.6+n(t,"dex")*.5-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},bite(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.5+n(t,"agi")*.4-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},judgement(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(t.maxHp-t.hp-(n(e,"int")*.2+n(e,"luk")*.1)));i.damage(e,s,{spell:!0})},exorcise(i){let{t,getEff:e}=i;if(!t)return;let n=Math.max(1,Math.floor((t.maxHp-t.hp)*1.3-(e(t,"int")*.2+e(t,"luk")*.1)));i.damage(t,n,{spell:!0})},ambush(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"luk")*.8-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)},feast(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.85-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)&&i.damage(t,s,{heal:!0})},concoct(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"int")*.8-(n(e,"int")*.4+n(e,"luk")*.2)));i.damage(e,s,{spell:!0});let r=Math.max(1,Math.floor(s*.5));t.luk=Math.max(1,(t.luk||0)+r),i.statText(t.x,t.y,`+${r} LUK`,!0)},bloodSuck(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(t.mp*.6+n(t,"int")*.6-(e.hp*.3+n(e,"luk")*.1)));i.damage(e,s,{spell:!0})&&i.damage(t,s,{heal:!0})},gnaw(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*1.2-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s,{spell:!0}),i.damage(t,s,{heal:!0})},skewer(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"dex")*.9-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s)&&(i.debuff(e,{agi:s},3),i.statText(e.x,e.y,`-${s} AGI`,!1))},unholyLight(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"int")*.8+n(t,"luk")*.5-(n(e,"int")*.4+n(e,"luk")*.3)));i.damage(e,s,{spell:!0});let r=Math.min(e.mp,s);e.mp-=r,r&&i.statText(e.x,e.y,`-${r} MP`,!1)},hellFire(i){let{u:t,t:e,getEff:n,lender:s=t}=i;if(!e)return;let r=Math.max(1,Math.ceil(n(s,"int")*1.5-(n(e,"int")*.2+n(e,"luk")*.1)));i.damage(e,r,{spell:!0});let a=Math.max(1,Math.ceil(n(s,"luk")*.8-n(e,"luk")*.1));i.debuff(e,{poison:a},2),i.statText(e.x,e.y,`${a} burn for 2 turns`,!1)},repent(i){let{u:t,state:e,skill:n,getEff:s}=i,r=(t.hp+t.mp)*.5;for(let a of Dn(e.units,t,n))i.damage(a,Math.max(1,Math.floor(r-(s(a,"int")*.2+s(a,"luk")*.1))),{spell:!0});t.mp=0,i.damage(t,t.hp,{selfCost:!0})},crushingBough(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"str")*.6+n(t,"vit")*.3-(n(e,"vit")*.3+n(e,"luk")*.2)));i.damage(e,s,{spell:!0})}};var Dp={chakra(i){let{u:t,t:e,getEff:n}=i;i.damage(t,Math.max(1,Math.floor(n(t,"int")*.3+n(t,"luk")*.15)),{heal:!0}),!(!e||e===t)&&i.damage(e,Math.max(1,Math.floor(n(t,"int")*.3+n(e,"luk")*.15)),{heal:!0})},sacrifice(i){let{u:t,t:e,getEff:n}=i,s=Math.max(1,Math.floor(n(t,"int")*.5));i.damage(e,s,{heal:!0}),i.damage(t,3,{selfCost:!0})},manaDrain(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=ni(t,e,"mp",Math.max(1,Math.floor(n(e,"int")*.3)));t.mp=Math.min(t.maxMp,t.mp),i.statText(e.x,e.y,`-${s} MP`,!1),i.statText(t.x,t.y,`+${s} MP`,!0)}};var X_=["class","range",...Do];function No(i,t){return i.filter(n=>n.hp<=0&&!n.downed&&n.class!==t.class).sort((n,s)=>(s.deathOrder??0)-(n.deathOrder??0))[0]??null}function Np(i,t){let{id:e,player:n,x:s,y:r,level:a}=i,o=Op(i);Fp(i,Op(Li({id:e,player:n,classKey:t,x:s,y:r,level:a}))),i.trueForm=o}function ya(i){let t=i.trueForm;delete i.trueForm,Fp(i,t)}function Op(i){let t={maxHp:i.maxHp-Pi(i,"maxHp")};for(let e of X_)t[e]=i[e];return t}function Fp(i,t){let e=i.hp/Math.max(1,i.maxHp);Object.assign(i,t,{maxHp:t.maxHp+Pi(i,"maxHp")}),i.hp>0&&(i.hp=Math.max(1,Math.round(e*i.maxHp)))}var Bp={poison(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"luk")*.4-n(e,"luk")*.1));i.debuff(e,{poison:s},3),i.statText(e.x,e.y,`${s} poison for 3 turns`,!1)},infect(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.ceil(n(t,"luk")*.4-n(e,"luk")*.1));i.debuff(e,{poison:s},4),i.statText(e.x,e.y,`${s} poison for 4 turns`,!1)},vodoo(i){let{u:t,t:e}=i;e&&(i.debuff(e,{vodoo:t.id},5),i.statText(e.x,e.y,"Vodoo for 5 turns",!1))},spiritForm(i){let{u:t,state:e}=i,n=No(e.units,t);n&&(i.buff(t,{form:n.class,mpShield:!0},4),i.transform(t,n.class),i.extraTurn(),i.statText(t.x,t.y,`${ie[n.class].name} for 3 turns`,!0))},possess(i){let{u:t,t:e,skill:n}=i;e&&(i.damage(t,n.hpCost,{selfCost:!0}),t.hp>0&&i.possess?.(e))},powerShot(i){let{u:t,t:e,getEff:n}=i;if(!e)return;let s=Math.max(1,Math.floor(n(t,"dex")*.6+n(t,"str")*.3-(n(e,"vit")*.3+n(e,"luk")*.2)));if(i.damage(e,s)&&i.knockback){let a=1+Math.floor(s/5);i.knockback(t,e,a)}},reanimate(i){let{u:t,state:e}=i;if(!i.reanimate)return;let n=e.units,s=null,r=-1,a=null,o=-1,l=!1;for(let h=0;h<n.length;h++){let u=n[h];if(u.hp>0||u.downed||u.isReanimated)continue;let d=u.deathOrder??0;d>=r&&(r=d,s=u),u.player===t.player&&(l=!0,d>=o&&(o=d,a=u))}let c=l?a:s;c&&i.reanimate(t,c)}};var q_={...Up,...kp,...Dp,...Bp};function Fo(i){return q_[i]||null}function Hp(i){let t=Js[i?.class]??[];return i?.trueForm?[...Js[i.trueForm.class].filter(e=>e.effectKey!=="spiritForm"),...t]:t}function Y_(i,t){let{possession:e}=i,n=e&&e.unitId===t?.id?i.getUnitById(e.by):null,s=Hp(n).filter(r=>r.possessed).map(r=>({...r,lender:n}));return[...Hp(t),...s]}function Rn(i,t){return Y_(i,t).map(e=>({...e,disabled:e.disabled===!0||(e.lender??t).level<(e.level||1)||e.cost!=null&&(e.lender??t).mp<e.cost||e.possessed&&!e.lender||e.effectKey==="possess"&&!!i.possession||e.effectKey==="reanimate"&&i.deadCorpseCount<=0||e.effectKey==="spiritForm"&&!No(i.units,t)}))}function ir(i,t,e){let n=[],s=e.range||0,{world:r}=i,a=t.x,o=t.y;if(e.target==="self")return n.push({gx:a,gy:o,targetUnit:null}),n;for(let l of i.units)if(!(l.hp<=0||Math.abs(a-l.x)+Math.abs(o-l.y)>s)){if(e.target==="enemy"){if(l.player===t.player)continue}else if(e.target==="ally"&&(l.player!==t.player||e.notSelf&&l===t))continue;s>=2&&!Ue(r,a,o,l.x,l.y)||n.push({gx:l.x,gy:l.y,targetUnit:l})}return n}function zp(i,t,e){let{world:n}=i,s=e.range||0,r=[];return e.target==="self"&&!e.radius?(r.push({gx:t.x,gy:t.y}),r):(Zs(n,t.x,t.y,e.radius??s).forEach((o,l)=>{let c=l%n.w,h=l/n.w|0;s>=2&&!Ue(n,t.x,t.y,c,h)||r.push({gx:c,gy:h})}),r)}function Vp(i,t,e,n,s={}){let r=n.effectKey,a=Fo(r),o=Io(r);i.emit("floatingText",{gx:t.x,gy:t.y,text:o,kind:"skill-name"});let l={u:t,t:e,state:i.state,rng:i.rng,effectKey:r,skill:n,lender:n.lender,getEff:ve,damage:(c,h,u={})=>ma(i,{attacker:t,victim:c,amount:h,isHeal:u.heal,isSpell:u.spell,preHit:u.preHit,selfCost:u.selfCost}),buff:(c,h,u)=>js(c,{...h,effectKey:r,duration:u}),debuff:(c,h,u)=>Uo(c,{...h,effectKey:r,duration:u}),statText:(c,h,u,d)=>i.emit("floatingText",{gx:c,gy:h,text:u,kind:d?"buff":"debuff"}),knockback:(c,h,u)=>Lp(i,c,h,u),reanimate:s.reanimate,possess:s.possess,transform:(c,h)=>{Np(c,h),i.emit("unitTransformed",{unit:c})},changeLook:c=>i.emit("unitTransformed",{unit:c}),extraTurn:()=>Object.assign(i.state,{hasMoved:!1,hasAttacked:!1})};a&&a(l),i.emit("unitStatsChanged",{unit:t}),e&&i.emit("unitStatsChanged",{unit:e}),i.emit("skillResolved",{unit:t,target:e,skill:n})}function Qh({w:i,h:t,centerPlazaRadius:e,seed:n}){let s=Array.from({length:t},()=>Array(i).fill(!1)),r=Array.from({length:t},()=>Array(i).fill(0)),a=Array.from({length:t},()=>Array(i).fill(st.GRASS)),o=n!=null?Gh(n):()=>Math.random(),l=Math.floor(i/2),c=Math.floor(t/2),h=l,u=0,d=l,f=t-1,g=2,y=3;function p(D,U,K,Q){for(let nt=U;nt<=K;nt++)if(!(nt<0||nt>=t))for(let B=-g;B<=g;B++){let J=Q+B;J<0||J>=i||(s[nt][J]=!0,a[nt][J]=D,r[nt][J]=1)}}p(st.BASE_TOP,u,u+y-1,h),p(st.BASE_BOTTOM,f-y+1,f,d),p(st.CENTER,c-1,c+1,l);let m=new Set,x=(D,U)=>Math.abs(D-l)<=2&&Math.abs(U-c)<=1,_=(D,U)=>{D<0||D>=i||U<0||U>=t||x(D,U)||m.add(U*i+D)},M=Math.floor(i/2),C=Math.floor(t/2),E=Math.min(i,t)*e,A=Math.max(60,(t+i)*2);for(let D=0;D<2;D++){let U=D===0?M-E:M+E,K=D===0?Math.PI/2:-Math.PI/2,Q=D===0?Math.PI*3/2:Math.PI/2;for(let nt=0;nt<=A;nt++){let B=nt/A,J=K+B*(Q-K),ht=U+E*Math.cos(J),yt=C+E*Math.sin(J),ft=Math.round(ht),L=Math.round(yt);_(ft,L),_(ft+1,L),_(ft-1,L),_(ft,L+1),_(ft,L-1)}}let W=[[0,1],[0,-1],[1,0],[-1,0]];for(let D=0;D<1;D++){let U=[];m.forEach(K=>{let Q=K%i,nt=K/i|0;for(let[B,J]of W){let ht=Q+B,yt=nt+J;if(ht<0||ht>=i||yt<0||yt>=t)continue;let ft=yt*i+ht;m.has(ft)||U.push(ft)}}),U.forEach(K=>m.add(K))}m.forEach(D=>{let U=D%i,K=D/i|0;a[K][U]===st.BASE_TOP||a[K][U]===st.BASE_BOTTOM||a[K][U]===st.CENTER||(s[K][U]=!0,a[K][U]=st.PATH,r[K][U]=1)});let v=Math.round(M-E*1.6),S=Math.round(M+E*1.6),H=Math.round(M-E),Z=Math.round(M+E),tt=1;for(let D=c-tt;D<=c+tt;D++)if(!(D<0||D>=t))for(let U=v;U<=S;U++)U<0||U>=i||(s[D][U]=!0,a[D][U]!==st.CENTER&&a[D][U]!==st.BASE_TOP&&a[D][U]!==st.BASE_BOTTOM&&(a[D][U]=st.PATH),r[D][U]=Math.max(r[D][U],1));function I(D,U,K,Q){let nt=Math.max(1,Math.min(D,U)),B=Math.min(t-2,Math.max(D,U)),J=Math.max(1,Math.min(K,Q)),ht=Math.min(i-2,Math.max(K,Q));for(let yt=nt;yt<=B;yt++)for(let ft=J;ft<=ht;ft++)a[yt][ft]===st.BASE_TOP||a[yt][ft]===st.BASE_BOTTOM||a[yt][ft]===st.CENTER||(s[yt][ft]=!0,a[yt][ft]=st.PATH,r[yt][ft]=1)}let N=3,Y=3;I(u,u+N-1,H,h-1),I(u,u+N-1,h+1,Z),I(f-Y+1,f,H,d-1),I(f-Y+1,f,d+1,Z),p(st.BASE_TOP,u,u+y-1,h),p(st.BASE_BOTTOM,f-y+1,f,d),p(st.CENTER,c-1,c+1,l);for(let D=0;D<t;D++)for(let U=0;U<i;U++){if(s[D][U]||a[D][U]===st.BASE_TOP||a[D][U]===st.BASE_BOTTOM||a[D][U]===st.CENTER)continue;let K=Math.abs(U-h)<=4&&Math.abs(D-u)<=3,Q=Math.abs(U-d)<=4&&Math.abs(D-f)<=3,nt=K||Q,B=o();B<.55&&!nt?(a[D][U]=st.TREE,r[D][U]=1+Math.floor(o()*2)):B<.75||nt&&B<.5?(a[D][U]=st.WATER,r[D][U]=0):(a[D][U]=st.ROCK,r[D][U]=1+Math.floor(o()*2))}let q=[];for(let D=0;D<t;D++)for(let U=0;U<i;U++)a[D][U]===st.CENTER&&q.push({gx:U,gy:D});return{w:i,h:t,path:s,height:r,type:a,topBaseX:h,topBaseY:u,botBaseX:d,botBaseY:f,centerTiles:q}}function Gp(i,t,e){let n=t===1?st.BASE_BOTTOM:st.BASE_TOP,s=[];for(let r=0;r<i.h;r++)for(let a=0;a<i.w;a++)i.type[r][a]===n&&(e&&e.has(r*i.w+a)||s.push({gx:a,gy:r}));return s}function ki(i){if(i.centerTiles&&i.centerTiles.length>0)return i.centerTiles;let t=[];for(let e=0;e<i.h;e++)for(let n=0;n<i.w;n++)i.type[e][n]===st.CENTER&&t.push({gx:n,gy:e});return t}function sr(i,t){let e=t===1?st.BASE_TOP:st.BASE_BOTTOM,n=[];for(let s=0;s<i.h;s++)for(let r=0;r<i.w;r++)i.type[s][r]===e&&n.push({gx:r,gy:s});return n}function $p(i,t){let e=ki(i);if(e.length===0)return t;let n=s=>Math.min(...e.map(r=>Math.abs(s.gx-r.gx)+Math.abs(s.gy-r.gy)));return[...t].sort((s,r)=>n(s)-n(r))}function rr(i){let t=new Set(ki(i.world).map(a=>i.tileKey(a.gx,a.gy))),e=a=>({1:a(i.getLivingUnitsForPlayer(1)),2:a(i.getLivingUnitsForPlayer(2))}),n=e(a=>a.filter(o=>t.has(i.tileKey(o.x,o.y))).length),s=e(a=>a.reduce((o,l)=>o+l.hp,0)),r=n[1]-n[2]||s[1]-s[2];return{winner:r?r>0?1:2:null,onCenter:n,totalHp:s}}var ii=He.reduce((i,t)=>(i[t]={battles:0,kills:0,deaths:0,wins:0,losses:0},i),{});function Wp(){for(let i of He)Object.assign(ii[i],{battles:0,kills:0,deaths:0,wins:0,losses:0})}function Xp(i,t){if(!ha)return;let e=(i?.trueForm??i)?.class;ii[e]&&ii[e].kills++,ii[t?.class]&&ii[t.class].deaths++}function qp(i,t){if(!ha)return null;for(let n of i)!n||!ii[n.class]||(ii[n.class].battles++,t!=null&&(n.player===t?ii[n.class].wins++:ii[n.class].losses++));let e=He.map(n=>{let s=ii[n],r=s.wins+s.losses||1;return{class:n,battles:s.battles,kills:s.kills,deaths:s.deaths,wins:s.wins,losses:s.losses,winRate:s.wins+s.losses>0?(s.wins/r*100).toFixed(1)+"%":"-",lossRate:s.wins+s.losses>0?(s.losses/r*100).toFixed(1)+"%":"-"}});return console.table(e),e}var Yp=(i,t)=>ve(t,"agi")-ve(i,"agi")||ve(t,"dex")-ve(i,"dex");function Bo(i){return i.units.filter(ei).sort(Yp).map(t=>t.id)}function K_(i,t){let e=i.getTurnUnit(),n=i.initiativeOrder.filter(l=>ei(i.getUnitById(l))),s=n.indexOf(e.id),r=l=>Yp(t,i.getUnitById(l))<0,a=n.findIndex((l,c)=>c>s&&r(l)),o=r(e.id)?s:a<0?n.length:a;n.splice(o,0,t.id),i.initiativeOrder=n,i.currentTurnIndex=n.indexOf(e.id)}function Kp(i,t,e){let n=[[0,1],[0,-1],[1,0],[-1,0]].map(([s,r])=>({x:t.x+s,y:t.y+r}));return[e,...n].find(({x:s,y:r})=>Be(i.world,s,r)&&!i.getUnitAtTile(s,r))??null}function Zp(i,t,e){let{state:n}=i;if(!n.units.includes(e))return null;n.removeUnit(e),n.deadCorpseCount=Math.max(0,n.deadCorpseCount-1),i.emit("unitRemoved",{unit:e});let s=Kp(n,t,e);if(!s)return null;let r=x=>Math.max(1,Math.floor((x||0)*6/7)),a=r(e.maxHp-Pi(e,"maxHp")),o=r(e.maxMp-Pi(e,"maxMp")),{name:l,level:c,range:h,str:u,agi:d,vit:f,dex:g,luk:y,int:p}=e,m={id:n.ids.next(),player:t.player,x:s.x,y:s.y,facing:ti(t.player),name:`Reanimated ${l}`,class:e.class,level:c,range:h,hp:a,maxHp:a,mp:o,maxMp:o,str:r(u),agi:r(d),vit:r(f),dex:r(g),luk:r(y),int:r(p),isReanimated:!0};return n.addUnit(m),K_(n,m),i.emit("unitSummoned",{unit:m}),i.emit("initiativeChanged",{}),m}function Jp(i,t){let{state:e}=i,n=Kp(e,t,t);return n?(Object.assign(t,{x:n.x,y:n.y,hp:1,downed:!1}),e.updateUnitTileIndex(t),i.emit("unitGotUp",{unit:t}),i.emit("floatingText",{gx:t.x,gy:t.y,text:"Endure",kind:"buff"}),i.emit("unitStatsChanged",{unit:t}),!0):!1}function Ho(i,t,e){let{state:n}=i;if(t.trueForm&&ya(t),n.removeUnitFromTileIndex(t),Sp(t)){t.downed=!0,Mp(t),t.hp=0,i.emit("unitDowned",{unit:t});return}t.isReanimated||n.deadCorpseCount++,t.deathOrder=++n.deathOrderSeq,Xp(e,t),i.emit("floatingText",{gx:t.x,gy:t.y,text:"DEAD",kind:"damage"}),i.emit("unitDied",{unit:t,killer:e})}function _a(i,t){return i.units.some(e=>e.player===t&&ei(e))}function Di(i,t){return t&&i.units.find(e=>e.tag===t)||null}function jp(i,t){return!i||!t?.length?!1:t.some(e=>(e.x|0)===i.x&&(e.y|0)===i.y)}function tu(i,t){return t?.tiles?.length?t.tiles:t?.target==="enemyBase"&&i.world?sr(i.world,1).map(e=>({x:e.gx,y:e.gy})):[]}function Qp(i){return!_a(i,2)}function Z_(i,t){let e=Di(i,t.tag||"boss");return!e||e.hp<=0}function J_(i,t){let e=Math.max(0,t.turns|0);return i.turnCount>=e}function j_(i,t){let e=tu(i,t);if(e.length===0)return!1;let n=t.by==="all"?"all":"any",s;if(t.unitTag){let r=Di(i,t.unitTag);s=r&&r.hp>0&&r.player===1?[r]:[]}else s=i.units.filter(r=>r.player===1&&r.hp>0);return s.length===0?!1:n==="all"?s.every(r=>jp(r,e)):s.some(r=>jp(r,e))}function zo(i){return!!i?.objectives?.win?.some(t=>t.type==="hold")}function Q_(i){return Qp(i)||i.turnCount>=i.settings.maxTurns&&rr(i).winner===1}function t0(i,t){if(!t||!t.type)return!1;switch(t.type){case"eliminate":return Qp(i);case"boss":return Z_(i,t);case"survive":return J_(i,t);case"reach":return j_(i,t);case"hold":return Q_(i);default:return!1}}function tx(i,t){let e=Di(i,t.tag);return!e||e.hp<=0}function eu(i){let t=i.story;if(!t)return{outcome:null,title:null};let e=t.objectives||{win:[{type:"eliminate"}],lose:[]};if(!_a(i,1))return{outcome:"lose",title:"Defeat \u2014 your army has fallen."};for(let s of e.lose||[])if(s.type==="protect"&&tx(i,s))return{outcome:"lose",title:`Defeat \u2014 ${s.tag||"VIP"} was lost.`};return(e.win?.length?e.win:[{type:"eliminate"}]).every(s=>t0(i,s))?{outcome:"win",title:"Victory!"}:{outcome:null,title:null}}function e0(i){let t=i.story;if(!t)return[];let e=t.objectives||{},n=[],s=i.units.filter(r=>r.player===2&&ei(r)).length;for(let r of e.win||[])if(r.type==="eliminate")n.push({text:`Defeat all enemies (${s} remaining)`,done:s===0});else if(r.type==="hold"){let{onCenter:a}=rr(i);n.push({text:`Hold the center when time runs out (you ${a[1]}, enemy ${a[2]})`,done:a[1]>a[2]},{text:`Or defeat all enemies (${s} remaining)`,done:s===0})}else if(r.type==="boss"){let a=Di(i,r.tag||"boss"),o=!a||a.hp<=0;n.push({text:o?"Boss defeated":`Defeat boss: ${a?.name||r.tag}`,done:o})}else if(r.type==="survive"){let a=r.turns|0;n.push({text:`Hold out for ${Math.max(0,Math.ceil((a-i.turnCount)/Math.max(1,i.getLivingUnits?.().length??1)))} more rounds`,done:i.turnCount>=a})}else if(r.type==="reach"){let a=r.unitTag?`Escort ${r.unitTag} to the objective`:r.target==="enemyBase"?"Reach the enemy base":"Reach the objective";n.push({text:a,done:t0(i,r)})}for(let r of e.lose||[])if(r.type==="protect"){let a=Di(i,r.tag),o=a&&a.hp>0;n.push({text:o?`Protect ${a.name||r.tag}`:`${r.tag||"VIP"} fallen`,done:!o,danger:!0})}return n}function n0(i,t){t.level>=3||(Xh(t),i.emit("levelUp",{unit:t,level:t.level}),i.emit("unitStatsChanged",{unit:t}))}function nu(i){let{state:t}=i,{initiativeOrder:e,currentTurnIndex:n}=t,s=e.findIndex((a,o)=>o>n&&ei(t.getUnitById(a)));t.currentTurnIndex=Math.max(0,s),s<0&&(t.round++,t.initiativeOrder=Bo(t));let r=t.getActiveUnit();r?.downed&&!Jp(i,r)&&nu(i)}function iu(i){let{state:t}=i;if(!t.initiativeOrder.length)return;let e=t.getActiveUnit();if(e){let s=Qs(e);bp(e),e.trueForm&&e.hp>0&&!e.tempBuffs.some(r=>r.form)&&ya(e),Qs(e)!==s&&i.emit("unitTransformed",{unit:e})}if(e&&e.hp>0){let s=(e.mpOwed??0)+ve(e,"int")*15;e.mpOwed=s%100,e.mp=Math.min(e.maxMp,e.mp+Math.floor(s/100)),i.emit("unitStatsChanged",{unit:e,selfCost:!0})}if(e&&e.hp>0){let s=e.x,r=e.y;t.world.type[r][s]===st.CENTER&&e.level===1&&n0(i,e);let a=e.player===1?st.BASE_TOP:st.BASE_BOTTOM;t.world.type[r][s]===a&&e.level===2&&n0(i,e)}if(t.turnCount++,t.turnCount>=t.settings.maxTurns){ex(i);return}nu(i);for(let s=t.getActiveUnit();s&&s.hp>0;s=t.getActiveUnit()){let r=pn(s.tempDebuffs,"poison");if(r<=0)break;let a=jh(i,s,r,null);if(ps(s,a),i.emit("floatingText",{gx:s.x,gy:s.y,text:String(a),kind:"poison"}),i.emit("unitStatsChanged",{unit:s}),Jh(i,s,a,null),s.hp>0)break;Ho(i,s,null),nu(i)}let n=t.getActiveUnit();if(n&&n.hp>0){let s=pn(n.tempBuffs,"heal");if(s>0){let r=n.hp;n.hp=Math.min(n.maxHp,n.hp+s);let a=n.hp-r;a>0&&(i.emit("floatingText",{gx:n.x,gy:n.y,text:`+${a}`,kind:"heal"}),i.emit("unitStatsChanged",{unit:n}))}}return n&&n.hp>0&&Tp(n)?(i.emit("floatingText",{gx:n.x,gy:n.y,text:"Loses this turn",kind:"debuff"}),i.emit("unitStatsChanged",{unit:n}),iu(i)):(t.currentPlayer=n&&n.hp>0?n.player:1,t.hasMoved=!1,t.hasAttacked=!1,t.lastMove=null,{unit:t.getActiveUnit(),currentPlayer:t.currentPlayer,turnCount:t.turnCount})}function i0(i){let{state:t}=i;if(t.phase!=="playing")return;if(t.story){let s=eu(t);s.outcome==="win"?si(i,1,s.title,"win"):s.outcome==="lose"&&si(i,2,s.title,"lose");return}let e=_a(t,1),n=_a(t,2);!e&&!n?si(i,null,"Draw! Nobody is left standing."):e?n||si(i,1):si(i,2)}function ex(i){let{state:t}=i;if(t.story){let o=eu(t);if(o.outcome==="win")si(i,1,o.title||"Victory \u2014 you held out!","win");else{let l=zo(t.story)&&rr(t).winner!==1;si(i,2,l?"Defeat \u2014 you did not hold the center.":"Defeat \u2014 time ran out.","lose")}return}let{winner:e,onCenter:n,totalHp:s}=rr(t);if(!e){si(i,null,`Draw! (equal units on center: ${n[1]}, equal HP)`);return}let r=3-e,a=su(t,e);si(i,e,n[e]>n[r]?`Time's up! ${a} wins! (${n[e]} vs ${n[r]} units on center base)`:`Time's up! Draw on center \u2014 ${a} wins on total HP (${s[e]} vs ${s[r]})`)}function s0(i,t){let e=n=>su(i.state,n);si(i,3-t,`${e(3-t)} wins! ${e(t)} ran out of time.`)}function su(i,t){return i.playerNames[t]||`Player ${t}`}function si(i,t,e,n){let{state:s}=i;if(s.phase==="gameover")return;s.phase="gameover";for(let o of s.units)o.trueForm&&ya(o);let r=qp(s.units,t),a=n||null;a==null&&s.story&&(a=t===1?"win":"lose"),i.emit("gameOver",{winner:t,title:e??`${su(s,t)} wins!`,classRecord:r,outcome:a,stageId:s.story?.stageId||null})}var r0=["red","yellow","purple","blue","green"],a0={red:15022389,yellow:16635957,purple:9315498,blue:2001125,green:4431943},nx={red:{str:4},yellow:{agi:4},purple:{int:4},blue:{dex:4}};function ix(i){let{world:t}=i,e=Math.floor(t.h/2),n=[];for(let s=0;s<t.w;s++){let r=e;if(t.type[r][s]!==st.PATH||i.getUnitAtTile(s,r)!=null)continue;let a=i.tileKey(s,r);i.powerups.has(a)||n.push({gx:s,gy:r})}return n}function o0(i,t){let{state:e,rng:n}=i,s=ix(e);if(s.length===0)return;let r=s[Math.floor(n.next()*s.length)],a=r0[Math.floor(n.next()*r0.length)],o=e.tileKey(r.gx,r.gy);e.powerups.set(o,{type:a}),i.emit("powerupSpawned",{key:o,type:a,gx:r.gx,gy:r.gy,turnsLeft:t})}function ru(i,t){let{state:e}=i,n=e.tileKey(t.x,t.y),s=e.powerups.get(n);if(s){if(e.powerups.delete(n),i.emit("powerupCollected",{key:n,type:s.type,unit:t,gx:t.x,gy:t.y}),s.type==="green")t.hp=Math.min(t.maxHp,t.hp+6),i.emit("floatingText",{gx:t.x,gy:t.y,text:"+6 HP",kind:"buff"});else{let r=nx[s.type];js(t,{...r,effectKey:`${s.type}Gem`,duration:3});let[[a,o]]=Object.entries(r);i.emit("floatingText",{gx:t.x,gy:t.y,text:`+${o} ${a.toUpperCase()}`,kind:"buff"})}i.emit("unitStatsChanged",{unit:t}),i.emit("buffAnimation",{unit:t})}}function sx(i,t=[1,2]){let e=i;if(t.length===1)return Array(e).fill(t[0]);let n=[1];for(let s=0;s<Math.floor((e-1)/2);s++)n.push(2,2,1,1);return e%2===1?n.push(2):(n.push(2,2),n.push(1)),n}function Cn(i){return i.draft.order[i.draft.pickIndex]}function Vo(i){let t=Cn(i);return i.draft.pickCountByPlayer[t]+1}function au(i,t={}){let{state:e,rng:n}=i,s=t.picksPerPlayer!=null?t.picksPerPlayer:e.settings.draftPicksPerPlayer,r=t.players?.length?t.players:[1,2],a;t.classPool instanceof Set?a=[...t.classPool]:Array.isArray(t.classPool)?a=[...t.classPool]:a=[...He],e.phase="draft",e.deathOrderSeq=0,e.deadCorpseCount=0,e.missedTurns={1:0,2:0},e.powerups.clear(),e.powerupSpawnedTurnsLeft={30:!1,20:!1,10:!1};let o=e.draft;o.order=sx(s,r),o.totalPicks=o.order.length,o.pickIndex=0,o.pickCountByPlayer={1:0,2:0},o.availableClasses=new Set(a),o.classOrder=n.shuffle([...a]),o.pendingClassKey=null,o.selectedClassKey=null,o.placementTiles=[],i.emit("draftStarted",{player:Cn(e),pickCount:Vo(e),picksPerPlayer:s})}function ou(i,t){let{state:e}=i,n=e.draft;if(!n.availableClasses.has(t)||n.pendingClassKey)return!1;n.pendingClassKey=t;let s=Cn(e),r=new Set(e.units.map(o=>e.tileKey(o.x,o.y))),a=Gp(e.world,s,r);return n.placementTiles=$p(e.world,a),i.emit("draftPickChosen",{player:s,classKey:t,placementTiles:n.placementTiles}),!0}function lu(i,t,e){let{state:n}=i,s=n.draft;if(!s.pendingClassKey)return!1;let r=Cn(n),a=n.tileKey(t,e);if(!s.placementTiles.some(h=>n.tileKey(h.gx,h.gy)===a))return!1;let o=s.pendingClassKey,l=Li({id:n.ids.next(),player:r,classKey:o,x:t,y:e});n.addUnit(l),i.emit("unitPlaced",{unit:l}),s.availableClasses.delete(o),s.pendingClassKey=null,s.placementTiles=[],s.pickCountByPlayer[r]++,s.pickIndex++;let c=s.totalPicks!=null?s.totalPicks:2*n.settings.draftPicksPerPlayer;return s.pickIndex>=c?(i.emit("draftComplete",{}),!0):(i.emit("draftTurnChanged",{player:Cn(n),pickCount:Vo(n),picksPerPlayer:n.settings.draftPicksPerPlayer}),!0)}var Go=class{constructor(t,e){this.state=t,this.events=e,this.animator=null,this._chain=Promise.resolve(),this._deathAnims=[],this.ctx={state:t,rng:t.rng,emit:(n,s)=>e.emit(n,s),onDeath:(n,s)=>this._onDeath(n,s)},e.on("unitDied",({unit:n})=>{this._deathAnims.push(this._anim("animateDeath",n))}),e.on("unitDowned",({unit:n})=>{this._deathAnims.push(this._anim("animateDeath",n))}),e.on("unitGotUp",({unit:n})=>{this._deathAnims.push(this._anim("animateGetUp",n))}),e.on("powerupCheck",({unit:n})=>{n&&n.hp>0&&ru(this.ctx,n)})}setAnimator(t){this.animator=t}_onDeath(t,e){Ho(this.ctx,t,e)}async _anim(t,...e){if(this.animator&&typeof this.animator[t]=="function")try{await this.animator[t](...e)}catch(n){console.error(`[animator] ${t}`,n)}}_isGone(t){return this.state.getUnitById(t.id)!==t}async _awaitDeathAnims(){if(this._deathAnims.length===0)return;let t=this._deathAnims;this._deathAnims=[],await Promise.all(t)}async _resolveDeathsAndCheckGameOver(){await this._awaitDeathAnims(),i0(this.ctx)}dispatch(t,e){let n=()=>this._isDue(t,e)?this._apply(t):void 0;return this._chain=this._chain.then(n,n),this._chain}_isDue(t,e){return(e==null||e===this.playerToAct())&&(t?.at==null||t.at===this.state.turnId())}get settled(){return this._chain}playerToAct(){return this.state.phase==="draft"?this.currentDraftPlayer:this.state.getActiveUnit()?.player}async _apply(t){if(t?.type==="timeUp")return this._timeUp(t);let e=this.playerToAct();switch(e&&(this.state.missedTurns[e]=0),t?.type){case"move":return this._move(t);case"undoMove":return this._undoMove(t);case"attack":return this._attack(t);case"skill":return this._skill(t);case"endTurn":return this._endTurn(t);case"draftPick":return this._draftPick(t);case"draftPlace":return this._draftPlace(t);default:console.warn("[dispatch] unknown intent",t)}}async _move(t){let{state:e}=this,n=e.getUnitById(t.unitId);if(!n||n.hp<=0||e.hasMoved||n!==e.getActiveUnit())return;let s=vp(e.world,n.x,n.y,t.toGx,t.toGy,e.units,n);if(!s||s.length<=1||s.length-1>Ke(n)||e.getUnitAtTile(t.toGx,t.toGy))return;let r=n.x,a=n.y,o=n.facing;if(await this._anim("animateMove",n,s),this._isGone(n))return;let l=s[s.length-1],c=s[s.length-2];n.x=l.x,n.y=l.y,n.facing=Vn(c.x,c.y,l.x,l.y)||n.facing,e.updateUnitTileIndex(n,r,a),e.hasMoved=!0;let h=e.powerups.size;ru(this.ctx,n);let u=!e.hasAttacked&&e.powerups.size===h;e.lastMove=u?{unitId:n.id,gx:r,gy:a,facing:o}:null,this.events.emit("unitMoved",{unit:n,from:{gx:r,gy:a},to:{gx:n.x,gy:n.y},path:s}),e.story&&await this._resolveDeathsAndCheckGameOver(),e.phase==="playing"&&this._finishAction(n)}_canAttack(t,e){let n=Math.abs(t.x-e.x)+Math.abs(t.y-e.y);return e.player!==t.player&&n<=(t.range??1)&&Ue(this.state.world,t.x,t.y,e.x,e.y)}async _undoMove(t){let{state:e}=this,n=e.lastMove,s=e.getUnitById(t.unitId);if(!s||!n||n.unitId!==s.id||e.hasAttacked||s!==e.getActiveUnit())return;let r={gx:s.x,gy:s.y};s.x=n.gx,s.y=n.gy,s.facing=n.facing,e.updateUnitTileIndex(s,r.gx,r.gy),e.hasMoved=!1,e.lastMove=null,this.events.emit("moveUndone",{unit:s,from:r}),this.events.emit("actionResolved",{unit:s})}async _attack(t){let{state:e}=this,n=e.getUnitById(t.unitId),s=e.getUnitById(t.targetId);if(!n||n.hp<=0||!s||s.hp<=0||e.hasAttacked||n!==e.getActiveUnit()||!this._canAttack(n,s))return;n.facing=Vn(n.x,n.y,s.x,s.y)||n.facing;let r=Ip(n,s,e.rng);e.hasAttacked=!0,e.lastMove=null,this.events.emit("unitAttack",{attacker:n,target:s,strikes:r}),await this._anim("animateAttack",n,s,r,a=>{if(s.hp<=0||this._isGone(n))return;let o=r[a];o&&ma(this.ctx,{attacker:n,victim:s,amount:o.damage,preHit:o.isHit})}),!this._isGone(n)&&(await this._resolveDeathsAndCheckGameOver(),await this._finishAction(n))}async _skill(t){let{state:e}=this,n=e.getUnitById(t.unitId);if(!n||n.hp<=0||e.hasAttacked||n!==e.getActiveUnit())return;let r=Rn(e,n)[t.skillIndex];if(!r||r.disabled)return;let a=e.getUnitById(t.targetId??n.id);if(!ir(e,n,r).some(h=>(h.targetUnit??n)===a))return;(a.x!==n.x||a.y!==n.y)&&(n.facing=Vn(n.x,n.y,a.x,a.y)||n.facing);let o=r.lender??n;o.mp=Math.max(0,o.mp-(r.cost||0)),e.hasAttacked=!0,e.lastMove=null,this.events.emit("unitSkill",{unit:n,target:a,skill:r});let l=!1,c=()=>{l||this._isGone(n)||(l=!0,Vp(this.ctx,n,a,r,{reanimate:(h,u)=>Zp(this.ctx,h,u),possess:h=>this._possess(n,h)}))};await this._anim("animateSkill",n,a,r,c),!this._isGone(n)&&(c(),await this._resolveDeathsAndCheckGameOver(),await this._finishAction(n))}async _endTurn(t){let{state:e}=this;if(e.phase!=="playing")return;let n=e.getActiveUnit();if(t.unitId!=null&&t.unitId!==n?.id)return;let{dx:s,dy:r}=t.facing??{};n&&[s,r].every(a=>[-1,0,1].includes(a))&&(s||r)&&(n.facing={dx:s,dy:r},this.events.emit("unitFacingChanged",{unit:n})),await this._doEndTurn()}_possess(t,e){let{state:n}=this;n.possession={unitId:e.id,by:t.id,hasMoved:n.hasMoved},Object.assign(n,{hasMoved:!1,hasAttacked:!1,lastMove:null}),this.events.emit("controlPassed",{unit:e})}async _returnControl(){let{state:t}=this,{by:e,hasMoved:n}=t.possession,s=t.getUnitById(e);Object.assign(t,{possession:null,hasMoved:n,hasAttacked:!0,lastMove:null}),this.events.emit("controlPassed",{unit:s}),await this._finishAction(s)}async _doEndTurn(){let{state:t}=this;if(t.possession)return this._returnControl();let e=iu(this.ctx);await this._resolveDeathsAndCheckGameOver(),t.phase==="playing"&&(this._maybeSpawnPowerups(),e&&this.events.emit("turnChanged",e),this.events.emit("afterEndTurn",{unit:t.getActiveUnit()}))}async _finishAction(t){let{state:e}=this;e.phase==="playing"&&(t.hp<=0?await this._doEndTurn():e.hasMoved&&e.hasAttacked?this.events.emit("turnEndRequested",{unit:t}):this.events.emit("actionResolved",{unit:t}))}_maybeSpawnPowerups(){let{state:t}=this,e=t.settings.maxTurns-t.turnCount;for(let n of[30,20,10])e<=n&&!t.powerupSpawnedTurnsLeft[n]&&(o0(this.ctx,e),t.powerupSpawnedTurnsLeft[n]=!0)}async _timeUp({classKey:t}){let{state:e}=this,{draft:n,missedTurns:s}=e,r=this.playerToAct(),a=e.phase==="draft";if(!r||e.phase==="gameover")return;if((a?!n.pendingClassKey:!e.hasMoved&&!e.hasAttacked&&!e.possession)&&s[r]++,this.events.emit("timeUp",{player:r,missed:s[r]}),s[r]>=Eo)return s0(this.ctx,r);if(!a)return e.possession=null,this._doEndTurn();n.pendingClassKey||ou(this.ctx,t);let[o]=n.placementTiles;o&&lu(this.ctx,o.gx,o.gy)}_draftPick(t){ou(this.ctx,t.classKey)}_draftPlace(t){lu(this.ctx,t.gx,t.gy)}startPlaying(){let{state:t}=this;t.phase="playing",t.turnCount=0,t.round=1,t.lastMove=null,t.possession=null,t.initiativeOrder=Bo(t),t.currentTurnIndex=0,t.hasMoved=!1,t.hasAttacked=!1;let e=t.getActiveUnit();t.currentPlayer=e?e.player:1,this.events.emit("playingStarted",{unit:e,currentPlayer:t.currentPlayer}),this.events.emit("turnChanged",{unit:e,currentPlayer:t.currentPlayer,turnCount:0})}get currentDraftPlayer(){return Cn(this.state)}};var rx=new Set(Object.values(st)),ax=new Set(He),ox=new Set([st.TREE,st.WATER,st.ROCK]),cu=5,hu=50;function $o(i){if(!i||typeof i!="object")return{ok:!1,error:"Map is not an object."};if(i.version!==1)return{ok:!1,error:`Unsupported map version: ${i.version}`};let t=i.w|0,e=i.h|0;if(t<cu||t>hu||e<cu||e>hu)return{ok:!1,error:`Map size must be ${cu}\u2013${hu} (got ${t}\xD7${e}).`};if(!Array.isArray(i.type)||i.type.length!==e)return{ok:!1,error:"type must be an array of h rows."};if(!Array.isArray(i.height)||i.height.length!==e)return{ok:!1,error:"height must be an array of h rows."};for(let n=0;n<e;n++){let s=i.type[n],r=i.height[n];if(!Array.isArray(s)||s.length!==t)return{ok:!1,error:`type row ${n} must have length ${t}.`};if(!Array.isArray(r)||r.length!==t)return{ok:!1,error:`height row ${n} must have length ${t}.`};for(let a=0;a<t;a++){let o=s[a],l=r[a];if(!rx.has(o))return{ok:!1,error:`Invalid tile type at (${a},${n}): ${o}`};if(l!==0&&l!==1&&l!==2)return{ok:!1,error:`Invalid height at (${a},${n}): ${l}`}}}if(i.units!=null){if(!Array.isArray(i.units))return{ok:!1,error:"units must be an array."};for(let n=0;n<i.units.length;n++){let s=i.units[n];if(!s||typeof s!="object")return{ok:!1,error:`units[${n}] is invalid.`};if(s.player!==1&&s.player!==2)return{ok:!1,error:`units[${n}].player must be 1 or 2.`};if(!ax.has(s.class))return{ok:!1,error:`units[${n}].class is unknown: ${s.class}`};let r=s.level!=null?s.level|0:1;if(r<1||r>3)return{ok:!1,error:`units[${n}].level must be 1\u20133.`};let a=s.x|0,o=s.y|0;if(a<0||a>=t||o<0||o>=e)return{ok:!1,error:`units[${n}] position (${a},${o}) out of bounds.`};if(s.tag!=null&&typeof s.tag!="string")return{ok:!1,error:`units[${n}].tag must be a string.`}}}return{ok:!0}}function uu(i,t,e="Untitled"){let n=Array.from({length:t},()=>Array(i).fill(st.GRASS)),s=Array.from({length:t},()=>Array(i).fill(0));return{version:1,name:e,w:i,h:t,type:n,height:s,units:[]}}function du(i,t=[],e="Untitled"){let n=i.type.map(a=>a.slice()),s=i.height.map(a=>a.slice()),r=t.map(a=>{let o={player:a.player,class:a.class,level:a.level!=null?a.level:1,x:a.x,y:a.y,facing:a.facing?{dx:a.facing.dx,dy:a.facing.dy}:ti(a.player)};return a.tag&&(o.tag=a.tag),o});return{version:1,name:e||"Untitled",w:i.w,h:i.h,type:n,height:s,units:r}}function gs(i){let t=$o(i);if(!t.ok)throw new Error(t.error);let{w:e,h:n}=i,s=i.type.map(x=>x.slice()),r=i.height.map(x=>x.slice()),a=Array.from({length:n},()=>Array(e).fill(!1)),o=[],l=0,c=0,h=0,u=0,d=0,f=0;for(let x=0;x<n;x++)for(let _=0;_<e;_++){let M=s[x][_];a[x][_]=!ox.has(M),M===st.CENTER&&o.push({gx:_,gy:x}),M===st.BASE_TOP&&(l+=_,c+=x,h++),M===st.BASE_BOTTOM&&(u+=_,d+=x,f++)}let g=h>0?Math.round(l/h):Math.floor(e/2),y=h>0?Math.round(c/h):0,p=f>0?Math.round(u/f):Math.floor(e/2),m=f>0?Math.round(d/f):n-1;return{w:e,h:n,path:a,height:r,type:s,topBaseX:g,topBaseY:y,botBaseX:p,botBaseY:m,centerTiles:o}}function l0(i){let t=$o(i);if(!t.ok)throw new Error(t.error);return(i.units||[]).map(e=>{let n={player:e.player,class:e.class,level:e.level!=null?e.level|0:1,x:e.x|0,y:e.y|0,facing:e.facing&&(e.facing.dx!=null||e.facing.dy!=null)?{dx:e.facing.dx|0,dy:e.facing.dy|0}:ti(e.player)};return e.tag&&(n.tag=e.tag),n})}function Wo(i,t){let e=({x:s,y:r})=>Be(i.world,s,r)&&!i.getUnitAtTile(s,r),n=[];for(let s of l0(t)){if(!e(s))continue;let{player:r,class:a,x:o,y:l,level:c,tag:h,facing:u}=s,d=Li({id:i.ids.next(),player:r,classKey:a,x:o,y:l,level:c,tag:h});u&&(d.facing={...u}),n.push(i.addUnit(d))}return n}var lx=i=>i<.5?2*i*i:1-(-2*i+2)**2/2,qo=i=>1-(1-i)*(1-i),Oi=i=>i,Xo=class{constructor(){this._tweens=new Set,this._running=!1,this._lastTime=0,this.timeScale=1,this.onFrame=null}get active(){return this._tweens.size>0}add({duration:t,onUpdate:e,onComplete:n,ease:s=lx}){let r={elapsed:0,duration:Math.max(0,t),onUpdate:e,onComplete:n,ease:s,cancel:()=>{this._tweens.delete(r)}};return this._tweens.add(r),this._ensureRunning(),r}_ensureRunning(){this._running||(this._running=!0,this._lastTime=performance.now(),requestAnimationFrame(this._tick))}_tick=t=>{let e=Math.max(0,t-this._lastTime)*this.timeScale;this._lastTime=t;for(let n of[...this._tweens]){n.elapsed+=e;let s=n.duration===0?1:Math.min(1,n.elapsed/n.duration),r=n.ease(s);try{n.onUpdate(r,s)}catch(a){console.error("[tween] onUpdate error",a)}if(s>=1&&(this._tweens.delete(n),n.onComplete))try{n.onComplete()}catch(a){console.error("[tween] onComplete error",a)}}this.onFrame&&this.onFrame(),this._tweens.size>0?requestAnimationFrame(this._tick):this._running=!1}};var Hd="160";var cx=0,c0=1,hx=2;var Hm=1,ux=2,gi=3,qi=0,xn=1,ke=2;var $i=0,Pr=1,h0=2,u0=3,d0=4,dx=5,bs=100,fx=101,px=102,f0=103,p0=104,mx=200,gx=201,yx=202,_x=203,Yu=204,Ku=205,xx=206,vx=207,wx=208,bx=209,Mx=210,Sx=211,Tx=212,Ex=213,Ax=214,Rx=0,Cx=1,Px=2,Sl=3,Ix=4,Lx=5,Ux=6,kx=7,zm=0,Dx=1,Ox=2,Wi=0,Nx=1,Fx=2,Bx=3,Hx=4,zx=5,Vx=6;var Vm=300,Ur=301,kr=302,Zu=303,Ju=304,Jl=306,ju=1e3,Xn=1001,Qu=1002,Ze=1003,m0=1004;var fu=1005;var gn=1006,Gx=1007;var Rs=1008;var Xi=1009,$x=1010,Wx=1011,zd=1012,Gm=1013,Vi=1014,Gi=1015,Ua=1016,$m=1017,Wm=1018,Ts=1020,Xx=1021,qn=1023,qx=1024,Yx=1025,Es=1026,Dr=1027,Kx=1028,Xm=1029,Zx=1030,qm=1031,Ym=1033,pu=33776,mu=33777,gu=33778,yu=33779,g0=35840,y0=35841,_0=35842,x0=35843,Km=36196,v0=37492,w0=37496,b0=37808,M0=37809,S0=37810,T0=37811,E0=37812,A0=37813,R0=37814,C0=37815,P0=37816,I0=37817,L0=37818,U0=37819,k0=37820,D0=37821,_u=36492,O0=36494,N0=36495,Jx=36283,F0=36284,B0=36285,H0=36286;var Tl=2300,El=2301,xu=2302,z0=2400,V0=2401,G0=2402;var Zm=3e3,As=3001,jx=3200,Qx=3201,tv=0,ev=1,yn="",Ce="srgb",Pe="srgb-linear",Vd="display-p3",jl="display-p3-linear",Al="linear",_e="srgb",Rl="rec709",Cl="p3";var ar=7680,Jm=7681;var jm=517;var $0=519,nv=512,iv=513,sv=514,Qm=515,rv=516,av=517,ov=518,lv=519,td=35044,zr=35048;var W0="300 es",ed=1035,_i=2e3,Pl=2001,Yi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},en=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var vu=Math.PI/180,nd=180/Math.PI;function xi(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(en[i&255]+en[i>>8&255]+en[i>>16&255]+en[i>>24&255]+"-"+en[t&255]+en[t>>8&255]+"-"+en[t>>16&15|64]+en[t>>24&255]+"-"+en[e&63|128]+en[e>>8&255]+"-"+en[e>>16&255]+en[e>>24&255]+en[n&255]+en[n>>8&255]+en[n>>16&255]+en[n>>24&255]).toLowerCase()}function sn(i,t,e){return Math.max(t,Math.min(e,i))}function cv(i,t){return(i%t+t)%t}function wu(i,t,e){return(1-e)*i+e*t}function X0(i){return(i&i-1)===0&&i!==0}function id(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function yi(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function ue(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var ct=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(sn(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},qt=class i{constructor(t,e,n,s,r,a,o,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],y=s[0],p=s[3],m=s[6],x=s[1],_=s[4],M=s[7],C=s[2],E=s[5],A=s[8];return r[0]=a*y+o*x+l*C,r[3]=a*p+o*_+l*E,r[6]=a*m+o*M+l*A,r[1]=c*y+h*x+u*C,r[4]=c*p+h*_+u*E,r[7]=c*m+h*M+u*A,r[2]=d*y+f*x+g*C,r[5]=d*p+f*_+g*E,r[8]=d*m+f*M+g*A,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,g=e*u+n*d+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/g;return t[0]=u*y,t[1]=(s*c-h*n)*y,t[2]=(o*n-s*a)*y,t[3]=d*y,t[4]=(h*e-s*l)*y,t[5]=(s*r-o*e)*y,t[6]=f*y,t[7]=(n*l-c*e)*y,t[8]=(a*e-n*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(bu.makeScale(t,e)),this}rotate(t){return this.premultiply(bu.makeRotation(-t)),this}translate(t,e){return this.premultiply(bu.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},bu=new qt;function t1(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Il(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function hv(){let i=Il("canvas");return i.style.display="block",i}var q0={};function Ra(i){i in q0||(q0[i]=!0,console.warn(i))}var Y0=new qt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),K0=new qt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Yo={[Pe]:{transfer:Al,primaries:Rl,toReference:i=>i,fromReference:i=>i},[Ce]:{transfer:_e,primaries:Rl,toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[jl]:{transfer:Al,primaries:Cl,toReference:i=>i.applyMatrix3(K0),fromReference:i=>i.applyMatrix3(Y0)},[Vd]:{transfer:_e,primaries:Cl,toReference:i=>i.convertSRGBToLinear().applyMatrix3(K0),fromReference:i=>i.applyMatrix3(Y0).convertLinearToSRGB()}},uv=new Set([Pe,jl]),le={enabled:!0,_workingColorSpace:Pe,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!uv.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,t,e){if(this.enabled===!1||t===e||!t||!e)return i;let n=Yo[t].toReference,s=Yo[e].fromReference;return s(n(i))},fromWorkingColorSpace:function(i,t){return this.convert(i,this._workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this._workingColorSpace)},getPrimaries:function(i){return Yo[i].primaries},getTransfer:function(i){return i===yn?Al:Yo[i].transfer}};function Ir(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Mu(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var or,Ll=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{or===void 0&&(or=Il("canvas")),or.width=t.width,or.height=t.height;let n=or.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=or}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Il("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ir(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Ir(e[n]/255)*255):e[n]=Ir(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},dv=0,Ul=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:dv++}),this.uuid=xi(),this.data=t,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Su(s[a].image)):r.push(Su(s[a]))}else r=Su(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Su(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Ll.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var fv=0,wn=class i extends Yi{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Xn,s=Xn,r=gn,a=Rs,o=qn,l=Xi,c=i.DEFAULT_ANISOTROPY,h=yn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:fv++}),this.uuid=xi(),this.name="",this.source=new Ul(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ct(0,0),this.repeat=new ct(1,1),this.center=new ct(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new qt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof h=="string"?this.colorSpace=h:(Ra("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=h===As?Ce:yn),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Vm)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ju:t.x=t.x-Math.floor(t.x);break;case Xn:t.x=t.x<0?0:1;break;case Qu:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ju:t.y=t.y-Math.floor(t.y);break;case Xn:t.y=t.y<0?0:1;break;case Qu:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return Ra("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===Ce?As:Zm}set encoding(t){Ra("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=t===As?Ce:yn}};wn.DEFAULT_IMAGE=null;wn.DEFAULT_MAPPING=Vm;wn.DEFAULT_ANISOTROPY=1;var ee=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],g=l[9],y=l[2],p=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-y)<.01&&Math.abs(g-p)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+y)<.1&&Math.abs(g+p)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let _=(c+1)/2,M=(f+1)/2,C=(m+1)/2,E=(h+d)/4,A=(u+y)/4,W=(g+p)/4;return _>M&&_>C?_<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(_),s=E/n,r=A/n):M>C?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=E/s,r=W/s):C<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(C),n=A/r,s=W/r),this.set(n,s,r,e),this}let x=Math.sqrt((p-g)*(p-g)+(u-y)*(u-y)+(d-h)*(d-h));return Math.abs(x)<.001&&(x=1),this.x=(p-g)/x,this.y=(u-y)/x,this.z=(d-h)/x,this.w=Math.acos((c+f+m-1)/2),this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},sd=class extends Yi{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new ee(0,0,t,e),this.scissorTest=!1,this.viewport=new ee(0,0,t,e);let s={width:t,height:e,depth:1};n.encoding!==void 0&&(Ra("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===As?Ce:yn),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:gn,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new wn(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(t,e,n=1){(this.width!==t||this.height!==e||this.depth!==n)&&(this.width=t,this.height=e,this.depth=n,this.texture.image.width=t,this.texture.image.height=e,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.texture=t.texture.clone(),this.texture.isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new Ul(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},vi=class extends sd{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},kl=class extends wn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ze,this.minFilter=Ze,this.wrapR=Xn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var rd=class extends wn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ze,this.minFilter=Ze,this.wrapR=Xn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ki=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[a+0],f=r[a+1],g=r[a+2],y=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=d,t[e+1]=f,t[e+2]=g,t[e+3]=y;return}if(u!==y||l!==d||c!==f||h!==g){let p=1-o,m=l*d+c*f+h*g+u*y,x=m>=0?1:-1,_=1-m*m;if(_>Number.EPSILON){let C=Math.sqrt(_),E=Math.atan2(C,m*x);p=Math.sin(p*E)/C,o=Math.sin(o*E)/C}let M=o*x;if(l=l*p+d*M,c=c*p+f*M,h=h*p+g*M,u=u*p+y*M,p===1-o){let C=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=C,c*=C,h*=C,u*=C}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],d=r[a+1],f=r[a+2],g=r[a+3];return t[e]=o*g+h*u+l*f-c*d,t[e+1]=l*g+h*d+c*u-o*f,t[e+2]=c*g+h*f+o*d-l*u,t[e+3]=h*g-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),d=l(n/2),f=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"YZX":this._x=d*h*u+c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u-d*f*g;break;case"XZY":this._x=d*h*u-c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(sn(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*t._w+n*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let f=1-e;return this._w=f*a+e*this._w,this._x=f*n+e*this._x,this._y=f*s+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,d=Math.sin(e*h)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=Math.random(),e=Math.sqrt(1-t),n=Math.sqrt(t),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(e*Math.cos(s),n*Math.sin(r),n*Math.cos(r),e*Math.sin(s))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},R=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Z0.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Z0.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Tu.copy(this).projectOnVector(t),this.sub(Tu)}reflect(t){return this.sub(Tu.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(sn(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=(Math.random()-.5)*2,e=Math.random()*Math.PI*2,n=Math.sqrt(1-t**2);return this.x=n*Math.cos(e),this.y=n*Math.sin(e),this.z=t,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Tu=new R,Z0=new Ki,wi=class{constructor(t=new R(1/0,1/0,1/0),e=new R(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Gn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Gn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Gn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Gn):Gn.fromBufferAttribute(r,a),Gn.applyMatrix4(t.matrixWorld),this.expandByPoint(Gn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ko.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ko.copy(n.boundingBox)),Ko.applyMatrix4(t.matrixWorld),this.union(Ko)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return!(t.x<this.min.x||t.x>this.max.x||t.y<this.min.y||t.y>this.max.y||t.z<this.min.z||t.z>this.max.z)}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return!(t.max.x<this.min.x||t.min.x>this.max.x||t.max.y<this.min.y||t.min.y>this.max.y||t.max.z<this.min.z||t.min.z>this.max.z)}intersectsSphere(t){return this.clampPoint(t.center,Gn),Gn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(xa),Zo.subVectors(this.max,xa),lr.subVectors(t.a,xa),cr.subVectors(t.b,xa),hr.subVectors(t.c,xa),Ni.subVectors(cr,lr),Fi.subVectors(hr,cr),ys.subVectors(lr,hr);let e=[0,-Ni.z,Ni.y,0,-Fi.z,Fi.y,0,-ys.z,ys.y,Ni.z,0,-Ni.x,Fi.z,0,-Fi.x,ys.z,0,-ys.x,-Ni.y,Ni.x,0,-Fi.y,Fi.x,0,-ys.y,ys.x,0];return!Eu(e,lr,cr,hr,Zo)||(e=[1,0,0,0,1,0,0,0,1],!Eu(e,lr,cr,hr,Zo))?!1:(Jo.crossVectors(Ni,Fi),e=[Jo.x,Jo.y,Jo.z],Eu(e,lr,cr,hr,Zo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Gn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Gn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ui[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ui[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ui[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ui[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ui[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ui[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ui[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ui[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ui),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},ui=[new R,new R,new R,new R,new R,new R,new R,new R],Gn=new R,Ko=new wi,lr=new R,cr=new R,hr=new R,Ni=new R,Fi=new R,ys=new R,xa=new R,Zo=new R,Jo=new R,_s=new R;function Eu(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){_s.fromArray(i,r);let o=s.x*Math.abs(_s.x)+s.y*Math.abs(_s.y)+s.z*Math.abs(_s.z),l=t.dot(_s),c=e.dot(_s),h=n.dot(_s);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var pv=new wi,va=new R,Au=new R,bi=class{constructor(t=new R,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):pv.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;va.subVectors(t,this.center);let e=va.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(va,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Au.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(va.copy(t.center).add(Au)),this.expandByPoint(va.copy(t.center).sub(Au))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},di=new R,Ru=new R,jo=new R,Bi=new R,Cu=new R,Qo=new R,Pu=new R,Dl=class{constructor(t=new R,e=new R(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,di)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=di.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(di.copy(this.origin).addScaledVector(this.direction,e),di.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Ru.copy(t).add(e).multiplyScalar(.5),jo.copy(e).sub(t).normalize(),Bi.copy(this.origin).sub(Ru);let r=t.distanceTo(e)*.5,a=-this.direction.dot(jo),o=Bi.dot(this.direction),l=-Bi.dot(jo),c=Bi.lengthSq(),h=Math.abs(1-a*a),u,d,f,g;if(h>0)if(u=a*l-o,d=a*o-l,g=r*h,u>=0)if(d>=-g)if(d<=g){let y=1/h;u*=y,d*=y,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Ru).addScaledVector(jo,d),f}intersectSphere(t,e){di.subVectors(t.center,this.origin);let n=di.dot(this.direction),s=di.dot(di)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,di)!==null}intersectTriangle(t,e,n,s,r){Cu.subVectors(e,t),Qo.subVectors(n,t),Pu.crossVectors(Cu,Qo);let a=this.direction.dot(Pu),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Bi.subVectors(this.origin,t);let l=o*this.direction.dot(Qo.crossVectors(Bi,Qo));if(l<0)return null;let c=o*this.direction.dot(Cu.cross(Bi));if(c<0||l+c>a)return null;let h=-o*Bi.dot(Pu);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},xe=class i{constructor(t,e,n,s,r,a,o,l,c,h,u,d,f,g,y,p){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,u,d,f,g,y,p)}set(t,e,n,s,r,a,o,l,c,h,u,d,f,g,y,p){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=d,m[3]=f,m[7]=g,m[11]=y,m[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/ur.setFromMatrixColumn(t,0).length(),r=1/ur.setFromMatrixColumn(t,1).length(),a=1/ur.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=a*h,f=a*u,g=o*h,y=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+g*c,e[5]=d-y*c,e[9]=-o*l,e[2]=y-d*c,e[6]=g+f*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,f=l*u,g=c*h,y=c*u;e[0]=d+y*o,e[4]=g*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-g,e[6]=y+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,f=l*u,g=c*h,y=c*u;e[0]=d-y*o,e[4]=-a*u,e[8]=g+f*o,e[1]=f+g*o,e[5]=a*h,e[9]=y-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,f=a*u,g=o*h,y=o*u;e[0]=l*h,e[4]=g*c-f,e[8]=d*c+y,e[1]=l*u,e[5]=y*c+d,e[9]=f*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,f=a*c,g=o*l,y=o*c;e[0]=l*h,e[4]=y-d*u,e[8]=g*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+g,e[10]=d-y*u}else if(t.order==="XZY"){let d=a*l,f=a*c,g=o*l,y=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+y,e[5]=a*h,e[9]=f*u-g,e[2]=g*u-f,e[6]=o*h,e[10]=y*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(mv,t,gv)}lookAt(t,e,n){let s=this.elements;return Pn.subVectors(t,e),Pn.lengthSq()===0&&(Pn.z=1),Pn.normalize(),Hi.crossVectors(n,Pn),Hi.lengthSq()===0&&(Math.abs(n.z)===1?Pn.x+=1e-4:Pn.z+=1e-4,Pn.normalize(),Hi.crossVectors(n,Pn)),Hi.normalize(),tl.crossVectors(Pn,Hi),s[0]=Hi.x,s[4]=tl.x,s[8]=Pn.x,s[1]=Hi.y,s[5]=tl.y,s[9]=Pn.y,s[2]=Hi.z,s[6]=tl.z,s[10]=Pn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],y=n[6],p=n[10],m=n[14],x=n[3],_=n[7],M=n[11],C=n[15],E=s[0],A=s[4],W=s[8],v=s[12],S=s[1],H=s[5],Z=s[9],tt=s[13],I=s[2],N=s[6],Y=s[10],q=s[14],D=s[3],U=s[7],K=s[11],Q=s[15];return r[0]=a*E+o*S+l*I+c*D,r[4]=a*A+o*H+l*N+c*U,r[8]=a*W+o*Z+l*Y+c*K,r[12]=a*v+o*tt+l*q+c*Q,r[1]=h*E+u*S+d*I+f*D,r[5]=h*A+u*H+d*N+f*U,r[9]=h*W+u*Z+d*Y+f*K,r[13]=h*v+u*tt+d*q+f*Q,r[2]=g*E+y*S+p*I+m*D,r[6]=g*A+y*H+p*N+m*U,r[10]=g*W+y*Z+p*Y+m*K,r[14]=g*v+y*tt+p*q+m*Q,r[3]=x*E+_*S+M*I+C*D,r[7]=x*A+_*H+M*N+C*U,r[11]=x*W+_*Z+M*Y+C*K,r[15]=x*v+_*tt+M*q+C*Q,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],g=t[3],y=t[7],p=t[11],m=t[15];return g*(+r*l*u-s*c*u-r*o*d+n*c*d+s*o*f-n*l*f)+y*(+e*l*f-e*c*d+r*a*d-s*a*f+s*c*h-r*l*h)+p*(+e*c*u-e*o*f-r*a*u+n*a*f+r*o*h-n*c*h)+m*(-s*o*h-e*l*u+e*o*d+s*a*u-n*a*d+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],g=t[12],y=t[13],p=t[14],m=t[15],x=u*p*c-y*d*c+y*l*f-o*p*f-u*l*m+o*d*m,_=g*d*c-h*p*c-g*l*f+a*p*f+h*l*m-a*d*m,M=h*y*c-g*u*c+g*o*f-a*y*f-h*o*m+a*u*m,C=g*u*l-h*y*l-g*o*d+a*y*d+h*o*p-a*u*p,E=e*x+n*_+s*M+r*C;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/E;return t[0]=x*A,t[1]=(y*d*r-u*p*r-y*s*f+n*p*f+u*s*m-n*d*m)*A,t[2]=(o*p*r-y*l*r+y*s*c-n*p*c-o*s*m+n*l*m)*A,t[3]=(u*l*r-o*d*r-u*s*c+n*d*c+o*s*f-n*l*f)*A,t[4]=_*A,t[5]=(h*p*r-g*d*r+g*s*f-e*p*f-h*s*m+e*d*m)*A,t[6]=(g*l*r-a*p*r-g*s*c+e*p*c+a*s*m-e*l*m)*A,t[7]=(a*d*r-h*l*r+h*s*c-e*d*c-a*s*f+e*l*f)*A,t[8]=M*A,t[9]=(g*u*r-h*y*r-g*n*f+e*y*f+h*n*m-e*u*m)*A,t[10]=(a*y*r-g*o*r+g*n*c-e*y*c-a*n*m+e*o*m)*A,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*f-e*o*f)*A,t[12]=C*A,t[13]=(h*y*s-g*u*s+g*n*d-e*y*d-h*n*p+e*u*p)*A,t[14]=(g*o*s-a*y*s-g*n*l+e*y*l+a*n*p-e*o*p)*A,t[15]=(a*u*s-h*o*s+h*n*l-e*u*l-a*n*d+e*o*d)*A,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,g=r*u,y=a*h,p=a*u,m=o*u,x=l*c,_=l*h,M=l*u,C=n.x,E=n.y,A=n.z;return s[0]=(1-(y+m))*C,s[1]=(f+M)*C,s[2]=(g-_)*C,s[3]=0,s[4]=(f-M)*E,s[5]=(1-(d+m))*E,s[6]=(p+x)*E,s[7]=0,s[8]=(g+_)*A,s[9]=(p-x)*A,s[10]=(1-(d+y))*A,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=ur.set(s[0],s[1],s[2]).length(),a=ur.set(s[4],s[5],s[6]).length(),o=ur.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],$n.copy(this);let c=1/r,h=1/a,u=1/o;return $n.elements[0]*=c,$n.elements[1]*=c,$n.elements[2]*=c,$n.elements[4]*=h,$n.elements[5]*=h,$n.elements[6]*=h,$n.elements[8]*=u,$n.elements[9]*=u,$n.elements[10]*=u,e.setFromRotationMatrix($n),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=_i){let l=this.elements,c=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s),f,g;if(o===_i)f=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===Pl)f=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=_i){let l=this.elements,c=1/(e-t),h=1/(n-s),u=1/(a-r),d=(e+t)*c,f=(n+s)*h,g,y;if(o===_i)g=(a+r)*u,y=-2*u;else if(o===Pl)g=r*u,y=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=y,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},ur=new R,$n=new xe,mv=new R(0,0,0),gv=new R(1,1,1),Hi=new R,tl=new R,Pn=new R,J0=new xe,j0=new Ki,Ol=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(sn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-sn(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(sn(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-sn(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(sn(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-sn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return J0.makeRotationFromQuaternion(t),this.setFromRotationMatrix(J0,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return j0.setFromEuler(this),this.setFromQuaternion(j0,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ol.DEFAULT_ORDER="XYZ";var ka=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},yv=0,Q0=new R,dr=new Ki,fi=new xe,el=new R,wa=new R,_v=new R,xv=new Ki,tm=new R(1,0,0),em=new R(0,1,0),nm=new R(0,0,1),vv={type:"added"},wv={type:"removed"},Nn=class i extends Yi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:yv++}),this.uuid=xi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new R,e=new Ol,n=new Ki,s=new R(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new xe},normalMatrix:{value:new qt}}),this.matrix=new xe,this.matrixWorld=new xe,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ka,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return dr.setFromAxisAngle(t,e),this.quaternion.multiply(dr),this}rotateOnWorldAxis(t,e){return dr.setFromAxisAngle(t,e),this.quaternion.premultiply(dr),this}rotateX(t){return this.rotateOnAxis(tm,t)}rotateY(t){return this.rotateOnAxis(em,t)}rotateZ(t){return this.rotateOnAxis(nm,t)}translateOnAxis(t,e){return Q0.copy(t).applyQuaternion(this.quaternion),this.position.add(Q0.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(tm,t)}translateY(t){return this.translateOnAxis(em,t)}translateZ(t){return this.translateOnAxis(nm,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(fi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?el.copy(t):el.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),wa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?fi.lookAt(wa,el,this.up):fi.lookAt(el,wa,this.up),this.quaternion.setFromRotationMatrix(fi),s&&(fi.extractRotation(s.matrixWorld),dr.setFromRotationMatrix(fi),this.quaternion.premultiply(dr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.parent!==null&&t.parent.remove(t),t.parent=this,this.children.push(t),t.dispatchEvent(vv)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(wv)),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),fi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),fi.multiply(t.parent.matrixWorld)),t.applyMatrix4(fi),this.add(t),t.updateWorldMatrix(!1,!0),this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wa,t,_v),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wa,xv,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++){let r=e[n];(r.matrixWorldAutoUpdate===!0||t===!0)&&r.updateMatrixWorld(t)}}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),e===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++){let o=s[r];o.matrixWorldAutoUpdate===!0&&o.updateWorldMatrix(!1,!0)}}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),g=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Nn.DEFAULT_UP=new R(0,1,0);Nn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Nn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Wn=new R,pi=new R,Iu=new R,mi=new R,fr=new R,pr=new R,im=new R,Lu=new R,Uu=new R,ku=new R,nl=!1,Ss=class i{constructor(t=new R,e=new R,n=new R){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Wn.subVectors(t,e),s.cross(Wn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Wn.subVectors(s,e),pi.subVectors(n,e),Iu.subVectors(t,e);let a=Wn.dot(Wn),o=Wn.dot(pi),l=Wn.dot(Iu),c=pi.dot(pi),h=pi.dot(Iu),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,g=(a*h-o*l)*d;return r.set(1-f-g,g,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,mi)===null?!1:mi.x>=0&&mi.y>=0&&mi.x+mi.y<=1}static getUV(t,e,n,s,r,a,o,l){return nl===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),nl=!0),this.getInterpolation(t,e,n,s,r,a,o,l)}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,mi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,mi.x),l.addScaledVector(a,mi.y),l.addScaledVector(o,mi.z),l)}static isFrontFacing(t,e,n,s){return Wn.subVectors(n,e),pi.subVectors(t,e),Wn.cross(pi).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Wn.subVectors(this.c,this.b),pi.subVectors(this.a,this.b),Wn.cross(pi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getUV(t,e,n,s,r){return nl===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),nl=!0),i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;fr.subVectors(s,n),pr.subVectors(r,n),Lu.subVectors(t,n);let l=fr.dot(Lu),c=pr.dot(Lu);if(l<=0&&c<=0)return e.copy(n);Uu.subVectors(t,s);let h=fr.dot(Uu),u=pr.dot(Uu);if(h>=0&&u<=h)return e.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(fr,a);ku.subVectors(t,r);let f=fr.dot(ku),g=pr.dot(ku);if(g>=0&&f<=g)return e.copy(r);let y=f*c-l*g;if(y<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(n).addScaledVector(pr,o);let p=h*g-f*u;if(p<=0&&u-h>=0&&f-g>=0)return im.subVectors(r,s),o=(u-h)/(u-h+(f-g)),e.copy(s).addScaledVector(im,o);let m=1/(p+y+d);return a=y*m,o=d*m,e.copy(n).addScaledVector(fr,a).addScaledVector(pr,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},e1={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},zi={h:0,s:0,l:0},il={h:0,s:0,l:0};function Du(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Ut=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ce){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,le.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=le.workingColorSpace){return this.r=t,this.g=e,this.b=n,le.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=le.workingColorSpace){if(t=cv(t,1),e=sn(e,0,1),n=sn(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Du(a,r,t+1/3),this.g=Du(a,r,t),this.b=Du(a,r,t-1/3)}return le.toWorkingColorSpace(this,s),this}setStyle(t,e=Ce){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ce){let n=e1[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ir(t.r),this.g=Ir(t.g),this.b=Ir(t.b),this}copyLinearToSRGB(t){return this.r=Mu(t.r),this.g=Mu(t.g),this.b=Mu(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ce){return le.fromWorkingColorSpace(nn.copy(this),t),Math.round(sn(nn.r*255,0,255))*65536+Math.round(sn(nn.g*255,0,255))*256+Math.round(sn(nn.b*255,0,255))}getHexString(t=Ce){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=le.workingColorSpace){le.fromWorkingColorSpace(nn.copy(this),e);let n=nn.r,s=nn.g,r=nn.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=le.workingColorSpace){return le.fromWorkingColorSpace(nn.copy(this),e),t.r=nn.r,t.g=nn.g,t.b=nn.b,t}getStyle(t=Ce){le.fromWorkingColorSpace(nn.copy(this),t);let e=nn.r,n=nn.g,s=nn.b;return t!==Ce?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(zi),this.setHSL(zi.h+t,zi.s+e,zi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(zi),t.getHSL(il);let n=wu(zi.h,il.h,e),s=wu(zi.s,il.s,e),r=wu(zi.l,il.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},nn=new Ut;Ut.NAMES=e1;var bv=0,Cs=class extends Yi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:bv++}),this.uuid=xi(),this.name="",this.type="Material",this.blending=Pr,this.side=qi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Yu,this.blendDst=Ku,this.blendEquation=bs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ut(0,0,0),this.blendAlpha=0,this.depthFunc=Sl,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=$0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ar,this.stencilZFail=ar,this.stencilZPass=ar,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Pr&&(n.blending=this.blending),this.side!==qi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Yu&&(n.blendSrc=this.blendSrc),this.blendDst!==Ku&&(n.blendDst=this.blendDst),this.blendEquation!==bs&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Sl&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==$0&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ar&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ar&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ar&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Mi=class extends Cs{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ut(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=zm,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Oe=new R,sl=new ct,vn=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=td,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=Gi,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)sl.fromBufferAttribute(this,e),sl.applyMatrix3(t),this.setXY(e,sl.x,sl.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Oe.fromBufferAttribute(this,e),Oe.applyMatrix3(t),this.setXYZ(e,Oe.x,Oe.y,Oe.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Oe.fromBufferAttribute(this,e),Oe.applyMatrix4(t),this.setXYZ(e,Oe.x,Oe.y,Oe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Oe.fromBufferAttribute(this,e),Oe.applyNormalMatrix(t),this.setXYZ(e,Oe.x,Oe.y,Oe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Oe.fromBufferAttribute(this,e),Oe.transformDirection(t),this.setXYZ(e,Oe.x,Oe.y,Oe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=yi(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ue(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=yi(e,this.array)),e}setX(t,e){return this.normalized&&(e=ue(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=yi(e,this.array)),e}setY(t,e){return this.normalized&&(e=ue(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=yi(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ue(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=yi(e,this.array)),e}setW(t,e){return this.normalized&&(e=ue(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array),s=ue(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array),s=ue(s,this.array),r=ue(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==td&&(t.usage=this.usage),t}};var Nl=class extends vn{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Fl=class extends vn{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var qe=class extends vn{constructor(t,e,n){super(new Float32Array(t),e,n)}};var Mv=0,On=new xe,Ou=new Nn,mr=new R,In=new wi,ba=new wi,Xe=new R,bn=class i extends Yi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Mv++}),this.uuid=xi(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(t1(t)?Fl:Nl)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new qt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return On.makeRotationFromQuaternion(t),this.applyMatrix4(On),this}rotateX(t){return On.makeRotationX(t),this.applyMatrix4(On),this}rotateY(t){return On.makeRotationY(t),this.applyMatrix4(On),this}rotateZ(t){return On.makeRotationZ(t),this.applyMatrix4(On),this}translate(t,e,n){return On.makeTranslation(t,e,n),this.applyMatrix4(On),this}scale(t,e,n){return On.makeScale(t,e,n),this.applyMatrix4(On),this}lookAt(t){return Ou.lookAt(t),Ou.updateMatrix(),this.applyMatrix4(Ou.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(mr).negate(),this.translate(mr.x,mr.y,mr.z),this}setFromPoints(t){let e=[];for(let n=0,s=t.length;n<s;n++){let r=t[n];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new qe(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new R(-1/0,-1/0,-1/0),new R(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];In.setFromBufferAttribute(r),this.morphTargetsRelative?(Xe.addVectors(this.boundingBox.min,In.min),this.boundingBox.expandByPoint(Xe),Xe.addVectors(this.boundingBox.max,In.max),this.boundingBox.expandByPoint(Xe)):(this.boundingBox.expandByPoint(In.min),this.boundingBox.expandByPoint(In.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new bi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new R,1/0);return}if(t){let n=this.boundingSphere.center;if(In.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];ba.setFromBufferAttribute(o),this.morphTargetsRelative?(Xe.addVectors(In.min,ba.min),In.expandByPoint(Xe),Xe.addVectors(In.max,ba.max),In.expandByPoint(Xe)):(In.expandByPoint(ba.min),In.expandByPoint(ba.max))}In.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Xe.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Xe));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Xe.fromBufferAttribute(o,c),l&&(mr.fromBufferAttribute(t,c),Xe.add(mr)),s=Math.max(s,n.distanceToSquared(Xe))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.array,s=e.position.array,r=e.normal.array,a=e.uv.array,o=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new vn(new Float32Array(4*o),4));let l=this.getAttribute("tangent").array,c=[],h=[];for(let S=0;S<o;S++)c[S]=new R,h[S]=new R;let u=new R,d=new R,f=new R,g=new ct,y=new ct,p=new ct,m=new R,x=new R;function _(S,H,Z){u.fromArray(s,S*3),d.fromArray(s,H*3),f.fromArray(s,Z*3),g.fromArray(a,S*2),y.fromArray(a,H*2),p.fromArray(a,Z*2),d.sub(u),f.sub(u),y.sub(g),p.sub(g);let tt=1/(y.x*p.y-p.x*y.y);isFinite(tt)&&(m.copy(d).multiplyScalar(p.y).addScaledVector(f,-y.y).multiplyScalar(tt),x.copy(f).multiplyScalar(y.x).addScaledVector(d,-p.x).multiplyScalar(tt),c[S].add(m),c[H].add(m),c[Z].add(m),h[S].add(x),h[H].add(x),h[Z].add(x))}let M=this.groups;M.length===0&&(M=[{start:0,count:n.length}]);for(let S=0,H=M.length;S<H;++S){let Z=M[S],tt=Z.start,I=Z.count;for(let N=tt,Y=tt+I;N<Y;N+=3)_(n[N+0],n[N+1],n[N+2])}let C=new R,E=new R,A=new R,W=new R;function v(S){A.fromArray(r,S*3),W.copy(A);let H=c[S];C.copy(H),C.sub(A.multiplyScalar(A.dot(H))).normalize(),E.crossVectors(W,H);let tt=E.dot(h[S])<0?-1:1;l[S*4]=C.x,l[S*4+1]=C.y,l[S*4+2]=C.z,l[S*4+3]=tt}for(let S=0,H=M.length;S<H;++S){let Z=M[S],tt=Z.start,I=Z.count;for(let N=tt,Y=tt+I;N<Y;N+=3)v(n[N+0]),v(n[N+1]),v(n[N+2])}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new vn(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new R,r=new R,a=new R,o=new R,l=new R,c=new R,h=new R,u=new R;if(t)for(let d=0,f=t.count;d<f;d+=3){let g=t.getX(d+0),y=t.getX(d+1),p=t.getX(d+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,y),a.fromBufferAttribute(e,p),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,p),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Xe.fromBufferAttribute(t,e),Xe.normalize(),t.setXYZ(e,Xe.x,Xe.y,Xe.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,g=0;for(let y=0,p=l.length;y<p;y++){o.isInterleavedBufferAttribute?f=l[y]*o.data.stride+o.offset:f=l[y]*h;for(let m=0;m<h;m++)d[g++]=c[f++]}return new vn(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},sm=new xe,xs=new Dl,rl=new bi,rm=new R,gr=new R,yr=new R,_r=new R,Nu=new R,al=new R,ol=new ct,ll=new ct,cl=new ct,am=new R,om=new R,lm=new R,hl=new R,ul=new R,jt=class extends Nn{constructor(t=new bn,e=new Mi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){al.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(Nu.fromBufferAttribute(u,t),a?al.addScaledVector(Nu,h):al.addScaledVector(Nu.sub(e),h))}e.add(al)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),rl.copy(n.boundingSphere),rl.applyMatrix4(r),xs.copy(t.ray).recast(t.near),!(rl.containsPoint(xs.origin)===!1&&(xs.intersectSphere(rl,rm)===null||xs.origin.distanceToSquared(rm)>(t.far-t.near)**2))&&(sm.copy(r).invert(),xs.copy(t.ray).applyMatrix4(sm),!(n.boundingBox!==null&&xs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,xs)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,y=d.length;g<y;g++){let p=d[g],m=a[p.materialIndex],x=Math.max(p.start,f.start),_=Math.min(o.count,Math.min(p.start+p.count,f.start+f.count));for(let M=x,C=_;M<C;M+=3){let E=o.getX(M),A=o.getX(M+1),W=o.getX(M+2);s=dl(this,m,t,n,c,h,u,E,A,W),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let g=Math.max(0,f.start),y=Math.min(o.count,f.start+f.count);for(let p=g,m=y;p<m;p+=3){let x=o.getX(p),_=o.getX(p+1),M=o.getX(p+2);s=dl(this,a,t,n,c,h,u,x,_,M),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,y=d.length;g<y;g++){let p=d[g],m=a[p.materialIndex],x=Math.max(p.start,f.start),_=Math.min(l.count,Math.min(p.start+p.count,f.start+f.count));for(let M=x,C=_;M<C;M+=3){let E=M,A=M+1,W=M+2;s=dl(this,m,t,n,c,h,u,E,A,W),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let g=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let p=g,m=y;p<m;p+=3){let x=p,_=p+1,M=p+2;s=dl(this,a,t,n,c,h,u,x,_,M),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}}};function Sv(i,t,e,n,s,r,a,o){let l;if(t.side===xn?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===qi,o),l===null)return null;ul.copy(o),ul.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(ul);return c<e.near||c>e.far?null:{distance:c,point:ul.clone(),object:i}}function dl(i,t,e,n,s,r,a,o,l,c){i.getVertexPosition(o,gr),i.getVertexPosition(l,yr),i.getVertexPosition(c,_r);let h=Sv(i,t,e,n,gr,yr,_r,hl);if(h){s&&(ol.fromBufferAttribute(s,o),ll.fromBufferAttribute(s,l),cl.fromBufferAttribute(s,c),h.uv=Ss.getInterpolation(hl,gr,yr,_r,ol,ll,cl,new ct)),r&&(ol.fromBufferAttribute(r,o),ll.fromBufferAttribute(r,l),cl.fromBufferAttribute(r,c),h.uv1=Ss.getInterpolation(hl,gr,yr,_r,ol,ll,cl,new ct),h.uv2=h.uv1),a&&(am.fromBufferAttribute(a,o),om.fromBufferAttribute(a,l),lm.fromBufferAttribute(a,c),h.normal=Ss.getInterpolation(hl,gr,yr,_r,am,om,lm,new R),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new R,materialIndex:0};Ss.getNormal(gr,yr,_r,u.normal),h.face=u}return h}var Da=class i extends bn{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;g("z","y","x",-1,-1,n,e,t,a,r,0),g("z","y","x",1,-1,n,e,-t,a,r,1),g("x","z","y",1,1,t,n,e,s,a,2),g("x","z","y",1,-1,t,n,-e,s,a,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new qe(c,3)),this.setAttribute("normal",new qe(h,3)),this.setAttribute("uv",new qe(u,2));function g(y,p,m,x,_,M,C,E,A,W,v){let S=M/A,H=C/W,Z=M/2,tt=C/2,I=E/2,N=A+1,Y=W+1,q=0,D=0,U=new R;for(let K=0;K<Y;K++){let Q=K*H-tt;for(let nt=0;nt<N;nt++){let B=nt*S-Z;U[y]=B*x,U[p]=Q*_,U[m]=I,c.push(U.x,U.y,U.z),U[y]=0,U[p]=0,U[m]=E>0?1:-1,h.push(U.x,U.y,U.z),u.push(nt/A),u.push(1-K/W),q+=1}}for(let K=0;K<W;K++)for(let Q=0;Q<A;Q++){let nt=d+Q+N*K,B=d+Q+N*(K+1),J=d+(Q+1)+N*(K+1),ht=d+(Q+1)+N*K;l.push(nt,B,ht),l.push(B,J,ht),D+=6}o.addGroup(f,D,v),f+=D,d+=q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Or(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function ln(i){let t={};for(let e=0;e<i.length;e++){let n=Or(i[e]);for(let s in n)t[s]=n[s]}return t}function Tv(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function n1(i){return i.getRenderTarget()===null?i.outputColorSpace:le.workingColorSpace}var Ev={clone:Or,merge:ln},Av=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Rv=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ce=class extends Cs{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Av,this.fragmentShader=Rv,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Or(t.uniforms),this.uniformsGroups=Tv(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},Bl=class extends Nn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new xe,this.projectionMatrix=new xe,this.projectionMatrixInverse=new xe,this.coordinateSystem=_i}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},cn=class extends Bl{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=nd*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(vu*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return nd*2*Math.atan(Math.tan(vu*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(vu*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},xr=-90,vr=1,ad=class extends Nn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new cn(xr,vr,t,e);s.layers=this.layers,this.add(s);let r=new cn(xr,vr,t,e);r.layers=this.layers,this.add(r);let a=new cn(xr,vr,t,e);a.layers=this.layers,this.add(a);let o=new cn(xr,vr,t,e);o.layers=this.layers,this.add(o);let l=new cn(xr,vr,t,e);l.layers=this.layers,this.add(l);let c=new cn(xr,vr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===_i)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Pl)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let y=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=y,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},Hl=class extends wn{constructor(t,e,n,s,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:Ur,super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},od=class extends vi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];e.encoding!==void 0&&(Ra("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),e.colorSpace=e.encoding===As?Ce:yn),this.texture=new Hl(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:gn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Da(5,5,5),r=new ce({name:"CubemapFromEquirect",uniforms:Or(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:xn,blending:$i});r.uniforms.tEquirect.value=e;let a=new jt(s,r),o=e.minFilter;return e.minFilter===Rs&&(e.minFilter=gn),new ad(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},Fu=new R,Cv=new R,Pv=new qt,Ln=class{constructor(t=new R(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Fu.subVectors(n,e).cross(Cv.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(Fu),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Pv.getNormalMatrix(t),s=this.coplanarPoint(Fu).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},vs=new bi,fl=new R,zl=class{constructor(t=new Ln,e=new Ln,n=new Ln,s=new Ln,r=new Ln,a=new Ln){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=_i){let n=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],u=s[6],d=s[7],f=s[8],g=s[9],y=s[10],p=s[11],m=s[12],x=s[13],_=s[14],M=s[15];if(n[0].setComponents(l-r,d-c,p-f,M-m).normalize(),n[1].setComponents(l+r,d+c,p+f,M+m).normalize(),n[2].setComponents(l+a,d+h,p+g,M+x).normalize(),n[3].setComponents(l-a,d-h,p-g,M-x).normalize(),n[4].setComponents(l-o,d-u,p-y,M-_).normalize(),e===_i)n[5].setComponents(l+o,d+u,p+y,M+_).normalize();else if(e===Pl)n[5].setComponents(o,u,y,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),vs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),vs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(vs)}intersectsSprite(t){return vs.center.set(0,0,0),vs.radius=.7071067811865476,vs.applyMatrix4(t.matrixWorld),this.intersectsSphere(vs)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(fl.x=s.normal.x>0?t.max.x:t.min.x,fl.y=s.normal.y>0?t.max.y:t.min.y,fl.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(fl)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function i1(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Iv(i,t){let e=t.isWebGL2,n=new WeakMap;function s(c,h){let u=c.array,d=c.usage,f=u.byteLength,g=i.createBuffer();i.bindBuffer(h,g),i.bufferData(h,u,d),c.onUploadCallback();let y;if(u instanceof Float32Array)y=i.FLOAT;else if(u instanceof Uint16Array)if(c.isFloat16BufferAttribute)if(e)y=i.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else y=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)y=i.SHORT;else if(u instanceof Uint32Array)y=i.UNSIGNED_INT;else if(u instanceof Int32Array)y=i.INT;else if(u instanceof Int8Array)y=i.BYTE;else if(u instanceof Uint8Array)y=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)y=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:g,type:y,bytesPerElement:u.BYTES_PER_ELEMENT,version:c.version,size:f}}function r(c,h,u){let d=h.array,f=h._updateRange,g=h.updateRanges;if(i.bindBuffer(u,c),f.count===-1&&g.length===0&&i.bufferSubData(u,0,d),g.length!==0){for(let y=0,p=g.length;y<p;y++){let m=g[y];e?i.bufferSubData(u,m.start*d.BYTES_PER_ELEMENT,d,m.start,m.count):i.bufferSubData(u,m.start*d.BYTES_PER_ELEMENT,d.subarray(m.start,m.start+m.count))}h.clearUpdateRanges()}f.count!==-1&&(e?i.bufferSubData(u,f.offset*d.BYTES_PER_ELEMENT,d,f.offset,f.count):i.bufferSubData(u,f.offset*d.BYTES_PER_ELEMENT,d.subarray(f.offset,f.offset+f.count)),f.count=-1),h.onUploadCallback()}function a(c){return c.isInterleavedBufferAttribute&&(c=c.data),n.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);let h=n.get(c);h&&(i.deleteBuffer(h.buffer),n.delete(c))}function l(c,h){if(c.isGLBufferAttribute){let d=n.get(c);(!d||d.version<c.version)&&n.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}c.isInterleavedBufferAttribute&&(c=c.data);let u=n.get(c);if(u===void 0)n.set(c,s(c,h));else if(u.version<c.version){if(u.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(u.buffer,c,h),u.version=c.version}}return{get:a,remove:o,update:l}}var Oa=class i extends bn{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=t/o,d=e/l,f=[],g=[],y=[],p=[];for(let m=0;m<h;m++){let x=m*d-a;for(let _=0;_<c;_++){let M=_*u-r;g.push(M,-x,0),y.push(0,0,1),p.push(_/o),p.push(1-m/l)}}for(let m=0;m<l;m++)for(let x=0;x<o;x++){let _=x+c*m,M=x+c*(m+1),C=x+1+c*(m+1),E=x+1+c*m;f.push(_,M,E),f.push(M,C,E)}this.setIndex(f),this.setAttribute("position",new qe(g,3)),this.setAttribute("normal",new qe(y,3)),this.setAttribute("uv",new qe(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},Lv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Uv=`#ifdef USE_ALPHAHASH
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
#endif`,kv=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Dv=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ov=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,Nv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Fv=`#ifdef USE_AOMAP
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
#endif`,Bv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Hv=`#ifdef USE_BATCHING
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
#endif`,zv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,Vv=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Gv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,$v=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Wv=`#ifdef USE_IRIDESCENCE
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
#endif`,Xv=`#ifdef USE_BUMPMAP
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
#endif`,qv=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Yv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Kv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Zv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Jv=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,jv=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Qv=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,t2=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,e2=`#define PI 3.141592653589793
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
} // validated`,n2=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,i2=`vec3 transformedNormal = objectNormal;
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
#endif`,s2=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,r2=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,a2=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,o2=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,l2="gl_FragColor = linearToOutputTexel( gl_FragColor );",c2=`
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
}`,h2=`#ifdef USE_ENVMAP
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
#endif`,u2=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,d2=`#ifdef USE_ENVMAP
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
#endif`,f2=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,p2=`#ifdef USE_ENVMAP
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
#endif`,m2=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,g2=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,y2=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,_2=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,x2=`#ifdef USE_GRADIENTMAP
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
}`,v2=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,w2=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,b2=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,M2=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,S2=`uniform bool receiveShadow;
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
#endif`,T2=`#ifdef USE_ENVMAP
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
#endif`,E2=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,A2=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,R2=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,C2=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,P2=`PhysicalMaterial material;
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
#endif`,I2=`struct PhysicalMaterial {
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
}`,L2=`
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
#endif`,U2=`#if defined( RE_IndirectDiffuse )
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
#endif`,k2=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,D2=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,O2=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,N2=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,F2=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,B2=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,H2=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,z2=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,V2=`#if defined( USE_POINTS_UV )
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
#endif`,G2=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,$2=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,W2=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,X2=`#ifdef USE_MORPHNORMALS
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
#endif`,q2=`#ifdef USE_MORPHTARGETS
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
#endif`,Y2=`#ifdef USE_MORPHTARGETS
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
#endif`,K2=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Z2=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,J2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,j2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Q2=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,tw=`#ifdef USE_NORMALMAP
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
#endif`,ew=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,nw=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,iw=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,sw=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,rw=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,aw=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,ow=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,lw=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,cw=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,hw=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,uw=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,dw=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,fw=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,pw=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,mw=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,gw=`float getShadowMask() {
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
}`,yw=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,_w=`#ifdef USE_SKINNING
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
#endif`,xw=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,vw=`#ifdef USE_SKINNING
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
#endif`,ww=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,bw=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Mw=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Sw=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Tw=`#ifdef USE_TRANSMISSION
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
#endif`,Ew=`#ifdef USE_TRANSMISSION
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
#endif`,Aw=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Rw=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Cw=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Pw=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Iw=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Lw=`uniform sampler2D t2D;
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
}`,Uw=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,kw=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Dw=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ow=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Nw=`#include <common>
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
}`,Fw=`#if DEPTH_PACKING == 3200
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
}`,Bw=`#define DISTANCE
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
}`,Hw=`#define DISTANCE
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
}`,zw=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Vw=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Gw=`uniform float scale;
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
}`,$w=`uniform vec3 diffuse;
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
}`,Ww=`#include <common>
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
}`,Xw=`uniform vec3 diffuse;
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
}`,qw=`#define LAMBERT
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
}`,Yw=`#define LAMBERT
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
}`,Kw=`#define MATCAP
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
}`,Zw=`#define MATCAP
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
}`,Jw=`#define NORMAL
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
}`,jw=`#define NORMAL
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
}`,Qw=`#define PHONG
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
}`,tb=`#define PHONG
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
}`,eb=`#define STANDARD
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
}`,nb=`#define STANDARD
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
}`,ib=`#define TOON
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
}`,sb=`#define TOON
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
}`,rb=`uniform float size;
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
}`,ab=`uniform vec3 diffuse;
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
}`,ob=`#include <common>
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
}`,lb=`uniform vec3 color;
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
}`,cb=`uniform float rotation;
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
}`,hb=`uniform vec3 diffuse;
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
}`,zt={alphahash_fragment:Lv,alphahash_pars_fragment:Uv,alphamap_fragment:kv,alphamap_pars_fragment:Dv,alphatest_fragment:Ov,alphatest_pars_fragment:Nv,aomap_fragment:Fv,aomap_pars_fragment:Bv,batching_pars_vertex:Hv,batching_vertex:zv,begin_vertex:Vv,beginnormal_vertex:Gv,bsdfs:$v,iridescence_fragment:Wv,bumpmap_pars_fragment:Xv,clipping_planes_fragment:qv,clipping_planes_pars_fragment:Yv,clipping_planes_pars_vertex:Kv,clipping_planes_vertex:Zv,color_fragment:Jv,color_pars_fragment:jv,color_pars_vertex:Qv,color_vertex:t2,common:e2,cube_uv_reflection_fragment:n2,defaultnormal_vertex:i2,displacementmap_pars_vertex:s2,displacementmap_vertex:r2,emissivemap_fragment:a2,emissivemap_pars_fragment:o2,colorspace_fragment:l2,colorspace_pars_fragment:c2,envmap_fragment:h2,envmap_common_pars_fragment:u2,envmap_pars_fragment:d2,envmap_pars_vertex:f2,envmap_physical_pars_fragment:T2,envmap_vertex:p2,fog_vertex:m2,fog_pars_vertex:g2,fog_fragment:y2,fog_pars_fragment:_2,gradientmap_pars_fragment:x2,lightmap_fragment:v2,lightmap_pars_fragment:w2,lights_lambert_fragment:b2,lights_lambert_pars_fragment:M2,lights_pars_begin:S2,lights_toon_fragment:E2,lights_toon_pars_fragment:A2,lights_phong_fragment:R2,lights_phong_pars_fragment:C2,lights_physical_fragment:P2,lights_physical_pars_fragment:I2,lights_fragment_begin:L2,lights_fragment_maps:U2,lights_fragment_end:k2,logdepthbuf_fragment:D2,logdepthbuf_pars_fragment:O2,logdepthbuf_pars_vertex:N2,logdepthbuf_vertex:F2,map_fragment:B2,map_pars_fragment:H2,map_particle_fragment:z2,map_particle_pars_fragment:V2,metalnessmap_fragment:G2,metalnessmap_pars_fragment:$2,morphcolor_vertex:W2,morphnormal_vertex:X2,morphtarget_pars_vertex:q2,morphtarget_vertex:Y2,normal_fragment_begin:K2,normal_fragment_maps:Z2,normal_pars_fragment:J2,normal_pars_vertex:j2,normal_vertex:Q2,normalmap_pars_fragment:tw,clearcoat_normal_fragment_begin:ew,clearcoat_normal_fragment_maps:nw,clearcoat_pars_fragment:iw,iridescence_pars_fragment:sw,opaque_fragment:rw,packing:aw,premultiplied_alpha_fragment:ow,project_vertex:lw,dithering_fragment:cw,dithering_pars_fragment:hw,roughnessmap_fragment:uw,roughnessmap_pars_fragment:dw,shadowmap_pars_fragment:fw,shadowmap_pars_vertex:pw,shadowmap_vertex:mw,shadowmask_pars_fragment:gw,skinbase_vertex:yw,skinning_pars_vertex:_w,skinning_vertex:xw,skinnormal_vertex:vw,specularmap_fragment:ww,specularmap_pars_fragment:bw,tonemapping_fragment:Mw,tonemapping_pars_fragment:Sw,transmission_fragment:Tw,transmission_pars_fragment:Ew,uv_pars_fragment:Aw,uv_pars_vertex:Rw,uv_vertex:Cw,worldpos_vertex:Pw,background_vert:Iw,background_frag:Lw,backgroundCube_vert:Uw,backgroundCube_frag:kw,cube_vert:Dw,cube_frag:Ow,depth_vert:Nw,depth_frag:Fw,distanceRGBA_vert:Bw,distanceRGBA_frag:Hw,equirect_vert:zw,equirect_frag:Vw,linedashed_vert:Gw,linedashed_frag:$w,meshbasic_vert:Ww,meshbasic_frag:Xw,meshlambert_vert:qw,meshlambert_frag:Yw,meshmatcap_vert:Kw,meshmatcap_frag:Zw,meshnormal_vert:Jw,meshnormal_frag:jw,meshphong_vert:Qw,meshphong_frag:tb,meshphysical_vert:eb,meshphysical_frag:nb,meshtoon_vert:ib,meshtoon_frag:sb,points_vert:rb,points_frag:ab,shadow_vert:ob,shadow_frag:lb,sprite_vert:cb,sprite_frag:hb},dt={common:{diffuse:{value:new Ut(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new qt},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new qt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new qt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new qt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new qt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new qt},normalScale:{value:new ct(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new qt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new qt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new qt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new qt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ut(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ut(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0},uvTransform:{value:new qt}},sprite:{diffuse:{value:new Ut(16777215)},opacity:{value:1},center:{value:new ct(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new qt},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0}}},ri={basic:{uniforms:ln([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.fog]),vertexShader:zt.meshbasic_vert,fragmentShader:zt.meshbasic_frag},lambert:{uniforms:ln([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,dt.lights,{emissive:{value:new Ut(0)}}]),vertexShader:zt.meshlambert_vert,fragmentShader:zt.meshlambert_frag},phong:{uniforms:ln([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,dt.lights,{emissive:{value:new Ut(0)},specular:{value:new Ut(1118481)},shininess:{value:30}}]),vertexShader:zt.meshphong_vert,fragmentShader:zt.meshphong_frag},standard:{uniforms:ln([dt.common,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.roughnessmap,dt.metalnessmap,dt.fog,dt.lights,{emissive:{value:new Ut(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:zt.meshphysical_vert,fragmentShader:zt.meshphysical_frag},toon:{uniforms:ln([dt.common,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.gradientmap,dt.fog,dt.lights,{emissive:{value:new Ut(0)}}]),vertexShader:zt.meshtoon_vert,fragmentShader:zt.meshtoon_frag},matcap:{uniforms:ln([dt.common,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,{matcap:{value:null}}]),vertexShader:zt.meshmatcap_vert,fragmentShader:zt.meshmatcap_frag},points:{uniforms:ln([dt.points,dt.fog]),vertexShader:zt.points_vert,fragmentShader:zt.points_frag},dashed:{uniforms:ln([dt.common,dt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:zt.linedashed_vert,fragmentShader:zt.linedashed_frag},depth:{uniforms:ln([dt.common,dt.displacementmap]),vertexShader:zt.depth_vert,fragmentShader:zt.depth_frag},normal:{uniforms:ln([dt.common,dt.bumpmap,dt.normalmap,dt.displacementmap,{opacity:{value:1}}]),vertexShader:zt.meshnormal_vert,fragmentShader:zt.meshnormal_frag},sprite:{uniforms:ln([dt.sprite,dt.fog]),vertexShader:zt.sprite_vert,fragmentShader:zt.sprite_frag},background:{uniforms:{uvTransform:{value:new qt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:zt.background_vert,fragmentShader:zt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:zt.backgroundCube_vert,fragmentShader:zt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:zt.cube_vert,fragmentShader:zt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:zt.equirect_vert,fragmentShader:zt.equirect_frag},distanceRGBA:{uniforms:ln([dt.common,dt.displacementmap,{referencePosition:{value:new R},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:zt.distanceRGBA_vert,fragmentShader:zt.distanceRGBA_frag},shadow:{uniforms:ln([dt.lights,dt.fog,{color:{value:new Ut(0)},opacity:{value:1}}]),vertexShader:zt.shadow_vert,fragmentShader:zt.shadow_frag}};ri.physical={uniforms:ln([ri.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new qt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new qt},clearcoatNormalScale:{value:new ct(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new qt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new qt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new qt},sheen:{value:0},sheenColor:{value:new Ut(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new qt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new qt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new qt},transmissionSamplerSize:{value:new ct},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new qt},attenuationDistance:{value:0},attenuationColor:{value:new Ut(0)},specularColor:{value:new Ut(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new qt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new qt},anisotropyVector:{value:new ct},anisotropyMap:{value:null},anisotropyMapTransform:{value:new qt}}]),vertexShader:zt.meshphysical_vert,fragmentShader:zt.meshphysical_frag};var pl={r:0,b:0,g:0};function ub(i,t,e,n,s,r,a){let o=new Ut(0),l=r===!0?0:1,c,h,u=null,d=0,f=null;function g(p,m){let x=!1,_=m.isScene===!0?m.background:null;_&&_.isTexture&&(_=(m.backgroundBlurriness>0?e:t).get(_)),_===null?y(o,l):_&&_.isColor&&(y(_,1),x=!0);let M=i.xr.getEnvironmentBlendMode();M==="additive"?n.buffers.color.setClear(0,0,0,1,a):M==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||x)&&i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil),_&&(_.isCubeTexture||_.mapping===Jl)?(h===void 0&&(h=new jt(new Da(1,1,1),new ce({name:"BackgroundCubeMaterial",uniforms:Or(ri.backgroundCube.uniforms),vertexShader:ri.backgroundCube.vertexShader,fragmentShader:ri.backgroundCube.fragmentShader,side:xn,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(C,E,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),h.material.uniforms.envMap.value=_,h.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=m.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,h.material.toneMapped=le.getTransfer(_.colorSpace)!==_e,(u!==_||d!==_.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=_,d=_.version,f=i.toneMapping),h.layers.enableAll(),p.unshift(h,h.geometry,h.material,0,0,null)):_&&_.isTexture&&(c===void 0&&(c=new jt(new Oa(2,2),new ce({name:"BackgroundMaterial",uniforms:Or(ri.background.uniforms),vertexShader:ri.background.vertexShader,fragmentShader:ri.background.fragmentShader,side:qi,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=_,c.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,c.material.toneMapped=le.getTransfer(_.colorSpace)!==_e,_.matrixAutoUpdate===!0&&_.updateMatrix(),c.material.uniforms.uvTransform.value.copy(_.matrix),(u!==_||d!==_.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,u=_,d=_.version,f=i.toneMapping),c.layers.enableAll(),p.unshift(c,c.geometry,c.material,0,0,null))}function y(p,m){p.getRGB(pl,n1(i)),n.buffers.color.setClear(pl.r,pl.g,pl.b,m,a)}return{getClearColor:function(){return o},setClearColor:function(p,m=1){o.set(p),l=m,y(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(p){l=p,y(o,l)},render:g}}function db(i,t,e,n){let s=i.getParameter(i.MAX_VERTEX_ATTRIBS),r=n.isWebGL2?null:t.get("OES_vertex_array_object"),a=n.isWebGL2||r!==null,o={},l=p(null),c=l,h=!1;function u(I,N,Y,q,D){let U=!1;if(a){let K=y(q,Y,N);c!==K&&(c=K,f(c.object)),U=m(I,q,Y,D),U&&x(I,q,Y,D)}else{let K=N.wireframe===!0;(c.geometry!==q.id||c.program!==Y.id||c.wireframe!==K)&&(c.geometry=q.id,c.program=Y.id,c.wireframe=K,U=!0)}D!==null&&e.update(D,i.ELEMENT_ARRAY_BUFFER),(U||h)&&(h=!1,W(I,N,Y,q),D!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(D).buffer))}function d(){return n.isWebGL2?i.createVertexArray():r.createVertexArrayOES()}function f(I){return n.isWebGL2?i.bindVertexArray(I):r.bindVertexArrayOES(I)}function g(I){return n.isWebGL2?i.deleteVertexArray(I):r.deleteVertexArrayOES(I)}function y(I,N,Y){let q=Y.wireframe===!0,D=o[I.id];D===void 0&&(D={},o[I.id]=D);let U=D[N.id];U===void 0&&(U={},D[N.id]=U);let K=U[q];return K===void 0&&(K=p(d()),U[q]=K),K}function p(I){let N=[],Y=[],q=[];for(let D=0;D<s;D++)N[D]=0,Y[D]=0,q[D]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:Y,attributeDivisors:q,object:I,attributes:{},index:null}}function m(I,N,Y,q){let D=c.attributes,U=N.attributes,K=0,Q=Y.getAttributes();for(let nt in Q)if(Q[nt].location>=0){let J=D[nt],ht=U[nt];if(ht===void 0&&(nt==="instanceMatrix"&&I.instanceMatrix&&(ht=I.instanceMatrix),nt==="instanceColor"&&I.instanceColor&&(ht=I.instanceColor)),J===void 0||J.attribute!==ht||ht&&J.data!==ht.data)return!0;K++}return c.attributesNum!==K||c.index!==q}function x(I,N,Y,q){let D={},U=N.attributes,K=0,Q=Y.getAttributes();for(let nt in Q)if(Q[nt].location>=0){let J=U[nt];J===void 0&&(nt==="instanceMatrix"&&I.instanceMatrix&&(J=I.instanceMatrix),nt==="instanceColor"&&I.instanceColor&&(J=I.instanceColor));let ht={};ht.attribute=J,J&&J.data&&(ht.data=J.data),D[nt]=ht,K++}c.attributes=D,c.attributesNum=K,c.index=q}function _(){let I=c.newAttributes;for(let N=0,Y=I.length;N<Y;N++)I[N]=0}function M(I){C(I,0)}function C(I,N){let Y=c.newAttributes,q=c.enabledAttributes,D=c.attributeDivisors;Y[I]=1,q[I]===0&&(i.enableVertexAttribArray(I),q[I]=1),D[I]!==N&&((n.isWebGL2?i:t.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](I,N),D[I]=N)}function E(){let I=c.newAttributes,N=c.enabledAttributes;for(let Y=0,q=N.length;Y<q;Y++)N[Y]!==I[Y]&&(i.disableVertexAttribArray(Y),N[Y]=0)}function A(I,N,Y,q,D,U,K){K===!0?i.vertexAttribIPointer(I,N,Y,D,U):i.vertexAttribPointer(I,N,Y,q,D,U)}function W(I,N,Y,q){if(n.isWebGL2===!1&&(I.isInstancedMesh||q.isInstancedBufferGeometry)&&t.get("ANGLE_instanced_arrays")===null)return;_();let D=q.attributes,U=Y.getAttributes(),K=N.defaultAttributeValues;for(let Q in U){let nt=U[Q];if(nt.location>=0){let B=D[Q];if(B===void 0&&(Q==="instanceMatrix"&&I.instanceMatrix&&(B=I.instanceMatrix),Q==="instanceColor"&&I.instanceColor&&(B=I.instanceColor)),B!==void 0){let J=B.normalized,ht=B.itemSize,yt=e.get(B);if(yt===void 0)continue;let ft=yt.buffer,L=yt.type,j=yt.bytesPerElement,lt=n.isWebGL2===!0&&(L===i.INT||L===i.UNSIGNED_INT||B.gpuType===Gm);if(B.isInterleavedBufferAttribute){let Mt=B.data,F=Mt.stride,Fe=B.offset;if(Mt.isInstancedInterleavedBuffer){for(let Rt=0;Rt<nt.locationSize;Rt++)C(nt.location+Rt,Mt.meshPerAttribute);I.isInstancedMesh!==!0&&q._maxInstanceCount===void 0&&(q._maxInstanceCount=Mt.meshPerAttribute*Mt.count)}else for(let Rt=0;Rt<nt.locationSize;Rt++)M(nt.location+Rt);i.bindBuffer(i.ARRAY_BUFFER,ft);for(let Rt=0;Rt<nt.locationSize;Rt++)A(nt.location+Rt,ht/nt.locationSize,L,J,F*j,(Fe+ht/nt.locationSize*Rt)*j,lt)}else{if(B.isInstancedBufferAttribute){for(let Mt=0;Mt<nt.locationSize;Mt++)C(nt.location+Mt,B.meshPerAttribute);I.isInstancedMesh!==!0&&q._maxInstanceCount===void 0&&(q._maxInstanceCount=B.meshPerAttribute*B.count)}else for(let Mt=0;Mt<nt.locationSize;Mt++)M(nt.location+Mt);i.bindBuffer(i.ARRAY_BUFFER,ft);for(let Mt=0;Mt<nt.locationSize;Mt++)A(nt.location+Mt,ht/nt.locationSize,L,J,ht*j,ht/nt.locationSize*Mt*j,lt)}}else if(K!==void 0){let J=K[Q];if(J!==void 0)switch(J.length){case 2:i.vertexAttrib2fv(nt.location,J);break;case 3:i.vertexAttrib3fv(nt.location,J);break;case 4:i.vertexAttrib4fv(nt.location,J);break;default:i.vertexAttrib1fv(nt.location,J)}}}}E()}function v(){Z();for(let I in o){let N=o[I];for(let Y in N){let q=N[Y];for(let D in q)g(q[D].object),delete q[D];delete N[Y]}delete o[I]}}function S(I){if(o[I.id]===void 0)return;let N=o[I.id];for(let Y in N){let q=N[Y];for(let D in q)g(q[D].object),delete q[D];delete N[Y]}delete o[I.id]}function H(I){for(let N in o){let Y=o[N];if(Y[I.id]===void 0)continue;let q=Y[I.id];for(let D in q)g(q[D].object),delete q[D];delete Y[I.id]}}function Z(){tt(),h=!0,c!==l&&(c=l,f(c.object))}function tt(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:u,reset:Z,resetDefaultState:tt,dispose:v,releaseStatesOfGeometry:S,releaseStatesOfProgram:H,initAttributes:_,enableAttribute:M,disableUnusedAttributes:E}}function fb(i,t,e,n){let s=n.isWebGL2,r;function a(h){r=h}function o(h,u){i.drawArrays(r,h,u),e.update(u,r,1)}function l(h,u,d){if(d===0)return;let f,g;if(s)f=i,g="drawArraysInstanced";else if(f=t.get("ANGLE_instanced_arrays"),g="drawArraysInstancedANGLE",f===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}f[g](r,h,u,d),e.update(u,r,d)}function c(h,u,d){if(d===0)return;let f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<d;g++)this.render(h[g],u[g]);else{f.multiDrawArraysWEBGL(r,h,0,u,0,d);let g=0;for(let y=0;y<d;y++)g+=u[y];e.update(g,r,1)}}this.setMode=a,this.render=o,this.renderInstances=l,this.renderMultiDraw=c}function pb(i,t,e){let n;function s(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let A=t.get("EXT_texture_filter_anisotropic");n=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let a=typeof WebGL2RenderingContext<"u"&&i.constructor.name==="WebGL2RenderingContext",o=e.precision!==void 0?e.precision:"highp",l=r(o);l!==o&&(console.warn("THREE.WebGLRenderer:",o,"not supported, using",l,"instead."),o=l);let c=a||t.has("WEBGL_draw_buffers"),h=e.logarithmicDepthBuffer===!0,u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),d=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),y=i.getParameter(i.MAX_VERTEX_ATTRIBS),p=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),m=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),_=d>0,M=a||t.has("OES_texture_float"),C=_&&M,E=a?i.getParameter(i.MAX_SAMPLES):0;return{isWebGL2:a,drawBuffers:c,getMaxAnisotropy:s,getMaxPrecision:r,precision:o,logarithmicDepthBuffer:h,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:g,maxAttributes:y,maxVertexUniforms:p,maxVaryings:m,maxFragmentUniforms:x,vertexTextures:_,floatFragmentTextures:M,floatVertexTextures:C,maxSamples:E}}function mb(i){let t=this,e=null,n=0,s=!1,r=!1,a=new Ln,o=new qt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let g=u.clippingPlanes,y=u.clipIntersection,p=u.clipShadows,m=i.get(u);if(!s||g===null||g.length===0||r&&!p)r?h(null):c();else{let x=r?0:n,_=x*4,M=m.clippingState||null;l.value=M,M=h(g,d,_,f);for(let C=0;C!==_;++C)M[C]=e[C];m.clippingState=M,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,g){let y=u!==null?u.length:0,p=null;if(y!==0){if(p=l.value,g!==!0||p===null){let m=f+y*4,x=d.matrixWorldInverse;o.getNormalMatrix(x),(p===null||p.length<m)&&(p=new Float32Array(m));for(let _=0,M=f;_!==y;++_,M+=4)a.copy(u[_]).applyMatrix4(x,o),a.normal.toArray(p,M),p[M+3]=a.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,p}}function gb(i){let t=new WeakMap;function e(a,o){return o===Zu?a.mapping=Ur:o===Ju&&(a.mapping=kr),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===Zu||o===Ju)if(t.has(a)){let l=t.get(a).texture;return e(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new od(l.height/2);return c.fromEquirectangularTexture(i,a),t.set(a,c),a.addEventListener("dispose",s),e(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var ld=class extends Bl{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Ar=4,cm=[.125,.215,.35,.446,.526,.582],Ms=20,Bu=new ld,hm=new Ut,Hu=null,zu=0,Vu=0,ws=(1+Math.sqrt(5))/2,wr=1/ws,um=[new R(1,1,1),new R(-1,1,1),new R(1,1,-1),new R(-1,1,-1),new R(0,ws,wr),new R(0,ws,-wr),new R(wr,0,ws),new R(-wr,0,ws),new R(ws,wr,0),new R(-ws,wr,0)],Vl=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){Hu=this._renderer.getRenderTarget(),zu=this._renderer.getActiveCubeFace(),Vu=this._renderer.getActiveMipmapLevel(),this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=pm(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=fm(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Hu,zu,Vu),t.scissorTest=!1,ml(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Ur||t.mapping===kr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Hu=this._renderer.getRenderTarget(),zu=this._renderer.getActiveCubeFace(),Vu=this._renderer.getActiveMipmapLevel();let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:gn,minFilter:gn,generateMipmaps:!1,type:Ua,format:qn,colorSpace:Pe,depthBuffer:!1},s=dm(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=dm(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=yb(r)),this._blurMaterial=_b(r,t,e)}return s}_compileMaterial(t){let e=new jt(this._lodPlanes[0],t);this._renderer.compile(e,Bu)}_sceneToCubeUV(t,e,n,s){let o=new cn(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(hm),h.toneMapping=Wi,h.autoClear=!1;let f=new Mi({name:"PMREM.Background",side:xn,depthWrite:!1,depthTest:!1}),g=new jt(new Da,f),y=!1,p=t.background;p?p.isColor&&(f.color.copy(p),t.background=null,y=!0):(f.color.copy(hm),y=!0);for(let m=0;m<6;m++){let x=m%3;x===0?(o.up.set(0,l[m],0),o.lookAt(c[m],0,0)):x===1?(o.up.set(0,0,l[m]),o.lookAt(0,c[m],0)):(o.up.set(0,l[m],0),o.lookAt(0,0,c[m]));let _=this._cubeSize;ml(s,x*_,m>2?_:0,_,_),h.setRenderTarget(s),y&&h.render(g,o),h.render(t,o)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=d,h.autoClear=u,t.background=p}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===Ur||t.mapping===kr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=pm()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=fm());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new jt(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;ml(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,Bu)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){let r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=um[(s-1)%um.length];this._blur(t,s-1,s,r,a)}e.autoClear=n}_blur(t,e,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new jt(this._lodPlanes[s],c),d=c.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Ms-1),y=r/g,p=isFinite(r)?1+Math.floor(h*y):Ms;p>Ms&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${Ms}`);let m=[],x=0;for(let A=0;A<Ms;++A){let W=A/y,v=Math.exp(-W*W/2);m.push(v),A===0?x+=v:A<p&&(x+=2*v)}for(let A=0;A<m.length;A++)m[A]=m[A]/x;d.envMap.value=t.texture,d.samples.value=p,d.weights.value=m,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:_}=this;d.dTheta.value=g,d.mipInt.value=_-n;let M=this._sizeLods[s],C=3*M*(s>_-Ar?s-_+Ar:0),E=4*(this._cubeSize-M);ml(e,C,E,3*M,2*M),l.setRenderTarget(e),l.render(u,Bu)}};function yb(i){let t=[],e=[],n=[],s=i,r=i-Ar+1+cm.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>i-Ar?l=cm[a-i+Ar-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,y=3,p=2,m=1,x=new Float32Array(y*g*f),_=new Float32Array(p*g*f),M=new Float32Array(m*g*f);for(let E=0;E<f;E++){let A=E%3*2/3-1,W=E>2?0:-1,v=[A,W,0,A+2/3,W,0,A+2/3,W+1,0,A,W,0,A+2/3,W+1,0,A,W+1,0];x.set(v,y*g*E),_.set(d,p*g*E);let S=[E,E,E,E,E,E];M.set(S,m*g*E)}let C=new bn;C.setAttribute("position",new vn(x,y)),C.setAttribute("uv",new vn(_,p)),C.setAttribute("faceIndex",new vn(M,m)),t.push(C),s>Ar&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function dm(i,t,e){let n=new vi(i,t,e);return n.texture.mapping=Jl,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ml(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function _b(i,t,e){let n=new Float32Array(Ms),s=new R(0,1,0);return new ce({name:"SphericalGaussianBlur",defines:{n:Ms,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Gd(),fragmentShader:`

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
		`,blending:$i,depthTest:!1,depthWrite:!1})}function fm(){return new ce({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Gd(),fragmentShader:`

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
		`,blending:$i,depthTest:!1,depthWrite:!1})}function pm(){return new ce({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Gd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:$i,depthTest:!1,depthWrite:!1})}function Gd(){return`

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
	`}function xb(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===Zu||l===Ju,h=l===Ur||l===kr;if(c||h)if(o.isRenderTargetTexture&&o.needsPMREMUpdate===!0){o.needsPMREMUpdate=!1;let u=t.get(o);return e===null&&(e=new Vl(i)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),t.set(o,u),u.texture}else{if(t.has(o))return t.get(o).texture;{let u=o.image;if(c&&u&&u.height>0||h&&u&&s(u)){e===null&&(e=new Vl(i));let d=c?e.fromEquirectangular(o):e.fromCubemap(o);return t.set(o,d),o.addEventListener("dispose",r),d.texture}else return null}}}return o}function s(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function vb(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(n){n.isWebGL2?(e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance")):(e("WEBGL_depth_texture"),e("OES_texture_float"),e("OES_texture_half_float"),e("OES_texture_half_float_linear"),e("OES_standard_derivatives"),e("OES_element_index_uint"),e("OES_vertex_array_object"),e("ANGLE_instanced_arrays")),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture")},get:function(n){let s=e(n);return s===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function wb(i,t,e,n){let s={},r=new WeakMap;function a(u){let d=u.target;d.index!==null&&t.remove(d.index);for(let g in d.attributes)t.remove(d.attributes[g]);for(let g in d.morphAttributes){let y=d.morphAttributes[g];for(let p=0,m=y.length;p<m;p++)t.remove(y[p])}d.removeEventListener("dispose",a),delete s[d.id];let f=r.get(d);f&&(t.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function o(u,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,e.memory.geometries++),d}function l(u){let d=u.attributes;for(let g in d)t.update(d[g],i.ARRAY_BUFFER);let f=u.morphAttributes;for(let g in f){let y=f[g];for(let p=0,m=y.length;p<m;p++)t.update(y[p],i.ARRAY_BUFFER)}}function c(u){let d=[],f=u.index,g=u.attributes.position,y=0;if(f!==null){let x=f.array;y=f.version;for(let _=0,M=x.length;_<M;_+=3){let C=x[_+0],E=x[_+1],A=x[_+2];d.push(C,E,E,A,A,C)}}else if(g!==void 0){let x=g.array;y=g.version;for(let _=0,M=x.length/3-1;_<M;_+=3){let C=_+0,E=_+1,A=_+2;d.push(C,E,E,A,A,C)}}else return;let p=new(t1(d)?Fl:Nl)(d,1);p.version=y;let m=r.get(u);m&&t.remove(m),r.set(u,p)}function h(u){let d=r.get(u);if(d){let f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function bb(i,t,e,n){let s=n.isWebGL2,r;function a(f){r=f}let o,l;function c(f){o=f.type,l=f.bytesPerElement}function h(f,g){i.drawElements(r,g,o,f*l),e.update(g,r,1)}function u(f,g,y){if(y===0)return;let p,m;if(s)p=i,m="drawElementsInstanced";else if(p=t.get("ANGLE_instanced_arrays"),m="drawElementsInstancedANGLE",p===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}p[m](r,g,o,f*l,y),e.update(g,r,y)}function d(f,g,y){if(y===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<y;m++)this.render(f[m]/l,g[m]);else{p.multiDrawElementsWEBGL(r,g,0,o,f,0,y);let m=0;for(let x=0;x<y;x++)m+=g[x];e.update(m,r,1)}}this.setMode=a,this.setIndex=c,this.render=h,this.renderInstances=u,this.renderMultiDraw=d}function Mb(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Sb(i,t){return i[0]-t[0]}function Tb(i,t){return Math.abs(t[1])-Math.abs(i[1])}function Eb(i,t,e){let n={},s=new Float32Array(8),r=new WeakMap,a=new ee,o=[];for(let c=0;c<8;c++)o[c]=[c,0];function l(c,h,u){let d=c.morphTargetInfluences;if(t.isWebGL2===!0){let f=h.morphAttributes.position||h.morphAttributes.normal||h.morphAttributes.color,g=f!==void 0?f.length:0,y=r.get(h);if(y===void 0||y.count!==g){let I=function(){Z.dispose(),r.delete(h),h.removeEventListener("dispose",I)};y!==void 0&&y.texture.dispose();let x=h.morphAttributes.position!==void 0,_=h.morphAttributes.normal!==void 0,M=h.morphAttributes.color!==void 0,C=h.morphAttributes.position||[],E=h.morphAttributes.normal||[],A=h.morphAttributes.color||[],W=0;x===!0&&(W=1),_===!0&&(W=2),M===!0&&(W=3);let v=h.attributes.position.count*W,S=1;v>t.maxTextureSize&&(S=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let H=new Float32Array(v*S*4*g),Z=new kl(H,v,S,g);Z.type=Gi,Z.needsUpdate=!0;let tt=W*4;for(let N=0;N<g;N++){let Y=C[N],q=E[N],D=A[N],U=v*S*4*N;for(let K=0;K<Y.count;K++){let Q=K*tt;x===!0&&(a.fromBufferAttribute(Y,K),H[U+Q+0]=a.x,H[U+Q+1]=a.y,H[U+Q+2]=a.z,H[U+Q+3]=0),_===!0&&(a.fromBufferAttribute(q,K),H[U+Q+4]=a.x,H[U+Q+5]=a.y,H[U+Q+6]=a.z,H[U+Q+7]=0),M===!0&&(a.fromBufferAttribute(D,K),H[U+Q+8]=a.x,H[U+Q+9]=a.y,H[U+Q+10]=a.z,H[U+Q+11]=D.itemSize===4?a.w:1)}}y={count:g,texture:Z,size:new ct(v,S)},r.set(h,y),h.addEventListener("dispose",I)}let p=0;for(let x=0;x<d.length;x++)p+=d[x];let m=h.morphTargetsRelative?1:1-p;u.getUniforms().setValue(i,"morphTargetBaseInfluence",m),u.getUniforms().setValue(i,"morphTargetInfluences",d),u.getUniforms().setValue(i,"morphTargetsTexture",y.texture,e),u.getUniforms().setValue(i,"morphTargetsTextureSize",y.size)}else{let f=d===void 0?0:d.length,g=n[h.id];if(g===void 0||g.length!==f){g=[];for(let _=0;_<f;_++)g[_]=[_,0];n[h.id]=g}for(let _=0;_<f;_++){let M=g[_];M[0]=_,M[1]=d[_]}g.sort(Tb);for(let _=0;_<8;_++)_<f&&g[_][1]?(o[_][0]=g[_][0],o[_][1]=g[_][1]):(o[_][0]=Number.MAX_SAFE_INTEGER,o[_][1]=0);o.sort(Sb);let y=h.morphAttributes.position,p=h.morphAttributes.normal,m=0;for(let _=0;_<8;_++){let M=o[_],C=M[0],E=M[1];C!==Number.MAX_SAFE_INTEGER&&E?(y&&h.getAttribute("morphTarget"+_)!==y[C]&&h.setAttribute("morphTarget"+_,y[C]),p&&h.getAttribute("morphNormal"+_)!==p[C]&&h.setAttribute("morphNormal"+_,p[C]),s[_]=E,m+=E):(y&&h.hasAttribute("morphTarget"+_)===!0&&h.deleteAttribute("morphTarget"+_),p&&h.hasAttribute("morphNormal"+_)===!0&&h.deleteAttribute("morphNormal"+_),s[_]=0)}let x=h.morphTargetsRelative?1:1-m;u.getUniforms().setValue(i,"morphTargetBaseInfluence",x),u.getUniforms().setValue(i,"morphTargetInfluences",s)}}return{update:l}}function Ab(i,t,e,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=t.get(l,h);if(s.get(u)!==c&&(t.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return u}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}var Gl=class extends wn{constructor(t,e,n,s,r,a,o,l,c,h){if(h=h!==void 0?h:Es,h!==Es&&h!==Dr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Es&&(n=Vi),n===void 0&&h===Dr&&(n=Ts),super(null,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:Ze,this.minFilter=l!==void 0?l:Ze,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},s1=new wn,r1=new Gl(1,1);r1.compareFunction=Qm;var a1=new kl,o1=new rd,l1=new Hl,mm=[],gm=[],ym=new Float32Array(16),_m=new Float32Array(9),xm=new Float32Array(4);function Vr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=mm[s];if(r===void 0&&(r=new Float32Array(s),mm[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function ze(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Ve(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Ql(i,t){let e=gm[t];e===void 0&&(e=new Int32Array(t),gm[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function Rb(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Cb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ze(e,t))return;i.uniform2fv(this.addr,t),Ve(e,t)}}function Pb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ze(e,t))return;i.uniform3fv(this.addr,t),Ve(e,t)}}function Ib(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ze(e,t))return;i.uniform4fv(this.addr,t),Ve(e,t)}}function Lb(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ze(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Ve(e,t)}else{if(ze(e,n))return;xm.set(n),i.uniformMatrix2fv(this.addr,!1,xm),Ve(e,n)}}function Ub(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ze(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Ve(e,t)}else{if(ze(e,n))return;_m.set(n),i.uniformMatrix3fv(this.addr,!1,_m),Ve(e,n)}}function kb(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ze(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Ve(e,t)}else{if(ze(e,n))return;ym.set(n),i.uniformMatrix4fv(this.addr,!1,ym),Ve(e,n)}}function Db(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Ob(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ze(e,t))return;i.uniform2iv(this.addr,t),Ve(e,t)}}function Nb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ze(e,t))return;i.uniform3iv(this.addr,t),Ve(e,t)}}function Fb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ze(e,t))return;i.uniform4iv(this.addr,t),Ve(e,t)}}function Bb(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Hb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ze(e,t))return;i.uniform2uiv(this.addr,t),Ve(e,t)}}function zb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ze(e,t))return;i.uniform3uiv(this.addr,t),Ve(e,t)}}function Vb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ze(e,t))return;i.uniform4uiv(this.addr,t),Ve(e,t)}}function Gb(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r=this.type===i.SAMPLER_2D_SHADOW?r1:s1;e.setTexture2D(t||r,s)}function $b(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||o1,s)}function Wb(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||l1,s)}function Xb(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||a1,s)}function qb(i){switch(i){case 5126:return Rb;case 35664:return Cb;case 35665:return Pb;case 35666:return Ib;case 35674:return Lb;case 35675:return Ub;case 35676:return kb;case 5124:case 35670:return Db;case 35667:case 35671:return Ob;case 35668:case 35672:return Nb;case 35669:case 35673:return Fb;case 5125:return Bb;case 36294:return Hb;case 36295:return zb;case 36296:return Vb;case 35678:case 36198:case 36298:case 36306:case 35682:return Gb;case 35679:case 36299:case 36307:return $b;case 35680:case 36300:case 36308:case 36293:return Wb;case 36289:case 36303:case 36311:case 36292:return Xb}}function Yb(i,t){i.uniform1fv(this.addr,t)}function Kb(i,t){let e=Vr(t,this.size,2);i.uniform2fv(this.addr,e)}function Zb(i,t){let e=Vr(t,this.size,3);i.uniform3fv(this.addr,e)}function Jb(i,t){let e=Vr(t,this.size,4);i.uniform4fv(this.addr,e)}function jb(i,t){let e=Vr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Qb(i,t){let e=Vr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function tM(i,t){let e=Vr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function eM(i,t){i.uniform1iv(this.addr,t)}function nM(i,t){i.uniform2iv(this.addr,t)}function iM(i,t){i.uniform3iv(this.addr,t)}function sM(i,t){i.uniform4iv(this.addr,t)}function rM(i,t){i.uniform1uiv(this.addr,t)}function aM(i,t){i.uniform2uiv(this.addr,t)}function oM(i,t){i.uniform3uiv(this.addr,t)}function lM(i,t){i.uniform4uiv(this.addr,t)}function cM(i,t,e){let n=this.cache,s=t.length,r=Ql(e,s);ze(n,r)||(i.uniform1iv(this.addr,r),Ve(n,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||s1,r[a])}function hM(i,t,e){let n=this.cache,s=t.length,r=Ql(e,s);ze(n,r)||(i.uniform1iv(this.addr,r),Ve(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||o1,r[a])}function uM(i,t,e){let n=this.cache,s=t.length,r=Ql(e,s);ze(n,r)||(i.uniform1iv(this.addr,r),Ve(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||l1,r[a])}function dM(i,t,e){let n=this.cache,s=t.length,r=Ql(e,s);ze(n,r)||(i.uniform1iv(this.addr,r),Ve(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||a1,r[a])}function fM(i){switch(i){case 5126:return Yb;case 35664:return Kb;case 35665:return Zb;case 35666:return Jb;case 35674:return jb;case 35675:return Qb;case 35676:return tM;case 5124:case 35670:return eM;case 35667:case 35671:return nM;case 35668:case 35672:return iM;case 35669:case 35673:return sM;case 5125:return rM;case 36294:return aM;case 36295:return oM;case 36296:return lM;case 35678:case 36198:case 36298:case 36306:case 35682:return cM;case 35679:case 36299:case 36307:return hM;case 35680:case 36300:case 36308:case 36293:return uM;case 36289:case 36303:case 36311:case 36292:return dM}}var cd=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=qb(e.type)}},hd=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=fM(e.type)}},ud=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},Gu=/(\w+)(\])?(\[|\.)?/g;function vm(i,t){i.seq.push(t),i.map[t.id]=t}function pM(i,t,e){let n=i.name,s=n.length;for(Gu.lastIndex=0;;){let r=Gu.exec(n),a=Gu.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){vm(e,c===void 0?new cd(o,i,t):new hd(o,i,t));break}else{let u=e.map[o];u===void 0&&(u=new ud(o),vm(e,u)),e=u}}}var Lr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);pM(r,a,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function wm(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var mM=37297,gM=0;function yM(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}function _M(i){let t=le.getPrimaries(le.workingColorSpace),e=le.getPrimaries(i),n;switch(t===e?n="":t===Cl&&e===Rl?n="LinearDisplayP3ToLinearSRGB":t===Rl&&e===Cl&&(n="LinearSRGBToLinearDisplayP3"),i){case Pe:case jl:return[n,"LinearTransferOETF"];case Ce:case Vd:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",i),[n,"LinearTransferOETF"]}}function bm(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+yM(i.getShaderSource(t),a)}else return s}function xM(i,t){let e=_M(t);return`vec4 ${i}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function vM(i,t){let e;switch(t){case Nx:e="Linear";break;case Fx:e="Reinhard";break;case Bx:e="OptimizedCineon";break;case Hx:e="ACESFilmic";break;case Vx:e="AgX";break;case zx:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function wM(i){return[i.extensionDerivatives||i.envMapCubeUVHeight||i.bumpMap||i.normalMapTangentSpace||i.clearcoatNormalMap||i.flatShading||i.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(i.extensionFragDepth||i.logarithmicDepthBuffer)&&i.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",i.extensionDrawBuffers&&i.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(i.extensionShaderTextureLOD||i.envMap||i.transmission)&&i.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Rr).join(`
`)}function bM(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(Rr).join(`
`)}function MM(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function SM(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Rr(i){return i!==""}function Mm(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Sm(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var TM=/^[ \t]*#include +<([\w\d./]+)>/gm;function dd(i){return i.replace(TM,AM)}var EM=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function AM(i,t){let e=zt[t];if(e===void 0){let n=EM.get(t);if(n!==void 0)e=zt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return dd(e)}var RM=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Tm(i){return i.replace(RM,CM)}function CM(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Em(i){let t="precision "+i.precision+` float;
precision `+i.precision+" int;";return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function PM(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Hm?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===ux?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===gi&&(t="SHADOWMAP_TYPE_VSM"),t}function IM(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ur:case kr:t="ENVMAP_TYPE_CUBE";break;case Jl:t="ENVMAP_TYPE_CUBE_UV";break}return t}function LM(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case kr:t="ENVMAP_MODE_REFRACTION";break}return t}function UM(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case zm:t="ENVMAP_BLENDING_MULTIPLY";break;case Dx:t="ENVMAP_BLENDING_MIX";break;case Ox:t="ENVMAP_BLENDING_ADD";break}return t}function kM(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function DM(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=PM(e),c=IM(e),h=LM(e),u=UM(e),d=kM(e),f=e.isWebGL2?"":wM(e),g=bM(e),y=MM(r),p=s.createProgram(),m,x,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y].filter(Rr).join(`
`),m.length>0&&(m+=`
`),x=[f,"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y].filter(Rr).join(`
`),x.length>0&&(x+=`
`)):(m=[Em(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors&&e.isWebGL2?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Rr).join(`
`),x=[f,Em(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Wi?"#define TONE_MAPPING":"",e.toneMapping!==Wi?zt.tonemapping_pars_fragment:"",e.toneMapping!==Wi?vM("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",zt.colorspace_pars_fragment,xM("linearToOutputTexel",e.outputColorSpace),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Rr).join(`
`)),a=dd(a),a=Mm(a,e),a=Sm(a,e),o=dd(o),o=Mm(o,e),o=Sm(o,e),a=Tm(a),o=Tm(o),e.isWebGL2&&e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,m=[g,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,x=["precision mediump sampler2DArray;","#define varying in",e.glslVersion===W0?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===W0?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);let M=_+m+a,C=_+x+o,E=wm(s,s.VERTEX_SHADER,M),A=wm(s,s.FRAGMENT_SHADER,C);s.attachShader(p,E),s.attachShader(p,A),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function W(Z){if(i.debug.checkShaderErrors){let tt=s.getProgramInfoLog(p).trim(),I=s.getShaderInfoLog(E).trim(),N=s.getShaderInfoLog(A).trim(),Y=!0,q=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(Y=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,E,A);else{let D=bm(s,E,"vertex"),U=bm(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Program Info Log: `+tt+`
`+D+`
`+U)}else tt!==""?console.warn("THREE.WebGLProgram: Program Info Log:",tt):(I===""||N==="")&&(q=!1);q&&(Z.diagnostics={runnable:Y,programLog:tt,vertexShader:{log:I,prefix:m},fragmentShader:{log:N,prefix:x}})}s.deleteShader(E),s.deleteShader(A),v=new Lr(s,p),S=SM(s,p)}let v;this.getUniforms=function(){return v===void 0&&W(this),v};let S;this.getAttributes=function(){return S===void 0&&W(this),S};let H=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return H===!1&&(H=s.getProgramParameter(p,mM)),H},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=gM++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=E,this.fragmentShader=A,this}var OM=0,fd=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new pd(t),e.set(t,n)),n}},pd=class{constructor(t){this.id=OM++,this.code=t,this.usedTimes=0}};function NM(i,t,e,n,s,r,a){let o=new ka,l=new fd,c=[],h=s.isWebGL2,u=s.logarithmicDepthBuffer,d=s.vertexTextures,f=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(v){return v===0?"uv":`uv${v}`}function p(v,S,H,Z,tt){let I=Z.fog,N=tt.geometry,Y=v.isMeshStandardMaterial?Z.environment:null,q=(v.isMeshStandardMaterial?e:t).get(v.envMap||Y),D=q&&q.mapping===Jl?q.image.height:null,U=g[v.type];v.precision!==null&&(f=s.getMaxPrecision(v.precision),f!==v.precision&&console.warn("THREE.WebGLProgram.getParameters:",v.precision,"not supported, using",f,"instead."));let K=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,Q=K!==void 0?K.length:0,nt=0;N.morphAttributes.position!==void 0&&(nt=1),N.morphAttributes.normal!==void 0&&(nt=2),N.morphAttributes.color!==void 0&&(nt=3);let B,J,ht,yt;if(U){let rn=ri[U];B=rn.vertexShader,J=rn.fragmentShader}else B=v.vertexShader,J=v.fragmentShader,l.update(v),ht=l.getVertexShaderID(v),yt=l.getFragmentShaderID(v);let ft=i.getRenderTarget(),L=tt.isInstancedMesh===!0,j=tt.isBatchedMesh===!0,lt=!!v.map,Mt=!!v.matcap,F=!!q,Fe=!!v.aoMap,Rt=!!v.lightMap,Nt=!!v.bumpMap,bt=!!v.normalMap,Me=!!v.displacementMap,Vt=!!v.emissiveMap,T=!!v.metalnessMap,w=!!v.roughnessMap,V=v.anisotropy>0,at=v.clearcoat>0,it=v.iridescence>0,ot=v.sheen>0,St=v.transmission>0,gt=V&&!!v.anisotropyMap,vt=at&&!!v.clearcoatMap,It=at&&!!v.clearcoatNormalMap,Gt=at&&!!v.clearcoatRoughnessMap,et=it&&!!v.iridescenceMap,ae=it&&!!v.iridescenceThicknessMap,Yt=ot&&!!v.sheenColorMap,Ot=ot&&!!v.sheenRoughnessMap,At=!!v.specularMap,wt=!!v.specularColorMap,Ht=!!v.specularIntensityMap,re=St&&!!v.transmissionMap,Ae=St&&!!v.thicknessMap,Wt=!!v.gradientMap,ut=!!v.alphaMap,P=v.alphaTest>0,pt=!!v.alphaHash,mt=!!v.extensions,Lt=!!N.attributes.uv1,Ct=!!N.attributes.uv2,fe=!!N.attributes.uv3,pe=Wi;return v.toneMapped&&(ft===null||ft.isXRRenderTarget===!0)&&(pe=i.toneMapping),{isWebGL2:h,shaderID:U,shaderType:v.type,shaderName:v.name,vertexShader:B,fragmentShader:J,defines:v.defines,customVertexShaderID:ht,customFragmentShaderID:yt,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:f,batching:j,instancing:L,instancingColor:L&&tt.instanceColor!==null,supportsVertexTextures:d,outputColorSpace:ft===null?i.outputColorSpace:ft.isXRRenderTarget===!0?ft.texture.colorSpace:Pe,map:lt,matcap:Mt,envMap:F,envMapMode:F&&q.mapping,envMapCubeUVHeight:D,aoMap:Fe,lightMap:Rt,bumpMap:Nt,normalMap:bt,displacementMap:d&&Me,emissiveMap:Vt,normalMapObjectSpace:bt&&v.normalMapType===ev,normalMapTangentSpace:bt&&v.normalMapType===tv,metalnessMap:T,roughnessMap:w,anisotropy:V,anisotropyMap:gt,clearcoat:at,clearcoatMap:vt,clearcoatNormalMap:It,clearcoatRoughnessMap:Gt,iridescence:it,iridescenceMap:et,iridescenceThicknessMap:ae,sheen:ot,sheenColorMap:Yt,sheenRoughnessMap:Ot,specularMap:At,specularColorMap:wt,specularIntensityMap:Ht,transmission:St,transmissionMap:re,thicknessMap:Ae,gradientMap:Wt,opaque:v.transparent===!1&&v.blending===Pr,alphaMap:ut,alphaTest:P,alphaHash:pt,combine:v.combine,mapUv:lt&&y(v.map.channel),aoMapUv:Fe&&y(v.aoMap.channel),lightMapUv:Rt&&y(v.lightMap.channel),bumpMapUv:Nt&&y(v.bumpMap.channel),normalMapUv:bt&&y(v.normalMap.channel),displacementMapUv:Me&&y(v.displacementMap.channel),emissiveMapUv:Vt&&y(v.emissiveMap.channel),metalnessMapUv:T&&y(v.metalnessMap.channel),roughnessMapUv:w&&y(v.roughnessMap.channel),anisotropyMapUv:gt&&y(v.anisotropyMap.channel),clearcoatMapUv:vt&&y(v.clearcoatMap.channel),clearcoatNormalMapUv:It&&y(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Gt&&y(v.clearcoatRoughnessMap.channel),iridescenceMapUv:et&&y(v.iridescenceMap.channel),iridescenceThicknessMapUv:ae&&y(v.iridescenceThicknessMap.channel),sheenColorMapUv:Yt&&y(v.sheenColorMap.channel),sheenRoughnessMapUv:Ot&&y(v.sheenRoughnessMap.channel),specularMapUv:At&&y(v.specularMap.channel),specularColorMapUv:wt&&y(v.specularColorMap.channel),specularIntensityMapUv:Ht&&y(v.specularIntensityMap.channel),transmissionMapUv:re&&y(v.transmissionMap.channel),thicknessMapUv:Ae&&y(v.thicknessMap.channel),alphaMapUv:ut&&y(v.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(bt||V),vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,vertexUv1s:Lt,vertexUv2s:Ct,vertexUv3s:fe,pointsUvs:tt.isPoints===!0&&!!N.attributes.uv&&(lt||ut),fog:!!I,useFog:v.fog===!0,fogExp2:I&&I.isFogExp2,flatShading:v.flatShading===!0,sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:u,skinning:tt.isSkinnedMesh===!0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:Q,morphTextureStride:nt,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:v.dithering,shadowMapEnabled:i.shadowMap.enabled&&H.length>0,shadowMapType:i.shadowMap.type,toneMapping:pe,useLegacyLights:i._useLegacyLights,decodeVideoTexture:lt&&v.map.isVideoTexture===!0&&le.getTransfer(v.map.colorSpace)===_e,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===ke,flipSided:v.side===xn,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionDerivatives:mt&&v.extensions.derivatives===!0,extensionFragDepth:mt&&v.extensions.fragDepth===!0,extensionDrawBuffers:mt&&v.extensions.drawBuffers===!0,extensionShaderTextureLOD:mt&&v.extensions.shaderTextureLOD===!0,extensionClipCullDistance:mt&&v.extensions.clipCullDistance&&n.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:h||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:h||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:h||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()}}function m(v){let S=[];if(v.shaderID?S.push(v.shaderID):(S.push(v.customVertexShaderID),S.push(v.customFragmentShaderID)),v.defines!==void 0)for(let H in v.defines)S.push(H),S.push(v.defines[H]);return v.isRawShaderMaterial===!1&&(x(S,v),_(S,v),S.push(i.outputColorSpace)),S.push(v.customProgramCacheKey),S.join()}function x(v,S){v.push(S.precision),v.push(S.outputColorSpace),v.push(S.envMapMode),v.push(S.envMapCubeUVHeight),v.push(S.mapUv),v.push(S.alphaMapUv),v.push(S.lightMapUv),v.push(S.aoMapUv),v.push(S.bumpMapUv),v.push(S.normalMapUv),v.push(S.displacementMapUv),v.push(S.emissiveMapUv),v.push(S.metalnessMapUv),v.push(S.roughnessMapUv),v.push(S.anisotropyMapUv),v.push(S.clearcoatMapUv),v.push(S.clearcoatNormalMapUv),v.push(S.clearcoatRoughnessMapUv),v.push(S.iridescenceMapUv),v.push(S.iridescenceThicknessMapUv),v.push(S.sheenColorMapUv),v.push(S.sheenRoughnessMapUv),v.push(S.specularMapUv),v.push(S.specularColorMapUv),v.push(S.specularIntensityMapUv),v.push(S.transmissionMapUv),v.push(S.thicknessMapUv),v.push(S.combine),v.push(S.fogExp2),v.push(S.sizeAttenuation),v.push(S.morphTargetsCount),v.push(S.morphAttributeCount),v.push(S.numDirLights),v.push(S.numPointLights),v.push(S.numSpotLights),v.push(S.numSpotLightMaps),v.push(S.numHemiLights),v.push(S.numRectAreaLights),v.push(S.numDirLightShadows),v.push(S.numPointLightShadows),v.push(S.numSpotLightShadows),v.push(S.numSpotLightShadowsWithMaps),v.push(S.numLightProbes),v.push(S.shadowMapType),v.push(S.toneMapping),v.push(S.numClippingPlanes),v.push(S.numClipIntersection),v.push(S.depthPacking)}function _(v,S){o.disableAll(),S.isWebGL2&&o.enable(0),S.supportsVertexTextures&&o.enable(1),S.instancing&&o.enable(2),S.instancingColor&&o.enable(3),S.matcap&&o.enable(4),S.envMap&&o.enable(5),S.normalMapObjectSpace&&o.enable(6),S.normalMapTangentSpace&&o.enable(7),S.clearcoat&&o.enable(8),S.iridescence&&o.enable(9),S.alphaTest&&o.enable(10),S.vertexColors&&o.enable(11),S.vertexAlphas&&o.enable(12),S.vertexUv1s&&o.enable(13),S.vertexUv2s&&o.enable(14),S.vertexUv3s&&o.enable(15),S.vertexTangents&&o.enable(16),S.anisotropy&&o.enable(17),S.alphaHash&&o.enable(18),S.batching&&o.enable(19),v.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.skinning&&o.enable(4),S.morphTargets&&o.enable(5),S.morphNormals&&o.enable(6),S.morphColors&&o.enable(7),S.premultipliedAlpha&&o.enable(8),S.shadowMapEnabled&&o.enable(9),S.useLegacyLights&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),v.push(o.mask)}function M(v){let S=g[v.type],H;if(S){let Z=ri[S];H=Ev.clone(Z.uniforms)}else H=v.uniforms;return H}function C(v,S){let H;for(let Z=0,tt=c.length;Z<tt;Z++){let I=c[Z];if(I.cacheKey===S){H=I,++H.usedTimes;break}}return H===void 0&&(H=new DM(i,S,v,r),c.push(H)),H}function E(v){if(--v.usedTimes===0){let S=c.indexOf(v);c[S]=c[c.length-1],c.pop(),v.destroy()}}function A(v){l.remove(v)}function W(){l.dispose()}return{getParameters:p,getProgramCacheKey:m,getUniforms:M,acquireProgram:C,releaseProgram:E,releaseShaderCache:A,programs:c,dispose:W}}function FM(){let i=new WeakMap;function t(r){let a=i.get(r);return a===void 0&&(a={},i.set(r,a)),a}function e(r){i.delete(r)}function n(r,a,o){i.get(r)[a]=o}function s(){i=new WeakMap}return{get:t,remove:e,update:n,dispose:s}}function BM(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Am(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Rm(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(u,d,f,g,y,p){let m=i[t];return m===void 0?(m={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:y,group:p},i[t]=m):(m.id=u.id,m.object=u,m.geometry=d,m.material=f,m.groupOrder=g,m.renderOrder=u.renderOrder,m.z=y,m.group=p),t++,m}function o(u,d,f,g,y,p){let m=a(u,d,f,g,y,p);f.transmission>0?n.push(m):f.transparent===!0?s.push(m):e.push(m)}function l(u,d,f,g,y,p){let m=a(u,d,f,g,y,p);f.transmission>0?n.unshift(m):f.transparent===!0?s.unshift(m):e.unshift(m)}function c(u,d){e.length>1&&e.sort(u||BM),n.length>1&&n.sort(d||Am),s.length>1&&s.sort(d||Am)}function h(){for(let u=t,d=i.length;u<d;u++){let f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function HM(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new Rm,i.set(n,[a])):s>=r.length?(a=new Rm,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function zM(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new R,color:new Ut};break;case"SpotLight":e={position:new R,direction:new R,color:new Ut,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new R,color:new Ut,distance:0,decay:0};break;case"HemisphereLight":e={direction:new R,skyColor:new Ut,groundColor:new Ut};break;case"RectAreaLight":e={color:new Ut,position:new R,halfWidth:new R,halfHeight:new R};break}return i[t.id]=e,e}}}function VM(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct};break;case"SpotLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct};break;case"PointLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var GM=0;function $M(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function WM(i,t){let e=new zM,n=VM(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)s.probe.push(new R);let r=new R,a=new xe,o=new xe;function l(h,u){let d=0,f=0,g=0;for(let Z=0;Z<9;Z++)s.probe[Z].set(0,0,0);let y=0,p=0,m=0,x=0,_=0,M=0,C=0,E=0,A=0,W=0,v=0;h.sort($M);let S=u===!0?Math.PI:1;for(let Z=0,tt=h.length;Z<tt;Z++){let I=h[Z],N=I.color,Y=I.intensity,q=I.distance,D=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)d+=N.r*Y*S,f+=N.g*Y*S,g+=N.b*Y*S;else if(I.isLightProbe){for(let U=0;U<9;U++)s.probe[U].addScaledVector(I.sh.coefficients[U],Y);v++}else if(I.isDirectionalLight){let U=e.get(I);if(U.color.copy(I.color).multiplyScalar(I.intensity*S),I.castShadow){let K=I.shadow,Q=n.get(I);Q.shadowBias=K.bias,Q.shadowNormalBias=K.normalBias,Q.shadowRadius=K.radius,Q.shadowMapSize=K.mapSize,s.directionalShadow[y]=Q,s.directionalShadowMap[y]=D,s.directionalShadowMatrix[y]=I.shadow.matrix,M++}s.directional[y]=U,y++}else if(I.isSpotLight){let U=e.get(I);U.position.setFromMatrixPosition(I.matrixWorld),U.color.copy(N).multiplyScalar(Y*S),U.distance=q,U.coneCos=Math.cos(I.angle),U.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),U.decay=I.decay,s.spot[m]=U;let K=I.shadow;if(I.map&&(s.spotLightMap[A]=I.map,A++,K.updateMatrices(I),I.castShadow&&W++),s.spotLightMatrix[m]=K.matrix,I.castShadow){let Q=n.get(I);Q.shadowBias=K.bias,Q.shadowNormalBias=K.normalBias,Q.shadowRadius=K.radius,Q.shadowMapSize=K.mapSize,s.spotShadow[m]=Q,s.spotShadowMap[m]=D,E++}m++}else if(I.isRectAreaLight){let U=e.get(I);U.color.copy(N).multiplyScalar(Y),U.halfWidth.set(I.width*.5,0,0),U.halfHeight.set(0,I.height*.5,0),s.rectArea[x]=U,x++}else if(I.isPointLight){let U=e.get(I);if(U.color.copy(I.color).multiplyScalar(I.intensity*S),U.distance=I.distance,U.decay=I.decay,I.castShadow){let K=I.shadow,Q=n.get(I);Q.shadowBias=K.bias,Q.shadowNormalBias=K.normalBias,Q.shadowRadius=K.radius,Q.shadowMapSize=K.mapSize,Q.shadowCameraNear=K.camera.near,Q.shadowCameraFar=K.camera.far,s.pointShadow[p]=Q,s.pointShadowMap[p]=D,s.pointShadowMatrix[p]=I.shadow.matrix,C++}s.point[p]=U,p++}else if(I.isHemisphereLight){let U=e.get(I);U.skyColor.copy(I.color).multiplyScalar(Y*S),U.groundColor.copy(I.groundColor).multiplyScalar(Y*S),s.hemi[_]=U,_++}}x>0&&(t.isWebGL2?i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=dt.LTC_FLOAT_1,s.rectAreaLTC2=dt.LTC_FLOAT_2):(s.rectAreaLTC1=dt.LTC_HALF_1,s.rectAreaLTC2=dt.LTC_HALF_2):i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=dt.LTC_FLOAT_1,s.rectAreaLTC2=dt.LTC_FLOAT_2):i.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=dt.LTC_HALF_1,s.rectAreaLTC2=dt.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=d,s.ambient[1]=f,s.ambient[2]=g;let H=s.hash;(H.directionalLength!==y||H.pointLength!==p||H.spotLength!==m||H.rectAreaLength!==x||H.hemiLength!==_||H.numDirectionalShadows!==M||H.numPointShadows!==C||H.numSpotShadows!==E||H.numSpotMaps!==A||H.numLightProbes!==v)&&(s.directional.length=y,s.spot.length=m,s.rectArea.length=x,s.point.length=p,s.hemi.length=_,s.directionalShadow.length=M,s.directionalShadowMap.length=M,s.pointShadow.length=C,s.pointShadowMap.length=C,s.spotShadow.length=E,s.spotShadowMap.length=E,s.directionalShadowMatrix.length=M,s.pointShadowMatrix.length=C,s.spotLightMatrix.length=E+A-W,s.spotLightMap.length=A,s.numSpotLightShadowsWithMaps=W,s.numLightProbes=v,H.directionalLength=y,H.pointLength=p,H.spotLength=m,H.rectAreaLength=x,H.hemiLength=_,H.numDirectionalShadows=M,H.numPointShadows=C,H.numSpotShadows=E,H.numSpotMaps=A,H.numLightProbes=v,s.version=GM++)}function c(h,u){let d=0,f=0,g=0,y=0,p=0,m=u.matrixWorldInverse;for(let x=0,_=h.length;x<_;x++){let M=h[x];if(M.isDirectionalLight){let C=s.directional[d];C.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),C.direction.sub(r),C.direction.transformDirection(m),d++}else if(M.isSpotLight){let C=s.spot[g];C.position.setFromMatrixPosition(M.matrixWorld),C.position.applyMatrix4(m),C.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),C.direction.sub(r),C.direction.transformDirection(m),g++}else if(M.isRectAreaLight){let C=s.rectArea[y];C.position.setFromMatrixPosition(M.matrixWorld),C.position.applyMatrix4(m),o.identity(),a.copy(M.matrixWorld),a.premultiply(m),o.extractRotation(a),C.halfWidth.set(M.width*.5,0,0),C.halfHeight.set(0,M.height*.5,0),C.halfWidth.applyMatrix4(o),C.halfHeight.applyMatrix4(o),y++}else if(M.isPointLight){let C=s.point[f];C.position.setFromMatrixPosition(M.matrixWorld),C.position.applyMatrix4(m),f++}else if(M.isHemisphereLight){let C=s.hemi[p];C.direction.setFromMatrixPosition(M.matrixWorld),C.direction.transformDirection(m),p++}}}return{setup:l,setupView:c,state:s}}function Cm(i,t){let e=new WM(i,t),n=[],s=[];function r(){n.length=0,s.length=0}function a(u){n.push(u)}function o(u){s.push(u)}function l(u){e.setup(n,u)}function c(u){e.setupView(n,u)}return{init:r,state:{lightsArray:n,shadowsArray:s,lights:e},setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function XM(i,t){let e=new WeakMap;function n(r,a=0){let o=e.get(r),l;return o===void 0?(l=new Cm(i,t),e.set(r,[l])):a>=o.length?(l=new Cm(i,t),o.push(l)):l=o[a],l}function s(){e=new WeakMap}return{get:n,dispose:s}}var md=class extends Cs{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=jx,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},gd=class extends Cs{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},qM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,YM=`uniform sampler2D shadow_pass;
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
}`;function KM(i,t,e){let n=new zl,s=new ct,r=new ct,a=new ee,o=new md({depthPacking:Qx}),l=new gd,c={},h=e.maxTextureSize,u={[qi]:xn,[xn]:qi,[ke]:ke},d=new ce({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ct},radius:{value:4}},vertexShader:qM,fragmentShader:YM}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let g=new bn;g.setAttribute("position",new vn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new jt(g,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Hm;let m=this.type;this.render=function(E,A,W){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||E.length===0)return;let v=i.getRenderTarget(),S=i.getActiveCubeFace(),H=i.getActiveMipmapLevel(),Z=i.state;Z.setBlending($i),Z.buffers.color.setClear(1,1,1,1),Z.buffers.depth.setTest(!0),Z.setScissorTest(!1);let tt=m!==gi&&this.type===gi,I=m===gi&&this.type!==gi;for(let N=0,Y=E.length;N<Y;N++){let q=E[N],D=q.shadow;if(D===void 0){console.warn("THREE.WebGLShadowMap:",q,"has no shadow.");continue}if(D.autoUpdate===!1&&D.needsUpdate===!1)continue;s.copy(D.mapSize);let U=D.getFrameExtents();if(s.multiply(U),r.copy(D.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/U.x),s.x=r.x*U.x,D.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/U.y),s.y=r.y*U.y,D.mapSize.y=r.y)),D.map===null||tt===!0||I===!0){let Q=this.type!==gi?{minFilter:Ze,magFilter:Ze}:{};D.map!==null&&D.map.dispose(),D.map=new vi(s.x,s.y,Q),D.map.texture.name=q.name+".shadowMap",D.camera.updateProjectionMatrix()}i.setRenderTarget(D.map),i.clear();let K=D.getViewportCount();for(let Q=0;Q<K;Q++){let nt=D.getViewport(Q);a.set(r.x*nt.x,r.y*nt.y,r.x*nt.z,r.y*nt.w),Z.viewport(a),D.updateMatrices(q,Q),n=D.getFrustum(),M(A,W,D.camera,q,this.type)}D.isPointLightShadow!==!0&&this.type===gi&&x(D,W),D.needsUpdate=!1}m=this.type,p.needsUpdate=!1,i.setRenderTarget(v,S,H)};function x(E,A){let W=t.update(y);d.defines.VSM_SAMPLES!==E.blurSamples&&(d.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new vi(s.x,s.y)),d.uniforms.shadow_pass.value=E.map.texture,d.uniforms.resolution.value=E.mapSize,d.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(A,null,W,d,y,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(A,null,W,f,y,null)}function _(E,A,W,v){let S=null,H=W.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(H!==void 0)S=H;else if(S=W.isPointLight===!0?l:o,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){let Z=S.uuid,tt=A.uuid,I=c[Z];I===void 0&&(I={},c[Z]=I);let N=I[tt];N===void 0&&(N=S.clone(),I[tt]=N,A.addEventListener("dispose",C)),S=N}if(S.visible=A.visible,S.wireframe=A.wireframe,v===gi?S.side=A.shadowSide!==null?A.shadowSide:A.side:S.side=A.shadowSide!==null?A.shadowSide:u[A.side],S.alphaMap=A.alphaMap,S.alphaTest=A.alphaTest,S.map=A.map,S.clipShadows=A.clipShadows,S.clippingPlanes=A.clippingPlanes,S.clipIntersection=A.clipIntersection,S.displacementMap=A.displacementMap,S.displacementScale=A.displacementScale,S.displacementBias=A.displacementBias,S.wireframeLinewidth=A.wireframeLinewidth,S.linewidth=A.linewidth,W.isPointLight===!0&&S.isMeshDistanceMaterial===!0){let Z=i.properties.get(S);Z.light=W}return S}function M(E,A,W,v,S){if(E.visible===!1)return;if(E.layers.test(A.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&S===gi)&&(!E.frustumCulled||n.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,E.matrixWorld);let tt=t.update(E),I=E.material;if(Array.isArray(I)){let N=tt.groups;for(let Y=0,q=N.length;Y<q;Y++){let D=N[Y],U=I[D.materialIndex];if(U&&U.visible){let K=_(E,U,v,S);E.onBeforeShadow(i,E,A,W,tt,K,D),i.renderBufferDirect(W,null,tt,K,E,D),E.onAfterShadow(i,E,A,W,tt,K,D)}}}else if(I.visible){let N=_(E,I,v,S);E.onBeforeShadow(i,E,A,W,tt,N,null),i.renderBufferDirect(W,null,tt,N,E,null),E.onAfterShadow(i,E,A,W,tt,N,null)}}let Z=E.children;for(let tt=0,I=Z.length;tt<I;tt++)M(Z[tt],A,W,v,S)}function C(E){E.target.removeEventListener("dispose",C);for(let W in c){let v=c[W],S=E.target.uuid;S in v&&(v[S].dispose(),delete v[S])}}}function ZM(i,t,e){let n=e.isWebGL2;function s(){let P=!1,pt=new ee,mt=null,Lt=new ee(0,0,0,0);return{setMask:function(Ct){mt!==Ct&&!P&&(i.colorMask(Ct,Ct,Ct,Ct),mt=Ct)},setLocked:function(Ct){P=Ct},setClear:function(Ct,fe,pe,$e,rn){rn===!0&&(Ct*=$e,fe*=$e,pe*=$e),pt.set(Ct,fe,pe,$e),Lt.equals(pt)===!1&&(i.clearColor(Ct,fe,pe,$e),Lt.copy(pt))},reset:function(){P=!1,mt=null,Lt.set(-1,0,0,0)}}}function r(){let P=!1,pt=null,mt=null,Lt=null;return{setTest:function(Ct){Ct?j(i.DEPTH_TEST):lt(i.DEPTH_TEST)},setMask:function(Ct){pt!==Ct&&!P&&(i.depthMask(Ct),pt=Ct)},setFunc:function(Ct){if(mt!==Ct){switch(Ct){case Rx:i.depthFunc(i.NEVER);break;case Cx:i.depthFunc(i.ALWAYS);break;case Px:i.depthFunc(i.LESS);break;case Sl:i.depthFunc(i.LEQUAL);break;case Ix:i.depthFunc(i.EQUAL);break;case Lx:i.depthFunc(i.GEQUAL);break;case Ux:i.depthFunc(i.GREATER);break;case kx:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}mt=Ct}},setLocked:function(Ct){P=Ct},setClear:function(Ct){Lt!==Ct&&(i.clearDepth(Ct),Lt=Ct)},reset:function(){P=!1,pt=null,mt=null,Lt=null}}}function a(){let P=!1,pt=null,mt=null,Lt=null,Ct=null,fe=null,pe=null,$e=null,rn=null;return{setTest:function(me){P||(me?j(i.STENCIL_TEST):lt(i.STENCIL_TEST))},setMask:function(me){pt!==me&&!P&&(i.stencilMask(me),pt=me)},setFunc:function(me,an,Jn){(mt!==me||Lt!==an||Ct!==Jn)&&(i.stencilFunc(me,an,Jn),mt=me,Lt=an,Ct=Jn)},setOp:function(me,an,Jn){(fe!==me||pe!==an||$e!==Jn)&&(i.stencilOp(me,an,Jn),fe=me,pe=an,$e=Jn)},setLocked:function(me){P=me},setClear:function(me){rn!==me&&(i.clearStencil(me),rn=me)},reset:function(){P=!1,pt=null,mt=null,Lt=null,Ct=null,fe=null,pe=null,$e=null,rn=null}}}let o=new s,l=new r,c=new a,h=new WeakMap,u=new WeakMap,d={},f={},g=new WeakMap,y=[],p=null,m=!1,x=null,_=null,M=null,C=null,E=null,A=null,W=null,v=new Ut(0,0,0),S=0,H=!1,Z=null,tt=null,I=null,N=null,Y=null,q=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),D=!1,U=0,K=i.getParameter(i.VERSION);K.indexOf("WebGL")!==-1?(U=parseFloat(/^WebGL (\d)/.exec(K)[1]),D=U>=1):K.indexOf("OpenGL ES")!==-1&&(U=parseFloat(/^OpenGL ES (\d)/.exec(K)[1]),D=U>=2);let Q=null,nt={},B=i.getParameter(i.SCISSOR_BOX),J=i.getParameter(i.VIEWPORT),ht=new ee().fromArray(B),yt=new ee().fromArray(J);function ft(P,pt,mt,Lt){let Ct=new Uint8Array(4),fe=i.createTexture();i.bindTexture(P,fe),i.texParameteri(P,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(P,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let pe=0;pe<mt;pe++)n&&(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)?i.texImage3D(pt,0,i.RGBA,1,1,Lt,0,i.RGBA,i.UNSIGNED_BYTE,Ct):i.texImage2D(pt+pe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Ct);return fe}let L={};L[i.TEXTURE_2D]=ft(i.TEXTURE_2D,i.TEXTURE_2D,1),L[i.TEXTURE_CUBE_MAP]=ft(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(L[i.TEXTURE_2D_ARRAY]=ft(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),L[i.TEXTURE_3D]=ft(i.TEXTURE_3D,i.TEXTURE_3D,1,1)),o.setClear(0,0,0,1),l.setClear(1),c.setClear(0),j(i.DEPTH_TEST),l.setFunc(Sl),Vt(!1),T(c0),j(i.CULL_FACE),bt($i);function j(P){d[P]!==!0&&(i.enable(P),d[P]=!0)}function lt(P){d[P]!==!1&&(i.disable(P),d[P]=!1)}function Mt(P,pt){return f[P]!==pt?(i.bindFramebuffer(P,pt),f[P]=pt,n&&(P===i.DRAW_FRAMEBUFFER&&(f[i.FRAMEBUFFER]=pt),P===i.FRAMEBUFFER&&(f[i.DRAW_FRAMEBUFFER]=pt)),!0):!1}function F(P,pt){let mt=y,Lt=!1;if(P)if(mt=g.get(pt),mt===void 0&&(mt=[],g.set(pt,mt)),P.isWebGLMultipleRenderTargets){let Ct=P.texture;if(mt.length!==Ct.length||mt[0]!==i.COLOR_ATTACHMENT0){for(let fe=0,pe=Ct.length;fe<pe;fe++)mt[fe]=i.COLOR_ATTACHMENT0+fe;mt.length=Ct.length,Lt=!0}}else mt[0]!==i.COLOR_ATTACHMENT0&&(mt[0]=i.COLOR_ATTACHMENT0,Lt=!0);else mt[0]!==i.BACK&&(mt[0]=i.BACK,Lt=!0);Lt&&(e.isWebGL2?i.drawBuffers(mt):t.get("WEBGL_draw_buffers").drawBuffersWEBGL(mt))}function Fe(P){return p!==P?(i.useProgram(P),p=P,!0):!1}let Rt={[bs]:i.FUNC_ADD,[fx]:i.FUNC_SUBTRACT,[px]:i.FUNC_REVERSE_SUBTRACT};if(n)Rt[f0]=i.MIN,Rt[p0]=i.MAX;else{let P=t.get("EXT_blend_minmax");P!==null&&(Rt[f0]=P.MIN_EXT,Rt[p0]=P.MAX_EXT)}let Nt={[mx]:i.ZERO,[gx]:i.ONE,[yx]:i.SRC_COLOR,[Yu]:i.SRC_ALPHA,[Mx]:i.SRC_ALPHA_SATURATE,[wx]:i.DST_COLOR,[xx]:i.DST_ALPHA,[_x]:i.ONE_MINUS_SRC_COLOR,[Ku]:i.ONE_MINUS_SRC_ALPHA,[bx]:i.ONE_MINUS_DST_COLOR,[vx]:i.ONE_MINUS_DST_ALPHA,[Sx]:i.CONSTANT_COLOR,[Tx]:i.ONE_MINUS_CONSTANT_COLOR,[Ex]:i.CONSTANT_ALPHA,[Ax]:i.ONE_MINUS_CONSTANT_ALPHA};function bt(P,pt,mt,Lt,Ct,fe,pe,$e,rn,me){if(P===$i){m===!0&&(lt(i.BLEND),m=!1);return}if(m===!1&&(j(i.BLEND),m=!0),P!==dx){if(P!==x||me!==H){if((_!==bs||E!==bs)&&(i.blendEquation(i.FUNC_ADD),_=bs,E=bs),me)switch(P){case Pr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case h0:i.blendFunc(i.ONE,i.ONE);break;case u0:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case d0:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",P);break}else switch(P){case Pr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case h0:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case u0:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case d0:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",P);break}M=null,C=null,A=null,W=null,v.set(0,0,0),S=0,x=P,H=me}return}Ct=Ct||pt,fe=fe||mt,pe=pe||Lt,(pt!==_||Ct!==E)&&(i.blendEquationSeparate(Rt[pt],Rt[Ct]),_=pt,E=Ct),(mt!==M||Lt!==C||fe!==A||pe!==W)&&(i.blendFuncSeparate(Nt[mt],Nt[Lt],Nt[fe],Nt[pe]),M=mt,C=Lt,A=fe,W=pe),($e.equals(v)===!1||rn!==S)&&(i.blendColor($e.r,$e.g,$e.b,rn),v.copy($e),S=rn),x=P,H=!1}function Me(P,pt){P.side===ke?lt(i.CULL_FACE):j(i.CULL_FACE);let mt=P.side===xn;pt&&(mt=!mt),Vt(mt),P.blending===Pr&&P.transparent===!1?bt($i):bt(P.blending,P.blendEquation,P.blendSrc,P.blendDst,P.blendEquationAlpha,P.blendSrcAlpha,P.blendDstAlpha,P.blendColor,P.blendAlpha,P.premultipliedAlpha),l.setFunc(P.depthFunc),l.setTest(P.depthTest),l.setMask(P.depthWrite),o.setMask(P.colorWrite);let Lt=P.stencilWrite;c.setTest(Lt),Lt&&(c.setMask(P.stencilWriteMask),c.setFunc(P.stencilFunc,P.stencilRef,P.stencilFuncMask),c.setOp(P.stencilFail,P.stencilZFail,P.stencilZPass)),V(P.polygonOffset,P.polygonOffsetFactor,P.polygonOffsetUnits),P.alphaToCoverage===!0?j(i.SAMPLE_ALPHA_TO_COVERAGE):lt(i.SAMPLE_ALPHA_TO_COVERAGE)}function Vt(P){Z!==P&&(P?i.frontFace(i.CW):i.frontFace(i.CCW),Z=P)}function T(P){P!==cx?(j(i.CULL_FACE),P!==tt&&(P===c0?i.cullFace(i.BACK):P===hx?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):lt(i.CULL_FACE),tt=P}function w(P){P!==I&&(D&&i.lineWidth(P),I=P)}function V(P,pt,mt){P?(j(i.POLYGON_OFFSET_FILL),(N!==pt||Y!==mt)&&(i.polygonOffset(pt,mt),N=pt,Y=mt)):lt(i.POLYGON_OFFSET_FILL)}function at(P){P?j(i.SCISSOR_TEST):lt(i.SCISSOR_TEST)}function it(P){P===void 0&&(P=i.TEXTURE0+q-1),Q!==P&&(i.activeTexture(P),Q=P)}function ot(P,pt,mt){mt===void 0&&(Q===null?mt=i.TEXTURE0+q-1:mt=Q);let Lt=nt[mt];Lt===void 0&&(Lt={type:void 0,texture:void 0},nt[mt]=Lt),(Lt.type!==P||Lt.texture!==pt)&&(Q!==mt&&(i.activeTexture(mt),Q=mt),i.bindTexture(P,pt||L[P]),Lt.type=P,Lt.texture=pt)}function St(){let P=nt[Q];P!==void 0&&P.type!==void 0&&(i.bindTexture(P.type,null),P.type=void 0,P.texture=void 0)}function gt(){try{i.compressedTexImage2D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function vt(){try{i.compressedTexImage3D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function It(){try{i.texSubImage2D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Gt(){try{i.texSubImage3D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function et(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function ae(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Yt(){try{i.texStorage2D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Ot(){try{i.texStorage3D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function At(){try{i.texImage2D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function wt(){try{i.texImage3D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Ht(P){ht.equals(P)===!1&&(i.scissor(P.x,P.y,P.z,P.w),ht.copy(P))}function re(P){yt.equals(P)===!1&&(i.viewport(P.x,P.y,P.z,P.w),yt.copy(P))}function Ae(P,pt){let mt=u.get(pt);mt===void 0&&(mt=new WeakMap,u.set(pt,mt));let Lt=mt.get(P);Lt===void 0&&(Lt=i.getUniformBlockIndex(pt,P.name),mt.set(P,Lt))}function Wt(P,pt){let Lt=u.get(pt).get(P);h.get(pt)!==Lt&&(i.uniformBlockBinding(pt,Lt,P.__bindingPointIndex),h.set(pt,Lt))}function ut(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),n===!0&&(i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null)),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),d={},Q=null,nt={},f={},g=new WeakMap,y=[],p=null,m=!1,x=null,_=null,M=null,C=null,E=null,A=null,W=null,v=new Ut(0,0,0),S=0,H=!1,Z=null,tt=null,I=null,N=null,Y=null,ht.set(0,0,i.canvas.width,i.canvas.height),yt.set(0,0,i.canvas.width,i.canvas.height),o.reset(),l.reset(),c.reset()}return{buffers:{color:o,depth:l,stencil:c},enable:j,disable:lt,bindFramebuffer:Mt,drawBuffers:F,useProgram:Fe,setBlending:bt,setMaterial:Me,setFlipSided:Vt,setCullFace:T,setLineWidth:w,setPolygonOffset:V,setScissorTest:at,activeTexture:it,bindTexture:ot,unbindTexture:St,compressedTexImage2D:gt,compressedTexImage3D:vt,texImage2D:At,texImage3D:wt,updateUBOMapping:Ae,uniformBlockBinding:Wt,texStorage2D:Yt,texStorage3D:Ot,texSubImage2D:It,texSubImage3D:Gt,compressedTexSubImage2D:et,compressedTexSubImage3D:ae,scissor:Ht,viewport:re,reset:ut}}function JM(i,t,e,n,s,r,a){let o=s.isWebGL2,l=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new WeakMap,u,d=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(T,w){return f?new OffscreenCanvas(T,w):Il("canvas")}function y(T,w,V,at){let it=1;if((T.width>at||T.height>at)&&(it=at/Math.max(T.width,T.height)),it<1||w===!0)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap){let ot=w?id:Math.floor,St=ot(it*T.width),gt=ot(it*T.height);u===void 0&&(u=g(St,gt));let vt=V?g(St,gt):u;return vt.width=St,vt.height=gt,vt.getContext("2d").drawImage(T,0,0,St,gt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+T.width+"x"+T.height+") to ("+St+"x"+gt+")."),vt}else return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+T.width+"x"+T.height+")."),T;return T}function p(T){return X0(T.width)&&X0(T.height)}function m(T){return o?!1:T.wrapS!==Xn||T.wrapT!==Xn||T.minFilter!==Ze&&T.minFilter!==gn}function x(T,w){return T.generateMipmaps&&w&&T.minFilter!==Ze&&T.minFilter!==gn}function _(T){i.generateMipmap(T)}function M(T,w,V,at,it=!1){if(o===!1)return w;if(T!==null){if(i[T]!==void 0)return i[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let ot=w;if(w===i.RED&&(V===i.FLOAT&&(ot=i.R32F),V===i.HALF_FLOAT&&(ot=i.R16F),V===i.UNSIGNED_BYTE&&(ot=i.R8)),w===i.RED_INTEGER&&(V===i.UNSIGNED_BYTE&&(ot=i.R8UI),V===i.UNSIGNED_SHORT&&(ot=i.R16UI),V===i.UNSIGNED_INT&&(ot=i.R32UI),V===i.BYTE&&(ot=i.R8I),V===i.SHORT&&(ot=i.R16I),V===i.INT&&(ot=i.R32I)),w===i.RG&&(V===i.FLOAT&&(ot=i.RG32F),V===i.HALF_FLOAT&&(ot=i.RG16F),V===i.UNSIGNED_BYTE&&(ot=i.RG8)),w===i.RGBA){let St=it?Al:le.getTransfer(at);V===i.FLOAT&&(ot=i.RGBA32F),V===i.HALF_FLOAT&&(ot=i.RGBA16F),V===i.UNSIGNED_BYTE&&(ot=St===_e?i.SRGB8_ALPHA8:i.RGBA8),V===i.UNSIGNED_SHORT_4_4_4_4&&(ot=i.RGBA4),V===i.UNSIGNED_SHORT_5_5_5_1&&(ot=i.RGB5_A1)}return(ot===i.R16F||ot===i.R32F||ot===i.RG16F||ot===i.RG32F||ot===i.RGBA16F||ot===i.RGBA32F)&&t.get("EXT_color_buffer_float"),ot}function C(T,w,V){return x(T,V)===!0||T.isFramebufferTexture&&T.minFilter!==Ze&&T.minFilter!==gn?Math.log2(Math.max(w.width,w.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?w.mipmaps.length:1}function E(T){return T===Ze||T===m0||T===fu?i.NEAREST:i.LINEAR}function A(T){let w=T.target;w.removeEventListener("dispose",A),v(w),w.isVideoTexture&&h.delete(w)}function W(T){let w=T.target;w.removeEventListener("dispose",W),H(w)}function v(T){let w=n.get(T);if(w.__webglInit===void 0)return;let V=T.source,at=d.get(V);if(at){let it=at[w.__cacheKey];it.usedTimes--,it.usedTimes===0&&S(T),Object.keys(at).length===0&&d.delete(V)}n.remove(T)}function S(T){let w=n.get(T);i.deleteTexture(w.__webglTexture);let V=T.source,at=d.get(V);delete at[w.__cacheKey],a.memory.textures--}function H(T){let w=T.texture,V=n.get(T),at=n.get(w);if(at.__webglTexture!==void 0&&(i.deleteTexture(at.__webglTexture),a.memory.textures--),T.depthTexture&&T.depthTexture.dispose(),T.isWebGLCubeRenderTarget)for(let it=0;it<6;it++){if(Array.isArray(V.__webglFramebuffer[it]))for(let ot=0;ot<V.__webglFramebuffer[it].length;ot++)i.deleteFramebuffer(V.__webglFramebuffer[it][ot]);else i.deleteFramebuffer(V.__webglFramebuffer[it]);V.__webglDepthbuffer&&i.deleteRenderbuffer(V.__webglDepthbuffer[it])}else{if(Array.isArray(V.__webglFramebuffer))for(let it=0;it<V.__webglFramebuffer.length;it++)i.deleteFramebuffer(V.__webglFramebuffer[it]);else i.deleteFramebuffer(V.__webglFramebuffer);if(V.__webglDepthbuffer&&i.deleteRenderbuffer(V.__webglDepthbuffer),V.__webglMultisampledFramebuffer&&i.deleteFramebuffer(V.__webglMultisampledFramebuffer),V.__webglColorRenderbuffer)for(let it=0;it<V.__webglColorRenderbuffer.length;it++)V.__webglColorRenderbuffer[it]&&i.deleteRenderbuffer(V.__webglColorRenderbuffer[it]);V.__webglDepthRenderbuffer&&i.deleteRenderbuffer(V.__webglDepthRenderbuffer)}if(T.isWebGLMultipleRenderTargets)for(let it=0,ot=w.length;it<ot;it++){let St=n.get(w[it]);St.__webglTexture&&(i.deleteTexture(St.__webglTexture),a.memory.textures--),n.remove(w[it])}n.remove(w),n.remove(T)}let Z=0;function tt(){Z=0}function I(){let T=Z;return T>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+s.maxTextures),Z+=1,T}function N(T){let w=[];return w.push(T.wrapS),w.push(T.wrapT),w.push(T.wrapR||0),w.push(T.magFilter),w.push(T.minFilter),w.push(T.anisotropy),w.push(T.internalFormat),w.push(T.format),w.push(T.type),w.push(T.generateMipmaps),w.push(T.premultiplyAlpha),w.push(T.flipY),w.push(T.unpackAlignment),w.push(T.colorSpace),w.join()}function Y(T,w){let V=n.get(T);if(T.isVideoTexture&&Me(T),T.isRenderTargetTexture===!1&&T.version>0&&V.__version!==T.version){let at=T.image;if(at===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(at.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{ht(V,T,w);return}}e.bindTexture(i.TEXTURE_2D,V.__webglTexture,i.TEXTURE0+w)}function q(T,w){let V=n.get(T);if(T.version>0&&V.__version!==T.version){ht(V,T,w);return}e.bindTexture(i.TEXTURE_2D_ARRAY,V.__webglTexture,i.TEXTURE0+w)}function D(T,w){let V=n.get(T);if(T.version>0&&V.__version!==T.version){ht(V,T,w);return}e.bindTexture(i.TEXTURE_3D,V.__webglTexture,i.TEXTURE0+w)}function U(T,w){let V=n.get(T);if(T.version>0&&V.__version!==T.version){yt(V,T,w);return}e.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+w)}let K={[ju]:i.REPEAT,[Xn]:i.CLAMP_TO_EDGE,[Qu]:i.MIRRORED_REPEAT},Q={[Ze]:i.NEAREST,[m0]:i.NEAREST_MIPMAP_NEAREST,[fu]:i.NEAREST_MIPMAP_LINEAR,[gn]:i.LINEAR,[Gx]:i.LINEAR_MIPMAP_NEAREST,[Rs]:i.LINEAR_MIPMAP_LINEAR},nt={[nv]:i.NEVER,[lv]:i.ALWAYS,[iv]:i.LESS,[Qm]:i.LEQUAL,[sv]:i.EQUAL,[ov]:i.GEQUAL,[rv]:i.GREATER,[av]:i.NOTEQUAL};function B(T,w,V){if(V?(i.texParameteri(T,i.TEXTURE_WRAP_S,K[w.wrapS]),i.texParameteri(T,i.TEXTURE_WRAP_T,K[w.wrapT]),(T===i.TEXTURE_3D||T===i.TEXTURE_2D_ARRAY)&&i.texParameteri(T,i.TEXTURE_WRAP_R,K[w.wrapR]),i.texParameteri(T,i.TEXTURE_MAG_FILTER,Q[w.magFilter]),i.texParameteri(T,i.TEXTURE_MIN_FILTER,Q[w.minFilter])):(i.texParameteri(T,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(T,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),(T===i.TEXTURE_3D||T===i.TEXTURE_2D_ARRAY)&&i.texParameteri(T,i.TEXTURE_WRAP_R,i.CLAMP_TO_EDGE),(w.wrapS!==Xn||w.wrapT!==Xn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),i.texParameteri(T,i.TEXTURE_MAG_FILTER,E(w.magFilter)),i.texParameteri(T,i.TEXTURE_MIN_FILTER,E(w.minFilter)),w.minFilter!==Ze&&w.minFilter!==gn&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),w.compareFunction&&(i.texParameteri(T,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(T,i.TEXTURE_COMPARE_FUNC,nt[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){let at=t.get("EXT_texture_filter_anisotropic");if(w.magFilter===Ze||w.minFilter!==fu&&w.minFilter!==Rs||w.type===Gi&&t.has("OES_texture_float_linear")===!1||o===!1&&w.type===Ua&&t.has("OES_texture_half_float_linear")===!1)return;(w.anisotropy>1||n.get(w).__currentAnisotropy)&&(i.texParameterf(T,at.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy)}}function J(T,w){let V=!1;T.__webglInit===void 0&&(T.__webglInit=!0,w.addEventListener("dispose",A));let at=w.source,it=d.get(at);it===void 0&&(it={},d.set(at,it));let ot=N(w);if(ot!==T.__cacheKey){it[ot]===void 0&&(it[ot]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,V=!0),it[ot].usedTimes++;let St=it[T.__cacheKey];St!==void 0&&(it[T.__cacheKey].usedTimes--,St.usedTimes===0&&S(w)),T.__cacheKey=ot,T.__webglTexture=it[ot].texture}return V}function ht(T,w,V){let at=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(at=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(at=i.TEXTURE_3D);let it=J(T,w),ot=w.source;e.bindTexture(at,T.__webglTexture,i.TEXTURE0+V);let St=n.get(ot);if(ot.version!==St.__version||it===!0){e.activeTexture(i.TEXTURE0+V);let gt=le.getPrimaries(le.workingColorSpace),vt=w.colorSpace===yn?null:le.getPrimaries(w.colorSpace),It=w.colorSpace===yn||gt===vt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,It);let Gt=m(w)&&p(w.image)===!1,et=y(w.image,Gt,!1,s.maxTextureSize);et=Vt(w,et);let ae=p(et)||o,Yt=r.convert(w.format,w.colorSpace),Ot=r.convert(w.type),At=M(w.internalFormat,Yt,Ot,w.colorSpace,w.isVideoTexture);B(at,w,ae);let wt,Ht=w.mipmaps,re=o&&w.isVideoTexture!==!0&&At!==Km,Ae=St.__version===void 0||it===!0,Wt=C(w,et,ae);if(w.isDepthTexture)At=i.DEPTH_COMPONENT,o?w.type===Gi?At=i.DEPTH_COMPONENT32F:w.type===Vi?At=i.DEPTH_COMPONENT24:w.type===Ts?At=i.DEPTH24_STENCIL8:At=i.DEPTH_COMPONENT16:w.type===Gi&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),w.format===Es&&At===i.DEPTH_COMPONENT&&w.type!==zd&&w.type!==Vi&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),w.type=Vi,Ot=r.convert(w.type)),w.format===Dr&&At===i.DEPTH_COMPONENT&&(At=i.DEPTH_STENCIL,w.type!==Ts&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),w.type=Ts,Ot=r.convert(w.type))),Ae&&(re?e.texStorage2D(i.TEXTURE_2D,1,At,et.width,et.height):e.texImage2D(i.TEXTURE_2D,0,At,et.width,et.height,0,Yt,Ot,null));else if(w.isDataTexture)if(Ht.length>0&&ae){re&&Ae&&e.texStorage2D(i.TEXTURE_2D,Wt,At,Ht[0].width,Ht[0].height);for(let ut=0,P=Ht.length;ut<P;ut++)wt=Ht[ut],re?e.texSubImage2D(i.TEXTURE_2D,ut,0,0,wt.width,wt.height,Yt,Ot,wt.data):e.texImage2D(i.TEXTURE_2D,ut,At,wt.width,wt.height,0,Yt,Ot,wt.data);w.generateMipmaps=!1}else re?(Ae&&e.texStorage2D(i.TEXTURE_2D,Wt,At,et.width,et.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,et.width,et.height,Yt,Ot,et.data)):e.texImage2D(i.TEXTURE_2D,0,At,et.width,et.height,0,Yt,Ot,et.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){re&&Ae&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Wt,At,Ht[0].width,Ht[0].height,et.depth);for(let ut=0,P=Ht.length;ut<P;ut++)wt=Ht[ut],w.format!==qn?Yt!==null?re?e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,0,wt.width,wt.height,et.depth,Yt,wt.data,0,0):e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ut,At,wt.width,wt.height,et.depth,0,wt.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):re?e.texSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,0,wt.width,wt.height,et.depth,Yt,Ot,wt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,ut,At,wt.width,wt.height,et.depth,0,Yt,Ot,wt.data)}else{re&&Ae&&e.texStorage2D(i.TEXTURE_2D,Wt,At,Ht[0].width,Ht[0].height);for(let ut=0,P=Ht.length;ut<P;ut++)wt=Ht[ut],w.format!==qn?Yt!==null?re?e.compressedTexSubImage2D(i.TEXTURE_2D,ut,0,0,wt.width,wt.height,Yt,wt.data):e.compressedTexImage2D(i.TEXTURE_2D,ut,At,wt.width,wt.height,0,wt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):re?e.texSubImage2D(i.TEXTURE_2D,ut,0,0,wt.width,wt.height,Yt,Ot,wt.data):e.texImage2D(i.TEXTURE_2D,ut,At,wt.width,wt.height,0,Yt,Ot,wt.data)}else if(w.isDataArrayTexture)re?(Ae&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Wt,At,et.width,et.height,et.depth),e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,et.width,et.height,et.depth,Yt,Ot,et.data)):e.texImage3D(i.TEXTURE_2D_ARRAY,0,At,et.width,et.height,et.depth,0,Yt,Ot,et.data);else if(w.isData3DTexture)re?(Ae&&e.texStorage3D(i.TEXTURE_3D,Wt,At,et.width,et.height,et.depth),e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,et.width,et.height,et.depth,Yt,Ot,et.data)):e.texImage3D(i.TEXTURE_3D,0,At,et.width,et.height,et.depth,0,Yt,Ot,et.data);else if(w.isFramebufferTexture){if(Ae)if(re)e.texStorage2D(i.TEXTURE_2D,Wt,At,et.width,et.height);else{let ut=et.width,P=et.height;for(let pt=0;pt<Wt;pt++)e.texImage2D(i.TEXTURE_2D,pt,At,ut,P,0,Yt,Ot,null),ut>>=1,P>>=1}}else if(Ht.length>0&&ae){re&&Ae&&e.texStorage2D(i.TEXTURE_2D,Wt,At,Ht[0].width,Ht[0].height);for(let ut=0,P=Ht.length;ut<P;ut++)wt=Ht[ut],re?e.texSubImage2D(i.TEXTURE_2D,ut,0,0,Yt,Ot,wt):e.texImage2D(i.TEXTURE_2D,ut,At,Yt,Ot,wt);w.generateMipmaps=!1}else re?(Ae&&e.texStorage2D(i.TEXTURE_2D,Wt,At,et.width,et.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,Yt,Ot,et)):e.texImage2D(i.TEXTURE_2D,0,At,Yt,Ot,et);x(w,ae)&&_(at),St.__version=ot.version,w.onUpdate&&w.onUpdate(w)}T.__version=w.version}function yt(T,w,V){if(w.image.length!==6)return;let at=J(T,w),it=w.source;e.bindTexture(i.TEXTURE_CUBE_MAP,T.__webglTexture,i.TEXTURE0+V);let ot=n.get(it);if(it.version!==ot.__version||at===!0){e.activeTexture(i.TEXTURE0+V);let St=le.getPrimaries(le.workingColorSpace),gt=w.colorSpace===yn?null:le.getPrimaries(w.colorSpace),vt=w.colorSpace===yn||St===gt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,vt);let It=w.isCompressedTexture||w.image[0].isCompressedTexture,Gt=w.image[0]&&w.image[0].isDataTexture,et=[];for(let ut=0;ut<6;ut++)!It&&!Gt?et[ut]=y(w.image[ut],!1,!0,s.maxCubemapSize):et[ut]=Gt?w.image[ut].image:w.image[ut],et[ut]=Vt(w,et[ut]);let ae=et[0],Yt=p(ae)||o,Ot=r.convert(w.format,w.colorSpace),At=r.convert(w.type),wt=M(w.internalFormat,Ot,At,w.colorSpace),Ht=o&&w.isVideoTexture!==!0,re=ot.__version===void 0||at===!0,Ae=C(w,ae,Yt);B(i.TEXTURE_CUBE_MAP,w,Yt);let Wt;if(It){Ht&&re&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Ae,wt,ae.width,ae.height);for(let ut=0;ut<6;ut++){Wt=et[ut].mipmaps;for(let P=0;P<Wt.length;P++){let pt=Wt[P];w.format!==qn?Ot!==null?Ht?e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,P,0,0,pt.width,pt.height,Ot,pt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,P,wt,pt.width,pt.height,0,pt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ht?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,P,0,0,pt.width,pt.height,Ot,At,pt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,P,wt,pt.width,pt.height,0,Ot,At,pt.data)}}}else{Wt=w.mipmaps,Ht&&re&&(Wt.length>0&&Ae++,e.texStorage2D(i.TEXTURE_CUBE_MAP,Ae,wt,et[0].width,et[0].height));for(let ut=0;ut<6;ut++)if(Gt){Ht?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,et[ut].width,et[ut].height,Ot,At,et[ut].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,wt,et[ut].width,et[ut].height,0,Ot,At,et[ut].data);for(let P=0;P<Wt.length;P++){let mt=Wt[P].image[ut].image;Ht?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,P+1,0,0,mt.width,mt.height,Ot,At,mt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,P+1,wt,mt.width,mt.height,0,Ot,At,mt.data)}}else{Ht?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,Ot,At,et[ut]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,wt,Ot,At,et[ut]);for(let P=0;P<Wt.length;P++){let pt=Wt[P];Ht?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,P+1,0,0,Ot,At,pt.image[ut]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,P+1,wt,Ot,At,pt.image[ut])}}}x(w,Yt)&&_(i.TEXTURE_CUBE_MAP),ot.__version=it.version,w.onUpdate&&w.onUpdate(w)}T.__version=w.version}function ft(T,w,V,at,it,ot){let St=r.convert(V.format,V.colorSpace),gt=r.convert(V.type),vt=M(V.internalFormat,St,gt,V.colorSpace);if(!n.get(w).__hasExternalTextures){let Gt=Math.max(1,w.width>>ot),et=Math.max(1,w.height>>ot);it===i.TEXTURE_3D||it===i.TEXTURE_2D_ARRAY?e.texImage3D(it,ot,vt,Gt,et,w.depth,0,St,gt,null):e.texImage2D(it,ot,vt,Gt,et,0,St,gt,null)}e.bindFramebuffer(i.FRAMEBUFFER,T),bt(w)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,at,it,n.get(V).__webglTexture,0,Nt(w)):(it===i.TEXTURE_2D||it>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&it<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,at,it,n.get(V).__webglTexture,ot),e.bindFramebuffer(i.FRAMEBUFFER,null)}function L(T,w,V){if(i.bindRenderbuffer(i.RENDERBUFFER,T),w.depthBuffer&&!w.stencilBuffer){let at=o===!0?i.DEPTH_COMPONENT24:i.DEPTH_COMPONENT16;if(V||bt(w)){let it=w.depthTexture;it&&it.isDepthTexture&&(it.type===Gi?at=i.DEPTH_COMPONENT32F:it.type===Vi&&(at=i.DEPTH_COMPONENT24));let ot=Nt(w);bt(w)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ot,at,w.width,w.height):i.renderbufferStorageMultisample(i.RENDERBUFFER,ot,at,w.width,w.height)}else i.renderbufferStorage(i.RENDERBUFFER,at,w.width,w.height);i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.RENDERBUFFER,T)}else if(w.depthBuffer&&w.stencilBuffer){let at=Nt(w);V&&bt(w)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,at,i.DEPTH24_STENCIL8,w.width,w.height):bt(w)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,at,i.DEPTH24_STENCIL8,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,i.DEPTH_STENCIL,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.RENDERBUFFER,T)}else{let at=w.isWebGLMultipleRenderTargets===!0?w.texture:[w.texture];for(let it=0;it<at.length;it++){let ot=at[it],St=r.convert(ot.format,ot.colorSpace),gt=r.convert(ot.type),vt=M(ot.internalFormat,St,gt,ot.colorSpace),It=Nt(w);V&&bt(w)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,It,vt,w.width,w.height):bt(w)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,It,vt,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,vt,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function j(T,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,T),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(w.depthTexture).__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),Y(w.depthTexture,0);let at=n.get(w.depthTexture).__webglTexture,it=Nt(w);if(w.depthTexture.format===Es)bt(w)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,at,0,it):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,at,0);else if(w.depthTexture.format===Dr)bt(w)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,at,0,it):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,at,0);else throw new Error("Unknown depthTexture format")}function lt(T){let w=n.get(T),V=T.isWebGLCubeRenderTarget===!0;if(T.depthTexture&&!w.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");j(w.__webglFramebuffer,T)}else if(V){w.__webglDepthbuffer=[];for(let at=0;at<6;at++)e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[at]),w.__webglDepthbuffer[at]=i.createRenderbuffer(),L(w.__webglDepthbuffer[at],T,!1)}else e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer=i.createRenderbuffer(),L(w.__webglDepthbuffer,T,!1);e.bindFramebuffer(i.FRAMEBUFFER,null)}function Mt(T,w,V){let at=n.get(T);w!==void 0&&ft(at.__webglFramebuffer,T,T.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),V!==void 0&&lt(T)}function F(T){let w=T.texture,V=n.get(T),at=n.get(w);T.addEventListener("dispose",W),T.isWebGLMultipleRenderTargets!==!0&&(at.__webglTexture===void 0&&(at.__webglTexture=i.createTexture()),at.__version=w.version,a.memory.textures++);let it=T.isWebGLCubeRenderTarget===!0,ot=T.isWebGLMultipleRenderTargets===!0,St=p(T)||o;if(it){V.__webglFramebuffer=[];for(let gt=0;gt<6;gt++)if(o&&w.mipmaps&&w.mipmaps.length>0){V.__webglFramebuffer[gt]=[];for(let vt=0;vt<w.mipmaps.length;vt++)V.__webglFramebuffer[gt][vt]=i.createFramebuffer()}else V.__webglFramebuffer[gt]=i.createFramebuffer()}else{if(o&&w.mipmaps&&w.mipmaps.length>0){V.__webglFramebuffer=[];for(let gt=0;gt<w.mipmaps.length;gt++)V.__webglFramebuffer[gt]=i.createFramebuffer()}else V.__webglFramebuffer=i.createFramebuffer();if(ot)if(s.drawBuffers){let gt=T.texture;for(let vt=0,It=gt.length;vt<It;vt++){let Gt=n.get(gt[vt]);Gt.__webglTexture===void 0&&(Gt.__webglTexture=i.createTexture(),a.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(o&&T.samples>0&&bt(T)===!1){let gt=ot?w:[w];V.__webglMultisampledFramebuffer=i.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let vt=0;vt<gt.length;vt++){let It=gt[vt];V.__webglColorRenderbuffer[vt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,V.__webglColorRenderbuffer[vt]);let Gt=r.convert(It.format,It.colorSpace),et=r.convert(It.type),ae=M(It.internalFormat,Gt,et,It.colorSpace,T.isXRRenderTarget===!0),Yt=Nt(T);i.renderbufferStorageMultisample(i.RENDERBUFFER,Yt,ae,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+vt,i.RENDERBUFFER,V.__webglColorRenderbuffer[vt])}i.bindRenderbuffer(i.RENDERBUFFER,null),T.depthBuffer&&(V.__webglDepthRenderbuffer=i.createRenderbuffer(),L(V.__webglDepthRenderbuffer,T,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(it){e.bindTexture(i.TEXTURE_CUBE_MAP,at.__webglTexture),B(i.TEXTURE_CUBE_MAP,w,St);for(let gt=0;gt<6;gt++)if(o&&w.mipmaps&&w.mipmaps.length>0)for(let vt=0;vt<w.mipmaps.length;vt++)ft(V.__webglFramebuffer[gt][vt],T,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,vt);else ft(V.__webglFramebuffer[gt],T,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0);x(w,St)&&_(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(ot){let gt=T.texture;for(let vt=0,It=gt.length;vt<It;vt++){let Gt=gt[vt],et=n.get(Gt);e.bindTexture(i.TEXTURE_2D,et.__webglTexture),B(i.TEXTURE_2D,Gt,St),ft(V.__webglFramebuffer,T,Gt,i.COLOR_ATTACHMENT0+vt,i.TEXTURE_2D,0),x(Gt,St)&&_(i.TEXTURE_2D)}e.unbindTexture()}else{let gt=i.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(o?gt=T.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),e.bindTexture(gt,at.__webglTexture),B(gt,w,St),o&&w.mipmaps&&w.mipmaps.length>0)for(let vt=0;vt<w.mipmaps.length;vt++)ft(V.__webglFramebuffer[vt],T,w,i.COLOR_ATTACHMENT0,gt,vt);else ft(V.__webglFramebuffer,T,w,i.COLOR_ATTACHMENT0,gt,0);x(w,St)&&_(gt),e.unbindTexture()}T.depthBuffer&&lt(T)}function Fe(T){let w=p(T)||o,V=T.isWebGLMultipleRenderTargets===!0?T.texture:[T.texture];for(let at=0,it=V.length;at<it;at++){let ot=V[at];if(x(ot,w)){let St=T.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,gt=n.get(ot).__webglTexture;e.bindTexture(St,gt),_(St),e.unbindTexture()}}}function Rt(T){if(o&&T.samples>0&&bt(T)===!1){let w=T.isWebGLMultipleRenderTargets?T.texture:[T.texture],V=T.width,at=T.height,it=i.COLOR_BUFFER_BIT,ot=[],St=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,gt=n.get(T),vt=T.isWebGLMultipleRenderTargets===!0;if(vt)for(let It=0;It<w.length;It++)e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+It,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+It,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,gt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,gt.__webglFramebuffer);for(let It=0;It<w.length;It++){ot.push(i.COLOR_ATTACHMENT0+It),T.depthBuffer&&ot.push(St);let Gt=gt.__ignoreDepthValues!==void 0?gt.__ignoreDepthValues:!1;if(Gt===!1&&(T.depthBuffer&&(it|=i.DEPTH_BUFFER_BIT),T.stencilBuffer&&(it|=i.STENCIL_BUFFER_BIT)),vt&&i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,gt.__webglColorRenderbuffer[It]),Gt===!0&&(i.invalidateFramebuffer(i.READ_FRAMEBUFFER,[St]),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[St])),vt){let et=n.get(w[It]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,et,0)}i.blitFramebuffer(0,0,V,at,0,0,V,at,it,i.NEAREST),c&&i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ot)}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),vt)for(let It=0;It<w.length;It++){e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+It,i.RENDERBUFFER,gt.__webglColorRenderbuffer[It]);let Gt=n.get(w[It]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+It,i.TEXTURE_2D,Gt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,gt.__webglMultisampledFramebuffer)}}function Nt(T){return Math.min(s.maxSamples,T.samples)}function bt(T){let w=n.get(T);return o&&T.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Me(T){let w=a.render.frame;h.get(T)!==w&&(h.set(T,w),T.update())}function Vt(T,w){let V=T.colorSpace,at=T.format,it=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||T.format===ed||V!==Pe&&V!==yn&&(le.getTransfer(V)===_e?o===!1?t.has("EXT_sRGB")===!0&&at===qn?(T.format=ed,T.minFilter=gn,T.generateMipmaps=!1):w=Ll.sRGBToLinear(w):(at!==qn||it!==Xi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),w}this.allocateTextureUnit=I,this.resetTextureUnits=tt,this.setTexture2D=Y,this.setTexture2DArray=q,this.setTexture3D=D,this.setTextureCube=U,this.rebindTextures=Mt,this.setupRenderTarget=F,this.updateRenderTargetMipmap=Fe,this.updateMultisampleRenderTarget=Rt,this.setupDepthRenderbuffer=lt,this.setupFrameBufferTexture=ft,this.useMultisampledRTT=bt}function jM(i,t,e){let n=e.isWebGL2;function s(r,a=yn){let o,l=le.getTransfer(a);if(r===Xi)return i.UNSIGNED_BYTE;if(r===$m)return i.UNSIGNED_SHORT_4_4_4_4;if(r===Wm)return i.UNSIGNED_SHORT_5_5_5_1;if(r===$x)return i.BYTE;if(r===Wx)return i.SHORT;if(r===zd)return i.UNSIGNED_SHORT;if(r===Gm)return i.INT;if(r===Vi)return i.UNSIGNED_INT;if(r===Gi)return i.FLOAT;if(r===Ua)return n?i.HALF_FLOAT:(o=t.get("OES_texture_half_float"),o!==null?o.HALF_FLOAT_OES:null);if(r===Xx)return i.ALPHA;if(r===qn)return i.RGBA;if(r===qx)return i.LUMINANCE;if(r===Yx)return i.LUMINANCE_ALPHA;if(r===Es)return i.DEPTH_COMPONENT;if(r===Dr)return i.DEPTH_STENCIL;if(r===ed)return o=t.get("EXT_sRGB"),o!==null?o.SRGB_ALPHA_EXT:null;if(r===Kx)return i.RED;if(r===Xm)return i.RED_INTEGER;if(r===Zx)return i.RG;if(r===qm)return i.RG_INTEGER;if(r===Ym)return i.RGBA_INTEGER;if(r===pu||r===mu||r===gu||r===yu)if(l===_e)if(o=t.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(r===pu)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===mu)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===gu)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===yu)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=t.get("WEBGL_compressed_texture_s3tc"),o!==null){if(r===pu)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===mu)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===gu)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===yu)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===g0||r===y0||r===_0||r===x0)if(o=t.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(r===g0)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===y0)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===_0)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===x0)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===Km)return o=t.get("WEBGL_compressed_texture_etc1"),o!==null?o.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===v0||r===w0)if(o=t.get("WEBGL_compressed_texture_etc"),o!==null){if(r===v0)return l===_e?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(r===w0)return l===_e?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===b0||r===M0||r===S0||r===T0||r===E0||r===A0||r===R0||r===C0||r===P0||r===I0||r===L0||r===U0||r===k0||r===D0)if(o=t.get("WEBGL_compressed_texture_astc"),o!==null){if(r===b0)return l===_e?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===M0)return l===_e?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===S0)return l===_e?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===T0)return l===_e?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===E0)return l===_e?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===A0)return l===_e?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===R0)return l===_e?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===C0)return l===_e?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===P0)return l===_e?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===I0)return l===_e?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===L0)return l===_e?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===U0)return l===_e?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===k0)return l===_e?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===D0)return l===_e?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===_u||r===O0||r===N0)if(o=t.get("EXT_texture_compression_bptc"),o!==null){if(r===_u)return l===_e?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===O0)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===N0)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===Jx||r===F0||r===B0||r===H0)if(o=t.get("EXT_texture_compression_rgtc"),o!==null){if(r===_u)return o.COMPRESSED_RED_RGTC1_EXT;if(r===F0)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===B0)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===H0)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===Ts?n?i.UNSIGNED_INT_24_8:(o=t.get("WEBGL_depth_texture"),o!==null?o.UNSIGNED_INT_24_8_WEBGL:null):i[r]!==void 0?i[r]:null}return{convert:s}}var yd=class extends cn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},_n=class extends Nn{constructor(){super(),this.isGroup=!0,this.type="Group"}},QM={type:"move"},Ca=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new _n,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new _n,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new R,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new R),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new _n,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new R,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new R),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let y of t.hand.values()){let p=e.getJointPose(y,n),m=this._getHandJoint(c,y);p!==null&&(m.matrix.fromArray(p.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=p.radius),m.visible=p!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(QM)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new _n;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},_d=class extends Yi{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,g=null,y=e.getContextAttributes(),p=null,m=null,x=[],_=[],M=new ct,C=null,E=new cn;E.layers.enable(1),E.viewport=new ee;let A=new cn;A.layers.enable(2),A.viewport=new ee;let W=[E,A],v=new yd;v.layers.enable(1),v.layers.enable(2);let S=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(B){let J=x[B];return J===void 0&&(J=new Ca,x[B]=J),J.getTargetRaySpace()},this.getControllerGrip=function(B){let J=x[B];return J===void 0&&(J=new Ca,x[B]=J),J.getGripSpace()},this.getHand=function(B){let J=x[B];return J===void 0&&(J=new Ca,x[B]=J),J.getHandSpace()};function Z(B){let J=_.indexOf(B.inputSource);if(J===-1)return;let ht=x[J];ht!==void 0&&(ht.update(B.inputSource,B.frame,c||a),ht.dispatchEvent({type:B.type,data:B.inputSource}))}function tt(){s.removeEventListener("select",Z),s.removeEventListener("selectstart",Z),s.removeEventListener("selectend",Z),s.removeEventListener("squeeze",Z),s.removeEventListener("squeezestart",Z),s.removeEventListener("squeezeend",Z),s.removeEventListener("end",tt),s.removeEventListener("inputsourceschange",I);for(let B=0;B<x.length;B++){let J=_[B];J!==null&&(_[B]=null,x[B].disconnect(J))}S=null,H=null,t.setRenderTarget(p),f=null,d=null,u=null,s=null,m=null,nt.stop(),n.isPresenting=!1,t.setPixelRatio(C),t.setSize(M.width,M.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(B){r=B,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(B){o=B,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(B){c=B},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(B){if(s=B,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",Z),s.addEventListener("selectstart",Z),s.addEventListener("selectend",Z),s.addEventListener("squeeze",Z),s.addEventListener("squeezestart",Z),s.addEventListener("squeezeend",Z),s.addEventListener("end",tt),s.addEventListener("inputsourceschange",I),y.xrCompatible!==!0&&await e.makeXRCompatible(),C=t.getPixelRatio(),t.getSize(M),s.renderState.layers===void 0||t.capabilities.isWebGL2===!1){let J={antialias:s.renderState.layers===void 0?y.antialias:!0,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,J),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),m=new vi(f.framebufferWidth,f.framebufferHeight,{format:qn,type:Xi,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil})}else{let J=null,ht=null,yt=null;y.depth&&(yt=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,J=y.stencil?Dr:Es,ht=y.stencil?Ts:Vi);let ft={colorFormat:e.RGBA8,depthFormat:yt,scaleFactor:r};u=new XRWebGLBinding(s,e),d=u.createProjectionLayer(ft),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),m=new vi(d.textureWidth,d.textureHeight,{format:qn,type:Xi,depthTexture:new Gl(d.textureWidth,d.textureHeight,ht,void 0,void 0,void 0,void 0,void 0,void 0,J),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0});let L=t.properties.get(m);L.__ignoreDepthValues=d.ignoreDepthValues}m.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),nt.setContext(s),nt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function I(B){for(let J=0;J<B.removed.length;J++){let ht=B.removed[J],yt=_.indexOf(ht);yt>=0&&(_[yt]=null,x[yt].disconnect(ht))}for(let J=0;J<B.added.length;J++){let ht=B.added[J],yt=_.indexOf(ht);if(yt===-1){for(let L=0;L<x.length;L++)if(L>=_.length){_.push(ht),yt=L;break}else if(_[L]===null){_[L]=ht,yt=L;break}if(yt===-1)break}let ft=x[yt];ft&&ft.connect(ht)}}let N=new R,Y=new R;function q(B,J,ht){N.setFromMatrixPosition(J.matrixWorld),Y.setFromMatrixPosition(ht.matrixWorld);let yt=N.distanceTo(Y),ft=J.projectionMatrix.elements,L=ht.projectionMatrix.elements,j=ft[14]/(ft[10]-1),lt=ft[14]/(ft[10]+1),Mt=(ft[9]+1)/ft[5],F=(ft[9]-1)/ft[5],Fe=(ft[8]-1)/ft[0],Rt=(L[8]+1)/L[0],Nt=j*Fe,bt=j*Rt,Me=yt/(-Fe+Rt),Vt=Me*-Fe;J.matrixWorld.decompose(B.position,B.quaternion,B.scale),B.translateX(Vt),B.translateZ(Me),B.matrixWorld.compose(B.position,B.quaternion,B.scale),B.matrixWorldInverse.copy(B.matrixWorld).invert();let T=j+Me,w=lt+Me,V=Nt-Vt,at=bt+(yt-Vt),it=Mt*lt/w*T,ot=F*lt/w*T;B.projectionMatrix.makePerspective(V,at,it,ot,T,w),B.projectionMatrixInverse.copy(B.projectionMatrix).invert()}function D(B,J){J===null?B.matrixWorld.copy(B.matrix):B.matrixWorld.multiplyMatrices(J.matrixWorld,B.matrix),B.matrixWorldInverse.copy(B.matrixWorld).invert()}this.updateCamera=function(B){if(s===null)return;v.near=A.near=E.near=B.near,v.far=A.far=E.far=B.far,(S!==v.near||H!==v.far)&&(s.updateRenderState({depthNear:v.near,depthFar:v.far}),S=v.near,H=v.far);let J=B.parent,ht=v.cameras;D(v,J);for(let yt=0;yt<ht.length;yt++)D(ht[yt],J);ht.length===2?q(v,E,A):v.projectionMatrix.copy(E.projectionMatrix),U(B,v,J)};function U(B,J,ht){ht===null?B.matrix.copy(J.matrixWorld):(B.matrix.copy(ht.matrixWorld),B.matrix.invert(),B.matrix.multiply(J.matrixWorld)),B.matrix.decompose(B.position,B.quaternion,B.scale),B.updateMatrixWorld(!0),B.projectionMatrix.copy(J.projectionMatrix),B.projectionMatrixInverse.copy(J.projectionMatrixInverse),B.isPerspectiveCamera&&(B.fov=nd*2*Math.atan(1/B.projectionMatrix.elements[5]),B.zoom=1)}this.getCamera=function(){return v},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(B){l=B,d!==null&&(d.fixedFoveation=B),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=B)};let K=null;function Q(B,J){if(h=J.getViewerPose(c||a),g=J,h!==null){let ht=h.views;f!==null&&(t.setRenderTargetFramebuffer(m,f.framebuffer),t.setRenderTarget(m));let yt=!1;ht.length!==v.cameras.length&&(v.cameras.length=0,yt=!0);for(let ft=0;ft<ht.length;ft++){let L=ht[ft],j=null;if(f!==null)j=f.getViewport(L);else{let Mt=u.getViewSubImage(d,L);j=Mt.viewport,ft===0&&(t.setRenderTargetTextures(m,Mt.colorTexture,d.ignoreDepthValues?void 0:Mt.depthStencilTexture),t.setRenderTarget(m))}let lt=W[ft];lt===void 0&&(lt=new cn,lt.layers.enable(ft),lt.viewport=new ee,W[ft]=lt),lt.matrix.fromArray(L.transform.matrix),lt.matrix.decompose(lt.position,lt.quaternion,lt.scale),lt.projectionMatrix.fromArray(L.projectionMatrix),lt.projectionMatrixInverse.copy(lt.projectionMatrix).invert(),lt.viewport.set(j.x,j.y,j.width,j.height),ft===0&&(v.matrix.copy(lt.matrix),v.matrix.decompose(v.position,v.quaternion,v.scale)),yt===!0&&v.cameras.push(lt)}}for(let ht=0;ht<x.length;ht++){let yt=_[ht],ft=x[ht];yt!==null&&ft!==void 0&&ft.update(yt,J,c||a)}K&&K(B,J),J.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:J}),g=null}let nt=new i1;nt.setAnimationLoop(Q),this.setAnimationLoop=function(B){K=B},this.dispose=function(){}}};function tS(i,t){function e(p,m){p.matrixAutoUpdate===!0&&p.updateMatrix(),m.value.copy(p.matrix)}function n(p,m){m.color.getRGB(p.fogColor.value,n1(i)),m.isFog?(p.fogNear.value=m.near,p.fogFar.value=m.far):m.isFogExp2&&(p.fogDensity.value=m.density)}function s(p,m,x,_,M){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(p,m):m.isMeshToonMaterial?(r(p,m),u(p,m)):m.isMeshPhongMaterial?(r(p,m),h(p,m)):m.isMeshStandardMaterial?(r(p,m),d(p,m),m.isMeshPhysicalMaterial&&f(p,m,M)):m.isMeshMatcapMaterial?(r(p,m),g(p,m)):m.isMeshDepthMaterial?r(p,m):m.isMeshDistanceMaterial?(r(p,m),y(p,m)):m.isMeshNormalMaterial?r(p,m):m.isLineBasicMaterial?(a(p,m),m.isLineDashedMaterial&&o(p,m)):m.isPointsMaterial?l(p,m,x,_):m.isSpriteMaterial?c(p,m):m.isShadowMaterial?(p.color.value.copy(m.color),p.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(p,m){p.opacity.value=m.opacity,m.color&&p.diffuse.value.copy(m.color),m.emissive&&p.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(p.map.value=m.map,e(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.bumpMap&&(p.bumpMap.value=m.bumpMap,e(m.bumpMap,p.bumpMapTransform),p.bumpScale.value=m.bumpScale,m.side===xn&&(p.bumpScale.value*=-1)),m.normalMap&&(p.normalMap.value=m.normalMap,e(m.normalMap,p.normalMapTransform),p.normalScale.value.copy(m.normalScale),m.side===xn&&p.normalScale.value.negate()),m.displacementMap&&(p.displacementMap.value=m.displacementMap,e(m.displacementMap,p.displacementMapTransform),p.displacementScale.value=m.displacementScale,p.displacementBias.value=m.displacementBias),m.emissiveMap&&(p.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,p.emissiveMapTransform)),m.specularMap&&(p.specularMap.value=m.specularMap,e(m.specularMap,p.specularMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest);let x=t.get(m).envMap;if(x&&(p.envMap.value=x,p.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=m.reflectivity,p.ior.value=m.ior,p.refractionRatio.value=m.refractionRatio),m.lightMap){p.lightMap.value=m.lightMap;let _=i._useLegacyLights===!0?Math.PI:1;p.lightMapIntensity.value=m.lightMapIntensity*_,e(m.lightMap,p.lightMapTransform)}m.aoMap&&(p.aoMap.value=m.aoMap,p.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,p.aoMapTransform))}function a(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,m.map&&(p.map.value=m.map,e(m.map,p.mapTransform))}function o(p,m){p.dashSize.value=m.dashSize,p.totalSize.value=m.dashSize+m.gapSize,p.scale.value=m.scale}function l(p,m,x,_){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.size.value=m.size*x,p.scale.value=_*.5,m.map&&(p.map.value=m.map,e(m.map,p.uvTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function c(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.rotation.value=m.rotation,m.map&&(p.map.value=m.map,e(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function h(p,m){p.specular.value.copy(m.specular),p.shininess.value=Math.max(m.shininess,1e-4)}function u(p,m){m.gradientMap&&(p.gradientMap.value=m.gradientMap)}function d(p,m){p.metalness.value=m.metalness,m.metalnessMap&&(p.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,p.metalnessMapTransform)),p.roughness.value=m.roughness,m.roughnessMap&&(p.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,p.roughnessMapTransform)),t.get(m).envMap&&(p.envMapIntensity.value=m.envMapIntensity)}function f(p,m,x){p.ior.value=m.ior,m.sheen>0&&(p.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),p.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(p.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,p.sheenColorMapTransform)),m.sheenRoughnessMap&&(p.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,p.sheenRoughnessMapTransform))),m.clearcoat>0&&(p.clearcoat.value=m.clearcoat,p.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(p.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,p.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(p.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===xn&&p.clearcoatNormalScale.value.negate())),m.iridescence>0&&(p.iridescence.value=m.iridescence,p.iridescenceIOR.value=m.iridescenceIOR,p.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(p.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,p.iridescenceMapTransform)),m.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),m.transmission>0&&(p.transmission.value=m.transmission,p.transmissionSamplerMap.value=x.texture,p.transmissionSamplerSize.value.set(x.width,x.height),m.transmissionMap&&(p.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,p.transmissionMapTransform)),p.thickness.value=m.thickness,m.thicknessMap&&(p.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=m.attenuationDistance,p.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(p.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(p.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=m.specularIntensity,p.specularColor.value.copy(m.specularColor),m.specularColorMap&&(p.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,p.specularColorMapTransform)),m.specularIntensityMap&&(p.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,m){m.matcap&&(p.matcap.value=m.matcap)}function y(p,m){let x=t.get(m).light;p.referencePosition.value.setFromMatrixPosition(x.matrixWorld),p.nearDistance.value=x.shadow.camera.near,p.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function eS(i,t,e,n){let s={},r={},a=[],o=e.isWebGL2?i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS):0;function l(x,_){let M=_.program;n.uniformBlockBinding(x,M)}function c(x,_){let M=s[x.id];M===void 0&&(g(x),M=h(x),s[x.id]=M,x.addEventListener("dispose",p));let C=_.program;n.updateUBOMapping(x,C);let E=t.render.frame;r[x.id]!==E&&(d(x),r[x.id]=E)}function h(x){let _=u();x.__bindingPointIndex=_;let M=i.createBuffer(),C=x.__size,E=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,M),i.bufferData(i.UNIFORM_BUFFER,C,E),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,_,M),M}function u(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(x){let _=s[x.id],M=x.uniforms,C=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,_);for(let E=0,A=M.length;E<A;E++){let W=Array.isArray(M[E])?M[E]:[M[E]];for(let v=0,S=W.length;v<S;v++){let H=W[v];if(f(H,E,v,C)===!0){let Z=H.__offset,tt=Array.isArray(H.value)?H.value:[H.value],I=0;for(let N=0;N<tt.length;N++){let Y=tt[N],q=y(Y);typeof Y=="number"||typeof Y=="boolean"?(H.__data[0]=Y,i.bufferSubData(i.UNIFORM_BUFFER,Z+I,H.__data)):Y.isMatrix3?(H.__data[0]=Y.elements[0],H.__data[1]=Y.elements[1],H.__data[2]=Y.elements[2],H.__data[3]=0,H.__data[4]=Y.elements[3],H.__data[5]=Y.elements[4],H.__data[6]=Y.elements[5],H.__data[7]=0,H.__data[8]=Y.elements[6],H.__data[9]=Y.elements[7],H.__data[10]=Y.elements[8],H.__data[11]=0):(Y.toArray(H.__data,I),I+=q.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,Z,H.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(x,_,M,C){let E=x.value,A=_+"_"+M;if(C[A]===void 0)return typeof E=="number"||typeof E=="boolean"?C[A]=E:C[A]=E.clone(),!0;{let W=C[A];if(typeof E=="number"||typeof E=="boolean"){if(W!==E)return C[A]=E,!0}else if(W.equals(E)===!1)return W.copy(E),!0}return!1}function g(x){let _=x.uniforms,M=0,C=16;for(let A=0,W=_.length;A<W;A++){let v=Array.isArray(_[A])?_[A]:[_[A]];for(let S=0,H=v.length;S<H;S++){let Z=v[S],tt=Array.isArray(Z.value)?Z.value:[Z.value];for(let I=0,N=tt.length;I<N;I++){let Y=tt[I],q=y(Y),D=M%C;D!==0&&C-D<q.boundary&&(M+=C-D),Z.__data=new Float32Array(q.storage/Float32Array.BYTES_PER_ELEMENT),Z.__offset=M,M+=q.storage}}}let E=M%C;return E>0&&(M+=C-E),x.__size=M,x.__cache={},this}function y(x){let _={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(_.boundary=4,_.storage=4):x.isVector2?(_.boundary=8,_.storage=8):x.isVector3||x.isColor?(_.boundary=16,_.storage=12):x.isVector4?(_.boundary=16,_.storage=16):x.isMatrix3?(_.boundary=48,_.storage=48):x.isMatrix4?(_.boundary=64,_.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),_}function p(x){let _=x.target;_.removeEventListener("dispose",p);let M=a.indexOf(_.__bindingPointIndex);a.splice(M,1),i.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function m(){for(let x in s)i.deleteBuffer(s[x]);a=[],s={},r={}}return{bind:l,update:c,dispose:m}}var Na=class{constructor(t={}){let{canvas:e=hv(),context:n=null,depth:s=!0,stencil:r=!0,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1}=t;this.isWebGLRenderer=!0;let d;n!==null?d=n.getContextAttributes().alpha:d=a;let f=new Uint32Array(4),g=new Int32Array(4),y=null,p=null,m=[],x=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ce,this._useLegacyLights=!1,this.toneMapping=Wi,this.toneMappingExposure=1;let _=this,M=!1,C=0,E=0,A=null,W=-1,v=null,S=new ee,H=new ee,Z=null,tt=new Ut(0),I=0,N=e.width,Y=e.height,q=1,D=null,U=null,K=new ee(0,0,N,Y),Q=new ee(0,0,N,Y),nt=!1,B=new zl,J=!1,ht=!1,yt=null,ft=new xe,L=new ct,j=new R,lt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function Mt(){return A===null?q:1}let F=n;function Fe(b,O){for(let G=0;G<b.length;G++){let X=b[G],z=e.getContext(X,O);if(z!==null)return z}return null}try{let b={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Hd}`),e.addEventListener("webglcontextlost",ut,!1),e.addEventListener("webglcontextrestored",P,!1),e.addEventListener("webglcontextcreationerror",pt,!1),F===null){let O=["webgl2","webgl","experimental-webgl"];if(_.isWebGL1Renderer===!0&&O.shift(),F=Fe(O,b),F===null)throw Fe(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&F instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),F.getShaderPrecisionFormat===void 0&&(F.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(b){throw console.error("THREE.WebGLRenderer: "+b.message),b}let Rt,Nt,bt,Me,Vt,T,w,V,at,it,ot,St,gt,vt,It,Gt,et,ae,Yt,Ot,At,wt,Ht,re;function Ae(){Rt=new vb(F),Nt=new pb(F,Rt,t),Rt.init(Nt),wt=new jM(F,Rt,Nt),bt=new ZM(F,Rt,Nt),Me=new Mb(F),Vt=new FM,T=new JM(F,Rt,bt,Vt,Nt,wt,Me),w=new gb(_),V=new xb(_),at=new Iv(F,Nt),Ht=new db(F,Rt,at,Nt),it=new wb(F,at,Me,Ht),ot=new Ab(F,it,at,Me),Yt=new Eb(F,Nt,T),Gt=new mb(Vt),St=new NM(_,w,V,Rt,Nt,Ht,Gt),gt=new tS(_,Vt),vt=new HM,It=new XM(Rt,Nt),ae=new ub(_,w,V,bt,ot,d,l),et=new KM(_,ot,Nt),re=new eS(F,Me,Nt,bt),Ot=new fb(F,Rt,Me,Nt),At=new bb(F,Rt,Me,Nt),Me.programs=St.programs,_.capabilities=Nt,_.extensions=Rt,_.properties=Vt,_.renderLists=vt,_.shadowMap=et,_.state=bt,_.info=Me}Ae();let Wt=new _d(_,F);this.xr=Wt,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let b=Rt.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){let b=Rt.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return q},this.setPixelRatio=function(b){b!==void 0&&(q=b,this.setSize(N,Y,!1))},this.getSize=function(b){return b.set(N,Y)},this.setSize=function(b,O,G=!0){if(Wt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}N=b,Y=O,e.width=Math.floor(b*q),e.height=Math.floor(O*q),G===!0&&(e.style.width=b+"px",e.style.height=O+"px"),this.setViewport(0,0,b,O)},this.getDrawingBufferSize=function(b){return b.set(N*q,Y*q).floor()},this.setDrawingBufferSize=function(b,O,G){N=b,Y=O,q=G,e.width=Math.floor(b*G),e.height=Math.floor(O*G),this.setViewport(0,0,b,O)},this.getCurrentViewport=function(b){return b.copy(S)},this.getViewport=function(b){return b.copy(K)},this.setViewport=function(b,O,G,X){b.isVector4?K.set(b.x,b.y,b.z,b.w):K.set(b,O,G,X),bt.viewport(S.copy(K).multiplyScalar(q).floor())},this.getScissor=function(b){return b.copy(Q)},this.setScissor=function(b,O,G,X){b.isVector4?Q.set(b.x,b.y,b.z,b.w):Q.set(b,O,G,X),bt.scissor(H.copy(Q).multiplyScalar(q).floor())},this.getScissorTest=function(){return nt},this.setScissorTest=function(b){bt.setScissorTest(nt=b)},this.setOpaqueSort=function(b){D=b},this.setTransparentSort=function(b){U=b},this.getClearColor=function(b){return b.copy(ae.getClearColor())},this.setClearColor=function(){ae.setClearColor.apply(ae,arguments)},this.getClearAlpha=function(){return ae.getClearAlpha()},this.setClearAlpha=function(){ae.setClearAlpha.apply(ae,arguments)},this.clear=function(b=!0,O=!0,G=!0){let X=0;if(b){let z=!1;if(A!==null){let _t=A.texture.format;z=_t===Ym||_t===qm||_t===Xm}if(z){let _t=A.texture.type,Tt=_t===Xi||_t===Vi||_t===zd||_t===Ts||_t===$m||_t===Wm,Pt=ae.getClearColor(),Dt=ae.getClearAlpha(),$t=Pt.r,Ft=Pt.g,Bt=Pt.b;Tt?(f[0]=$t,f[1]=Ft,f[2]=Bt,f[3]=Dt,F.clearBufferuiv(F.COLOR,0,f)):(g[0]=$t,g[1]=Ft,g[2]=Bt,g[3]=Dt,F.clearBufferiv(F.COLOR,0,g))}else X|=F.COLOR_BUFFER_BIT}O&&(X|=F.DEPTH_BUFFER_BIT),G&&(X|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),F.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ut,!1),e.removeEventListener("webglcontextrestored",P,!1),e.removeEventListener("webglcontextcreationerror",pt,!1),vt.dispose(),It.dispose(),Vt.dispose(),w.dispose(),V.dispose(),ot.dispose(),Ht.dispose(),re.dispose(),St.dispose(),Wt.dispose(),Wt.removeEventListener("sessionstart",rn),Wt.removeEventListener("sessionend",me),yt&&(yt.dispose(),yt=null),an.stop()};function ut(b){b.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),M=!0}function P(){console.log("THREE.WebGLRenderer: Context Restored."),M=!1;let b=Me.autoReset,O=et.enabled,G=et.autoUpdate,X=et.needsUpdate,z=et.type;Ae(),Me.autoReset=b,et.enabled=O,et.autoUpdate=G,et.needsUpdate=X,et.type=z}function pt(b){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function mt(b){let O=b.target;O.removeEventListener("dispose",mt),Lt(O)}function Lt(b){Ct(b),Vt.remove(b)}function Ct(b){let O=Vt.get(b).programs;O!==void 0&&(O.forEach(function(G){St.releaseProgram(G)}),b.isShaderMaterial&&St.releaseShaderCache(b))}this.renderBufferDirect=function(b,O,G,X,z,_t){O===null&&(O=lt);let Tt=z.isMesh&&z.matrixWorld.determinant()<0,Pt=S_(b,O,G,X,z);bt.setMaterial(X,Tt);let Dt=G.index,$t=1;if(X.wireframe===!0){if(Dt=it.getWireframeAttribute(G),Dt===void 0)return;$t=2}let Ft=G.drawRange,Bt=G.attributes.position,Le=Ft.start*$t,An=(Ft.start+Ft.count)*$t;_t!==null&&(Le=Math.max(Le,_t.start*$t),An=Math.min(An,(_t.start+_t.count)*$t)),Dt!==null?(Le=Math.max(Le,0),An=Math.min(An,Dt.count)):Bt!=null&&(Le=Math.max(Le,0),An=Math.min(An,Bt.count));let We=An-Le;if(We<0||We===1/0)return;Ht.setup(z,X,Pt,G,Dt);let hi,Se=Ot;if(Dt!==null&&(hi=at.get(Dt),Se=At,Se.setIndex(hi)),z.isMesh)X.wireframe===!0?(bt.setLineWidth(X.wireframeLinewidth*Mt()),Se.setMode(F.LINES)):Se.setMode(F.TRIANGLES);else if(z.isLine){let Xt=X.linewidth;Xt===void 0&&(Xt=1),bt.setLineWidth(Xt*Mt()),z.isLineSegments?Se.setMode(F.LINES):z.isLineLoop?Se.setMode(F.LINE_LOOP):Se.setMode(F.LINE_STRIP)}else z.isPoints?Se.setMode(F.POINTS):z.isSprite&&Se.setMode(F.TRIANGLES);if(z.isBatchedMesh)Se.renderMultiDraw(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount);else if(z.isInstancedMesh)Se.renderInstances(Le,We,z.count);else if(G.isInstancedBufferGeometry){let Xt=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,Bh=Math.min(G.instanceCount,Xt);Se.renderInstances(Le,We,Bh)}else Se.render(Le,We)};function fe(b,O,G){b.transparent===!0&&b.side===ke&&b.forceSinglePass===!1?(b.side=xn,b.needsUpdate=!0,So(b,O,G),b.side=qi,b.needsUpdate=!0,So(b,O,G),b.side=ke):So(b,O,G)}this.compile=function(b,O,G=null){G===null&&(G=b),p=It.get(G),p.init(),x.push(p),G.traverseVisible(function(z){z.isLight&&z.layers.test(O.layers)&&(p.pushLight(z),z.castShadow&&p.pushShadow(z))}),b!==G&&b.traverseVisible(function(z){z.isLight&&z.layers.test(O.layers)&&(p.pushLight(z),z.castShadow&&p.pushShadow(z))}),p.setupLights(_._useLegacyLights);let X=new Set;return b.traverse(function(z){let _t=z.material;if(_t)if(Array.isArray(_t))for(let Tt=0;Tt<_t.length;Tt++){let Pt=_t[Tt];fe(Pt,G,z),X.add(Pt)}else fe(_t,G,z),X.add(_t)}),x.pop(),p=null,X},this.compileAsync=function(b,O,G=null){let X=this.compile(b,O,G);return new Promise(z=>{function _t(){if(X.forEach(function(Tt){Vt.get(Tt).currentProgram.isReady()&&X.delete(Tt)}),X.size===0){z(b);return}setTimeout(_t,10)}Rt.get("KHR_parallel_shader_compile")!==null?_t():setTimeout(_t,10)})};let pe=null;function $e(b){pe&&pe(b)}function rn(){an.stop()}function me(){an.start()}let an=new i1;an.setAnimationLoop($e),typeof self<"u"&&an.setContext(self),this.setAnimationLoop=function(b){pe=b,Wt.setAnimationLoop(b),b===null?an.stop():an.start()},Wt.addEventListener("sessionstart",rn),Wt.addEventListener("sessionend",me),this.render=function(b,O){if(O!==void 0&&O.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(M===!0)return;b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),Wt.enabled===!0&&Wt.isPresenting===!0&&(Wt.cameraAutoUpdate===!0&&Wt.updateCamera(O),O=Wt.getCamera()),b.isScene===!0&&b.onBeforeRender(_,b,O,A),p=It.get(b,x.length),p.init(),x.push(p),ft.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),B.setFromProjectionMatrix(ft),ht=this.localClippingEnabled,J=Gt.init(this.clippingPlanes,ht),y=vt.get(b,m.length),y.init(),m.push(y),Jn(b,O,0,_.sortObjects),y.finish(),_.sortObjects===!0&&y.sort(D,U),this.info.render.frame++,J===!0&&Gt.beginShadows();let G=p.state.shadowsArray;if(et.render(G,b,O),J===!0&&Gt.endShadows(),this.info.autoReset===!0&&this.info.reset(),ae.render(y,b),p.setupLights(_._useLegacyLights),O.isArrayCamera){let X=O.cameras;for(let z=0,_t=X.length;z<_t;z++){let Tt=X[z];cp(y,b,Tt,Tt.viewport)}}else cp(y,b,O);A!==null&&(T.updateMultisampleRenderTarget(A),T.updateRenderTargetMipmap(A)),b.isScene===!0&&b.onAfterRender(_,b,O),Ht.resetDefaultState(),W=-1,v=null,x.pop(),x.length>0?p=x[x.length-1]:p=null,m.pop(),m.length>0?y=m[m.length-1]:y=null};function Jn(b,O,G,X){if(b.visible===!1)return;if(b.layers.test(O.layers)){if(b.isGroup)G=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(O);else if(b.isLight)p.pushLight(b),b.castShadow&&p.pushShadow(b);else if(b.isSprite){if(!b.frustumCulled||B.intersectsSprite(b)){X&&j.setFromMatrixPosition(b.matrixWorld).applyMatrix4(ft);let Tt=ot.update(b),Pt=b.material;Pt.visible&&y.push(b,Tt,Pt,G,j.z,null)}}else if((b.isMesh||b.isLine||b.isPoints)&&(!b.frustumCulled||B.intersectsObject(b))){let Tt=ot.update(b),Pt=b.material;if(X&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),j.copy(b.boundingSphere.center)):(Tt.boundingSphere===null&&Tt.computeBoundingSphere(),j.copy(Tt.boundingSphere.center)),j.applyMatrix4(b.matrixWorld).applyMatrix4(ft)),Array.isArray(Pt)){let Dt=Tt.groups;for(let $t=0,Ft=Dt.length;$t<Ft;$t++){let Bt=Dt[$t],Le=Pt[Bt.materialIndex];Le&&Le.visible&&y.push(b,Tt,Le,G,j.z,Bt)}}else Pt.visible&&y.push(b,Tt,Pt,G,j.z,null)}}let _t=b.children;for(let Tt=0,Pt=_t.length;Tt<Pt;Tt++)Jn(_t[Tt],O,G,X)}function cp(b,O,G,X){let z=b.opaque,_t=b.transmissive,Tt=b.transparent;p.setupLightsView(G),J===!0&&Gt.setGlobalState(_.clippingPlanes,G),_t.length>0&&M_(z,_t,O,G),X&&bt.viewport(S.copy(X)),z.length>0&&Mo(z,O,G),_t.length>0&&Mo(_t,O,G),Tt.length>0&&Mo(Tt,O,G),bt.buffers.depth.setTest(!0),bt.buffers.depth.setMask(!0),bt.buffers.color.setMask(!0),bt.setPolygonOffset(!1)}function M_(b,O,G,X){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;let _t=Nt.isWebGL2;yt===null&&(yt=new vi(1,1,{generateMipmaps:!0,type:Rt.has("EXT_color_buffer_half_float")?Ua:Xi,minFilter:Rs,samples:_t?4:0})),_.getDrawingBufferSize(L),_t?yt.setSize(L.x,L.y):yt.setSize(id(L.x),id(L.y));let Tt=_.getRenderTarget();_.setRenderTarget(yt),_.getClearColor(tt),I=_.getClearAlpha(),I<1&&_.setClearColor(16777215,.5),_.clear();let Pt=_.toneMapping;_.toneMapping=Wi,Mo(b,G,X),T.updateMultisampleRenderTarget(yt),T.updateRenderTargetMipmap(yt);let Dt=!1;for(let $t=0,Ft=O.length;$t<Ft;$t++){let Bt=O[$t],Le=Bt.object,An=Bt.geometry,We=Bt.material,hi=Bt.group;if(We.side===ke&&Le.layers.test(X.layers)){let Se=We.side;We.side=xn,We.needsUpdate=!0,hp(Le,G,X,An,We,hi),We.side=Se,We.needsUpdate=!0,Dt=!0}}Dt===!0&&(T.updateMultisampleRenderTarget(yt),T.updateRenderTargetMipmap(yt)),_.setRenderTarget(Tt),_.setClearColor(tt,I),_.toneMapping=Pt}function Mo(b,O,G){let X=O.isScene===!0?O.overrideMaterial:null;for(let z=0,_t=b.length;z<_t;z++){let Tt=b[z],Pt=Tt.object,Dt=Tt.geometry,$t=X===null?Tt.material:X,Ft=Tt.group;Pt.layers.test(G.layers)&&hp(Pt,O,G,Dt,$t,Ft)}}function hp(b,O,G,X,z,_t){b.onBeforeRender(_,O,G,X,z,_t),b.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),z.onBeforeRender(_,O,G,X,b,_t),z.transparent===!0&&z.side===ke&&z.forceSinglePass===!1?(z.side=xn,z.needsUpdate=!0,_.renderBufferDirect(G,O,X,z,b,_t),z.side=qi,z.needsUpdate=!0,_.renderBufferDirect(G,O,X,z,b,_t),z.side=ke):_.renderBufferDirect(G,O,X,z,b,_t),b.onAfterRender(_,O,G,X,z,_t)}function So(b,O,G){O.isScene!==!0&&(O=lt);let X=Vt.get(b),z=p.state.lights,_t=p.state.shadowsArray,Tt=z.state.version,Pt=St.getParameters(b,z.state,_t,O,G),Dt=St.getProgramCacheKey(Pt),$t=X.programs;X.environment=b.isMeshStandardMaterial?O.environment:null,X.fog=O.fog,X.envMap=(b.isMeshStandardMaterial?V:w).get(b.envMap||X.environment),$t===void 0&&(b.addEventListener("dispose",mt),$t=new Map,X.programs=$t);let Ft=$t.get(Dt);if(Ft!==void 0){if(X.currentProgram===Ft&&X.lightsStateVersion===Tt)return dp(b,Pt),Ft}else Pt.uniforms=St.getUniforms(b),b.onBuild(G,Pt,_),b.onBeforeCompile(Pt,_),Ft=St.acquireProgram(Pt,Dt),$t.set(Dt,Ft),X.uniforms=Pt.uniforms;let Bt=X.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Bt.clippingPlanes=Gt.uniform),dp(b,Pt),X.needsLights=E_(b),X.lightsStateVersion=Tt,X.needsLights&&(Bt.ambientLightColor.value=z.state.ambient,Bt.lightProbe.value=z.state.probe,Bt.directionalLights.value=z.state.directional,Bt.directionalLightShadows.value=z.state.directionalShadow,Bt.spotLights.value=z.state.spot,Bt.spotLightShadows.value=z.state.spotShadow,Bt.rectAreaLights.value=z.state.rectArea,Bt.ltc_1.value=z.state.rectAreaLTC1,Bt.ltc_2.value=z.state.rectAreaLTC2,Bt.pointLights.value=z.state.point,Bt.pointLightShadows.value=z.state.pointShadow,Bt.hemisphereLights.value=z.state.hemi,Bt.directionalShadowMap.value=z.state.directionalShadowMap,Bt.directionalShadowMatrix.value=z.state.directionalShadowMatrix,Bt.spotShadowMap.value=z.state.spotShadowMap,Bt.spotLightMatrix.value=z.state.spotLightMatrix,Bt.spotLightMap.value=z.state.spotLightMap,Bt.pointShadowMap.value=z.state.pointShadowMap,Bt.pointShadowMatrix.value=z.state.pointShadowMatrix),X.currentProgram=Ft,X.uniformsList=null,Ft}function up(b){if(b.uniformsList===null){let O=b.currentProgram.getUniforms();b.uniformsList=Lr.seqWithValue(O.seq,b.uniforms)}return b.uniformsList}function dp(b,O){let G=Vt.get(b);G.outputColorSpace=O.outputColorSpace,G.batching=O.batching,G.instancing=O.instancing,G.instancingColor=O.instancingColor,G.skinning=O.skinning,G.morphTargets=O.morphTargets,G.morphNormals=O.morphNormals,G.morphColors=O.morphColors,G.morphTargetsCount=O.morphTargetsCount,G.numClippingPlanes=O.numClippingPlanes,G.numIntersection=O.numClipIntersection,G.vertexAlphas=O.vertexAlphas,G.vertexTangents=O.vertexTangents,G.toneMapping=O.toneMapping}function S_(b,O,G,X,z){O.isScene!==!0&&(O=lt),T.resetTextureUnits();let _t=O.fog,Tt=X.isMeshStandardMaterial?O.environment:null,Pt=A===null?_.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Pe,Dt=(X.isMeshStandardMaterial?V:w).get(X.envMap||Tt),$t=X.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,Ft=!!G.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Bt=!!G.morphAttributes.position,Le=!!G.morphAttributes.normal,An=!!G.morphAttributes.color,We=Wi;X.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(We=_.toneMapping);let hi=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,Se=hi!==void 0?hi.length:0,Xt=Vt.get(X),Bh=p.state.lights;if(J===!0&&(ht===!0||b!==v)){let Un=b===v&&X.id===W;Gt.setState(X,b,Un)}let Re=!1;X.version===Xt.__version?(Xt.needsLights&&Xt.lightsStateVersion!==Bh.state.version||Xt.outputColorSpace!==Pt||z.isBatchedMesh&&Xt.batching===!1||!z.isBatchedMesh&&Xt.batching===!0||z.isInstancedMesh&&Xt.instancing===!1||!z.isInstancedMesh&&Xt.instancing===!0||z.isSkinnedMesh&&Xt.skinning===!1||!z.isSkinnedMesh&&Xt.skinning===!0||z.isInstancedMesh&&Xt.instancingColor===!0&&z.instanceColor===null||z.isInstancedMesh&&Xt.instancingColor===!1&&z.instanceColor!==null||Xt.envMap!==Dt||X.fog===!0&&Xt.fog!==_t||Xt.numClippingPlanes!==void 0&&(Xt.numClippingPlanes!==Gt.numPlanes||Xt.numIntersection!==Gt.numIntersection)||Xt.vertexAlphas!==$t||Xt.vertexTangents!==Ft||Xt.morphTargets!==Bt||Xt.morphNormals!==Le||Xt.morphColors!==An||Xt.toneMapping!==We||Nt.isWebGL2===!0&&Xt.morphTargetsCount!==Se)&&(Re=!0):(Re=!0,Xt.__version=X.version);let us=Xt.currentProgram;Re===!0&&(us=So(X,O,z));let fp=!1,la=!1,Hh=!1,tn=us.getUniforms(),ds=Xt.uniforms;if(bt.useProgram(us.program)&&(fp=!0,la=!0,Hh=!0),X.id!==W&&(W=X.id,la=!0),fp||v!==b){tn.setValue(F,"projectionMatrix",b.projectionMatrix),tn.setValue(F,"viewMatrix",b.matrixWorldInverse);let Un=tn.map.cameraPosition;Un!==void 0&&Un.setValue(F,j.setFromMatrixPosition(b.matrixWorld)),Nt.logarithmicDepthBuffer&&tn.setValue(F,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&tn.setValue(F,"isOrthographic",b.isOrthographicCamera===!0),v!==b&&(v=b,la=!0,Hh=!0)}if(z.isSkinnedMesh){tn.setOptional(F,z,"bindMatrix"),tn.setOptional(F,z,"bindMatrixInverse");let Un=z.skeleton;Un&&(Nt.floatVertexTextures?(Un.boneTexture===null&&Un.computeBoneTexture(),tn.setValue(F,"boneTexture",Un.boneTexture,T)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}z.isBatchedMesh&&(tn.setOptional(F,z,"batchingTexture"),tn.setValue(F,"batchingTexture",z._matricesTexture,T));let zh=G.morphAttributes;if((zh.position!==void 0||zh.normal!==void 0||zh.color!==void 0&&Nt.isWebGL2===!0)&&Yt.update(z,G,us),(la||Xt.receiveShadow!==z.receiveShadow)&&(Xt.receiveShadow=z.receiveShadow,tn.setValue(F,"receiveShadow",z.receiveShadow)),X.isMeshGouraudMaterial&&X.envMap!==null&&(ds.envMap.value=Dt,ds.flipEnvMap.value=Dt.isCubeTexture&&Dt.isRenderTargetTexture===!1?-1:1),la&&(tn.setValue(F,"toneMappingExposure",_.toneMappingExposure),Xt.needsLights&&T_(ds,Hh),_t&&X.fog===!0&&gt.refreshFogUniforms(ds,_t),gt.refreshMaterialUniforms(ds,X,q,Y,yt),Lr.upload(F,up(Xt),ds,T)),X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(Lr.upload(F,up(Xt),ds,T),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&tn.setValue(F,"center",z.center),tn.setValue(F,"modelViewMatrix",z.modelViewMatrix),tn.setValue(F,"normalMatrix",z.normalMatrix),tn.setValue(F,"modelMatrix",z.matrixWorld),X.isShaderMaterial||X.isRawShaderMaterial){let Un=X.uniformsGroups;for(let Vh=0,A_=Un.length;Vh<A_;Vh++)if(Nt.isWebGL2){let pp=Un[Vh];re.update(pp,us),re.bind(pp,us)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return us}function T_(b,O){b.ambientLightColor.needsUpdate=O,b.lightProbe.needsUpdate=O,b.directionalLights.needsUpdate=O,b.directionalLightShadows.needsUpdate=O,b.pointLights.needsUpdate=O,b.pointLightShadows.needsUpdate=O,b.spotLights.needsUpdate=O,b.spotLightShadows.needsUpdate=O,b.rectAreaLights.needsUpdate=O,b.hemisphereLights.needsUpdate=O}function E_(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(b,O,G){Vt.get(b.texture).__webglTexture=O,Vt.get(b.depthTexture).__webglTexture=G;let X=Vt.get(b);X.__hasExternalTextures=!0,X.__hasExternalTextures&&(X.__autoAllocateDepthBuffer=G===void 0,X.__autoAllocateDepthBuffer||Rt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),X.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(b,O){let G=Vt.get(b);G.__webglFramebuffer=O,G.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(b,O=0,G=0){A=b,C=O,E=G;let X=!0,z=null,_t=!1,Tt=!1;if(b){let Dt=Vt.get(b);Dt.__useDefaultFramebuffer!==void 0?(bt.bindFramebuffer(F.FRAMEBUFFER,null),X=!1):Dt.__webglFramebuffer===void 0?T.setupRenderTarget(b):Dt.__hasExternalTextures&&T.rebindTextures(b,Vt.get(b.texture).__webglTexture,Vt.get(b.depthTexture).__webglTexture);let $t=b.texture;($t.isData3DTexture||$t.isDataArrayTexture||$t.isCompressedArrayTexture)&&(Tt=!0);let Ft=Vt.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Ft[O])?z=Ft[O][G]:z=Ft[O],_t=!0):Nt.isWebGL2&&b.samples>0&&T.useMultisampledRTT(b)===!1?z=Vt.get(b).__webglMultisampledFramebuffer:Array.isArray(Ft)?z=Ft[G]:z=Ft,S.copy(b.viewport),H.copy(b.scissor),Z=b.scissorTest}else S.copy(K).multiplyScalar(q).floor(),H.copy(Q).multiplyScalar(q).floor(),Z=nt;if(bt.bindFramebuffer(F.FRAMEBUFFER,z)&&Nt.drawBuffers&&X&&bt.drawBuffers(b,z),bt.viewport(S),bt.scissor(H),bt.setScissorTest(Z),_t){let Dt=Vt.get(b.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+O,Dt.__webglTexture,G)}else if(Tt){let Dt=Vt.get(b.texture),$t=O||0;F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,Dt.__webglTexture,G||0,$t)}W=-1},this.readRenderTargetPixels=function(b,O,G,X,z,_t,Tt){if(!(b&&b.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Pt=Vt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Tt!==void 0&&(Pt=Pt[Tt]),Pt){bt.bindFramebuffer(F.FRAMEBUFFER,Pt);try{let Dt=b.texture,$t=Dt.format,Ft=Dt.type;if($t!==qn&&wt.convert($t)!==F.getParameter(F.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}let Bt=Ft===Ua&&(Rt.has("EXT_color_buffer_half_float")||Nt.isWebGL2&&Rt.has("EXT_color_buffer_float"));if(Ft!==Xi&&wt.convert(Ft)!==F.getParameter(F.IMPLEMENTATION_COLOR_READ_TYPE)&&!(Ft===Gi&&(Nt.isWebGL2||Rt.has("OES_texture_float")||Rt.has("WEBGL_color_buffer_float")))&&!Bt){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=b.width-X&&G>=0&&G<=b.height-z&&F.readPixels(O,G,X,z,wt.convert($t),wt.convert(Ft),_t)}finally{let Dt=A!==null?Vt.get(A).__webglFramebuffer:null;bt.bindFramebuffer(F.FRAMEBUFFER,Dt)}}},this.copyFramebufferToTexture=function(b,O,G=0){let X=Math.pow(2,-G),z=Math.floor(O.image.width*X),_t=Math.floor(O.image.height*X);T.setTexture2D(O,0),F.copyTexSubImage2D(F.TEXTURE_2D,G,0,0,b.x,b.y,z,_t),bt.unbindTexture()},this.copyTextureToTexture=function(b,O,G,X=0){let z=O.image.width,_t=O.image.height,Tt=wt.convert(G.format),Pt=wt.convert(G.type);T.setTexture2D(G,0),F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,G.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,G.unpackAlignment),O.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,X,b.x,b.y,z,_t,Tt,Pt,O.image.data):O.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,X,b.x,b.y,O.mipmaps[0].width,O.mipmaps[0].height,Tt,O.mipmaps[0].data):F.texSubImage2D(F.TEXTURE_2D,X,b.x,b.y,Tt,Pt,O.image),X===0&&G.generateMipmaps&&F.generateMipmap(F.TEXTURE_2D),bt.unbindTexture()},this.copyTextureToTexture3D=function(b,O,G,X,z=0){if(_.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}let _t=b.max.x-b.min.x+1,Tt=b.max.y-b.min.y+1,Pt=b.max.z-b.min.z+1,Dt=wt.convert(X.format),$t=wt.convert(X.type),Ft;if(X.isData3DTexture)T.setTexture3D(X,0),Ft=F.TEXTURE_3D;else if(X.isDataArrayTexture||X.isCompressedArrayTexture)T.setTexture2DArray(X,0),Ft=F.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,X.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,X.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,X.unpackAlignment);let Bt=F.getParameter(F.UNPACK_ROW_LENGTH),Le=F.getParameter(F.UNPACK_IMAGE_HEIGHT),An=F.getParameter(F.UNPACK_SKIP_PIXELS),We=F.getParameter(F.UNPACK_SKIP_ROWS),hi=F.getParameter(F.UNPACK_SKIP_IMAGES),Se=G.isCompressedTexture?G.mipmaps[z]:G.image;F.pixelStorei(F.UNPACK_ROW_LENGTH,Se.width),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,Se.height),F.pixelStorei(F.UNPACK_SKIP_PIXELS,b.min.x),F.pixelStorei(F.UNPACK_SKIP_ROWS,b.min.y),F.pixelStorei(F.UNPACK_SKIP_IMAGES,b.min.z),G.isDataTexture||G.isData3DTexture?F.texSubImage3D(Ft,z,O.x,O.y,O.z,_t,Tt,Pt,Dt,$t,Se.data):G.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),F.compressedTexSubImage3D(Ft,z,O.x,O.y,O.z,_t,Tt,Pt,Dt,Se.data)):F.texSubImage3D(Ft,z,O.x,O.y,O.z,_t,Tt,Pt,Dt,$t,Se),F.pixelStorei(F.UNPACK_ROW_LENGTH,Bt),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,Le),F.pixelStorei(F.UNPACK_SKIP_PIXELS,An),F.pixelStorei(F.UNPACK_SKIP_ROWS,We),F.pixelStorei(F.UNPACK_SKIP_IMAGES,hi),z===0&&X.generateMipmaps&&F.generateMipmap(Ft),bt.unbindTexture()},this.initTexture=function(b){b.isCubeTexture?T.setTextureCube(b,0):b.isData3DTexture?T.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?T.setTexture2DArray(b,0):T.setTexture2D(b,0),bt.unbindTexture()},this.resetState=function(){C=0,E=0,A=null,bt.reset(),Ht.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return _i}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=t===Vd?"display-p3":"srgb",e.unpackColorSpace=le.workingColorSpace===jl?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===Ce?As:Zm}set outputEncoding(t){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=t===As?Ce:Pe}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(t){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=t}},xd=class extends Na{};xd.prototype.isWebGL1Renderer=!0;var $l=class extends Nn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e}},vd=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=td,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.version=0,this.uuid=xi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.InterleavedBuffer: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=xi()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=xi()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},on=new R,Wl=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)on.fromBufferAttribute(this,e),on.applyMatrix4(t),this.setXYZ(e,on.x,on.y,on.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)on.fromBufferAttribute(this,e),on.applyNormalMatrix(t),this.setXYZ(e,on.x,on.y,on.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)on.fromBufferAttribute(this,e),on.transformDirection(t),this.setXYZ(e,on.x,on.y,on.z);return this}setX(t,e){return this.normalized&&(e=ue(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ue(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ue(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ue(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=yi(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=yi(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=yi(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=yi(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array),s=ue(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array),s=ue(s,this.array),r=ue(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new vn(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Fa=class extends Cs{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ut(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},br,Ma=new R,Mr=new R,Sr=new R,Tr=new ct,Sa=new ct,c1=new xe,gl=new R,Ta=new R,yl=new R,Pm=new ct,$u=new ct,Im=new ct,Xl=class extends Nn{constructor(t=new Fa){if(super(),this.isSprite=!0,this.type="Sprite",br===void 0){br=new bn;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new vd(e,5);br.setIndex([0,1,2,0,2,3]),br.setAttribute("position",new Wl(n,3,0,!1)),br.setAttribute("uv",new Wl(n,2,3,!1))}this.geometry=br,this.material=t,this.center=new ct(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Mr.setFromMatrixScale(this.matrixWorld),c1.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Sr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Mr.multiplyScalar(-Sr.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;_l(gl.set(-.5,-.5,0),Sr,a,Mr,s,r),_l(Ta.set(.5,-.5,0),Sr,a,Mr,s,r),_l(yl.set(.5,.5,0),Sr,a,Mr,s,r),Pm.set(0,0),$u.set(1,0),Im.set(1,1);let o=t.ray.intersectTriangle(gl,Ta,yl,!1,Ma);if(o===null&&(_l(Ta.set(-.5,.5,0),Sr,a,Mr,s,r),$u.set(0,1),o=t.ray.intersectTriangle(gl,yl,Ta,!1,Ma),o===null))return;let l=t.ray.origin.distanceTo(Ma);l<t.near||l>t.far||e.push({distance:l,point:Ma.clone(),uv:Ss.getInterpolation(Ma,gl,Ta,yl,Pm,$u,Im,new ct),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function _l(i,t,e,n,s,r){Tr.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(Sa.x=r*Tr.x-s*Tr.y,Sa.y=s*Tr.x+r*Tr.y):Sa.copy(Tr),i.copy(t),i.x+=Sa.x,i.y+=Sa.y,i.applyMatrix4(c1)}var De=class extends vn{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Er=new xe,Lm=new xe,xl=[],Um=new wi,nS=new xe,Ea=new jt,Aa=new bi,Nr=class extends jt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new De(new Float32Array(n*16),16),this.instanceColor=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,nS)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new wi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Er),Um.copy(t.boundingBox).applyMatrix4(Er),this.boundingBox.union(Um)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new bi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Er),Aa.copy(t.boundingSphere).applyMatrix4(Er),this.boundingSphere.union(Aa)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}raycast(t,e){let n=this.matrixWorld,s=this.count;if(Ea.geometry=this.geometry,Ea.material=this.material,Ea.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Aa.copy(this.boundingSphere),Aa.applyMatrix4(n),t.ray.intersectsSphere(Aa)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Er),Lm.multiplyMatrices(n,Er),Ea.matrixWorld=Lm,Ea.raycast(t,xl);for(let a=0,o=xl.length;a<o;a++){let l=xl[a];l.instanceId=r,l.object=this,e.push(l)}xl.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new De(new Float32Array(this.instanceMatrix.count*3),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}};var Si=class extends wn{constructor(t,e,n,s,r,a,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Fn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let n=this.getLengths(),s=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let h=n[s],d=n[s+1]-h,f=(a-h)/d;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new ct:new R);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){let n=new R,s=[],r=[],a=[],o=new R,l=new xe;for(let f=0;f<=t;f++){let g=f/t;s[f]=this.getTangentAt(g,new R)}r[0]=new R,a[0]=new R;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();let g=Math.acos(sn(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,g))}a[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(sn(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],f*g)),a[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Ba=class extends Fn{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e){let n=e||new ct,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},wd=class extends Ba{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function $d(){let i=0,t=0,e=0,n=0;function s(r,a,o,l){i=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,s(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return i+t*r+e*a+n*o}}}var vl=new R,Wu=new $d,Xu=new $d,qu=new $d,bd=class extends Fn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new R){let n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(vl.subVectors(s[0],s[1]).add(s[0]),c=vl);let u=s[o%r],d=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(vl.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=vl),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(u),f),y=Math.pow(u.distanceToSquared(d),f),p=Math.pow(d.distanceToSquared(h),f);y<1e-4&&(y=1),g<1e-4&&(g=y),p<1e-4&&(p=y),Wu.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,g,y,p),Xu.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,g,y,p),qu.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,g,y,p)}else this.curveType==="catmullrom"&&(Wu.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Xu.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),qu.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(Wu.calc(l),Xu.calc(l),qu.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new R().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function km(i,t,e,n,s){let r=(n-t)*.5,a=(s-e)*.5,o=i*i,l=i*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*i+e}function iS(i,t){let e=1-i;return e*e*t}function sS(i,t){return 2*(1-i)*i*t}function rS(i,t){return i*i*t}function Pa(i,t,e,n){return iS(i,t)+sS(i,e)+rS(i,n)}function aS(i,t){let e=1-i;return e*e*e*t}function oS(i,t){let e=1-i;return 3*e*e*i*t}function lS(i,t){return 3*(1-i)*i*i*t}function cS(i,t){return i*i*i*t}function Ia(i,t,e,n,s){return aS(i,t)+oS(i,e)+lS(i,n)+cS(i,s)}var ql=class extends Fn{constructor(t=new ct,e=new ct,n=new ct,s=new ct){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new ct){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ia(t,s.x,r.x,a.x,o.x),Ia(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Md=class extends Fn{constructor(t=new R,e=new R,n=new R,s=new R){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new R){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ia(t,s.x,r.x,a.x,o.x),Ia(t,s.y,r.y,a.y,o.y),Ia(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Yl=class extends Fn{constructor(t=new ct,e=new ct){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ct){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ct){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Sd=class extends Fn{constructor(t=new R,e=new R){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new R){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new R){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Kl=class extends Fn{constructor(t=new ct,e=new ct,n=new ct){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new ct){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Pa(t,s.x,r.x,a.x),Pa(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Td=class extends Fn{constructor(t=new R,e=new R,n=new R){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new R){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Pa(t,s.x,r.x,a.x),Pa(t,s.y,r.y,a.y),Pa(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Zl=class extends Fn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ct){let n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(km(o,l.x,c.x,h.x,u.x),km(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new ct().fromArray(s))}return this}},Dm=Object.freeze({__proto__:null,ArcCurve:wd,CatmullRomCurve3:bd,CubicBezierCurve:ql,CubicBezierCurve3:Md,EllipseCurve:Ba,LineCurve:Yl,LineCurve3:Sd,QuadraticBezierCurve:Kl,QuadraticBezierCurve3:Td,SplineCurve:Zl}),Ed=class extends Fn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Dm[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new Dm[s.type]().fromJSON(s))}return this}},Zi=class extends Ed{constructor(t){super(),this.type="Path",this.currentPoint=new ct,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new Yl(this.currentPoint.clone(),new ct(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new Kl(this.currentPoint.clone(),new ct(t,e),new ct(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,a){let o=new ql(this.currentPoint.clone(),new ct(t,e),new ct(n,s),new ct(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new Zl(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,s,r,a),this}absarc(t,e,n,s,r,a){return this.absellipse(t,e,n,n,s,r,a),this}ellipse(t,e,n,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,r,a,o,l),this}absellipse(t,e,n,s,r,a,o,l){let c=new Ba(t,e,n,s,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}};var Ps=class extends Zi{constructor(t){super(t),this.uuid=xi(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new Zi().fromJSON(s))}return this}},hS={triangulate:function(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=h1(i,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c,h,u,d,f;if(n&&(r=mS(i,t,r,e)),i.length>80*e){o=c=i[0],l=h=i[1];for(let g=e;g<s;g+=e)u=i[g],d=i[g+1],u<o&&(o=u),d<l&&(l=d),u>c&&(c=u),d>h&&(h=d);f=Math.max(c-o,h-l),f=f!==0?32767/f:0}return Ha(r,a,e,o,l,f,0),a}};function h1(i,t,e,n,s){let r,a;if(s===ES(i,t,e,n)>0)for(r=t;r<e;r+=n)a=Om(r,i[r],i[r+1],a);else for(r=e-n;r>=t;r-=n)a=Om(r,i[r],i[r+1],a);return a&&tc(a,a.next)&&(Va(a),a=a.next),a}function Is(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(tc(e,e.next)||Te(e.prev,e,e.next)===0)){if(Va(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Ha(i,t,e,n,s,r,a){if(!i)return;!a&&r&&vS(i,n,s,r);let o=i,l,c;for(;i.prev!==i.next;){if(l=i.prev,c=i.next,r?dS(i,n,s,r):uS(i)){t.push(l.i/e|0),t.push(i.i/e|0),t.push(c.i/e|0),Va(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=fS(Is(i),t,e),Ha(i,t,e,n,s,r,2)):a===2&&pS(i,t,e,n,s,r):Ha(Is(i),t,e,n,s,r,1);break}}}function uS(i){let t=i.prev,e=i,n=i.next;if(Te(t,e,n)>=0)return!1;let s=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=s<r?s<a?s:a:r<a?r:a,u=o<l?o<c?o:c:l<c?l:c,d=s>r?s>a?s:a:r>a?r:a,f=o>l?o>c?o:c:l>c?l:c,g=n.next;for(;g!==t;){if(g.x>=h&&g.x<=d&&g.y>=u&&g.y<=f&&Cr(s,o,r,l,a,c,g.x,g.y)&&Te(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function dS(i,t,e,n){let s=i.prev,r=i,a=i.next;if(Te(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,d=a.y,f=o<l?o<c?o:c:l<c?l:c,g=h<u?h<d?h:d:u<d?u:d,y=o>l?o>c?o:c:l>c?l:c,p=h>u?h>d?h:d:u>d?u:d,m=Ad(f,g,t,e,n),x=Ad(y,p,t,e,n),_=i.prevZ,M=i.nextZ;for(;_&&_.z>=m&&M&&M.z<=x;){if(_.x>=f&&_.x<=y&&_.y>=g&&_.y<=p&&_!==s&&_!==a&&Cr(o,h,l,u,c,d,_.x,_.y)&&Te(_.prev,_,_.next)>=0||(_=_.prevZ,M.x>=f&&M.x<=y&&M.y>=g&&M.y<=p&&M!==s&&M!==a&&Cr(o,h,l,u,c,d,M.x,M.y)&&Te(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;_&&_.z>=m;){if(_.x>=f&&_.x<=y&&_.y>=g&&_.y<=p&&_!==s&&_!==a&&Cr(o,h,l,u,c,d,_.x,_.y)&&Te(_.prev,_,_.next)>=0)return!1;_=_.prevZ}for(;M&&M.z<=x;){if(M.x>=f&&M.x<=y&&M.y>=g&&M.y<=p&&M!==s&&M!==a&&Cr(o,h,l,u,c,d,M.x,M.y)&&Te(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function fS(i,t,e){let n=i;do{let s=n.prev,r=n.next.next;!tc(s,r)&&u1(s,n,n.next,r)&&za(s,r)&&za(r,s)&&(t.push(s.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),Va(n),Va(n.next),n=i=r),n=n.next}while(n!==i);return Is(n)}function pS(i,t,e,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&MS(a,o)){let l=d1(a,o);a=Is(a,a.next),l=Is(l,l.next),Ha(a,t,e,n,s,r,0),Ha(l,t,e,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function mS(i,t,e,n){let s=[],r,a,o,l,c;for(r=0,a=t.length;r<a;r++)o=t[r]*n,l=r<a-1?t[r+1]*n:i.length,c=h1(i,o,l,n,!1),c===c.next&&(c.steiner=!0),s.push(bS(c));for(s.sort(gS),r=0;r<s.length;r++)e=yS(s[r],e);return e}function gS(i,t){return i.x-t.x}function yS(i,t){let e=_S(i,t);if(!e)return t;let n=d1(e,i);return Is(n,n.next),Is(e,e.next)}function _S(i,t){let e=t,n=-1/0,s,r=i.x,a=i.y;do{if(a<=e.y&&a>=e.next.y&&e.next.y!==e.y){let d=e.x+(a-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=r&&d>n&&(n=d,s=e.x<e.next.x?e:e.next,d===r))return s}e=e.next}while(e!==t);if(!s)return null;let o=s,l=s.x,c=s.y,h=1/0,u;e=s;do r>=e.x&&e.x>=l&&r!==e.x&&Cr(a<c?r:n,a,l,c,a<c?n:r,a,e.x,e.y)&&(u=Math.abs(a-e.y)/(r-e.x),za(e,i)&&(u<h||u===h&&(e.x>s.x||e.x===s.x&&xS(s,e)))&&(s=e,h=u)),e=e.next;while(e!==o);return s}function xS(i,t){return Te(i.prev,i,t.prev)<0&&Te(t.next,i,i.next)<0}function vS(i,t,e,n){let s=i;do s.z===0&&(s.z=Ad(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,wS(s)}function wS(i){let t,e,n,s,r,a,o,l,c=1;do{for(e=i,i=null,r=null,a=0;e;){for(a++,n=e,o=0,t=0;t<c&&(o++,n=n.nextZ,!!n);t++);for(l=c;o>0||l>0&&n;)o!==0&&(l===0||!n||e.z<=n.z)?(s=e,e=e.nextZ,o--):(s=n,n=n.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;e=n}r.nextZ=null,c*=2}while(a>1);return i}function Ad(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function bS(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Cr(i,t,e,n,s,r,a,o){return(s-a)*(t-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(n-o)}function MS(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!SS(i,t)&&(za(i,t)&&za(t,i)&&TS(i,t)&&(Te(i.prev,i,t.prev)||Te(i,t.prev,t))||tc(i,t)&&Te(i.prev,i,i.next)>0&&Te(t.prev,t,t.next)>0)}function Te(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function tc(i,t){return i.x===t.x&&i.y===t.y}function u1(i,t,e,n){let s=bl(Te(i,t,e)),r=bl(Te(i,t,n)),a=bl(Te(e,n,i)),o=bl(Te(e,n,t));return!!(s!==r&&a!==o||s===0&&wl(i,e,t)||r===0&&wl(i,n,t)||a===0&&wl(e,i,n)||o===0&&wl(e,t,n))}function wl(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function bl(i){return i>0?1:i<0?-1:0}function SS(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&u1(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function za(i,t){return Te(i.prev,i,i.next)<0?Te(i,t,i.next)>=0&&Te(i,i.prev,t)>=0:Te(i,t,i.prev)<0||Te(i,i.next,t)<0}function TS(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function d1(i,t){let e=new Rd(i.i,i.x,i.y),n=new Rd(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Om(i,t,e,n){let s=new Rd(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Va(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Rd(i,t,e){this.i=i,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function ES(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var La=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];Nm(t),Fm(n,t);let a=t.length;e.forEach(Nm);for(let l=0;l<e.length;l++)s.push(a),a+=e[l].length,Fm(n,e[l]);let o=hS.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function Nm(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Fm(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var Fr=class i extends bn{constructor(t=new Ps([new ct(0,.5),new ct(-.5,-.5),new ct(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let n=[],s=[],r=[],a=[],o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new qe(s,3)),this.setAttribute("normal",new qe(r,3)),this.setAttribute("uv",new qe(a,2));function c(h){let u=s.length/3,d=h.extractPoints(e),f=d.shape,g=d.holes;La.isClockWise(f)===!1&&(f=f.reverse());for(let p=0,m=g.length;p<m;p++){let x=g[p];La.isClockWise(x)===!0&&(g[p]=x.reverse())}let y=La.triangulateShape(f,g);for(let p=0,m=g.length;p<m;p++){let x=g[p];f=f.concat(x)}for(let p=0,m=f.length;p<m;p++){let x=f[p];s.push(x.x,x.y,0),r.push(0,0,1),a.push(x.x,x.y)}for(let p=0,m=y.length;p<m;p++){let x=y[p],_=x[0]+u,M=x[1]+u,C=x[2]+u;n.push(_,M,C),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return AS(e,t)}static fromJSON(t,e){let n=[];for(let s=0,r=t.shapes.length;s<r;s++){let a=e[t.shapes[s]];n.push(a)}return new i(n,t.curveSegments)}};function AS(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,n=i.length;e<n;e++){let s=i[e];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t}function Ml(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function RS(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var Br=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Cd=class extends Br{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:z0,endingEnd:z0}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case V0:r=t,o=2*e-n;break;case G0:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case V0:a=t,l=2*n-e;break;case G0:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,g=(n-e)/(s-e),y=g*g,p=y*g,m=-d*p+2*d*y-d*g,x=(1+d)*p+(-1.5-2*d)*y+(-.5+d)*g+1,_=(-1-f)*p+(1.5+f)*y+.5*g,M=f*p-f*y;for(let C=0;C!==o;++C)r[C]=m*a[h+C]+x*a[c+C]+_*a[l+C]+M*a[u+C];return r}},Pd=class extends Br{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(s-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},Id=class extends Br{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Yn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Ml(e,this.TimeBufferType),this.values=Ml(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Ml(t.times,Array),values:Ml(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Id(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Pd(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Cd(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Tl:e=this.InterpolantFactoryMethodDiscrete;break;case El:e=this.InterpolantFactoryMethodLinear;break;case xu:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Tl;case this.InterpolantFactoryMethodLinear:return El;case this.InterpolantFactoryMethodSmooth:return xu}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&RS(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===xu,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let u=o*n,d=u-n,f=u+n;for(let g=0;g!==n;++g){let y=e[u+g];if(y!==e[d+g]||y!==e[f+g]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)e[d+f]=e[u+f]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};Yn.prototype.TimeBufferType=Float32Array;Yn.prototype.ValueBufferType=Float32Array;Yn.prototype.DefaultInterpolation=El;var Ls=class extends Yn{};Ls.prototype.ValueTypeName="bool";Ls.prototype.ValueBufferType=Array;Ls.prototype.DefaultInterpolation=Tl;Ls.prototype.InterpolantFactoryMethodLinear=void 0;Ls.prototype.InterpolantFactoryMethodSmooth=void 0;var Ld=class extends Yn{};Ld.prototype.ValueTypeName="color";var Ud=class extends Yn{};Ud.prototype.ValueTypeName="number";var kd=class extends Br{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)Ki.slerpFlat(r,0,a,c-o,a,c,l);return r}},Ga=class extends Yn{InterpolantFactoryMethodLinear(t){return new kd(this.times,this.values,this.getValueSize(),t)}};Ga.prototype.ValueTypeName="quaternion";Ga.prototype.DefaultInterpolation=El;Ga.prototype.InterpolantFactoryMethodSmooth=void 0;var Us=class extends Yn{};Us.prototype.ValueTypeName="string";Us.prototype.ValueBufferType=Array;Us.prototype.DefaultInterpolation=Tl;Us.prototype.InterpolantFactoryMethodLinear=void 0;Us.prototype.InterpolantFactoryMethodSmooth=void 0;var Dd=class extends Yn{};Dd.prototype.ValueTypeName="vector";var Od=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],g=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return g}return null}}},CS=new Od,Nd=class{constructor(t){this.manager=t!==void 0?t:CS,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Nd.DEFAULT_MATERIAL_NAME="__DEFAULT";var Mn=class extends bn{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var Wd="\\[\\]\\.:\\/",PS=new RegExp("["+Wd+"]","g"),Xd="[^"+Wd+"]",IS="[^"+Wd.replace("\\.","")+"]",LS=/((?:WC+[\/:])*)/.source.replace("WC",Xd),US=/(WCOD+)?/.source.replace("WCOD",IS),kS=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Xd),DS=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Xd),OS=new RegExp("^"+LS+US+kS+DS+"$"),NS=["material","materials","bones","map"],Fd=class{constructor(t,e,n){let s=n||we.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},we=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(PS,"")}static parseTrackName(t){let e=OS.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);NS.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};we.Composite=Fd;we.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};we.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};we.prototype.GetterByBindingType=[we.prototype._getValue_direct,we.prototype._getValue_array,we.prototype._getValue_arrayElement,we.prototype._getValue_toArray];we.prototype.SetterByBindingTypeAndVersioning=[[we.prototype._setValue_direct,we.prototype._setValue_direct_setNeedsUpdate,we.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[we.prototype._setValue_array,we.prototype._setValue_array_setNeedsUpdate,we.prototype._setValue_array_setMatrixWorldNeedsUpdate],[we.prototype._setValue_arrayElement,we.prototype._setValue_arrayElement_setNeedsUpdate,we.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[we.prototype._setValue_fromArray,we.prototype._setValue_fromArray_setNeedsUpdate,we.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var cC=new Float32Array(1);var Hr=class{constructor(t,e,n=0,s=1/0){this.ray=new Dl(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new ka,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}intersectObject(t,e=!0,n=[]){return Bd(t,this,n,e),n.sort(Bm),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)Bd(t[s],this,n,e);return n.sort(Bm),n}};function Bm(i,t){return i.distance-t.distance}function Bd(i,t,e,n){if(i.layers.test(t.layers)&&i.raycast(t,e),n===!0){let s=i.children;for(let r=0,a=s.length;r<a;r++)Bd(s[r],t,e,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Hd}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Hd);var FS=/\/src\/[^/]*$/.test(import.meta.url),BS=new URL(FS?"../assets/":"./assets/",import.meta.url).href;function ai(i){return BS+i}var ec=new Map,nc=new Map;function Gr(i){if(!ec.has(i)){let t=new Image;t.src=ai(`sprites/${i}`);let e=t.decode().then(()=>t);e.catch(()=>ec.delete(i)),ec.set(i,e)}return ec.get(i)}function qd(i){return i.colorSpace=yn,i.premultiplyAlpha=!0,i.magFilter=gn,i.minFilter=Rs,i.generateMipmaps=!0,i.needsUpdate=!0,i}var HS=Math.min(window.screen.width,window.screen.height)*Math.min(window.devicePixelRatio,1.5)<700;function zS(i){let t=document.createElement("canvas");t.width=Math.ceil(i.naturalWidth/2),t.height=Math.ceil(i.naturalHeight/2);let e=t.getContext("2d");return e.imageSmoothingQuality="high",e.drawImage(i,0,0,t.width,t.height),t}function $r(i,{adaptive:t=!1}={}){if(!nc.has(i)){let e=Gr(i).then(n=>{let s=qd(new wn(t&&HS?zS(n):n));return s.flipY=!1,s});e.catch(()=>nc.delete(i)),nc.set(i,e)}return nc.get(i)}var Sn=`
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
`,ic=`
  vec4 groundShadow(vec3 anchor, vec2 local) {
    vec3 right = vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]);
    right = normalize(right);
    vec3 away = vec3(right.z, 0.0, -right.x);
    vec3 fall = away * 0.42 - right * 0.4;
    vec3 p = anchor + right * local.x + fall * local.y;
    p.y += 0.018;
    return projectionMatrix * viewMatrix * vec4(p, 1.0);
  }
`,sc=`
  varying float vFogDepth;
`,rc=`
  varying float vFogDepth;
  uniform vec3 uFogColor;
  uniform vec2 uFogRange;
  vec3 applyFog(vec3 c) {
    return mix(c, uFogColor, smoothstep(uFogRange.x, uFogRange.y, vFogDepth));
  }
`;var ac=24,Qt={uTime:{value:0},uFogColor:{value:new Ut},uFogRange:{value:new ct(38,100)},uFocus:{value:Array.from({length:ac},()=>new ee)},uAspect:{value:1},uBlast:{value:new ee},uDaylight:{value:new R(1,1,1)},uUnitLight:{value:new R(1,1,1)}};var Wr={grass:[0,512,192,128],grassEdge:[288,0,192,192],grassInner:[384,512,128,128],dirt:[192,512,192,128],waterEdge:[0,320,192,192],waterInner:[0,640,128,128],water:[128,640,128,128],stoneRed:[256,640,128,128],stoneBlue:[384,640,128,128],stoneGold:[0,768,128,128],wallTurf:[192,320,128,192],wallEarth:[320,320,128,192],flowers:[0,0,288,320]},$a=[1024,552],f1={oak:[[752,4,188,186],[360,4,188,200],[4,234,188,186]],darkOak:[[200,234,188,186],[556,4,188,200]],pine:[[182,4,170,208],[4,4,170,222]],bush:[[4,428,64,64],[76,428,64,64],[148,428,64,64],[220,428,64,64],[640,234,64,116],[712,234,58,114],[904,234,110,102],[292,428,64,64],[364,428,64,64],[436,428,64,64]],boulder:[[396,234,128,182],[532,234,100,126],[778,234,118,108]],rock:[[756,428,116,60],[4,500,58,48],[508,428,110,62],[880,428,64,60],[626,428,122,60]],mushroom:[[114,500,42,42],[952,428,38,52],[70,500,36,46]]};var oc=64*3,hn=64/2,VS=64*.3125,p1={[st.BASE_TOP]:"stoneRed",[st.BASE_BOTTOM]:"stoneBlue",[st.CENTER]:"stoneGold"};function Bn(i,t,e=0){let n=Math.imul(i+1,374761393)^Math.imul(t+1,668265263)^Math.imul(e+1,1274126177);return n=Math.imul(n^n>>>13,1274126177),((n^n>>>16)>>>0)/4294967296}function Wa(i,t,e,n){let s=i/e,r=t/e,a=Math.floor(s),o=Math.floor(r),l=f=>f*f*(3-2*f),c=l(s-a),h=l(r-o),u=Bn(a,o,n)*(1-c)+Bn(a+1,o,n)*c,d=Bn(a,o+1,n)*(1-c)+Bn(a+1,o+1,n)*c;return u*(1-h)+d*h}function Yd(i,t,e){let n=i.type[e][t];return n===st.WATER?"water":p1[n]?p1[n]:n===st.PATH&&Wa(t,e,3.2,7)>.66?"dirt":"grass"}function lc(i,t,e=Yd){let n=document.createElement("canvas");n.width=i.w*64,n.height=i.h*64+oc;let s=n.getContext("2d");s.imageSmoothingEnabled=!1;let r=Array.from({length:i.h},(h,u)=>Array.from({length:i.w},(d,f)=>e(i,f,u))),a=(h,u,d)=>u<0||u>=i.h||h<0||h>=i.w?d:r[u][h],o=(h,u,d,f,g,y=64,p=y)=>s.drawImage(t,Wr[h][0]+u,Wr[h][1]+d,y,p,f,g,y,p),l=(h,u,d,f=0)=>{let[,,g,y]=Wr[h],p=g/64,m=y/64,x=Math.floor(Bn(u,d,f)*p*m);o(h,x%p*64,Math.floor(x/p)*64,u*64,d*64)},c=(h,u,d,f,g,y,p=0)=>{for(let m=0;m<2;m++)for(let x=0;x<2;x++){let _=x?1:-1,M=m?1:-1,C=g(d+_,f),E=g(d,f+M),A=g(d+_,f+M);if(C&&E&&A){y&&y(x,m);continue}let W=C&&E?u:h,v=C&&E?1-x:C?1:x*2,S=C&&E?1-m:E?1:m*2,H=C===E,Z=H||!C?-_*p:0,tt=H||!E?-M*p:0;o(W,v*64+x*hn+Z,S*64+m*hn+tt,d*64+x*hn,f*64+m*hn,hn)}};for(let h=0;h<i.h;h++)for(let u=0;u<i.w;u++){let d=r[h][u];d==="dirt"?l("dirt",u,h):d.startsWith("stone")?o(d,u%2*64,h%2*64,u*64,h*64):d==="grass"&&l("dirt",u,h)}for(let h=0;h<i.h;h++)for(let u=0;u<i.w;u++){if(r[h][u]!=="grass")continue;l("grass",u,h,1);let d=(g,y)=>a(g,y,"grass")!=="dirt";[-1,0,1].some(g=>[-1,0,1].some(y=>!d(u+y,h+g)))&&(l("dirt",u,h),c("grassEdge","grassInner",u,h,d,(g,y)=>o("grass",g*hn,y*hn,u*64+g*hn,h*64+y*hn,hn)))}for(let h=0;h<i.h;h++)for(let u=0;u<i.w;u++){if(r[h][u]!=="water")continue;let d=(g,y)=>a(g,y,"water")==="water",f=[(u+h)%2*64,h%2*64];c("waterEdge","waterInner",u,h,d,(g,y)=>o("water",f[0]+g*hn,f[1]+y*hn,u*64+g*hn,h*64+y*hn,hn),VS)}GS(s,i,r,o);for(let h=0;h<i.w;h+=2)s.drawImage(t,...Wr.wallTurf,h*64,i.h*64,64*2,oc);return n}function GS(i,t,e,n){let[,,s,r]=Wr.flowers,a=64/2,o=64/32;for(let l=0;l<t.h;l++)for(let c=0;c<t.w;c++){let h=c*64,u=l*64,d=t.type[l][c];if(e[l][c]==="grass"&&Wa(c,l,2.4,21)>.58){let y=Math.floor(Wa(c,l,5,33)*(r/a));for(let p=0;p<3;p++){let m=Math.floor(Bn(c,l,40+p)*(s/a));n("flowers",m*a,y*a,h+Math.floor(Bn(c,l,50+p)*a),u+Math.floor(Bn(c,l,60+p)*a),a)}}!t.path[l][c]&&d!==st.WATER&&(i.fillStyle="rgba(14, 26, 44, 0.3)",i.fillRect(h,u,64,64));let f=t.height[l][c],g=(y,p)=>p>=0&&p<t.h&&y>=0&&y<t.w&&t.height[p][y]>f;i.fillStyle="rgba(12, 18, 36, 0.28)",g(c,l-1)&&i.fillRect(h,u,64,4*o),g(c-1,l)&&i.fillRect(h,u,4*o,64),g(c+1,l)&&i.fillRect(h+64-3*o,u,3*o,64),t.path[l][c]&&(i.fillStyle="rgba(10, 20, 20, 0.16)",i.fillRect(h,u,64,o),i.fillRect(h,u+o,o,64-o))}}var Ji=`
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
`;var $S=-1.6,WS=64/.95;function Xr(i,t,e){return .35+i.height[e][t]*.175}var XS=`
  attribute vec2 px;
  attribute vec2 look; // x = brightness, y = 1 on water
  varying vec2 vPx;
  uniform vec3 uDaylight;
  varying vec3 vLight;
  varying vec2 vAir; // strength of the wind, 1 on water
  ${Ji}
  ${sc}
  void main() {
    vPx = px;
    vLight = look.x * cloudAt(position.xz) * uDaylight;
    vAir = vec2(gustAt(position.xz), look.y);
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vFogDepth = -view.z;
    gl_Position = projectionMatrix * view;
  }
`,qS=`
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform float uTime;
  varying vec2 vPx;
  varying vec3 vLight;
  varying vec2 vAir;
  ${rc}
  bool wet(vec3 c) { return c.b > c.r + 0.12; }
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
      c += smoothstep(0.62, 0.86, glint) * vec3(0.2, 0.23, 0.22);
      // Now and then something stirs below, and a ring spreads.
      vec2 cell = floor(p / 40.0);
      float beat = uTime * 0.24 + hash(cell) * 9.0, turn = floor(beat), age = (beat - turn) * 2.2;
      vec2 spot = (cell + 0.3 + 0.4 * vec2(hash(cell + turn), hash(cell - turn))) * 40.0;
      float ring = abs(length(floor(p) + 0.5 - spot) - age * 10.0);
      c += step(ring, 0.75) * max(1.0 - age, 0.0) * vec3(0.24, 0.27, 0.26);
      // Foam laps at the banks.
      float reach = ${(64/32).toFixed(1)} * (2.0 + 1.3 * sin(uTime * 1.2 + (p.x - p.y) * 0.13));
      float shore = max(max(dry(vPx + vec2(reach, 0.0)), dry(vPx - vec2(reach, 0.0))), max(dry(vPx + vec2(0.0, reach)), dry(vPx - vec2(0.0, reach))));
      c = mix(c, vec3(0.8, 0.93, 0.95), 0.38 * shore);
    } else {
      // Blades of grass catch the light as a gust bends them.
      float blade = smoothstep(0.42, 0.62, c.g);
      c += vAir.x * (0.35 + blade) * smoothstep(0.02, 0.12, c.g - max(c.r, c.b)) * vec3(0.12, 0.12, 0.03);
    }
    c *= vLight;
    gl_FragColor = vec4(applyFog(c), 1.0);
  }
`;function m1(i,t){let e=[],n=[],s=[],r=[],a=i.w*.95/2,o=i.h*.95/2,l=(x,_,M,C=0)=>{let E=e.length/3;x.forEach((A,W)=>{e.push(...A),n.push(..._[W]),s.push(M,C)}),r.push(E,E+1,E+2,E,E+2,E+3)};for(let x=0;x<i.h;x++)for(let _=0;_<i.w;_++){let M=Xr(i,_,x),C=_*.95-a,E=C+.95,A=x*.95-o,W=A+.95,v=_*64,S=v+64,H=x*64,Z=H+64,tt=i.type[x][_]===st.WATER?1:0;l([[C,M,W],[E,M,W],[E,M,A],[C,M,A]],[[v,Z],[S,Z],[S,H],[v,H]],1,tt);let I=(N,Y,q,D,U)=>{let Q=N>=0&&N<i.w&&Y>=0&&Y<i.h?Xr(i,N,Y):$S;if(Q>=M-1e-4)return;let nt=(_+x)%2*64,B=i.h*64+.5,J=Math.min(B+(M-Q)*WS,i.h*64+oc-.5);l([[q[0],Q,q[1]],[D[0],Q,D[1]],[D[0],M,D[1]],[q[0],M,q[1]]],[[nt,J],[nt+64,J],[nt+64,B],[nt,B]],U)};I(_,x+1,[C,W],[E,W],.92),I(_,x-1,[E,A],[C,A],.62),I(_+1,x,[E,W],[E,A],.76),I(_-1,x,[C,A],[C,W],.7)}let c=new bn;c.setAttribute("position",new qe(e,3)),c.setAttribute("px",new qe(n,2)),c.setAttribute("look",new qe(s,2)),c.setIndex(r);let h=lc(i,t),u=qd(new Si(h));u.flipY=!1,u.anisotropy=4;let{uTime:d,uDaylight:f,uFogColor:g,uFogRange:y}=Qt,p=new ce({vertexShader:XS,fragmentShader:qS,uniforms:{uMap:{value:u},uSize:{value:new ct(h.width,h.height)},uTime:d,uDaylight:f,uFogColor:g,uFogRange:y}});p.addEventListener("dispose",()=>u.dispose());let m=new jt(c,p);return m.userData.boardGround=!0,m}function un(i=1){let t=[],e=[];for(let s=0;s<=i;s++)if(t.push(-.5,s/i,0,.5,s/i,0),s){let r=(s-1)*2;e.push(r,r+1,r+3,r,r+3,r+2)}let n=new bn;return n.setAttribute("position",new qe(t,3)),n.setIndex(e),n}var cc={transparent:!0,depthWrite:!1,stencilWrite:!0,stencilRef:1,stencilFunc:jm,stencilZPass:Jm};var g1=.95/64,YS=1,KS=2,ZS=(i,t)=>i[Math.floor(t*i.length)%i.length];function Kd(i,t,e){let n=i.type[e][t],s=l=>Bn(t,e,100+l),r=(l,c)=>(s(l)-.5)*c,a=[],o=(l,c,h,u=0,d=0,f=0)=>a.push({rect:ZS(f1[l],s(c)),scale:h,dx:u,dz:d,sway:f,flip:s(c+50)>.5});if(n===st.TREE){let l=Wa(t,e,4.5,11),c=l>.54?"pine":l>.42?"darkOak":"oak";s(1)<.72?(o(c,2,.52+s(3)*.13,r(4,.24),r(5,.2),1),s(6)<.3&&o("bush",7,.55,s(8)<.5?-.32:.32,.3,.6)):(o("bush",9,.85,r(10,.2),r(11,.1),.7),s(12)<.55&&o("bush",13,.6,s(14)<.5?-.28:.28,.28,.7),s(15)<.18&&o("mushroom",16,.7,r(17,.5),.36))}else n===st.ROCK&&(s(1)<.6?(o("boulder",2,.48+s(3)*.12,r(4,.2),r(5,.16)),s(6)<.7&&o("rock",7,.5,s(8)<.5?-.28:.28,.3)):(o("rock",9,.8,r(10,.16),-.08),o("rock",11,.55,s(12)<.5?-.24:.24,.26),s(13)<.4&&o("bush",14,.5,s(12)<.5?.26:-.26,.24,.5)));return a}var y1=`
  attribute vec3 aAnchor;
  attribute vec4 aRect;  // atlas pixels: x, y, w, h
  attribute vec4 aLook;  // size scale (negative = mirrored), sway, phase, shade
  uniform vec4 uBlast;
  varying vec2 vPx;
  ${Ji}
  ${sc}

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
    float s = abs(aLook.x) * ${g1.toFixed(6)};
    vec2 local = vec2(position.x * aRect.z, position.y * aRect.w) * s;
    if (aLook.y > 0.0 && position.y > 0.0) local.x += lean() * aLook.y * position.y * position.y;
    vPx = aRect.xy + vec2(aLook.x < 0.0 ? 0.5 - position.x : position.x + 0.5, 1.0 - position.y) * aRect.zw;
    return local;
  }
`,JS=`
  ${y1}
  ${Sn}
  uniform vec4 uFocus[${ac}];
  uniform float uAspect;
  uniform vec3 uDaylight;
  varying vec3 vLight;
  varying vec3 vVeil; // offset from the hidden unit in hole radii, z = 1 when hiding one
  void main() {
    vLight = aLook.w * cloudAt(aAnchor.xz) * uDaylight;
    gl_Position = billboard(aAnchor, propLocal());
    float depth = -(viewMatrix * vec4(aAnchor, 1.0)).z;
    vFogDepth = depth;
    // Find the unit this prop hides most, if any. Runs per vertex, so it is cheap.
    vec4 foot = projectionMatrix * viewMatrix * vec4(aAnchor, 1.0);
    vec2 middle = foot.xy / foot.w + vec2(0.0, 0.5 * aRect.w * abs(aLook.x) * ${g1.toFixed(6)} * projectionMatrix[1][1] / foot.w);
    vec2 square = vec2(uAspect, 1.0);
    vVeil = vec3(0.0);
    float nearest = 1e9;
    for (int i = 0; i < ${ac}; i++) {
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
`,jS=`
  uniform sampler2D uMap;
  varying vec2 vPx;
  varying vec3 vLight;
  varying vec3 vVeil;
  ${rc}
  void main() {
    vec4 c = texture2D(uMap, vPx / vec2(${$a[0]}.0, ${$a[1]}.0), -0.5);
    if (c.a < 0.5) discard;
    if (vVeil.z > 0.5) {
      float hole = 1.0 - smoothstep(0.55, 1.0, length(vVeil.xy));
      vec2 cell = mod(floor(gl_FragCoord.xy), 2.0);
      float dither = (cell.x + cell.y * 2.0 + 0.5) * 0.25;
      if (hole * 0.8 > dither) discard;
    }
    gl_FragColor = vec4(applyFog(c.rgb / c.a * vLight), 1.0);
  }
`,QS=`
  ${y1}
  ${ic}
  void main() {
    vec2 local = propLocal();
    gl_Position = groundShadow(aAnchor, local);
    vFogDepth = gl_Position.w;
  }
`,tT=`
  uniform sampler2D uMap;
  varying vec2 vPx;
  void main() {
    if (texture2D(uMap, vPx / vec2(${$a[0]}.0, ${$a[1]}.0)).a < 0.5) discard;
    gl_FragColor = vec4(0.04, 0.06, 0.16, 0.34);
  }
`;function _1(i,t){let e=[],n=[],s=[],r=i.w*.95/2,a=i.h*.95/2;for(let C=0;C<i.h;C++)for(let E=0;E<i.w;E++)if(!i.path[C][E])for(let A of Kd(i,E,C))e.push((E+.5+A.dx)*.95-r,Xr(i,E,C),(C+.5+A.dz)*.95-a),n.push(...A.rect),s.push(A.flip?-A.scale:A.scale,A.sway,Bn(E,C,90)*6.283+E*.35,.9+Bn(E,C,91)*.14);let o=new _n,l=e.length/3;if(!l)return o;let c=un(KS),h=new Mn;h.instanceCount=l,h.setIndex(c.index),h.setAttribute("position",c.attributes.position),h.setAttribute("aAnchor",new De(new Float32Array(e),3)),h.setAttribute("aRect",new De(new Float32Array(n),4)),h.setAttribute("aLook",new De(new Float32Array(s),4));let{uTime:u,uBlast:d,uDaylight:f,uFogColor:g,uFogRange:y,uFocus:p,uAspect:m}=Qt,x={value:t},_=new jt(h,new ce({vertexShader:JS,fragmentShader:jS,uniforms:{uMap:x,uTime:u,uBlast:d,uDaylight:f,uFogColor:g,uFogRange:y,uFocus:p,uAspect:m}})),M=new jt(h,new ce({vertexShader:QS,fragmentShader:tT,uniforms:{uMap:x,uTime:u,uBlast:d},side:ke,...cc}));M.renderOrder=YS;for(let C of[_,M])C.frustumCulled=!1,C.raycast=()=>{},o.add(C);return o}function x1(i){return i.w*.95/2}function v1(i){return i.h*.95/2}async function w1(){let[i,t]=await Promise.all([Gr("terrain.webp"),$r("props.webp")]);return{tiles:i,props:t}}function b1(i,t){let e=new _n;return e.add(m1(i,t.tiles),_1(i,t.props)),e}var eT=[38,100],nT=1e3/30,iT=500,Zd=window.matchMedia("(prefers-reduced-motion: reduce)");function sT(i){i.traverse(t=>{t.geometry&&t.geometry.dispose(),t.material&&t.material.dispose()})}var hc=class{constructor(t,e){this.container=t,this._useWorld(e),this.scene=new $l,Qt.uFogRange.value.set(...eT),this.camera=new cn(50,t.clientWidth/t.clientHeight,.1,200),this.renderer=new Na({antialias:!1,stencil:!0,powerPreference:"high-performance"}),this.renderer.setSize(t.clientWidth,t.clientHeight),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5)),t.appendChild(this.renderer.domElement),this.needsRender=!0,this.lastInteractionTime=0,this.lastFrameTime=0,this._frameCount=0,this._loopActive=!1,this._cameraActive=!1,this._tweensActive=!1,this._blastStart=0,this.frameHooks=[],this.pulseMaterials=[],this.tilesGroup=new _n,this.scene.add(this.tilesGroup),this._art=null,w1().then(n=>{this._art=n,this._rebuildTerrain()}).catch(n=>console.error("[terrain] art failed to load",n)),this._resize=this._resize.bind(this),this._animate=this._animate.bind(this),window.addEventListener("resize",this._resize),this._resize()}_useWorld(t){this.world=t,this.hw=x1(t),this.hh=v1(t)}worldPos(t,e,n){let s=n||new R;return s.set(t*.95-this.hw+.95/2,this.surfaceY(t,e),e*.95-this.hh+.95/2),s}surfaceY(t,e){return Xr(this.world,t,e)}async warmUp(){await this.renderer.compileAsync(this.scene,this.camera);let t=[];this.scene.traverse(e=>{!e.material||e.visible||(e.visible=!0,t.push(e))}),this.renderer.render(this.scene,this.camera);for(let e of t)e.visible=!1;this.markDirty()}markDirty(){this.needsRender=!0,this._loopActive||this.start()}setPresentationActive({camera:t=this._cameraActive,tweens:e=this._tweensActive}={}){this._cameraActive=t,this._tweensActive=e,(t||e)&&this.markDirty()}requestRender(){this.lastInteractionTime=performance.now(),this.markDirty()}setWorld(t){this._useWorld(t),this._rebuildTerrain()}_rebuildTerrain(){this._art&&(this.scene.remove(this.tilesGroup),sT(this.tilesGroup),this.tilesGroup=b1(this.world,this._art),this.scene.add(this.tilesGroup),this.requestRender())}_resize(){let t=this.container.clientWidth,e=this.container.clientHeight;this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),Qt.uAspect.value=this.camera.aspect,this.renderer.setSize(t,e),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5)),this.requestRender()}start(){this._loopActive||(this._loopActive=!0,requestAnimationFrame(this._animate))}_animate(t){if(requestAnimationFrame(this._animate),this._frameCount++,!(this._cameraActive||this._tweensActive)&&!this.needsRender){let n=t-this.lastInteractionTime>iT;if(n&&(Zd.matches||t-this.lastFrameTime<nT-2)||!n&&this._frameCount%2!==0)return}this.lastFrameTime=t,this._render(t)}_render(t){Qt.uTime.value=t/1e3%3600,Qt.uBlast.value.z=Math.max(0,t-this._blastStart)/1e3,this.camera.updateMatrixWorld();for(let s of this.frameHooks)s(t);let e=.6+.4*Math.sin(t*.004),n=this.pulseMaterials;for(let s=0;s<n.length;s++)n[s].opacity=(s%2===0?.4:.7)*e;this._drawShaken(t),this.needsRender=!1}shake(t,e=220){this._shake={strength:Math.min(.22,t),start:performance.now(),duration:e}}blast({x:t,z:e},n=1){Zd.matches||(this._blastStart=performance.now(),Qt.uBlast.value.set(t,e,0,n))}_drawShaken(t){let e=this._shake,n=e?1-(t-e.start)/e.duration:0;if(n<=0||Zd.matches){this._shake=null,this.renderer.render(this.scene,this.camera);return}let s=this.camera.position,r=s.x,a=s.y,o=s.z,l=e.strength*Math.min(1,n)**2;s.set(r+Math.sin(t*.09)*l,a+Math.sin(t*.13+1)*l*.7,o+Math.cos(t*.11)*l),this.renderer.render(this.scene,this.camera),s.set(r,a,o)}};var M1=[3120639,8015359],S1={knight:[3844351,16751135],mage:[9449727,65456],monk:[16754688,16770560],ghoul:[65458,16722492],lancer:[2063359,16761856],hunter:[16753152,16730650],assassin:[10493951,16728024],berserker:[16718362,3112447],witch:[16716868,3524863],ninja:[46335,16719706],samurai:[16727967,4902143],werewolf:[3833087,4190463],paladin:[16761370,2068479],exorcist:[13644031,16765471],bandit:[16727314,16756736],ranger:[2096970,12779290],blacksmith:[16742912,16764928],alchemist:[16723888,7077674],vampire:[16714298,9379839],necromancer:[1245066,16763946],barbarian:[16747050,16726554],cannibal:[11075346,16742930],shaman:[1237247,2817960],oracle:[16764703,16747039],amazon:[1245120,16753706],gladiator:[16758062,16723502],druid:[5963562,16758858],demon:[16722442,16747034],fallen:[11061503,5918207],treant:[16745504,9109306]},rT={style:"slash",weight:1},aT={mage:{style:"blow"},monk:{style:"blow",weight:.85},bandit:{weight:.85},barbarian:{weight:1.3},knight:{weight:1.15},ghoul:{style:"claw"},lancer:{style:"stab"},hunter:{projectile:"arrow"},assassin:{weight:.8},berserker:{weight:1.4},witch:{projectile:"orb"},ninja:{weight:.8},werewolf:{style:"claw"},exorcist:{style:"blow",weight:1.2},ranger:{projectile:"arrow"},blacksmith:{style:"blow",weight:1.25},alchemist:{projectile:"potion",arc:.9,spin:9,bubbles:!0},vampire:{style:"claw"},necromancer:{style:"blow"},cannibal:{projectile:"dart",drive:!0,speed:17},shaman:{projectile:"orb"},oracle:{projectile:"orb"},amazon:{projectile:"spear",arc:.45,drive:!0,speed:11},gladiator:{style:"blow",weight:1.1},druid:{weight:1.25},demon:{style:"claw"},fallen:{weight:1.1},treant:{projectile:"branch",arc:.6,spin:7,drive:!0,speed:10,weight:1.3}};function Xa(i){let[t,e]=S1[i]??M1;return{...rT,color:t,accent:e,...aT[i]}}var Jd=2097018,oT={brave:{kind:"aura",color:16747034},dominate:{kind:"strike",windUp:"hop",steal:!0},arcaneBolt:{kind:"bolt",stage:"spell"},manaDrain:{kind:"bolt",steal:!0},mantra:{kind:"aura",color:16762911},chakra:{kind:"aura",heal:!0,color:Jd},weaken:{kind:"strike",windUp:"prowl",style:"claw",steal:!0},feast:{kind:"strike",stage:"skill",windUp:"prowl",style:"claw",steal:!0},impale:{kind:"strike",windUp:"pump"},pierce:{kind:"strike",stage:"skill",windUp:"pump"},focus:{kind:"aura",color:16761370},snipe:{kind:"bolt",stage:"skill",windUp:"aim",role:"attack",projectile:"arrow"},cripple:{kind:"strike",windUp:"hop",steal:!0},execute:{kind:"strike",stage:"skill",windUp:"hop"},berserk:{kind:"strike",stage:"skill",windUp:"spin"},bloodlust:{kind:"aura",color:16718382},hex:{kind:"bolt",steal:!0},drain:{kind:"bolt",stage:"spell",steal:!0},blind:{kind:"strike",windUp:"spin",steal:!0},shuriken:{kind:"bolt",stage:"skill",windUp:"spin",role:"attack",style:"slash",projectile:"shuriken",spin:26},iaido:{kind:"aura",color:3847423},chokuto:{kind:"strike",stage:"skill",windUp:"hop"},bite:{kind:"strike",stage:"skill",windUp:"prowl",style:"claw"},howl:{kind:"aura",color:5926399},sacrifice:{kind:"holy",heal:!0,color:Jd},judgement:{kind:"strike",stage:"spell"},sanctuary:{kind:"holy",color:16769066},exorcise:{kind:"holy",stage:"spell"},raid:{kind:"strike",windUp:"hop",steal:!0},ambush:{kind:"strike",stage:"skill",windUp:"hop"},windWalk:{kind:"aura",color:2817976},powerShot:{kind:"bolt",stage:"skill",windUp:"aim",role:"attack",projectile:"arrow"},forge:{kind:"aura",color:16742930},fortify:{kind:"aura",color:16753178},poison:{kind:"bolt",role:"attack",projectile:"potion",arc:.9,spin:9,bubbles:!0,color:7077658},concoct:{kind:"bolt",stage:"spell",role:"attack",projectile:"potion",arc:.9,spin:9,bubbles:!0},gaze:{kind:"bolt",steal:!0},bloodSuck:{kind:"strike",stage:"skill",windUp:"prowl",style:"claw",steal:!0},debilitate:{kind:"bolt",steal:!0},reanimate:{kind:"holy",color:1245066},warCry:{kind:"aura",color:16734746},bash:{kind:"strike",windUp:"hop",style:"blow"},gnaw:{kind:"strike",stage:"skill",windUp:"prowl",style:"claw",steal:!0},infect:{kind:"bolt",role:"attack",projectile:"dart",drive:!0,speed:17,bubbles:!0,color:7077658},vodoo:{kind:"bolt"},spiritForm:{kind:"holy"},foresight:{kind:"aura",color:2802943},overheal:{kind:"aura",heal:!0,color:Jd},skewer:{kind:"bolt",stage:"skill",windUp:"pump",role:"attack",projectile:"spear",arc:.45,drive:!0,speed:14},rapid:{kind:"aura",color:16769055},charge:{kind:"aura",color:16726554},endure:{kind:"aura",color:16765471},link:{kind:"aura",color:5963562},bearForm:{kind:"holy",color:3866474},possess:{kind:"aura",color:16722442},hellFire:{kind:"strike",stage:"spell",color:16734738},unholyLight:{kind:"holy",stage:"spell",color:8011263},repent:{kind:"holy",stage:"spell",color:16771504},barkSkin:{kind:"aura",color:13141034},crushingBough:{kind:"strike",stage:"skill",windUp:"pump",style:"blow"}};function uc(i,t){let[e,n]=S1[t]??M1,s=oT[i?.effectKey]??lT(i);return{stage:"support",color:e,accent:s.color?e:n,...s}}function lT(i){return i?.target!=="enemy"?{kind:"aura",color:16762911}:(i.range||1)>2?{kind:"bolt"}:{kind:"strike",windUp:"hop"}}var T1={1:{color:11128063,strength:.3},2:{color:16752688,strength:.85},3:{color:11820287,strength:1.05}};var jd=[512,1472],E1={slash:[[292,4,144,144],[4,236,144,144],[156,236,144,144],[308,236,144,144],[4,388,144,144],[156,388,144,144],[308,388,144,144]],claw:[[244,932,96,96],[348,932,96,96],[4,1052,96,96],[108,1052,96,96],[212,1052,96,96],[316,1052,96,96]],hit:[[4,812,112,112],[124,812,112,112],[244,812,112,112],[364,812,112,112],[4,932,112,112],[124,932,112,112]],stab:[[4,1156,144,56],[156,1156,144,56],[308,1156,144,56],[4,1220,144,56],[156,1220,144,56],[308,1220,144,56]],ripple:[[4,540,128,128],[140,540,128,128],[276,540,128,128],[4,676,128,128],[140,676,128,128],[276,676,128,128]],sigil:[[92,4,192,192]],orb:[[4,1284,56,56],[68,1284,56,56],[132,1284,56,56],[196,1284,56,56]],twinkle:[[318,1348,36,36],[362,1348,36,36],[406,1348,36,36],[450,1348,36,36],[4,1412,36,36]],plus:[[300,1412,24,24]],puff:[[260,1284,56,56],[324,1284,56,56],[388,1284,56,56],[452,1284,56,56],[4,1348,56,56],[68,1348,56,56]],pillar:[[4,4,80,224]],bubble:[[48,1412,28,28],[84,1412,28,28],[120,1412,28,28],[156,1412,28,28],[192,1412,28,28]],gem:[[132,1348,40,48]],cursor:[[270,1348,40,36]],chevron:[[420,1052,60,68]],dart:[[52,1456,28,12]],arrow:[[420,1412,56,12]],dagger:[[4,1456,40,12]],spear:[[332,1412,80,12]],shuriken:[[228,1412,28,28]],potion:[[264,1412,28,26]],branch:[[180,1348,82,36]]};var Qd=128,cT=6,hT={grass:13485979,dirt:14267527,water:14085362,stoneRed:14204084,stoneBlue:12371162,stoneGold:14864284},uT=window.matchMedia("(prefers-reduced-motion: reduce)"),dT=`
  attribute vec4 aBirth; // where it rose (x, y, z) and when
  attribute vec4 aThrow; // speed over the ground (x, z), height it climbs, seconds it lasts
  attribute vec4 aLook;  // color, size
  uniform vec3 uDaylight;
  varying vec2 vUv;      // -1..1 across the puff
  varying vec3 vColor;
  varying vec3 vPuff;    // age 0..1, art pixels across, seed
  ${Ji}
  ${Sn}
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
`,fT=`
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
`,dc=class{constructor(t){this.view=t,this._next=0,this._clearAt=-1,this._color=new Ut;let e=un(),n=new Mn;n.instanceCount=Qd,n.setIndex(e.index),n.setAttribute("position",e.attributes.position);let s=r=>{let a=new De(new Float32Array(Qd*4).fill(-1),4);return a.setUsage(zr),n.setAttribute(r,a),a};this._birth=s("aBirth"),this._throw=s("aThrow"),this._look=s("aLook"),this.mesh=new jt(n,new ce({vertexShader:dT,fragmentShader:fT,uniforms:{uTime:Qt.uTime,uDaylight:Qt.uDaylight},transparent:!0,premultipliedAlpha:!0,depthWrite:!1})),this.mesh.visible=!1,this.mesh.frustumCulled=!1,this.mesh.renderOrder=cT,this.mesh.raycast=()=>{},t.scene.add(this.mesh),t.frameHooks.push(()=>{this.mesh.visible=Qt.uTime.value<this._clearAt})}kick(t,{size:e=1,count:n=4,dx:s=0,dz:r=0,pace:a=1}={}){if(uT.matches)return;let o=Qt.uTime.value,l=s!==0||r!==0,c=Math.atan2(r,s);this._color.setHex(this._colorAt(t),Pe);let{r:h,g:u,b:d}=this._color;for(let f=0;f<n;f++){let g=(f+Math.random())/n,y=l?c+(g-.5)*1.9:g*Math.PI*2,p=e*(1.5+Math.random()*1.7),m=(.5+Math.random()*.35)*(.7+.3*e),x=this._next;this._next=(x+1)%Qd,this._birth.setXYZW(x,t.x+Math.cos(y)*.12*e,t.y+.01,t.z+Math.sin(y)*.12*e,o),this._throw.setXYZW(x,Math.cos(y)*p,Math.sin(y)*p,e*(.05+Math.random()*.14),m/Math.max(1,a)),this._look.setXYZW(x,h,u,d,(.34+Math.random()*.2)*(.5+.5*e)),this._clearAt=Math.max(this._clearAt>o+5?0:this._clearAt,o+m)}this._birth.needsUpdate=this._throw.needsUpdate=this._look.needsUpdate=!0}_colorAt(t){let{world:e}=this.view,n=da(e,t);return hT[n?Yd(e,n.gx,n.gy):"grass"]}};var se=(i,t,e)=>i+(t-i)*e,ji=i=>i<0?0:i>1?1:i,he=i=>1-(1-i)**3,qa=i=>i**3,te=i=>Math.sin(ji(i)*Math.PI),Ds=(i,t=1.5,e=4.5)=>Math.exp(-e*i)*Math.cos(i*t*Math.PI*2)*(1-i),Jt=(i,t,e)=>ji((i-t)/(e-t));var fc=160,A1=.95/32/2,tf=Math.PI*2,Qi=.62,Ya=1.15,mT=`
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
  ${Sn}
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
`,gT=`
  uniform sampler2D uMap;
  varying vec2 vPx;
  varying vec2 vEdge;
  varying vec4 vColor;
  varying float vGlow;
  varying float vBlur;
  void main() {
    vec2 uv = vPx / vec2(${jd[0]}.0, ${jd[1]}.0);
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
`,ef=new Set(["slash","claw","hit","stab","ripple","sigil","orb","twinkle","plus","pillar","bubble","cursor","chevron"]),pc=class{constructor(t,e){this.view=t,this.tween=e,this._free=Array.from({length:fc},(o,l)=>fc-1-l),this._color=new Ut,this.shine=.6,this._dust=new dc(t);let n=un(),s=new Mn;s.instanceCount=0,s.setIndex(n.index),s.setAttribute("position",n.attributes.position);let r=(o,l)=>{let c=new De(new Float32Array(fc*l),l);return c.setUsage(zr),s.setAttribute(o,c),c};this._attrs={anchor:r("aAnchor",3),rect:r("aRect",4),shape:r("aShape",4),color:r("aColor",4),kind:r("aKind",2)},this._geo=s,this._live=0;let a=new ce({vertexShader:mT,fragmentShader:gT,uniforms:{uMap:{value:null}},transparent:!0,premultipliedAlpha:!0,depthWrite:!1,side:ke});this.mesh=new jt(s,a),this.mesh.frustumCulled=!1,this.mesh.visible=!1,this.mesh.renderOrder=10,this.mesh.raycast=()=>{},t.scene.add(this.mesh),this.ready=$r("fx.webp").then(o=>{a.uniforms.uMap.value=o,this._ready=!0,this._refresh()}).catch(o=>console.error("[effects] art failed to load",o))}_refresh(){this.mesh.visible=!!this._ready&&this._live>0,this._geo.instanceCount=this.mesh.visible?fc:0}sprite(t,{color:e=16777215}={}){let n=this._free.pop();if(n==null)return null;this._live++,this._refresh();let{anchor:s,rect:r,shape:a,color:o,kind:l}=this._attrs,c=E1[t];this._color.setHex(e,Pe);let{r:h,g:u,b:d}=this._color,f=ef.has(t)?1:0;return{set:(g,y,p,{up:m=0,scale:x=1,stretch:_=1,roll:M=0,alpha:C=1,t:E=0,flat:A=!1}={})=>{let W=c[Math.min(c.length-1,Math.floor(E*c.length))];s.setXYZ(n,g,y,p),l.setXY(n,f,m),r.setXYZW(n,...W),a.setXYZW(n,W[2]*A1*x,W[3]*A1*x*_,M,A?1:0),o.setXYZW(n,h,u,d,C),s.needsUpdate=l.needsUpdate=r.needsUpdate=a.needsUpdate=o.needsUpdate=!0},free:()=>{a.setXYZW(n,0,0,0,0),a.needsUpdate=!0,this._free.push(n),this._live--,this._refresh()}}}play(t,e,n,{color:s,delay:r=0}={}){let a=ef.has(t)?this.shine:1,o=()=>{let l=this.sprite(t,{color:s});if(!l)return;let c=h=>{let u=n(h);l.set(u.x,u.y,u.z,{t:h,...u,alpha:(u.alpha??1)*a})};c(0),this.tween.add({duration:e,ease:Oi,onUpdate:c,onComplete:l.free})};r>0?this.tween.add({duration:r,onUpdate(){},onComplete:o}):o()}screenAngle(t,e){let n=this.view.camera.matrixWorldInverse.elements;return Math.atan2(n[1]*t+n[9]*e,n[0]*t+n[8]*e)}slash(t,e,n,{color:s,claw:r=!1,mirrored:a=!1,scale:o=1}){let l=this.screenAngle(e,n)+(a?Math.PI:0),c=r?"claw":"slash";this.play(c,r?260:240,()=>({x:t.x,y:t.y,z:t.z,up:Qi,roll:r?a?Math.PI/2:0:l,scale:o*(r?.95:.85),stretch:a&&!r?-1:1,alpha:Ya}),{color:s})}stab(t,e,n,{color:s}){let r=this.screenAngle(e,n);this.play("stab",260,()=>({x:t.x,y:t.y,z:t.z,up:Qi,roll:r,scale:1.1,alpha:Ya}),{color:s})}lightBlow(t,e,n,s,{color:r,accent:a,scale:o=1}){let l=this.screenAngle(n,s),c=(h,u,d,f,g)=>this.play(h,d,y=>({x:e.x,y:e.y,z:e.z,up:Qi,...f,alpha:Math.min(1,(1-y)*3)}),{color:g,delay:u});if(t==="claw")for(let[h,u]of[-.35,.95].entries())c("claw",h*85,300,{roll:u,scale:(1.2+h*.2)*o},h?a:r);else if(t==="stab")for(let[h,u]of[.14,0].entries())c("stab",h*80,280,{roll:l+u,scale:(1.1+h*.3)*o,stretch:.6},h?r:a);else c("slash",0,280,{roll:l+.5,scale:1.15*o},r),c("slash",85,300,{roll:l+Math.PI-.5,scale:1.25*o,stretch:-1},a);this.shards(e,l,{colors:[r,a],reach:o})}shards(t,e,{colors:n,count:s=4,reach:r=1}){let a=this.view.camera.matrixWorldInverse.elements;for(let o=0;o<s;o++){let l=e+((o+Math.random())/s-.5)*2.2,c=r*(.8+Math.random()*.7);this.play("stab",260+Math.random()*160,h=>{let u=.25+c*qo(h),d=Math.cos(l)*u;return{x:t.x+a[0]*d,y:t.y,z:t.z+a[8]*d,up:Qi+Math.sin(l)*u,roll:l,scale:.42*(1-.4*h),alpha:1-h*h,t:.35}},{color:n[o%n.length],delay:40})}}glint(t,{color:e,up:n=.75}){this.play("twinkle",300,s=>({x:t.x,y:t.y,z:t.z,up:n,roll:-s*1.2,scale:1.4,alpha:1-s*s}),{color:e})}impact(t,{color:e,scale:n=1,alpha:s=1}){let r=Math.random()*tf;this.play("hit",300,()=>({x:t.x,y:t.y,z:t.z,up:Qi,roll:r,scale:.8*n,alpha:s}),{color:e}),this.burst(t,{color:e,count:4,spread:.55})}burst(t,{color:e=16777215,count:n=6,spread:s=.7,sprite:r="twinkle"}={}){for(let a=0;a<n;a++){let o=Math.random()*tf,l=s*(.5+Math.random()*.7),c=.5+Math.random()*.5;this.play(r,380+Math.random()*160,h=>({x:t.x+Math.cos(o)*l*h,z:t.z+Math.sin(o)*l*h,y:t.y,up:Qi+c*h-1.1*h*h,scale:.5,alpha:1-h*h}),{color:e})}}dust(t,e=1,{count:n=4,dx:s=0,dz:r=0}={}){this._dust.kick(t,{size:e,count:n,dx:s,dz:r,pace:this.tween.timeScale})}sigil(t,e,n){this.play("sigil",e,s=>({x:t.x,y:t.y+.03,z:t.z,flat:!0,roll:s*1.6,scale:.42+.16*qo(Math.min(1,s*3)),alpha:Math.min(1,s*6,(1-s)*4)}),{color:n}),this.rise(t,{color:n,count:7,duration:e})}rise(t,{color:e=16777215,count:n=8,duration:s=600,sprite:r="twinkle",radius:a=.42}={}){for(let o=0;o<n;o++){let l=o/n*tf+Math.random(),c=a*(.5+Math.random()*.5);this.play(r,s*.6,h=>({x:t.x+Math.cos(l)*c,z:t.z+Math.sin(l)*c,y:t.y,up:.1+h*1.25,scale:r==="plus"?.75:.55,alpha:Math.min(1,(1-h)*2.5)}),{color:e,delay:o/n*s*.4})}}ripple(t,{color:e=16777215,scale:n=1,closing:s=!1}={}){this.play("ripple",380,r=>({x:t.x,y:t.y+.03,z:t.z,flat:!0,scale:.8*n,t:s?1-r:r}),{color:e})}empower(t,e){this._strands(t,e,{rising:!0}),this._arrows(t,e[0],1),this.ripple(t,{color:e[1],scale:1.1})}afflict(t,e){this._strands(t,e,{rising:!1}),this._arrows(t,e[0],-1),this.ripple(t,{color:e[1],scale:1.2,closing:!0})}mend(t,e){this._strands(t,e,{rising:!0,sprite:"plus"}),this.pillar(t,{color:e[0],duration:900})}_strands(t,e,{rising:n,sprite:s="twinkle",scale:r=.75,count:a=12}){for(let o=0;o<a;o++){let l=o%2,c=l*Math.PI-(o>>1)*.55;this.play(l?"twinkle":s,700,h=>{let u=n?h:1-h,d=n?.46-.16*h:.52-.34*h,f=c+h*5.5;return{x:t.x+Math.cos(f)*d,y:t.y,z:t.z+Math.sin(f)*d,up:.08+u*1.35,scale:r,alpha:Math.min(1,h*8,(1-h)*3)}},{color:e[l],delay:o*42})}}_arrows(t,e,n){let s=this.view.camera.matrixWorldInverse.elements;for(let[r,a]of[-.36,.36].entries())this.play("chevron",620,o=>({x:t.x+s[0]*a,y:t.y,z:t.z+s[8]*a,up:.72+n*(qo(o)-.5)*.9,roll:n*Math.PI/2,scale:.42,alpha:Math.min(1,o*6,(1-o)*3)*.9}),{color:e,delay:r*150})}stream(t,e,n,{count:s=9,duration:r=430}={}){for(let a=0;a<s;a++){let o=.25+.45*(a*.37%1),l=(a%3-1)*.3;this.play(a%3?"twinkle":"orb",r,c=>{let h=c*c*(3-2*c),u=4*c*(1-c),d=e.x-t.x,f=e.z-t.z;return{x:t.x+d*h-f*l*u*.4,y:t.y+(e.y-t.y)*h,z:t.z+f*h+d*l*u*.4,up:Qi+o*u,scale:a%3?.85:.55,alpha:Math.min(1,c*6,(1-c)*5)}},{color:n[a%2],delay:a*36})}return new Promise(a=>{this.tween.add({duration:r,onUpdate(){},onComplete:a})})}pillar(t,{color:e=16762911,duration:n=700}={}){this.play("pillar",n,s=>({x:t.x,y:t.y,z:t.z,up:1.5,scale:.9,alpha:Math.min(1,s*5,(1-s)*2.5)*.7}),{color:e}),this.ripple(t,{color:e})}projectile(t,e,n,{color:s,speed:r=13,arc:a=0,spin:o=0,scale:l=1,comet:c,glow:h=1,onMove:u=null}){let d=n.x-e.x,f=n.y-e.y,g=n.z-e.z,y=Math.max(160,Math.hypot(d,g)/r*1e3),p=this.screenAngle(d,g),m=Math.sign(Math.cos(p))||1,x=this.sprite("stab",{color:c[0]}),_=this.sprite("orb",{color:c[1]}),M=ef.has(t),C=this.sprite(t,{color:M?s:void 0}),E=h*this.shine,A=M?Math.max(1,this.shine):1,W=se(.16,.08,h),v=d/(Math.hypot(d,g)||1),S=g/(Math.hypot(d,g)||1),H=0;return new Promise(Z=>{this.tween.add({duration:y,ease:Oi,onUpdate:tt=>{let I=e.x+d*tt,N=e.y+f*tt,Y=e.z+g*tt,q=Qi+a*4*tt*(1-tt);u?.(I,N,Y,q,tt);let D=p+a*(1-2*tt)*m;C?.set(I,N,Y,{up:q,t:tt*3%1,roll:o?tt*o:D,scale:.9*l,alpha:A});let U=Math.min(1,tt*5);_?.set(I,N,Y,{up:q,t:tt*5%1,scale:1.3+.1*Math.sin(tt*40),alpha:.6*E}),x?.set(I-v*.75*U,N,Y-S*.75*U,{up:q,t:.35,roll:D,scale:.4+.75*U,stretch:.9,alpha:E}),tt-H>W&&(H=tt,this.play("twinkle",260,K=>({x:I,y:N,z:Y,up:q,scale:.6*l*(1-K*.5),alpha:1-K}),{color:c[1]}))},onComplete:()=>{for(let tt of[C,_,x])tt?.free();Z()}})})}};var qr={knight:{size:[512,2440],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:97,h:128,ox:-51,oy:120,at:[0,855,97,855,194,855,291,855,388,855,0,983,97,983,194,983,291,983]},null,{w:77,h:108,ox:-40,oy:98,at:[356,1903,433,1903,0,2011,77,2011,154,2011,231,2011,308,2011,385,2011,0,2119]},{w:103,h:126,ox:-36,oy:118,at:[388,983,0,1111,103,1111,206,1111,309,1111,0,1237,103,1237,206,1237,309,1237]}],slash:[{w:220,h:155,ox:-90,oy:147,at:[0,0,220,0,0,155,220,155,0,310,220,310]},null,{w:219,h:130,ox:-89,oy:99,at:[0,465,219,465,0,595,219,595,0,725,219,725]},{w:232,h:108,ox:-66,oy:98,at:[0,1363,232,1363,0,1471,232,1471,0,1579,232,1579]}],spellcast:[{w:108,h:106,ox:-54,oy:100,at:[77,2119,185,2119,293,2119,401,2119,0,2227,108,2227,216,2227]},null,{w:108,h:108,ox:-54,oy:98,at:[0,1687,108,1687,216,1687,324,1687,0,1795,108,1795,216,1795]},{w:74,h:106,ox:-42,oy:98,at:[324,2227,398,2227,0,2333,74,2333,148,2333,222,2333,296,2333]}],hurt:[{w:89,h:108,ox:-34,oy:98,at:[324,1795,413,1795,0,1903,89,1903,178,1903,267,1903]}]}},mage:{size:[512,1224],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"thrust",death:"hurt"},anims:{walk:[{w:74,h:111,ox:-32,oy:101,at:[416,246,0,358,74,358,148,358,222,358,296,358,370,358,0,469,74,469]},null,{w:74,h:108,ox:-32,oy:100,at:[360,580,434,580,0,689,74,689,148,689,222,689,296,689,370,689,0,797]},{w:90,h:104,ox:-36,oy:98,at:[114,1009,204,1009,294,1009,384,1009,0,1113,90,1113,180,1113,270,1113,360,1113]}],thrust:[{w:92,h:123,ox:-32,oy:113,at:[0,0,92,0,184,0,276,0,368,0,0,123,92,123,184,123]},null,{w:90,h:109,ox:-38,oy:100,at:[148,469,238,469,328,469,418,469,0,580,90,580,180,580,270,580]},{w:114,h:104,ox:-34,oy:98,at:[74,797,188,797,302,797,0,905,114,905,228,905,342,905,0,1009]}],hurt:[{w:104,h:112,ox:-48,oy:100,at:[276,123,380,123,0,246,104,246,208,246,312,246]}]}},monk:{size:[1024,656],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:109,ox:-34,oy:101,at:[468,0,536,0,604,0,672,0,740,0,808,0,876,0,944,0,0,111]},null,{w:68,h:109,ox:-34,oy:101,at:[68,111,136,111,204,111,272,111,340,111,408,111,476,111,544,111,612,111]},{w:66,h:107,ox:-36,oy:101,at:[692,436,758,436,824,436,890,436,956,436,0,543,66,543,132,543,198,543]}],thrust:[{w:68,h:109,ox:-34,oy:99,at:[680,111,748,111,816,111,884,111,952,111,0,220,68,220,136,220]},null,{w:68,h:107,ox:-34,oy:101,at:[148,436,216,436,284,436,352,436,420,436,488,436,556,436,624,436]},{w:78,h:107,ox:-34,oy:101,at:[0,329,78,329,156,329,234,329,312,329,390,329,468,329,546,329]}],spellcast:[{w:108,h:105,ox:-54,oy:99,at:[264,543,372,543,480,543,588,543,696,543,804,543,912,543]},null,{w:108,h:107,ox:-54,oy:101,at:[204,220,312,220,420,220,528,220,636,220,744,220,852,220]},{w:74,h:107,ox:-42,oy:101,at:[624,329,698,329,772,329,846,329,920,329,0,436,74,436]}],hurt:[{w:78,h:111,ox:-34,oy:101,at:[0,0,78,0,156,0,234,0,312,0,390,0]}]}},ghoul:{size:[1024,632],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:107,ox:-34,oy:99,at:[468,0,536,0,604,0,672,0,740,0,808,0,876,0,944,0,0,108]},null,{w:68,h:106,ox:-34,oy:98,at:[68,108,136,108,204,108,272,108,340,108,408,108,476,108,544,108,612,108]},{w:66,h:104,ox:-36,oy:98,at:[600,424,666,424,732,424,798,424,864,424,930,424,0,528,66,528,132,528]}],slash:[{w:88,h:105,ox:-34,oy:97,at:[680,108,768,108,856,108,0,215,88,215,176,215]},null,{w:90,h:104,ox:-34,oy:98,at:[0,320,90,320,180,320,270,320,360,320,450,320]},{w:82,h:104,ox:-30,oy:98,at:[540,320,622,320,704,320,786,320,868,320,0,424]}],spellcast:[{w:108,h:103,ox:-54,oy:97,at:[198,528,306,528,414,528,522,528,630,528,738,528,846,528]},null,{w:108,h:104,ox:-54,oy:98,at:[264,215,372,215,480,215,588,215,696,215,804,215,912,215]},{w:74,h:104,ox:-42,oy:98,at:[82,424,156,424,230,424,304,424,378,424,452,424,526,424]}],hurt:[{w:78,h:108,ox:-34,oy:98,at:[0,0,78,0,156,0,234,0,312,0,390,0]}]}},lancer:{size:[2048,864],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"spellcast",death:"hurt"},anims:{walk:[{w:173,h:111,ox:-74,oy:101,at:[895,222,1068,222,1241,222,1414,222,1587,222,1760,222,0,431,173,431,346,431]},null,{w:181,h:110,ox:-83,oy:100,at:[519,431,700,431,881,431,1062,431,1243,431,1424,431,1605,431,1786,431,0,542]},{w:193,h:106,ox:-94,oy:98,at:[1075,652,1268,652,1461,652,1654,652,1847,652,0,758,193,758,386,758,579,758]}],thrust:[{w:179,h:222,ox:-105,oy:212,at:[0,0,179,0,358,0,537,0,716,0,895,0,1074,0,1253,0]},null,{w:179,h:209,ox:-74,oy:135,at:[1432,0,1611,0,1790,0,0,222,179,222,358,222,537,222,716,222]},{w:215,h:106,ox:-70,oy:98,at:[1309,542,1524,542,1739,542,0,652,215,652,430,652,645,652,860,652]}],spellcast:[{w:96,h:105,ox:-48,oy:99,at:[1276,758,1372,758,1468,758,1564,758,1660,758,1756,758,1852,758]},null,{w:96,h:110,ox:-48,oy:100,at:[181,542,277,542,373,542,469,542,565,542,661,542,757,542]},{w:72,h:106,ox:-40,oy:98,at:[772,758,844,758,916,758,988,758,1060,758,1132,758,1204,758]}],hurt:[{w:76,h:110,ox:-32,oy:100,at:[853,542,929,542,1005,542,1081,542,1157,542,1233,542]}]}},hunter:{size:[2048,624],roles:{walk:"walk",attack:"shoot",strike:"shoot",cast:"spellcast",death:"hurt"},anims:{walk:[{w:120,h:111,ox:-38,oy:101,at:[797,280,917,280,1037,280,1157,280,1277,280,1397,280,1517,280,1637,280,1757,280]},null,{w:106,h:108,ox:-44,oy:100,at:[1877,280,0,407,106,407,212,407,318,407,424,407,530,407,636,407,742,407]},{w:122,h:104,ox:-52,oy:98,at:[192,515,314,515,436,515,558,515,680,515,802,515,924,515,1046,515,1168,515]}],shoot:[{w:103,h:145,ox:-56,oy:135,at:[0,0,103,0,206,0,309,0,412,0,515,0,618,0,721,0,824,0,927,0,1030,0,1133,0,1236,0]},null,{w:101,h:127,ox:-49,oy:119,at:[784,145,885,145,986,145,1087,145,1188,145,1289,145,1390,145,1491,145,1592,145,1693,145,1794,145,1895,145,0,280]},{w:112,h:135,ox:-44,oy:129,at:[1339,0,1451,0,1563,0,1675,0,1787,0,1899,0,0,145,112,145,224,145,336,145,448,145,560,145,672,145]}],spellcast:[{w:96,h:105,ox:-48,oy:99,at:[1520,407,1616,407,1712,407,1808,407,1904,407,0,515,96,515]},null,{w:96,h:106,ox:-48,oy:100,at:[848,407,944,407,1040,407,1136,407,1232,407,1328,407,1424,407]},{w:78,h:104,ox:-40,oy:98,at:[1290,515,1368,515,1446,515,1524,515,1602,515,1680,515,1758,515]}],hurt:[{w:116,h:112,ox:-48,oy:100,at:[101,280,217,280,333,280,449,280,565,280,681,280]}]}},assassin:{size:[2048,352],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:64,h:120,ox:-32,oy:110,at:[588,0,652,0,716,0,780,0,844,0,908,0,972,0,1036,0,1100,0]},null,{w:64,h:108,ox:-32,oy:100,at:[93,238,157,238,221,238,285,238,349,238,413,238,477,238,541,238,605,238]},{w:77,h:118,ox:-34,oy:112,at:[1734,0,1811,0,1888,0,1965,0,0,120,77,120,154,120,231,120,308,120]}],slash:[{w:98,h:120,ox:-32,oy:112,at:[0,0,98,0,196,0,294,0,392,0,490,0]},null,{w:99,h:106,ox:-32,oy:100,at:[669,238,768,238,867,238,966,238,1065,238,1164,238]},{w:95,h:118,ox:-28,oy:112,at:[1164,0,1259,0,1354,0,1449,0,1544,0,1639,0]}],spellcast:[{w:96,h:116,ox:-48,oy:110,at:[889,120,985,120,1081,120,1177,120,1273,120,1369,120,1465,120]},null,{w:96,h:106,ox:-48,oy:100,at:[1263,238,1359,238,1455,238,1551,238,1647,238,1743,238,1839,238]},{w:72,h:118,ox:-40,oy:112,at:[385,120,457,120,529,120,601,120,673,120,745,120,817,120]}],hurt:[{w:93,h:113,ox:-32,oy:103,at:[1561,120,1654,120,1747,120,1840,120,1933,120,0,238]}]}},berserker:{size:[1024,1536],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"spellcast",death:"hurt"},anims:{walk:[{w:99,h:147,ox:-34,oy:137,at:[740,736,839,736,0,885,99,885,198,885,297,885,396,885,495,885,594,885]},null,{w:99,h:147,ox:-65,oy:137,at:[693,885,792,885,891,885,0,1032,99,1032,198,1032,297,1032,396,1032,495,1032]},{w:101,h:131,ox:-68,oy:123,at:[594,1032,695,1032,796,1032,897,1032,0,1179,101,1179,202,1179,303,1179,404,1179]}],thrust:[{w:99,h:178,ox:-34,oy:168,at:[800,0,899,0,0,232,99,232,198,232,297,232,396,232,495,232]},null,{w:100,h:232,ox:-65,oy:168,at:[0,0,100,0,200,0,300,0,400,0,500,0,600,0,700,0]},{w:218,h:163,ox:-88,oy:154,at:[594,232,0,410,218,410,436,410,654,410,0,573,218,573,436,573]}],spellcast:[{w:108,h:118,ox:-54,oy:110,at:[0,1310,108,1310,216,1310,324,1310,432,1310,540,1310,648,1310]},null,{w:108,h:108,ox:-54,oy:100,at:[756,1310,864,1310,0,1428,108,1428,216,1428,324,1428,432,1428]},{w:74,h:120,ox:-42,oy:112,at:[505,1179,579,1179,653,1179,727,1179,801,1179,875,1179,949,1179]}],hurt:[{w:185,h:149,ox:-58,oy:133,at:[654,573,839,573,0,736,185,736,370,736,555,736]}]}},witch:{size:[512,1120],roles:{walk:"walk",attack:"spellcast",strike:"spellcast",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:126,ox:-34,oy:116,at:[0,126,68,126,136,126,204,126,272,126,340,126,408,126,0,252,68,252]},null,{w:68,h:124,ox:-34,oy:114,at:[136,252,204,252,272,252,340,252,408,252,0,378,68,378,136,378,204,378]},{w:66,h:124,ox:-34,oy:114,at:[272,378,338,378,404,378,0,502,66,502,132,502,198,502,264,502,330,502]}],spellcast:[{w:96,h:121,ox:-48,oy:113,at:[158,870,254,870,350,870,0,992,96,992,192,992,288,992]},null,{w:96,h:122,ox:-48,oy:114,at:[396,502,0,626,96,626,192,626,288,626,384,626,0,748]},{w:79,h:122,ox:-42,oy:114,at:[96,748,175,748,254,748,333,748,412,748,0,870,79,870]}],hurt:[{w:78,h:126,ox:-34,oy:114,at:[0,0,78,0,156,0,234,0,312,0,390,0]}]}},ninja:{size:[512,1856],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:68,h:126,ox:-34,oy:116,at:[0,0,68,0,136,0,204,0,272,0,340,0,408,0,0,126,68,126]},null,{w:71,h:116,ox:-34,oy:108,at:[297,252,368,252,439,252,0,372,71,372,142,372,213,372,284,372,355,372]},{w:88,h:114,ox:-34,oy:108,at:[0,1288,88,1288,176,1288,264,1288,352,1288,0,1402,88,1402,176,1402,264,1402]}],slash:[{w:153,h:115,ox:-53,oy:107,at:[0,488,153,488,306,488,0,603,153,603,306,603]},null,{w:155,h:114,ox:-54,oy:108,at:[0,718,155,718,310,718,0,832,155,832,310,832]},{w:121,h:114,ox:-30,oy:108,at:[0,946,121,946,242,946,363,946,0,1060,121,1060]}],spellcast:[{w:96,h:111,ox:-48,oy:105,at:[360,1516,0,1630,96,1630,192,1630,288,1630,384,1630,0,1741]},null,{w:96,h:114,ox:-48,oy:108,at:[242,1060,338,1060,0,1174,96,1174,192,1174,288,1174,384,1174]},{w:72,h:114,ox:-40,oy:108,at:[352,1402,424,1402,0,1516,72,1516,144,1516,216,1516,288,1516]}],hurt:[{w:99,h:120,ox:-34,oy:108,at:[136,126,235,126,334,126,0,252,99,252,198,252]}]}},samurai:{size:[1024,936],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:79,h:109,ox:-42,oy:101,at:[390,388,469,388,548,388,627,388,706,388,785,388,864,388,943,388,0,499]},null,{w:78,h:109,ox:-41,oy:101,at:[79,499,157,499,235,499,313,499,391,499,469,499,547,499,625,499,703,499]},{w:117,h:107,ox:-36,oy:101,at:[781,499,898,499,0,608,117,608,234,608,351,608,468,608,585,608,702,608]}],slash:[{w:153,h:150,ox:-59,oy:142,at:[0,0,153,0,306,0,459,0,612,0,765,0]},null,{w:153,h:123,ox:-59,oy:101,at:[0,150,153,150,306,150,459,150,612,150,765,150]},{w:146,h:115,ox:-35,oy:101,at:[0,273,146,273,292,273,438,273,584,273,730,273]}],spellcast:[{w:108,h:105,ox:-54,oy:99,at:[148,822,256,822,364,822,472,822,580,822,688,822,796,822]},null,{w:108,h:107,ox:-54,oy:101,at:[819,608,0,715,108,715,216,715,324,715,432,715,540,715]},{w:74,h:107,ox:-42,oy:101,at:[648,715,722,715,796,715,870,715,944,715,0,822,74,822]}],hurt:[{w:78,h:111,ox:-34,oy:101,at:[876,273,0,388,78,388,156,388,234,388,312,388]}]}},werewolf:{size:[1024,824],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:84,h:121,ox:-42,oy:112,at:[0,0,84,0,168,0,252,0,336,0,420,0,504,0,588,0,672,0]},null,{w:84,h:113,ox:-42,oy:103,at:[600,479,684,479,768,479,852,479,936,479,0,595,84,595,168,595,252,595]},{w:84,h:120,ox:-52,oy:112,at:[0,241,84,241,168,241,252,241,336,241,420,241,504,241,588,241,672,241]}],slash:[{w:94,h:118,ox:-40,oy:110,at:[756,241,850,241,0,361,94,361,188,361,282,361]},null,{w:98,h:111,ox:-42,oy:103,at:[108,708,206,708,304,708,402,708,500,708,598,708]},{w:105,h:120,ox:-53,oy:112,at:[756,0,861,0,0,121,105,121,210,121,315,121]}],spellcast:[{w:108,h:116,ox:-54,oy:110,at:[376,361,484,361,592,361,700,361,808,361,916,361,0,479]},null,{w:108,h:111,ox:-54,oy:103,at:[336,595,444,595,552,595,660,595,768,595,876,595,0,708]},{w:86,h:120,ox:-54,oy:112,at:[420,121,506,121,592,121,678,121,764,121,850,121,936,121]}],hurt:[{w:82,h:115,ox:-36,oy:103,at:[108,479,190,479,272,479,354,479,436,479,518,479]}]}},paladin:{size:[1024,888],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:84,h:109,ox:-50,oy:101,at:[940,450,0,560,84,560,168,560,252,560,336,560,420,560,504,560,588,560]},null,{w:84,h:110,ox:-50,oy:100,at:[184,450,268,450,352,450,436,450,520,450,604,450,688,450,772,450,856,450]},{w:109,h:108,ox:-48,oy:100,at:[672,560,781,560,890,560,0,669,109,669,218,669,327,669,436,669,545,669]}],slash:[{w:158,h:117,ox:-56,oy:109,at:[0,0,158,0,316,0,474,0,632,0,790,0]},null,{w:146,h:110,ox:-62,oy:100,at:[0,230,146,230,292,230,438,230,584,230,730,230]},{w:148,h:113,ox:-48,oy:103,at:[0,117,148,117,296,117,444,117,592,117,740,117]}],spellcast:[{w:108,h:105,ox:-54,oy:99,at:[148,777,256,777,364,777,472,777,580,777,688,777,796,777]},null,{w:108,h:110,ox:-54,oy:100,at:[876,230,0,340,108,340,216,340,324,340,432,340,540,340]},{w:74,h:108,ox:-42,oy:100,at:[654,669,728,669,802,669,876,669,950,669,0,777,74,777]}],hurt:[{w:92,h:110,ox:-48,oy:100,at:[648,340,740,340,832,340,924,340,0,450,92,450]}]}},exorcist:{size:[1024,1248],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"thrust",death:"hurt"},anims:{walk:[{w:103,h:135,ox:-34,oy:127,at:[684,691,787,691,890,691,0,848,103,848,206,848,309,848,412,848,515,848]},null,{w:103,h:135,ox:-69,oy:127,at:[618,848,721,848,824,848,0,983,103,983,206,983,309,983,412,983,515,983]},{w:94,h:123,ox:-62,oy:117,at:[618,983,712,983,806,983,900,983,0,1118,94,1118,188,1118,282,1118,376,1118]}],thrust:[{w:104,h:165,ox:-35,oy:155,at:[0,206,104,206,208,206,312,206,416,206,520,206,624,206,728,206]},null,{w:116,h:206,ox:-69,oy:155,at:[0,0,116,0,232,0,348,0,464,0,580,0,696,0,812,0]},{w:194,h:160,ox:-76,oy:144,at:[0,371,194,371,388,371,582,371,776,371,0,531,194,531,388,531]}],hurt:[{w:171,h:157,ox:-57,oy:123,at:[582,531,753,531,0,691,171,691,342,691,513,691]}]}},bandit:{size:[512,1560],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:74,h:112,ox:-37,oy:102,at:[432,343,0,456,74,456,148,456,222,456,296,456,370,456,0,568,74,568]},null,{w:72,h:113,ox:-36,oy:103,at:[291,230,363,230,435,230,0,343,72,343,144,343,216,343,288,343,360,343]},{w:79,h:109,ox:-36,oy:101,at:[291,1013,370,1013,0,1122,79,1122,158,1122,237,1122,316,1122,395,1122,0,1231]}],slash:[{w:105,h:115,ox:-39,oy:105,at:[0,0,105,0,210,0,315,0,0,115,105,115]},null,{w:105,h:111,ox:-38,oy:103,at:[0,791,105,791,210,791,315,791,0,902,105,902]},{w:97,h:109,ox:-30,oy:101,at:[210,902,307,902,404,902,0,1013,97,1013,194,1013]}],spellcast:[{w:108,h:108,ox:-54,oy:100,at:[148,1340,256,1340,364,1340,0,1449,108,1449,216,1449,324,1449]},null,{w:108,h:111,ox:-54,oy:103,at:[148,568,256,568,364,568,0,680,108,680,216,680,324,680]},{w:74,h:109,ox:-42,oy:101,at:[79,1231,153,1231,227,1231,301,1231,375,1231,0,1340,74,1340]}],hurt:[{w:97,h:113,ox:-36,oy:103,at:[210,115,307,115,404,115,0,230,97,230,194,230]}]}},ranger:{size:[1024,1216],roles:{walk:"walk",attack:"shoot",strike:"shoot",cast:"spellcast",death:"hurt"},anims:{walk:[{w:111,h:120,ox:-38,oy:110,at:[770,278,881,278,0,411,111,411,222,411,333,411,444,411,555,411,666,411]},null,{w:93,h:106,ox:-37,oy:98,at:[136,1003,229,1003,322,1003,415,1003,508,1003,601,1003,694,1003,787,1003,880,1003]},{w:110,h:118,ox:-42,oy:112,at:[0,651,110,651,220,651,330,651,440,651,550,651,660,651,770,651,880,651]}],shoot:[{w:98,h:139,ox:-52,oy:129,at:[0,0,98,0,196,0,294,0,392,0,490,0,588,0,686,0,784,0,882,0,0,139,98,139,196,139]},null,{w:92,h:120,ox:-44,oy:112,at:[777,411,869,411,0,531,92,531,184,531,276,531,368,531,460,531,552,531,644,531,736,531,828,531,920,531]},{w:110,h:133,ox:-42,oy:127,at:[294,139,404,139,514,139,624,139,734,139,844,139,0,278,110,278,220,278,330,278,440,278,550,278,660,278]}],spellcast:[{w:96,h:116,ox:-48,oy:110,at:[546,769,642,769,738,769,834,769,0,887,96,887,192,887]},null,{w:96,h:104,ox:-48,oy:98,at:[0,1111,96,1111,192,1111,288,1111,384,1111,480,1111,576,1111]},{w:78,h:118,ox:-40,oy:112,at:[0,769,78,769,156,769,234,769,312,769,390,769,468,769]}],hurt:[{w:136,h:108,ox:-68,oy:98,at:[288,887,424,887,560,887,696,887,832,887,0,1003]}]}},blacksmith:{size:[512,1728],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:75,h:110,ox:-32,oy:100,at:[420,127,0,254,75,254,150,254,225,254,300,254,375,254,0,364,75,364]},null,{w:64,h:106,ox:-32,oy:98,at:[306,474,370,474,434,474,0,582,64,582,128,582,192,582,256,582,320,582]},{w:89,h:104,ox:-34,oy:98,at:[192,1312,281,1312,370,1312,0,1416,89,1416,178,1416,267,1416,356,1416,0,1520]}],slash:[{w:140,h:127,ox:-52,oy:119,at:[0,0,140,0,280,0,0,127,140,127,280,127]},null,{w:156,h:104,ox:-59,oy:98,at:[0,688,156,688,312,688,0,792,156,792,312,792]},{w:121,h:104,ox:-28,oy:98,at:[0,896,121,896,242,896,363,896,0,1e3,121,1e3]}],spellcast:[{w:96,h:104,ox:-48,oy:98,at:[242,1e3,338,1e3,0,1104,96,1104,192,1104,288,1104,384,1104]},null,{w:96,h:104,ox:-48,oy:98,at:[0,1208,96,1208,192,1208,288,1208,384,1208,0,1312,96,1312]},{w:72,h:104,ox:-40,oy:98,at:[89,1520,161,1520,233,1520,305,1520,377,1520,0,1624,72,1624]}],hurt:[{w:102,h:108,ox:-58,oy:98,at:[150,364,252,364,354,364,0,474,102,474,204,474]}]}},alchemist:{size:[512,1288],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:64,h:111,ox:-32,oy:101,at:[0,0,64,0,128,0,192,0,256,0,320,0,384,0,448,0,0,111]},null,{w:64,h:108,ox:-32,oy:100,at:[78,222,142,222,206,222,270,222,334,222,398,222,0,332,64,332,128,332]},{w:62,h:104,ox:-34,oy:98,at:[360,1074,422,1074,0,1178,62,1178,124,1178,186,1178,248,1178,310,1178,372,1178]}],slash:[{w:86,h:107,ox:-32,oy:99,at:[192,332,278,332,364,332,0,440,86,440,172,440]},null,{w:88,h:106,ox:-32,oy:100,at:[0,653,88,653,176,653,264,653,352,653,0,759]},{w:80,h:104,ox:-28,oy:98,at:[288,865,368,865,0,970,80,970,160,970,240,970]}],spellcast:[{w:96,h:105,ox:-48,oy:99,at:[88,759,184,759,280,759,376,759,0,865,96,865,192,865]},null,{w:96,h:106,ox:-48,oy:100,at:[258,440,354,440,0,547,96,547,192,547,288,547,384,547]},{w:72,h:104,ox:-40,oy:98,at:[320,970,392,970,0,1074,72,1074,144,1074,216,1074,288,1074]}],hurt:[{w:78,h:110,ox:-34,oy:100,at:[64,111,142,111,220,111,298,111,376,111,0,222]}]}},vampire:{size:[2048,624],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:136,h:126,ox:-68,oy:116,at:[0,0,136,0,272,0,408,0,544,0,680,0,816,0,952,0,1088,0]},null,{w:136,h:126,ox:-68,oy:116,at:[1224,0,1360,0,1496,0,1632,0,1768,0,1904,0,0,126,136,126,272,126]},{w:96,h:124,ox:-68,oy:116,at:[103,500,199,500,295,500,391,500,487,500,583,500,679,500,775,500,871,500]}],slash:[{w:136,h:126,ox:-68,oy:116,at:[408,126,544,126,680,126,816,126,952,126,1088,126]},null,{w:136,h:124,ox:-68,oy:116,at:[0,252,136,252,272,252,408,252,544,252,680,252]},{w:118,h:124,ox:-66,oy:116,at:[680,376,798,376,916,376,1034,376,1152,376,1270,376]}],spellcast:[{w:136,h:124,ox:-68,oy:116,at:[816,252,952,252,1088,252,1224,252,1360,252,1496,252,1632,252]},null,{w:136,h:124,ox:-68,oy:116,at:[1768,252,1904,252,0,376,136,376,272,376,408,376,544,376]},{w:103,h:124,ox:-66,oy:116,at:[1388,376,1491,376,1594,376,1697,376,1800,376,1903,376,0,500]}],hurt:[{w:136,h:126,ox:-68,oy:116,at:[1224,126,1360,126,1496,126,1632,126,1768,126,1904,126]}]}},necromancer:{size:[512,1888],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"thrust",death:"hurt"},anims:{walk:[{w:81,h:137,ox:-37,oy:129,at:[0,1472,81,1472,162,1472,243,1472,324,1472,405,1472,0,1609,81,1609,162,1609]},null,{w:78,h:137,ox:-36,oy:129,at:[243,1609,321,1609,399,1609,0,1746,78,1746,156,1746,234,1746,312,1746,390,1746]},{w:127,h:145,ox:-63,oy:139,at:[170,477,297,477,0,626,127,626,254,626,381,626,0,771,127,771,254,771]}],thrust:[{w:85,h:149,ox:-37,oy:139,at:[0,328,85,328,170,328,255,328,340,328,425,328,0,477,85,477]},null,{w:120,h:164,ox:-64,oy:129,at:[0,0,120,0,240,0,360,0,0,164,120,164,240,164,360,164]},{w:160,h:137,ox:-58,oy:131,at:[125,1057,285,1057,0,1198,160,1198,320,1198,0,1335,160,1335,320,1335]}],hurt:[{w:125,h:141,ox:-64,oy:129,at:[381,771,0,916,125,916,250,916,375,916,0,1057]}]}},barbarian:{size:[1024,936],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:74,h:111,ox:-37,oy:101,at:[80,387,154,387,228,387,302,387,376,387,450,387,524,387,598,387,672,387]},null,{w:81,h:110,ox:-43,oy:100,at:[746,387,827,387,908,387,0,499,81,499,162,499,243,499,324,499,405,499]},{w:115,h:109,ox:-36,oy:101,at:[486,499,601,499,716,499,831,499,0,609,115,609,230,609,345,609,460,609]}],slash:[{w:145,h:150,ox:-57,oy:140,at:[0,0,145,0,290,0,435,0,580,0,725,0]},null,{w:145,h:120,ox:-57,oy:100,at:[870,0,0,150,145,150,290,150,435,150,580,150]},{w:146,h:117,ox:-37,oy:101,at:[725,150,871,150,0,270,146,270,292,270,438,270]}],spellcast:[{w:108,h:107,ox:-54,oy:99,at:[830,718,0,827,108,827,216,827,324,827,432,827,540,827]},null,{w:108,h:108,ox:-54,oy:100,at:[74,718,182,718,290,718,398,718,506,718,614,718,722,718]},{w:74,h:109,ox:-42,oy:101,at:[575,609,649,609,723,609,797,609,871,609,945,609,0,718]}],hurt:[{w:80,h:112,ox:-36,oy:100,at:[584,270,664,270,744,270,824,270,904,270,0,387]}]}},cannibal:{size:[1024,1376],roles:{walk:"walk",attack:"shoot",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:96,h:112,ox:-38,oy:104,at:[324,822,420,822,516,822,612,822,708,822,804,822,900,822,0,934,96,934]},null,{w:104,h:114,ox:-36,oy:106,at:[518,593,622,593,726,593,830,593,0,708,104,708,208,708,312,708,416,708]},{w:134,h:115,ox:-66,oy:109,at:[0,133,134,133,268,133,402,133,536,133,670,133,804,133,0,248,134,248]}],shoot:[{w:78,h:133,ox:-39,oy:123,at:[0,0,78,0,156,0,234,0,312,0,390,0,468,0,546,0,624,0,702,0,780,0,858,0,936,0]},null,{w:76,h:112,ox:-42,oy:106,at:[756,934,832,934,908,934,0,1046,76,1046,152,1046,228,1046,304,1046,380,1046,456,1046,532,1046,608,1046,684,1046]},{w:106,h:115,ox:-42,oy:109,at:[130,363,236,363,342,363,448,363,554,363,660,363,766,363,872,363,0,478,106,478,212,478,318,478,424,478]}],slash:[{w:93,h:110,ox:-39,oy:102,at:[760,1046,853,1046,0,1158,93,1158,186,1158,279,1158]},null,{w:94,h:112,ox:-38,oy:106,at:[192,934,286,934,380,934,474,934,568,934,662,934]},{w:82,h:115,ox:-30,oy:109,at:[530,478,612,478,694,478,776,478,858,478,940,478]}],spellcast:[{w:108,h:108,ox:-54,oy:102,at:[372,1158,480,1158,588,1158,696,1158,804,1158,912,1158,0,1268]},null,{w:108,h:112,ox:-54,oy:106,at:[520,708,628,708,736,708,844,708,0,822,108,822,216,822]},{w:74,h:115,ox:-42,oy:109,at:[0,593,74,593,148,593,222,593,296,593,370,593,444,593]}],hurt:[{w:130,h:115,ox:-62,oy:103,at:[268,248,398,248,528,248,658,248,788,248,0,363]}]}},shaman:{size:[1024,648],roles:{walk:"walk",attack:"spellcast",strike:"spellcast",cast:"spellcast",death:"hurt"},anims:{walk:[{w:88,h:115,ox:-51,oy:107,at:[455,412,543,412,631,412,719,412,807,412,895,412,0,527,88,527,176,527]},null,{w:85,h:116,ox:-36,oy:108,at:[0,296,85,296,170,296,255,296,340,296,425,296,510,296,595,296,680,296]},{w:77,h:114,ox:-36,oy:108,at:[264,527,341,527,418,527,495,527,572,527,649,527,726,527,803,527,880,527]}],spellcast:[{w:108,h:148,ox:-54,oy:142,at:[0,0,108,0,216,0,324,0,432,0,540,0,648,0]},null,{w:108,h:148,ox:-54,oy:142,at:[756,0,864,0,0,148,108,148,216,148,324,148,432,148]},{w:91,h:115,ox:-42,oy:109,at:[765,296,856,296,0,412,91,412,182,412,273,412,364,412]}],hurt:[{w:80,h:120,ox:-36,oy:108,at:[540,148,620,148,700,148,780,148,860,148,940,148]}]}},oracle:{size:[512,984],roles:{walk:"walk",attack:"spellcast",strike:"spellcast",cast:"spellcast",death:"hurt"},anims:{walk:[{w:64,h:113,ox:-32,oy:103,at:[0,0,64,0,128,0,192,0,256,0,320,0,384,0,448,0,0,113]},null,{w:64,h:108,ox:-32,oy:100,at:[76,226,140,226,204,226,268,226,332,226,396,226,0,336,64,336,128,336]},{w:62,h:107,ox:-34,oy:101,at:[0,658,62,658,124,658,186,658,248,658,310,658,372,658,434,658,0,765]}],spellcast:[{w:96,h:107,ox:-48,oy:101,at:[192,336,288,336,384,336,0,444,96,444,192,444,288,444]},null,{w:96,h:106,ox:-48,oy:100,at:[62,765,158,765,254,765,350,765,0,872,96,872,192,872]},{w:79,h:107,ox:-42,oy:101,at:[384,444,0,551,79,551,158,551,237,551,316,551,395,551]}],hurt:[{w:76,h:110,ox:-32,oy:100,at:[64,113,140,113,216,113,292,113,368,113,0,226]}]}},amazon:{size:[1024,1160],roles:{walk:"walk",attack:"shoot",strike:"shoot",cast:"spellcast",death:"hurt"},anims:{walk:[{w:112,h:114,ox:-57,oy:104,at:[888,478,0,595,112,595,224,595,336,595,448,595,560,595,672,595,784,595]},null,{w:112,h:112,ox:-47,oy:104,at:[896,595,0,709,112,709,224,709,336,709,448,709,560,709,672,709,784,709]},{w:131,h:117,ox:-64,oy:111,at:[0,127,131,127,262,127,393,127,524,127,655,127,786,127,0,244,131,244]}],shoot:[{w:72,h:127,ox:-36,oy:117,at:[0,0,72,0,144,0,216,0,288,0,360,0,432,0,504,0,576,0,648,0,720,0,792,0,864,0]},null,{w:86,h:112,ox:-54,oy:104,at:[896,709,0,821,86,821,172,821,258,821,344,821,430,821,516,821,602,821,688,821,774,821,860,821,0,933]},{w:107,h:117,ox:-62,oy:111,at:[262,244,369,244,476,244,583,244,690,244,797,244,904,244,0,361,107,361,214,361,321,361,428,361,535,361]}],spellcast:[{w:96,h:108,ox:-48,oy:102,at:[758,933,854,933,0,1045,96,1045,192,1045,288,1045,384,1045]},null,{w:96,h:110,ox:-48,oy:104,at:[86,933,182,933,278,933,374,933,470,933,566,933,662,933]},{w:72,h:117,ox:-40,oy:111,at:[642,361,714,361,786,361,858,361,930,361,0,478,72,478]}],hurt:[{w:124,h:116,ox:-59,oy:104,at:[144,478,268,478,392,478,516,478,640,478,764,478]}]}},gladiator:{size:[512,1840],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:69,h:120,ox:-37,oy:110,at:[288,1020,357,1020,426,1020,0,1140,69,1140,138,1140,207,1140,276,1140,345,1140]},null,{w:68,h:116,ox:-32,oy:106,at:[96,1494,164,1494,232,1494,300,1494,368,1494,436,1494,0,1610,68,1610,136,1610]},{w:86,h:120,ox:-34,oy:112,at:[411,654,0,780,86,780,172,780,258,780,344,780,0,900,86,900,172,900]}],slash:[{w:170,h:127,ox:-55,oy:119,at:[0,274,170,274,340,274,0,401,170,401,340,401]},null,{w:162,h:137,ox:-56,oy:106,at:[0,0,162,0,324,0,0,137,162,137,324,137]},{w:137,h:126,ox:-28,oy:112,at:[0,528,137,528,274,528,0,654,137,654,274,654]}],spellcast:[{w:96,h:116,ox:-48,oy:110,at:[380,1260,0,1378,96,1378,192,1378,288,1378,384,1378,0,1494]},null,{w:96,h:114,ox:-48,oy:106,at:[204,1610,300,1610,396,1610,0,1726,96,1726,192,1726,288,1726]},{w:72,h:120,ox:-40,oy:112,at:[258,900,330,900,402,900,0,1020,72,1020,144,1020,216,1020]}],hurt:[{w:76,h:118,ox:-32,oy:106,at:[414,1140,0,1260,76,1260,152,1260,228,1260,304,1260]}]}},druid:{size:[1024,1448],roles:{walk:"walk",attack:"thrust",strike:"thrust",cast:"spellcast",death:"hurt"},anims:{walk:[{w:94,h:144,ox:-37,oy:136,at:[188,546,282,546,376,546,470,546,564,546,658,546,752,546,846,546,0,709]},null,{w:93,h:144,ox:-57,oy:136,at:[94,709,187,709,280,709,373,709,466,709,559,709,652,709,745,709,838,709]},{w:89,h:134,ox:-56,oy:128,at:[180,995,269,995,358,995,447,995,536,995,625,995,714,995,803,995,892,995]}],thrust:[{w:94,h:163,ox:-37,oy:153,at:[368,374,462,374,556,374,650,374,744,374,838,374,0,546,94,546]},null,{w:93,h:202,ox:-57,oy:153,at:[0,0,93,0,186,0,279,0,372,0,465,0,558,0,651,0]},{w:184,h:172,ox:-71,oy:151,at:[744,0,0,202,184,202,368,202,552,202,736,202,0,374,184,374]}],spellcast:[{w:108,h:103,ox:-54,oy:97,at:[296,1241,404,1241,512,1241,620,1241,728,1241,836,1241,0,1345]},null,{w:108,h:104,ox:-54,oy:98,at:[0,1137,108,1137,216,1137,324,1137,432,1137,540,1137,648,1137]},{w:74,h:104,ox:-42,oy:98,at:[756,1137,830,1137,904,1137,0,1241,74,1241,148,1241,222,1241]}],hurt:[{w:180,h:142,ox:-66,oy:130,at:[0,853,180,853,360,853,540,853,720,853,0,995]}]}},fallen:{size:[512,2336],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:120,h:113,ox:-56,oy:103,at:[112,1772,232,1772,352,1772,0,1886,120,1886,240,1886,360,1886,0,1999,120,1999]},null,{w:120,h:116,ox:-56,oy:108,at:[288,846,0,962,120,962,240,962,360,962,0,1078,120,1078,240,1078,360,1078]},{w:118,h:116,ox:-58,oy:110,at:[0,1194,118,1194,236,1194,354,1194,0,1310,118,1310,236,1310,354,1310,0,1426]}],slash:[{w:162,h:129,ox:-60,oy:121,at:[0,0,162,0,324,0,0,129,162,129,324,129]},null,{w:144,h:116,ox:-58,oy:110,at:[248,612,0,730,144,730,288,730,0,846,144,846]},{w:166,h:118,ox:-58,oy:112,at:[0,258,166,258,332,258,0,376,166,376,332,376]}],spellcast:[{w:112,h:109,ox:-56,oy:103,at:[240,1999,352,1999,0,2112,112,2112,224,2112,336,2112,0,2221]},null,{w:112,h:114,ox:-56,oy:108,at:[285,1542,397,1542,0,1658,112,1658,224,1658,336,1658,0,1772]},{w:95,h:116,ox:-58,oy:110,at:[118,1426,213,1426,308,1426,403,1426,0,1542,95,1542,190,1542]}],hurt:[{w:124,h:118,ox:-56,oy:108,at:[0,494,124,494,248,494,372,494,0,612,124,612]}]}},bear:{size:[1024,2280],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:128,h:171,ox:-63,oy:158,at:[176,1771,304,1771,432,1771,560,1771,688,1771,816,1771,0,1943,128,1943,256,1943]},null,{w:128,h:165,ox:-65,oy:149,at:[384,1943,512,1943,640,1943,768,1943,896,1943,0,2114,128,2114,256,2114,384,2114]},{w:88,h:172,ox:-37,oy:156,at:[396,1594,484,1594,572,1594,660,1594,748,1594,836,1594,924,1594,0,1771,88,1771]}],slash:[{w:133,h:216,ox:-62,oy:206,at:[0,0,133,0,266,0,399,0,532,0,665,0]},null,{w:133,h:211,ox:-71,oy:192,at:[798,0,0,216,133,216,266,216,399,216,532,216]},{w:213,h:187,ox:-88,oy:173,at:[242,1220,455,1220,668,1220,0,1407,213,1407,426,1407]}],spellcast:[{w:202,h:203,ox:-84,oy:195,at:[665,216,0,427,202,427,404,427,606,427,808,427,0,630]},null,{w:202,h:200,ox:-118,oy:189,at:[202,630,404,630,606,630,808,630,0,833,202,833,404,833]},{w:99,h:177,ox:-50,oy:163,at:[639,1407,738,1407,837,1407,0,1594,99,1594,198,1594,297,1594]}],hurt:[{w:242,h:187,ox:-63,oy:150,at:[606,833,0,1033,242,1033,484,1033,726,1033,0,1220]}]},tall:145},demon:{size:[1024,1168],roles:{walk:"walk",attack:"slash",strike:"slash",cast:"spellcast",death:"hurt"},anims:{walk:[{w:106,h:99,ox:-53,oy:82,at:[308,954,414,954,520,954,626,954,732,954,838,954,0,1062,106,1062,212,1062]},null,{w:106,h:117,ox:-53,oy:92,at:[472,386,578,386,684,386,790,386,896,386,0,505,106,505,212,505,318,505]},{w:149,h:111,ox:-68,oy:85,at:[424,505,573,505,722,505,871,505,0,622,149,622,298,622,447,622,596,622]}],slash:[{w:118,h:111,ox:-55,oy:97,at:[745,622,863,622,0,733,118,733,236,733,354,733]},null,{w:118,h:119,ox:-63,oy:91,at:[756,261,874,261,0,386,118,386,236,386,354,386]},{w:154,h:108,ox:-68,oy:96,at:[402,844,556,844,710,844,864,844,0,954,154,954]}],spellcast:[{w:134,h:110,ox:-67,oy:96,at:[472,733,606,733,740,733,874,733,0,844,134,844,268,844]},null,{w:134,h:129,ox:-67,oy:107,at:[0,132,134,132,268,132,402,132,536,132,670,132,804,132]},{w:139,h:132,ox:-68,oy:107,at:[0,0,139,0,278,0,417,0,556,0,695,0,834,0]}],hurt:[{w:126,h:125,ox:-64,oy:92,at:[0,261,126,261,252,261,378,261,504,261,630,261]}]},tall:86},treant:{size:[2048,1624],roles:{walk:"walk",attack:"shoot",strike:"shoot",cast:"spellcast",death:"hurt"},anims:{walk:[{w:149,h:205,ox:-76,oy:190,at:[0,425,149,425,298,425,447,425,596,425,745,425,894,425,1043,425,1192,425]},null,{w:149,h:190,ox:-73,oy:174,at:[1416,1236,1565,1236,1714,1236,1863,1236,0,1429,149,1429,298,1429,447,1429,596,1429]},{w:131,h:203,ox:-62,oy:185,at:[1890,630,0,834,131,834,262,834,393,834,524,834,655,834,786,834,917,834]}],shoot:[{w:177,h:212,ox:-77,oy:201,at:[1632,0,1809,0,0,213,177,213,354,213,531,213,708,213,885,213,1062,213,1239,213,1416,213,1593,213,1770,213]},null,{w:177,h:193,ox:-100,oy:182,at:[1127,1037,1304,1037,1481,1037,1658,1037,1835,1037,0,1236,177,1236,354,1236,531,1236,708,1236,885,1236,1062,1236,1239,1236]},{w:189,h:204,ox:-112,oy:187,at:[1341,425,1530,425,1719,425,0,630,189,630,378,630,567,630,756,630,945,630,1134,630,1323,630,1512,630,1701,630]}],spellcast:[{w:161,h:199,ox:-80,oy:188,at:[0,1037,161,1037,322,1037,483,1037,644,1037,805,1037,966,1037]},null,{w:161,h:187,ox:-81,oy:176,at:[745,1429,906,1429,1067,1429,1228,1429,1389,1429,1550,1429,1711,1429]},{w:129,h:202,ox:-67,oy:185,at:[1048,834,1177,834,1306,834,1435,834,1564,834,1693,834,1822,834]}],hurt:[{w:272,h:213,ox:-68,oy:177,at:[0,0,272,0,544,0,816,0,1088,0,1360,0]}]},tall:170}};var C1=.95/32/2*.86,Ka=52*2,gc=i=>(i*2).toFixed(1),Os={UP:0,LEFT:1,DOWN:2,RIGHT:3},yc=Math.PI*2,yT={slash:[5,3,1.6,1.4,2.6,5],thrust:[2,2.4,2.8,2,1.4,4,2.4,2],shoot:[1,1.2,1.4,1.4,1.4,1.6,1.8,2,2.4,1,1.4,1.6,1.4],spellcast:[1.4,1.6,1.8,2,2.4,4.2,1.6],hurt:[2,1.6,1.4,1.6,2,6]},Za={slash:.5,thrust:.5,shoot:.72,spellcast:.55},R1=8,_T=1.7,xT=9,P1="4.2",vT=Object.fromEntries(Object.entries(yT).map(([i,t])=>{let e=t.reduce((s,r)=>s+r,0),n=0;return[i,t.map(s=>n+=s/e)]}));function wT(i,t){let e=vT[i],n=e.findIndex(s=>t<s);return n<0?e.length-1:n}var I1=`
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
    float breath = sin(t * ${P1}) * uIdle.x;
    p.y *= uPose.y * (1.0 + breath * (0.011 + 0.012 * uIdle.z));
    p.x *= uPose.x;
    // Bend like a sapling: feet planted, the curve growing towards the head.
    float h = max(p.y, 0.0) / ${Ka.toFixed(1)};
    float curve = h < 1.0 ? h * h : 2.0 * h - 1.0;
    p.x += (uPose.z + sway * 0.035) * curve * ${Ka.toFixed(1)};
    return p * ${C1.toFixed(6)};
  }
`,L1=`
  ${I1}
  ${Sn}
  void main() {
    vec3 anchor = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    gl_Position = billboard(anchor, figureLocal() + vec2(0.0, uPose.w));
  }
`,U1=`
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform vec4 uTint;     // color + amount: hit flash, buffs, wounds
  uniform vec2 uFade;     // greyscale, opacity
  uniform vec3 uIdle;
  uniform vec4 uOutline;  // color + strength
  uniform vec3 uUnitLight;
  uniform float uTime;
  varying vec2 vPx;
  varying float vRise;
  void main() {
    // The chest rises and falls, carrying shoulders, arms and head with it.
    vec2 px = vPx;
    float breath = 0.5 + 0.5 * sin((uTime + uIdle.y * 3.0) * ${P1});
    px.y += (breath - 1.0) * uIdle.x * (1.3 + uIdle.z * 1.4) * ${gc(1)} * smoothstep(${gc(17)}, ${gc(30)}, vRise);
    vec4 c = texture2D(uMap, px / uSize, -0.5); // favor the sharper mip level
    c.rgb *= uUnitLight;
    if (uOutline.a > 0.0 && c.a < 0.5) {
      vec2 s = uSize;
      float o = ${gc(1)};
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
`,bT=`
  ${I1}
  ${ic}
  void main() {
    // Airborne units leave a smaller shadow, right below them.
    vec3 anchor = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    gl_Position = groundShadow(anchor, figureLocal() * (1.0 - clamp(uPose.w * 0.35, 0.0, 0.45)));
  }
`,MT=`
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform vec2 uFade;
  varying vec2 vPx;
  varying float vRise;
  void main() {
    if (texture2D(uMap, vPx / uSize).a < 0.5) discard;
    gl_FragColor = vec4(0.04, 0.06, 0.16, 0.36 * uFade.y);
  }
`,_c=un(10);_c.boundingSphere=new bi(new R(0,.8,0),3);var k1=i=>$r(`heroes/${i}.webp`,{adaptive:!0});function D1(i){qr[i]&&k1(i).catch(()=>{})}var xc=class{constructor(t,e=6){this.pool=Array.from({length:e},()=>{let n={uMap:{value:null},uSize:{value:new ct},uRect:{value:new ee},uOff:{value:new ct},uSide:{value:1},uPose:{value:new ee},uTint:{value:new ee},uFade:{value:new ct},uIdle:{value:new R},uOutline:{value:new ee},uTime:Qt.uTime,uUnitLight:Qt.uUnitLight},s=new jt(_c,new ce({vertexShader:L1,fragmentShader:U1,uniforms:n,transparent:!0,premultipliedAlpha:!0,depthWrite:!1,side:ke}));return s.visible=!1,s.renderOrder=4,s.raycast=()=>{},t.add(s),s}),this._next=0}capture(t,e){let n=this.pool[this._next];this._next=(this._next+1)%this.pool.length;let s=t.uniforms,r=n.material.uniforms;r.uMap.value=s.uMap.value,r.uSide.value=s.uSide.value;for(let a of["uSize","uRect","uOff","uPose"])r[a].value.copy(s[a].value);return r.uTint.value.set((e>>16&255)/255,(e>>8&255)/255,(e&255)/255,.65),t.body.getWorldPosition(n.position),n.visible=!!r.uMap.value,a=>{r.uFade.value.y=a,a<=0&&(n.visible=!1)}}},vc=class extends _n{constructor(t){super();let e=qr[t]?t:"knight";this.art=qr[e],this.facingYaw=0,this._dir=Os.DOWN,this._anim="walk",this._frame=0,this._shown="",this._stretch=[1,1],this._lean=0,this._sway=0,this._idle=1,this._clock=0;let n=Math.random()*yc;this.uniforms={uMap:{value:null},uSize:{value:new ct(...this.art.size)},uRect:{value:new ee},uOff:{value:new ct},uSide:{value:1},uPose:{value:new ee(1,1,0,0)},uTint:{value:new ee(1,1,1,0)},uFade:{value:new ct(0,1)},uIdle:{value:new R(1,n,0)},uOutline:{value:new ee(1,1,1,0)},uTime:Qt.uTime,uUnitLight:Qt.uUnitLight},this.body=new jt(_c,new ce({vertexShader:L1,fragmentShader:U1,uniforms:this.uniforms,transparent:!0,premultipliedAlpha:!0,side:ke})),this.body.renderOrder=5,this.shadow=new jt(_c,new ce({vertexShader:bT,fragmentShader:MT,uniforms:this.uniforms,side:ke,...cc})),this.shadow.renderOrder=1;for(let s of[this.body,this.shadow])s.visible=!1,s.raycast=()=>{},this.add(s);this.wear(e)}wear(t){let e=qr[t]?t:"knight";this.ready=k1(e).then(n=>{this.art=qr[e],this.uniforms.uMap.value=n,this.uniforms.uSize.value.set(...this.art.size),this._shown="",this.stand(),this.body.visible=this.shadow.visible=!0}).catch(n=>console.error(`[sprites] ${e} failed to load`,n))}get headroom(){return Math.max(0,(this.art.tall??0)-Ka)*C1}animFor(t){return this.art.roles[t]}stand(){this._anim="walk",this._frame=0}walk(t){this._anim="walk";let e=t/_T;return this._frame=1+Math.floor(e*R1)%R1,e*2%1}pose(t,e){this._anim=this.animFor(t),this._frame=wT(this._anim,e)}setFacing(t){this.facingYaw=t}stretch(t,e){this._stretch[0]=t,this._stretch[1]=e}set lean(t){this._lean=t}set sway(t){this._sway=t}nudge(t,e){this.body.position.set(t,0,e),this.shadow.position.set(t,0,e)}set lift(t){this.uniforms.uPose.value.w=t}tint(t,e){this.uniforms.uTint.value.set((t>>16&255)/255,(t>>8&255)/255,(t&255)/255,e)}outline(t,e){this.uniforms.uOutline.value.set((t>>16&255)/255,(t>>8&255)/255,(t&255)/255,e)}set grey(t){this.uniforms.uFade.value.x=t}set opacity(t){this.uniforms.uFade.value.y=t}idle(t,e=0){this._idle=t,this.uniforms.uIdle.value.z=e}update(t){let e=this.uniforms.uIdle.value,n=Qt.uTime.value;e.x+=(this._idle-e.x)*Math.min(1,Math.max(0,n-this._clock)*xT),this._clock=n;let s=this.art.anims[this._anim];s.length>1&&(this._dir=this._viewDirection(t));let r=s.length>1&&this._dir===Os.LEFT,a=s.length<2?0:r?Os.RIGHT:this._dir,o=this.facingYaw-t,l=this.uniforms.uPose.value;l.x=this._stretch[0],l.y=this._stretch[1]*(1-.22*Math.abs(this._lean*Math.cos(o))),l.z=(this._lean*Math.sin(o)+this._sway)*Ka/Math.max(Ka,this.art.tall??0),this.uniforms.uSide.value=r?-1:1;let c=`${this._anim}${a}:${this._frame}`;if(c===this._shown)return;this._shown=c;let h=s[a];this.uniforms.uRect.value.set(h.at[this._frame*2],h.at[this._frame*2+1],h.w,h.h),this.uniforms.uOff.value.set(h.ox,h.oy)}_viewDirection(t){let e=this.facingYaw-t,n=a=>Math.abs(((e-a)%yc+yc+Math.PI)%yc-Math.PI),s={[Os.DOWN]:n(0),[Os.RIGHT]:n(Math.PI/2),[Os.UP]:n(Math.PI),[Os.LEFT]:n(-Math.PI/2)},r=this._dir;for(let a of[0,1,2,3])s[a]<s[r]-.12&&(r=a);return r}dispose(){this.body.material.dispose(),this.shadow.material.dispose()}};var O1=64,ST=`
  attribute vec4 aAnchor; // feet position, height off the ground
  attribute vec4 aLook;   // color, strength
  attribute float aPhase;
  varying vec2 vUv;
  varying vec4 vLook;
  varying float vPhase;
  ${Sn}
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
`,TT=`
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
`,wc=class{constructor(t){let e=un(),n=new Mn;n.setIndex(e.index),n.setAttribute("position",e.attributes.position);let s=(a,o)=>{let l=new De(new Float32Array(O1*o),o);return l.setUsage(zr),n.setAttribute(a,l),l};this._anchor=s("aAnchor",4),this._look=s("aLook",4),this._phase=s("aPhase",1),n.instanceCount=0,this._geo=n,this._color=new Ut;let r=new jt(n,new ce({vertexShader:ST,fragmentShader:TT,uniforms:{uTime:Qt.uTime},transparent:!0,premultipliedAlpha:!0,depthWrite:!1}));r.frustumCulled=!1,r.renderOrder=3,r.raycast=()=>{},t.add(r)}update(t){let e=0;for(let[n,s]of t){let r=T1[s.level];if(!r||s.dying||e===O1)continue;let{x:a,y:o,z:l}=s.position;this._anchor.setXYZW(e,a+s.body.position.x,o,l+s.body.position.z,s.uniforms.uPose.value.w),this._color.setHex(r.color,Pe),this._look.setXYZW(e,this._color.r,this._color.g,this._color.b,r.strength),this._phase.setX(e,n*1.7%6.283),e++}this._geo.instanceCount=e,this._anchor.needsUpdate=this._look.needsUpdate=this._phase.needsUpdate=!0}};var AT=260,RT=420,CT=360,sf=.62,PT=8,IT=11,LT=`
  varying vec2 vNdc;
  void main() {
    vNdc = vec2(position.x * 2.0, position.y * 2.0 - 1.0);
    gl_Position = vec4(vNdc, 0.0, 1.0);
  }
`,UT=`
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
`,F1=34,B1=7,kT={spell:{darkness:.74,sparks:F1+B1+1,shine:1.6},skill:{darkness:.42,sparks:9,shine:.6},support:{darkness:.3,sparks:14,shine:.6}},DT=`
  attribute vec4 aSeed; // angle, two random numbers, kind: 0 = mote, 1 = arc, 2 = core
  uniform vec3 uAnchor;
  uniform float uUp;
  uniform float uAge;    // seconds since the casting began
  uniform float uCharge; // 0..1
  varying vec2 vUv;      // -1..1 across the quad
  varying vec2 vCells;   // art pixels across the quad, so the light matches the sprites
  varying vec3 vLook;    // kind, brightness, arc shape
  varying float vAccent; // share of the accent color
  ${Sn}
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
`,OT=`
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
`,N1=i=>new ce({transparent:!0,premultipliedAlpha:!0,depthWrite:!1,side:ke,...i}),bc=class{constructor(t,e){this.view=t,this.tween=e,this._darkness=0,this._fade=null,this.lights=[2.1,1.7,1.9].map(n=>({at:new R,up:sf,radius:n,strength:0})),this._point=new R,this._up=new R,this.shade=this._addShade(),this.sparks=this._addSparks(),t.frameHooks.push(()=>{this.shade.visible&&this._placeLights()})}_addShade(){let t=new jt(un(),N1({vertexShader:LT,fragmentShader:UT,depthTest:!1,uniforms:{uLights:{value:this.lights.map(()=>new ee)},uColor:{value:new Ut},uAccent:{value:new Ut},uDark:{value:0},uAspect:{value:1},uShine:{value:0}}}));return t.renderOrder=PT,this._add(t)}_addSparks(){let t=un(),e=new Mn,n=[];for(let r=0;r<F1;r++)n.push(Math.random()*6.283,Math.random(),Math.random(),0);for(let r=0;r<B1;r++)n.push(Math.random()*6.283,Math.random(),Math.random(),1);n.push(0,0,0,2),e.setIndex(t.index),e.setAttribute("position",t.attributes.position),e.setAttribute("aSeed",new De(new Float32Array(n),4));let s=new jt(e,N1({vertexShader:DT,fragmentShader:OT,uniforms:{uAnchor:{value:new R},uUp:{value:sf},uAge:{value:0},uCharge:{value:0},uColor:this.shade.material.uniforms.uColor,uAccent:this.shade.material.uniforms.uAccent,uShine:this.shade.material.uniforms.uShine}}));return s.renderOrder=IT,this._add(s)}_add(t){return t.visible=!1,t.frustumCulled=!1,t.raycast=()=>{},this.view.scene.add(t),t}_placeLights(){let{camera:t,container:e}=this.view,{uLights:n,uAspect:s}=this.shade.material.uniforms;s.value=e.clientWidth/Math.max(1,e.clientHeight),this._up.setFromMatrixColumn(t.matrixWorld,1),this.lights.forEach((r,a)=>{let o=this._point.copy(r.at).addScaledVector(this._up,r.up),l=o.distanceTo(t.position);o.project(t),n.value[a].set(o.x,o.y,r.radius*t.projectionMatrix.elements[5]/l,r.strength)})}_dimTo(t,e){this._fade?.cancel();let n=this._darkness;this.shade.visible=!0,this.view.container.style.setProperty("--darkness",t),this._fade=this.tween.add({duration:e,ease:Oi,onUpdate:s=>{this._darkness=se(n,t,s),this.shade.material.uniforms.uDark.value=this._darkness},onComplete:()=>{t||(this.shade.visible=!1)}})}_flare(t,e){this.tween.add({duration:CT,ease:Oi,onUpdate:n=>{t.value=e*(1+.6*(1-n)**2)}})}begin({kind:t,caster:e,target:n,hands:s,up:r=sf,color:a,accent:o}){let[l,c,h]=this.lights,{darkness:u,sparks:d,shine:f}=kT[t],{uniforms:g}=this.sparks.material;return l.at=e,h.at=n,l.strength=c.strength=h.strength=0,g.uColor.value.setHex(a,Pe),g.uAccent.value.setHex(o,Pe),g.uShine.value=f,g.uUp.value=r,g.uCharge.value=0,this.sparks.geometry.instanceCount=d,this._dimTo(u,AT),{kind:t,shine:f,charge:(y,p)=>{this.sparks.visible=!0,g.uAnchor.value.addVectors(e,s),g.uCharge.value=he(y),g.uAge.value=p,l.strength=.55+.4*y+.05*Math.sin(p*31),h.strength=.5*ji(y*2)},release:()=>{this.sparks.visible=!1},fly:(y,p,m,x,_)=>{c.at.set(y,p,m),c.up=x,c.strength=1,l.strength=se(.95,.5,_),h.strength=se(.5,.85,_)},land:()=>{c.strength=0,h.strength=1,t==="spell"&&this._flare(g.uShine,f)},end:()=>{this.sparks.visible=!1,this._dimTo(0,RT)}}}};var NT={draw:0,step:0,side:0,turn:0,lift:0,lean:0,sway:0,wide:1,tall:1},Ja=i=>({...NT,...i}),Yr=i=>i*i*(3-2*i),H1={hop:{glint:-.4,at(i){let t=te(Jt(i,0,.3)),e=Jt(i,.2,.56),n=he(Jt(i,.42,.85));return Ja({draw:Math.max(.3*t,n),step:.16*t-.5*Yr(e),lift:.24*te(e),lean:.45*t-.5*n,wide:1+.06*t-.08*te(e)+.14*n,tall:1-.1*t+.1*te(e)-.19*n})}},spin:{glint:-.4,at(i){let t=te(Jt(i,0,.26)),e=Jt(i,.16,.74),n=he(Jt(i,.68,.94));return Ja({draw:Math.max(.6*Yr(e),n),step:-.36*Yr(e),turn:Yr(e),lift:.3*te(e),lean:.3*t-.46*n,wide:1+.12*t-.1*te(e)+.12*n,tall:1-.15*t+.12*te(e)-.16*n})}},prowl:{glint:.2,at(i){let t=he(Jt(i,0,.3)),e=he(Jt(i,.6,.95)),n=Math.sin(Jt(i,.08,.8)*Math.PI*3)*(1-.3*i);return Ja({draw:.35*t+.65*e,step:-.38*Yr(Jt(i,.2,.9)),side:.2*n,lift:.05*Math.abs(n),lean:.12*t-.5*e,sway:.24*n,wide:1+.1*t+.05*e,tall:1-.14*t-.07*e})}},pump:{glint:.45,at(i){let t=i<.44?se(0,.65,te(Jt(i,0,.44))):he(Jt(i,.44,.86)),e=te(Jt(i,.44,.72)),n=te(Jt(i,.26,.52));return Ja({draw:t,step:.14*n-.46*t,lift:.14*e,lean:.34*n-.52*t,wide:1+.1*t,tall:1-.13*t+.06*e})}},aim:{glint:.3,at(i){let t=Jt(i,.04,.38),e=te(Jt(i,.3,.68)),n=he(Jt(i,.34,.88));return Ja({draw:n,step:-.36*Yr(t),lift:.24*te(t),lean:.22*te(t)-.36*n,wide:1+.13*e-.04*n,tall:1-.17*e+.06*n})}}};var FT=90,BT=155,HT=85,zT=75,VT=210,GT=230,$T=115,z1={slash:460,thrust:460,shoot:660,spellcast:560},Mc=680,Sc={spell:1050,skill:520,support:600},WT=1.4,V1=340,XT=4,G1=.75,$1=700,qT=460,YT=340,KT=280,ZT=760,JT=420,jT=620,W1={1:3368703,2:13382451},X1={1:8102901,2:15628943},QT=.035,rf=.35,tE=1.5,eE={1:.95*.72,2:.95*1.72},nE=.6,iE=.72;function sE(i){return i===1?Math.PI:0}function q1(i){let t=i.facing;return t&&(t.dx!==0||t.dy!==0)?Math.atan2(t.dx,t.dy):sE(i.player)}var rE=i=>i<.25?.8*he(i/.25):se(.8,1,Jt(i,.86,1));function aE(i){let t=Math.min(.5,.5/i),e=1-t;return n=>n<t?n*n/(2*t)/e:n>1-t?1-(1-n)*(1-n)/(2*t)/e:(n-t/2)/e}var Tc=class{constructor(t,e,n,s,r){this.view=t,this.state=e,this.bus=n,this.tween=s,this.fx=r,this.afterimages=new xc(t.scene),this.spells=new bc(t,s),this.auras=new wc(t.scene),this.figures=new Map,this.cameraFollow=null,this.borders=this._makeBorders(),this.view.scene.add(this.borders),this._pointer=null,this._arrow=null,this._facingMode=!1,this._lastHp=new Map,this._blow=null,this._scratch=new R,this.view.frameHooks.push(a=>this._onFrame(a)),this._subscribe()}_subscribe(){let t=this.bus;t.on("draftPickChosen",({classKey:e})=>D1(e)),t.on("unitPlaced",({unit:e})=>{this.addUnit(e),this.updateBorders()}),t.on("unitSummoned",({unit:e})=>{this.addUnit(e),this.fx.pillar(this.figures.get(e.id).position,{color:1245066}),this.updateBorders(),this.updatePointer()}),t.on("unitRemoved",({unit:e})=>this.removeUnit(e)),t.on("unitTransformed",({unit:e})=>this.changeShape(e)),t.on("unitStatsChanged",({unit:e,selfCost:n})=>{let s=this._lastHp.get(e.id),r=s!=null&&e.hp<s&&e.hp>0;this._lastHp.set(e.id,e.hp),this.updateLowHp(e),r&&!n&&this.animateDamageFlinch(e,(s-e.hp)/Math.max(1,e.maxHp))}),t.on("unitKnockback",({unit:e,to:n})=>this.animateKnockback(e,n)),t.on("unitFacingChanged",({unit:e})=>this.syncFacing(e)),t.on("unitMoved",()=>{this.updateBorders(),this.updatePointer()}),t.on("moveUndone",({unit:e})=>this.animateReturn(e)),t.on("buffAnimation",({unit:e})=>this.animatePulse(e)),t.on("levelUp",({unit:e})=>this.animateLevelUp(e)),t.on("floatingText",e=>this._reactToText(e)),t.on("turnChanged",()=>this.updatePointer()),t.on("playingStarted",()=>{this.updateBorders(),this.updatePointer()}),t.on("actionResolved",()=>this.updatePointer()),t.on("initiativeChanged",()=>this.updatePointer()),t.on("controlPassed",()=>this.updatePointer()),t.on("gameOver",()=>this.updatePointer()),t.on("worldRebuilt",()=>this.clear())}_reactToText({gx:t,gy:e,kind:n}){let s=this.state.getUnitAtTile(t,e),r=s&&this.figures.get(s.id);if(!r)return;let a=r.position;n==="miss"?this.animateDodge(r):n==="heal"?this.fx.rise(a,{sprite:"plus",color:2097018,count:7}):n==="buff"?this.fx.rise(a,{color:16762911,count:6}):n==="debuff"?this.fx.rise(a,{sprite:"bubble",color:11546879,count:5}):n==="poison"?this.fx.rise(a,{sprite:"bubble",color:7077658,count:7}):n==="vodoo"?this.fx.impact(a,{color:12595455}):n==="link"?this.fx.impact(a,{color:5963562}):n==="mana"&&this.fx.impact(a,{color:3841023})}_onFrame(t){let e=this.view.camera,n=e.matrixWorld.elements,s=Math.atan2(n[8],n[10]);for(let a of this.figures.values())a.update(s);this.auras.update(this.figures);let r=this._pointer&&this.figures.get(this._pointer.unitId);if(r){let{x:a,y:o,z:l}=r.position;this._pointer.sprite?.set(a,o,l,{up:tE+r.headroom+.05*Math.sin(t*.006),scale:.8})}if(this._arrow?.sprite){let a=this.figures.get(this._arrow.unitId);if(a){let o=Math.sin(a.facingYaw),l=Math.cos(a.facingYaw),c=.95*(.72+.05*Math.sin(t*.008));this._arrow.sprite.set(a.position.x+o*c,a.position.y+.04,a.position.z+l*c,{flat:!0,roll:Math.atan2(-l,o),scale:.75})}}this._updateFocus(e)}_updateFocus(t){let e=Qt.uFocus.value,n=this._scratch,s=0;for(let r of this.figures.values()){if(s===e.length)break;n.setFromMatrixColumn(t.matrixWorld,1).multiplyScalar(nE).add(r.position);let a=-n.applyMatrix4(t.matrixWorldInverse).z;a<=0||(n.applyMatrix4(t.projectionMatrix),e[s++].set(n.x,n.y,a,iE*t.projectionMatrix.elements[5]/a))}for(;s<e.length;)e[s++].w=0}addUnit(t){this.figures.has(t.id)&&this.removeUnit(t);let e=new vc(Qs(t));e.position.copy(this.view.worldPos(t.x,t.y)),e.setFacing(q1(t)),e.busy=0,e.level=t.level||1,t.isReanimated&&(e.grey=.85),this.view.scene.add(e),this.figures.set(t.id,e),this._lastHp.set(t.id,t.hp),this.updateLowHp(t),e.ready.then(()=>this.view.requestRender())}removeUnit(t){let e=typeof t=="object"?t.id:t,n=this.figures.get(e);if(n){for(let s of["_pointer","_arrow"])this[s]?.unitId===e&&this._dropMarker(s);this.view.scene.remove(n),n.dispose(),this.figures.delete(e),this._lastHp.delete(e),this.updateBorders()}}changeShape(t){let e=this.figures.get(t.id);e&&(e.wear(Qs(t)),e.ready.then(()=>this.view.requestRender()),this._lastHp.set(t.id,t.hp),this.updateLowHp(t))}clear(){for(let t of Array.from(this.figures.keys()))this.removeUnit(t)}updateLowHp(t){let e=this.figures.get(t.id);if(!e||e.dying)return;let n=t.maxHp>0?t.hp/t.maxHp:1;e.severity=t.hp>0&&n<rf?(rf-n)/rf:0,e.busy||this._rest(e),this.view.requestRender()}_rest(t){let e=t.severity||0;t.stand(),t.lift=0,t.stretch(1+e*.03,1-e*.05),t.lean=e*.12,t.sway=0,t.nudge(0,0),t.tint(8000544,e*.28),t.idle(1,e)}syncFacing(t){this.figures.get(t.id)?.setFacing(q1(t)),this.view.requestRender()}setFacingMode(t){this._facingMode=!!t,this.updatePointer()}showFacingArrow(t){this.figures.has(t)&&(this._dropMarker("_arrow"),this._arrow={unitId:t,sprite:this.fx.sprite("chevron",{color:4500223})},this.view.requestRender())}setFacingPreview(t,e){let n=this.figures.get(t);!n||!e||(n.setFacing(Math.atan2(e.dx,e.dy)),this.view.requestRender())}hideFacingArrow(){this._dropMarker("_arrow"),this.view.requestRender()}_dropMarker(t){this[t]?.sprite?.free(),this[t]=null}_makeBorders(){let t=.95/2,e=t-QT,n=o=>[[-o,-o],[o,-o],[o,o],[-o,o]].map(([l,c])=>new ct(l,c)),s=new Ps(n(t));s.holes.push(new Zi(n(e)));let r=new Fr(s);r.rotateX(-Math.PI/2);let a=new Nr(r,new Mi({transparent:!0,opacity:.85}),64);return a.count=0,a.frustumCulled=!1,a.raycast=()=>{},a}updateBorders(t=null){let e=this.state.units.filter(a=>a.hp>0&&a.id!==t),n=new xe,s=new Ut,r=new R;this.borders.count=Math.min(e.length,this.borders.instanceMatrix.count);for(let a=0;a<this.borders.count;a++){let o=e[a];this.view.worldPos(o.x,o.y,r),this.borders.setMatrixAt(a,n.makeTranslation(r.x,r.y+.014,r.z)),this.borders.setColorAt(a,s.setHex(W1[o.player]??W1[1]))}this.borders.instanceMatrix.needsUpdate=!0,this.borders.instanceColor&&(this.borders.instanceColor.needsUpdate=!0),this.view.requestRender()}updatePointer(){let{state:t}=this,n=t.phase==="playing"&&t.initiativeOrder.length>0&&!this._facingMode?t.getActiveUnit():null,s=n&&n.hp>0?this.figures.get(n.id):null;if(this._pointer&&this.figures.get(this._pointer.unitId)?.outline(0,0),this._dropMarker("_pointer"),s){let r=X1[n.player]??X1[1];this._pointer={unitId:n.id,sprite:this.fx.sprite("cursor",{color:r})},s.outline(r,1)}this.view.requestRender()}_run(t,e,n=Oi){return new Promise(s=>{this.tween.add({duration:t,ease:n,onUpdate:r=>{e(r),this.view.requestRender()},onComplete:s})})}async _perform(t,e){t.busy++,t.idle(0);try{await e()}finally{t.busy--,!t.busy&&!t.dying&&this._rest(t),this.view.requestRender()}}_aim(t,e){let n=this.view.worldPos(e.x,e.y),s=n.x-t.position.x,r=n.z-t.position.z,a=Math.hypot(s,r);return a>.001&&t.setFacing(Math.atan2(s,r)),{to:n,dist:a,dx:a?s/a:0,dz:a?r/a:1}}_posOf(t){return this.figures.get(t.id)?.position??this.view.worldPos(t.x,t.y)}_afterimage(t,e=16777215,n=.35){let s=this.afterimages.capture(t,e);this._run(210,r=>s(n*(1-r)))}async _leap(t,e,n,s,r,a,o=null){let l=0;await this._run(s,c=>{t.position.lerpVectors(e,n,c),t.lift=te(c)*r,a?.(c),o!=null&&c>(l+.5)/3&&(l++,this._afterimage(t,o))}),t.lift=0}_strikeFx({style:t,color:e,accent:n,weight:s,skilled:r},a,o,l){let c=this._posOf(a),h=l%2===1;if(r)this.fx.lightBlow(t,c,o.dx,o.dz,{color:e,accent:n,scale:.85+.15*s});else if(t==="claw")this.fx.slash(c,o.dx,o.dz,{color:e,claw:!0,mirrored:h,scale:1.32});else if(t==="stab"){let u=Math.min(.35,o.dist*.2);this.fx.stab(new R(c.x-o.dx*u,c.y,c.z-o.dz*u),o.dx,o.dz,{color:e})}else t==="slash"&&this.fx.slash(c,o.dx,o.dz,{color:e,mirrored:h,scale:1.22*s});this.fx.impact(c,{color:e,scale:(t==="blow"?1.35:1)*s,alpha:r?1:Ya}),r||this._slivers(c,o,e,n,s),(r||t==="blow"||s>1.2)&&this.fx.ripple(c,{color:r?n:e,scale:s}),this.view.shake((r?.065:.045)*s**2),(r||s>1.2)&&this.view.blast(c,.55*s),this.fx.dust(c,(r?1.15:.75)*s,{count:r?9:5,dx:o.dx,dz:o.dz})}_slivers(t,e,n,s,r=1){this.fx.shards(t,this.fx.screenAngle(e.dx,e.dz),{colors:[s,n],count:3,reach:.7*r})}_land(t,e,{color:n,flash:s},r){this._blow={dx:t.dx,dz:t.dz,weight:e,color:n,flash:s},r?.(),this._blow=null}async _melee(t,e,{style:n,color:s,accent:r,weight:a=1,range:o=1,strikes:l=1,windUp:c=null,stage:h=null,onStrike:u}){let d=!!h&&h.kind!=="support",f="strike",g=Za[t.animFor(f)]??.5,y=t.position.clone(),p=this._aim(t,e),m=new R(p.dx,0,p.dz),x=o>=2,_=Math.max(0,p.dist-eE[x?2:1]),M=y.clone().addScaledVector(m,_),C=y.clone().addScaledVector(m,x?-.14:-.24),E=c?.7:.35,A=c?-.5:-.3;c?(await this._coil(t,c,{role:f,reach:g*E,aim:p,color:s,accent:r,stage:h}),this._release(t,h,"blowReleased"),C.copy(t.position)):await this._run(FT*a,v=>{let S=he(v);t.position.lerpVectors(y,C,S),t.pose(f,g*E*v),t.lean=A*S,t.stretch(1+.1*S,1-.15*S)});let W=x?.05:.2+_*.16;this.fx.dust(C,.75*a,{count:4,dx:-p.dx,dz:-p.dz}),await this._leap(t,C,M,(BT+_*55)*(x?.7:1)*a,W,v=>{t.pose(f,g*se(E,.85,v)),t.lean=se(A,-.5,he(v)),t.stretch(se(1.1,.95,v),se(.85,1.1,he(v)))},s);for(let v=0;v<l;v++)v>0&&await this._run($T*a,S=>{t.pose(f,g*se(.4,.85,S)),t.lean=se(.2,-.45,he(S)),t.stretch(1+.05*te(S),1-.06*te(S))}),await this._whip(t,f,g,a,x),h?.land(),this._strikeFx({style:n,color:s,accent:r,weight:a,skilled:d},e,p,v),this._land(p,a,{color:s,flash:h?.3:.24},()=>u?.(v)),await this._followThrough(t,f,g,a*(h?1.25:1),v<l-1?.45:1);await this._leap(t,M,y,GT*(x?.7:1),x?.04:.17,v=>{t.walk(v*.8),t.lean=-.18*te(v);let S=Jt(v,.8,1);t.stretch(1+.09*S,1-.1*S)}),t.position.copy(y),x||this.fx.dust(y,.55*a,{count:3})}_whip(t,e,n,s,r=!1){return this._run(HT*s,a=>{let o=qa(a);t.pose(e,n*se(.85,1.02,a)),t.lean=se(-.5,r?.62:.55,o),t.stretch(se(.95,r?1.12:1.08,o),se(1.1,.9,o))})}async _followThrough(t,e,n,s,r=1){await this._run(zT*s*r,()=>t.pose(e,n*1.02)),await this._run(VT*s*r,a=>{t.pose(e,se(n*1.02,1,a*r));let o=Ds(a,.9,2.6);t.lean=.55*o,t.stretch(1+.08*o,1-.1*o)})}_windUp(t,e,n,s){if(!n)return this._run(e,s);let r=Sc[n.kind],a=0;return this._run(r,o=>{n.charge(o,o*r/1e3),n.kind==="spell"&&o>(a+.6)/4&&this.fx.dust(t.position,.7+.15*a++,{count:5}),s(rE(o),o)})}async _coil(t,e,{role:n,reach:s,aim:r,color:a,accent:o,stage:l}){let c=t.position.clone(),h=t.facingYaw,{at:u,glint:d}=H1[e],f=Sc[l.kind],g=0,y=!1,p=!1;this.fx.dust(c,.9),await this._run(f,m=>{let x=u(m);t.position.set(c.x+r.dx*x.step-r.dz*x.side,c.y,c.z+r.dz*x.step+r.dx*x.side),t.setFacing(h+x.turn*Math.PI*2),t.pose(n,s*x.draw),t.lift=x.lift,t.lean=x.lean,t.sway=x.sway,p&&x.lift<.02&&this.fx.dust(t.position,.85),p=x.lift>.02,t.stretch(x.wide,x.tall),this._shiver(t,.02*Jt(m,.8,.9),m),l.charge(m,m*f/1e3),m>(g+1)*.2&&g<3&&(g++,this._afterimage(t,a,.22)),m>.78&&!y&&(y=!0,this.fx.glint(this._scratch.set(r.dx*d,0,r.dz*d).add(t.position).clone(),{color:o}))}),t.setFacing(h)}_strain(t,e,n){let s=Jt(e,0,.35)*(1-qa(Jt(e,.88,1)));t.lift=s*(n+.05*Math.sin(e*9)),this._shiver(t,.018*s*e,e)}_shiver(t,e,n){t.nudge(e*Math.sin(n*190),e*Math.cos(n*230))}async _shoot(t,e,n,s,r,a,o=null){let l=this._aim(t,e),c=t.position.clone(),{color:h,accent:u}=n,d=o?.kind==="skill",f=o?.kind==="spell",g=t.animFor(s),y=Za[g]??.5,p=g==="shoot"&&!n.drive?-.42:.55,m=n.arc||g!=="shoot"?-.45:-.2;d?await this._coil(t,n.windUp,{role:s,reach:y,aim:l,color:h,accent:u,stage:o}):await this._windUp(t,r*y*G1,o,(E,A)=>{t.pose(s,y*E);let W=he(E),v=p>0?qa(Jt(E,.82,1)):0;t.lean=se(m*W,p,v),t.stretch(1-.04*W+.1*v,1+.06*W-.14*v),o&&this._strain(t,A,.14)}),o&&this._release(t,o,f?"spellReleased":n.role&&"shotReleased");let x=t.position.clone(),_=this._scratch.set(l.dx*.35,0,l.dz*.35).add(x).clone(),M=this.fx.projectile(n.projectile||"orb",_,l.to,{...n,scale:f?1.6:d?1.25:1,comet:[h,u],glow:o?1:.75,onMove:o?.fly});this.fx.dust(t.position,.8,{count:3,dx:p*l.dx,dz:p*l.dz});let C=this._run(r*(1-y)+120,E=>{t.position.lerpVectors(x,c,he(E)),t.pose(s,se(y,1,E));let A=Ds(E,1.1,3.2);t.lean=p*A,t.stretch(1+.07*A,1-.09*A),p<0&&t.nudge(-l.dx*.16*A,-l.dz*.16*A)});if(await M,o?.land(),this.fx.impact(l.to,{color:h,scale:f?1.7:d?1.2:1.1,alpha:o?1:Ya}),d)this.fx.lightBlow(n.style??"stab",this._posOf(e),l.dx,l.dz,{color:h,accent:u}),this.fx.ripple(l.to,{color:u,scale:1.2});else if(f){this.fx.ripple(l.to,{color:u,scale:1.7});for(let E of[h,u])this.fx.burst(l.to,{color:E,count:5,spread:1.1});this.fx.shards(this._posOf(e),this.fx.screenAngle(l.dx,l.dz),{colors:[h,u],count:6})}else o||this._slivers(this._posOf(e),l,h,u);n.bubbles&&(this.fx.burst(l.to,{color:h,count:7,sprite:"bubble"}),this.fx.ripple(l.to,{color:h})),this.view.shake(f||d?.07:.03),(f||d)&&this.view.blast(l.to,f?1.1:.6),f?this.fx.dust(l.to,1.7,{count:16}):this.fx.dust(l.to,d?1.15:.65,{count:d?9:4,dx:l.dx,dz:l.dz}),this._land(l,f||d?1.1:.8,{color:h,flash:o?.3:.24},a),await C}async _cast(t,e,n,s=null){let r=Za[t.animFor("cast")]??.5;await this._windUp(t,Mc*r*G1,s,o=>{t.pose("cast",r*o);let l=he(o),c=qa(Jt(o,.84,1));t.lift=se(.3*l+.02*Math.sin(o*20),0,c),t.lean=se(-.2*l,.3,c),t.stretch(se(1-.06*l,1.16,c),se(1+.1*l,.82,c))}),t.lift=0,s&&this._release(t,s,s.kind==="spell"&&"spellReleased"),this.fx.ripple(t.position,{color:e,scale:.8}),this.fx.dust(t.position,s?.kind==="spell"?1.2:.9,{count:8}),this.view.shake(.03);let a=n();await this._run(Mc*(1-r)*(s?.kind==="support"?WT:1),o=>{t.pose("cast",se(r,1,o));let l=Ds(o,1.2,3.4);t.lean=.3*l,t.stretch(1+.16*l,1-.18*l)}),await a}async _gather(t,e){let n=Za[t.animFor("cast")]??.5;await this._windUp(t,0,e,(s,r)=>{t.pose("cast",n*s),this._strain(t,r,.14)}),this._release(t,e,"spellReleased")}_release(t,e,n){t.lift=0,t.nudge(0,0),e.release(),n&&this.bus.emit(n,{})}_stageFor(t,e,n){if(this.tween.timeScale>XT)return null;let s=new R;if(e){let r=this._aim(t,e);(n.kind==="strike"||n.kind==="bolt")&&s.set(r.dx*.35,0,r.dz*.35)}return this.spells.begin({kind:n.stage,caster:t.position,target:e?this._posOf(e):t.position,hands:s,up:n.kind==="holy"?1.5:.7,color:n.color,accent:n.accent})}async animateMove(t,e){let n=this.figures.get(t.id);if(!n||e.length<2)return;this.updateBorders(t.id);let s=e.map(c=>this.view.worldPos(c.x,c.y)),r=e.length-1,a=(this.state.settings.moveDurationMs||300)*r;n.stretch(1,1),n.lean=0;let o=0,l=s[0].clone();await this._perform(n,()=>this._run(a,c=>{let h=Math.min(r-1e-6,c*r),u=Math.floor(h),d=s[u],f=s[u+1];n.position.lerpVectors(d,f,h-u),n.setFacing(Math.atan2(f.x-d.x,f.z-d.z));let g=n.walk(h);g<o&&(this.bus.emit("footstep",{unit:t}),this.fx.dust(n.position,.5,{count:3,dx:d.x-f.x,dz:d.z-f.z})),o=g,n.lift=te(g)*.06*ji(3*Math.min(h,r-h)),this.cameraFollow?.(n.position,n.position.distanceTo(l)),l.copy(n.position)},aE(r))),n.position.copy(s[r]),this.updateBorders()}animateReturn(t){let e=this.figures.get(t.id);if(!e)return;let n=e.position.clone(),s=this.view.worldPos(t.x,t.y);this.syncFacing(t),this.updateBorders(),this._perform(e,()=>this._run(160,r=>e.position.lerpVectors(n,s,he(r))))}async animateAttack(t,e,n,s){let r=this.figures.get(t.id);if(!r)return;let a=Xa(t.class),o=t.range??1,l=Math.max(1,n?.length||1);await this._perform(r,async()=>{if(o>2){let c=z1[r.animFor("attack")];for(let h=0;h<l;h++)await this._shoot(r,e,a,"attack",c,()=>s?.(h))}else await this._melee(r,e,{...a,range:o,strikes:l,onStrike:s})})}async animateSkill(t,e,n,s){let r=this.figures.get(t.id);if(!r){s?.();return}let a=uc(n,t.class),o=Xa(t.class),l=!e||e.x===t.x&&e.y===t.y,c=this._stageFor(r,l?null:e,a),h=this.fx.shine;c&&(this.fx.shine=c.shine);try{await this._perform(r,()=>this._playSkill(r,t,e,{skill:n,look:a,basic:o,onSelf:l,stage:c,onHit:s}))}finally{this.fx.shine=h,c?.end()}}async _playSkill(t,e,n,{skill:s,look:r,basic:a,onSelf:o,stage:l,onHit:c}){let h=[r.color,r.accent],u=()=>{c?.(),r.stage==="support"&&this._mark(n,r,!0),r.steal&&l&&this.fx.stream(this._posOf(n),t.position,h)};if(r.kind==="strike"&&!o){let g=l&&r.windUp;l&&!g?await this._gather(t,l):this.fx.rise(t.position,{color:r.color,count:6,duration:l?Sc[l.kind]:320}),await this._melee(t,n,{style:r.style||a.style,color:r.color,accent:r.accent,weight:a.weight*1.15,range:Math.min(2,e.range??1),windUp:g,stage:l,onStrike:u});return}if(r.windUp||this.fx.sigil(t.position.clone(),(l?Sc[l.kind]:Mc)+200,r.color),r.kind==="bolt"&&!o){let g=r.role||"cast";await this._shoot(t,n,r,g,r.role?z1[t.animFor(g)]:Mc,u,l),l&&(r.steal||r.stage==="support")&&await this._run(V1,()=>{});return}o||this._aim(t,n);let d=!o&&s?.target==="ally",f=s?.radius?Dn(this.state.units,e,s):[];await this._cast(t,r.color,async()=>{f.length&&this.fx.ripple(t.position,{color:r.accent,scale:s.radius*2}),d&&l&&await this.fx.stream(t.position,this._posOf(n),h),l?.land();for(let g of d?[e,n]:[o?e:n,...f])r.kind==="holy"&&!r.heal&&this.fx.pillar(this._posOf(g),{color:r.color}),r.stage==="support"?this._mark(g,r):(this.fx.rise(this._posOf(g),{color:r.accent,count:9}),this.view.blast(this._posOf(g),1.1),this.fx.dust(this._posOf(g),1.7,{count:16}));c?.(),l&&await this._run(V1,()=>{})},l)}_mark(t,e,n=!1){let s=this._posOf(t),r=[e.color,e.accent];n?this.fx.afflict(s,r):e.heal?this.fx.mend(s,r):this.fx.empower(s,r);let a=this.figures.get(t.id);a&&this._run($1,o=>{a.dying||a.tint(e.color,.18*te(o))}).then(()=>{!a.busy&&!a.dying&&this._rest(a)})}animateDeath(t){let e=this.figures.get(t.id);if(!e)return this.updateBorders(),this.updatePointer(),Promise.resolve();let n=this.state.getUnitById(t.id);if(!n||n.hp>0)return Promise.resolve();let s=this._blow??{dx:0,dz:0,weight:1};e.dying=!0,e.busy++,e.outline(0,0),e.idle(0),e.sway=0;let r=!1;return this._run(ZT,a=>{let o=Jt(a,0,.5);e.pose("death",a),e.nudge(s.dx*.4*he(o),s.dz*.4*he(o)),e.lift=te(o)*.34;let l=a<.5?0:Ds(Jt(a,.5,1),1.4,4);e.stretch(1+.16*l,1-.2*l+.08*te(o)),e.lean=-.3*te(o),e.tint(s.color??16777215,Math.max(0,.4-a*2.5)),!r&&a>=.5&&(r=!0,this.fx.dust(e.position,1.3,{count:8}),this.view.shake(.05))}).then(()=>n.downed?this.updateBorders():this._fade(t,e))}_fade(t,e){return this._run(JT,n=>{e.grey=n,e.opacity=1-n}).then(()=>{this.removeUnit(t),this.updatePointer()})}async animateGetUp(t){let e=this.figures.get(t.id);e?.dying&&(e.position.copy(this.view.worldPos(t.x,t.y)),this.changeShape(t),this.fx.pillar(e.position,{color:16765471}),await this._run(jT,n=>e.pose("death",1-he(n))),e.dying=!1,e.busy--,this.updateBorders(),this.updateLowHp(t))}animateDamageFlinch(t,e){let n=this.figures.get(t.id);if(!n||n.dying)return;let s=this._blow,r=Math.min(1.2,.5+e*1.5)*(s?.weight??.8),a=new R().setFromMatrixColumn(this.view.camera.matrixWorld,0),o=s?s.dx*a.x+s.dz*a.z:Math.random()-.5;this._perform(n,()=>this._run(qT,l=>{if(n.dying)return;let c=s?.3*r*(l<.16?he(l/.16):1-he(Jt(l,.3,1))):0,h=Ds(l,1.8,3.6);n.nudge((s?.dx??0)*c,(s?.dz??0)*c),n.lift=te(Jt(l,0,.5))*.14*r,n.sway=(Math.abs(o)>.2?Math.sign(o):o*2)*.55*r*h,n.stretch(1+.16*r*h,1-.18*r*h),l<.18?n.tint(s?.color??16734826,s?.flash??.3):n.tint(13639728,.45*Math.min(1,r)*(1-l))}))}animateDodge(t){if(t.busy||t.dying)return;let e=new R().setFromMatrixColumn(this.view.camera.matrixWorld,0),n=!1;this._perform(t,()=>this._run(YT,s=>{let r=s<.35?he(s/.35):1-he(Jt(s,.5,1));t.nudge(e.x*r*.42,e.z*r*.42),t.sway=r*.35,t.lift=te(Jt(s,0,.5))*.12,t.stretch(1+.05*r,1-.08*r),!n&&s>.08&&(n=!0,this._afterimage(t,14674687,.6))}))}animateKnockback(t,e){let n=this.figures.get(t.id);if(!n)return;let s=n.position.clone(),r=this.view.worldPos(e.gx,e.gy);this.updateBorders(),this.fx.dust(s,.9,{count:5,dx:r.x-s.x,dz:r.z-s.z}),this._perform(n,()=>this._run(KT,a=>{n.position.lerpVectors(s,r,he(a))}).then(()=>{n.position.copy(r),this.fx.dust(r,1.2)}))}animatePulse(t){let e=this.figures.get(t.id);!e||e.dying||(this.fx.ripple(e.position,{color:16762911}),this._perform(e,()=>this._run($1,n=>this._hop(e,n,.42))))}_hop(t,e,n){let s=te(Jt(e,0,.22)),r=Jt(e,.18,.68),a=Jt(e,.68,1),o=e>.68?Ds(a,1.2,3.4):0;return t.lift=te(r)*n,t.stretch(1+.12*s-.07*te(r)+.13*o,1-.16*s+.11*te(r)-.16*o),r}animateLevelUp(t){let e=this.figures.get(t.id);if(!e||e.dying)return;e.level=t.level,this.fx.pillar(e.position,{duration:1e3}),this.fx.rise(e.position,{color:16765471,count:14,duration:900});let n=e.facingYaw;this._perform(e,()=>this._run(1e3,s=>{let r=this._hop(e,s,.75);e.setFacing(n+he(r)*Math.PI*2),r>.2&&e.pose("cast",Math.min(.85,r)),e.tint(16762911,.3*te(s))}).then(()=>e.setFacing(n)))}};var Y1=.82,af=.93,Ec={move:{glow:3381759,square:6730751},attack:{glow:11543074,square:14698568},skill:{glow:8926122,square:11563224},placement:{glow:2271812,square:5953146},facing:{glow:2263244,square:4500223}},oE=16769697,lE=16765503;function cE(){let i=document.createElement("canvas");i.width=i.height=32;let t=i.getContext("2d");t.fillStyle="rgba(255,255,255,0.28)",t.fillRect(0,0,32,32),t.strokeStyle="#fff",t.lineWidth=5;for(let n=-32;n<=32;n+=16)t.beginPath(),t.moveTo(n,36),t.lineTo(n+40,-4),t.stroke();let e=new Si(i);return e.colorSpace=Ce,e}function hE(){let i=document.createElement("canvas");i.width=16,i.height=24;let t=i.getContext("2d"),e=(s,r,a,o,l)=>{t.fillStyle=s,t.fillRect(r,a,o,l)};e("#14162b",1,0,4,24),e("#14162b",4,1,12,12),e("#b98b52",2,1,2,22),e("#ffd23f",5,2,10,5),e("#e2a127",5,7,10,5),e("#fff1b8",5,2,10,1),t.clearRect(13,5,3,4),e("#14162b",12,5,1,4);let n=new Si(i);return n.colorSpace=Ce,n.magFilter=Ze,n}var Ac=class{constructor(t){this.view=t,this.danger=this._layer(1,{color:14694960,opacity:.4,map:cE()}),this.glow=this._layer(af),this.square=this._layer(Y1),this.targetGlow=this._layer(af,{color:Ec.attack.glow}),this.targetSquare=this._layer(Y1,{color:Ec.attack.square}),this.pointer=this._pointer(),this.rally=this._layer(af,{color:lE,opacity:.42}),this.flag=this._flag(),this.materials=[this.glow,this.square,this.targetGlow,this.targetSquare].map(e=>e.material)}_layer(t,e={}){let n=new Oa(t,t);n.rotateX(-Math.PI/2);let s=new Nr(n,new Mi({transparent:!0,depthWrite:!1,...e}),128);return s.count=0,s.frustumCulled=!1,s.raycast=()=>{},this.view.scene.add(s),s}_pointer(){let n=o=>[[-o,-o],[o,-o],[o,o],[-o,o]].map(([l,c])=>new ct(l,c)),s=new Ps(n(.49));s.holes.push(new Zi(n(.42)));let r=new Fr(s);r.rotateX(-Math.PI/2);let a=new jt(r,new Mi({color:oE,transparent:!0,depthWrite:!1}));return a.visible=!1,a.raycast=()=>{},this.view.scene.add(a),a}_flag(){let t=new Xl(new Fa({map:hE(),alphaTest:.5,depthTest:!1}));return t.renderOrder=7,t.center.set(.16,0),t.scale.set(.8,1.2,1),t.visible=!1,t.raycast=()=>{},this.view.scene.add(t),t}_fill(t,e,n){let s=new R,r=new xe;t.instanceMatrix.count<e.length&&(t.instanceMatrix=new De(new Float32Array(e.length*2*16),16)),t.count=e.length,e.forEach(({gx:a,gy:o},l)=>{this.view.worldPos(a,o,s),t.setMatrixAt(l,r.makeTranslation(s.x,s.y+n,s.z))}),t.instanceMatrix.needsUpdate=!0}_changed(){this.view.pulseMaterials=this.glow.count+this.targetGlow.count?this.materials:[],this.view.requestRender()}clear(){this.glow.count=this.square.count=this.targetGlow.count=this.targetSquare.count=0,this._changed()}show(t,e,n=[]){let s=Ec[e]||Ec.move;this.glow.material.color.setHex(s.glow),this.square.material.color.setHex(s.square),this._fill(this.glow,t,.01),this._fill(this.square,t,.016),this._fill(this.targetGlow,n,.018),this._fill(this.targetSquare,n,.02),this._changed()}showDanger(t){this._fill(this.danger,t,.007),this._changed()}showRally({spot:t=null,tiles:e=[]}={}){this._fill(this.rally,e,.012),this.flag.visible=!!t,t&&this.view.worldPos(t.gx,t.gy,this.flag.position),this._changed()}point(t){this.pointer.visible=!!t,t&&(this.view.worldPos(t.gx,t.gy,this.pointer.position),this.pointer.position.y+=.024),this.view.requestRender()}};var uE=1.22,dE=11,fE=.75,pE=520;function K1(i,t){i.classList.remove(t),requestAnimationFrame(()=>i.classList.add(t))}var Rc=class{constructor(t,e,n,s){this.view=t,this.units=e,this.state=n,this.layer=document.createElement("div"),this.layer.id="unit-tags",this.layer.setAttribute("aria-hidden","true"),t.container.appendChild(this.layer),this._tags=new Map,this._anchor=null,this._point=new R,this._up=new R,t.frameHooks.push(()=>this._place()),s.on("unitStatsChanged",({unit:r})=>this._refresh(r)),s.on("levelUp",({unit:r})=>this._refresh(r)),s.on("unitTransformed",({unit:r})=>{let a=this._tags.get(r.id);a&&(a.hp=r.hp),this._refresh(r)})}follow(t,e){this._anchor=t!=null&&e?{unitId:t,el:e}:null,this.view.requestRender()}preview(t,e){for(let[n,s]of this._tags){let r=this.state.getUnitById(n),a=n===t&&r;s.el.classList.toggle("previewed",!!a),s.fill.style.transform=`scaleX(${(a?e:r?.hp??0)/Math.max(1,r?.maxHp??1)})`}}_create(t){let e=this.state.getUnitById(t),n=document.createElement("div");n.className=`unit-tag player-${e?.player??1}`,n.innerHTML='<span class="unit-tag-badge"><b></b></span><span class="unit-tag-bar"><i class="loss"></i><i class="fill"></i></span>',this.layer.appendChild(n);let s={el:n,badge:n.querySelector("b"),loss:n.querySelector(".loss"),fill:n.querySelector(".fill"),x:NaN,y:NaN};return this._tags.set(t,s),e&&this._refresh(e),s}_refresh(t){let e=this._tags.get(t?.id);if(!e)return;t.hp<e.hp&&K1(e.el,"hit"),t.level>e.level&&K1(e.el,"raised"),e.hp=t.hp,e.level=t.level;let n=`scaleX(${Math.max(0,t.hp)/Math.max(1,t.maxHp)})`;e.fill.style.transform=n,e.loss.style.transform=n,e.badge.textContent=t.level,e.el.classList.toggle("low",t.hp>0&&t.hp<=t.maxHp*.25),e.el.classList.toggle("blessed",!!t.tempBuffs?.length),e.el.classList.toggle("cursed",!!t.tempDebuffs?.length)}_place(){let{camera:t,container:e}=this.view,n=e.clientWidth,s=e.clientHeight,r=this.state.phase==="playing";this.layer.hidden=!r;for(let[a,o]of this._tags){let l=this.units.figures.get(a);(!l||l.dying)&&(o.el.remove(),this._tags.delete(a))}if(r){this._up.setFromMatrixColumn(t.matrixWorld,1);for(let[a,o]of this.units.figures){if(o.dying)continue;let l=this._tags.get(a)??this._create(a),c=this._point.copy(o.position).addScaledVector(this._up,uE+o.headroom),h=Math.max(fE,Math.min(1,dE/c.distanceTo(t.position)));c.project(t);let u=Math.round((c.x*.5+.5)*n*2)/2,d=Math.round((.5-c.y*.5)*s*2)/2;(u!==l.x||d!==l.y||h!==l.scale)&&(l.x=u,l.y=d,l.scale=h,l.el.style.transform=`translate(${u}px, ${d}px) translate(-50%, -100%) scale(${h.toFixed(3)})`)}this._anchor&&this._placeAnchor(n,s)}}_placeAnchor(t,e){let{unitId:n,el:s}=this._anchor,r=this._tags.get(n);if(!r)return;let{offsetWidth:a,offsetHeight:o}=s,l=46,c=10,h=e<pE?82:108,d=r.x+l+a+c<t?r.x+l:r.x-l-a,f=Math.max(c,Math.min(Math.max(h-10,r.y-o*.25),e-o-h));s.style.transform=`translate(${Math.max(c,d).toFixed(0)}px, ${f.toFixed(0)}px)`}};var Cc=class{constructor(t,e,n){this.view=t,this.fx=n,this.byKey=new Map,e.on("powerupSpawned",({gx:s,gy:r,type:a})=>this.add(s,r,a)),e.on("powerupCollected",({gx:s,gy:r})=>this.remove(s,r)),e.on("worldRebuilt",()=>this.clear()),t.frameHooks.push(s=>this._float(s))}_key(t,e){return e*this.view.world.w+t}add(t,e,n){let s=a0[n];this.remove(t,e);let r=this.view.worldPos(t,e);this.byKey.set(this._key(t,e),{pos:r,phase:t*1.3+e,gem:this.fx.sprite("gem",{color:s}),glow:this.fx.sprite("sigil",{color:s})}),this.fx.pillar(r,{color:s}),this.view.requestRender()}_float(t){for(let{pos:e,phase:n,gem:s,glow:r}of this.byKey.values()){let a=t*.001;s?.set(e.x,e.y,e.z,{up:.55+Math.sin(a*2.4+n)*.07,scale:.85}),r?.set(e.x,e.y+.02,e.z,{flat:!0,roll:a*.7,scale:.32,alpha:.75+.25*Math.sin(a*3+n)})}}remove(t,e){let n=this._key(t,e),s=this.byKey.get(n);s&&(s.gem?.free(),s.glow?.free(),this.fx.burst(s.pos,{count:8}),this.byKey.delete(n),this.view.requestRender())}clear(){for(let{gem:t,glow:e}of this.byKey.values())t?.free(),e?.free();this.byKey.clear()}};var Pc=class{constructor(t){this.view=t,this.layer=document.createElement("div"),this.layer.id="combat-text-layer",t.container.appendChild(this.layer)}_spawn(t,e,n,s,r){let a=document.createElement("div");a.className=n,a.textContent=e,a.style.position="absolute",this.layer.appendChild(a);let o=this.view,l=performance.now(),c=0,h=o.worldPos(0,0),u=new R,d=()=>{t(h),h.addScaledVector(u.setFromMatrixColumn(o.camera.matrixWorld,1),s),h.project(o.camera);let g=o.container.clientWidth,y=o.container.clientHeight;a.style.left=(h.x*.5+.5)*g+"px",a.style.top=(1-(h.y*.5+.5))*y+"px"},f=()=>{c%2===0&&d(),c++,performance.now()-l<r?requestAnimationFrame(f):a.remove()};requestAnimationFrame(f)}showCombat(t,e,n,s,r){let a="combat-text-float "+(s?"miss":"damage")+(r?" "+r:""),o=r==="skill-name"?1.75:1.3;this._spawn(l=>this.view.worldPos(t,e,l),n,a,o,1400)}showLevelUp(t,e,n){let s="combat-text-float "+(n||"levelup");this._spawn(r=>this.view.worldPos(t,e,r),"LEVEL UP!",s,1.5,1500)}};var mE=0,gE=1,yE=2,_E=3,xE=[{kind:mE,count:22,colors:[14209614,11850828,15775804,15239732]},{kind:gE,count:12,colors:[16765920,16774134,16230596]},{kind:yE,count:5,colors:[16777215,16767055,9422079]},{kind:_E,count:5,colors:[659496]}],Kr=20,Z1=.35+.36,vE=window.matchMedia("(prefers-reduced-motion: reduce)"),wE=`
  attribute vec4 aSeed; // three random numbers and the kind
  attribute vec3 aColor;
  uniform vec2 uCenter; // of the field
  uniform vec2 uBoard;  // half the size of the board
  uniform vec3 uDaylight;
  varying vec2 vUv;     // -1..1 across the sprite
  varying vec4 vColor;
  varying vec2 vLook;   // kind, wing beat
  ${Ji}
  ${Sn}
  float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  vec2 wrap(vec2 p) { return uCenter + mod(p - uCenter + ${(Kr/2).toFixed(1)}, ${Kr.toFixed(1)}) - ${(Kr/2).toFixed(1)}; }

  void main() {
    float kind = aSeed.w, phase = aSeed.z * 6.283;
    vec2 at, q = vec2(position.x, position.y - 0.5);
    float alpha, up = 0.0, roll = 0.0, beat = 1.0, size = ${(.95/32).toFixed(5)};
    if (kind < 1.5) {
      // Falling: each turn starts somewhere new and is blown downwind while it sinks.
      float life = uTime * (0.13 + 0.05 * aSeed.y) + aSeed.z * 7.0, turn = floor(life), age = life - turn;
      float seed = aSeed.x * 91.0 + turn;
      vec2 weave = vec2(-WIND.y, WIND.x) * 0.4 * sin(age * 11.0 + phase);
      at = wrap(vec2(hash(seed), hash(seed + 0.37)) * ${Kr.toFixed(1)} + WIND * age * 6.0 + weave);
      up = mix(kind < 0.5 ? 1.9 : 1.0, 0.04, age) + 0.12 * sin(age * 17.0 + phase);
      roll = phase + 1.3 * sin(age * 13.0 + phase);
      alpha = smoothstep(0.0, 0.12, age) * (1.0 - smoothstep(0.84, 1.0, age)) * mix(0.6, 1.0, gustAt(at));
      size *= kind < 0.5 ? 9.0 : 6.0;
    } else if (kind < 2.5) {
      float t = uTime + aSeed.z * 50.0;
      at = wrap(aSeed.xy * ${Kr.toFixed(1)} + 2.4 * vec2(sin(t * 0.31), cos(t * 0.23)) + 0.35 * vec2(sin(t * 1.9), cos(t * 1.5)));
      up = 0.62 + 0.2 * sin(t * 1.3) + 0.06 * sin(t * 5.0);
      beat = 0.25 + 0.75 * abs(sin(t * 10.0));
      roll = 0.45 * sin(t * 1.9);
      alpha = 1.0;
      size *= 11.0;
    } else {
      // Birds cross the field together in a loose wedge, then stay away for a while.
      float pass = uTime / 34.0 + 0.6, turn = floor(pass), age = (pass - turn) * 34.0 / 9.0;
      float heading = hash(turn) * 6.283, side = aSeed.x - 0.5;
      vec2 ahead = vec2(cos(heading), sin(heading)), across = vec2(-ahead.y, ahead.x);
      at = uCenter + ahead * ((age - 0.5) * 34.0 - abs(side) * 3.0) + across * (side * 5.0 + (hash(turn + 0.5) - 0.5) * 7.0);
      alpha = age < 1.0 ? 0.34 : 0.0;
      beat = 0.45 + 0.55 * sin(uTime * 9.0 + phase);
      q = ahead * q.y + across * q.x;
      size *= 38.0;
    }
    vec2 rim = abs(at - uCenter) / ${(Kr/2).toFixed(1)}, edge = uBoard - abs(at);
    if (kind < 2.5) alpha *= 1.0 - smoothstep(0.82, 1.0, max(rim.x, rim.y));
    alpha *= smoothstep(0.0, 0.6, min(edge.x, edge.y));
    vUv = vec2(position.x, position.y - 0.5) * 2.0;
    vColor = vec4(aColor * uDaylight, alpha);
    vLook = vec2(kind, beat);
    vec3 anchor = vec3(at.x, ${Z1.toFixed(3)}, at.y);
    if (alpha < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // off the screen
    else if (kind > 2.5) gl_Position = projectionMatrix * viewMatrix * vec4(anchor + vec3(q.x, 0.0, q.y) * size, 1.0);
    else {
      float c = cos(roll), s = sin(roll);
      if (kind > 1.5) q.x *= beat;
      gl_Position = billboard(anchor, vec2(q.x * c - q.y * s, q.x * s + q.y * c) * size + vec2(0.0, up));
    }
  }
`,bE=`
  varying vec2 vUv;
  varying vec4 vColor;
  varying vec2 vLook;
  void main() {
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
`,Ic=class{constructor(t){this.view=t,this._ahead=new R;let e=[],n=[],s=new Ut;for(let{kind:o,count:l,colors:c}of xE)for(let h=0;h<l;h++)e.push((h+Math.random())/l,Math.random(),Math.random(),o),n.push(...s.setHex(c[h%c.length],Pe).toArray());let r=un(),a=new Mn;a.instanceCount=n.length/3,a.setIndex(r.index),a.setAttribute("position",r.attributes.position),a.setAttribute("aSeed",new De(new Float32Array(e),4)),a.setAttribute("aColor",new De(new Float32Array(n),3)),this.mesh=new jt(a,new ce({vertexShader:wE,fragmentShader:bE,uniforms:{uTime:Qt.uTime,uDaylight:Qt.uDaylight,uCenter:{value:new ct},uBoard:{value:new ct}},transparent:!0,premultipliedAlpha:!0,depthWrite:!1,side:ke})),this.mesh.renderOrder=-1,this.mesh.frustumCulled=!1,this.mesh.raycast=()=>{},t.scene.add(this.mesh),t.frameHooks.push(()=>this._follow())}_follow(){this.mesh.visible=!vE.matches;let{camera:t,hw:e,hh:n}=this.view,{uCenter:s,uBoard:r}=this.mesh.material.uniforms,{x:a,y:o,z:l}=t.position;t.getWorldDirection(this._ahead);let c=this._ahead.y<-.05?(Z1-o)/this._ahead.y:0;s.value.set(a+this._ahead.x*c,l+this._ahead.z*c),r.value.set(e,n)}};var Lc=["day","afternoon","sunset"];function J1({turnCount:i,maxTurns:t,roundsLeft:e}){return i<t/2?"day":e<=3&&i>=t*(2/3)?"sunset":"afternoon"}var j1={day:{sky:[6001356,9617382,12769775,14477556],haze:12900588,land:[1,1,1],units:[1,1,1]},afternoon:{sky:[7643336,11848402,14866880,15787724],haze:14473412,land:[1.05,.99,.88],units:[1.02,1,.95]},sunset:{sky:[9728138,13668230,15643784,16308394],haze:14855310,land:[1.1,.88,.8],units:[1.03,.96,.92]}};var ME=3e3,SE=[0,.48,.82,1],TE=window.matchMedia("(prefers-reduced-motion: reduce)"),Q1=i=>[i>>16&255,i>>8&255,i&255],EE=({sky:i,haze:t,land:e,units:n})=>[...i.flatMap(Q1),...Q1(t),...e,...n],ja=Object.fromEntries(Lc.map(i=>[i,EE(j1[i])])),Uc=class{constructor(t,e,n){this.view=t,this.time="day",this._shown=[...ja.day],this._fade=null,this._canvas=document.createElement("canvas"),this._canvas.width=4,this._canvas.height=512,this._sky=new Si(this._canvas),this._sky.colorSpace=Ce,t.scene.background=this._sky,this._show(ja.day),n.on("worldRebuilt",()=>this._reset()),n.on("turnChanged",()=>this._follow(e)),t.frameHooks.push(s=>this._step(s))}_reset(){this.time!=="day"&&(this.time="day",this._fade=null,this._show(ja.day))}_follow(t){let e=J1({turnCount:t.turnCount,maxTurns:t.settings.maxTurns,roundsLeft:t.roundsLeft()});Lc.indexOf(e)<=Lc.indexOf(this.time)||(this.time=e,TE.matches?this._show(ja[e]):this._fade={from:[...this._shown],start:null},this.view.requestRender())}_step(t){if(!this._fade)return;this._fade.start??=t;let e=ji((t-this._fade.start)/ME),n=e*e*(3-2*e),{from:s}=this._fade,r=ja[this.time];this._show(s.map((a,o)=>se(a,r[o],n))),e===1&&(this._fade=null)}_show(t){this._shown=t;let e=this._canvas.getContext("2d"),n=e.createLinearGradient(0,0,0,512);SE.forEach((s,r)=>n.addColorStop(s,`rgb(${t.slice(r*3,r*3+3).map(Math.round).join(" ")})`)),e.fillStyle=n,e.fillRect(0,0,4,512),this._sky.needsUpdate=!0,Qt.uFogColor.value.setRGB(t[12]/255,t[13]/255,t[14]/255,Pe),Qt.uDaylight.value.fromArray(t,15),Qt.uUnitLight.value.fromArray(t,18)}};function tg(i,t,e){let n=new hc(i,t.world),s=new Xo;s.onFrame=()=>n.setPresentationActive({camera:n._cameraActive,tweens:s.active});let r=new pc(n,s),a=new Tc(n,t,e,s,r),o=new Ac(n),l=new Rc(n,a,t,e),c=new Cc(n,e,r),h=new Pc(n);return new Ic(n),new Uc(n,t,e),e.on("floatingText",({gx:u,gy:d,text:f,kind:g})=>{let y=g==="miss",p=g==="damage"||g==="miss"?void 0:g;h.showCombat(u,d,f,y,p)}),e.on("levelUp",({unit:u})=>{let d=u.level>=3?"levelup level3":u.level>=2?"levelup level2":"levelup";h.showLevelUp(u.x,u.y,d)}),n.start(),r.ready.then(()=>n.warmUp()),{view:n,tween:s,units:a,highlights:o,tags:l,powerups:c,floatingText:h,animator:a}}var of=17,AE=12,RE=520,CE={close:1.8,loose:6},PE=400,IE=1.8*1.8,LE=1,UE=40,kE=-Math.PI*.4,DE=Math.PI*.4,kc=.004,Dc=class{constructor(t,e){this.view=t,this.tween=e,this.camera=t.camera,this.target=new R;let{clientWidth:n,clientHeight:s}=t.container,r=Math.min(n,s)<RE?AE:of;this.offset=new R(12,38,16).normalize().multiplyScalar(r),this.followEnabled=!0,this._cameraTween=null,this._zoomDir=new R,this._orbitOffset=new R,this._panPlane=new Ln(new R(0,1,0),0),this._panHit=new R,this._panPrev=new R,this._raycaster=new Hr,this._endTarget=new R,this._endPosition=new R,this._camScratch=new R,this._startTarget=new R,this._startPosition=new R,this._lastCenterKey=null;let a=t.world;this.target.copy(t.worldPos(a.w/2|0,a.h/2|0)),this.camera.position.copy(this.target).add(this.offset),this.camera.lookAt(this.target)}disableFollow(){this.followEnabled=!1}_setCameraActive(t){this.view.setPresentationActive({camera:t,tweens:this.tween.active})}_cancelCameraTween(){this._cameraTween&&(this._cameraTween.cancel(),this._cameraTween=null),this._setCameraActive(!1)}_orbitDir(t){return t.copy(this.camera.position).sub(this.target),t.lengthSq()<.01&&t.copy(this.offset),t.normalize()}zoom(t,e=.005){let n=this.camera.position.distanceTo(this.target),s=Math.max(LE,Math.min(UE,n+t*e));this._orbitDir(this._zoomDir),this.camera.position.copy(this.target).add(this._zoomDir.multiplyScalar(s)),this.camera.lookAt(this.target),this.view.requestRender()}rotate(t,e){this._orbitOffset.copy(this.camera.position).sub(this.target);let n=this._orbitOffset.length();if(n<.001)return;let s=Math.atan2(this._orbitOffset.x,this._orbitOffset.z),r=Math.asin(Math.max(-1,Math.min(1,this._orbitOffset.y/n)));s-=t*kc,r+=e*kc,r=Math.max(kE,Math.min(DE,r)),this._orbitOffset.x=n*Math.cos(r)*Math.sin(s),this._orbitOffset.y=n*Math.sin(r),this._orbitOffset.z=n*Math.cos(r)*Math.cos(s),this.camera.position.copy(this.target).add(this._orbitOffset),this.camera.lookAt(this.target),this.view.requestRender()}panFromNdc(t,e){this._panPlane.setFromNormalAndCoplanarPoint(new R(0,1,0),new R(0,this.target.y,0)),this._raycaster.setFromCamera(new ct(t.x,t.y),this.camera),this._raycaster.ray.intersectPlane(this._panPlane,this._panPrev),this._raycaster.setFromCamera(new ct(e.x,e.y),this.camera),this._raycaster.ray.intersectPlane(this._panPlane,this._panHit);let n=this._panPrev.sub(this._panHit);this.target.add(n),this.camera.position.add(n),this.camera.lookAt(this.target),this.view.requestRender()}follow(t,e,n="loose"){if(!this.followEnabled||this._cameraTween)return;let s=this.camera.position.distanceTo(this.target);s<.1&&(s=of),this._orbitDir(this._zoomDir),this.target.lerp(t,1-Math.exp(-e/CE[n])),this._camScratch.copy(this._zoomDir).multiplyScalar(s),this.camera.position.copy(this.target).add(this._camScratch),this.camera.lookAt(this.target)}centerOn(t,e,n=!1){let s=`${t},${e}`;if(this.view.worldPos(t,e,this._endTarget),this.target.distanceToSquared(this._endTarget)<IE&&this._lastCenterKey===s&&!this._cameraTween)return;this._lastCenterKey=s,this.followEnabled=!0;let a=this.camera.position.distanceTo(this.target);if(a<.1&&(a=of),this._orbitDir(this._zoomDir),this._endPosition.copy(this._endTarget).add(this._camScratch.copy(this._zoomDir).multiplyScalar(a)),n){this._cancelCameraTween(),this.target.copy(this._endTarget),this.camera.position.copy(this._endPosition),this.camera.lookAt(this.target),this.view.markDirty();return}this._cancelCameraTween(),this._startTarget.copy(this.target),this._startPosition.copy(this.camera.position),this._setCameraActive(!0),this.view.requestRender(),this._cameraTween=this.tween.add({duration:PE,ease:o=>o*(2-o),onUpdate:o=>{this.target.lerpVectors(this._startTarget,this._endTarget,o),this.camera.position.lerpVectors(this._startPosition,this._endPosition,o),this.camera.lookAt(this.target),this.view.markDirty()},onComplete:()=>{this._cameraTween=null,this._setCameraActive(!1),this.view.markDirty()}})}};function Oc(i,t,e){let n=i.getBoundingClientRect();return{x:(t-n.left)/n.width*2-1,y:-((e-n.top)/n.height)*2+1}}function OE(i,t){return t.object.userData.boardGround?da(i,t.point):null}var NE=(.35+.35*.35)/2+.35/2;function eg(i){let t=new Hr,e=new ct,n=new Ln(new R(0,1,0),-NE),s=new R;return function(a,o){if(e.set(a,o),t.setFromCamera(e,i.camera),t.ray.intersectPlane(n,s)){let h=da(i.world,s);if(h)return h}let l=t.intersectObjects(i.tilesGroup.children,!0),c=null;for(let h of l){let u=OE(i.world,h);if(u){if(i.world.path[u.gy][u.gx])return u;c||(c=u)}}return c}}var ng=5,FE=.15,BE=.001,ig={draw:"crosshair",pan:"grabbing",rotate:"grabbing"};function lf(i){for(;i>Math.PI;)i-=2*Math.PI;for(;i<-Math.PI;)i+=2*Math.PI;return i}var Zr=class{constructor({view:t,camera:e,isActive:n,onTap:s,onHover:r,onSteer:a=()=>!1,draws:o=()=>!1,onDraw:l,onEnd:c}){Object.assign(this,{camera:e,isActive:n,onTap:s,onHover:r,onSteer:a,draws:o,onDraw:l,onEnd:c}),this.container=t.container,this._pickTile=eg(t),this._press=null,this._pinch=null,this._bind()}tileAt(t,e){let{x:n,y:s}=Oc(this.container,t,e);return this._pickTile(n,s)}cancel(){this._press=null,this._pinch=null,this.container.style.cursor="grab"}_bind(){let t=this.container,e={passive:!1};t.style.cursor="grab";let n=r=>a=>{this.isActive()&&!this._isUiTarget(a.target)&&r(a)},s=r=>a=>{a.pointerType!=="touch"&&r(a)};window.addEventListener("pointerdown",s(n(r=>this._begin(r.clientX,r.clientY,{button:r.button,ctrl:r.ctrlKey,shift:r.shiftKey})))),window.addEventListener("pointermove",s(r=>this._onPointerMove(r))),window.addEventListener("pointerup",s(r=>{this.isActive()&&this._end(r.clientX,r.clientY)})),window.addEventListener("wheel",n(r=>{r.preventDefault(),this.camera.disableFollow(),this.camera.zoom(r.deltaY)}),e),t.addEventListener("touchstart",n(r=>this._onTouchStart(r)),e),t.addEventListener("touchmove",n(r=>this._onTouchMove(r)),e);for(let r of["touchend","touchcancel"])t.addEventListener(r,a=>{this.isActive()&&this._onTouchEnd(a)},e)}_isUiTarget(t){return!!(t&&(t.nodeType===1?t:t.parentElement))?.closest("app-root, button, input, select, textarea, a")}_begin(t,e,{button:n=0,ctrl:s=!1,shift:r=!1}={}){let a={x:t,y:e,ndc:Oc(this.container,t,e),button:n,ctrl:s,shift:r,drag:null};this.draws(a)&&(a.drag="draw"),this._press=a,this.container.style.cursor=ig[a.drag??"pan"]}_onPointerMove(t){this.isActive()&&(!this._press?.drag&&this.onSteer(t.clientX,t.clientY)||(this._press?this._move(t.clientX,t.clientY,t):this._isUiTarget(t.target)||this.onHover?.(t.clientX,t.clientY)))}_move(t,e,{ctrlKey:n=!1,shiftKey:s=!1}={}){let r=this._press;if(!r)return;let a=t-r.x,o=e-r.y;if(!r.drag&&(Math.abs(a)>ng||Math.abs(o)>ng)&&(n||r.ctrl?r.drag="rotate":r.drag=this.draws({...r,shift:r.shift||s})?"draw":"pan",this.camera.disableFollow(),this.container.style.cursor=ig[r.drag]),r.drag==="rotate")this.camera.rotate(a,o),Object.assign(r,{x:t,y:e});else if(r.drag==="pan"){let l=Oc(this.container,t,e);this.camera.panFromNdc(r.ndc,l),r.ndc=l}else r.drag==="draw"&&this._draw(t,e)}_draw(t,e){let n=this.tileAt(t,e);n&&this.onDraw(n)}_end(t,e){let n=this._press;if(this._press=null,this.container.style.cursor="grab",n?.drag==="draw")this._draw(t,e);else if(n&&!n.drag){let s=this.tileAt(t,e);s&&this.onTap(s,n)}this.onEnd?.()}_onTouchStart({touches:t}){t.length===2?this._beginPinch(t):t.length===1&&(this._pinch=null,this._begin(t[0].clientX,t[0].clientY))}_onTouchMove(t){let{touches:e}=t;if(e.length!==1&&e.length!==2)return;if(t.preventDefault(),e.length===2){this._movePinch(e);return}let{clientX:n,clientY:s}=e[0];!this._press?.drag&&this.onSteer(n,s)||this._move(n,s)}_onTouchEnd({touches:t,changedTouches:e}){if(t.length===1){this._pinch=null,this._begin(t[0].clientX,t[0].clientY),this._press.drag="pan";return}if(t.length)return;this._pinch=null;let{clientX:n=0,clientY:s=0}=e[0]??{};this._end(n,s)}_beginPinch(t){this._pinch=sg(t),this._press=null}_movePinch(t){let e=this._pinch,n=sg(t);if(this._pinch=n,!e){this._press=null;return}this.camera.disableFollow(),e.dist>0&&this.camera.zoom(e.dist-n.dist,FE);let s=lf(n.angle-e.angle);Math.abs(s)>BE&&this.camera.rotate(-s/kc,0)}};function sg([i,t]){let e=t.clientX-i.clientX,n=t.clientY-i.clientY;return{dist:Math.hypot(e,n),angle:Math.atan2(n,e)}}var HE=.25,zE=.03,Nc=.5,Fc=.8,Bc=new Set(["chakra","sacrifice"]),Hc=new Set(["brave","focus","bloodlust","iaido","howl","mantra","sanctuary","windWalk","forge","fortify","warCry","foresight","overheal","rapid","spiritForm","charge","endure","link","bearForm","barkSkin"]),zc=new Set(["impale","poison","gaze","debilitate","bash","infect","vodoo","hex"]),Vc=new Set(["dominate","manaDrain","weaken","cripple","blind","raid"]),Gc=new Set(["reanimate"]);function ne(i,t,e,n){return Math.abs(i-e)+Math.abs(t-n)}function ts(i){return i.settings.maxTurns-i.turnCount}function Jr(i){return i.turnCount<i.settings.maxTurns/3}function Ne(i){return i.maxHp>0?i.hp/i.maxHp:1}function cf(i){return i.maxHp>0&&Ne(i)<zE}function jr(i){return i.maxHp>0&&Ne(i)<HE}function je(i,t){return i.units.filter(e=>e.hp>0&&e.player!==t.player)}function es(i,t){return i.units.filter(e=>e.hp>0&&e.player===t.player&&e.id!==t.id)}function Qa(i,t=null){let e=new Set;for(let n of i.units)n.hp<=0||n.id===t||e.add(i.tileKey(n.x,n.y));return e}function Kn(i,t){let{world:e}=i,n=Ke(t),s=Ci(e,t.x,t.y,n,i.units,t),r=Qa(i,t.id),a=[];return s.forEach((o,l)=>{o===0||r.has(l)||a.push({gx:l%e.w,gy:l/e.w|0,dist:o})}),a}function to(i,t,{skipSkills:e=!1}={}){let n=t.range!=null?t.range:1;if(e)return n;let s=Rn(i,t).filter(a=>!a.disabled&&t.mp>=a.cost&&a.target==="enemy"),r=s.length?Math.max(...s.map(a=>a.range||0)):0;return Math.max(n,r)}function rg(i,t,e){return e?!1:i.level>=2&&t>=2}function ns(i,t,e=1){return Math.min(1,ve(i,"dex")*e/Kh(t))}function eo(i,t,e){return Ui({x:i,y:t},e)}function is(i,t,e,n,s){let r=[];for(let a of n){let o=ne(t,e,a.x,a.y);o>0&&o<=s&&Ue(i,t,e,a.x,a.y)&&r.push({target:a,dist:o})}return r}function hf(i,t,e){let n=je(i,t),s=to(i,t,e);return[{gx:t.x,gy:t.y},...Kn(i,t)].some(r=>is(i.world,r.gx,r.gy,n,s).length>0)}function uf(i,t,e,n){if(!i||i.length<=1)return null;let s=Math.min(t,i.length-1);for(let r=s;r>=1;r--){let a=i[r];if(!e.has(a.y*n.w+a.x))return{gx:a.x,gy:a.y}}return null}function VE(i,t){if(!t.length||!i.length)return null;let e=null,n=1/0;for(let s of i){let r=1/0;for(let a of t)r=Math.min(r,ne(s.gx,s.gy,a.gx,a.gy));r<n&&(n=r,e=s)}return e}function $c(i,t,e,n,s=null){let r=0;for(let a of n){let o=ne(t,e,a.x,a.y);if(o===0)continue;let l=a.range!=null?a.range:1;if(o<=l&&Ue(i,t,e,a.x,a.y)){let h=s?Ui(a,{x:t,y:e,facing:s}):1;r+=2*h;continue}let c=l+Math.max(1,Ke(a));o<=c&&(r+=1)}return r}function Wc(i,t,e,n=null){if(!t.length)return null;if(!e.length)return t[0];let s=null,r=1/0,a=-1;for(let o of t){let l=n?Vn(n.x,n.y,o.gx,o.gy)||n.facing:null,c=$c(i,o.gx,o.gy,e,l),h=1/0;for(let u of e)h=Math.min(h,ne(o.gx,o.gy,u.x,u.y));(c<r||c===r&&h>a)&&(r=c,a=h,s=o)}return s}function ag(i,t,e){let{world:n}=i,s=new Set;for(let r of t){let a=r.range!=null?r.range:1;for(let o of e){let l=ne(r.x,r.y,o.x,o.y);if(l>0&&l<=a&&Ue(n,r.x,r.y,o.x,o.y)){s.add(r.id);break}}}return s}function og(i,t,e,n){if(!i.length)return null;if(!e.length)return i[0];let s=Ne(t)>=.6,r=null,a=-1/0;for(let o of i){let l=1/0;for(let u of e)l=Math.min(l,ne(o.gx,o.gy,u.x,u.y));let c=n.length?1/0:999;for(let u of n)c=Math.min(c,ne(o.gx,o.gy,u.x,u.y));let h=s?c<l?l-1e3:l:l-c;h>a&&(a=h,r=o)}return r}function lg(i,t,e,n){if(!t.length)return null;let s=null,r=-1;for(let a of i){let o=1/0;for(let c of t)o=Math.min(o,ne(a.gx,a.gy,c.x,c.y));let l=!1;for(let c of t){let h=ne(a.gx,a.gy,c.x,c.y);if(h>0&&h<=e&&Ue(n,a.gx,a.gy,c.x,c.y)){l=!0;break}}l&&o>r&&(r=o,s=a)}return s}function df(i){let t=[];return i.powerups.forEach((e,n)=>{t.push({gx:n%i.world.w,gy:n/i.world.w|0})}),t}function no(i,t,e){let n=Wh(i.world,t.x,t.y,e,i.units,t);return!n||n.path.length<=1?null:n}function Je(i,t,e){return{type:"move",unitId:i.id,toGx:t,toGy:e}}var cg=[{dx:0,dy:1},{dx:0,dy:-1},{dx:1,dy:0},{dx:-1,dy:0}];function ff(i,t){let{world:e}=i;return cg.filter(({dx:n,dy:s})=>{let r=t.x+n,a=t.y+s;return r>=0&&r<e.w&&a>=0&&a<e.h}).map(({dx:n,dy:s})=>({dx:n,dy:s}))}function pf(i,t){let{world:e}=i,n=[];for(let{dx:s,dy:r}of cg){let a=t.x+s,o=t.y+r;if(!(a<0||a>=e.w||o<0||o>=e.h)){if(i.getUnitAtTile(a,o)){n.push({gx:a,gy:o});continue}Be(e,a,o)&&n.push({gx:a,gy:o})}}return n}function GE(i,t){return pf(i,t).map(({gx:e,gy:n})=>({dx:e-t.x,dy:n-t.y,gx:e,gy:n}))}function $E(i,t,e){let{world:n}=i,s=null,r=1/0,a=3;for(let o of e){if(!o||o.hp<=0)continue;let l=ne(t.x,t.y,o.x,o.y);if(l===0)continue;let c=o.range!=null?o.range:1,h=Ue(n,t.x,t.y,o.x,o.y),u=l<=c&&h?0:h?1:2;u>a||(u<a||l<r)&&(s=o,r=l,a=u)}return s}function WE(i,t,e){if(!e.length||!t)return i.facing;let n=Vn(i.x,i.y,t.x,t.y);if(n&&e.some(c=>c.dx===n.dx&&c.dy===n.dy))return n;let s=t.x-i.x,r=t.y-i.y,a=Math.hypot(s,r)||1,o=e[0],l=-1/0;for(let c of e){let h=s/a*c.dx+r/a*c.dy;h>l&&(l=h,o=c)}return o}function XE(i,t,e){let n=GE(i,t).map(({dx:r,dy:a})=>({dx:r,dy:a}));if(n.length||(n=ff(i,t)),!n.length)return t.facing;let s=$E(i,t,e);return s?WE(t,s,n):t.facing}function qE(i,t=null){let e={type:"endTurn",unitId:i.id};return t&&(e.facing=t),e}function dn(i,t){let e=i.units.filter(n=>n.player!==t.player&&n.hp>0);return qE(t,XE(i,t,e))}function hg(i,t){return{type:"attack",unitId:i.id,targetId:t.id}}function oi(i,t,e){return{type:"skill",unitId:i.id,skillIndex:t,targetId:e?.id??i.id}}function YE(i,t,e){let n=je(i,t),s=null,r=0;for(let a of e)for(let{target:o}of is(i.world,a.gx,a.gy,n,t.range??1)){let l=eo(a.gx,a.gy,o),c=pa(t,o)*l*ns(t,o,l);c>r&&(s=a,r=c)}return s}function ug(i,t,e,n,s){let{world:r}=i;if(!e.length||!n.length)return null;if(!i.hasAttacked){let c=new Set(e.map(u=>i.tileKey(u.gx,u.gy))),h=YE(i,t,n.filter(u=>c.has(i.tileKey(u.gx,u.gy))));if(h)return Je(t,h.gx,h.gy)}let a=Ke(t),o=no(i,t,e);if(o){let c=uf(o.path,a,s,r);if(c&&(c.gx!==t.x||c.gy!==t.y))return Je(t,c.gx,c.gy)}let l=VE(n,e);return l&&(l.gx!==t.x||l.gy!==t.y)?Je(t,l.gx,l.gy):null}function dg(i,t,e){let{world:n}=i,s=ki(n),r=sr(n,t.player),a=s.filter(l=>!e.has(i.tileKey(l.gx,l.gy))),o=r.filter(l=>!e.has(i.tileKey(l.gx,l.gy)));return{centerTiles:s,enemyBaseTiles:r,centerTargets:a.length?a:s,baseTargets:o.length?o:r}}function fg(i,t,e,n,s){let r=n.map(u=>{let d=s.filter(f=>{let g=ne(f.gx,f.gy,u.x,u.y);return g>0&&g<=e&&Ue(i.world,f.gx,f.gy,u.x,u.y)});return{enemy:u,tiles:d,walk:Math.min(...d.map(f=>f.dist))}}).filter(u=>u.tiles.length);if(!r.length)return null;let a=r.filter(u=>jr(u.enemy)),[{enemy:o,tiles:l}]=a.length?a.sort((u,d)=>u.enemy.hp-d.enemy.hp||u.walk-d.walk):r.sort((u,d)=>u.walk-d.walk||u.enemy.hp-d.enemy.hp),c=u=>eo(u.gx,u.gy,o),[h]=l.sort((u,d)=>c(d)-c(u)||u.dist-d.dist);return Je(t,h.gx,h.gy)}function pg(i,t,e){let n=i.units.filter(r=>r.hp>0&&r.player===t),s=r=>n.reduce((a,o)=>a+ne(r.gx,r.gy,o.x,o.y),0);return e.reduce((r,a)=>!r||s(a)<s(r)?a:r,null)}var mf={str:.45,dex:.35,vit:.3,luk:.25,agi:.2,int:.1},KE=.5,ZE=.12,yg=4,_g=Object.keys(mf);function Ns(i,t){let e=zn(i)?2:1;return{damage:pa(i,t)*e,chance:ns(i,t),dodgeable:!0,heal:0,selfHeal:0,selfCost:0,push:0,status:0,effects:[]}}function Tn(i,t,e,n=yg,s=[]){let r=Fo(e.effectKey),a={damage:0,chance:1,dodgeable:!1,heal:0,selfHeal:0,selfCost:0,push:0,status:0,effects:[]};if(!r)return a;let o={...i,mp:i.mp-(e.lender?0:e.cost||0)},l=t===i||!t?o:{...t},{effectKey:c}=e,h=s.map(f=>({...f})),u=new Map([[l,t],[o,i],...h.map((f,g)=>[f,s[g]])]),d=(f,g)=>(y,p,m)=>{g(y,{...p,effectKey:c,duration:m}),a.effects.push({on:u.get(y),kind:f,stats:p})};r({u:o,t:l,effectKey:c,skill:e,lender:e.lender,state:{units:h},getEff:ve,statText(){},buff:d("buff",js),debuff:d("debuff",Uo),knockback(f,g,y){a.push=y},damage(f,g,y={}){return y.heal?a[f===o?"selfHeal":"heal"]+=Math.min(g,f.maxHp-f.hp):f===o?a.selfCost+=g:(a.damage+=g,y.spell||(a.dodgeable=!0,a.chance=ns(i,t))),!0}});for(let[f,g]of u)a.status+=JE(g,f,n)*(g.player===i.player?1:-1);return a}function xg(i,t,e){let n=Ns(i,t);n.range=i.range??1;for(let s of e){let r=Tn(i,t,s);r.damage*r.chance>n.damage*n.chance&&(n={...r,range:s.range})}return n}function Ti(i,t){return zn(t)?[]:Rn(i,t).map((e,n)=>({...e,index:n})).filter(e=>!e.disabled)}function JE(i,t,e){let n=i.int>i.str?KE:mf.int,s=o=>o==="int"?n:mf[o],r=0;for(let o of _g)r+=(t[o]-i[o])*s(o)*Math.min(yg,e);r+=t.hp-i.hp+(t.mp-i.mp)*ZE;let a=o=>gg(t[o],s,e,i)-gg(i[o],s,e,i);return r+=a("tempBuffs")-a("tempDebuffs"),r+=mg(t.tempBuffs,i)-mg(i.tempBuffs,i),r}function mg(i=[],t){let e=i.reduce((n,s)=>n+(s.heal||0)*Math.max(0,s.duration-1),0);return Math.min(t.maxHp-t.hp,e)}function gg(i=[],t,e,n){let s=0;for(let r of i){let a=r.poison||0;for(let o of _g)a+=Math.min(r[o]||0,Math.max(8,n[o]))*t(o);s+=a*Math.min(Math.max(0,r.duration-1),e)}return s}var gf={[ms]:{label:"From behind",tone:"good"},[Yh]:{label:"From the side",tone:"good"},[qh]:{label:"Head on",tone:"bad"}};function io({cost:i,hpCost:t,allIn:e}){return e?"All HP and MP":[i&&`${i} MP`,t&&`${t} HP`].filter(Boolean).join(" + ")||"Free"}function jE(i,t,e){let n=Dn(i.units,t,e);return n.length?e.affects==="ally"?n.map(s=>({label:`Reaches ${s.name}`,tone:"good"})):n.map(s=>{let{damage:r}=Tn(t,t,e,void 0,[{...s,x:t.x,y:t.y}]),a=Math.max(1,Math.round(r*Ui(t,s)));return{label:a>=mn(s)?`Defeats ${s.name}`:`${s.name} takes ${a}`,tone:"good"}}):[{label:`No ${e.affects} in reach`,tone:"bad"}]}function vg(i,t,e,n=null){let s=n?Tn(t,e,n):Ns(t,e),r=e.player!==t.player,a=r&&s.damage>0?Ui(t,e):1,o=r&&s.damage>0?Qn(i.units,e).length:0,{own:l,each:c}=Ii(s.damage>0?Math.max(1,Math.round(s.damage*a)):0,o),h=r?tr(i.units,e):null,u=h?er(l):0,d=l-u,f=Math.round(e===t?s.selfHeal-s.selfCost:s.heal),g=s.push&&d<mn(e)?Ii(ga(i,t,e,s.push).collisionDamage,o).own:0,y={...e},p=ps(y,d+g),m=Math.max(0,Math.min(e.maxHp,y.hp+f)),x=[];gf[a]&&x.push({...gf[a],label:`${gf[a].label} ${a>1?"+":"\u2212"}${Math.abs(Math.round((a-1)*100))}%`}),!n&&zn(t)&&x.push({label:"Strikes twice",tone:"good"}),p.mp>0&&x.push({label:`Takes ${p.mp} MP before HP`,tone:"bad"}),c>0&&o&&x.push({label:`Vodoo costs ${o>1?`${o} of your units ${c} HP each`:`one of your units ${c} HP`}`,tone:"bad"}),u>0&&x.push({label:`${h.name} takes ${u} of it`,tone:"bad"}),n?.radius&&x.push(...jE(i,t,n)),s.effects.some(M=>M.stats.rest)&&x.push({label:"You lose your next turn",tone:"bad"});let _=r?nr(i.units,e):[];return _.length&&fs(d)>0&&x.push({label:`Vodoo deals ${fs(d)} to ${_.length>1?`${_.length} more enemies`:_[0].name}`,tone:"good"}),g>0&&x.push({label:`Pushed into an obstacle for ${g} more`,tone:"good"}),d>0&&s.selfHeal>0&&x.push({label:`Heals you ${Math.round(s.selfHeal)}`,tone:"good"}),s.selfCost>0&&t.hp+s.selfHeal<=s.selfCost?x.push({label:"Kills you",tone:"bad"}):s.selfCost>0&&e!==t&&x.push({label:`Costs you ${s.selfCost} HP`,tone:"bad"}),{targetId:e.id,verb:n?`Use ${n.name}`:"Attack",title:n?n.name:"Attack",targetName:e===t?"yourself":e.name,damage:d,heal:f,hit:d>0?Math.round((s.dodgeable?ns(t,e,a):1)*100):null,hp:e.hp,hpAfter:m,defeats:d+g>=mn(e),description:n&&!d&&f<=0?n.description:"",cost:n?io(n):"",notes:x}}function wg(i,t,e,n){let s=Vn(i.x,i.y,t,e)?{dx:t-i.x,dy:e-i.y}:i.facing,r=Math.atan2(s.dx,s.dy),a=o=>Math.abs(lf(r-Math.atan2(o.dx,o.dy)));return n.reduce((o,l)=>a(l)<a(o)?l:o,n[0]??i.facing)}var Xc=class{constructor({view:t,state:e,controller:n,camera:s,highlights:r,bus:a,dispatch:o,units:l,rally:c,choosesFacing:h=()=>!1}){this.state=e,this.controller=n,this.dispatch=o||(u=>n.dispatch(u)),this.highlights=r,this.units=l,this.rally=c,this.choosesFacing=h,this.bus=a,this.selectedUnitId=null,this.mode="move",this.skillIndex=-1,this.rangeKeys=new Set,this.targets=new Map,this.focused=null,this.cursor=null,this._hoverFrame=null,this._allowedFacings=[],this.busy=!1,this.enabled=!0,this.gestures=new Zr({view:t,camera:s,isActive:()=>this.enabled,onTap:({gx:u,gy:d})=>this.activateTile(u,d),onHover:(u,d)=>this._hover(u,d),onSteer:(u,d)=>this._steerFacing(u,d)}),this._subscribe()}_key(t,e){return e*this.state.world.w+t}_subscribe(){let t=()=>this.onTurnRefreshed();this.bus.on("turnChanged",()=>{this._exitFacingMode(),t()}),this.bus.on("playingStarted",t),this.bus.on("actionResolved",t),this.bus.on("rallyChanged",()=>{(this.mode==="rally"?!this.rally.plan:this.rally.controls())&&t()}),this.bus.on("turnEndRequested",()=>{this.state.phase!=="playing"||!this.state.isHumanTurn()||this._finishTurn()})}onTurnRefreshed(){if(this.mode==="facing")return;this.clearSelection();let t=this._activeHumanUnit();t&&this.selectUnitForMove(t)}selectUnitForMove(t){this._begin(t,"move");let{world:e}=this.state,n=[];this.state.hasMoved||Ci(e,t.x,t.y,Ke(t),this.state.units,t).forEach((r,a)=>{r!==0&&(n.push({gx:a%e.w,gy:a/e.w|0}),this.rangeKeys.add(a))}),this.state.hasAttacked||this._addTargets(this._enemiesInReach(t)),this.highlights.show(n,"move",this._targetTiles()),this._emitSelection()}enterAttackMode(){let t=this._activeHumanUnit();if(!t||this.state.hasAttacked)return;this._begin(t,"attack");let{world:e}=this.state,n=[];Zs(e,t.x,t.y,t.range??1).forEach((s,r)=>{let a=r%e.w,o=r/e.w|0;Ue(e,t.x,t.y,a,o)&&(n.push({gx:a,gy:o}),this.rangeKeys.add(r))}),this._addTargets(this._enemiesInReach(t)),this.highlights.show(n,"attack",this._targetTiles()),this._emitSelection()}enterSkillMode(t){let e=this._activeHumanUnit();if(!e||this.state.hasAttacked)return;let n=Rn(this.state,e)[t];if(!n||n.disabled)return;this._begin(e,"skill",t);let s=ir(this.state,e,n);this._addTargets(s.map(r=>r.targetUnit??e)),this.rangeKeys=new Set(this.targets.keys()),this.highlights.show(zp(this.state,e,n),"skill"),this._emitSelection(),n.target==="self"&&this.focusTarget(e)}enterRallyMode(){let t=this._activeHumanUnit();!t||this.busy||this.mode==="facing"||(this._begin(t,"rally"),this.highlights.clear(),this.rally.begin(t.player),this._emitSelection())}_begin(t,e,n=-1){this.selectedUnitId=t.id,this.mode=e,this.skillIndex=n,this.rangeKeys=new Set,this.targets=new Map,this.focusTarget(null),e!=="rally"&&this.rally.cancelPlan(),this._closeTappedCard()}_addTargets(t){for(let e of t)this.targets.set(this._key(e.x,e.y),e)}_targetTiles(){return[...this.targets.values()].map(t=>({gx:t.x,gy:t.y}))}_enemiesInReach(t){let{world:e}=this.state;return this.state.getLivingUnits().filter(n=>n.player!==t.player&&Math.abs(n.x-t.x)+Math.abs(n.y-t.y)<=(t.range??1)&&Ue(e,t.x,t.y,n.x,n.y))}focusTarget(t){if((this.focused?.id??null)===(t?.id??null))return;this.focused=t;let e=t&&this._activeHumanUnit(),n=e&&this.mode==="skill"?Rn(this.state,e)[this.skillIndex]:null;this.bus.emit("actionPreview",{preview:e?vg(this.state,e,t,n):null})}async commitFocused(){let t=this._activeHumanUnit(),e=this.focused;if(!t||!e||this.busy||this.state.hasAttacked)return;let{mode:n,skillIndex:s}=this;this.focusTarget(null),n==="skill"?await this._dispatch({type:"skill",unitId:t.id,targetId:e===t?null:e.id,skillIndex:s}):await this._dispatch({type:"attack",unitId:t.id,targetId:e.id})}cancel(){let t=this._activeHumanUnit();return this.focused&&this.mode==="move"?(this.focusTarget(null),!0):!t||!["attack","skill","rally"].includes(this.mode)?!1:(this.selectUnitForMove(t),!0)}async undoMove(){let t=this._activeHumanUnit();!t||!this.state.lastMove||this.busy||(this.focusTarget(null),await this._dispatch({type:"undoMove",unitId:t.id}))}endTurn(){!this._activeHumanUnit()||this.mode==="facing"||this.busy||this._finishTurn()}_finishTurn(){let t=this._activeHumanUnit();t&&(this.focusTarget(null),this.choosesFacing()?this.enterFacingMode():this._confirmEndTurn(t,dn(this.state,t).facing))}enterFacingMode(){let t=this._activeHumanUnit();if(!t)return;this._begin(t,"facing"),this._allowedFacings=ff(this.state,t);let e=pf(this.state,t);if(this.rangeKeys=new Set(e.map(n=>this._key(n.gx,n.gy))),this.highlights.show(e,"facing"),this.units){this.units.setFacingMode(!0),this.units.showFacingArrow(t.id);let n=dn(this.state,t).facing||t.facing;this._facing=n,this.units.setFacingPreview(t.id,n)}this._emitSelection()}_exitFacingMode(){this.mode==="facing"&&(this.units&&(this.units.hideFacingArrow(),this.units.setFacingMode(!1)),this._allowedFacings=[])}clearSelection(){this._exitFacingMode(),this.selectedUnitId=null,this.mode="move",this.skillIndex=-1,this.rangeKeys=new Set,this.targets=new Map,this.focusTarget(null),this.rally.cancelPlan(),this._closeTappedCard(),this.highlights.clear(),this._emitSelection()}_closeTappedCard(){this.cursor||this.bus.emit("previewUnit",{unit:null})}_activeHumanUnit(){let t=this.state;if(t.phase!=="playing"||!t.isHumanTurn()||this.rally.controls())return null;let e=t.getActiveUnit();return e&&e.hp>0?e:null}_emitSelection(){let t=this.selectedUnitId!=null?this.state.getUnitById(this.selectedUnitId):null;this.bus.emit("selectionChanged",{unit:t,mode:this.mode,skillIndex:this.skillIndex,targets:this.targets.size})}_steerFacing(t,e){if(this.mode!=="facing")return!1;let n=this._activeHumanUnit()&&this._allowedFacings.length?this.gestures.tileAt(t,e):null;return n&&this.turnToward(n.gx,n.gy),!0}turnToward(t,e){let n=this._activeHumanUnit();!n||this.mode!=="facing"||(this._facing=wg(n,t,e,this._allowedFacings),this.units?.setFacingPreview(n.id,this._facing))}confirmFacing(){let t=this._activeHumanUnit();t&&this.mode==="facing"&&this._confirmEndTurn(t,this._facing)}_hover(t,e){cancelAnimationFrame(this._hoverFrame),this._hoverFrame=requestAnimationFrame(()=>this.pointAt(this.gestures.tileAt(t,e)))}pointAt(t){if(t?.gx===this.cursor?.gx&&t?.gy===this.cursor?.gy||(this.cursor=t,this.highlights.point(t),!t||this.state.phase!=="playing"||this.busy||this.mode==="facing"))return;let e=this.targets.get(this._key(t.gx,t.gy));e?this.focusTarget(e):this.focused&&!this._isSelfSkill()&&this.focusTarget(null),this.bus.emit("previewUnit",{unit:this._otherUnitAt(t)})}_isSelfSkill(){return this.mode==="skill"&&this.focused?.id===this.selectedUnitId}_otherUnitAt({gx:t,gy:e}){let n=this.state.getUnitAtTile(t,e);return n&&n!==this.state.getActiveUnit()?n:null}async activateTile(t,e){if(this.busy)return;let n=this.state;if(n.phase==="draft"){if(n.gameMode==="online"&&this.controller.currentDraftPlayer!==n.localPlayerNumber)return;let o=n.draft;o&&o.pendingClassKey&&o.placementTiles&&o.placementTiles.some(l=>l.gx===t&&l.gy===e)&&(this.busy=!0,await this.dispatch({type:"draftPlace",gx:t,gy:e}),this.busy=!1);return}if(n.phase!=="playing"||n.gameMode==="cvcpu")return;let s=this._activeHumanUnit();if(this.mode==="facing"&&s){let o=wg(s,t,e,this._allowedFacings);await this._confirmEndTurn(s,o);return}if(this.mode==="rally"){let o=this.rally.plan?.spot;o?.gx===t&&o?.gy===e?this.rally.confirm():this.rally.aim(t,e);return}let r=s&&this.targets.get(this._key(t,e));if(r){this.focused?.id===r.id?await this.commitFocused():this.focusTarget(r);return}if(this.mode==="attack"||this.mode==="skill")return;this.focusTarget(null);let a=this._otherUnitAt({gx:t,gy:e});this.bus.emit("previewUnit",{unit:a}),!(a||!s)&&(t===s.x&&e===s.y?this.selectUnitForMove(s):this.selectedUnitId===s.id&&!n.hasMoved&&this.rangeKeys.has(this._key(t,e))&&await this._dispatch({type:"move",unitId:s.id,toGx:t,toGy:e}))}async _confirmEndTurn(t,e){this.busy=!0,this._exitFacingMode(),this.highlights.clear(),this.rangeKeys=new Set,this.targets=new Map,this.mode="move";try{await this.dispatch({type:"endTurn",unitId:t.id,facing:e||t.facing})}finally{this.busy=!1}}async _dispatch(t){this.busy=!0,this.highlights.clear(),this.rangeKeys=new Set,this.targets=new Map;try{await this.dispatch(t)}finally{this.busy=!1}}};var QE=new Set(["ranged","caster"]),t3=6,e3=20;function bg(i){return QE.has(ie[i.class].role)}function yf(i,t,e){if(!bg(i)||!t.length)return()=>0;let n=t.filter(s=>!bg(s));return({gx:s,gy:r})=>{let a=Math.max(0,n3(t,s,r)-t3);if(!n.length||!e.length)return a;let o=Mg(e,s,r),l=Mg(n,o.x,o.y),c=Math.max(0,ne(l.x,l.y,o.x,o.y)+1-ne(s,r,o.x,o.y));return a+c}}function Sg(i,t,e){if(e?.type!=="move"||ts(i)<=e3)return e;let n=je(i,t),s=yf(t,es(i,t),n),r={gx:e.toGx,gy:e.toGy};if(!s(r))return e;let a=to(i,t,{skipSkills:zn(t)}),o=d=>!i.hasAttacked&&is(i.world,d.gx,d.gy,n,a).length>0,l=o(r),c={gx:t.x,gy:t.y},h=d=>ne(d.gx,d.gy,r.gx,r.gy),u=[c,...Kn(i,t)].filter(d=>!l||o(d)).reduce((d,f)=>(s(f)-s(d)||h(f)-h(d))<0?f:d);return u===c?dn(i,t):Je(t,u.gx,u.gy)}function n3(i,t,e){let n=i.map(s=>ne(t,e,s.x,s.y)).sort((s,r)=>s-r);return n[n.length>>1]}function Mg(i,t,e){return i.reduce((n,s)=>ne(t,e,s.x,s.y)<ne(t,e,n.x,n.y)?s:n)}var i3=99,_f=new WeakMap;function ss(i,t){_f.has(i)||_f.set(i,new Map);let e=_f.get(i),n=t.map(a=>a.gy*i.w+a.gx).join();if(e.has(n))return e.get(n);let s=new Float64Array(i.w*i.h).fill(1/0),r=t.map(a=>a.gy*i.w+a.gx);for(let a of r)s[a]=0;for(let a=0;a<r.length;a++){let o=r[a],l=o%i.w,c=o/i.w|0;for(let[h,u]of[[l+1,c],[l-1,c],[l,c+1],[l,c-1]]){let d=u*i.w+h;!Be(i,h,u)||s[d]!==1/0||(s[d]=s[o]+1,r.push(d))}}return e.size>32&&e.clear(),e.set(n,s),s}function Fs(i,t,e,n){let s=e[i.tileKey(n.gx,n.gy)];return s===1/0?i3:s/Math.max(1,Ke(t))}function s3(i,t,e){let{world:n}=i,s=xg(t,e,Ti(i,t).filter(l=>l.target==="enemy")),r=Ke(t),a=Ci(n,t.x,t.y,r,i.units,t),{range:o}=s;return{enemy:t,damage:s.damage*s.chance,strikes(l,c){let h=ne(l,c,t.x,t.y);return h>r+o?!1:h<=o&&Ue(n,l,c,t.x,t.y)?!0:o>1?r>0:[[1,0],[-1,0],[0,1],[0,-1]].some(([u,d])=>Be(n,l+u,c+d)&&a.has((c+d)*n.w+l+u))}}}var qc=class{constructor(t,e,n){this.state=t,this.unit=e,this.aims=n,this.caution=Jr(t)?n.caution:0,this.enemies=je(t,e),this.allies=es(t,e),this.moves=Math.max(1,Ke(e)),this.threats=this.enemies.map(a=>s3(t,a,e));let s=Qn(t.units,e).length;for(let a of this.threats){let o=this.allies.filter(l=>a.strikes(l.x,l.y)).length;a.expected=a.damage/(1+ye.crowd*o)/(1+s)}let r=Ti(t,e);this.reach=Math.max(e.range??1,...r.filter(a=>a.target==="enemy").map(a=>a.range)),this.supportRange=Math.max(0,...r.filter(a=>a.target==="ally").map(a=>a.range)),this.straying=yf(e,this.allies,this.enemies),this.growth=this._growthField(),this.center=this._centerField(),this._tiles=new Map}_growthField(){let{state:t,unit:e,aims:n}=this;if(e.level>=n.growTo)return null;let s=e.level===1?ki(t.world):sr(t.world,e.player);return s.length?ss(t.world,s):null}_centerField(){let{state:t,aims:e}=this,n=e.holdCenter?ki(t.world):[];if(this.urgency=0,!n.length)return null;let s=ts(t)/Math.max(1,t.getLivingUnits().length);return this.urgency=Math.min(1,Math.max(.08,(3.5-s)/2)),ss(t.world,n)}levelsUp(t){return!!this.growth&&this.growth[this.state.tileKey(t.gx,t.gy)]===0}danger(t,e=null,n=0){let s=this._tile(t),r=0,a=0;for(let u of s.threats)u.enemy!==e&&(r+=u.expected,a++);let o=Math.max(1,mn(this.unit)+n),l=Math.min(1,Math.max(0,(r/o-.6)/.8)),c=Math.max(0,a-1-s.backers),h=Math.min(r,o)*ye.threat+l*ye.death+c*ye.outnumbered;return{expected:r,cost:h*this.caution}}value(t,e=null,n=0){return this._tile(t).base-this.danger(t,e,n).cost}_tile(t){let e=this.state.tileKey(t.gx,t.gy),n=this._tiles.get(e);return n||(n={base:this._baseValue(t,e),threats:this.threats.filter(s=>s.strikes(t.gx,t.gy)),backers:this.allies.filter(s=>this._backs(s,t)).length},this._tiles.set(e,n)),n}_backs(t,e){return ne(t.x,t.y,e.gx,e.gy)<=Ke(t)+(t.range??1)}_baseValue(t,e){let{state:n,unit:s,growth:r,center:a}=this,o=this.aims.position(t);if(r&&(o+=this.levelsUp(t)?ye.levelUp:-ye.approach*Math.min(8,Fs(n,s,r,t))),a&&(o+=this.urgency*(a[e]===0?ye.center:-ye.center*.25*Math.min(8,Fs(n,s,a,t)))),n.powerups.has(e)&&(o+=ye.powerup),this.enemies.length){let l=Math.min(...this.enemies.map(c=>ne(t.gx,t.gy,c.x,c.y)));o-=ye.engage*Math.max(0,l-this.reach-this.moves)/this.moves,o+=.05*Math.min(l,this.reach)}if(this.supportRange&&this.allies.length){let l=Math.min(...this.allies.map(c=>ne(t.gx,t.gy,c.x,c.y)));o-=ye.company*Math.max(0,l-this.supportRange)}return o-=ye.formation*(1-this.urgency)*this.straying(t),o}};var r3=240,a3=200,Yc=class{constructor({state:t,bus:e,dispatch:n,speed:s}){Object.assign(this,{state:t,bus:e,dispatch:n,speed:s}),this.orders=new Map,this.plan=null,this._unitId=null,e.on("playingStarted",()=>this._beginTurn()),e.on("turnChanged",()=>this._beginTurn()),e.on("gameOver",()=>this.reset()),e.on("unitDied",({unit:r})=>{this.orders.get(r.player)?.members.delete(r.id)&&this._membersChanged(r.player)})}controls(){return this._unitId!=null&&this.state.getActiveUnit()?.id===this._unitId}reset(){this.orders.clear(),this.plan=null,this._unitId=null,this._changed()}begin(t){let e=this.orders.get(t),n=new Set(e?.members??this._units(t).map(s=>s.id));this.plan={player:t,spot:e?.spot??null,members:n},this._changed()}aim(t,e){!this.plan||!Be(this.state.world,t,e)||(this.plan.spot={gx:t,gy:e},this._changed())}confirm(){let{plan:t,state:e}=this;if(!t?.spot||!t.members.size||(this.plan=null,this.orders.set(t.player,{spot:t.spot,members:t.members}),this._finishIfDone(t.player)))return;let n=e.getActiveUnit();this._follows(n)&&!e.hasMoved&&!e.hasAttacked?this._carryOut(n):this._changed()}cancelPlan(){this.plan&&(this.plan=null,this._changed())}toggle(t,e){let n=this.plan?.player===t,s=(n?this.plan:this.orders.get(t))?.members;s&&(s.delete(e)||s.add(e),n?this._changed():this._membersChanged(t))}stop(t){this.orders.delete(t)&&this._changed()}_membersChanged(t){this.orders.get(t).members.size?this._finishIfDone(t)||this._changed():this.stop(t)}_changed(){this.bus.emit("rallyChanged",{})}views(){return[1,2].filter(t=>this.state.isLocalHuman(t)).filter(t=>this._current(t)).map(t=>this._view(t))}_current(t){return this.plan?.player===t?this.plan:this.orders.get(t)}_view(t){let{spot:e,members:n}=this._current(t),s=e&&this._area({spot:e,members:n}),r=this._units(t).map(a=>({id:a.id,class:a.class,name:a.name,joined:n.has(a.id),arrived:!!s&&n.has(a.id)&&s.holds(a)}));return{player:t,planning:this.plan?.player===t,started:this.orders.has(t),spot:e,tiles:s?.tiles??[],units:r}}_units(t){return this.state.getLivingUnitsForPlayer(t)}_follows(t){return!!t&&t.hp>0&&this.state.isHumanTurn()&&!!this.orders.get(t.player)?.members.has(t.id)}_beginTurn(){this._unitId=null;let t=this.state.getActiveUnit();this._follows(t)&&!this._finishIfDone(t.player)&&this._carryOut(t)}async _carryOut(t){let{player:e}=t,n=this.state.turnCount,s={...this.orders.get(e)},r=()=>this.controls()&&this.state.phase==="playing"&&this.state.turnCount===n;if(this._unitId=t.id,this._changed(),await this._beat(),!r())return;let a=this._step(t,s);a&&(await this.dispatch(Je(t,a.gx,a.gy)),this._finishIfDone(e),await this._beat(),!r())||(await this.dispatch(dn(this.state,t)),r()&&(this._unitId=null,this._changed()))}_finishIfDone(t){let e=this.orders.get(t);if(!e)return!1;let{holds:n}=this._area(e);return this._units(t).some(s=>e.members.has(s.id)&&!n(s))?!1:(this.orders.delete(t),this.bus.emit("rallyDone",{player:t}),this._changed(),!0)}_area({spot:t,members:e}){let{state:n}=this,{world:s}=n,r=ss(s,[t]),a=new Set(n.getLivingUnits().filter(u=>!e.has(u.id)).map(u=>n.tileKey(u.x,u.y))),o=[...r.keys()].filter(u=>r[u]!==1/0&&!a.has(u)).sort((u,d)=>r[u]-r[d]),l=r[o[Math.min(o.length,Math.max(1,e.size))-1]]??0,c=o.filter(u=>r[u]<=l).map(u=>({gx:u%s.w,gy:u/s.w|0}));return{field:r,tiles:c,holds:u=>{let d=r[n.tileKey(u.x,u.y)];return d<=l||d===1/0}}}_step(t,e){let{state:n}=this,{field:s,tiles:r,holds:a}=this._area(e);if(a(t))return null;let o=Qa(n,t.id),l=r.filter(f=>!o.has(n.tileKey(f.gx,f.gy))),c=no(n,t,l),h=c&&uf(c.path,Ke(t),o,n.world);if(h)return h;let u=f=>s[n.tileKey(f.gx,f.gy)],[d]=Kn(n,t).sort((f,g)=>u(f)-u(g)||f.dist-g.dist);return d&&u(d)<s[n.tileKey(t.x,t.y)]?d:null}async _beat(){let t=e=>new Promise(n=>setTimeout(n,e));for(;this.speed()<=0;)await t(a3);await t(r3/this.speed())}};var o3=Symbol.for("preact-signals");function xf(){if(Bs>1)Bs--;else{var i,t=!1;for(function(){var s=Zc;for(Zc=void 0;s!==void 0;)s.S.v===s.v&&(s.S.i=s.i),s=s.o}();so!==void 0;){var e=so;for(so=void 0,Kc++;e!==void 0;){var n=e.u;if(e.u=void 0,e.f&=-3,!(8&e.f)&&Cg(e))try{e.c()}catch(s){t||(i=s,t=!0)}e=n}}if(Kc=0,Bs--,t)throw i}}var be=void 0;function jc(i){var t=be;be=void 0;try{return i()}finally{be=t}}var Tg,so=void 0,Bs=0,Kc=0;var Eg=0,Zc=void 0,Jc=0;function Ag(i){if(be!==void 0){var t=i.n;if(t===void 0||t.t!==be)return t={i:0,S:i,p:be.s,n:void 0,t:be,e:void 0,x:void 0,r:t},be.s!==void 0&&(be.s.n=t),be.s=t,i.n=t,32&be.f&&i.S(t),t;if(t.i===-1)return t.i=0,t.n!==void 0&&(t.n.p=t.p,t.p!==void 0&&(t.p.n=t.n),t.p=be.s,t.n=void 0,be.s.n=t,be.s=t),t}}function fn(i,t){this.v=i,this.i=0,this.n=void 0,this.t=void 0,this.l=0,this.W=t?.watched,this.Z=t?.unwatched,this.name=t?.name}fn.prototype.brand=o3;fn.prototype.h=function(){return!0};fn.prototype.S=function(i){var t=this,e=this.t;e!==i&&i.e===void 0&&(i.x=e,this.t=i,e!==void 0?e.e=i:jc(function(){var n;(n=t.W)==null||n.call(t)}))};fn.prototype.U=function(i){var t=this;if(this.t!==void 0){var e=i.e,n=i.x;e!==void 0&&(e.x=n,i.e=void 0),n!==void 0&&(n.e=e,i.x=void 0),i===this.t&&(this.t=n,n===void 0&&jc(function(){var s;(s=t.Z)==null||s.call(t)}))}};fn.prototype.subscribe=function(i){var t=this;return li(function(){var e=t.value;jc(function(){return i(e)})},{name:"sub"})};fn.prototype.valueOf=function(){return this.value};fn.prototype.toString=function(){return this.value+""};fn.prototype.toJSON=function(){return this.value};fn.prototype.peek=function(){var i=this;return jc(function(){return i.value})};Object.defineProperty(fn.prototype,"value",{get:function(){var i=Ag(this);return i!==void 0&&(i.i=this.i),this.v},set:function(i){if(i!==this.v){if(Kc>100)throw new Error("Cycle detected");(function(e){Bs!==0&&Kc===0&&e.l!==Eg&&(e.l=Eg,Zc={S:e,v:e.v,i:e.i,o:Zc})})(this),this.v=i,this.i++,Jc++,Bs++;try{for(var t=this.t;t!==void 0;t=t.x)t.t.N()}finally{xf()}}}});function Rg(i,t){return new fn(i,t)}function Cg(i){for(var t=i.s;t!==void 0;t=t.n)if(t.S.i!==t.i||!t.S.h()||t.S.i!==t.i)return!0;return!1}function Pg(i){for(var t=i.s;t!==void 0;t=t.n){var e=t.S.n;if(e!==void 0&&(t.r=e),t.S.n=t,t.i=-1,t.n===void 0){i.s=t;break}}}function Ig(i){for(var t=i.s,e=void 0;t!==void 0;){var n=t.p;t.i===-1?(t.S.U(t),n!==void 0&&(n.n=t.n),t.n!==void 0&&(t.n.p=n)):e=t,t.S.n=t.r,t.r!==void 0&&(t.r=void 0),t=n}i.s=e}function Hs(i,t){fn.call(this,void 0,t),this.x=i,this.s=void 0,this.g=Jc-1,this.f=4}Hs.prototype=new fn;Hs.prototype.h=function(){if(this.f&=-3,1&this.f)return!1;if((36&this.f)==32||(this.f&=-5,this.g===Jc))return!0;if(this.g=Jc,this.f|=1,this.i>0&&!Cg(this))return this.f&=-2,!0;var i=be;try{Pg(this),be=this;var t=this.x();(16&this.f||this.v!==t||this.i===0)&&(this.v=t,this.f&=-17,this.i++)}catch(e){this.v=e,this.f|=16,this.i++}return be=i,Ig(this),this.f&=-2,!0};Hs.prototype.S=function(i){if(this.t===void 0){this.f|=36;for(var t=this.s;t!==void 0;t=t.n)t.S.S(t)}fn.prototype.S.call(this,i)};Hs.prototype.U=function(i){if(this.t!==void 0&&(fn.prototype.U.call(this,i),this.t===void 0)){this.f&=-33;for(var t=this.s;t!==void 0;t=t.n)t.S.U(t)}};Hs.prototype.N=function(){if(!(2&this.f)){this.f|=6;for(var i=this.t;i!==void 0;i=i.x)i.t.N()}};Object.defineProperty(Hs.prototype,"value",{get:function(){if(1&this.f)throw new Error("Cycle detected");var i=Ag(this);if(this.h(),i!==void 0&&(i.i=this.i),16&this.f)throw this.v;return this.v}});function Qc(i,t){return new Hs(i,t)}function Lg(i){var t=i.m;if(i.m=void 0,typeof t=="function"){Bs++;var e=be;be=void 0;try{t()}catch(n){throw i.f&=-2,i.f|=8,vf(i),n}finally{be=e,xf()}}}function vf(i){for(var t=i.s;t!==void 0;t=t.n)t.S.U(t);i.x=void 0,i.s=void 0,Lg(i)}function l3(i){if(be!==this)throw new Error("Out-of-order effect");Ig(this),be=i,this.f&=-2,8&this.f&&vf(this),xf()}function Qr(i,t){this.x=i,this.m=void 0,this.s=void 0,this.u=void 0,this.f=32,this.name=t?.name,Tg&&Tg.push(this)}Qr.prototype.c=function(){var i=this.S();try{if(8&this.f||this.x===void 0)return;var t=this.x();typeof t=="function"&&(this.m=t)}finally{i()}};Qr.prototype.S=function(){if(1&this.f)throw new Error("Cycle detected");this.f|=1,this.f&=-9,Lg(this),Pg(this),Bs++;var i=be;return be=this,l3.bind(this,i)};Qr.prototype.N=function(){2&this.f||(this.f|=2,this.u=so,so=this)};Qr.prototype.d=function(){this.f|=8,1&this.f||vf(this)};Qr.prototype.dispose=function(){this.d()};function li(i,t){var e=new Qr(i,t);try{e.c()}catch(s){throw e.d(),s}var n=e.d.bind(e);return n[Symbol.dispose]=n,n}var th=globalThis,nh=th.ShadowRoot&&(th.ShadyCSS===void 0||th.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,kg=Symbol(),Ug=new WeakMap,eh=class{constructor(t,e,n){if(this._$cssResult$=!0,n!==kg)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(nh&&t===void 0){let n=e!==void 0&&e.length===1;n&&(t=Ug.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),n&&Ug.set(e,t))}return t}toString(){return this.cssText}},Dg=i=>new eh(typeof i=="string"?i:i+"",void 0,kg);var Og=(i,t)=>{if(nh)i.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let n=document.createElement("style"),s=th.litNonce;s!==void 0&&n.setAttribute("nonce",s),n.textContent=e.cssText,i.appendChild(n)}},wf=nh?i=>i:i=>i instanceof CSSStyleSheet?(t=>{let e="";for(let n of t.cssRules)e+=n.cssText;return Dg(e)})(i):i;var{is:c3,defineProperty:h3,getOwnPropertyDescriptor:u3,getOwnPropertyNames:d3,getOwnPropertySymbols:f3,getPrototypeOf:p3}=Object,ih=globalThis,Ng=ih.trustedTypes,m3=Ng?Ng.emptyScript:"",g3=ih.reactiveElementPolyfillSupport,ro=(i,t)=>i,bf={toAttribute(i,t){switch(t){case Boolean:i=i?m3:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,t){let e=i;switch(t){case Boolean:e=i!==null;break;case Number:e=i===null?null:Number(i);break;case Object:case Array:try{e=JSON.parse(i)}catch{e=null}}return e}},Bg=(i,t)=>!c3(i,t),Fg={attribute:!0,type:String,converter:bf,reflect:!1,useDefault:!1,hasChanged:Bg};Symbol.metadata??=Symbol("metadata"),ih.litPropertyMetadata??=new WeakMap;var Ei=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=Fg){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let n=Symbol(),s=this.getPropertyDescriptor(t,n,e);s!==void 0&&h3(this.prototype,t,s)}}static getPropertyDescriptor(t,e,n){let{get:s,set:r}=u3(this.prototype,t)??{get(){return this[e]},set(a){this[e]=a}};return{get:s,set(a){let o=s?.call(this);r?.call(this,a),this.requestUpdate(t,o,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Fg}static _$Ei(){if(this.hasOwnProperty(ro("elementProperties")))return;let t=p3(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(ro("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ro("properties"))){let e=this.properties,n=[...d3(e),...f3(e)];for(let s of n)this.createProperty(s,e[s])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[n,s]of e)this.elementProperties.set(n,s)}this._$Eh=new Map;for(let[e,n]of this.elementProperties){let s=this._$Eu(e,n);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let n=new Set(t.flat(1/0).reverse());for(let s of n)e.unshift(wf(s))}else t!==void 0&&e.push(wf(t));return e}static _$Eu(t,e){let n=e.attribute;return n===!1?void 0:typeof n=="string"?n:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let n of e.keys())this.hasOwnProperty(n)&&(t.set(n,this[n]),delete this[n]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Og(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,n){this._$AK(t,n)}_$ET(t,e){let n=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,n);if(s!==void 0&&n.reflect===!0){let r=(n.converter?.toAttribute!==void 0?n.converter:bf).toAttribute(e,n.type);this._$Em=t,r==null?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(t,e){let n=this.constructor,s=n._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let r=n.getPropertyOptions(s),a=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:bf;this._$Em=s;let o=a.fromAttribute(e,r.type);this[s]=o??this._$Ej?.get(s)??o,this._$Em=null}}requestUpdate(t,e,n,s=!1,r){if(t!==void 0){let a=this.constructor;if(s===!1&&(r=this[t]),n??=a.getPropertyOptions(t),!((n.hasChanged??Bg)(r,e)||n.useDefault&&n.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(a._$Eu(t,n))))return;this.C(t,e,n)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:n,reflect:s,wrapped:r},a){n&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,a??e??this[t]),r!==!0||a!==void 0)||(this._$AL.has(t)||(this.hasUpdated||n||(e=void 0),this._$AL.set(t,e)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,r]of this._$Ep)this[s]=r;this._$Ep=void 0}let n=this.constructor.elementProperties;if(n.size>0)for(let[s,r]of n){let{wrapped:a}=r,o=this[s];a!==!0||this._$AL.has(s)||o===void 0||this.C(s,void 0,r,o)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(n=>n.hostUpdate?.()),this.update(e)):this._$EM()}catch(n){throw t=!1,this._$EM(),n}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};Ei.elementStyles=[],Ei.shadowRootOptions={mode:"open"},Ei[ro("elementProperties")]=new Map,Ei[ro("finalized")]=new Map,g3?.({ReactiveElement:Ei}),(ih.reactiveElementVersions??=[]).push("2.1.2");var Sf=globalThis,Hg=i=>i,sh=Sf.trustedTypes,zg=sh?sh.createPolicy("lit-html",{createHTML:i=>i}):void 0,Tf="$lit$",Ai=`lit$${Math.random().toFixed(9).slice(2)}$`,Ef="?"+Ai,y3=`<${Ef}>`,Gs=document,oo=()=>Gs.createComment(""),lo=i=>i===null||typeof i!="object"&&typeof i!="function",Af=Array.isArray,qg=i=>Af(i)||typeof i?.[Symbol.iterator]=="function",Mf=`[ 	
\f\r]`,ao=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Vg=/-->/g,Gg=/>/g,zs=RegExp(`>|${Mf}(?:([^\\s"'>=/]+)(${Mf}*=${Mf}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),$g=/'/g,Wg=/"/g,Yg=/^(?:script|style|textarea|title)$/i,Rf=i=>(t,...e)=>({_$litType$:i,strings:t,values:e}),k=Rf(1),Ee=Rf(2),CI=Rf(3),Zn=Symbol.for("lit-noChange"),de=Symbol.for("lit-nothing"),Xg=new WeakMap,Vs=Gs.createTreeWalker(Gs,129);function Kg(i,t){if(!Af(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return zg!==void 0?zg.createHTML(t):t}var Zg=(i,t)=>{let e=i.length-1,n=[],s,r=t===2?"<svg>":t===3?"<math>":"",a=ao;for(let o=0;o<e;o++){let l=i[o],c,h,u=-1,d=0;for(;d<l.length&&(a.lastIndex=d,h=a.exec(l),h!==null);)d=a.lastIndex,a===ao?h[1]==="!--"?a=Vg:h[1]!==void 0?a=Gg:h[2]!==void 0?(Yg.test(h[2])&&(s=RegExp("</"+h[2],"g")),a=zs):h[3]!==void 0&&(a=zs):a===zs?h[0]===">"?(a=s??ao,u=-1):h[1]===void 0?u=-2:(u=a.lastIndex-h[2].length,c=h[1],a=h[3]===void 0?zs:h[3]==='"'?Wg:$g):a===Wg||a===$g?a=zs:a===Vg||a===Gg?a=ao:(a=zs,s=void 0);let f=a===zs&&i[o+1].startsWith("/>")?" ":"";r+=a===ao?l+y3:u>=0?(n.push(c),l.slice(0,u)+Tf+l.slice(u)+Ai+f):l+Ai+(u===-2?o:f)}return[Kg(i,r+(i[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),n]},co=class i{constructor({strings:t,_$litType$:e},n){let s;this.parts=[];let r=0,a=0,o=t.length-1,l=this.parts,[c,h]=Zg(t,e);if(this.el=i.createElement(c,n),Vs.currentNode=this.el.content,e===2||e===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(s=Vs.nextNode())!==null&&l.length<o;){if(s.nodeType===1){if(s.hasAttributes())for(let u of s.getAttributeNames())if(u.endsWith(Tf)){let d=h[a++],f=s.getAttribute(u).split(Ai),g=/([.?@])?(.*)/.exec(d);l.push({type:1,index:r,name:g[2],strings:f,ctor:g[1]==="."?ah:g[1]==="?"?oh:g[1]==="@"?lh:Ws}),s.removeAttribute(u)}else u.startsWith(Ai)&&(l.push({type:6,index:r}),s.removeAttribute(u));if(Yg.test(s.tagName)){let u=s.textContent.split(Ai),d=u.length-1;if(d>0){s.textContent=sh?sh.emptyScript:"";for(let f=0;f<d;f++)s.append(u[f],oo()),Vs.nextNode(),l.push({type:2,index:++r});s.append(u[d],oo())}}}else if(s.nodeType===8)if(s.data===Ef)l.push({type:2,index:r});else{let u=-1;for(;(u=s.data.indexOf(Ai,u+1))!==-1;)l.push({type:7,index:r}),u+=Ai.length-1}r++}}static createElement(t,e){let n=Gs.createElement("template");return n.innerHTML=t,n}};function $s(i,t,e=i,n){if(t===Zn)return t;let s=n!==void 0?e._$Co?.[n]:e._$Cl,r=lo(t)?void 0:t._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),r===void 0?s=void 0:(s=new r(i),s._$AT(i,e,n)),n!==void 0?(e._$Co??=[])[n]=s:e._$Cl=s),s!==void 0&&(t=$s(i,s._$AS(i,t.values),s,n)),t}var rh=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:n}=this._$AD,s=(t?.creationScope??Gs).importNode(e,!0);Vs.currentNode=s;let r=Vs.nextNode(),a=0,o=0,l=n[0];for(;l!==void 0;){if(a===l.index){let c;l.type===2?c=new ta(r,r.nextSibling,this,t):l.type===1?c=new l.ctor(r,l.name,l.strings,this,t):l.type===6&&(c=new ch(r,this,t)),this._$AV.push(c),l=n[++o]}a!==l?.index&&(r=Vs.nextNode(),a++)}return Vs.currentNode=Gs,s}p(t){let e=0;for(let n of this._$AV)n!==void 0&&(n.strings!==void 0?(n._$AI(t,n,e),e+=n.strings.length-2):n._$AI(t[e])),e++}},ta=class i{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,n,s){this.type=2,this._$AH=de,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=n,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=$s(this,t,e),lo(t)?t===de||t==null||t===""?(this._$AH!==de&&this._$AR(),this._$AH=de):t!==this._$AH&&t!==Zn&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):qg(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==de&&lo(this._$AH)?this._$AA.nextSibling.data=t:this.T(Gs.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:n}=t,s=typeof n=="number"?this._$AC(t):(n.el===void 0&&(n.el=co.createElement(Kg(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===s)this._$AH.p(e);else{let r=new rh(s,this),a=r.u(this.options);r.p(e),this.T(a),this._$AH=r}}_$AC(t){let e=Xg.get(t.strings);return e===void 0&&Xg.set(t.strings,e=new co(t)),e}k(t){Af(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,n,s=0;for(let r of t)s===e.length?e.push(n=new i(this.O(oo()),this.O(oo()),this,this.options)):n=e[s],n._$AI(r),s++;s<e.length&&(this._$AR(n&&n._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let n=Hg(t).nextSibling;Hg(t).remove(),t=n}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},Ws=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,n,s,r){this.type=1,this._$AH=de,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=r,n.length>2||n[0]!==""||n[1]!==""?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=de}_$AI(t,e=this,n,s){let r=this.strings,a=!1;if(r===void 0)t=$s(this,t,e,0),a=!lo(t)||t!==this._$AH&&t!==Zn,a&&(this._$AH=t);else{let o=t,l,c;for(t=r[0],l=0;l<r.length-1;l++)c=$s(this,o[n+l],e,l),c===Zn&&(c=this._$AH[l]),a||=!lo(c)||c!==this._$AH[l],c===de?t=de:t!==de&&(t+=(c??"")+r[l+1]),this._$AH[l]=c}a&&!s&&this.j(t)}j(t){t===de?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},ah=class extends Ws{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===de?void 0:t}},oh=class extends Ws{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==de)}},lh=class extends Ws{constructor(t,e,n,s,r){super(t,e,n,s,r),this.type=5}_$AI(t,e=this){if((t=$s(this,t,e,0)??de)===Zn)return;let n=this._$AH,s=t===de&&n!==de||t.capture!==n.capture||t.once!==n.once||t.passive!==n.passive,r=t!==de&&(n===de||s);s&&this.element.removeEventListener(this.name,this,n),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},ch=class{constructor(t,e,n){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(t){$s(this,t)}},Jg={M:Tf,P:Ai,A:Ef,C:1,L:Zg,R:rh,D:qg,V:$s,I:ta,H:Ws,N:oh,U:lh,B:ah,F:ch},_3=Sf.litHtmlPolyfillSupport;_3?.(co,ta),(Sf.litHtmlVersions??=[]).push("3.3.3");var jg=(i,t,e)=>{let n=e?.renderBefore??t,s=n._$litPart$;if(s===void 0){let r=e?.renderBefore??null;n._$litPart$=s=new ta(t.insertBefore(oo(),r),r,void 0,e??{})}return s._$AI(i),s};var Cf=globalThis,kt=class extends Ei{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=jg(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Zn}};kt._$litElement$=!0,kt.finalized=!0,Cf.litElementHydrateSupport?.({LitElement:kt});var x3=Cf.litElementPolyfillSupport;x3?.({LitElement:kt});(Cf.litElementVersions??=[]).push("4.2.2");var Qg="tactics.story.unlocked",ty="tactics.story.difficulty",ey="tactics.story.stars";function Pf(){try{return JSON.parse(localStorage.getItem(ey)||"{}")}catch{return{}}}function ny(i,t){let e=Pf();e[i]=[...new Set([...e[i]||[],...t])];try{localStorage.setItem(ey,JSON.stringify(e))}catch{}return e}function iy(){try{let i=localStorage.getItem(ty);return Ri[i]?i:$h}catch{return $h}}function sy(i){try{localStorage.setItem(ty,i)}catch{}return i}function If(){try{let i=localStorage.getItem(Qg),t=Number(i);return!Number.isFinite(t)||t<0?0:Math.floor(t)}catch{return 0}}function v3(i){let t=Math.max(0,Math.floor(Number(i)||0)),e=If();if(t<=e)return e;try{localStorage.setItem(Qg,String(t))}catch{}return t}function ry(i){return v3((i|0)+1)}var ay="tactics.preferences",hh={volume:.6,musicVolume:.4,speed:1,chooseFacing:!1,tips:!0,seenTips:[]};function oy(){try{return{...hh,...JSON.parse(localStorage.getItem(ay)||"{}")}}catch{return{...hh}}}function ly(i){try{localStorage.setItem(ay,JSON.stringify(i))}catch{}return i}var rt=Rg(w3());function w3(){return{screen:"mode-select",phase:"draft",gameMode:"pvp",unlockedStageIndex:0,storyDifficulty:iy(),stars:Pf(),preferences:oy(),currentPlayer:1,turnCount:0,maxTurns:200,turnsLeft:null,round:1,roundsLeft:null,turnOrder:[],isHumanTurn:!0,canUndo:!1,rallies:[],rallying:!1,skipping:!1,danger:!1,banner:null,log:[],cursorText:"",selectedUnit:null,previewUnit:null,actionPreview:null,skillsOpen:!1,availableSkills:[],actionState:{attackMode:!1,skillMode:!1,choosingFacing:!1,hasMoved:!1,hasAttacked:!1},draft:null,battleStart:!1,gameOver:null,menuOpen:!1,online:null,clock:null,rotate:!1,editor:null,story:null}}function Et(i){rt.value={...rt.value,...i}}function Zt(i=kt){return class extends i{_disposeEffect=null;connectedCallback(){super.connectedCallback(),this._startEffect()}disconnectedCallback(){super.disconnectedCallback(),this._disposeEffect&&(this._disposeEffect(),this._disposeEffect=null)}_startEffect(){this._disposeEffect=li(()=>{rt.value,this.requestUpdate()})}}}var cy=i=>!!i.objectives?.win?.some(t=>t.type==="survive");function Lf(i){return i.maxPlayerUnits+(i.map.units?.length??0)}function Uf(i){return Math.ceil(i.maxTurns/Lf(i))}var hy=i=>Math.max(2,Math.round(Uf(i)*.7));function ho(i){return[{id:"clear",label:"Clear the stage"},{id:"together",label:"Bring everyone home"},{id:"healthy",label:"Finish with half your squad\u2019s health or more"},cy(i)?{id:"swift",label:"Defeat at least half of the enemies"}:{id:"swift",label:`Win in ${hy(i)} rounds or fewer`},{id:"daring",label:"Clear it on Normal or Hard"}]}function uy(i,t,e){let n=t.units.filter(a=>a.player===1),s=a=>n.reduce((o,l)=>o+Math.max(0,l[a]),0),r=t.getLivingUnitsForPlayer(2).length+e[2];return["clear",e[1]===0&&"together",s("hp")*2>=s("maxHp")&&"healthy",(cy(i)?e[2]*2>=r:t.round<=hy(i))&&"swift",t.aiDifficulty!=="easy"&&"daring"].filter(Boolean)}var dy={version:1,name:"Humble Beginnings",w:23,h:17,type:[[2,2,2,2,2,1,1,1,2,3,3,3,3,3,2,1,1,1,2,2,2,2,2],[2,2,2,2,1,1,1,1,2,3,3,3,3,3,2,1,1,1,1,2,2,2,2],[2,2,2,4,1,1,1,1,2,3,3,3,3,3,2,1,1,1,1,4,2,2,2],[2,2,2,1,1,4,4,1,1,2,7,7,7,2,1,1,4,4,1,1,2,2,2],[2,2,4,1,1,1,1,1,1,1,7,7,7,1,1,1,1,1,1,1,4,2,2],[2,4,1,1,1,1,1,1,1,4,7,7,7,2,1,1,1,1,1,1,1,4,2],[2,2,4,1,1,1,2,2,2,2,3,3,3,4,2,2,2,1,1,1,4,2,2],[2,4,4,1,1,4,1,1,2,4,3,3,3,2,2,1,1,4,1,1,4,4,2],[2,2,4,1,1,1,1,1,1,4,3,3,3,2,1,1,1,1,1,1,4,2,2],[2,4,4,1,1,1,1,1,1,2,3,3,3,4,1,1,1,1,1,1,4,4,2],[2,2,4,1,1,4,2,1,1,2,3,3,3,4,1,1,2,4,1,1,4,2,2],[2,2,2,1,1,2,4,1,1,4,3,3,3,2,1,1,4,2,1,1,2,2,2],[2,2,1,1,1,2,1,1,1,2,3,3,3,4,1,1,1,2,1,1,1,2,2],[2,1,1,1,2,2,1,1,1,4,3,3,3,2,1,1,1,2,2,1,1,1,2],[4,1,1,2,2,2,1,1,2,4,3,3,3,2,2,1,1,2,2,2,1,1,4],[2,2,1,5,5,5,5,1,2,2,3,3,3,4,2,1,6,6,6,6,1,2,2],[4,2,2,5,5,5,5,2,2,2,3,3,3,2,2,2,6,6,6,6,2,2,4]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"bandit",level:1,x:4,y:15,facing:{dx:1,dy:0}},{player:2,class:"hunter",level:1,x:5,y:15,facing:{dx:1,dy:0}},{player:2,class:"vampire",level:1,x:4,y:16,facing:{dx:1,dy:0}},{player:2,class:"amazon",level:1,x:5,y:16,facing:{dx:1,dy:0},tag:"boss"}]};var fy={version:1,name:"Marshland",w:23,h:17,type:[[2,2,2,4,1,1,1,1,1,1,1,2,4,3,0,3,3,1,1,4,2,2,2],[2,2,2,4,1,1,1,3,1,1,3,1,2,3,0,0,3,1,3,1,4,2,2],[2,2,4,1,1,3,3,1,1,3,1,3,3,1,3,0,0,0,0,1,1,4,2],[2,2,1,1,3,3,1,4,3,1,1,3,0,0,0,3,0,3,0,1,1,4,2],[4,4,1,3,3,1,1,3,0,0,0,0,0,3,0,0,0,3,0,3,1,1,4],[1,1,1,3,1,3,1,3,0,3,3,3,0,3,4,3,0,0,0,0,1,1,1],[1,1,1,0,0,0,0,0,0,3,3,3,0,0,3,3,1,1,0,0,0,1,1],[5,5,1,0,3,4,3,1,0,0,7,7,7,0,0,3,1,3,0,3,0,6,6],[5,5,3,0,3,3,1,3,1,0,7,7,7,3,3,4,3,1,0,0,3,6,6],[5,5,0,0,1,3,1,1,1,0,7,7,7,4,3,3,1,4,3,0,3,6,6],[5,5,0,3,3,3,3,1,3,0,0,3,0,3,4,3,3,3,0,0,3,6,6],[1,1,0,0,0,1,4,3,3,0,3,3,0,3,3,0,0,0,0,3,1,1,1],[1,1,1,3,0,0,3,1,1,0,0,3,0,3,0,0,3,3,0,1,3,1,4],[4,1,1,1,3,0,0,0,3,1,3,0,0,3,0,0,0,0,0,3,1,4,2],[2,4,1,1,1,3,0,0,4,3,1,3,0,0,0,1,3,4,3,3,1,4,2],[2,2,4,4,1,1,3,0,0,0,0,2,4,0,3,3,3,3,1,1,4,2,2],[2,2,2,4,1,1,1,1,1,0,3,3,2,2,3,1,1,1,1,4,2,2,2]],height:[[2,2,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,2,2],[2,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,2],[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,1,1],[2,2,0,1,0,0,0,0,0,1,2,2,2,1,0,0,0,0,0,0,1,2,2],[2,2,0,1,0,0,0,0,0,1,2,2,2,0,0,0,0,0,0,0,0,2,2],[2,2,1,1,0,0,0,0,0,1,2,2,2,0,0,0,0,0,0,0,0,2,2],[2,2,1,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,2,2],[1,1,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,1],[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[1,1,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,1,1],[2,1,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,1,2,2]],units:[{player:2,class:"witch",level:1,x:0,y:7,facing:{dx:1,dy:0}},{player:2,class:"necromancer",level:1,x:0,y:8,facing:{dx:1,dy:0}},{player:2,class:"cannibal",level:1,x:1,y:8,facing:{dx:1,dy:0}},{player:2,class:"vampire",level:1,x:0,y:9,facing:{dx:1,dy:0}}]};var py={version:1,name:"Ashen Woods",w:21,h:15,type:[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,5,1,1,1,1,1,1,1,1,1,1],[1,2,1,2,1,1,5,4,1,1,2,1,1,1,1,1,1,1,2,1,2],[2,1,1,1,2,1,1,2,5,1,1,1,5,2,1,4,2,1,1,1,4],[2,1,1,1,5,1,1,1,2,1,1,2,1,1,1,1,5,1,2,1,1],[2,1,1,1,2,1,1,2,1,2,2,2,1,1,1,2,1,1,1,2,2],[2,2,2,2,2,2,1,1,1,7,7,7,2,1,1,2,2,2,2,2,2],[2,2,2,2,2,2,1,1,1,7,7,7,1,1,1,2,2,2,2,2,2],[2,4,2,4,2,2,1,1,1,1,1,2,1,2,1,2,2,2,2,2,2],[2,1,1,2,1,1,1,4,4,1,1,1,1,1,2,1,1,2,1,2,4],[1,1,2,1,2,2,4,1,1,1,1,1,1,2,1,1,1,1,2,2,1],[1,1,2,1,2,1,2,2,4,2,1,1,1,1,1,1,1,1,2,1,1],[1,1,1,2,1,2,2,2,1,1,2,1,1,1,1,2,1,1,1,1,1],[1,1,1,1,1,1,1,1,6,6,6,6,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,6,6,6,6,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"hunter",level:1,x:4,y:4,facing:{dx:0,dy:1}},{player:2,class:"bandit",level:1,x:16,y:4,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:8,y:3,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:12,y:3,facing:{dx:0,dy:1}},{player:2,class:"alchemist",level:1,x:6,y:2,facing:{dx:0,dy:1}},{player:2,class:"berserker",level:3,x:10,y:1,facing:{dx:0,dy:1},tag:"boss"}]};var my={version:1,name:"Broken Bridge",w:19,h:15,type:[[1,1,1,1,1,1,5,1,1,1,1,1,5,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,5,1,1,1,1,1,1,1,1,1],[1,1,1,5,1,1,1,1,1,1,1,1,1,1,1,5,1,1,1],[1,1,1,1,5,1,1,1,1,1,1,1,1,1,5,1,1,1,1],[3,3,3,3,0,3,3,3,3,3,3,3,3,3,0,3,3,3,3],[3,3,3,3,0,3,3,3,3,3,3,3,3,3,0,3,3,3,3],[1,1,1,1,1,1,1,1,7,7,7,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,7,7,7,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[2,2,2,1,1,1,1,2,2,1,2,2,1,1,4,2,4,4,1],[1,1,1,2,1,1,1,1,1,1,1,2,1,1,1,1,1,1,1],[1,1,1,2,1,1,1,2,4,1,1,1,1,1,4,1,1,4,2],[1,1,1,1,4,1,4,1,2,2,1,2,1,1,1,1,2,1,1],[1,1,1,1,1,1,6,6,6,6,6,6,1,1,1,1,1,1,1],[1,1,1,1,1,1,6,6,6,6,6,6,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"lancer",level:1,x:4,y:3,facing:{dx:0,dy:1}},{player:2,class:"lancer",level:1,x:14,y:3,facing:{dx:0,dy:1}},{player:2,class:"werewolf",level:1,x:3,y:2,facing:{dx:0,dy:1}},{player:2,class:"werewolf",level:1,x:15,y:2,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:9,y:1,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:6,y:0,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:12,y:0,facing:{dx:0,dy:1}}]};var gy={version:1,name:"The Long March",w:25,h:17,type:[[1,1,1,1,1,1,1,1,1,1,5,5,5,5,5,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,5,5,5,5,5,1,1,1,1,1,1,1,1,1,1],[2,1,1,1,1,1,1,2,1,1,2,1,1,1,2,1,1,1,1,1,1,1,1,1,1],[1,2,1,1,1,1,4,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,2,2,1,1,4,1,1,1,1,1,1,2,1,1,2,1,1,2,1,1,1,1,2],[3,3,3,3,3,3,4,3,3,3,3,3,3,3,3,3,3,1,1,1,1,1,1,1,1],[1,2,1,1,1,1,2,1,1,1,1,1,1,1,1,2,1,1,1,1,2,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,2,7,7,7,1,2,2,1,2,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,2,1,1,7,7,7,1,1,1,1,4,1,1,2,2,1,1],[1,1,1,1,1,1,1,1,1,1,1,2,2,1,1,1,2,2,4,1,1,1,1,1,1],[1,1,1,2,1,1,1,1,3,3,3,3,3,3,3,3,3,3,4,3,3,3,3,3,3],[1,1,1,1,1,1,2,1,1,1,1,1,1,1,2,1,2,1,4,1,1,1,1,1,1],[1,1,1,1,1,1,2,1,1,1,1,1,1,1,1,1,1,1,1,2,1,1,1,1,1],[2,1,1,1,2,1,2,1,2,1,1,1,1,1,1,2,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,1,1],[1,1,1,1,1,1,1,1,1,1,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"ranger",level:1,x:5,y:3,facing:{dx:0,dy:1}},{player:2,class:"ranger",level:1,x:19,y:3,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:10,y:6,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:14,y:6,facing:{dx:0,dy:1}},{player:2,class:"paladin",level:1,x:12,y:2,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:8,y:2,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:16,y:2,facing:{dx:0,dy:1}}]};var yy={version:1,name:"Envoy's Road",w:23,h:15,type:[[1,1,1,1,1,1,1,1,1,5,5,5,5,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,5,5,5,5,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[2,2,2,2,2,1,1,2,1,2,1,1,1,1,1,1,1,2,2,2,2,2,2],[2,2,2,2,2,1,1,2,1,1,1,4,1,1,1,4,1,1,2,2,2,2,2],[2,2,2,2,2,1,1,1,1,1,2,2,4,1,1,1,1,1,2,2,2,2,2],[2,2,2,2,2,2,2,1,1,1,7,7,7,1,1,2,1,1,2,2,2,2,2],[2,2,2,2,2,2,1,1,4,1,7,7,7,2,1,1,1,2,2,2,2,2,2],[2,2,2,2,2,1,1,1,1,4,1,1,1,2,1,1,1,1,2,2,2,2,2],[2,2,2,2,2,2,1,1,1,2,1,1,2,1,1,1,1,4,2,2,2,2,2],[2,2,2,2,2,1,1,2,1,1,1,1,4,1,4,1,1,1,2,2,2,2,2],[2,2,2,2,2,1,1,2,1,2,1,1,1,1,1,1,1,1,2,2,2,2,2],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,1,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:1,class:"oracle",level:2,x:11,y:12,facing:{dx:0,dy:-1},tag:"envoy"},{player:2,class:"assassin",level:1,x:6,y:8,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:16,y:8,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:9,y:5,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:13,y:5,facing:{dx:0,dy:1}},{player:2,class:"lancer",level:1,x:11,y:3,facing:{dx:0,dy:1}},{player:2,class:"ninja",level:1,x:8,y:2,facing:{dx:0,dy:1}}]};var _y={version:1,name:"Warlord's Gate",w:25,h:17,type:[[1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,0,4,0,4,0,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,0,0,0,0,5,4,0,4,0,0,0,0,1,1,1,1,1,1,1],[1,1,1,1,1,1,0,0,0,4,4,4,4,4,4,4,0,0,1,1,1,1,1,1,1],[1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1],[1,1,1,1,1,1,4,4,4,4,4,0,0,0,4,4,4,4,4,1,1,1,1,1,1],[1,2,1,1,1,1,4,1,1,5,2,0,0,0,1,5,1,1,4,1,2,1,1,1,1],[1,1,1,1,1,1,4,1,1,1,0,7,7,7,2,1,1,1,4,1,1,1,1,1,1],[1,2,2,1,2,2,4,1,1,1,0,7,7,7,1,1,1,1,4,1,1,1,1,1,1],[1,1,1,1,1,1,4,1,1,1,0,0,0,0,1,2,1,1,2,2,1,1,1,1,2],[1,1,1,1,1,1,1,1,2,1,2,0,0,2,1,1,1,1,1,1,1,1,1,1,2],[1,1,1,1,1,1,2,1,1,1,0,0,0,0,1,1,1,1,1,2,1,1,1,1,1],[1,1,1,1,1,2,1,1,1,1,0,0,0,0,2,1,1,1,1,2,1,1,1,1,1],[1,2,1,1,1,2,1,1,1,1,2,0,0,0,1,2,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,2,1,2,0,0,0,1,1,2,1,2,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,2,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,1,1,2,2,2,0,0,0,2,2,2,1,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"knight",level:1,x:9,y:6,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:15,y:6,facing:{dx:0,dy:1}},{player:2,class:"lancer",level:1,x:12,y:6,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:7,y:3,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:17,y:3,facing:{dx:0,dy:1}},{player:2,class:"samurai",level:1,x:10,y:2,facing:{dx:0,dy:1}},{player:2,class:"samurai",level:1,x:14,y:2,facing:{dx:0,dy:1}},{player:2,class:"barbarian",level:3,x:12,y:1,facing:{dx:0,dy:1},tag:"boss"}]};var xy={version:1,name:"Sunken Keep",w:23,h:17,type:[[1,1,1,1,1,1,1,1,1,7,7,7,7,7,1,1,1,1,1,2,2,4,1],[1,1,1,1,1,1,1,4,2,0,0,0,0,0,2,2,1,1,1,2,4,1,1],[1,2,1,1,1,1,1,4,4,2,2,2,2,2,4,4,1,2,1,1,1,1,1],[1,1,1,1,1,2,1,2,1,1,1,0,2,1,2,1,2,1,2,1,1,2,1],[2,1,2,4,1,1,2,1,1,2,1,0,1,1,1,1,1,1,1,1,2,1,1],[4,1,1,1,1,2,1,1,3,3,3,0,3,3,3,2,2,1,1,2,1,2,1],[1,2,1,2,1,1,1,2,3,2,1,0,1,2,3,2,2,2,1,1,1,2,1],[1,1,1,2,2,2,2,2,3,1,4,0,4,2,3,1,1,2,2,2,2,1,1],[4,1,2,1,1,1,1,1,0,0,0,0,0,0,0,2,1,1,1,1,2,1,1],[1,1,1,1,2,1,1,2,3,1,4,4,4,1,3,1,1,2,1,1,1,2,1],[1,4,2,4,1,4,1,2,3,2,2,0,1,1,3,2,1,2,2,2,1,1,1],[4,4,1,1,1,1,1,1,3,3,3,0,3,3,3,1,1,1,1,2,1,1,4],[2,2,1,2,4,1,1,1,1,0,0,0,0,0,1,1,1,1,1,1,2,2,2],[1,1,1,1,1,1,1,1,1,2,2,4,4,0,2,1,1,4,2,1,1,4,4],[1,1,1,1,1,1,2,1,1,0,0,0,0,0,1,4,2,1,1,1,1,1,4],[1,1,1,1,1,1,1,1,1,6,6,6,6,6,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,6,6,6,6,6,1,1,1,1,1,1,1,1,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],units:[{player:2,class:"paladin",level:1,x:11,y:8,facing:{dx:0,dy:1}},{player:2,class:"monk",level:1,x:10,y:8,facing:{dx:0,dy:1}},{player:2,class:"monk",level:1,x:12,y:8,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:4,y:4,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:18,y:4,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:11,y:3,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:6,y:12,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:16,y:12,facing:{dx:0,dy:1}}]};var vy={version:1,name:"Final Vigil",w:21,h:17,type:[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,2,1,2,1,5,1,1,1,1,2,1,2,1,1,2],[1,4,1,1,1,1,5,1,1,4,1,1,1,1,5,2,2,1,2,1,2],[1,1,5,1,1,4,1,4,1,1,1,1,2,1,4,1,1,1,5,1,1],[1,4,1,1,1,1,1,2,1,1,1,1,1,1,1,1,2,1,1,1,1],[1,1,2,1,1,1,1,1,1,1,5,1,1,1,2,1,1,2,1,1,1],[1,1,2,1,1,1,1,4,1,7,7,7,1,1,1,1,4,1,1,1,1],[2,1,1,5,1,2,1,2,4,7,7,7,2,2,1,1,1,5,2,1,1],[1,1,1,1,1,1,1,1,1,0,0,0,1,1,1,1,1,1,1,1,1],[1,4,1,1,1,2,2,1,1,0,0,0,1,4,1,1,1,1,1,2,2],[1,1,1,1,1,1,1,0,0,4,0,4,0,0,1,1,1,1,1,1,1],[1,1,1,1,1,4,4,0,4,0,0,0,4,0,4,4,1,1,1,1,1],[1,1,1,1,1,1,1,0,2,4,4,4,2,0,1,1,1,1,1,1,1],[1,1,1,4,4,3,3,0,0,0,0,0,0,0,3,3,4,4,1,1,1],[1,1,2,4,3,3,3,6,6,6,6,6,6,6,3,3,3,2,2,1,1],[1,2,2,3,3,3,3,6,6,6,6,6,6,6,3,3,3,3,2,2,1]],height:[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,1,1,0,0,0,0,0,0,0,1,1,0,0,0,0,0],[0,0,0,0,1,0,0,1,1,1,1,1,1,1,0,0,1,0,0,0,0],[0,0,0,1,0,0,0,1,1,1,1,1,1,1,0,0,0,1,0,0,0],[0,0,1,0,0,0,0,2,2,2,2,2,2,2,0,0,0,0,1,0,0]],units:[{player:2,class:"werewolf",level:1,x:3,y:8,facing:{dx:0,dy:1}},{player:2,class:"werewolf",level:1,x:17,y:8,facing:{dx:0,dy:1}},{player:2,class:"berserker",level:1,x:10,y:6,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:6,y:3,facing:{dx:0,dy:1}},{player:2,class:"hunter",level:1,x:14,y:3,facing:{dx:0,dy:1}},{player:2,class:"ranger",level:1,x:10,y:2,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:2,y:4,facing:{dx:0,dy:1}},{player:2,class:"assassin",level:1,x:18,y:4,facing:{dx:0,dy:1}},{player:1,class:"shaman",level:2,x:10,y:12,facing:{dx:0,dy:-1},tag:"seer"}]};var wy={version:1,name:"The Iron Throne",w:27,h:19,type:[[1,4,4,4,4,4,4,4,0,0,0,0,0,0,0,0,0,0,0,4,4,4,4,4,4,1,1],[1,1,4,4,4,4,4,4,0,2,4,4,0,0,0,4,4,2,0,4,4,4,4,4,1,1,1],[1,1,1,1,4,4,4,4,0,0,4,4,0,0,0,4,4,0,0,4,4,4,1,1,1,1,1],[1,1,1,1,1,4,4,4,0,0,0,4,0,5,0,4,4,0,0,4,4,1,1,1,1,1,1],[1,1,1,1,1,1,5,4,0,0,0,2,4,4,4,2,0,0,0,4,5,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,4,1,0,4,0,0,4,0,0,4,0,0,4,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,4,1,0,4,0,0,4,0,0,5,0,0,4,2,2,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,0,0,0,0,7,7,7,0,4,0,5,2,2,2,1,1,1,1,1],[1,1,3,3,3,3,3,3,3,0,0,4,7,7,7,0,0,4,3,3,3,3,3,3,3,1,1],[1,1,1,1,1,1,1,1,2,4,4,4,0,0,0,0,0,0,1,1,1,2,1,1,1,1,2],[1,1,2,2,1,4,2,1,2,2,2,4,0,0,0,4,0,0,2,2,1,2,1,2,1,1,2],[1,4,2,1,1,1,1,1,2,2,2,2,0,4,2,2,0,2,2,1,1,2,1,1,1,1,2],[4,2,1,1,1,1,2,1,1,1,1,1,2,0,0,0,0,0,2,1,2,1,1,1,1,1,2],[2,2,2,1,4,1,2,2,1,1,2,1,0,0,0,0,0,0,1,1,1,2,1,1,1,1,1],[2,4,2,2,1,1,1,1,1,1,2,2,0,0,0,0,2,0,1,2,4,1,1,1,1,1,1],[4,4,4,4,2,2,1,2,1,1,1,1,0,0,0,0,0,0,2,4,1,1,1,1,1,2,2],[4,4,4,4,4,2,1,1,1,1,6,6,6,6,6,6,6,0,1,1,1,1,1,2,2,2,2],[4,4,4,4,2,1,1,1,1,1,6,6,6,6,6,6,6,0,1,1,1,1,1,2,2,2,2]],height:[[0,0,0,1,1,2,2,2,0,0,0,0,0,0,0,0,0,0,0,2,2,2,1,0,0,0,0],[0,0,0,0,1,2,2,2,0,0,2,2,0,0,0,2,2,0,0,2,2,1,0,0,0,0,0],[0,0,0,0,0,1,2,2,0,0,2,2,1,1,1,2,2,0,0,2,1,0,0,0,0,0,0],[0,0,0,0,0,0,1,2,0,0,0,2,2,2,2,2,2,0,0,1,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,1,0,0,0,2,2,2,2,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[2,2,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,2],[2,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,2]],units:[{player:2,class:"knight",level:1,x:8,y:8,facing:{dx:0,dy:1}},{player:2,class:"knight",level:1,x:18,y:8,facing:{dx:0,dy:1}},{player:2,class:"samurai",level:1,x:11,y:7,facing:{dx:0,dy:1}},{player:2,class:"samurai",level:1,x:15,y:7,facing:{dx:0,dy:1}},{player:2,class:"paladin",level:1,x:13,y:6,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:6,y:4,facing:{dx:0,dy:1}},{player:2,class:"mage",level:1,x:20,y:4,facing:{dx:0,dy:1}},{player:2,class:"ranger",level:1,x:9,y:2,facing:{dx:0,dy:1}},{player:2,class:"ranger",level:1,x:17,y:2,facing:{dx:0,dy:1}},{player:2,class:"necromancer",level:3,x:13,y:3,facing:{dx:0,dy:1},tag:"boss"}]};function uh(i){let t=[...He];if(i?.allow?.length){let e=new Set(i.allow);t=t.filter(n=>e.has(n))}if(i?.ban?.length){let e=new Set(i.ban);t=t.filter(n=>!e.has(n))}return new Set(t)}function Xs(i){return Hn.find(t=>t.id===i)||null}function dh(i){return Hn.findIndex(t=>t.id===i)}function by(i,t=0){let e=[];for(let n of i?.win||[])if(n.type==="eliminate")e.push("Defeat all enemies");else if(n.type==="boss")e.push("Defeat the boss");else if(n.type==="survive")e.push(t?`Survive about ${Math.ceil(n.turns/t)} rounds`:"Survive until time runs out");else if(n.type==="hold")e.push("Hold the center when time runs out, or defeat all enemies");else if(n.type==="reach")if(n.unitTag)e.push(`Escort ${n.unitTag} to the objective`);else if(n.target==="enemyBase")e.push("Reach the enemy base");else{let s=(n.tiles||[]).length;e.push(`Reach the objective (${s} tile${s===1?"":"s"})`)}for(let n of i?.lose||[])n.type==="protect"&&e.push(`Keep ${n.tag||"VIP"} alive`);return e.length===0&&e.push("Defeat all enemies"),e}var Hn=[{id:"river-walk",name:"River Walk",description:"Draft a small squad and hold the only crossing against the bandits of the western camp.",map:dy,maxPlayerUnits:4,classPool:{allow:["knight","mage","monk","hunter","lancer","assassin","ranger","paladin"]},maxTurns:90,objectives:{win:[{type:"hold"}],lose:[]}},{id:"marsh-land",name:"Marsh Land",description:"Push through the wetlands and seize the enemy base before your squad falls.",map:fy,maxPlayerUnits:3,classPool:{allow:["witch","shaman","necromancer","alchemist","ghoul","vampire","cannibal","berserker"]},maxTurns:80,objectives:{win:[{type:"reach",target:"enemyBase"}],lose:[]}},{id:"ashen-woods",name:"Ashen Woods",description:"A bandit warlord hides in the burnt forest. Cut through the trees and take his head.",map:py,maxPlayerUnits:5,classPool:{allow:["knight","monk","lancer","hunter","assassin","samurai","werewolf","ranger"]},maxTurns:72,objectives:{win:[{type:"boss",tag:"boss"}],lose:[]}},{id:"broken-bridge",name:"Broken Bridge",description:"Two bridges are all that hold the river. Dig in and hold out until the assault breaks.",map:my,maxPlayerUnits:4,classPool:{allow:["knight","paladin","monk","blacksmith","mage","ranger","hunter","amazon"]},maxTurns:60,objectives:{win:[{type:"survive",turns:60}],lose:[]}},{id:"the-long-march",name:"The Long March",description:"Fight across the flooded lowlands and seize the enemy base at the far end.",map:gy,maxPlayerUnits:4,classPool:{ban:["barbarian","necromancer","vampire","cannibal","ghoul"]},maxTurns:60,objectives:{win:[{type:"reach",target:"enemyBase"}],lose:[]}},{id:"envoys-road",name:"Envoy's Road",description:"Guide the envoy up the ambushed road to the enemy base. If she falls, all is lost.",map:yy,maxPlayerUnits:3,classPool:{allow:["knight","paladin","monk","lancer","samurai","werewolf","berserker","amazon"]},maxTurns:50,objectives:{win:[{type:"reach",target:"enemyBase",unitTag:"envoy"}],lose:[{type:"protect",tag:"envoy"}]}},{id:"warlords-gate",name:"Warlord's Gate",description:"Storm the fortress. Slay the warlord and hold the ground before his gate.",map:_y,maxPlayerUnits:7,classPool:{allow:["knight","mage","monk","lancer","hunter","assassin","paladin","samurai","ranger","ninja"]},maxTurns:105,objectives:{win:[{type:"boss",tag:"boss"},{type:"hold"}],lose:[]}},{id:"sunken-keep",name:"Sunken Keep",description:"A moat rings the shrine. Break the garrison and hold the central dais.",map:xy,maxPlayerUnits:4,classPool:{allow:["mage","witch","shaman","oracle","exorcist","alchemist","ranger","hunter","assassin","ninja"]},maxTurns:65,objectives:{win:[{type:"reach",tiles:[{x:9,y:0},{x:10,y:0},{x:11,y:0},{x:12,y:0},{x:13,y:0}]}],lose:[]}},{id:"final-vigil",name:"Final Vigil",description:"The seer must complete her rite. Hold the redoubt until it is done and keep her alive.",map:vy,maxPlayerUnits:4,classPool:{allow:["knight","paladin","monk","blacksmith","berserker","barbarian","samurai","amazon","lancer"]},maxTurns:80,objectives:{win:[{type:"survive",turns:80}],lose:[{type:"protect",tag:"seer"}]}},{id:"iron-throne",name:"The Iron Throne",description:"The last army guards the necromancer king. Destroy them all and end his reign.",map:wy,maxPlayerUnits:8,classPool:{},maxTurns:182,objectives:{win:[{type:"eliminate"},{type:"boss",tag:"boss"}],lose:[]}}];var fh=class{constructor(t){this.byUnit=new Map,this.fallen={1:0,2:0},t.on("playingStarted",()=>{this.byUnit.clear(),this.fallen={1:0,2:0}}),t.on("unitDamaged",({attacker:e,victim:n,amount:s})=>{e&&e.player!==n.player&&(this._of(e).damage+=s)}),t.on("unitHealed",({healer:e,amount:n})=>{e&&(this._of(e).healing+=n)}),t.on("unitDied",({unit:e,killer:n})=>{this.fallen[e.player]+=1,n&&n.player!==e.player&&(this._of(n).kills+=1)})}_of(t){return this.byUnit.has(t.id)||this.byUnit.set(t.id,{damage:0,kills:0,healing:0}),this.byUnit.get(t.id)}for(t){return this.byUnit.get(t.id)??{damage:0,kills:0,healing:0}}best(t){let e=s=>{let r=this.for(s);return r.damage+r.healing+r.kills*10},n=[...t].sort((s,r)=>e(r)-e(s))[0];return n&&e(n)>0?n:null}};var L3=6,U3=.25;function My(i,t,e){let n=new fh(t),s=()=>i.isHumanTurn()&&!e.controls(),r=()=>i.phase==="playing"?i.getActiveUnit():null,a=y=>y?Rn(i,y).map((p,m)=>({index:m,name:p.name,cost:p.cost||0,hpCost:p.hpCost||0,allIn:!!p.allIn,deadly:!!p.allIn||p.hpCost>=y.hp,paidBy:p.lender?.name??null,forPossessed:!!p.possessed&&!p.lender,level:p.level||1,range:p.range||0,description:p.description||"",disabled:!!p.disabled,locked:(p.lender??y).level<(p.level||1),target:p.target})):[],o=()=>{let{initiativeOrder:y,currentTurnIndex:p}=i,m=i.getActiveUnit();return[...y.slice(p),...y.slice(0,p)].map(x=>i.getUnitById(x)).filter(ei).map(x=>({id:x.id,class:x.class,name:x.name,player:x.player,level:x.level,active:x===m,low:x.hp<=x.maxHp*U3}))},l=()=>{let y=r(),p=i.phase==="playing";Et({phase:i.phase,gameMode:i.gameMode,currentPlayer:i.currentPlayer,turnCount:i.turnCount,maxTurns:i.settings.maxTurns,turnsLeft:p?i.settings.maxTurns-i.turnCount:null,round:i.round,roundsLeft:p?i.roundsLeft():null,turnOrder:p?o():[],isHumanTurn:p&&s(),canUndo:p&&s()&&!!i.lastMove,rallies:p?e.views():[],rallying:p&&e.controls(),selectedUnit:fa(y),availableSkills:a(y),story:i.story&&{stageId:i.story.stageId,stageIndex:i.story.stageIndex,name:Xs(i.story.stageId)?.name,objectives:e0(i)},actionState:{attackMode:!1,skillMode:!1,choosingFacing:!1,targets:0,hasMoved:i.hasMoved,hasAttacked:i.hasAttacked}})},c=()=>{let y=i.draft;if(!y){Et({draft:null});return}let p=Cn(i),m=x=>i.units.filter(_=>_.player===x).map(_=>_.class);Et({phase:"draft",gameMode:i.gameMode,currentPlayer:p,draft:{player:p,pickCount:Vo(i),pendingClassKey:y.pendingClassKey||null,availableClasses:y.availableClasses?Array.from(y.availableClasses):[],teams:{1:m(1),2:m(2)},drafts:{1:y.order.includes(1),2:y.order.includes(2)},yours:{1:i.isLocalHuman(1),2:i.isLocalHuman(2)},picksPerPlayer:i.settings.draftPicksPerPlayer,isHumanTurn:i.isLocalHuman(p)}})};for(let y of["playingStarted","turnChanged","afterEndTurn","actionResolved","initiativeChanged","unitDied","unitDowned","unitTransformed","controlPassed","rallyChanged"])t.on(y,l);t.on("unitMoved",()=>{i.story&&l()}),t.on("unitStatsChanged",({unit:y})=>{let p=r();y===p?Et({selectedUnit:fa(p),availableSkills:a(p)}):y.id===rt.value.previewUnit?.id&&h(y)}),t.on("selectionChanged",({unit:y,mode:p,targets:m})=>{Et({selectedUnit:fa(y||r()),availableSkills:a(y||r()),skillsOpen:!1,actionState:{...rt.value.actionState,attackMode:p==="attack",skillMode:p==="skill",choosingFacing:p==="facing",targets:m??0}})});let h=y=>Et({previewUnit:y&&{...fa(y),skills:a(y)}});t.on("previewUnit",({unit:y})=>{(y?.id??null)!==(rt.value.previewUnit?.id??null)&&h(y)});for(let y of["unitDied","unitDowned"])t.on(y,({unit:p})=>{p.id===rt.value.previewUnit?.id&&h(null)});t.on("actionPreview",({preview:y})=>Et({actionPreview:y}));let u=null,d=()=>{let y=s()?i.currentPlayer:0;if(y&&y!==u){let p=i.gameMode==="pvp"?`Player ${y}\u2019s turn`:"Your turn";Et({banner:{text:p,player:i.currentPlayer,id:i.turnCount}})}u=y};t.on("playingStarted",()=>{u=null,d()}),t.on("turnChanged",d),t.on("rallyDone",({player:y})=>{Et({banner:{text:"Everyone has gathered",player:y,id:`rally-${i.turnCount}`}}),f("Everyone in the rally has gathered.")}),t.on("timeUp",({player:y,missed:p})=>{let m=i.isLocalHuman(y),x=p?`Time\u2019s up: missed ${p} of ${Eo}`:"Time\u2019s up";m&&Et({banner:{text:x,player:y,id:`time up, ${i.turnId()}`}}),f(m?`${x}.`:"Your opponent ran out of time.")});let f=y=>Et({log:[...rt.value.log,{id:performance.now()+Math.random(),text:y}].slice(-L3)});t.on("turnChanged",({unit:y})=>{if(!y)return;let p=i.isHumanTurn()?e.controls()?"Rally":"Your turn":"Enemy turn";f(`Round ${i.round}. ${p}: ${y.name}, ${y.hp} of ${y.maxHp} HP.`)}),t.on("unitDamaged",({victim:y,amount:p})=>f(`${y.name} takes ${p} damage. ${y.hp} HP left.`)),t.on("unitHealed",({target:y,amount:p})=>{p>0&&f(`${y.name} recovers ${p} HP.`)}),t.on("unitDied",({unit:y})=>f(`${y.name} is defeated.`)),t.on("unitDowned",({unit:y})=>f(`${y.name} is down, but will get up again.`)),t.on("controlPassed",({unit:y})=>f(`${y.name} acts now.`)),t.on("levelUp",({unit:y})=>f(`${y.name} reaches level ${y.level}.`)),t.on("floatingText",({kind:y,gx:p,gy:m})=>{let x=y==="miss"&&i.getUnitAtTile(p,m);x&&f(`The attack misses ${x.name}.`)}),t.on("draftStarted",()=>{Et({banner:null,log:[],skipping:!1,danger:!1,actionPreview:null,previewUnit:null}),c()}),t.on("draftPickChosen",c),t.on("draftTurnChanged",c),t.on("unitPlaced",c),t.on("draftComplete",()=>Et({draft:null}));let g=y=>({id:y.id,class:y.class,name:y.name,level:y.level,player:y.player,hp:Math.max(0,y.hp),maxHp:y.maxHp,...n.for(y)});t.on("gameOver",({winner:y,title:p,classRecord:m,outcome:x,stageId:_})=>{let{units:M}=i,C=n.best(y!=null?M.filter(W=>W.player===y):M),E=null,A=null;if(_){let W=Xs(_),v=rt.value.stars[_]||[],S=x==="win"?uy(W,i,n.fallen):[],H=S.length?ny(_,S):rt.value.stars;if(Et({stars:H}),A={stageId:_,kept:H[_]||[],fresh:S.filter(Z=>!v.includes(Z))},x==="win"){let Z=dh(_);ry(Z),E=Hn[Z+1]?Z+1:null}}f(p||"The battle is over."),Et({phase:"gameover",actionPreview:null,previewUnit:null,banner:null,skipping:!1,gameOver:{winner:y,title:p||(y?`Player ${y} wins!`:"Draw"),rounds:i.round,best:C&&g(C),teams:[1,2].map(W=>({player:W,units:M.filter(v=>v.player===W).map(g)})),stars:A,classRecord:m||null,outcome:x||null,stageId:_||null,nextStageIndex:E}})})}var $={startMatch:i=>{},toModeSelect:()=>{},openStorySelect:()=>{},setStoryDifficulty:i=>{},startStage:i=>{},retryStage:()=>{},nextStage:()=>{},draftPick:i=>{},attack:()=>{},skill:i=>{},openSkills:()=>{},confirmAction:()=>{},undoMove:()=>{},endTurn:()=>{},confirmFacing:()=>{},cancel:()=>{},planRally:()=>{},startRally:()=>{},toggleRallyUnit:(i,t)=>{},stopRally:i=>{},toggleDanger:()=>{},followUnit:(i,t)=>{},previewDamage:(i,t)=>{},openMenu:()=>{},closeMenu:()=>{},restart:()=>{},quit:()=>{},setPreference:(i,t)=>{},toggleMusic:()=>{},cycleSpeed:()=>{},skipTurn:()=>{},playSound:i=>{},onlineStart:i=>{},onlineHost:i=>{},onlineHostConnect:i=>{},onlineJoin:(i,t)=>{},onlineCancel:()=>{},openEditor:()=>{},closeEditor:()=>{},editorSetTool:i=>{},editorSetTileType:i=>{},editorSetHeight:i=>{},editorSetUnitPlayer:i=>{},editorSetUnitClass:i=>{},editorSetUnitLevel:i=>{},editorSetUnitFacing:i=>{},editorSetName:i=>{},editorResize:(i,t)=>{},editorNew:()=>{},editorSave:()=>{},editorLoad:i=>{},editorError:i=>{}};var Sy={paladin:.6,knight:.596,exorcist:.595,gladiator:.578,blacksmith:.565,berserker:.557,werewolf:.543,samurai:.525,oracle:.52,ninja:.517,mage:.505,demon:.5,lancer:.499,vampire:.497,bandit:.496,assassin:.488,ranger:.487,witch:.483,shaman:.477,hunter:.475,monk:.471,ghoul:.469,cannibal:.468,fallen:.464,alchemist:.462,barbarian:.451,amazon:.442,druid:.429,treant:.42,necromancer:.419};var Ty=[{value:"auto",label:"Match difficulty"},{value:"strongest",label:"Strongest (best win rates)"},{value:"balanced",label:"Balanced (lineup mix)"},{value:"tanky",label:"Tanky (HP + VIT)"},{value:"aggressive",label:"Aggressive (STR + AGI)"},{value:"scout",label:"Scout (high AGI)"},{value:"ranged",label:"Ranged (DEX + range)"},{value:"caster",label:"Caster (INT + MP)"},{value:"random",label:"Random"},{value:"custom",label:"Custom order"}];function fo(i){let t=e=>Sy[e]??.5;return[...i].sort((e,n)=>t(n)-t(e))}var Ey=fo(He),kf={tanky:["hp","vit"],aggressive:["str","agi"],scout:["agi","dex"],ranged:["range","dex"],caster:["int","mp"]},uo={tank:2,melee:2,support:1,ranged:1,caster:1},ea={tank:{name:"Tank",hint:"Tough front line"},melee:{name:"Fighter",hint:"Fast, hard-hitting at close range"},support:{name:"Support",hint:"Heals and strengthens allies"},ranged:{name:"Ranged",hint:"Attacks from a distance"},caster:{name:"Caster",hint:"Powerful skills, fragile body"}};function Ay(i){let t=Math.max(1,i),e=Object.keys(uo),n=e.reduce((l,c)=>l+(uo[c]??0),0),s={},r=0;for(let l of e){let c=Math.floor(t*(uo[l]??0)/n);s[l]=c,r+=c}let a=t-r,o=[...e].sort((l,c)=>s[l]!==s[c]?s[l]-s[c]:(uo[c]??0)-(uo[l]??0));for(let l=0;a>0&&l<o.length;l++)s[o[l]]++,a--;return s}var k3={attack:Ee`<path d="M5 19l3-3M6.5 14.5l3 3M9 15 19 5V4h-1L8 14z"/>`,skill:Ee`<path d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>`,rally:Ee`<path d="M6 21V3.5M6 4.5h12l-3.2 4 3.2 4H6"/>`,goals:Ee`<path d="m4 6.8 1.7 1.7L9 5.2M12.5 7H20M4 13.8l1.7 1.7L9 12.2M12.5 14H20M12.5 19.5H17"/>`,check:Ee`<path d="m5 12.5 4.5 4.5L19 7.5"/>`,end:Ee`<path d="M7 4h10M7 20h10M8 4c0 5 8 5 8 8s-8 3-8 8M16 4c0 5-8 5-8 8s8 3 8 8"/>`,undo:Ee`<path d="M8 5 4 9l4 4M4 9h9.5a5 5 0 0 1 0 10H11"/>`,danger:Ee`<path d="M12 4 21 20H3zM12 10v4.5M12 17.2v.3"/>`,menu:Ee`<path d="M5 7h14M5 12h14M5 17h14"/>`,skip:Ee`<path d="m5 6 7 6-7 6zM12 6l7 6-7 6z"/>`,lock:Ee`<path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>`,star:Ee`<path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8z"/>`,tank:Ee`<path d="m12 3 7 2.6v5.6c0 4.4-3 7.8-7 9.8-4-2-7-5.4-7-9.8V5.6z"/>`,melee:Ee`<path d="M5 19l3-3M6.5 14.5l3 3M9 15 19 5V4h-1L8 14z"/>`,support:Ee`<path d="M12 5v14M5 12h14"/>`,ranged:Ee`<path d="M6 4c8 1 13 6 14 14M6 4l14 14M4 20 15 9M4 16v4h4"/>`,caster:Ee`<path d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>`,story:Ee`<path d="M5 5.5c3-1 5-1 7 .5 2-1.5 4-1.5 7-.5V19c-3-1-5-1-7 .5-2-1.5-4-1.5-7-.5zM12 6v13.5"/>`,pvp:Ee`<path d="M4 4l11 11M4 4v3l9 9M20 4 9 15M20 4v3l-9 9M6 14l4 4M18 14l-4 4M4 20l3-3M20 20l-3-3"/>`,pvcpu:Ee`<path d="m12 3 7 2.6v5.6c0 4.4-3 7.8-7 9.8-4-2-7-5.4-7-9.8V5.6zM9 11l2.2 2.2L15.5 9"/>`,cvcpu:Ee`<path d="M2.5 12C5 7.5 8.3 5.5 12 5.5s7 2 9.5 6.5c-2.5 4.5-5.8 6.5-9.5 6.5S5 16.5 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>`,online:Ee`<path d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17"/>`};function ge(i,t=""){return k`<svg class="icon ${t}" viewBox="0 0 24 24" aria-hidden="true">${k3[i]}</svg>`}var Ry=[{id:"story",title:"Story",desc:"Ten stages with their own maps and goals.",start:"Open the story map"},{id:"pvcpu",title:"Player vs CPU",desc:"Draft an army and fight the computer.",start:"Start battle"},{id:"pvp",title:"Player vs Player",desc:"Two players on this device.",start:"Start battle"},{id:"online",title:"Online match",desc:"Play a friend over the internet.",start:"Connect"},{id:"cvcpu",title:"CPU vs CPU",desc:"Watch two armies fight.",start:"Start watching"}],D3=[{value:"long",label:"Normal"},{value:"short",label:"Small"}],Df=class extends Zt(kt){createRenderRoot(){return this}constructor(){super(),this.mode="story",this.form={mapMode:"long",numUnits:oe.draftPicksPerPlayer,aiDifficulty:jn,aiDraftPreference:"auto",numGames:1,moveDurationMs:oe.moveDurationMs,gridW:oe.gridW,gridH:oe.gridH,centerPlazaRadius:oe.centerPlazaRadius,maxTurns:oe.maxTurns}}_setMode(t){this.mode=t,this.requestUpdate()}_upd(t,e){this.form={...this.form,[t]:e},t==="numUnits"&&(this.form.maxTurns=ca(e)),this.requestUpdate()}_play(){if(this.mode==="story"){$.openStorySelect();return}let t={mode:this.mode,...this.form};this.mode==="online"?$.onlineStart(t):$.startMatch(t)}_number(t,e,{min:n=1,max:s=999,step:r=1}={}){return k`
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
      ${t?"":this._segments("mapMode","Map size",D3)}
      ${t?this._segments("aiDifficulty","AI difficulty",Co):""}
      ${this._number("numUnits","Units per army",{max:12})}
      ${t?this._select("aiDraftPreference","How the AI drafts",Ty):""}
      ${this.mode==="cvcpu"?this._number("numGames","Matches to play"):""}
      ${ha?k`
        <details>
          <summary>Developer settings</summary>
          ${this._number("moveDurationMs","Walk time per tile (ms)",{min:0,max:5e3,step:50})}
          ${this._number("gridW","Grid width",{min:5,max:50})}
          ${this._number("gridH","Grid height",{min:5,max:50})}
          ${this._number("centerPlazaRadius","Center size",{min:.1,max:.9,step:.01})}
          ${this._number("maxTurns","Unit turns before time runs out",{min:10})}
        </details>`:""}`}render(){if(rt.value.screen!=="mode-select")return k``;let t=Ry.find(e=>e.id===this.mode);return k`
      <main id="mode-select">
        <h1 class="title">Tactics</h1>
        <div class="mode-body">
          <ul class="mode-list" aria-label="Game mode">
            ${Ry.map(e=>k`
              <li><button type="button" class="panel mode-card ${e.id===this.mode?"on":""}" aria-pressed=${e.id===this.mode}
                @click=${()=>this._setMode(e.id)}>
                ${ge(e.id)}<span><strong>${e.title}</strong><small>${e.desc}</small></span>
              </button></li>`)}
          </ul>
          <section class="panel mode-setup" aria-label="${t.title} setup">
            <h2 class="title">${t.title}</h2>
            <div class="mode-fields">${this._settings()}</div>
            <button type="button" class="btn btn-gold mode-start" @click=${()=>this._play()}>${t.start}</button>
          </section>
        </div>
        <footer>
          <button type="button" class="link-btn" @click=${()=>$.openEditor()}>Open the map maker</button>
          <button type="button" class="link-btn" @click=${()=>$.toggleMusic()}>
            Turn music ${rt.value.preferences.musicVolume>0?"off":"on"}</button>
          <a href=${ai("sprites/CREDITS.txt")} target="_blank" rel="noopener">Sprite art by the Liberated Pixel Cup artists</a>
        </footer>
      </main>`}};customElements.define("mode-select-screen",Df);var ph={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},na=i=>(...t)=>({_$litDirective$:i,values:t}),rs=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,n){this._$Ct=t,this._$AM=e,this._$Ci=n}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var{I:O3}=Jg,Cy=i=>i;var Py=()=>document.createComment(""),ia=(i,t,e)=>{let n=i._$AA.parentNode,s=t===void 0?i._$AB:t._$AA;if(e===void 0){let r=n.insertBefore(Py(),s),a=n.insertBefore(Py(),s);e=new O3(r,a,i,i.options)}else{let r=e._$AB.nextSibling,a=e._$AM,o=a!==i;if(o){let l;e._$AQ?.(i),e._$AM=i,e._$AP!==void 0&&(l=i._$AU)!==a._$AU&&e._$AP(l)}if(r!==s||o){let l=e._$AA;for(;l!==r;){let c=Cy(l).nextSibling;Cy(n).insertBefore(l,s),l=c}}}return e},as=(i,t,e=i)=>(i._$AI(t,e),i),N3={},mh=(i,t=N3)=>i._$AH=t,Iy=i=>i._$AH,gh=i=>{i._$AR(),i._$AA.remove()};var En=na(class extends rs{constructor(){super(...arguments),this.key=de}render(i,t){return this.key=i,t}update(i,[t,e]){return t!==this.key&&(mh(i),this.key=t),e}});var Ly=(i,t,e)=>{let n=new Map;for(let s=t;s<=e;s++)n.set(i[s],s);return n},yh=na(class extends rs{constructor(i){if(super(i),i.type!==ph.CHILD)throw Error("repeat() can only be used in text expressions")}dt(i,t,e){let n;e===void 0?e=t:t!==void 0&&(n=t);let s=[],r=[],a=0;for(let o of i)s[a]=n?n(o,a):a,r[a]=e(o,a),a++;return{values:r,keys:s}}render(i,t,e){return this.dt(i,t,e).values}update(i,[t,e,n]){let s=Iy(i),{values:r,keys:a}=this.dt(t,e,n);if(!Array.isArray(s))return this.ut=a,r;let o=this.ut??=[],l=[],c,h,u=0,d=s.length-1,f=0,g=r.length-1;for(;u<=d&&f<=g;)if(s[u]===null)u++;else if(s[d]===null)d--;else if(o[u]===a[f])l[f]=as(s[u],r[f]),u++,f++;else if(o[d]===a[g])l[g]=as(s[d],r[g]),d--,g--;else if(o[u]===a[g])l[g]=as(s[u],r[g]),ia(i,l[g+1],s[u]),u++,g--;else if(o[d]===a[f])l[f]=as(s[d],r[f]),ia(i,s[u],s[d]),d--,f++;else if(c===void 0&&(c=Ly(a,f,g),h=Ly(o,u,d)),c.has(o[u]))if(c.has(o[d])){let y=h.get(a[f]),p=y!==void 0?s[y]:null;if(p===null){let m=ia(i,s[u]);as(m,r[f]),l[f]=m}else l[f]=as(p,r[f]),ia(i,s[u],p),s[y]=null;f++}else gh(s[d]),d--;else gh(s[u]),u++;for(;f<=g;){let y=ia(i,l[g+1]);as(y,r[f]),l[f++]=y}for(;u<=d;){let y=s[u++];y!==null&&gh(y)}return this.ut=a,mh(i,l),Zn}});function _h(i){return i?.objectives?.length?i.objectives:[{text:"Defeat every enemy"},{text:"Or hold the center when the rounds run out"}]}var Uy=window.matchMedia("(prefers-reduced-motion: reduce)"),xh="cubic-bezier(0.2, 1.35, 0.4, 1)",F3="cubic-bezier(0.2, 0.8, 0.3, 1)";function qs(i,t,e){return!i||Uy.matches?null:i.animate(t,{duration:200,easing:F3,...e})}function os(i,t={opacity:0,scale:.97}){if(!i||Uy.matches)return;let{left:e,top:n,width:s}=i.getBoundingClientRect(),r=i.cloneNode(!0);r.removeAttribute("id"),r.setAttribute("aria-hidden","true"),r.inert=!0,Object.assign(r.style,{position:"fixed",inset:"auto",left:`${e}px`,top:`${n}px`,width:`${s}px`,margin:0,transform:"none",animation:"none",pointerEvents:"none"}),document.querySelector("app-root").appendChild(r),r.animate(t,{duration:130,easing:"ease-in",fill:"forwards"}).finished.finally(()=>r.remove())}function ky(i,t){let e=new Map([...i()].map(n=>[t(n),n.getBoundingClientRect()]));return()=>{for(let n of i()){let s=e.get(t(n)),r=n.getBoundingClientRect();if(!r.width)continue;if(!s?.width){qs(n,[{opacity:0,scale:.6},{}],{duration:240,easing:xh});continue}let a=s.left-r.left,o=s.top-r.top;Math.abs(a)+Math.abs(o)<1||qs(n,[{transformOrigin:"0 0",transform:`translate(${a}px, ${o}px) scale(${s.width/r.width})`},{transformOrigin:"0 0",transform:"none"}],{duration:340,easing:xh})}}}var Dy={knight:[.55,.26,.37],mage:[.51,.26,.33],monk:[.51,.28,.4],ghoul:[.49,.3,.41],lancer:[.52,.27,.34],hunter:[.47,.25,.36],assassin:[.5,.28,.46],berserker:[.5,.25,.36],witch:[.51,.28,.38],ninja:[.48,.28,.4],samurai:[.51,.28,.42],werewolf:[.5,.28,.4],paladin:[.54,.21,.4],exorcist:[.5,.28,.37],bandit:[.52,.22,.42],ranger:[.5,.24,.35],blacksmith:[.5,.24,.42],alchemist:[.51,.24,.34],vampire:[.52,.29,.34],necromancer:[.51,.24,.38],barbarian:[.5,.29,.4],cannibal:[.5,.35,.48],shaman:[.5,.28,.4],oracle:[.51,.2,.37],amazon:[.51,.3,.37],gladiator:[.5,.28,.4],druid:[.5,.29,.42],demon:[.49,.37,.39],fallen:[.49,.31,.35],treant:[.51,.49,.52]};var B3=i=>{i.target.style.visibility="hidden"},H3=i=>{i.target.style.visibility=""};function Ye(i,t=""){let e=Dy[i],n=e?`--cx:${e[0]};--cy:${e[1]};--head:${e[2]}`:de,s=(ie[i]?.name||"").charAt(0);return k`
    <span class="class-portrait ${t}" data-initial=${s}>
      ${i?k`<img class=${e?"framed":""} style=${n} src=${ai(`portraits/${i}.webp`)}
        alt="" @error=${B3} @load=${H3} />`:""}
    </span>`}function Oy({player:i,units:t}){let e=n=>n.arrived?", arrived":"";return k`
    <div class="rally-units" role="group" aria-label="Units in the rally">
      ${t.map(n=>k`
        <button type="button" class="rally-unit player-${i} ${n.arrived?"arrived":""}" aria-pressed=${n.joined}
          aria-label="${n.name}${e(n)}" title=${n.name} @click=${()=>$.toggleRallyUnit(i,n.id)}>
          ${Ye(n.class)}<span class="rally-check">${ge("check")}</span>
        </button>`)}
    </div>`}var Nf=i=>i.units.filter(t=>t.joined).length,z3=i=>i===1?"1 unit":`${i} units`;function Ny(i){let t=Nf(i),e=t?i.spot?`${z3(t)} will gather at the flag.`:"Now pick a spot on the board.":"Choose at least one unit.";return k`
    <section class="panel rally-plan" aria-label="Plan a rally">
      <p>Choose who joins. <strong role="status">${e}</strong></p>
      ${Oy(i)}
    </section>`}function Fy(i){return k`
    <button type="button" class="btn action" @click=${()=>$.cancel()}>Cancel</button>
    <button type="button" class="btn btn-gold action" ?disabled=${!i.spot||!Nf(i)} @click=${()=>$.startRally()}>
      ${ge("rally")}<span>${i.started?"Update":"Start"}<span class="wide"> rally</span></span>
    </button>`}function By(i,t,e){let n=i.units.filter(r=>r.arrived).length,s=Nf(i);return k`
    <section class="panel rally-status" aria-label="Rally">
      <header>
        <h2 class="title">Rally <small>${n} of ${s} arrived</small></h2>
        <button type="button" class="rally-toggle" aria-expanded=${t} aria-label="Rally, ${n} of ${s} arrived. Units" @click=${e}>
          ${ge("rally")}${n}/${s}
        </button>
        <button type="button" class="btn" @click=${()=>$.stopRally(i.player)}>Stop</button>
      </header>
      <div class="rally-more ${t?"open":""}">
        ${Oy(i)}
        <p>Changes apply from each unit’s next turn.</p>
      </div>
    </section>`}function sa(i,t,e,n){return k`
    <span class="meter-label">${i}</span>
    <span class="meter meter-${t}"><i style="transform:scaleX(${n?Math.max(0,e)/n:0})"></i></span>
    <span class="meter-value">${En(e,k`<b class="bump">${e}</b>`)}/${n}</span>`}function vh(i){let t=n=>({name:s,detail:r})=>k`<li class="chip chip-${n}">${s}${r?k` <small>${r}</small>`:""}</li>`,e=[...(i.buffs??[]).map(t("good")),...(i.debuffs??[]).map(t("bad"))];return e.length?k`<ul class="chips">${e}</ul>`:""}function ls(i){return k`<span class="crest player-${i}" aria-hidden="true"></span>`}var V3=10,Ff=class extends Zt(kt){createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this._beat=setInterval(()=>{rt.value.clock&&this.requestUpdate()},250)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._beat)}render(){let{clock:t}=rt.value;if(!t)return k``;let e=Math.max(0,Math.ceil((t.endsAt-Date.now())/1e3));return k`
      <p class="turn-timer ${t.mine?e<=V3?"low":"":"theirs"}" role="timer" aria-label="${e} seconds left">
        ${ge("end")}<span>${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}</span>
      </p>`}};customElements.define("turn-timer",Ff);var G3=3,Bf=class extends Zt(kt){static properties={_open:{state:!0}};createRenderRoot(){return this}constructor(){super(),this._open=null,window.addEventListener("pointerdown",t=>{this._open&&!t.target.closest?.(".hud-left")&&(this._open=null)})}_toggle(t){this._open=this._open===t?null:t}willUpdate(){let t=rt.value,e=t.turnOrder.map(s=>s.id).join(),n=e!==this._lastOrder&&!!this._lastOrder&&!t.skipping;this._lastOrder=e,this._slide=n?ky(()=>this.querySelectorAll(".order-unit"),s=>s.dataset.id):null}updated(){this._slide?.(),this._slide=null;let{round:t,phase:e}=rt.value;e==="playing"&&this._lastRound&&t>this._lastRound&&qs(this.querySelector(".hud-round strong"),[{scale:1.35},{}],{duration:420,easing:xh}),this._lastRound=e==="playing"?t:null}_goals(t){let e=_h(t.story),n=this._open==="goals";return k`
      <button type="button" class="panel round-btn goals-btn ${e.some(s=>s.danger)?"warning":""}" aria-label="Goals"
        aria-expanded=${n} @click=${()=>this._toggle("goals")}>${ge("goals")}</button>
      <section class="panel hud-goals ${n?"open":""}" aria-label="Goals">
        <h2 class="title">${t.story?.name??"Battle"}</h2>
        <ul>
          ${e.map(s=>k`<li class="${s.done?"done":""} ${s.danger?"warning":""}">${s.text}</li>`)}
        </ul>
      </section>`}_order(t){let e=t.roundsLeft;return k`
      <section class="panel hud-order" aria-label="Turn order">
        <ol>
          ${yh(t.turnOrder,n=>n.id,n=>k`
            <li data-id=${n.id} class="order-unit player-${n.player} ${n.active?"now":""} ${n.low?"low":""}"
              aria-label="${n.name}, ${n.player===1?"blue":"red"}${n.active?", acting now":""}">
              ${Ye(n.class)}${ls(n.player)}
            </li>`)}
        </ol>
        <p class="hud-round ${e<=G3?"ending":""}">
          <strong>Round ${t.round}</strong>
          <span>${e===1?k`Last<span class="wide"> round</span>`:k`${e} <span class="wide">rounds </span>left`}</span>
        </p>
        <turn-timer></turn-timer>
      </section>`}render(){let t=rt.value;if(t.screen!=="game"||t.phase==="gameover")return k``;let e=t.phase==="playing",{speed:n}=t.preferences;return k`
      <div id="hud">
        ${e?k`
          <div class="hud-left">
            ${this._goals(t)}
            ${t.rallies.filter(s=>!s.planning).map(s=>By(s,this._open===`rally-${s.player}`,()=>this._toggle(`rally-${s.player}`)))}
          </div>
          ${this._order(t)}`:""}
        <div class="hud-buttons">
          ${e?k`
            <button type="button" class="panel round-btn" aria-label="Game speed ${n}×. Press to change." title="Game speed (F)"
              @click=${()=>$.cycleSpeed()}>${En(n,k`<span class="speed pop">${n}×</span>`)}</button>`:""}
          <button type="button" class="panel round-btn" aria-label="Menu" title="Menu (Esc)"
            @click=${()=>$.openMenu()}>${ge("menu")}</button>
        </div>
      </div>`}};customElements.define("hud-bar",Bf);var po=class extends rs{constructor(t){if(super(t),this.it=de,t.type!==ph.CHILD)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(t){if(t===de||t==null)return this._t=void 0,this.it=t;if(t===Zn)return t;if(typeof t!="string")throw Error(this.constructor.directiveName+"() called with a non-string value");if(t===this.it)return this._t;this.it=t;let e=[t];return e.raw=e,this._t={_$litType$:this.constructor.resultType,strings:e,values:[]}}};po.directiveName="unsafeHTML",po.resultType=1;var wh=na(po);var $3=["str","agi","vit","dex","luk","int"],W3=window.matchMedia("(max-height: 520px), (max-width: 900px)"),bh=i=>k`<span class="wide">${i}</span>`,Hf=class extends Zt(kt){createRenderRoot(){return this}constructor(){super(),this._showStats=!W3.matches}willUpdate(){let t=rt.value;(!t.skillsOpen||!t.isHumanTurn)&&os(this.querySelector(".skill-list"),{opacity:0,translate:"0 8px"})}updated(){let t=rt.value,e=t.phase==="playing"?t.selectedUnit?.id:null;e!=null&&this._unitId!=null&&e!==this._unitId&&!t.skipping&&(qs(this.querySelector(".unit-card-portrait"),[{opacity:0,translate:"-14px 0"},{}],{duration:240}),qs(this.querySelector(".unit-card-body"),[{opacity:0,translate:"-8px 0"},{}],{duration:240,delay:40,fill:"backwards"})),this._unitId=e}_toggleStats(){this._showStats=!this._showStats,this.requestUpdate()}_unitCard(t){return k`
      <section class="panel unit-card player-${t.player} level-${t.level}" aria-label="Active unit">
        ${Ye(t.class,"unit-card-portrait")}
        <div class="unit-card-body">
          <h2 class="title">${t.name} <small>${bh("Level ")}<span class="narrow">Lv </span>${t.level}</small></h2>
          <div class="meters">
            ${sa("HP",t.lowHp?"low":"hp",t.hp,t.maxHp)}
            ${sa("MP","mp",t.mp,t.maxMp)}
          </div>
          ${vh(t)}
          <button type="button" class="link-btn card-toggle" aria-label="Stats" aria-expanded=${this._showStats} @click=${()=>this._toggleStats()}>
            ${bh(this._showStats?"Hide stats":"Show stats")}
          </button>
          ${this._showStats?k`
            <dl class="stats">
              ${$3.map(e=>k`<div><dt>${e.toUpperCase()}</dt><dd>${wh(t.statsHtml[e])}</dd></div>`)}
              <div><dt>Range</dt><dd>${t.range??1}</dd></div>
            </dl>`:""}
        </div>
      </section>`}_skillNote(t){if(t.locked)return`Unlocks at level ${t.level}`;if(t.forPossessed)return"For an ally under Possess";let e=io(t)+(t.paidBy?` from ${t.paidBy}`:"");return t.disabled?`Needs ${e}`:e}_skillList(t){return k`
      <div class="panel skill-list" id="skill-list" role="group" aria-label="Skills">
        ${t.map(e=>k`
          <button type="button" class="skill" ?disabled=${e.disabled} @click=${()=>$.skill(e.index)}>
            <span class="skill-name">${e.name}</span>
            <span class="skill-cost">${e.locked?ge("lock"):""}${this._skillNote(e)}</span>
            <span class="skill-text">${e.description}</span>
            ${e.deadly&&!e.disabled?k`<span class="skill-warning">Costs your last HP: this hero will die</span>`:""}
          </button>`)}
      </div>`}_action(t,e,n,s,{on:r=!1,disabled:a=!1,expanded:o}={}){return k`
      <button type="button" class="btn action ${r?"on":""}" ?disabled=${a} aria-pressed=${r}
        aria-expanded=${o??de} aria-keyshortcuts=${n} @click=${s}>
        ${ge(t)}<span>${e}</span><kbd>${n}</kbd>
      </button>`}_actions(t){let{attackMode:e,skillMode:n,choosingFacing:s,hasAttacked:r}=t.actionState;return s?k`
        <p class="action-hint wide">Choose where to face, then confirm.</p>
        <button type="button" class="btn btn-gold action" @click=${()=>$.confirmFacing()}>Face this way</button>`:k`
      ${this._action("attack","Attack","1",()=>e?$.cancel():$.attack(),{on:e,disabled:r})}
      ${this._action("skill","Skill","2",()=>n?$.cancel():$.openSkills(),{on:n||t.skillsOpen,disabled:r||!t.availableSkills.length,expanded:t.skillsOpen})}
      ${this._action("rally","Rally","3",()=>$.planRally())}
      ${t.canUndo?this._action("undo",k`Undo${bh(" move")}`,"Z",()=>$.undoMove()):""}
      ${this._action("end","End turn","E",()=>$.endTurn())}`}_waiting(t){let e=t.gameMode==="online";return k`
      <p class="action-hint ${e?"":"wide"}">${t.rallying?`${t.selectedUnit?.name} is on the way to the rally\u2026`:e?"Waiting for your opponent\u2026":t.selectedUnit?`${t.selectedUnit.name} is acting\u2026`:"Enemy turn"}</p>
      ${e?"":k`
        <button type="button" class="btn action" ?disabled=${t.skipping} @click=${()=>$.skipTurn()}>
          ${ge("skip")}<span>Skip${bh(t.gameMode==="cvcpu"?" turn":" to my turn")}</span>
        </button>`}`}render(){let t=rt.value;if(t.screen!=="game"||t.phase!=="playing")return k``;let e=t.selectedUnit,n=t.rallies.find(s=>s.planning);return k`
      <div id="turn-menu">
        ${e?this._unitCard(e):""}
        <div class="action-area">
          ${t.skillsOpen&&t.isHumanTurn?this._skillList(t.availableSkills):""}
          ${n?Ny(n):""}
          <section class="panel action-bar" aria-label="Actions">
            ${n?Fy(n):t.isHumanTurn?this._actions(t):this._waiting(t)}
          </section>
        </div>
        <button type="button" class="panel danger-btn ${t.danger?"on":""}" aria-label="Enemy range" aria-pressed=${t.danger} aria-keyshortcuts="R"
          @click=${()=>$.toggleDanger()}>
          ${ge("danger")}<span>Enemy range</span><kbd>R</kbd>
        </button>
      </div>`}};customElements.define("turn-menu",Hf);var zf=class extends Zt(kt){createRenderRoot(){return this}willUpdate(){rt.value.actionPreview||os(this.querySelector(".action-preview"))}updated(){let t=rt.value.actionPreview;$.followUnit(t?.targetId??null,this.querySelector(".action-preview")),$.previewDamage(t?.targetId??null,t?.hpAfter)}_figure(t,e){return k`<div><strong>${t}</strong><span>${e}</span></div>`}render(){let t=rt.value.actionPreview;return t?k`${En(`${t.targetId}:${t.title}`,k`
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
        <button type="button" class="btn btn-gold" @click=${()=>$.confirmAction()}>${t.verb}</button>
      </section>`)}`:k``}};customElements.define("action-preview",zf);var X3=[["HP","hp"],["MP","mp"],["STR","str"],["AGI","agi"],["VIT","vit"],["DEX","dex"],["LUK","luk"],["INT","int"],["Range","range"]],Vf=class extends Zt(kt){createRenderRoot(){return this}constructor(){super(),this._selected=null,this._role=null}_set(t){Object.assign(this,t),this.requestUpdate()}_confirm(t){this._selected=null,$.draftPick(t)}_teamName(t,e){return t.gameMode==="pvp"||t.gameMode==="cvcpu"?e===1?"Blue army":"Red army":t.draft.yours[e]?"Your army":"Enemy army"}_team(t,e,n){let s=e.teams[n],r=e.drafts[n]?Math.max(0,e.picksPerPlayer-s.length):0,a=e.pendingClassKey&&e.player===n?e.pendingClassKey:null;return k`
      <section class="draft-team player-${n} ${e.player===n?"picking":""}" aria-label="${this._teamName(t,n)}">
        <h3>${ls(n)}${this._teamName(t,n)}</h3>
        <ul>
          ${s.map(o=>k`<li title=${ie[o].name} aria-label=${ie[o].name}>${Ye(o)}</li>`)}
          ${a?k`<li class="placing" aria-label="${ie[a].name}, being placed">${Ye(a)}</li>`:""}
          ${Array.from({length:r-(a?1:0)},()=>k`<li class="empty" aria-hidden="true"></li>`)}
        </ul>
      </section>`}_teams(t,e){return k`<div class="draft-teams">${this._team(t,e,1)}${this._team(t,e,2)}</div>`}_roleTag(t){let{role:e}=ie[t];return k`<span class="role role-${e}">${ge(e)}${ea[e].name}</span>`}_details(t,e){let n=ie[t];return k`
      <section class="draft-details" aria-live="polite" aria-label="${n.name} details">
        <header>
          ${Ye(t,"draft-details-portrait")}
          <div>
            <h2 class="title">${n.name}</h2>
            ${this._roleTag(t)}
            <p>${ea[n.role].hint}</p>
          </div>
        </header>
        <dl class="stats">${X3.map(([s,r])=>k`<div><dt>${s}</dt><dd>${n[r]}</dd></div>`)}</dl>
        <ul class="draft-skills">
          ${(Js[t]||[]).map(s=>k`
            <li><strong>${s.name}</strong> <small>${io(s)}, level ${s.level}</small><span>${s.description}</span></li>`)}
        </ul>
        <button type="button" class="btn btn-gold" ?disabled=${!e.isHumanTurn} @click=${()=>this._confirm(t)}>Choose ${n.name}</button>
      </section>`}_picker(t,e){let n=Object.keys(ea).filter(l=>e.availableClasses.some(c=>ie[c].role===l)),s=n.includes(this._role)?this._role:null,r=e.availableClasses.filter(l=>!s||ie[l].role===s),a=e.availableClasses.includes(this._selected)?this._selected:r[0],o=e.isHumanTurn?`${t.gameMode==="pvp"?`${this._teamName(t,e.player)}: c`:"C"}hoose unit ${e.pickCount} of ${e.picksPerPlayer}`:"The enemy is choosing\u2026";return k`
      <main class="panel draft-panel ${e.isHumanTurn?"":"waiting"}">
        ${this._teams(t,e)}
        <div class="draft-head">
          <h1 class="title" aria-live="polite">${o}</h1>
          <turn-timer></turn-timer>
          <div class="segments" role="group" aria-label="Show">
            <button type="button" aria-pressed=${!s} @click=${()=>this._set({_role:null})}>All</button>
            ${n.map(l=>k`<button type="button" aria-pressed=${s===l} @click=${()=>this._set({_role:l,_selected:null})}>${ea[l].name}</button>`)}
          </div>
        </div>
        <div class="draft-body">
          <div class="draft-grid" role="group" aria-label="Classes">
            ${r.map(l=>k`
              <button type="button" class="draft-card ${l===a?"on":""}" aria-pressed=${l===a} ?disabled=${!e.isHumanTurn}
                @click=${()=>this._set({_selected:l})} @dblclick=${()=>e.isHumanTurn&&this._confirm(l)}>
                ${Ye(l)}
                <span class="draft-card-name">${ie[l].name}</span>
                <span class="draft-card-role" title=${ea[ie[l].role].name}>${ge(ie[l].role)}</span>
              </button>`)}
          </div>
          ${a?En(a,this._details(a,e)):""}
        </div>
      </main>`}_placement(t,e){let{name:n}=ie[e.pendingClassKey];return k`
      <section class="panel draft-placement">
        ${this._teams(t,e)}
        <p role="status">${e.isHumanTurn?k`Place <strong>${n}</strong> on one of the green tiles.`:k`The enemy is placing <strong>${n}</strong>…`}</p>
        <turn-timer></turn-timer>
      </section>`}render(){let t=rt.value,e=t.draft;return t.screen!=="game"||t.phase!=="draft"||!e?k``:e.pendingClassKey?this._placement(t,e):this._picker(t,e)}};customElements.define("draft-panel",Vf);var q3=["str","agi","vit","dex","luk","int"],Gf=class extends Zt(kt){static properties={_fullFor:{state:!0}};createRenderRoot(){return this}willUpdate(){rt.value.previewUnit||os(this.querySelector(".unit-preview"),{opacity:0,translate:"14px 0"})}render(){let t=rt.value,e=t.previewUnit;if(!e||t.screen!=="game"||t.phase!=="playing")return k``;let n=this._fullFor===e.id;return k`${En(e.id,k`
      <section class="panel unit-preview player-${e.player} ${n?"full":""}" aria-label="${e.name} details">
        <header>
          ${Ye(e.class,"unit-preview-portrait")}
          <div>
            <h2 class="title">${ls(e.player)}${e.name} <small><span class="wide">Level </span><span class="narrow">Lv </span>${e.level}</small></h2>
            <div class="meters">
              ${sa("HP",e.lowHp?"low":"hp",e.hp,e.maxHp)}
              ${sa("MP","mp",e.mp,e.maxMp)}
            </div>
          </div>
        </header>
        <button type="button" class="card-toggle" aria-label="Skill details" aria-expanded=${n} @click=${()=>{this._fullFor=n?null:e.id}}></button>
        ${vh(e)}
        <dl class="stats">
          ${q3.map(s=>k`<div><dt>${s.toUpperCase()}</dt><dd>${wh(e.statsHtml[s])}</dd></div>`)}
          <div><dt>Range</dt><dd>${e.range??1}</dd></div>
        </dl>
        <ul class="unit-preview-skills">
          ${e.skills.map(s=>k`
            <li class="${s.locked?"locked":""}">
              <strong>${s.name}</strong> ${s.locked?`(level ${s.level})`:""}
              <span>${s.description}</span>
            </li>`)}
        </ul>
      </section>`)}`}};customElements.define("unit-preview",Gf);var $f=class extends Zt(kt){createRenderRoot(){return this}updated(){let t=rt.value.banner?.id??null;t!=null&&t!==this._seen&&$.playSound("turn"),this._seen=t}render(){let{banner:t,phase:e,screen:n}=rt.value;return!t||e==="gameover"||n!=="game"?k``:k`${En(t.id,k`
      <div class="turn-banner player-${t.player}" aria-hidden="true"><span>${t.text}</span></div>`)}`}};customElements.define("turn-banner",$f);var Y3=[{id:"move",when:i=>!i.actionState.hasMoved&&!i.actionState.targets,text:i=>`${i.selectedUnit.name} can walk to any blue tile. Pick one to move.`},{id:"attack",when:i=>!i.actionState.hasAttacked&&i.actionState.targets>0,text:()=>"The red tile marks an enemy in reach. Point at it to see what an attack would do, then press it."},{id:"undo",when:i=>i.canUndo,text:()=>"Changed your mind? Undo move works until this unit attacks or uses a skill."},{id:"range",when:i=>i.turnCount>6,text:()=>"Enemy range shows every tile the enemies could strike next. Stay out of it, or go in together."},{id:"level",when:i=>i.turnCount>10&&i.selectedUnit.level===1&&i.gameMode!=="story",text:()=>"End a turn on the sandstone tiles in the center to reach level 2, then on the enemy base for level 3."},{id:"angle",when:i=>i.turnCount>14,text:()=>"Hits from the side or from behind do more damage. Try to get around an enemy."}],Wf=class extends Zt(kt){createRenderRoot(){return this}_dismiss(t){os(this.querySelector(".tip"),{opacity:0,translate:"0 10px"}),$.setPreference("seenTips",[...rt.value.preferences.seenTips,t])}render(){let t=rt.value,{tips:e,seenTips:n}=t.preferences,r=e&&t.screen==="game"&&t.phase==="playing"&&t.isHumanTurn&&t.selectedUnit&&!t.actionPreview&&!t.skillsOpen&&!t.actionState.choosingFacing&&!t.rallies.some(a=>a.planning)&&Y3.find(a=>!n.includes(a.id)&&a.when(t));return r?k`${En(r.id,k`
      <aside class="panel tip" aria-label="Tip">
        <p>${r.text(t)}</p>
        <div>
          <button type="button" class="link-btn" @click=${()=>$.setPreference("tips",!1)}>Turn off tips</button>
          <button type="button" class="btn" @click=${()=>this._dismiss(r.id)}>Got it</button>
        </div>
      </aside>`)}`:k``}};customElements.define("game-tips",Wf);var $y=[["Arrow keys","Move the cursor"],["Enter","Walk, attack or confirm"],["1","Attack"],["2","Skills"],["3","Rally units"],["Z","Undo move"],["E","End turn"],["R","Show enemy range"],["C","Back to the active unit"],["+ and \u2212","Zoom"],["Q and W","Rotate the board"],["F","Change game speed"],["Esc","Cancel, or open the menu"]],Hy={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]},zy=.82,Vy=120,Gy=60,Mh=class{constructor({input:t,state:e,view:n,camera:s,actions:r,isPlaying:a,describe:o}){Object.assign(this,{input:t,state:e,view:n,camera:s,actions:r,isPlaying:a,describe:o}),this._point=new R,window.addEventListener("keydown",l=>this._onKey(l))}_onKey(t){if(t.ctrlKey||t.metaKey||t.altKey||!this.isPlaying())return;let e=document.activeElement;if(e?.closest?.("input, select, textarea, dialog"))return;let n=!!e?.closest?.("button, a");if(Hy[t.key])n&&e.blur(),this._step(...Hy[t.key]);else if((t.key==="Enter"||t.key===" ")&&!n)this._press();else if(!this._shortcut(t.key))return;t.preventDefault()}_shortcut(t){let{actions:e,camera:n}=this,s=this.state.phase==="playing"?this.state.getActiveUnit():null;switch(t.toLowerCase()){case"1":return e.attack(),this._toNearestTarget(),!0;case"2":return e.openSkills(),!0;case"3":return e.planRally(),!0;case"z":return e.undoMove(),!0;case"e":return e.endTurn(),!0;case"r":return e.toggleDanger(),!0;case"f":return e.cycleSpeed(),!0;case"c":return s&&(n.centerOn(s.x,s.y),this._moveTo(s.x,s.y)),!0;case"+":case"=":return n.zoom(-Vy),!0;case"-":return n.zoom(Vy),!0;case"q":return n.rotate(Gy,0),!0;case"w":return n.rotate(-Gy,0),!0;case"escape":return this.input.cancel()||e.openMenu(),!0;default:return!1}}_press(){this.input.mode==="facing"?this.input.confirmFacing():this.input.cursor&&this.input.activateTile(this.input.cursor.gx,this.input.cursor.gy)}_step(t,e){let n=this.view.camera.matrixWorld.elements,s=Math.abs(n[0])>=Math.abs(n[2])?[Math.sign(n[0]),0]:[0,Math.sign(n[2])],r=[-n[8],-n[10]],a=s[0]?[0,Math.sign(r[1])||1]:[Math.sign(r[0])||1,0],o=t*s[0]+e*a[0],l=t*s[1]+e*a[1],c=this.state.phase==="playing"?this.state.getActiveUnit():null;if(this.input.mode==="facing"&&c){this.input.turnToward(c.x+o,c.y+l);return}let h=this.input.cursor??this._start(c),{w:u,h:d}=this.state.world;this._moveTo(Math.min(u-1,Math.max(0,h.gx+o)),Math.min(d-1,Math.max(0,h.gy+l)))}_start(t){if(t)return{gx:t.x,gy:t.y};let[e]=this.state.draft?.placementTiles??[];return e??{gx:this.state.world.w>>1,gy:this.state.world.h>>1}}_toNearestTarget(){let t=this.state.getActiveUnit(),[e]=[...this.input.targets.values()].sort((n,s)=>Math.abs(n.x-t.x)+Math.abs(n.y-t.y)-Math.abs(s.x-t.x)-Math.abs(s.y-t.y));e&&this._moveTo(e.x,e.y)}_moveTo(t,e){this.input.pointAt({gx:t,gy:e}),this.describe({gx:t,gy:e});let n=this.view.worldPos(t,e,this._point).project(this.view.camera);(Math.abs(n.x)>zy||Math.abs(n.y)>zy)&&this.camera.centerOn(t,e)}};var K3=window.matchMedia("(hover: hover) and (pointer: fine)"),Xf=class extends Zt(kt){createRenderRoot(){return this}constructor(){super(),this._leaving=null}updated(){let t=this.querySelector("dialog"),e=rt.value.menuOpen;e&&!t.open?(this._leaving=null,t.showModal()):!e&&t.open&&t.close()}_leave(t){if(this._leaving!==t){this._leaving=t,this.requestUpdate();return}this._leaving=null,$[t]()}render(){let t=rt.value,e=t.preferences,n=t.gameMode==="online",s=r=>a=>$.setPreference(r,a.target.type==="checkbox"?a.target.checked:Number(a.target.value));return k`
      <dialog class="panel match-menu" aria-labelledby="match-menu-title" @close=${()=>$.closeMenu()}>
        <h2 class="title" id="match-menu-title">${n?"Menu":"Paused"}</h2>
        <div class="match-menu-actions">
          <button type="button" class="btn btn-gold" @click=${()=>$.closeMenu()}>Resume</button>
          ${n?"":k`
            <button type="button" class="btn" @click=${()=>this._leave("restart")}>${this._leaving==="restart"?"Restart now?":"Restart"}</button>`}
          <button type="button" class="btn btn-danger" @click=${()=>this._leave("quit")}>${this._leaving==="quit"?"Quit now?":"Quit battle"}</button>
        </div>
        <div class="match-menu-settings">
          <label for="pref-music">Music volume</label>
          <input id="pref-music" type="range" min="0" max="1" step="0.1" .value=${String(e.musicVolume)} @change=${s("musicVolume")} />
          <label for="pref-volume">Sound effects volume</label>
          <input id="pref-volume" type="range" min="0" max="1" step="0.1" .value=${String(e.volume)}
            @change=${r=>{s("volume")(r),$.playSound("select")}} />
          <span id="pref-speed">Game speed</span>
          <div class="segments" role="group" aria-labelledby="pref-speed">
            ${[1,2].map(r=>k`
              <button type="button" aria-pressed=${e.speed===r} @click=${()=>$.setPreference("speed",r)}>${r}×</button>`)}
          </div>
          <label for="pref-facing">Choose facing at the end of each turn</label>
          <input id="pref-facing" type="checkbox" .checked=${e.chooseFacing} @change=${s("chooseFacing")} />
          <label for="pref-tips">Show tips</label>
          <input id="pref-tips" type="checkbox" .checked=${e.tips} @change=${s("tips")} />
        </div>
        ${K3.matches?k`
          <details>
            <summary>Keyboard shortcuts</summary>
            <dl class="shortcuts">${$y.map(([r,a])=>k`<div><dt>${r}</dt><dd>${a}</dd></div>`)}</dl>
          </details>`:""}
      </dialog>`}};customElements.define("match-menu",Xf);var qf=class extends Zt(kt){createRenderRoot(){return this}render(){let{log:t,cursorText:e}=rt.value;return k`
      <div class="sr-only" role="log" aria-label="Battle log">
        ${yh(t,n=>n.id,n=>k`<p>${n.text}</p>`)}
      </div>
      <div class="sr-only" role="status">${e}</div>`}};customElements.define("game-announcer",qf);function Sh(i,t,e=[]){return k`
    <span class="stars" role="img" aria-label="${t.length} of ${i.length} stars">
      ${i.map(({id:n},s)=>ge("star",`${t.includes(n)?"kept":""} ${e.includes(n)?`fresh fresh-${s}`:""}`))}
    </span>`}function Th(i,t,e=[]){return k`
    <ul class="star-goals">
      ${i.map(({id:n,label:s})=>k`
        <li class="${t.includes(n)?"kept":""}">${ge("star",t.includes(n)?"kept":"")}
          <span>${s}${e.includes(n)?k` <strong>New</strong>`:""}</span></li>`)}
    </ul>`}var Wy=[["battles","Battles"],["kills","Kills"],["deaths","Deaths"],["wins","Wins"],["losses","Losses"],["winRate","Win %"],["lossRate","Loss %"]],Yf=class extends Zt(kt){createRenderRoot(){return this}_best(t){let e=[[t.damage,"damage dealt"],[t.kills,t.kills===1?"defeat":"defeats"],[t.healing,"HP healed"]].filter(([n])=>n>0);return k`
      <section class="panel best-unit player-${t.player}" aria-label="Best unit">
        ${Ye(t.class,"best-unit-portrait")}
        <div>
          <p>Best unit</p>
          <h2 class="title">${t.name} <small>Level ${t.level}</small></h2>
          <ul class="figures">${e.map(([n,s])=>k`<li><strong>${n}</strong><span>${s}</span></li>`)}</ul>
        </div>
      </section>`}_team(t,{player:e,units:n}){return k`
      <table class="panel results player-${e}">
        <caption>${ls(e)}${e===1?"Blue army":"Red army"}${t.winner===e?k` <strong>Winner</strong>`:""}</caption>
        <thead><tr><th scope="col">Unit</th><th scope="col">HP</th><th scope="col">Damage</th><th scope="col">Defeats</th><th scope="col">Healing</th></tr></thead>
        <tbody>
          ${n.map(s=>k`
            <tr class="${s.hp>0?"":"fallen"}">
              <th scope="row">${Ye(s.class)}<span>${s.name}<small>Level ${s.level}</small></span></th>
              <td>${s.hp>0?`${s.hp}/${s.maxHp}`:"Fallen"}</td><td>${s.damage}</td><td>${s.kills}</td><td>${s.healing}</td>
            </tr>`)}
        </tbody>
      </table>`}_classRecord(t){return k`
      <details class="panel class-record">
        <summary>Class record</summary>
        <table>
          <thead><tr><th scope="col">Class</th>${Wy.map(([,e])=>k`<th scope="col">${e}</th>`)}</tr></thead>
          <tbody>${t.map(e=>k`<tr><th scope="row">${e.class}</th>${Wy.map(([n])=>k`<td>${e[n]}</td>`)}</tr>`)}</tbody>
        </table>
      </details>`}_buttons(t){let e=t.nextStageIndex!=null;return k`
      <nav class="game-over-actions" aria-label="What next">
        ${e?k`<button type="button" class="btn btn-gold" @click=${()=>$.nextStage()}>Next stage</button>`:""}
        ${rt.value.gameMode!=="online"?k`<button type="button" class="btn ${e?"":"btn-gold"}" @click=${()=>$.restart()}>${t.outcome?"Try again":"Play again"}</button>`:""}
        ${t.outcome?k`<button type="button" class="btn" @click=${()=>$.openStorySelect()}>Story map</button>`:""}
        <button type="button" class="btn" @click=${()=>$.toModeSelect()}>Main menu</button>
      </nav>`}render(){let t=rt.value.gameOver;if(!t)return k``;let e=t.stars&&Xs(t.stars.stageId),n=e&&ho(e);return k`
      <main id="game-over" class="${t.outcome?`story-${t.outcome}`:""}">
        <h1 class="title">${t.title}</h1>
        <p class="game-over-rounds">Decided in round ${t.rounds}</p>
        ${n?k`${Sh(n,t.stars.kept,t.stars.fresh)}`:""}
        <div class="game-over-top">
          ${t.best?this._best(t.best):""}
          ${n?k`<section class="panel star-panel" aria-label="Stage stars">${Th(n,t.stars.kept,t.stars.fresh)}</section>`:""}
        </div>
        ${this._buttons(t)}
        <div class="game-over-teams">${t.teams.map(s=>this._team(t,s))}</div>
        ${t.classRecord?this._classRecord(t.classRecord):""}
      </main>`}};customElements.define("game-over-screen",Yf);var Kf=class extends Zt(kt){createRenderRoot(){return this}render(){return rt.value.battleStart?k`<div class="battle-start" role="status"><span class="title">Battle start</span>
      <ul>${_h(rt.value.story).map(t=>k`<li>${t.text}</li>`)}</ul></div>`:k``}};customElements.define("battle-start",Kf);var Xy="game-frame",Z3=600,qy=document.documentElement,Yy=window.matchMedia("(hover: none) and (pointer: coarse)").matches,Zf=typeof window.screen.orientation?.lock=="function",Eh=Yy&&!!document.fullscreenEnabled,ra=!1;function Ky(){let{width:i,height:t}=window.screen;if(window.parent!==window||Zf||!Yy||Math.min(i,t)>=Z3)return!1;let e=document.createElement("iframe"),n=new URL(window.location.href);return n.searchParams.set("framed",""),Object.assign(e,{id:Xy,title:document.title,src:n.href}),document.body.replaceChildren(e),!0}function Zy(){let i=window.frameElement?.id===Xy?window.frameElement:null,t=i&&window.parent.matchMedia("(orientation: portrait)"),e=()=>{let n=ra&&t.matches;i.classList.toggle("sideways",n),qy.classList.toggle("sideways",n)};t?.addEventListener("change",e),li(()=>{let n=rt.value.screen==="game";n!==ra&&(ra=n,i?e():ra?mo():Jy())})}async function mo(){if(!(!Eh||!ra)){try{document.fullscreenElement||await qy.requestFullscreen({navigationUI:"hide"})}catch{window.addEventListener("pointerup",mo,{once:!0});return}ra?Zf&&window.screen.orientation.lock("landscape").catch(()=>{}):Jy()}}function Jy(){window.removeEventListener("pointerup",mo),document.fullscreenElement&&(Zf&&window.screen.orientation.unlock(),document.exitFullscreen().catch(()=>{}))}var Jf=class extends Zt(kt){createRenderRoot(){return this}render(){return rt.value.screen!=="game"?k``:k`
      <div id="rotate-overlay" role="status">
        <div class="rotate-overlay-icon" aria-hidden="true">↻</div>
        <p>${Eh?"The board needs the wider screen.":"Turn your phone sideways. The board needs the wider screen."}</p>
        ${Eh?k`<button type="button" class="btn btn-gold" @click=${mo}>Play full screen</button>`:""}
      </div>
    `}};customElements.define("rotate-overlay",Jf);var jf=class extends Zt(kt){createRenderRoot(){return this}constructor(){super(),this._name="",this._reply="",this._offerIn=""}_upd(t,e){this[t]=e,this.requestUpdate()}async _copy(t){try{navigator.clipboard&&t&&await navigator.clipboard.writeText(t)}catch{}}render(){let t=rt.value.online;if(!t)return k``;let e=t.view||"menu";return k`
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
        <button type="button" @click=${()=>$.onlineHost(this._name)}>Host game</button>
        <button type="button" @click=${()=>this._goJoin()}>Join game</button>
        <button type="button" @click=${()=>$.onlineCancel()}>Cancel</button>
      </div>`}_goJoin(){rt.value={...rt.value,online:{view:"joining",error:""}}}_renderHosting(t){return k`
      <div class="online-section">
        <p class="online-instruction">1. Send this invite code to your opponent.</p>
        <textarea readonly .value=${t.offer||""}></textarea>
        <button type="button" @click=${()=>this._copy(t.offer)}>Copy invite code</button>
      </div>
      <div class="online-section">
        <p class="online-instruction">2. Paste their reply code and connect.</p>
        <textarea placeholder="Paste reply code here" .value=${this._reply}
          @input=${e=>this._upd("_reply",e.target.value)}></textarea>
        <button type="button" @click=${()=>$.onlineHostConnect(this._reply)}>Connect</button>
        ${t.waiting?k`<p class="online-waiting">Connecting…</p>`:""}
      </div>
      <div class="online-connect-actions">
        <button type="button" @click=${()=>$.onlineCancel()}>Cancel</button>
      </div>`}_renderJoining(){return k`
      <div class="online-section">
        <p class="online-instruction">Paste the invite code from the host.</p>
        <textarea placeholder="Paste invite code here" .value=${this._offerIn}
          @input=${t=>this._upd("_offerIn",t.target.value)}></textarea>
        <button type="button" @click=${()=>$.onlineJoin(this._offerIn,this._name)}>Generate reply code</button>
      </div>
      <div class="online-connect-actions">
        <button type="button" @click=${()=>$.onlineCancel()}>Cancel</button>
      </div>`}_renderJoined(t){return k`
      <div class="online-section" id="online-join-answer-section">
        <p class="online-instruction">Send this reply code back to the host.</p>
        <textarea readonly .value=${t.answer||""}></textarea>
        <button type="button" @click=${()=>this._copy(t.answer)}>Copy reply code</button>
        <p class="online-waiting">Waiting for the host to connect…</p>
      </div>
      <div class="online-connect-actions">
        <button type="button" @click=${()=>$.onlineCancel()}>Cancel</button>
      </div>`}_renderLost(){return k`
      <p class="online-instruction" role="alert">Your opponent left or lost their connection, so this match cannot go on.</p>
      <div class="online-connect-actions">
        <button type="button" @click=${()=>{$.onlineCancel(),$.quit()}}>Leave match</button>
      </div>`}};customElements.define("online-connect",jf);var J3=[{id:st.GRASS,label:"Grass"},{id:st.PATH,label:"Path"},{id:st.TREE,label:"Tree"},{id:st.WATER,label:"Water"},{id:st.ROCK,label:"Rock"},{id:st.BASE_BOTTOM,label:"Base P1"},{id:st.BASE_TOP,label:"Base P2"},{id:st.CENTER,label:"Center"}],j3=[{label:"North",glyph:"\u2191",facing:{dx:0,dy:-1}},{label:"East",glyph:"\u2192",facing:{dx:1,dy:0}},{label:"South",glyph:"\u2193",facing:{dx:0,dy:1}},{label:"West",glyph:"\u2190",facing:{dx:-1,dy:0}}];function Q3(i){return`#${(i>>>0).toString(16).padStart(6,"0")}`}var Qf=class extends Zt(kt){createRenderRoot(){return this}_ed(){return rt.value.editor||{}}_download(){$.editorSave()}_onFile(t){let e=t.target.files&&t.target.files[0];if(t.target.value="",!e)return;let n=new FileReader;n.onload=()=>{try{let s=JSON.parse(String(n.result));$.editorLoad(s)}catch(s){$.editorError(s.message||"Failed to load map.")}},n.readAsText(e)}render(){if(rt.value.screen!=="editor")return k``;let t=this._ed(),e=t.tool||"terrain",n=t.tileType!=null?t.tileType:st.PATH,s=t.height!=null?t.height:1,r=t.unitPlayer||1,a=t.unitClass||"knight",o=t.unitLevel||1,l=t.unitFacing||(r===1?{dx:0,dy:-1}:{dx:0,dy:1}),c=t.w||35,h=t.h||25;return k`
      <aside id="map-editor-panel" aria-label="Map editor">
        <header class="me-header">
          <h2 class="me-title">Map Maker</h2>
          <button type="button" class="me-btn me-btn-ghost" @click=${()=>$.closeEditor()}>Back</button>
        </header>

        <div class="me-field">
          <label for="me-name">Map name</label>
          <input id="me-name" type="text" .value=${t.mapName||"Untitled"}
            @input=${u=>$.editorSetName(u.target.value)} />
        </div>

        <div class="me-row">
          <div class="me-field me-field-half">
            <label for="me-w">Width</label>
            <input id="me-w" type="number" min="5" max="50" .value=${String(c)}
              @change=${u=>$.editorResize(Number(u.target.value),h)} />
          </div>
          <div class="me-field me-field-half">
            <label for="me-h">Height</label>
            <input id="me-h" type="number" min="5" max="50" .value=${String(h)}
              @change=${u=>$.editorResize(c,Number(u.target.value))} />
          </div>
        </div>

        <section class="me-section">
          <h3 class="me-section-title">Terrain</h3>
          <div class="me-swatches" role="group" aria-label="Tile type">
            ${J3.map(u=>k`
              <button type="button"
                class="me-swatch ${e==="terrain"&&n===u.id?"selected":""}"
                title=${u.label}
                style="--swatch:${Q3(_p[u.id])}"
                @click=${()=>$.editorSetTileType(u.id)}>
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
                  @click=${()=>$.editorSetHeight(u)}>${u}</button>
              `)}
            </div>
          </div>
        </section>

        <section class="me-section">
          <h3 class="me-section-title">Units</h3>
          <div class="me-team-row" role="group" aria-label="Team">
            <button type="button"
              class="me-btn me-team-btn ${e==="unit"&&r===1?"selected":""}"
              @click=${()=>$.editorSetUnitPlayer(1)}>Player 1</button>
            <button type="button"
              class="me-btn me-team-btn p2 ${e==="unit"&&r===2?"selected":""}"
              @click=${()=>$.editorSetUnitPlayer(2)}>Player 2</button>
          </div>
          <div class="me-field">
            <label for="me-class">Class</label>
            <select id="me-class"
              @change=${u=>$.editorSetUnitClass(u.target.value)}>
              ${He.map(u=>k`
                <option value=${u} ?selected=${a===u}>${ie[u].name}</option>
              `)}
            </select>
          </div>
          <div class="me-field">
            <label>Level</label>
            <div class="me-height-row" role="group" aria-label="Unit level">
              ${[1,2,3].map(u=>k`
                <button type="button"
                  class="me-btn me-height-btn ${e==="unit"&&o===u?"selected":""}"
                  @click=${()=>$.editorSetUnitLevel(u)}>${u}</button>
              `)}
            </div>
          </div>
          <div class="me-field">
            <label>Facing</label>
            <div class="me-facing-grid" role="group" aria-label="Unit facing direction">
              ${j3.map(({label:u,glyph:d,facing:f})=>k`
                <button type="button"
                  class="me-btn me-facing-btn ${e==="unit"&&l.dx===f.dx&&l.dy===f.dy?"selected":""}"
                  title=${u}
                  aria-label=${u}
                  @click=${()=>$.editorSetUnitFacing(f)}>${d}</button>
              `)}
            </div>
          </div>
          <button type="button"
            class="me-btn me-btn-block ${e==="erase"?"selected":""}"
            @click=${()=>$.editorSetTool("erase")}>Erase unit</button>
          <p class="me-hint">${t.unitCount||0} unit(s) placed</p>
        </section>

        <section class="me-actions">
          <button type="button" class="me-btn me-btn-block" @click=${()=>$.editorNew()}>New</button>
          <button type="button" class="me-btn me-btn-block me-btn-primary" @click=${()=>this._download()}>Save JSON</button>
          <label class="me-btn me-btn-block me-file-btn">
            Load JSON
            <input type="file" accept="application/json,.json" hidden @change=${u=>this._onFile(u)} />
          </label>
        </section>

        ${t.error?k`<p class="me-error">${t.error}</p>`:""}
        <p class="me-hint">Click to paint. Drag to pan. Shift+drag to brush. Ctrl+drag to rotate. Scroll to zoom.</p>
      </aside>
    `}};customElements.define("map-editor",Qf);var jy={w:48,h:27},Ah=[{stage:"river-walk",at:[5.5,22.8]},{stage:"marsh-land",at:[16.5,23.2],via:[[10.4,23.4]]},{stage:"ashen-woods",at:[27,22.8],via:[[21.5,24]]},{stage:"broken-bridge",at:[36.6,22.4],via:[[32,23.6]]},{stage:"the-long-march",at:[43.2,14.6],via:[[41.5,22.5],[44.8,21],[45.2,17.6]]},{stage:"envoys-road",at:[31.8,14.8],via:[[38,14.6]]},{stage:"warlords-gate",at:[21.5,14.6],via:[[26.6,15.2]]},{stage:"sunken-keep",at:[9,14.6],via:[[15.2,15.6]]},{stage:"final-vigil",at:[20,6.2],via:[[14.8,12.8],[15,8.6]]},{stage:"iron-throne",at:[37,6.8],via:[[26,7.6],[31.5,6.4]]}];function tA(i,t=.25){let e=[i[0]];for(let n=0;n<i.length-1;n++){let s=i[n],r=i[n+1],a=i[n-1]??s,o=i[n+2]??r,l=Math.max(1,Math.ceil(Math.hypot(r[0]-s[0],r[1]-s[1])/t));for(let c=1;c<=l;c++){let h=c/l;e.push([0,1].map(u=>.5*(2*s[u]+(r[u]-a[u])*h+(2*a[u]-5*s[u]+4*r[u]-o[u])*h*h+(3*s[u]-a[u]-3*r[u]+o[u])*h*h*h)))}}return e}function tp(i){return tA(Ah.slice(0,i+1).flatMap(({at:t,via:e=[]})=>[...e,t]))}var eA={1:"#5b8cff",2:"#ef5a50"},cs=28,ep=class extends kt{static properties={stage:{attribute:!1}};createRenderRoot(){return this}updated(t){t.has("stage")&&this._paint(this.stage)}async _paint(t){let[e,n]=await Promise.all([Gr("terrain.webp"),Gr("props.webp")]);if(t!==this.stage)return;let s=gs(t.map),{w:r,h:a}=s,o=this.querySelector("canvas");o.width=r*cs,o.height=a*cs;let l=o.getContext("2d");l.imageSmoothingQuality="high",l.drawImage(lc(s,e),0,0,r*64,a*64,0,0,o.width,o.height);for(let c=0;c<a;c++)for(let h=0;h<r;h++)s.path[c][h]||this._props(l,n,Kd(s,h,c),h,c);for(let c of t.map.units??[])this._crest(l,c)}_props(t,e,n,s,r){for(let{rect:[a,o,l,c],scale:h,dx:u,dz:d}of n){let f=h*cs/64;t.drawImage(e,a,o,l,c,(s+.5+u)*cs-l*f/2,(r+.8+d)*cs-c*f,l*f,c*f)}}_crest(t,{x:e,y:n,player:s}){let r=(a,o)=>[(e+a)*cs,(n+o)*cs];if(t.fillStyle=eA[s],t.strokeStyle="#0d1022",t.lineWidth=4,t.beginPath(),s===1)t.arc(...r(.5,.5),cs*.44,0,Math.PI*2);else for(let[a,o]of[[.5,-.05],[1.05,.5],[.5,1.05],[-.05,.5]])t.lineTo(...r(a,o));t.closePath(),t.stroke(),t.fill()}render(){return k`<canvas role="img" aria-label="Map of ${this.stage.name}"></canvas>`}};customElements.define("stage-preview",ep);var{w:go,h:yo}=jy,nA=9.5,Qy=i=>i.map(([t,e],n)=>`${n?"L":"M"}${t.toFixed(2)} ${e.toFixed(2)}`).join(""),np=class extends Zt(kt){createRenderRoot(){return this}constructor(){super(),this._picked=null}_stop(t,e,n,s,r){let a=e>s,[o,l]=Ah[e].at,c=ho(t),h=r[t.id]||[];return k`
      <li style="left:${o/go*100}%;top:${l/yo*100}%">
        <button type="button" class="stop ${e===n?"on":""} ${a?"locked":""}" aria-pressed=${e===n}
          aria-label="Stage ${e+1}, ${t.name}${a?", locked":`, ${h.length} of ${c.length} stars`}"
          @click=${()=>{this._picked=e,this.requestUpdate()}}>
          <span class="stop-mark">${a?ge("lock"):e+1}</span>
          <span class="stop-plate">
            <span class="stop-name">${t.name}</span>
            ${a?"":Sh(c,h)}
          </span>
        </button>
      </li>`}_road(t){let e=Qy(tp(t));return k`
      <svg viewBox="0 0 ${go} ${yo}" aria-hidden="true">
        <filter id="mist-edge" filterUnits="userSpaceOnUse" x="-9" y="-9" width=${go+18} height=${yo+18}><feGaussianBlur stdDeviation="1.5" /></filter>
        <mask id="mist"><rect width=${go} height=${yo} fill="#fff" />
          <path d=${e||"M0 0"} fill="none" stroke="#000" stroke-width=${nA} stroke-linecap="round" stroke-linejoin="round" filter="url(#mist-edge)" /></mask>
        <rect class="mist" width=${go} height=${yo} mask="url(#mist)" />
        <path class="trail" d=${Qy(tp(Ah.length-1))} />
        <path class="trail walked" d=${e} />
      </svg>`}updated(){let t=rt.value.screen==="story-select";if(t&&!this._shown){let e=this.querySelector(".story-map"),n=this.querySelector(".stop.on").parentElement;e.scrollLeft=n.offsetLeft-e.clientWidth/2}this._shown=t}_details(t,e,n){let s=uh(t.classPool),r=ho(t),a=n[t.id]||[];return k`
      <section class="panel stage-details" aria-live="polite" aria-label="${t.name}">
        <stage-preview .stage=${t}></stage-preview>
        <h2 class="title">${t.name}</h2>
        <p>${t.description}</p>
        <ul class="stage-goals">${by(t.objectives,Lf(t)).map(o=>k`<li>${o}</li>`)}</ul>
        <p class="stage-facts">Bring ${t.maxPlayerUnits} units. About ${Uf(t)} rounds.</p>
        ${Th(r,a)}
        <h3>${s.size===He.length?"Every class can join":"Classes you can bring"}</h3>
        ${s.size===He.length?"":k`
          <ul class="stage-classes">${[...s].map(o=>k`<li title=${ie[o].name} aria-label=${ie[o].name}>${Ye(o)}</li>`)}</ul>`}
        <button type="button" class="btn btn-gold stage-play" ?disabled=${e} @click=${()=>$.startStage(t.id)}>
          ${e?k`${ge("lock")}Clear the stage before it first`:"Play"}
        </button>
      </section>`}render(){let t=rt.value;if(t.screen!=="story-select")return this._picked=null,k``;let e=Math.min(t.unlockedStageIndex,Hn.length-1),n=this._picked??e,s=Hn.reduce((r,a)=>r+(t.stars[a.id]?.length??0),0);return k`
      <main id="story-select">
        <header>
          <button type="button" class="btn" @click=${()=>$.toModeSelect()}>Main menu</button>
          <h1 class="title">Story</h1>
          <p class="star-total">${ge("star","kept")}${s} of ${Hn.length*5}</p>
          <div class="segments" role="group" aria-label="AI difficulty">
            ${Co.map(({value:r,label:a})=>k`
              <button type="button" aria-pressed=${t.storyDifficulty===r} @click=${()=>$.setStoryDifficulty(r)}>${a}</button>`)}
          </div>
        </header>
        <div class="story-body">
          <div class="panel story-map">
            <div class="story-land">
              <img src=${ai("sprites/story-map.webp")} alt="" />
              ${this._road(e)}
              <ol>${Hn.map((r,a)=>this._stop(r,a,n,e,t.stars))}</ol>
            </div>
          </div>
          ${this._details(Hn[n],n>e,t.stars)}
        </div>
      </main>`}};customElements.define("story-select-screen",np);var ip=class extends Zt(kt){createRenderRoot(){return this}render(){return k`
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
    `}};customElements.define("app-root",ip);var iA=[{urls:"stun:stun.l.google.com:19302"}];function t_(i){return btoa(JSON.stringify(i))}function e_(i){return JSON.parse(atob(i.trim()))}var _o=class{constructor(){this.pc=null,this.channel=null,this.onOpen=null,this.onMessage=null,this.onClose=null}_newPc(){let t=new RTCPeerConnection({iceServers:iA});return t.onconnectionstatechange=()=>{["failed","closed"].includes(t.connectionState)&&this.onClose?.()},this.pc=t,t}_wireChannel(t){this.channel=t,t.onopen=()=>this.onOpen?.(),t.onclose=()=>this.onClose?.(),t.onmessage=e=>{try{this.onMessage?.(JSON.parse(e.data))}catch(n){console.error("[online] message",n)}}}_waitIceComplete(t){return new Promise(e=>{if(t.iceGatheringState==="complete")return e();let n=()=>{t.iceGatheringState==="complete"&&(t.removeEventListener("icegatheringstatechange",n),e())};t.addEventListener("icegatheringstatechange",n),setTimeout(e,4e3)})}async createOffer(){let t=this._newPc();this._wireChannel(t.createDataChannel("game",{ordered:!0}));let e=await t.createOffer();return await t.setLocalDescription(e),await this._waitIceComplete(t),t_(t.localDescription)}async acceptAnswer(t){await this.pc.setRemoteDescription(e_(t))}async acceptOffer(t){let e=this._newPc();e.ondatachannel=s=>this._wireChannel(s.channel),await e.setRemoteDescription(e_(t));let n=await e.createAnswer();return await e.setLocalDescription(n),await this._waitIceComplete(e),t_(e.localDescription)}send(t){this.channel&&this.channel.readyState==="open"&&this.channel.send(JSON.stringify(t))}close(){this.onClose=null,this.channel?.close(),this.pc?.close(),this.channel=null,this.pc=null}};var Rh=class{constructor({transport:t,controller:e,localPlayerNumber:n,onOutOfStep:s}){this.transport=t,this.controller=e,this.localPlayerNumber=n,this.onOutOfStep=s,this.clock=null,this._opponent=3-n,this._outSeq=0,this._inSeq=0,this._lastSent=new Map,this._queue=[],this._ready=!1,t.onMessage=r=>this._onMessage(r)}markReady(){this._ready=!0;for(let t of this._queue.splice(0))this._receive(t)}hold(){this._ready=!1}sendLocal(t){let e=this.controller.state.turnId(),n=++this._outSeq;return this._lastSent.set(e,n),this.transport.send({kind:"intent",seq:n,intent:{...t,at:e}}),this.controller.dispatch({...t,at:e})}announceTurn(t){this.transport.send({kind:"turnBegan",at:t})}callTime(t,e){return this.transport.send({kind:"timeUp",player:t,after:this._inSeq,intent:e}),this.controller.dispatch(e,t)}_onMessage(t){if(t?.kind==="turnBegan"){this.clock?.opponentBegan(t.at);return}if(t?.kind==="intent"){if(!(t.seq>this._inSeq))return;this._inSeq=t.seq}else if(t?.kind!=="timeUp"||t.intent?.type!=="timeUp")return;this._ready?this._receive(t):this._queue.push(t)}_receive({kind:t,player:e,after:n,intent:s}){let r=t==="timeUp"&&e===this.localPlayerNumber;r&&!this._accepts(s.at,n)?this.onOutOfStep?.():this.controller.dispatch(s,r?e:this._opponent)}_accepts(t,e){return!!this.clock?.allowsCall(t)&&(this._lastSent.get(t)??0)<=e}};var sA=3,rA=3,Ch=class{constructor({state:t,controller:e,bus:n,isCPU:s}){this.state=t,this.controller=e,this.bus=n,this.isCPU=s,this._busy=!1;let r=()=>this._maybeAct();n.on("draftStarted",r),n.on("draftPickChosen",r),n.on("draftTurnChanged",r),n.on("unitPlaced",r)}_maybeAct(){let t=this.state;if(t.phase!=="draft"||this._busy||this._draftComplete())return;let e=Cn(t);e==null||!this.isCPU(e)||(this._busy=!0,setTimeout(()=>this._act(e),400))}_draftComplete(){let t=this.state.draft,e=t.totalPicks!=null?t.totalPicks:2*this.state.settings.draftPicksPerPlayer;return t.pickIndex>=e}async _act(t){let e=this.state;try{if(e.phase!=="draft"||this._draftComplete()||Cn(e)!==t)return;let n=e.draft;if(n.pendingClassKey){let s=pg(this.state,t,n.placementTiles);s&&await this.controller.dispatch({type:"draftPlace",gx:s.gx,gy:s.gy})}else{let s=this._pickClass(t);s&&await this.controller.dispatch({type:"draftPick",classKey:s})}}finally{this._busy=!1,this._maybeAct()}}_pickClass(t){let{rng:e,aiDifficulty:n,aiDraftPreference:s}=this.state,r=s||"auto";return r==="auto"&&(r=(Ri[n]??Ri[jn]).draft),s_({preference:r,...n_(this.state,t),rng:e})}};function n_({draft:i,units:t,settings:e},n){return{available:He.filter(s=>i.availableClasses.has(s)),lineup:t.filter(s=>s.player===n).map(s=>s.class),lineupSize:e.draftPicksPerPlayer}}function i_(i){return s_({preference:"balanced",...n_(i,Cn(i))})}function s_({preference:i,available:t,lineup:e,lineupSize:n,rng:s}){if(!t.length)return null;let r=a=>a[Math.floor(s.next()*a.length)];return i==="random"?r(t):i==="strongest"?r(fo(t).slice(0,sA)):i==="custom"?Ey.find(a=>t.includes(a))??t[0]:kf[i]?fo(aA(t,kf[i]))[0]:fo(oA(t,e,n))[0]}function aA(i,[t,e]){let n=(s,r)=>ie[s][r]??0;return[...i].sort((s,r)=>n(r,t)-n(s,t)||n(r,e)-n(s,e)).slice(0,rA)}function oA(i,t,e){let n=Ay(e),s=a=>{let{role:o}=ie[a];return Math.max(0,(n[o]??0)-t.filter(l=>ie[l].role===o).length)},r=Math.max(...i.map(s));return i.filter(a=>s(a)===r)}var lA=250,r_=5e3,cA=15e3,hA=4e3,uA=1e4,dA=1e3,Ph=class{constructor({state:t,bus:e,netplay:n,onChange:s=()=>{},now:r=Date.now,isHidden:a=()=>document.hidden}){Object.assign(this,{state:t,netplay:n,onChange:s,now:r,isHidden:a}),this._turn=null,this._began=new Map,this._over=new Set,this._lastTick=r(),this._awakeSince=-1/0,n.clock=this,this._off=[...["draftStarted","draftTurnChanged","turnChanged"].map(o=>e.on(o,()=>this._begin())),...["draftComplete","gameOver"].map(o=>e.on(o,()=>this._finish()))],this._timer=setInterval(()=>this.tick(),lA)}stop(){clearInterval(this._timer),this._off.forEach(t=>t()),this._finish()}tick(){let t=this.now(),e=this._turn;(this.isHidden()||t-this._lastTick>hA)&&(this._awakeSince=t),this._lastTick=t,!(!e||e.called)&&t>=(e.mine?e.endsAt:Math.max(e.callAt,this._awakeSince+r_))&&this._call(e)}opponentBegan(t){let e=this._turn;e?.id!==t?this._began.has(t)||this._began.set(t,this.now()):!e.mine&&!e.began&&this._count(e,this.now())}allowsCall(t){if(t==null)return!1;this.tick();let e=this.now(),n=this._turn;return this._over.has(t)||e-this._awakeSince<uA||n?.id===t&&e>=n.endsAt-dA}_begin(){let{state:t,netplay:e}=this,n=t.turnId();if(this._turn?.id===n)return;this._finish();let s=e.controller.playerToAct(),r=s===e.localPlayerNumber;r&&e.announceTurn(n);let a=1e3*(t.phase==="draft"?yp:gp);this._count({id:n,player:s,mine:r,limit:a},r?void 0:this._began.get(n)),this._began.delete(n)}_count(t,e){let n=(e??this.now())+t.limit;this._turn={...t,began:e,endsAt:n,callAt:n+r_+(e?0:cA)},this.onChange({mine:t.mine,endsAt:n})}_finish(){this._turn&&(this._over.add(this._turn.id),this._turn=null,this.onChange(null))}async _call(t){let{state:e,netplay:n}=this;if(t.called=!0,t.mine||await n.controller.settled,this._turn!==t)return;let s=e.phase==="draft"&&{classKey:i_(e)};n.callTime(t.player,{type:"timeUp",at:t.id,...s})}};var fA=null;function aa(){let i=window.AudioContext||window.webkitAudioContext;return fA??=i?new i:null}function Ih(i){for(let t of["pointerdown","keydown","touchend"])window.addEventListener(t,i,{once:!0})}var pA=35,Ie=(i,t,e,n,s,r="triangle")=>({kind:"tone",at:i,from:t,to:e,length:n,volume:s,wave:r}),Qe=(i,t,e,n,s,r="bandpass",a=.012)=>({kind:"noise",at:i,from:t,to:e,length:n,volume:s,filter:r,swell:a}),ci=(i,t,e,n,s)=>i.map((r,a)=>Ie(a*t,r,r,e,n,s)),mA={click:[Ie(0,660,520,.05,.12)],select:[Ie(0,520,780,.07,.12)],step:[Qe(0,420,180,.07,.1,"lowpass")],swing:[Qe(0,700,2600,.13,.16)],shot:[Qe(0,2600,900,.1,.14),Ie(0,240,120,.09,.12)],hit:[Qe(0,1500,260,.12,.42,"lowpass"),Ie(0,190,70,.14,.4)],heavyHit:[Qe(0,1100,120,.24,.55,"lowpass"),Ie(0,130,42,.28,.55,"sine")],miss:[Qe(0,1800,3400,.16,.1)],spell:[Ie(0,420,980,.32,.12,"sine"),Ie(.05,634,1480,.3,.08,"sine")],charge:[Ie(0,130,520,1,.11,"sine"),Ie(.1,196,1040,.92,.05,"sine"),Qe(0,500,5200,1.02,.05)],spellCast:[Qe(0,600,5200,.26,.2),Ie(0,260,1560,.24,.12,"sine")],spellHit:[Qe(0,9e3,1400,.12,.3,"lowpass"),Qe(0,3e3,80,1.5,.5,"lowpass"),Ie(0,160,30,1.1,.42,"sine"),Ie(0,92,38,.35,.14,"square"),Qe(.08,460,55,3.2,.5,"lowpass",.1),...[[.28,2600],[.4,1700],[.49,3100],[.66,2100],[.88,1400]].map(([i,t])=>Qe(i,t,t*.45,.09,.12))],heal:ci([523,659,784],.07,.22,.13,"sine"),buff:ci([440,587],.08,.18,.13),debuff:ci([392,294],.09,.22,.13),poison:[Ie(0,230,150,.2,.14,"sawtooth")],pickup:ci([784,1047,1319],.055,.14,.12),death:[Ie(0,210,48,.55,.32),Qe(.18,500,90,.35,.3,"lowpass")],levelUp:ci([523,659,784,1047],.09,.26,.16),turn:ci([587,880],.1,.22,.13),victory:[...ci([523,523,523,698,880],.15,.24,.17),...ci([784,880,1047],.2,.5,.17).map(i=>({...i,at:i.at+.85})),Ie(.85,262,262,1.2,.12),Ie(.85,330,330,1.2,.1)],defeat:ci([392,349,311,262],.26,.5,.16),breeze:[Qe(0,240,420,7,.17,"lowpass",1.75),Qe(.6,700,460,5,.05,"bandpass",1.25)],gust:[Qe(0,260,620,5.2,.24,"lowpass",1.3),Qe(.3,520,1050,4.4,.08,"bandpass",1.1)],wren:[0,.09,.18,.27,.41].map((i,t)=>Ie(i,3900-t*130,3100+t*90,.07,.05,"sine")),finch:[Ie(0,2700,3500,.11,.055,"sine"),Ie(.17,3500,2900,.13,.055,"sine"),Ie(.37,2500,2650,.2,.045,"sine")],warbler:[...ci([3150,3550,3150,3550,3150],.065,.06,.045,"sine"),Ie(.4,3700,2700,.18,.05,"sine")]},Lh=class{constructor(t=.6){this.volume=t,this.muted=!1,this._ctx=null,this._last=new Map,Ih(()=>this._context()?.resume())}setVolume(t){this.volume=t,this._out&&(this._out.gain.value=t)}play(t){let e=mA[t];if(!e||this.muted||this.volume<=0)return;let n=performance.now();if(n-(this._last.get(t)??-1/0)<pA)return;this._last.set(t,n);let s=this._context();if(!(!s||s.state!=="running"))for(let r of e)this._play(s,r)}_context(){if(this._ctx)return this._ctx;if(this._ctx=aa(),!this._ctx)return null;this._out=this._ctx.createGain(),this._out.gain.value=this.volume,this._out.connect(this._ctx.destination);let t=this._ctx.sampleRate;this._noise=this._ctx.createBuffer(1,t,t);let e=this._noise.getChannelData(0);for(let n=0;n<t;n++)e[n]=Math.random()*2-1;return this._ctx}_play(t,{kind:e,at:n,from:s,to:r,length:a,volume:o,wave:l,filter:c,swell:h=.012}){let u=t.currentTime+n,d=u+a,f=t.createGain();f.gain.setValueAtTime(1e-4,u),f.gain.exponentialRampToValueAtTime(o,u+Math.min(h,a/4)),f.gain.exponentialRampToValueAtTime(1e-4,d),f.connect(this._out);let g,y;if(e==="tone")g=t.createOscillator(),g.type=l,y=g.frequency,g.connect(f);else{g=t.createBufferSource(),g.buffer=this._noise,g.loop=!0;let p=t.createBiquadFilter();p.type=c,y=p.frequency,g.connect(p).connect(f)}y.setValueAtTime(s,u),y.exponentialRampToValueAtTime(r,d),g.start(u),g.stop(d+.02)}};var gA={miss:"miss",heal:"heal",buff:"buff",debuff:"debuff",poison:"poison",vodoo:"debuff",link:"debuff"};function a_(i,t,e){let n=null,s=!1;i.on("footstep",()=>e.play("step")),i.on("unitAttack",({attacker:r})=>{n=r,s=!1,e.play((r.range??1)>2?"shot":"swing")}),i.on("unitSkill",({unit:r,skill:a})=>{n=r,s=uc(a).stage==="spell",e.play(s?"charge":"spell")}),i.on("turnChanged",()=>{s=!1}),i.on("spellReleased",()=>e.play("spellCast")),i.on("blowReleased",()=>e.play("swing")),i.on("shotReleased",()=>e.play("shot")),i.on("floatingText",({kind:r})=>{r!=="damage"?e.play(gA[r]):s?e.play("spellHit"):e.play((Xa(n?.class)?.weight??1)>1.15?"heavyHit":"hit")}),i.on("powerupCollected",()=>e.play("pickup"));for(let r of["unitDied","unitDowned"])i.on(r,()=>e.play("death"));i.on("levelUp",()=>e.play("levelUp")),i.on("gameOver",({winner:r,outcome:a})=>{let o=a==="lose"||t.gameMode==="pvcpu"&&r===2||t.gameMode==="online"&&r!==t.localPlayerNumber;e.play(o?"defeat":"victory")})}var yA={menu:["old-tower-inn"],battle:["exploration","bards-tale"]},o_=.8,Uh=class{constructor(){this._scene=null,this._volume=0,this._track=0,this._changing=null,this._allowed=!1,this._audio=new Audio,this._audio.preload="none",this._audio.addEventListener("ended",()=>this._cue(this._track+1)),document.addEventListener("visibilitychange",()=>this._update()),Ih(()=>{this._allowed=!0,this._update()})}setScene(t){t!==this._scene&&(this._scene=t,this._fadeTo(0),clearTimeout(this._changing),this._changing=setTimeout(()=>{this._changing=null,this._cue(0)},this._audio.paused?0:o_*1e3))}setVolume(t){t!==this._volume&&(this._volume=t,this._update())}_cue(t){let e=yA[this._scene];e&&(this._track=t%e.length,this._audio.src=ai(`music/${e[this._track]}.mp3`)),this._update()}_update(){if(!this._changing){if(!this._scene||!this._allowed||this._volume<=0||document.hidden){this._audio.pause();return}this._output()&&(aa().resume(),this._audio.play().catch(()=>{}),this._fadeTo(this._volume))}}_output(){let t=aa();return!t||this._gain?this._gain:(this._gain=t.createGain(),this._gain.gain.value=0,t.createMediaElementSource(this._audio).connect(this._gain).connect(t.destination),this._gain)}_fadeTo(t){if(!this._gain)return;let{gain:e}=this._gain,n=aa().currentTime;e.cancelScheduledValues(n),e.setValueAtTime(e.value,n),e.linearRampToValueAtTime(t,n+o_)}};var sp=[{sounds:["breeze","breeze","gust"],pause:[6,13]},{sounds:["wren","finch","warbler"],pause:[5,16]}],_A=([i,t])=>i+Math.random()*(t-i),kh=class{constructor(t){this._play=t,this._timers=null}setActive(t){if(t!==!!this._timers){if(!t){this._timers.forEach(clearTimeout),this._timers=null;return}this._timers=sp.map(()=>0),sp.forEach((e,n)=>this._wait(n))}}_wait(t){let{sounds:e,pause:n}=sp[t];this._timers[t]=setTimeout(()=>{document.hidden||this._play(e[Math.floor(Math.random()*e.length)]),this._wait(t)},_A(n)*1e3)}};function xA(i,t){let{world:e}=i,n=t.range??1,s=new Set,r=new Set(i.getLivingUnits().filter(o=>o!==t).map(o=>i.tileKey(o.x,o.y)));return Ci(e,t.x,t.y,Ke(t),i.units,t).forEach((o,l)=>{if(r.has(l))return;let c=l%e.w,h=l/e.w|0;Zs(e,c,h,n).forEach((u,d)=>{s.has(d)||(n===1||Ue(e,c,h,d%e.w,d/e.w|0))&&s.add(d)})}),s}function l_(i,t){let{world:e}=i,n=new Set;for(let s of t)for(let r of xA(i,s))n.add(r);return[...n].map(s=>({gx:s%e.w,gy:s/e.w|0})).filter(s=>e.path[s.gy][s.gx])}var vA={[st.PATH]:"Grass",[st.GRASS]:"Rough ground",[st.TREE]:"Tree",[st.WATER]:"Water",[st.ROCK]:"Rock",[st.BASE_TOP]:"Red base",[st.BASE_BOTTOM]:"Blue base",[st.CENTER]:"Center"};function c_(i,t,{gx:e,gy:n}){let s=`Column ${e+1}, row ${n+1}. ${vA[i.world.type[n][e]]??""}`;if(i.phase==="draft"){let c=i.draft.placementTiles?.some(h=>h.gx===e&&h.gy===n);return`${s}. ${c?"You can place your unit here.":""}`}let r=i.tileKey(e,n),a=i.getUnitAtTile(e,n),o=i.getActiveUnit(),l=[s];if(a){let c=a===o?"active unit":a.player===o?.player?"ally":"enemy";l.push(`${a.name}, ${c}, level ${a.level}, ${a.hp} of ${a.maxHp} HP`)}return t.mode==="rally"?l.push("Press Enter to rally here"):t.targets.has(r)?l.push("Press Enter to act on this target"):t.mode==="move"&&t.rangeKeys.has(r)&&!a&&l.push("Press Enter to walk here"),`${l.filter(Boolean).join(". ")}.`}var wA=.4,bA=.3;function hs(i,{hpCost:t=0,allIn:e=!1},n=()=>!1){return e?Ne(i)<bA:t?i.hp>t&&(Ne(i)>=wA||n()):!0}var MA=.5,SA=2,TA={warCry:(i,t)=>Ne(t)<.8,charge:(i,t)=>i.hasMoved&&!is(i.world,t.x,t.y,je(i,t),t.range??1).length,endure:(i,t)=>Ne(t)<=.6,link:(i,t)=>Ne(t)>=.5,bearForm:(i,t)=>[t,...ko(i.units,t)].some(e=>Ne(e)<=.7),barkSkin:(i,t,e)=>Dn(i.units,t,e).filter(n=>hf(i,n)).length>=SA};function Ys(i,t,e,n){if(TA[n.effectKey]?.(i,t,n)===!1)return!1;let{effects:s,damage:r}=Tn(t,e,n);if(!s.length||r>0)return!0;let a=s.filter(o=>o.on===e);return a.some(AA)||a.some(EA)?!1:e.player!==t.player?Ne(e)>=MA:hf(i,e,{skipSkills:s.some(o=>o.stats.doubleAttack)})}function u_(i,t,e){return Tn(i,t,e).effects.filter(s=>s.on===i).flatMap(s=>Object.values(s.stats)).reduce((s,r)=>s+r,0)}function EA({stats:i}){return Object.values(i).includes(0)}function AA({on:i,kind:t,stats:e}){let n=h_(e);return!!(t==="buff"?i.tempBuffs:i.tempDebuffs)?.some(s=>h_(s)===n)}function h_({effectKey:i,duration:t,...e}){return Object.keys(e).sort().join()}var xo={caution:1,holdCenter:!0,growTo:3,bounty:()=>0,focus:()=>1,position:()=>0},RA=40,CA=24,PA=8;function d_(i,t){if(!i.story||t.player!==2)return xo;let{win:e=[],lose:n=[]}=i.story.objectives||{},s=o=>o.type==="boss"&&t.tag===(o.tag||"boss");if(zo(i.story)&&!e.some(s))return xo;let r={...xo,holdCenter:!1},a=je(i,t);for(let o of e)o.type==="survive"?r.caution=Math.min(r.caution,.6):s(o)?(r.caution=2,r.growTo=1):o.type==="boss"?LA(i,t,Di(i,o.tag||"boss"),r):o.type==="reach"&&UA(i,t,o,a,r);for(let o of n){let l=o.type==="protect"?Di(i,o.tag):null;l?.hp>0&&IA(i,t,l,r)}return r}function IA(i,t,e,n){let{bounty:s,focus:r,position:a}=n,o=ss(i.world,[{gx:e.x,gy:e.y}]);n.bounty=l=>s(l)+(l===e?RA:0),n.focus=l=>r(l)*(l===e?1.8:1),n.position=l=>a(l)-.8*Fs(i,t,o,l)}function LA(i,t,e,n){if(!e||e.hp<=0)return;let s=ss(i.world,[{gx:e.x,gy:e.y}]),r=l=>Fs(i,l,s,{gx:l.x,gy:l.y})<=1.5,{focus:a,position:o}=n;n.growTo=Math.min(n.growTo,2),n.focus=l=>a(l)*(r(l)?1.3:1),n.position=l=>o(l)-1.5*Math.max(0,Fs(i,t,s,l)-1.5)}function UA(i,t,e,n,s){let r=tu(i,e).map(p=>({gx:p.x??p.gx,gy:p.y??p.gy})),a=e.unitTag?n.filter(p=>p.tag===e.unitTag):n;if(!r.length||!a.length)return;s.growTo=Math.min(s.growTo,2);let o=ss(i.world,r),l=new Map(a.map(p=>[p,Fs(i,p,o,{gx:p.x,gy:p.y})])),c=a.reduce((p,m)=>l.get(m)<l.get(p)?m:p),h=1/(.5+l.get(c)),u=new Set(r.map(p=>i.tileKey(p.gx,p.gy))),{bounty:d,focus:f,position:g}=s,y=p=>l.has(p)?1/(.5+l.get(p)):0;s.bounty=p=>d(p)+CA*Math.min(1,y(p)),s.focus=p=>f(p)*(1+Math.min(1,y(p))),s.position=p=>{let m=l.get(c)<=1.5&&u.has(i.tileKey(p.gx,p.gy))?PA:0;return g(p)+m-.25*h*ne(p.gx,p.gy,c.x,c.y)}}function rp(i,t,e){return n=>{let s=ne(n.gx,n.gy,t.x,t.y);return s<=e&&(s<=1||Ue(i,n.gx,n.gy,t.x,t.y))}}function vo(i,t,e=xo,n){let s=Ti(i,t),r=s.filter(o=>o.target==="enemy");return s.filter(o=>o.affects==="enemy"&&hs(t,o)).map(o=>kA(i,t,o,e)).concat(je(i,t).flatMap(o=>{let l=f_(i,t,o,e,Ns(t,o)),c=u=>l.reaches(u)&&l.worth(u).kills,h=r.filter(u=>Ys(i,t,o,u)).map(u=>{let d=Tn(t,o,u,n),f=f_(i,t,o,e,d,u),g=f.damages&&!d.selfHeal?c:()=>!1,y=p=>hs(t,u,()=>f.worth(p).surelyKills);return{...f,reaches:p=>f.reaches(p)&&!g(p)&&y(p)}});return[l,...h]}))}function oa(i,t){let e=null,n=-1/0;for(let s of i){if(!s.reaches(t))continue;let{value:r}=s.worth(t);r>n&&(e=s,n=r)}return e}function wo(i,t){let e=p_(i,t),n={value:0,surelyKills:!1};for(let s of vo(i,t))if(s.damages)for(let r of e){if(!s.reaches(r))continue;let a=s.worth(r);a.value>n.value&&(n=a)}return n}function p_(i,t){let e={gx:t.x,gy:t.y};return i.hasMoved&&t===i.getActiveUnit()?[e]:[e,...Kn(i,t)]}function kA(i,t,e,n){let s=je(i,t).map(c=>({foe:c,damage:Tn(t,t,e,void 0,[{...c,x:t.x,y:t.y}]).damage})),r=c=>s.filter(({foe:h})=>ne(c.gx,c.gy,h.x,h.y)<=e.radius),a=c=>({kills:!1,value:r(c).reduce((h,{foe:u,damage:d})=>{let f=Math.round(d*eo(c.gx,c.gy,u)),g=mn(u);return h+Math.min(g,f)*n.focus(u)+(f>=g?ye.kill+n.bounty(u):0)},-ye.sacrifice)}),l=p_(i,t).map(c=>({tile:c,count:r(c).length,value:a(c).value})).reduce((c,h)=>(h.count-c.count||h.value-c.value)>0?h:c);return{target:t,skill:e,worth:a,forecast:{chance:1,selfHeal:0,selfCost:0},damages:!0,dies:!0,most:0,healed:0,spot:l.count&&l.value>0?l.tile:null,reaches:c=>l.value>0&&r(c).length===l.count,intent:()=>oi(t,e.index,t)}}function f_(i,t,e,n,s,r=null){let{damage:a,dodgeable:o,selfHeal:l,selfCost:c,push:h,status:u}=s,d=mn(e),f=Qn(i.units,e),g=nr(i.units,e),y=tr(i.units,e),p=x=>{let{own:_,each:M}=Ii(a>0?Math.max(1,Math.round(a*x)):0,f.length),C=y?er(_):0;return{own:_-C,each:M,passed:C}},m=(x,_)=>{if(!h||_>=d)return 0;let{collisionDamage:M}=ga(i,{...t,x:x.gx,y:x.gy},e,h);return Ii(M,f.length).own};return{target:e,skill:r,forecast:s,damages:a>0,most:p(ms).own,healed:l-c,reaches:rp(i.world,e,r?r.range:t.range??1),worth(x){let _=eo(x.gx,x.gy,e),M=o?ns(t,e,_):1,{own:C,each:E,passed:A}=p(_),W=C+m(x,C),v=W>=d,S=(tt,I)=>tt.reduce((N,Y)=>N+Math.min(mn(Y),I)+(I>=mn(Y)?ye.kill:0),0),H=S(g,fs(C))+(A?S([y],A):0)-S(f,E);return{value:M*(Math.min(d,W)*n.focus(e)+H)+(v?M*(ye.kill+n.bounty(e)):0)+(a>0?(1-Ne(e))*ye.finishing:0)+l*ye.heal-c*ye.threat+u,kills:v&&M>=Fc,surelyKills:v&&M>=1}},intent:()=>r?oi(t,r.index,e):hg(t,e)}}var Ks=20;function op(i,t,e){return ir(i,t,e).map(n=>n.targetUnit).filter(Boolean)}var m_=(i,t)=>i.hp-t.hp;function ap(i,t,e,n,s=()=>0){for(let r of e){let[a]=op(i,t,r).filter(o=>n(o,r)).sort((o,l)=>s(l,r)-s(o,r)||m_(o,l));if(a)return oi(t,r.index,a)}return null}function DA(i,t,e){let n=i.units.some(s=>s.hp<=0&&!s.downed&&!s.isReanimated);return e.length&&n?oi(t,e[0].index,t):null}function OA(i,t,e){let n=(s,r)=>(r.effectKey!=="overheal"||Ne(s)<=.7)&&Ys(i,t,s,r);for(let s of[...e].sort((r,a)=>(a.level||1)-(r.level||1))){if(s.effectKey==="bloodlust"&&Ne(t)>.8)continue;let a=(s.target==="self"?[t]:op(i,t,s).sort(m_)).find(o=>n(o,s));if(a)return oi(t,s.index,a)}return null}function NA(i,t,e,n){let[s]=op(i,t,e).map(r=>({ally:r,chance:wo(i,r)})).filter(({chance:r})=>r.value>n+e.hpCost&&hs(t,e,()=>r.surelyKills)).sort((r,a)=>a.chance.value-r.chance.value);return s?oi(t,e.index,s.ally):null}function FA(i,t,{here:e,strikes:n,hasLowHpEnemyInRange:s,hasLowHpEnemyReachable:r}){let a=()=>{let d=oa(n,e);return d?.skill?d.intent():null},o=Ti(i,t),l=o.filter(d=>hs(t,d)),c=o.find(d=>d.effectKey==="possess"),h=c&&NA(i,t,c,oa(n,e)?.worth(e).value??0);if(h)return h;if(s||!i.hasMoved&&r)return a();let u=d=>l.filter(f=>d.has(f.effectKey));return ap(i,t,u(Bc),d=>Ne(d)<Nc)??DA(i,t,u(Gc))??OA(i,t,u(Hc))??a()??ap(i,t,u(Vc),(d,f)=>Tn(t,d,f).status>0)??ap(i,t,u(zc),(d,f)=>Ys(i,t,d,f),(d,f)=>u_(t,d,f))}function g_({here:i,prioritizeEnemyBase:t,enemyBaseTiles:e,baseTargets:n,toward:s}){return t&&!Dh(i,e)?s(n):null}function y_(i){return g_(i)??i.toward(i.centerTargets)}function __(i,t,{reachableTiles:e,enemies:n}){if(!Jr(i)||!jr(t))return null;let{world:s}=i,r=$c(s,t.x,t.y,n,t.facing),a=r>0?Wc(s,e,n,t):null;if(!a)return null;let o=Vn(t.x,t.y,a.gx,a.gy)||t.facing;return $c(s,a.gx,a.gy,n,o)<r?Je(t,a.gx,a.gy):null}function BA(i,t,{here:e,reachableTiles:n,centerTiles:s,centerTargets:r,weakFrom:a,toward:o}){if(!s.length)return null;let l=d=>Math.min(...s.map(f=>ne(d.gx,d.gy,f.gx,f.gy))),c=no(i,t,r)?.path,h=d=>c?c.findIndex(f=>f.x===d.gx&&f.y===d.gy):0,u=n.filter(d=>l(d)<=l(e)&&h(d)>=0&&a(d).length).sort((d,f)=>h(f)-h(d));return u.length?Je(t,u[0].gx,u[0].gy):o(r)}function HA({reachableTiles:i,weakFrom:t}){let e=null,n=1/0;for(let s of i){let r=Math.min(...t(s).map(a=>a.hp));r<n&&(e=s,n=r)}return e}var Dh=(i,t)=>t.some(e=>e.gx===i.gx&&e.gy===i.gy);function zA(i,{here:t,strikes:e,enemies:n,allies:s}){let r=e.filter(l=>!l.skill&&l.reaches(t));if(!r.length)return null;let a=ag(i,n,s);return(oa(r.filter(l=>a.has(l.target.id)),t)??oa(r,t)).intent()}function VA(i,t,e){let{enemies:n,reachableTiles:s,effRange:r,skipSkills:a,centerTiles:o,centerTargets:l,tl:c,toward:h}=e,u=Jr(i),d=()=>fg(i,t,r,n,s),f=()=>{let g=Wc(i.world,s,n,t);return g&&Je(t,g.gx,g.gy)};return a&&d()||!e.hasLowHpEnemyReachable&&(__(i,t,e)||h(df(i)))||c<=Ks&&!Dh(e.here,o)&&BA(i,t,e)||c<=Ks/2&&h(l)||g_(e)||u&&c>Ks&&cf(t)&&f()||d()||c>Ks&&(!u||!jr(t))&&y_(e)||null}function GA(i,t,e){let{here:n,enemies:s,allies:r,reachableTiles:a,effRange:o,isRangedAi:l,centerTiles:c,centerTargets:h,tl:u,toward:d}=e,{world:f}=i,g=Jr(i),y=l&&d(df(i));if(y)return y;if(u<=Ks&&c.length)return Dh(n,c)?null:d(h);let p=__(i,t,e);if(p)return p;let m=(!g||!jr(t))&&y_(e);if(m)return m;if(!g)return null;let x=cf(t)&&u>Ks?HA(e)??Wc(f,a,s,t):l&&lg(a,s,o,f)||og(a,t,s,r);return x&&Je(t,x.gx,x.gy)}function $A(i,t){let e=je(i,t),n=Kn(i,t),s=Qa(i,t.id),r=zn(t),a=to(i,t,{skipSkills:r}),o={gx:t.x,gy:t.y},l=ts(i),c=e.filter(jr),h=(d,f=a)=>is(i.world,d.gx,d.gy,c,f).map(g=>g.target),u=h(o,t.range??1).length>0;return{here:o,enemies:e,reachableTiles:n,skipSkills:r,effRange:a,tl:l,weakFrom:h,hasLowHpEnemyInRange:u,allies:es(i,t),isRangedAi:rg(t,a,r),prioritizeEnemyBase:t.level===2&&l>Ks,hasLowHpEnemyReachable:u||n.some(d=>h(d).length>0),strikes:i.hasAttacked?[]:vo(i,t).filter(d=>d.damages),toward:d=>ug(i,t,d,n,s),...dg(i,t,s)}}function lp(i,t){let e=$A(i,t),{here:n,strikes:s,toward:r}=e,a=()=>dn(i,t);if(!e.enemies.length)return!i.hasMoved&&r(e.prioritizeEnemyBase?e.baseTargets:e.centerTargets)||a();if(i.hasAttacked)return i.hasMoved?null:GA(i,t,e)||a();let o=oa(s.filter(c=>(!c.skill||c.healed>0)&&c.worth(n).kills),n);if(o)return o.intent();let{spot:l}=s.find(c=>c.dies)??{};return l?Dh(n,[l])?s.find(c=>c.dies).intent():Je(t,l.gx,l.gy):!e.skipSkills&&FA(i,t,e)||zA(i,e)||!i.hasMoved&&VA(i,t,e)||a()}var WA=.4;function x_(i,t){let e=Ri[i.aiDifficulty]??Ri[jn];return e.plans?XA(i,t,e):Sg(i,t,lp(i,t))}function XA(i,t,{weighs:e}){let n={gx:t.x,gy:t.y},s=i.hasMoved?[n]:[n,...Kn(i,t)],r=new qc(i,t,d_(i,t)),a=v_(r,s);if(!i.hasAttacked){let o=KA(i,t,r.aims,r.danger(n).expected),l=m=>YA(r,s,n,o.filter(m)),c=m=>m&&m.value>a.value,h=o.some(m=>m.healed>0&&s.some(m.reaches));if(bo(t)&&!h){let m=l(x=>x.damages);if(m)return Oh(t,m,n)}let u=l(m=>m.sure||m.urgent);if(c(u))return Oh(t,u,n);let d=lp(i,t),f=d?.type==="attack"||d?.type==="skill",g=e||r.levelsUp(a.tile);if(f&&(!g||qA(i,t,d)))return d;let y=l(m=>f?m.damages:g&&!m.topsUp||m.basic);if(c(y))return Oh(t,y,n);let p=!f&&g&&l(m=>m.topsUp);if(c(p))return Oh(t,p,n)}return a.tile!==n?Je(t,a.tile.gx,a.tile.gy):dn(i,t)}function qA(i,t,e){if(e.type!=="skill")return!1;let{effectKey:n}=Rn(i,t)[e.skillIndex];return[Hc,zc,Vc,Gc].some(s=>s.has(n))}function Oh(i,t,e){return t.tile===e?t.action.intent():Je(i,t.tile.gx,t.tile.gy)}function v_(i,t,e=null,n=0){let s=null;for(let r of t){let a=i.value(r,e,n);(!s||a>s.value+1e-6)&&(s={tile:r,value:a})}return s}function YA(i,t,e,n){let s=null,r=o=>{(!s||o.value>s.value)&&(s=o)},a=i.danger(e).expected;for(let o of n)for(let l of t){if(!o.reaches(l))continue;let{value:c,kills:h}=o.worth(l),u=h?o.target:null;if(o.dies){r({action:o,tile:l,value:c});continue}if(l===e){r({action:o,tile:l,value:c+v_(i,t,u,o.healed).value});continue}if(o.heals&&i.caution){let d=i.danger(l).expected;if(d>a&&d>mn(i.unit)*WA)continue}r({action:o,tile:l,value:c+i.value(l,u,o.healed)})}return s}var bo=i=>Ne(i)<Nc;function KA(i,t,e,n){let s=je(i,t),r=es(i,t),a=ts(i)/Math.max(1,i.getLivingUnits().length),o=2*n/(Qn(i.units,t).length+2),l=vo(i,t,e,a).map(c=>{let{chance:h,selfHeal:u,selfCost:d}=c.forecast,f=c.skill?.effectKey==="vodoo"?o:0;return{...c,basic:!c.skill,worth:g=>{let{value:y,kills:p}=c.worth(g);return{value:y+f,kills:p}},urgent:u>d&&bo(t),sure:c.damages&&h*ms>=Fc&&c.most>=mn(c.target)}});for(let c of Ti(i,t))if(c.target!=="enemy")for(let h of c.target==="ally"?[t,...r]:[t]){if(!Ys(i,t,h,c)||c.notSelf&&h===t)continue;let u=c.effectKey==="possess"?wo(i,h):null;hs(t,c,()=>!!u?.surelyKills)&&l.push(ZA(i,t,h,c,a,s,u?.value??0))}return l}function ZA(i,t,e,n,s,r,a){let o=Tn(t,e,n,s,n.radius&&Dn(i.units,t,n)),l=(u,d)=>u*ye.heal*(bo(d)?ye.urgentHeal:1),c=l(o.heal,e)+l(o.selfHeal-o.selfCost,t)+o.status+a;n.effectKey==="reanimate"&&(c+=ye.reanimate),n.effectKey==="rapid"&&(c+=Math.max(0,...r.map(u=>{let d=Ns(t,u);return d.damage*d.chance}))*.6),o.effects.some(u=>u.stats.rest)&&(c-=wo(i,t).value);let h=o.heal>0&&bo(e)||o.selfHeal>o.selfCost&&bo(t);return{target:e,healed:o.selfHeal-o.selfCost,heals:o.heal>0,damages:a>0,urgent:h,topsUp:Bc.has(n.effectKey)&&!h,reaches:e===t?u=>u.gx===t.x&&u.gy===t.y:rp(i.world,e,n.range),worth:()=>({value:c,kills:!1}),intent:()=>oi(t,n.index,e)}}var w_=i=>{let t=i.getActiveUnit();return`${i.turnCount}:${i.hasMoved}:${i.hasAttacked}:${t?.id}:${t?.class}`},JA=350,jA=200,Nh=class{constructor({state:t,controller:e,bus:n,isCPU:s,speed:r=()=>1}){this.state=t,this.controller=e,this.bus=n,this.isCPU=s,this.speed=r,this._busy=!1;let a=()=>this._maybeAct(),o=()=>this._endWithFacing();n.on("playingStarted",a),n.on("turnChanged",a),n.on("actionResolved",a),n.on("initiativeChanged",a),n.on("turnEndRequested",o)}async _endWithFacing(){let t=this.state;if(t.phase!=="playing"||!this.isCPU(t.currentPlayer)||!t.hasMoved||!t.hasAttacked)return;let e=t.getActiveUnit();if(!e||e.hp<=0){await this.controller.dispatch({type:"endTurn"});return}await this.controller.dispatch(dn(t,e))}_maybeAct(){let t=this.state;t.phase!=="playing"||this._busy||this.isCPU(t.currentPlayer)&&(this._busy=!0,this._think())}_think(){let t=this.speed();t>0?setTimeout(()=>this._act(),JA/t):setTimeout(()=>this._think(),jA)}async _act(){let t=this.state;try{if(t.phase!=="playing"||!this.isCPU(t.currentPlayer))return;let e=t.getActiveUnit();if(!e||e.hp<=0){await this.controller.dispatch({type:"endTurn"});return}let n=w_(t);await this.controller.dispatch(x_(t,e)||dn(t,e)),t.phase==="playing"&&w_(t)===n&&await this.controller.dispatch(dn(t,e))}finally{this._busy=!1,t.hasMoved&&t.hasAttacked||this._maybeAct()}}};var Fh=class{constructor({view:t,state:e,camera:n,units:s,bus:r}){this.view=t,this.state=e,this.units=s,this.bus=r,this.enabled=!1,this.mapName="Untitled",this.tool="terrain",this.tileType=st.PATH,this.height=1,this.unitPlayer=1,this.unitClass="knight",this.unitLevel=1,this.unitFacing=ti(this.unitPlayer),this._dirty=!1,this._lastPaintKey=-1;let a=({button:o,ctrl:l})=>o===0&&!l;this.gestures=new Zr({view:t,camera:n,isActive:()=>this.enabled,onTap:({gx:o,gy:l},c)=>{a(c)&&this.applyTile(o,l)},draws:o=>o.shift&&a(o),onDraw:({gx:o,gy:l})=>this.applyTile(o,l),onEnd:()=>{this._flushTerrain(),this._lastPaintKey=-1}}),t.container.addEventListener("contextmenu",o=>{this.enabled&&o.preventDefault()})}setEnabled(t){this.enabled=!!t,this._dirty=!1,this.gestures.cancel()}_syncUi(t={}){let e=rt.value.editor||{};Et({editor:{...e,mapName:this.mapName,tool:this.tool,tileType:this.tileType,height:this.height,unitPlayer:this.unitPlayer,unitClass:this.unitClass,unitLevel:this.unitLevel,unitFacing:{...this.unitFacing},w:this.state.world?.w??0,h:this.state.world?.h??0,unitCount:this.state.units.length,...t}})}setTool(t){this.tool=t,this._syncUi()}setTileType(t){this.tileType=t,this.tool="terrain",this._syncUi()}setHeight(t){this.height=Math.max(0,Math.min(2,t|0)),this.tool="terrain",this._syncUi()}setUnitPlayer(t){this.unitPlayer=t===2?2:1,this.unitFacing=ti(this.unitPlayer),this.tool="unit",this._syncUi()}setUnitClass(t){this.unitClass=t,this.tool="unit",this._syncUi()}setUnitLevel(t){this.unitLevel=Math.max(1,Math.min(3,t|0)),this.tool="unit",this._syncUi()}setUnitFacing(t){let e=Math.sign(t?.dx||0),n=Math.sign(t?.dy||0);Math.abs(e)+Math.abs(n)===1&&(this.unitFacing={dx:e,dy:n},this.tool="unit",this._syncUi())}setMapName(t){this.mapName=String(t||"Untitled"),this._syncUi()}open(t=oe.gridW,e=oe.gridH){let n=uu(t,e,"Untitled");this.load(n),this.setEnabled(!0)}load(t){let e=$o(t);if(!e.ok)throw new Error(e.error);this.mapName=t.name||"Untitled",this.state.clearUnits(),this.units.clear();let n=gs(t);this.state.world=n,this.view.setWorld(n),this.bus.emit("worldRebuilt",{}),Wo(this.state,t).forEach(s=>this.units.addUnit(s)),this.units.updateBorders(),this.view.requestRender(),this._syncUi({error:""})}serialize(){return du(this.state.world,this.state.units,this.mapName)}newBlank(t,e){let n=uu(t||this.state.world.w,e||this.state.world.h,this.mapName);this.load(n)}resize(t,e){t=Math.max(5,Math.min(50,t|0)),e=Math.max(5,Math.min(50,e|0));let n=this.state.world;if(!n||n.w===t&&n.h===e){this._syncUi();return}let s=Array.from({length:e},(l,c)=>Array.from({length:t},(h,u)=>c<n.h&&u<n.w?n.type[c][u]:st.GRASS)),r=Array.from({length:e},(l,c)=>Array.from({length:t},(h,u)=>c<n.h&&u<n.w?n.height[c][u]:0)),a=this.state.units.filter(l=>l.x<t&&l.y<e),o={version:1,name:this.mapName,w:t,h:e,type:s,height:r,units:a.map(l=>{let c={player:l.player,class:l.class,level:l.level,x:l.x,y:l.y,facing:l.facing||ti(l.player)};return l.tag&&(c.tag=l.tag),c})};this.load(o)}_rebuildWorldMeta(){let t=this.state.world,e=du(t,[],this.mapName),n=gs(e);t.path=n.path,t.centerTiles=n.centerTiles,t.topBaseX=n.topBaseX,t.topBaseY=n.topBaseY,t.botBaseX=n.botBaseX,t.botBaseY=n.botBaseY}_flushTerrain(){if(this._dirty){this._rebuildWorldMeta(),this.view.setWorld(this.state.world),this.bus.emit("worldRebuilt",{}),this.units.clear();for(let t of this.state.units)this.units.addUnit(t);this.units.updateBorders(),this.view.requestRender(),this._dirty=!1,this._syncUi()}}applyTile(t,e){let n=this.state.world;if(!n||t<0||t>=n.w||e<0||e>=n.h)return;let s=e*n.w+t;if(s!==this._lastPaintKey){if(this._lastPaintKey=s,this.tool==="erase"){let r=this.state.getUnitAtTile(t,e);r&&(this.state.removeUnit(r),this.units.removeUnit(r),this._syncUi());return}if(this.tool==="unit"){if(!Be(n,t,e))return;let r=this.state.getUnitAtTile(t,e);r&&(this.state.removeUnit(r),this.units.removeUnit(r));let a=Li({id:this.state.ids.next(),player:this.unitPlayer,classKey:this.unitClass,x:t,y:e,level:this.unitLevel});a.facing={...this.unitFacing},this.state.addUnit(a),this.units.addUnit(a),this.units.updateBorders(),this.view.requestRender(),this._syncUi();return}if(n.type[e][t]=this.tileType,n.height[e][t]=this.height,n.path[e][t]=Be(n,t,e),this._dirty=!0,!Be(n,t,e)){let r=this.state.getUnitAtTile(t,e);r&&(this.state.removeUnit(r),this.units.removeUnit(r))}}}};var QA=6e4,t4=Qc(()=>rt.value.turnCount),e4=Qc(()=>{let{screen:i,phase:t,menuOpen:e,isHumanTurn:n,draft:s}=rt.value;return i!=="game"||e?!1:t==="playing"?!n:t==="draft"&&!!s&&!s.isHumanTurn});function b_(){if(!navigator.wakeLock)return;let i=!1,t=!1,e=null,n=0,s=async()=>{if(!(!i||t||document.hidden||e&&!e.released)){t=!0;try{e=await navigator.wakeLock.request("screen")}catch{}t=!1,i||e?.release()}},r=()=>{i=!1,e?.release()};document.addEventListener("visibilitychange",s),li(()=>{t4.value,clearTimeout(n),e4.value?(i=!0,s()):n=setTimeout(r,QA)})}var n4=14,i4=1600;function s4(){if(Ky())return;let i=document.getElementById("canvas-wrap"),t=new To,e=new Po({seed:Date.now()});e.world=Qh({w:oe.gridW,h:oe.gridH,centerPlazaRadius:oe.centerPlazaRadius,seed:e.rng.next()*1e9});let n=new Go(e,t),s=tg(i,e,t);n.setAnimator(s.animator);let r=new Dc(s.view,s.tween),a=L=>n.dispatch(L),o=L=>a(L),l=()=>rt.value.preferences,c=new Yc({state:e,bus:t,dispatch:o,speed:()=>y()}),h=new Xc({view:s.view,state:e,controller:n,camera:r,highlights:s.highlights,bus:t,dispatch:o,rally:c,units:s.units,choosesFacing:()=>l().chooseFacing}),u=new Fh({view:s.view,state:e,camera:r,units:s.units,bus:t});My(e,t,c);let d=new Lh(l().volume);a_(t,e,d);let f=new Uh,g=new kh(L=>d.play(L));li(()=>{let{screen:L,gameOver:j}=rt.value;f.setScene(j?null:L==="game"?"battle":"menu"),f.setVolume(l().musicVolume),g.setActive(L==="game"&&!j)});let y=()=>{let{menuOpen:L,gameMode:j,skipping:lt}=rt.value;return L&&j!=="online"?0:lt?n4:l().speed};li(()=>{s.tween.timeScale=y(),d.muted=rt.value.skipping,d.setVolume(l().volume)}),t.on("turnChanged",()=>{let L=e.isHumanTurn()&&!c.controls();rt.value.skipping&&(L||e.gameMode==="cvcpu")&&Et({skipping:!1})});let p=()=>s.highlights.clear();t.on("draftStarted",p),t.on("draftTurnChanged",()=>{e.draft.pendingClassKey||p()}),t.on("draftPickChosen",({placementTiles:L})=>{if(!L?.length||(s.highlights.show(L,"placement"),!rt.value.draft?.isHumanTurn))return;let j=L[L.length>>1];r.centerOn(j.gx,j.gy)}),t.on("unitPlaced",p),t.on("draftComplete",p);let m=L=>e.isCPUPlayer(L);new Ch({state:e,controller:n,bus:t,isCPU:m}),new Nh({state:e,controller:n,bus:t,isCPU:m,speed:y});let x=({unit:L}={})=>{L&&r.centerOn(L.x,L.y)};t.on("turnChanged",x),t.on("playingStarted",x),t.on("controlPassed",x),s.units.cameraFollow=(L,j)=>r.follow(L,j,e.isHumanTurn()&&!c.controls()?"loose":"close");let _=null;t.on("draftComplete",()=>{Et({battleStart:!0,draft:null}),q?.netplay.hold(),_=setTimeout(()=>{n.startPlaying(),q?.netplay.markReady(),Et({battleStart:!1})},i4)});let M=()=>{let L=rt.value.danger&&e.phase==="playing",j=e.isHumanTurn()?e.currentPlayer:e.localPlayerNumber;s.highlights.showDanger(L?l_(e,e.getLivingUnits().filter(lt=>lt.player!==j)):[])};for(let L of["turnChanged","actionResolved","unitDied","worldRebuilt","gameOver"])t.on(L,M);let C=()=>{let L=e.phase==="playing"?c.views():[];s.highlights.showRally(L.find(j=>j.player===e.currentPlayer)??L[0])};for(let L of["rallyChanged","turnChanged","actionResolved","unitDied"])t.on(L,C);let E=null,A=1,W=0,v=null;function S(){v!=null&&(clearTimeout(v),v=null)}function H(){clearTimeout(_),c.reset(),Et({menuOpen:!1,battleStart:!1,skipping:!1,actionPreview:null,previewUnit:null,danger:!1})}let Z=null;function tt(L,{continueSeries:j=!1}={}){S(),H(),Z=L,u.setEnabled(!1),h.enabled=!0,e.gameMode=L.mode,e.story=null,e.aiDifficulty=L.aiDifficulty||jn,e.aiDraftPreference=L.aiDraftPreference||"auto";let lt=L.seed!=null?L.seed:Date.now()>>>0;L.mode==="cvcpu"?j||(E={...L},delete E.seed,A=Math.max(1,Number(L.numGames)||1),W=0,Wp()):(E=null,A=1,W=0);let Mt=(L.mode==="pvp"||L.mode==="online")&&L.mapMode==="short",F=Math.min(L.numUnits||oe.draftPicksPerPlayer,12);e.settings=ua({gridW:Mt?27:L.gridW||oe.gridW,gridH:Mt?15:L.gridH||oe.gridH,centerPlazaRadius:Mt?.35:L.centerPlazaRadius||oe.centerPlazaRadius,maxTurns:Mt?ca(F,mp.maxTurns):L.maxTurns||ca(F),draftPicksPerPlayer:F,moveDurationMs:L.moveDurationMs!=null?L.moveDurationMs:oe.moveDurationMs}),e.rng.reseed(lt),e.clearUnits(),e.world=Qh({w:e.settings.gridW,h:e.settings.gridH,centerPlazaRadius:e.settings.centerPlazaRadius,seed:lt}),s.view.setWorld(e.world),t.emit("worldRebuilt",{}),h.clearSelection(),Et({screen:"game",phase:"draft",gameMode:L.mode,gameOver:null,battleStart:!1,previewUnit:null,story:null}),au(n.ctx)}function I(L){let j=Xs(L);if(!j)return;S(),H(),E=null,u.setEnabled(!1),h.enabled=!0,B();let lt=dh(j.id),Mt=Date.now()>>>0;e.gameMode="story",e.story={stageId:j.id,stageIndex:lt,objectives:j.objectives||{win:[{type:"eliminate"}],lose:[]}},e.aiDifficulty=rt.value.storyDifficulty,e.aiDraftPreference="auto",e.playerNames={1:"You",2:"Enemy"},e.localPlayerNumber=1,e.settings=ua({gridW:j.map.w,gridH:j.map.h,maxTurns:j.maxTurns||oe.maxTurns,draftPicksPerPlayer:j.maxPlayerUnits||oe.draftPicksPerPlayer,moveDurationMs:oe.moveDurationMs}),e.rng.reseed(Mt),e.clearUnits(),s.units.clear(),e.world=gs(j.map),s.view.setWorld(e.world),t.emit("worldRebuilt",{}),Wo(e,j.map).forEach(Fe=>s.units.addUnit(Fe)),s.units.updateBorders(),h.clearSelection();let F=uh(j.classPool);Et({screen:"game",phase:"draft",gameMode:"story",gameOver:null,battleStart:!1,previewUnit:null,story:{stageId:j.id,stageIndex:lt,objectives:[]}}),au(n.ctx,{players:[1],picksPerPlayer:j.maxPlayerUnits,classPool:F}),r.centerOn(Math.floor(e.world.w/2),Math.floor(e.world.h/2))}t.on("gameOver",()=>{if(e.gameMode!=="cvcpu"||!E)return;if(W++,W<A){let j=rt.value.gameOver;j&&Et({gameOver:{...j,classRecord:null}}),S(),v=setTimeout(()=>{v=null,tt({...E},{continueSeries:!0})},2e3)}});function N(){S(),H(),E=null,A=1,W=0,e.phase="draft",e.story=null,u.setEnabled(!1),h.enabled=!0,h.clearSelection(),s.units.clear(),e.clearUnits(),Et({screen:"mode-select",gameOver:null,battleStart:!1,draft:null,previewUnit:null,selectedUnit:null,editor:null,story:null})}function Y(L){let j=new Blob([JSON.stringify(L,null,2)],{type:"application/json"}),lt=URL.createObjectURL(j),Mt=document.createElement("a"),F=String(L.name||"map").replace(/[^\w-]+/g,"_").slice(0,40);Mt.href=lt,Mt.download=`${F||"map"}.json`,Mt.click(),URL.revokeObjectURL(lt)}let q=null,D=null,U=0,K="",Q="Player 1",nt="Player 2";function B(){q?.clock?.stop(),q?.transport.close(),q=null,a=L=>n.dispatch(L)}function J(L,j){e.localPlayerNumber=L,e.playerNames={1:j[1]||"Player 1",2:j[2]||"Player 2"},a=lt=>q.netplay.sendLocal(lt),tt({mode:"online",mapMode:D.mapMode,numUnits:D.numUnits,seed:U}),q.netplay.markReady(),Et({online:null})}function ht(L,j){q.netplay=new Rh({transport:q.transport,controller:n,localPlayerNumber:L,onOutOfStep:yt}),q.clock=new Ph({state:e,bus:t,netplay:q.netplay,onChange:lt=>Et({clock:lt})}),J(L,j)}function yt(){q.transport.close(),ft()}function ft(){q?.clock?.stop();let{online:L,screen:j,gameOver:lt}=rt.value;L?.view!=="lost"&&(L?Et({online:{...L,waiting:!1,error:"Connection lost."}}):j==="game"&&!lt&&Et({online:{view:"lost",error:""}}))}$.onlineStart=L=>{D=L,B(),Et({online:{view:"menu",error:""}})},$.onlineCancel=()=>{B(),Et({online:null})},$.onlineHost=async L=>{K=L||"Player 1",U=(Date.now()^Math.random()*4294967295)>>>0;let j=new _o;q={transport:j,netplay:null},j.onOpen=()=>ht(1,{1:K,2:nt}),j.onClose=ft;try{let lt=await j.createOffer(),Mt=btoa(JSON.stringify({sdp:lt,seed:U,cfg:D,name:K}));Et({online:{view:"hosting",offer:Mt,error:""}})}catch(lt){Et({online:{view:"menu",error:lt.message||"Failed to create offer."}})}},$.onlineHostConnect=async L=>{if(!(!q||!q.transport))try{let{sdp:j,name:lt}=JSON.parse(atob(String(L).trim()));nt=lt||"Player 2";let Mt=rt.value.online||{};Et({online:{...Mt,error:"",waiting:!0}}),await q.transport.acceptAnswer(j)}catch(j){let lt=rt.value.online||{};Et({online:{...lt,waiting:!1,error:j.message||"Invalid reply code."}})}},$.onlineJoin=async(L,j)=>{K=j||"Player 2";try{let lt=JSON.parse(atob(String(L).trim()));U=lt.seed,D=lt.cfg||{mapMode:"long",numUnits:oe.draftPicksPerPlayer},Q=lt.name||"Player 1";let Mt=new _o;q={transport:Mt,netplay:null},Mt.onOpen=()=>ht(2,{1:Q,2:K}),Mt.onClose=ft;let F=await Mt.acceptOffer(lt.sdp),Fe=btoa(JSON.stringify({sdp:F,name:K}));Et({online:{view:"joined",answer:Fe,error:""}})}catch(lt){Et({online:{view:"joining",error:lt.message||"Invalid host code."}})}},$.startMatch=L=>tt(L),$.toModeSelect=()=>{B(),N()},$.openStorySelect=()=>{B(),H(),e.phase="draft",S(),E=null,u.setEnabled(!1),h.enabled=!0,h.clearSelection(),s.units.clear(),e.clearUnits(),e.story=null,Et({screen:"story-select",gameOver:null,battleStart:!1,draft:null,previewUnit:null,selectedUnit:null,editor:null,story:null,unlockedStageIndex:If()})},$.startStage=L=>I(L),$.setStoryDifficulty=L=>Et({storyDifficulty:sy(L)}),$.retryStage=()=>{let L=e.story?.stageId||rt.value.gameOver?.stageId;L&&I(L)},$.nextStage=()=>{let L=rt.value.gameOver,j=L?.nextStageIndex!=null?L.nextStageIndex:e.story?e.story.stageIndex+1:-1,lt=Hn[j];lt?I(lt.id):$.openStorySelect()},$.draftPick=L=>{e.gameMode==="online"&&n.currentDraftPlayer!==e.localPlayerNumber||o({type:"draftPick",classKey:L})},$.attack=()=>h.enterAttackMode(),$.skill=L=>h.enterSkillMode(L),$.endTurn=()=>h.endTurn(),$.confirmFacing=()=>h.confirmFacing(),$.undoMove=()=>h.undoMove(),$.confirmAction=()=>h.commitFocused(),$.cancel=()=>h.cancel(),$.planRally=()=>h.enterRallyMode(),$.startRally=()=>c.confirm(),$.toggleRallyUnit=(L,j)=>c.toggle(L,j),$.stopRally=L=>c.stop(L),$.openSkills=()=>{let{isHumanTurn:L,actionState:j,availableSkills:lt,skillsOpen:Mt}=rt.value;L&&!j.hasAttacked&&lt.length&&Et({skillsOpen:!Mt})},$.toggleDanger=()=>{Et({danger:!rt.value.danger}),M()},$.followUnit=(L,j)=>s.tags.follow(L,j),$.previewDamage=(L,j)=>s.tags.preview(L,j),$.setPreference=(L,j)=>Et({preferences:ly({...l(),[L]:j})}),$.toggleMusic=()=>$.setPreference("musicVolume",l().musicVolume>0?0:hh.musicVolume),$.cycleSpeed=()=>$.setPreference("speed",l().speed===2?1:2),$.skipTurn=()=>Et({skipping:!0}),$.playSound=L=>d.play(L),$.openMenu=()=>Et({menuOpen:!0}),$.closeMenu=()=>Et({menuOpen:!1}),$.restart=()=>e.story?I(e.story.stageId):tt(Z),$.quit=()=>e.story?$.openStorySelect():$.toModeSelect(),new Mh({input:h,state:e,view:s.view,camera:r,actions:$,isPlaying:()=>rt.value.screen==="game"&&!rt.value.menuOpen&&!rt.value.gameOver,describe:L=>Et({cursorText:c_(e,h,L)})}),$.openEditor=()=>{B(),S(),E=null,e.story=null,h.clearSelection(),h.enabled=!1,s.units.clear(),e.clearUnits(),Et({screen:"editor",gameOver:null,battleStart:!1,draft:null,previewUnit:null,selectedUnit:null,editor:{},story:null}),u.open(oe.gridW,oe.gridH),r.centerOn(Math.floor(e.world.w/2),Math.floor(e.world.h/2))},$.closeEditor=()=>{u.setEnabled(!1),N()},$.editorSetTool=L=>u.setTool(L),$.editorSetTileType=L=>u.setTileType(L),$.editorSetHeight=L=>u.setHeight(L),$.editorSetUnitPlayer=L=>u.setUnitPlayer(L),$.editorSetUnitClass=L=>u.setUnitClass(L),$.editorSetUnitLevel=L=>u.setUnitLevel(L),$.editorSetUnitFacing=L=>u.setUnitFacing(L),$.editorSetName=L=>u.setMapName(L),$.editorResize=(L,j)=>u.resize(L,j),$.editorNew=()=>u.newBlank(),$.editorSave=()=>Y(u.serialize()),$.editorLoad=L=>{try{u.load(L)}catch(j){Et({editor:{...rt.value.editor||{},error:j.message||"Invalid map."}})}},$.editorError=L=>{Et({editor:{...rt.value.editor||{},error:L||"Error."}})},Et({screen:"mode-select"}),Zy(),b_()}s4();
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
