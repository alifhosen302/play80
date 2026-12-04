const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('assets/index.html','utf8');
const allow=fs.readFileSync('android/remote_modules.txt','utf8').trim().split(/\r?\n/);
for(const [name,count,ids] of [['play80_game_interior_styles.js',3,['cwStudioUpdate','p8GameInteriorDesign','p8GamePerformance']],['play80_game_scene_styles.js',17,[]],['play80_main_menu_styles.js',1,[]],['play80_tournament_catalog_styles.js',1,[]]]){
 assert.equal(allow.filter(n=>n===name).length,1);
 assert.equal(html.split('<script src="'+name+'"></script>').length,2);
 const rendered=[]; const anchor={parentNode:{insertBefore(node,reference){assert.equal(reference,anchor);rendered.push(node);}}};
 const document={currentScript:anchor,createElement(tag){assert.equal(tag,'style');return {id:'',textContent:''};}};
 vm.runInNewContext(fs.readFileSync('assets/'+name,'utf8'),{document});
 assert.equal(rendered.length,count);assert.deepEqual(rendered.filter(n=>n.id).map(n=>n.id),ids);
 for(const item of rendered){assert.ok(item.textContent.includes('{'));assert.ok(item.textContent.includes('}'));}
 for(const id of ids)assert.ok(!html.includes('<style id="'+id+'">'));
}
assert.ok(html.indexOf('play80_game_interior_styles.js')<html.indexOf('play80_royal.css'));
assert.ok(html.indexOf('play80_show_rules.js')<html.indexOf('play80_game_scene_styles.js'));
console.log('Signed game presentation module order, registration and fallback source checks passed');
