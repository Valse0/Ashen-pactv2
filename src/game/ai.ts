import type{CardDefinition,GameState}from'./types';
import{attack,beginTurn,endTurn,playCard,summon}from'./engine';
export function takeAiTurn(input:GameState,cards:Record<string,CardDefinition>,random=Math.random):GameState{
 let s=input.phase==='roll'?beginTurn(input,random,cards):input;if(s.phase!=='main'||s.winner!==null)return s;
 const me=s.activePlayer,enemy=(1-me)as 0|1;
 for(let pass=0;pass<2;pass++){
  let progressed=true;
  while(progressed){progressed=false;const p=s.players[me];
   const spells=p.hand.map(id=>cards[id]).filter((c):c is CardDefinition=>!!c&&c.type==='spell'&&!c.continuous&&c.cost<=p.ap).sort((a,b)=>b.cost-a.cost);
   for(const c of spells){const target= s.players[enemy].field.findIndex(Boolean);const needsTarget=c.effect?.target==='enemyMonster';const next=playCard(s,c.id,cards,undefined,needsTarget&&target>=0?target:undefined);if(next!==s){s=next;progressed=true;break;}}
   if(progressed)continue;
   const slot=p.support.findIndex(x=>!x);for(const id of p.hand){const c=cards[id];if(slot>=0&&c&&(['trap','relic'].includes(c.type)||c.continuous)&&c.cost<=p.ap){const next=playCard(s,id,cards,slot);if(next!==s){s=next;progressed=true;break;}}}
   if(progressed)continue;
   const open=s.players[me].field.findIndex(x=>!x),options=s.players[me].hand.map(id=>cards[id]).filter((c):c is CardDefinition=>!!c&&c.type==='monster'&&c.cost<=s.players[me].ap).sort((a,b)=>(b.atk??0)-(a.atk??0));
   if(open>=0&&options.length){const c=options[0],tribute=c.tags?.includes('tribute')?s.players[me].field.findIndex(Boolean):undefined;if(!c.tags?.includes('tribute')||tribute!==-1){const next=summon(s,c.id,cards,open,'attack',tribute);if(next!==s){s=next;progressed=true;}}}
  }
 }
 const attackers=s.players[me].field.map((u,i)=>u?.canAttack&&u.frost===0&&u.position!=='defense'?i:-1).filter(i=>i>=0);
 for(const i of attackers){const ds=s.players[enemy].field.map((u,j)=>u?j:-1).filter(j=>j>=0);s=attack(s,i,ds.length?ds[0]:null,cards);if(s.phase==='ended')return s;}
 return endTurn(s,cards);
}
