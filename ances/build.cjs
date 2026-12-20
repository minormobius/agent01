const fs=require('fs'),esbuild=require('esbuild');
const source=esbuild.buildSync({entryPoints:['web/main.js'],loader:{'.wasm':'base64','.html':'text'},write:false,bundle:true,minify:true,legalComments:'none',target:'es2020'}).outputFiles[0].text;
const license=fs.readFileSync('node_modules/three/LICENSE','utf8');
fs.writeFileSync('index.html',fs.readFileSync('web/page.html','utf8').replace('/*BUNDLE*/',()=> '/* '+license+' */\n'+source.replace(/[ \t]+$/gm,'').replaceAll('</script','<\\/script')));
