import type {CardAbility,CardDefinition,CardEffect,GameState,PlayerState,Position} from './types';
export const MAX_AP=1500,HAND_LIMIT=7,START_HP=3000;
const clone=<T,>(value:T):T=>structuredClone(value);
const opponent=(p:0|1)=>(1-p) as 0|1;
const shuffle=(deck:string[],random=Math.random)=>{const d=[...deck];for(let i=d.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[d[i],d[j]]=[d[j],d[i]];}return d;};
export function createPlayer(deck:string[]):PlayerState{return{hp:START_HP,ap:0,deck:[...deck],hand:[],field:Array(5).fill(null),support:Array(3).fill(null),graveyard:[],banished:[],stored:[]};}
export function createGame(playerDeck:string[],aiDeck:string[]=playerDeck,firstPlayer:0|1=0,random=Math.random):GameState{const players:[PlayerState,PlayerState]=[createPlayer(shuffle(playerDeck,random)),createPlayer(shuffle(aiDeck,random))];for(const p of players)for(let i=0;i<5;i++)draw(p);return{players,activePlayer:firstPlayer,turn:1,phase:'roll',dice:[],apBeforeRoll:0,apSpentThisTurn:0,rerollUsed:false,winner:null,firstPlayer,log:['Düello başladı. Her iki taraf 3000 canla başladı.']};}
export function draw(p:PlayerState):boolean{if(!p.deck.length||p.hand.length>=HAND_LIMIT)return false;p.hand.push(p.deck.shift()!);return true;}
export function rollDice(random=Math.random):number[]{return Array.from({length:4},()=>Math.min(250,Math.floor(random()*251)));}
export function beginTurn(s:GameState,random=Math.random,cards?:Record<string,CardDefinition>):GameState{let n=clone(s);if(n.phase==='ended')return n;n.phase='main';n.apSpentThisTurn=0;n.dice=rollDice(random);const p=n.players[n.activePlayer];n.apBeforeRoll=p.ap;p.ap=Math.min(MAX_AP,p.ap+n.dice.reduce((a,b)=>a+b,0));const drew=draw(p);const drawNotice=drew?' Yeni kart çektin.':p.hand.length>=HAND_LIMIT?' Elin 7 kartla dolu olduğu için kart çekemedin.':p.deck.length===0?' Destende kart kalmadı.':'';for(const id of p.stored.splice(0)){if(p.hand.length<HAND_LIMIT)p.hand.push(id);else p.graveyard.push(id);}for(const unit of [...p.field,...p.support])if(unit){unit.abilityUses={};if(unit.frost>0)unit.frost--;unit.canAttack=!(n.activePlayer===n.firstPlayer&&n.turn===1);}for(const relic of p.support){const c=relic&&cards?.[relic.cardId];if(c?.tags?.includes('turnHeal'))p.hp=Math.min(START_HP,p.hp+(c.effect?.amount??0));}if(cards)n=triggerAbilities(n,n.activePlayer,'turnStart',cards);n.log.unshift(`Tur ${n.turn}: ${n.activePlayer===0?'Oyuncu':'Rakip'} ${n.dice.join(' / ')} attı (+${n.dice.reduce((a,b)=>a+b,0)} AP).${drawNotice}`);return n;}
export function reroll(s:GameState,random=Math.random):GameState{if(s.phase!=='main'||s.rerollUsed||s.apSpentThisTurn>0)return s;const n=clone(s);n.dice=rollDice(random);const total=n.dice.reduce((a,b)=>a+b,0);n.players[n.activePlayer].ap=Math.min(MAX_AP,n.apBeforeRoll+total);n.rerollUsed=true;n.log.unshift(`Zarlar yeniden atıldı: ${n.dice.join(' / ')} (+${total} AP).`);return n;}
export function summon(s:GameState,id:string,cards:Record<string,CardDefinition>,slot:number,position:Position='attack',tributeSlot?:number,faceDown=false):GameState{const n=clone(s),p=n.players[n.activePlayer],c=cards[id];if(n.phase!=='main'||!c||c.type!=='monster'||c.tags?.includes('fusionResult')||c.tags?.includes('ritual')||p.ap<c.cost||slot<0||slot>=5||p.field[slot]||!p.hand.includes(id))return s;if(c.tags?.includes('tribute')&& (tributeSlot===undefined||!p.field[tributeSlot]))return s;if(tributeSlot!==undefined){if(!p.field[tributeSlot]||slot===tributeSlot)return s;sendToGrave(p,tributeSlot);}p.ap-=c.cost;n.apSpentThisTurn+=c.cost;p.hand.splice(p.hand.indexOf(id),1);p.field[slot]={instanceId:crypto.randomUUID(),cardId:id,position,faceDown,canAttack:false,frost:0};n.log.unshift(`${c.nameKey} sahaya çağrıldı.`);if(faceDown)return n;return triggerAbilities(triggerAbilities(n,n.activePlayer,'onSummon',cards,id),opponent(n.activePlayer),'onEnemySummon',cards,undefined,slot);}
function effectiveAtk(p:PlayerState,id:string,cards:Record<string,CardDefinition>,bonus=0,unitIndex=-1){const c=cards[id];if(!c)return 0;let atk=(c.atk??0)+bonus;if(id==='cinder_wolf')atk+=p.field.reduce((n,u,i)=>n+(i!==unitIndex&&u&&cards[u.cardId]?.tags?.includes('ember')?60:0),0);for(const relic of p.support){if(relic&&cards[relic.cardId]?.effect?.kind==='buff'&&(!cards[relic.cardId].tags?.length||cards[relic.cardId].tags?.some(t=>c.tags?.includes(t))))atk+=cards[relic.cardId].effect?.amount??0;}return atk;}
function effectiveDef(p:PlayerState,id:string,cards:Record<string,CardDefinition>,bonus=0){const c=cards[id];if(!c)return 0;let def=(c.def??0)+bonus;for(const support of p.support){const effect=support&&cards[support.cardId]?.effect;if(effect?.kind==='defBuff'&&(!cards[support!.cardId]?.tags?.length||cards[support!.cardId]?.tags?.some(t=>c.tags?.includes(t))))def+=effect.amount??0;}return Math.max(0,def);}
function applyEffect(s:GameState,owner:0|1,effect:CardEffect,cards:Record<string,CardDefinition>,targetSlot?:number,fusionSlots?:number[]){const self=s.players[owner],enemy=s.players[opponent(owner)];switch(effect.kind){case'damage':if(effect.target==='opponent')enemy.hp=Math.max(0,enemy.hp-(effect.amount??0));else if(targetSlot!==undefined&&enemy.field[targetSlot])sendToGrave(enemy,targetSlot);break;case'heal':self.hp=Math.min(START_HP,self.hp+(effect.amount??0));break;case'freeze':if(targetSlot!==undefined&&enemy.field[targetSlot])enemy.field[targetSlot]!.frost=Math.max(1,effect.duration??1);break;case'buff':if(targetSlot!==undefined){const target=effect.target==='friendlyMonster'?self.field[targetSlot]:enemy.field[targetSlot];if(target){target.atkBonus=(target.atkBonus??0)+(effect.amount??0);target.frost=0;}}break;case'draw':for(let i=0;i<(effect.amount??1);i++)draw(self);break;case'revive':{const id=self.graveyard.find(cid=>cards[cid]?.type==='monster');const slot=self.field.findIndex(x=>!x);if(id&&slot>=0){self.graveyard.splice(self.graveyard.indexOf(id),1);self.field[slot]={instanceId:crypto.randomUUID(),cardId:id,position:'attack',canAttack:false,frost:0};}}break;case'store':{const id=self.hand.shift();if(id)self.stored.push(id);break;}case'ritual':{const id=self.hand.find(cid=>cards[cid]?.tags?.includes('ritual'));const slot=self.field.findIndex(x=>!x);if(id&&slot>=0){self.hand.splice(self.hand.indexOf(id),1);self.field[slot]={instanceId:crypto.randomUUID(),cardId:id,position:'attack',canAttack:false,frost:0};}}break;case'fusion':{if(!fusionSlots||fusionSlots.length!==2||fusionSlots[0]===fusionSlots[1])break;const result=Object.values(cards).find(c=>c.tags?.includes('fusionResult'));const destination=fusionSlots[0];if(!result||!self.field[fusionSlots[0]]||!self.field[fusionSlots[1]])break;sendToGrave(self,fusionSlots[0]);sendToGrave(self,fusionSlots[1]);self.field[destination]={instanceId:crypto.randomUUID(),cardId:result.id,position:'attack',canAttack:false,frost:0};break;}case'tribute':break;}}
export function playCard(s:GameState,id:string,cards:Record<string,CardDefinition>,slot?:number,targetSlot?:number,tributeSlot?:number,fusionSlots?:number[]):GameState{
 const p=s.players[s.activePlayer],c=cards[id];if(s.phase!=='main'||!c||!p.hand.includes(id))return s;
 if(c.type==='monster'){if(slot===undefined)return s;return summon(s,id,cards,slot,'attack',tributeSlot);}
 const handAbilities=c.abilities?.filter(a=>a.trigger==='handActivate')??[];
 const castAbilities=c.abilities?.filter(a=>a.trigger==='activate')??[];
 const additionalCost=castAbilities.reduce((total,a)=>total+(a.apCost??0),0),additionalHpCost=castAbilities.reduce((total,a)=>total+(a.hpCost??0),0);
 if(p.ap<c.cost+additionalCost||p.hp<=additionalHpCost)return s;
 if(c.tags?.includes('coreSet')&&!c.continuous&&!c.effect&&!castAbilities.length&&!handAbilities.length&&!c.abilities?.some(a=>a.trigger==='onEnemyAttack'||a.trigger==='onEnemyDirectAttack'||a.trigger==='onEnemyPositionChange'))return s;
 if(handAbilities.length){const n=clone(s),owner=n.activePlayer,np=n.players[owner];np.ap-=c.cost;n.apSpentThisTurn+=c.cost;np.hand.splice(np.hand.indexOf(id),1);np.graveyard.push(id);for(const a of handAbilities){if(np.ap<(a.apCost??0)||np.hp<=(a.hpCost??0))continue;np.ap-=a.apCost??0;np.hp-=a.hpCost??0;n.apSpentThisTurn+=a.apCost??0;resolveAbility(n,owner,a,cards);}n.log.unshift(`${c.nameKey} etkinleştirildi.`);checkWinner(n);return n;}
 if(c.type==='spell'&&!c.continuous){
  if(c.effect?.target==='enemyMonster'&&(targetSlot===undefined||!s.players[opponent(s.activePlayer)].field[targetSlot]))return s;
  if(c.effect?.kind==='fusion'&&(!fusionSlots||fusionSlots.length!==2||fusionSlots[0]===fusionSlots[1]||!p.field[fusionSlots[0]]||!p.field[fusionSlots[1]]||p.field[fusionSlots[0]]?.faceDown||p.field[fusionSlots[1]]?.faceDown||!Object.values(cards).some(card=>card.tags?.includes('fusionResult'))))return s;
  if(c.effect?.kind==='ritual'&&(!p.hand.some(x=>cards[x]?.tags?.includes('ritual'))||!p.field.some(x=>!x)))return s;
  if(c.effect?.kind==='revive'&&(!p.graveyard.some(x=>cards[x]?.type==='monster')||!p.field.some(x=>!x)))return s;
  if(c.effect?.kind==='store'&&p.hand.length<2)return s;
  const n=clone(s),owner=n.activePlayer,np=n.players[owner];np.ap-=c.cost+additionalCost;np.hp-=additionalHpCost;n.apSpentThisTurn+=c.cost+additionalCost;np.hand.splice(np.hand.indexOf(id),1);
  if(c.effect)applyEffect(n,owner,c.effect,cards,targetSlot,fusionSlots);
  for(const a of castAbilities)resolveAbility(n,owner,a,cards,targetSlot);
  np.graveyard.push(id);applyVowSynergy(np,c);n.log.unshift(`${c.nameKey} oynandı.`);checkWinner(n);return n;
 }
 if(slot===undefined||slot<0||slot>=3||p.support[slot])return s;
 const n=clone(s),owner=n.activePlayer,np=n.players[owner];np.ap-=c.cost;n.apSpentThisTurn+=c.cost;np.hand.splice(np.hand.indexOf(id),1);np.support[slot]={instanceId:crypto.randomUUID(),cardId:id,canAttack:false,frost:0};applyVowSynergy(np,c);n.log.unshift(`${c.nameKey} kuruldu.`);return n;
}
export function playSupport(s:GameState,id:string,cards:Record<string,CardDefinition>,slot:number):GameState{return playCard(s,id,cards,slot);}
export function setPosition(s:GameState,slot:number,pos:Position,cards?:Record<string,CardDefinition>):GameState{const n=clone(s),unit=n.players[n.activePlayer].field[slot];if(!unit||unit.faceDown||n.phase!=='main'||unit.position===pos)return s;unit.position=pos;return cards?triggerAbilities(n,opponent(n.activePlayer),'onEnemyPositionChange',cards,undefined,slot):n;}
function sendToGrave(p:PlayerState,slot:number){const c=p.field[slot];if(c){p.graveyard.push(c.cardId);p.field[slot]=null;}}
export function attack(s:GameState,slot:number,target:number|null,cards:Record<string,CardDefinition>):GameState{let n=clone(s);const owner=n.activePlayer;if(n.phase!=='main')return s;let a=n.players[owner],d=n.players[opponent(owner)],unit=a.field[slot];if(!unit||!unit.canAttack||unit.position==='defense'||unit.frost>0)return s;const ac=cards[unit.cardId];if(!ac)return s;if(target===null&&d.field.some(Boolean))return s;let defender=target===null?null:d.field[target];if(target!==null&&!defender)return s;
 n=triggerAbilities(n,opponent(owner),'onEnemyAttack',cards,undefined,slot);a=n.players[owner];d=n.players[opponent(owner)];unit=a.field[slot];defender=target===null?null:d.field[target!];if(!unit||!unit.canAttack){checkWinner(n);return n;}
 const trapIndex=d.support.findIndex(x=>x&&cards[x.cardId]?.type==='trap'&&cards[x.cardId]?.trigger==='onEnemyAttack'&&Boolean(cards[x.cardId]?.effect)&&!cards[x.cardId]?.abilities?.some(a=>a.trigger==='onEnemyAttack'));if(trapIndex>=0){const trap=d.support[trapIndex]!,tc=cards[trap.cardId]!;if(tc.effect)applyEffect(n,opponent(owner),tc.effect,cards,slot);d.graveyard.push(trap.cardId);d.support[trapIndex]=null;n.log.unshift(`${tc.nameKey} tetiklendi.`);if(unit.frost>0){unit.canAttack=false;checkWinner(n);return n;}}
 if(target===null){n=triggerAbilities(n,opponent(owner),'onEnemyDirectAttack',cards,undefined,slot);a=n.players[owner];d=n.players[opponent(owner)];unit=a.field[slot];if(!unit||!unit.canAttack){checkWinner(n);return n;}d.hp=Math.max(0,d.hp-effectiveAtk(a,unit.cardId,cards,unit.atkBonus,slot));unit.canAttack=false;checkWinner(n);return n;}if(!defender)return s;if(defender.faceDown){defender.faceDown=false;n=triggerAbilities(n,opponent(owner),'onFlip',cards,defender.cardId,target);a=n.players[owner];d=n.players[opponent(owner)];unit=a.field[slot];defender=d.field[target];if(!unit||!defender)return n;}
 n=triggerAbilities(n,owner,'onBattle',cards,unit.cardId,target);n=triggerAbilities(n,opponent(owner),'onBattle',cards,defender.cardId,slot);a=n.players[owner];d=n.players[opponent(owner)];unit=a.field[slot];defender=d.field[target];if(!unit||!defender)return n;
 const atk=Math.max(0,effectiveAtk(a,unit.cardId,cards,unit.atkBonus,slot)-(d.field.some(u=>u?.cardId==='QW-016')?300:0)),guard=defender.position==='defense'?effectiveDef(d,defender.cardId,cards,defender.defBonus):Math.max(0,effectiveAtk(d,defender.cardId,cards,defender.atkBonus,target)-(a.field.some(u=>u?.cardId==='QW-016')?300:0));if(defender.position==='defense'){if(atk>guard)sendToGrave(d,target);else if(atk<guard)a.hp=Math.max(0,a.hp-(guard-atk));}else if(atk>guard){d.hp=Math.max(0,d.hp-(atk-guard));sendToGrave(d,target);}else if(atk<guard){a.hp=Math.max(0,a.hp-(guard-atk));sendToGrave(a,slot);}else{sendToGrave(d,target);sendToGrave(a,slot);}unit.canAttack=false;checkWinner(n);return n;}
function applyVowSynergy(p:PlayerState,c:CardDefinition){if(c.tags?.includes('vow')){const cantors=p.field.filter(u=>u?.cardId==='blood_cantor').length;p.hp=Math.min(START_HP,p.hp+cantors*50);}}
function checkWinner(s:GameState){if(s.players[0].hp<=0||s.players[1].hp<=0){s.winner=s.players[0].hp>0?0:1;s.phase='ended';s.log.unshift(s.winner===0?'Zafer!':'Mağlubiyet.');}}
export function endTurn(s:GameState,cards?:Record<string,CardDefinition>):GameState{if(s.phase!=='main')return s;let n=clone(s);if(cards)n=triggerAbilities(n,n.activePlayer,'turnEnd',cards);n.activePlayer=opponent(n.activePlayer);if(n.activePlayer===n.firstPlayer)n.turn++;n.phase='roll';n.dice=[];return n;}

/** Resolves a card's declarative abilities. Effects with a monster target require a slot;
 * effects without one choose the first legal card, which keeps AI and scripted triggers deterministic. */
function resolveAbility(s:GameState,owner:0|1,ability:CardAbility,cards:Record<string,CardDefinition>,targetSlot?:number){
 const self=s.players[owner],foe=s.players[opponent(owner)];
 for(const op of ability.operations){
  const side=op.target==='opponent'||op.target==='enemyMonster'||op.target==='allEnemyMonsters'||op.target==='attackingMonster'||op.target==='defendingMonster'?foe:self;
 const monsters=op.target==='friendlyMonster'||op.target==='allFriendlyMonsters'?self.field:op.target==='enemyMonster'||op.target==='allEnemyMonsters'||op.target==='attackingMonster'||op.target==='defendingMonster'?foe.field:null;
  const slots=monsters?(op.target==='allFriendlyMonsters'||op.target==='allEnemyMonsters'?monsters.map((u,i)=>u?i:-1).filter(i=>i>=0):[targetSlot!==undefined&&monsters[targetSlot]?targetSlot:monsters.findIndex(Boolean)].filter(i=>i>=0)):[];
  const slot=slots[0]??-1,unit=slot>=0&&monsters?monsters[slot]:null;
  if(monsters===foe.field&&slots.some(i=>foe.field.some((u,j)=>j!==i&&u?.cardId==='AP-CG-006'&&u.position==='defense')))continue;
  const amount=op.amount??0;
  switch(op.kind){
   case'damage':if(op.target==='opponent')foe.hp=Math.max(0,foe.hp-amount);else if(unit){side.hp=Math.max(0,side.hp-amount);}break;
   case'heal':self.hp=Math.min(START_HP,self.hp+amount);break;
   case'gainAp':self.ap=Math.min(MAX_AP,self.ap+amount);break;
   case'loseAp':side.ap=Math.max(0,side.ap-amount);break;
   case'draw':for(let i=0;i<amount;i++)draw(self);break;
   case'discard':for(let i=0;i<amount;i++){const id=self.hand.shift();if(id)self.graveyard.push(id);}break;
   case'discardOpponent':for(let i=0;i<amount;i++){const id=foe.hand.shift();if(id)foe.graveyard.push(id);}break;
   case'destroy':for(const i of slots)sendToGrave(side,i);break;
   case'bounce':if(unit&&side.hand.length<HAND_LIMIT){side.hand.push(unit.cardId);side.field[slot]=null;}break;
   case'buff':for(const i of slots){const u=monsters?.[i];if(u&&(!op.filterTag||cards[u.cardId]?.tags?.includes(op.filterTag)))u.atkBonus=(u.atkBonus??0)+amount;}break;
   case'buffDef':for(const i of slots){const u=monsters?.[i];if(u&&(!op.filterTag||cards[u.cardId]?.tags?.includes(op.filterTag)))u.defBonus=(u.defBonus??0)+amount;}break;
   case'setDefToAtk':for(const i of slots){const u=monsters?.[i],c=u&&cards[u.cardId];if(u&&c&&(!op.filterTag||c.tags?.includes(op.filterTag)))u.defBonus=(u.defBonus??0)+(c.atk??0)-(c.def??0);}break;
   case'debuff':for(const i of slots){const u=monsters?.[i];if(u&&(!op.filterTag||cards[u.cardId]?.tags?.includes(op.filterTag)))u.atkBonus=(u.atkBonus??0)-amount;}break;
   case'freeze':for(const i of slots){const u=monsters?.[i];if(u)u.frost=Math.min(3,u.frost+Math.max(1,amount));}break;
   case'changePosition':for(const i of slots){const u=monsters?.[i];if(u&&!u.faceDown)u.position=u.position==='defense'?'attack':'defense';}break;
   case'revive':case'specialSummon':{const i=self.graveyard.findIndex(id=>(op.target==='friendlyGraveMonster'?cards[id]?.type==='monster':true)&&(!op.filterTag||cards[id]?.tags?.includes(op.filterTag))),open=self.field.findIndex(x=>!x);if(i>=0&&open>=0){const id=self.graveyard.splice(i,1)[0];self.field[open]={instanceId:crypto.randomUUID(),cardId:id,position:'attack',canAttack:false,frost:0};}break;}
   case'returnToHand':case'returnToDeck':{const i=self.graveyard.findIndex(id=>{const type=cards[id]?.type;const targetMatch=op.target==='friendlyGraveMonster'?type==='monster':op.target==='friendlyGraveSpell'?type==='spell':op.target==='friendlyGraveTrap'?type==='trap':op.target==='friendlyGraveRelic'?type==='relic':true;return targetMatch&&(!op.filterTag||cards[id]?.tags?.includes(op.filterTag));});if(i>=0){const[id]=self.graveyard.splice(i,1);if(op.kind==='returnToHand'&&self.hand.length<HAND_LIMIT)self.hand.push(id);else self.deck.push(id);}break;}
   case'search':{const i=self.deck.findIndex(id=>!op.filterTag||op.filterTag==='spell'&&cards[id]?.type==='spell'||op.filterTag==='spellOrRelic'&&['spell','relic'].includes(cards[id]?.type??'')||op.filterTag==='trap'&&cards[id]?.type==='trap'||op.filterTag==='relic'&&cards[id]?.type==='relic'||cards[id]?.tags?.includes(op.filterTag));if(i>=0&&self.hand.length<HAND_LIMIT)self.hand.push(self.deck.splice(i,1)[0]);break;}
   case'summonToken':{const tokenId=op.tokenCardId??'root_token',openSlots=self.field.map((u,i)=>u? -1:i).filter(i=>i>=0);for(let i=0;i<Math.min(amount||1,openSlots.length);i++)self.field[openSlots[i]]={instanceId:crypto.randomUUID(),cardId:tokenId,position:'defense',canAttack:false,frost:0};break;}
   case'banishOpponentGrave':for(let i=0;i<amount;i++){const id=foe.graveyard.shift();if(id)foe.banished.push(id);}break;
   case'negateAttack':if(unit)unit.canAttack=false;break;
  }
 }
 checkWinner(s);
}

/** Activates a face-up field card ability, paying costs before effects and limiting use to once per turn when requested. */
export function activateAbility(s:GameState,cardId:string,abilityIndex:number,cards:Record<string,CardDefinition>,targetSlot?:number):GameState{
 if(s.phase!=='main')return s;const owner=s.activePlayer,p=s.players[owner];
 const unit=p.field.find(x=>x?.cardId===cardId&&!x.faceDown)??p.support.find(x=>x?.cardId===cardId);
 const ability=cards[cardId]?.abilities?.[abilityIndex];if(!unit||!ability||ability.trigger!=='activate'||p.ap<(ability.apCost??0)||p.hp<=(ability.hpCost??0))return s;
 const n=clone(s),np=n.players[owner],nu=[...np.field,...np.support].find(x=>x?.instanceId===unit.instanceId)!;
 if(ability.oncePerTurn&&(nu.abilityUses?.[abilityIndex]??0)>=1)return s;
 np.ap-=ability.apCost??0;np.hp-=ability.hpCost??0;n.apSpentThisTurn+=ability.apCost??0;
 nu.abilityUses??={};nu.abilityUses[abilityIndex]=(nu.abilityUses[abilityIndex]??0)+1;
 resolveAbility(n,owner,ability,cards,targetSlot);n.log.unshift(`${cards[cardId].nameKey} yeteneği etkinleştirildi.`);return n;
}

/** Fires non-activated abilities on eligible face-up cards at a rules event. */
export function triggerAbilities(s:GameState,owner:0|1,trigger:CardAbility['trigger'],cards:Record<string,CardDefinition>,sourceCardId?:string,targetSlot?:number):GameState{
 const n=clone(s),p=n.players[owner];
 const instances=[...p.field,...p.support].filter((u):u is NonNullable<typeof u>=>Boolean(u));
 for(const unit of instances){if(unit.faceDown||sourceCardId&&unit.cardId!==sourceCardId)continue;const abilities=cards[unit.cardId]?.abilities??[];
  abilities.forEach((ability,i)=>{if(ability.trigger!==trigger||(ability.oncePerTurn&&(unit.abilityUses?.[i]??0)>=1)||p.ap<(ability.apCost??0)||p.hp<=(ability.hpCost??0))return;p.ap-=ability.apCost??0;p.hp-=ability.hpCost??0;n.apSpentThisTurn+=ability.apCost??0;unit.abilityUses??={};unit.abilityUses[i]=(unit.abilityUses[i]??0)+1;resolveAbility(n,owner,ability,cards,targetSlot);if((trigger==='onEnemyAttack'||trigger==='onEnemyDirectAttack'||trigger==='onEnemySummon')&&cards[unit.cardId]?.type==='trap'){p.graveyard.push(unit.cardId);const index=p.support.findIndex(x=>x?.instanceId===unit.instanceId);if(index>=0)p.support[index]=null;}});
 }
 return n;
}
