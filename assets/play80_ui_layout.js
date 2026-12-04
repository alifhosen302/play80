/* Signed layout and exact-source translations. Defaults preserve current appearance.
 * Change presentation only. Existing handlers, disabled/hidden states, role checks,
 * transaction semantics, game rules and server outcomes remain in the bundled application.
 * Rule translations must be reviewed against the exact original rule and server contract.
 */
(function(root){
'use strict';
const config=Object.freeze({
 language:'en',
 translations:Object.freeze({}),
 gameOrder:Object.freeze([]),
 tabOrder:Object.freeze([]),
 menuOrder:Object.freeze([]),
 quickOrder:Object.freeze([]),
 gameLabels:Object.freeze({}),
 menuLabels:Object.freeze({})
});
const safeText=(value,limit=120)=>typeof value==='string'&&value.trim()&&value.length<=limit&&!/[\u0000-\u001f\u007f]/.test(value);
function translated(value,table=config.translations){
 return typeof value==='string'&&Object.prototype.hasOwnProperty.call(table,value)&&safeText(table[value],1800)?table[value]:value;
}
function rankChildren(parent,order,keyOf){
 if(!parent||!Array.isArray(order)||!order.length)return;
 const nodes=Array.from(parent.children),rank=new Map();
 for(const key of order.slice(0,80))if(typeof key==='string'&&!rank.has(key))rank.set(key,rank.size);
 const sorted=nodes.map((node,index)=>({node,index,rank:rank.get(keyOf(node))??Number.MAX_SAFE_INTEGER})).sort((a,b)=>a.rank-b.rank||a.index-b.index).map(x=>x.node);
 if(sorted.some((node,i)=>node!==nodes[i]))parent.append(...sorted);
}
function applyMenu(root,quick){
 const labelOf=node=>node.querySelector('.p8-menu-label')?.textContent||'';
 for(const [parent,order] of [[root,config.menuOrder],[quick,config.quickOrder]]){
  rankChildren(parent,order,labelOf);
  for(const node of Array.from(parent?.children||[])){
   const label=node.querySelector('.p8-menu-label');if(!label)continue;
   const key=label.textContent;
   if(Object.prototype.hasOwnProperty.call(config.menuLabels,key)&&safeText(config.menuLabels[key]))label.textContent=config.menuLabels[key];
  }
 }
}
function applyStatic(doc){
 const grid=doc.querySelector('#screen-home .homeGameGrid');
 rankChildren(grid,config.gameOrder,node=>node.dataset.gameId);
 for(const tile of Array.from(grid?.children||[])){
  const key=tile.dataset.gameId,label=tile.querySelector('.gameCard .cardtxt strong');
  if(label&&Object.prototype.hasOwnProperty.call(config.gameLabels,key)&&safeText(config.gameLabels[key]))label.textContent=config.gameLabels[key];
 }
 const tabs=doc.querySelector('.play80TopTabs');rankChildren(tabs,config.tabOrder,node=>node.dataset.mainTab);
}
const api=Object.freeze({language:config.language==='bn'?'bn':'en',translate:translated,rankChildren,applyMenu,applyStatic});
if(typeof module==='object'&&module.exports)module.exports=api;
else{root.Play80UILayout=api;applyStatic(document);}
})(globalThis);
