// UI shell only. The approved M1.2 scene and test controls run unchanged.
const $=id=>document.getElementById(id),panel=$('labPanel'),toggle=$('labToggle'),close=$('labClose'),full=$('fullscreen');
function open(){if(!panel.open){panel.showModal();toggle.setAttribute('aria-expanded','true');}}
function shut(){if(panel.open)panel.close();}
toggle.addEventListener('click',open);close.addEventListener('click',shut);
panel.addEventListener('close',()=>{toggle.setAttribute('aria-expanded','false');toggle.focus({preventScroll:true});});
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)shut();}});
const syncFull=()=>{const on=!!document.fullscreenElement;full.setAttribute('aria-pressed',String(on));full.textContent=on?'Sair da tela cheia':'Tela cheia';};
if(!document.fullscreenEnabled||!document.documentElement.requestFullscreen){full.hidden=true;}else{full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{full.title='Tela cheia indisponível neste navegador.';}syncFull();});document.addEventListener('fullscreenchange',syncFull);}
const updateTitle=()=>{$('sceneTitle').textContent=$('region').selectedOptions[0].textContent.replace(' (teste)','');};
$('region').addEventListener('change',updateTitle);updateTitle();
