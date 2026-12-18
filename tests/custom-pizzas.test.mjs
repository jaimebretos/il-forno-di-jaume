import test from 'node:test';
import assert from 'node:assert/strict';
import {priceItems,menu} from '../functions/api/_pricing.js';
const db=(custom)=>({batch:async()=>[],prepare:()=>({bind(){return this},all:async()=>({results:custom===undefined?[]:[{key:'custom_pizzas_enabled',value_json:JSON.stringify(custom)}]})})});
const custom={name:'Pizza a Medida',meta:{dough:'gluten',base:menu.BASES[0].id,cheese:1,toppings:{}}};
const classic={name:menu.CLASSICS[0].name,meta:{dough:'gluten',classicId:menu.CLASSICS[0].id}};
test('custom pies are disabled by default and when false',async()=>{for(const flag of [undefined,false,'true'])await assert.rejects(priceItems(db(flag),[custom]),/personalizadas no están disponibles/)});
test('enabled custom pies and classic cart lines price normally',async()=>{assert.equal((await priceItems(db(true),[custom]))[0].meta.base,custom.meta.base);for(const flag of [true,false,undefined])assert.equal((await priceItems(db(flag),[classic]))[0].price,menu.CLASSICS[0].price)});
test('custom topping counts still validated',async()=>{await assert.rejects(priceItems(db(true),[{...custom,meta:{...custom.meta,toppings:{[menu.INGREDIENTS[0].id]:3}}}]),/ingredientes/)});
