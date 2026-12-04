import type {CardDefinition} from './types';
import sourceCardPool from './card-pools.json';
import type {SourceCardRecord} from './types';
import coreCardContent from './core-card-content.json';
import {CORE_ABILITIES,CORE_PASSIVE_IDS} from './core-abilities';
export const sourceCards=sourceCardPool as SourceCardRecord[];
const coreCards=sourceCards.filter(c=>c.pool==='core'&&(CORE_ABILITIES[c.id]||CORE_PASSIVE_IDS.includes(c.id as typeof CORE_PASSIVE_IDS[number]))).map(c=>({
 id:c.id,type:(c.type==='monster'||c.type==='spell'||c.type==='trap'||c.type==='relic'?c.type:'monster') as CardDefinition['type'],cost:c.ap??0,
 ...(c.type==='monster'&&c.atk!==null&&c.def!==null?{atk:c.atk,def:c.def}:{}),
 nameKey:`core_${c.id}_name`,descriptionKey:`core_${c.id}_desc`,descriptionTr:(coreCardContent as Record<string,{descriptionTr:string}>)[c.id]?.descriptionTr??'Bu kart için efekt metni bulunmuyor.',
 art:c.type==='monster'?'phantom':c.type==='spell'?'soul_spell':c.type==='trap'?'trap_rime':'relic_oath',faction:`Core Set · ${c.contributor}`,
 continuous:(coreCardContent as Record<string,{continuous?:boolean}>)[c.id]?.continuous,equipment:(coreCardContent as Record<string,{equipment?:boolean}>)[c.id]?.equipment,
 ...(c.id==='QW-019'?{effect:{kind:'defBuff' as const,amount:200,target:'friendlyMonster' as const}}:{}),
 tags:['coreSet',...((coreCardContent as Record<string,{tags?:string[]}>)[c.id]?.tags??[]),...(c.id==='AP-CG-006'?['targetProtection']:[]),...(c.id==='MA-005'?['frostLock']:[])],...(CORE_ABILITIES[c.id]?{abilities:CORE_ABILITIES[c.id]}:{}),
 ...(c.type==='trap'&&CORE_ABILITIES[c.id]?.some(a=>a.trigger==='onEnemyAttack')?{trigger:'onEnemyAttack' as const}:{})
} satisfies CardDefinition));
export const cards:CardDefinition[]=[
{id:'ashling',type:'monster',cost:180,atk:280,def:220,nameKey:'card_ashling_name',descriptionKey:'card_ashling_desc',art:'ashling',faction:'Közdoğan',tags:['ember','fusionMaterial']},
{id:'cinder_wolf',type:'monster',cost:260,atk:390,def:260,nameKey:'card_cinder_wolf_name',descriptionKey:'card_cinder_wolf_desc',art:'wolf',faction:'Közdoğan',tags:['ember','beast','fusionMaterial']},
{id:'frost_warden',type:'monster',cost:300,atk:340,def:520,nameKey:'card_frost_warden_name',descriptionKey:'card_frost_warden_desc',art:'warden',faction:'Ayaz Muhafızı',tags:['frost','guardian']},
{id:'hollow_archer',type:'monster',cost:320,atk:460,def:250,nameKey:'card_hollow_archer_name',descriptionKey:'card_hollow_archer_desc',art:'archer',faction:'Oyuk Lejyon',tags:['undead','ranged']},
{id:'grave_bailiff',type:'monster',cost:380,atk:430,def:560,nameKey:'card_grave_bailiff_name',descriptionKey:'card_grave_bailiff_desc',art:'bailiff',faction:'Oyuk Lejyon',tags:['undead']},
{id:'blood_cantor',type:'monster',cost:340,atk:400,def:350,nameKey:'card_blood_cantor_name',descriptionKey:'card_blood_cantor_desc',art:'cantor',faction:'Kan Yemini',tags:['vow','soul']},
{id:'reliquary_sentinel',type:'monster',cost:520,atk:620,def:680,nameKey:'card_reliquary_sentinel_name',descriptionKey:'card_reliquary_sentinel_desc',art:'sentinel',faction:'Kül Tarikatı',tags:['relic','tribute']},
{id:'dusk_chimera',type:'monster',cost:600,atk:760,def:660,nameKey:'card_dusk_chimera_name',descriptionKey:'card_dusk_chimera_desc',art:'chimera',faction:'Közdoğan',tags:['ember','fusionResult']},
{id:'ritual_phantom',type:'monster',cost:560,atk:710,def:540,nameKey:'card_ritual_phantom_name',descriptionKey:'card_ritual_phantom_desc',art:'phantom',faction:'Oyuk Lejyon',tags:['undead','ritual']},
{id:'ember_bolt',type:'spell',cost:180,nameKey:'card_ember_bolt_name',descriptionKey:'card_ember_bolt_desc',art:'ember_spell',faction:'Közdoğan',effect:{kind:'damage',amount:320,target:'opponent'},tags:['ember']},
{id:'winter_bind',type:'spell',cost:220,nameKey:'card_winter_bind_name',descriptionKey:'card_winter_bind_desc',art:'frost_spell',faction:'Ayaz Muhafızı',effect:{kind:'freeze',target:'enemyMonster',duration:2},tags:['frost']},
{id:'soul_harvest',type:'spell',cost:250,nameKey:'card_soul_harvest_name',descriptionKey:'card_soul_harvest_desc',art:'soul_spell',faction:'Oyuk Lejyon',effect:{kind:'draw',amount:2,target:'self'},tags:['undead']},
{id:'grave_return',type:'spell',cost:290,nameKey:'card_grave_return_name',descriptionKey:'card_grave_return_desc',art:'return_spell',faction:'Oyuk Lejyon',effect:{kind:'revive',target:'self'},tags:['undead']},
{id:'pact_of_embers',type:'spell',cost:430,nameKey:'card_pact_of_embers_name',descriptionKey:'card_pact_of_embers_desc',art:'fusion_spell',faction:'Közdoğan',effect:{kind:'fusion',target:'self'},tags:['ember']},
{id:'hollow_rite',type:'spell',cost:390,nameKey:'card_hollow_rite_name',descriptionKey:'card_hollow_rite_desc',art:'ritual_spell',faction:'Oyuk Lejyon',effect:{kind:'ritual',target:'self'},tags:['undead']},
{id:'ash_vault',type:'spell',cost:130,nameKey:'card_ash_vault_name',descriptionKey:'card_ash_vault_desc',art:'vault_spell',faction:'Kül Tarikatı',effect:{kind:'store',target:'self'},tags:['storage']},
{id:'red_mend',type:'spell',cost:210,nameKey:'card_red_mend_name',descriptionKey:'card_red_mend_desc',art:'heal_spell',faction:'Kan Yemini',effect:{kind:'heal',amount:300,target:'self'},tags:['vow']},
{id:'snare_of_rime',type:'trap',cost:180,nameKey:'card_snare_name',descriptionKey:'card_snare_desc',art:'trap_rime',faction:'Ayaz Muhafızı',trigger:'onEnemyAttack',effect:{kind:'freeze',target:'enemyMonster',duration:2},tags:['frost']},
{id:'ember_reliquary',type:'relic',cost:280,nameKey:'card_reliquary_name',descriptionKey:'card_reliquary_desc',art:'relic_ember',faction:'Közdoğan',effect:{kind:'buff',amount:100,target:'friendlyMonster'},tags:['ember']},
{id:'oathstone',type:'relic',cost:240,nameKey:'card_oathstone_name',descriptionKey:'card_oathstone_desc',art:'relic_oath',faction:'Kan Yemini',effect:{kind:'heal',amount:80,target:'self'},tags:['vow','turnHeal']},
{id:'cinder_scout',type:'monster',cost:160,atk:270,def:190,nameKey:'card_cinder_scout_name',descriptionKey:'card_cinder_scout_desc',art:'archer',faction:'Közdoğan'},
{id:'mire_stalker',type:'monster',cost:210,atk:330,def:210,nameKey:'card_mire_stalker_name',descriptionKey:'card_mire_stalker_desc',art:'wolf',faction:'Bataklık Ocağı'},
{id:'rime_fox',type:'monster',cost:180,atk:230,def:300,nameKey:'card_rime_fox_name',descriptionKey:'card_rime_fox_desc',art:'warden',faction:'Ayaz Muhafızı'},
{id:'crypt_sentinel',type:'monster',cost:280,atk:360,def:450,nameKey:'card_crypt_sentinel_name',descriptionKey:'card_crypt_sentinel_desc',art:'sentinel',faction:'Oyuk Lejyon'},
{id:'oathbound_guard',type:'monster',cost:310,atk:390,def:480,nameKey:'card_oathbound_guard_name',descriptionKey:'card_oathbound_guard_desc',art:'bailiff',faction:'Kan Yemini'},
{id:'ember_lancer',type:'monster',cost:350,atk:530,def:290,nameKey:'card_ember_lancer_name',descriptionKey:'card_ember_lancer_desc',art:'cantor',faction:'Közdoğan'},
{id:'hollow_scribe',type:'monster',cost:250,atk:290,def:390,nameKey:'card_hollow_scribe_name',descriptionKey:'card_hollow_scribe_desc',art:'phantom',faction:'Oyuk Lejyon'},
{id:'ash_colossus',type:'monster',cost:490,atk:640,def:560,nameKey:'card_ash_colossus_name',descriptionKey:'card_ash_colossus_desc',art:'chimera',faction:'Kül Tarikatı'},
{id:'moonlit_harrier',type:'monster',cost:380,atk:510,def:330,nameKey:'card_moonlit_harrier_name',descriptionKey:'card_moonlit_harrier_desc',art:'archer',faction:'Ayaz Muhafızı'},
{id:'graveyard_monk',type:'monster',cost:320,atk:370,def:450,nameKey:'card_graveyard_monk_name',descriptionKey:'card_graveyard_monk_desc',art:'cantor',faction:'Oyuk Lejyon'},
{id:'thornback_beast',type:'monster',cost:400,atk:450,def:550,nameKey:'card_thornback_beast_name',descriptionKey:'card_thornback_beast_desc',art:'wolf',faction:'Diken Yurdu'},
{id:'dawn_revenant',type:'monster',cost:520,atk:620,def:520,nameKey:'card_dawn_revenant_name',descriptionKey:'card_dawn_revenant_desc',art:'phantom',faction:'Şafak Yemini'},
{id:'cinder_spark',type:'spell',cost:170,nameKey:'card_cinder_spark_name',descriptionKey:'card_cinder_spark_desc',art:'ember_spell',faction:'Közdoğan',effect:{kind:'damage',amount:250,target:'opponent'},tags:['ember']},
{id:'ashen_mend',type:'spell',cost:200,nameKey:'card_ashen_mend_name',descriptionKey:'card_ashen_mend_desc',art:'heal_spell',faction:'Kan Yemini',effect:{kind:'heal',amount:260,target:'self'},tags:['vow']},
{id:'whispered_insight',type:'spell',cost:230,nameKey:'card_whispered_insight_name',descriptionKey:'card_whispered_insight_desc',art:'soul_spell',faction:'Oyuk Lejyon',effect:{kind:'draw',amount:1,target:'self'},tags:['undead']},
{id:'glacial_mark',type:'spell',cost:220,nameKey:'card_glacial_mark_name',descriptionKey:'card_glacial_mark_desc',art:'frost_spell',faction:'Ayaz Muhafızı',effect:{kind:'freeze',target:'enemyMonster',duration:1},tags:['frost']},
{id:'rime_ambush',type:'trap',cost:220,nameKey:'card_rime_ambush_name',descriptionKey:'card_rime_ambush_desc',art:'trap_rime',faction:'Ayaz Muhafızı',trigger:'onEnemyAttack',effect:{kind:'freeze',target:'enemyMonster',duration:2},tags:['frost']},
{id:'shard_snare',type:'trap',cost:210,nameKey:'card_shard_snare_name',descriptionKey:'card_shard_snare_desc',art:'trap_rime',faction:'Ayaz Muhafızı',trigger:'onEnemyAttack',effect:{kind:'freeze',target:'enemyMonster',duration:1},tags:['frost']},
{id:'ember_charm',type:'relic',cost:260,nameKey:'card_ember_charm_name',descriptionKey:'card_ember_charm_desc',art:'relic_ember',faction:'Közdoğan',effect:{kind:'buff',amount:80,target:'friendlyMonster'},tags:['ember']},
{id:'vowstone_fragment',type:'relic',cost:220,nameKey:'card_vowstone_fragment_name',descriptionKey:'card_vowstone_fragment_desc',art:'relic_oath',faction:'Kan Yemini',effect:{kind:'heal',amount:60,target:'self'},tags:['vow','turnHeal']},
...coreCards,
{id:'root_token',type:'monster',cost:0,atk:90,def:120,nameKey:'core_token_name',descriptionKey:'core_token_desc',descriptionTr:'Jeton yaratığı.',art:'warden',faction:'Jeton',tags:['token','verdant']}
];
export const CARD_BY_ID=Object.fromEntries(cards.map(c=>[c.id,c]));
export const STARTER_DECK=['ashling','ashling','cinder_wolf','cinder_wolf','frost_warden','frost_warden','hollow_archer','hollow_archer','grave_bailiff','blood_cantor','reliquary_sentinel','dusk_chimera','ritual_phantom','ember_bolt','winter_bind','soul_harvest','red_mend','snare_of_rime','pact_of_embers','hollow_rite'];
