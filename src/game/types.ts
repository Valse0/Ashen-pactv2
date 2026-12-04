export type CardType = 'monster'|'spell'|'trap'|'relic';
export type Position = 'attack'|'defense';
export interface CardDefinition { id:string; type:CardType; cost:number; atk?:number; def?:number; nameKey:string; descriptionKey:string; art:string; faction:string; effect?: CardEffect; trigger?:'onEnemyAttack'; tags?:string[] }
export interface SourceCardRecord { id:string; name:string; nameTr?:string; contributor:string; pool:'core'|'future'; type:string; ap:number|null; atk:number|null; def:number|null; source:string; }
export type CardEffect = {kind:'damage'|'heal'|'buff'|'freeze'|'draw'|'revive'|'store'|'ritual'|'fusion'|'tribute'; amount?:number; target:'opponent'|'self'|'enemyMonster'|'friendlyMonster'; duration?:number};
export interface CardInstance { instanceId:string; cardId:string; position?:Position; canAttack:boolean; frost:number; atkBonus?:number; }
export interface PlayerState { hp:number; ap:number; deck:string[]; hand:string[]; field:(CardInstance|null)[]; support:(CardInstance|null)[]; graveyard:string[]; banished:string[]; stored:string[]; }
export interface GameState { players:[PlayerState,PlayerState]; activePlayer:0|1; turn:number; phase:'roll'|'main'|'ended'; dice:number[]; apBeforeRoll:number; apSpentThisTurn:number; rerollUsed:boolean; winner:0|1|null; firstPlayer:0|1; log:string[]; }
