const fs=require('fs'),esbuild=require('esbuild');
function bundle(entry){
 const {outputFiles}=esbuild.buildSync({entryPoints:[entry],loader:{'.wasm':'base64','.wav':'base64','.html':'text'},
  write:false,bundle:true,minify:true,legalComments:'none',target:'es2020'});
 return outputFiles[0].text.replace(/[ \t]+$/gm,'').replaceAll('</script','<\\/script');
}
const license=['node_modules/three/LICENSE','../studio/vendor/pfsynth/LICENSE'].map(file=>fs.readFileSync(file,'utf8')).join('\n');
fs.writeFileSync('index.html',fs.readFileSync('web/page.html','utf8')
 .replace('/*SCORE*/',()=>bundle('music/worker.js'))
 .replace('/*BUNDLE*/',()=> '/* '+license+' */\n'+bundle('web/main.js')));
