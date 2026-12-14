// ======================== EXPORT ========================
function computeProgression(config, blocIndex, step) {
    const s=step||1; const round=v=>Math.round(v/s)*s;
    if (!config||config.type==='none') return 0;
    if (config.type==='linear') return round(blocIndex*(config.increment||s));
    if (config.type==='logarithmic'){const A=config.amplitude||(config.target-config.current)*0.5;const k=config.speed||0.5;return round(A*Math.log(1+k*blocIndex));}
    if (config.type==='asymptotic'){const tg=config.target||(config.current*1.2);const cur=config.current||0;const sp=config.speed||0.15;return round((tg-(tg-cur)*Math.exp(-sp*blocIndex))-cur);}
    return 0;
}

function openProgressionModal() {
    const muscuIds=[...new Set(Array.from(document.querySelectorAll('.placed-exo[data-card-type="muscu"]')).map(el=>el.dataset.id))];
    const hasOther=document.querySelectorAll('.placed-run,.placed-hyrox,.placed-cardio').length>0;
    const totalWeeks=tbody.rows.length;
    const totalDays=Array.from(tbody.rows).reduce((a,row)=>{for(let d=1;d<=7;d++)if(row.cells[d].querySelectorAll('.placed-exo').length)a++;return a;},0);
    const totalExos=document.querySelectorAll('.placed-exo').length;
    const list=document.getElementById('prog-list'); list.innerHTML='';
    if (!muscuIds.length&&!hasOther){
        list.innerHTML='<div style="color:var(--text-dim);text-align:center;padding:30px;font-size:13px;">Le tableau est vide. Ajoutez des exercices avant d\'exporter.</div>';
        document.getElementById('modal-prog-overlay').style.display='flex'; return;
    }
    const sumDiv=document.createElement('div');
    sumDiv.style.cssText='display:flex;gap:10px;padding:12px 0 16px 0;border-bottom:1px solid var(--divider);margin-bottom:16px;flex-wrap:wrap;';
    sumDiv.innerHTML=[{label:'Semaines',val:totalWeeks,color:'var(--accent)'},{label:'Séances',val:totalDays,color:'var(--green)'},{label:'Séances/sem.',val:(totalDays/totalWeeks).toFixed(1),color:'var(--text-dim)'},{label:'Exercices',val:totalExos,color:'var(--orange)'}].map(s=>`<div style="flex:1;min-width:80px;background:var(--bg-2);border-radius:var(--radius);padding:10px;text-align:center;"><div style="font-size:18px;font-weight:800;color:${s.color}">${s.val}</div><div style="font-size:10px;color:var(--text-dim);text-transform:uppercase;letter-spacing:0.4px;margin-top:3px;">${s.label}</div></div>`).join('');
    list.appendChild(sumDiv);
    document.getElementById('modal-prog-overlay').style.display='flex';
}

// ======================== EXPORT COMPLET DU PROGRAMME ========================
// Source unique utilisée par la synchro live (vue client) et la vue client. Respecte l'ordre des items de 1er niveau et les circuits (box).
// Lien vidéo de l'exercice (depuis la bibliothèque), copié dans le programme exporté :
// la vue client l'affiche (bouton « ? ») même sans bibliotheque.json à côté.
function _libVideo(el) {
    const t = el.dataset.cardType;
    const lib = t === 'muscu' ? exerciseLibrary : t === 'run' ? runLibrary : t === 'hyrox' ? hyroxLibrary : t === 'cardio' ? cardioLibrary : [];
    const id = t === 'muscu' ? el.dataset.id : t === 'run' ? el.dataset.runId : t === 'hyrox' ? el.dataset.hyroxId : el.dataset.cardioId;
    const m = (lib || []).find(x => x.id === id);
    return m && m.video ? m.video : undefined;
}
function _exportItemFromEl(el) {
    const item = { cardType: el.dataset.cardType };
    if (el.dataset.cardType === 'muscu') {
        item.id = el.dataset.id; item.name = el.dataset.name; item.emoji = el.dataset.emoji; item.color = el.dataset.color;
        item.materielId = (exerciseLibrary.find(e => e.id === el.dataset.id) || {}).materielId || null; item.trainingMode = el.dataset.trainingMode || 'normal';
        if (el.dataset.unit) item.unit = el.dataset.unit;
        item.pyramideConfig = el.dataset.pyramideConfig || null;
        item.progressionConfig = el.dataset.progressionConfig ? (function(){try{return JSON.parse(el.dataset.progressionConfig);}catch(e){return null;}})() : null;
        try { item.sets = JSON.parse(el.dataset.setsData); } catch(e) { item.sets = []; }
    } else if (el.dataset.cardType === 'run') {
        item.name = el.dataset.name; item.emoji = el.dataset.emoji; item.color = el.dataset.color; item.runId = el.dataset.runId;
        try { item.runData = JSON.parse(el.dataset.runData); } catch(e) { item.runData = {}; }
    } else if (el.dataset.cardType === 'hyrox') {
        item.name = el.dataset.name; item.emoji = el.dataset.emoji; item.color = el.dataset.color; item.hyroxId = el.dataset.hyroxId;
        try { item.hyroxData = JSON.parse(el.dataset.hyroxData); } catch(e) { item.hyroxData = {}; }
    } else if (el.dataset.cardType === 'cardio') {
        item.name = el.dataset.name; item.emoji = el.dataset.emoji; item.color = el.dataset.color; item.cardioId = el.dataset.cardioId;
        try { item.cardioData = JSON.parse(el.dataset.cardioData); } catch(e) { item.cardioData = {}; }
    } else { return null; }
    const video = _libVideo(el); if (video) item.video = video;
    return item;
}
function exportProgramData() {
    // Exporter toutes les semaines
    const weeks = [];
    for (let i = 0; i < tbody.rows.length; i++) {
        const row = tbody.rows[i];
        const days = {};
        DAYS.forEach((dayName, idx) => {
            const cell = row.cells[idx + 1];
            const items = [];
            // Items de 1er niveau, dans l'ordre : exercices ET circuits (box).
            Array.from(cell.children).forEach(ch => {
                if (ch.classList.contains('placed-exo')) {
                    const it = _exportItemFromEl(ch); if (it) items.push(it);
                } else if (ch.classList.contains('circuit-box')) {
                    items.push({
                        cardType: 'box',
                        name: ch.dataset.boxName || 'Circuit',
                        rounds: parseInt(ch.dataset.rounds) || 1,
                        restSec: parseInt(ch.dataset.restSec) || 0,
                        items: Array.from(ch.querySelectorAll('.box-drop > .placed-exo')).map(_exportItemFromEl).filter(Boolean)
                    });
                }
            });
            days[dayName] = items;
        });
        weeks.push({
            week: i + 1,
            deload: row.cells[0].getAttribute('data-deload') === 'true',
            days: days
        });
    }
    
    const startDate = document.getElementById('start-date').value;
    const maxTargetsData = JSON.parse(localStorage.getItem('benchmaster_maxes') || '{}');
    const progName = currentProgName || 'mon_programme';
    
    return {
        programName: progName,
        startDate: startDate,
        weeks: weeks,
        maxTargets: maxTargetsData,
        progressionConfig: progressionConfig || {},
        programNotes: programNotes || ''
    };
}

// mode : 'download' (fichier .json) ou 'mail' (partage vers Mail avec le .json en pièce jointe)
function confirmExport(mode='download'){
    const pC=progressionConfig||{}; // progression définie par exercice (plus dans l'export)
    const sdi=document.getElementById('start-date').value;const sd=sdi?new Date(sdi+'T00:00:00'):null;
    const program={exportDate:new Date().toISOString(),programName:currentProgName,programNotes,startDate:sd?sd.toISOString():null,maxTargets,progressionConfig:pC,
        weeks:Array.from(tbody.rows).map((row,idx)=>{
            const wc=row.cells[0];const isDl=wc.getAttribute('data-deload')==='true';
            let wsd=null;if(sd){wsd=new Date(sd);wsd.setDate(wsd.getDate()+idx*7);}
            const exportEl=el=>{const it=_exportElRaw(el);if(it){const v=_libVideo(el);if(v)it.video=v;}return it;};
            const _exportElRaw=el=>{
                if(el.dataset.cardType==='muscu'){const em=exerciseLibrary.find(e=>e.id===el.dataset.id);const mt=em?materiels.find(m=>m.id===em.materielId):null;return{cardType:'muscu',id:el.dataset.id,name:el.dataset.name,emoji:el.dataset.emoji,color:el.dataset.color,materielId:em?em.materielId:null,step:mt?mt.step:1,unit:em&&em.unit?em.unit:undefined,trainingMode:el.dataset.trainingMode||'normal',pyramideConfig:el.dataset.pyramideConfig?JSON.parse(el.dataset.pyramideConfig):null,progressionConfig:pC[el.dataset.id]||{type:'none'},sets:JSON.parse(el.dataset.setsData)};}
                if(el.dataset.cardType==='run'){const rm=runLibrary.find(r=>r.id===el.dataset.runId);return{cardType:'run',runId:el.dataset.runId,name:el.dataset.name,emoji:el.dataset.emoji,color:el.dataset.color,type:rm?rm.type:'course',zones:rm?rm.zones:[],runData:JSON.parse(el.dataset.runData)};}
                if(el.dataset.cardType==='hyrox'){const hm=hyroxLibrary.find(h=>h.id===el.dataset.hyroxId);return{cardType:'hyrox',hyroxId:el.dataset.hyroxId,name:el.dataset.name,emoji:el.dataset.emoji,color:el.dataset.color,type:hm?hm.type:null,hyroxData:JSON.parse(el.dataset.hyroxData)};}
                if(el.dataset.cardType==='cardio'){const cm=cardioLibrary.find(c=>c.id===el.dataset.cardioId);return{cardType:'cardio',cardioId:el.dataset.cardioId,name:el.dataset.name,emoji:el.dataset.emoji,color:el.dataset.color,type:cm?cm.type:null,cardioData:JSON.parse(el.dataset.cardioData)};}
                return null;
            };
            const days={};
            for(let d=1;d<=7;d++){
                const cell=row.cells[d];const di=[];
                Array.from(cell.children).forEach(ch=>{
                    if(ch.classList.contains('placed-exo')){const it=exportEl(ch);if(it)di.push(it);}
                    else if(ch.classList.contains('circuit-box'))di.push({cardType:'box',name:ch.dataset.boxName||'Circuit',rounds:parseInt(ch.dataset.rounds)||1,restSec:parseInt(ch.dataset.restSec)||0,items:Array.from(ch.querySelectorAll('.box-drop > .placed-exo')).map(exportEl).filter(Boolean)});
                });
                if(di.length)days[DAYS[d-1]]=di;
            }
            const wd={week:idx+1,deload:isDl,days};if(wsd)wd.startDate=wsd.toISOString().split('T')[0];return wd;
        })
    };
    const sn=currentProgName.replace(/[^a-z0-9_\-]/gi,'_').toLowerCase()||'programme';
    const json=JSON.stringify(program,null,4);
    closeModals(); // avant l'envoi : le mail peut ouvrir sa propre fenêtre
    if(mode==='mail') sendProgramByMail(json, sn+'.json', currentProgName||sn);
    else if(mode==='github') pushProgramToGitHub(json, sn+'.json');
    else downloadProgramFile(json, sn+'.json');
    syncClientProgram(); // Mise à jour après export
}

function downloadProgramFile(json, fileName){
    const blob=new Blob([json],{type:'application/json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fileName;a.click();
    // Délai long : sur iPhone, Safari demande confirmation avant de télécharger.
    setTimeout(()=>URL.revokeObjectURL(a.href),300000);
}

// ======================== ENVOI PAR MAIL ========================
// Une page web ne peut pas ouvrir Mail avec à la fois le destinataire ET une pièce jointe.
// • iPhone (feuille de partage iOS) : le .json part en pièce jointe, l'objet est proposé,
//   et l'adresse est copiée dans le presse-papiers (à coller dans « À »). Nécessite HTTPS.
// • Sinon (ordinateur…) : le .json est téléchargé et le mail s'ouvre avec destinataire + objet ;
//   il reste à joindre le fichier.
const EXPORT_MAIL_TO='mxvf.share@gmail.com';
const EXPORT_MAIL_BODY='WeEeEeeee FDP, oublie pas de mettre la PJ.';
function sendProgramByMail(json, fileName, progName){
    const subject=`plan de ${progName}`;
    // Le partage de fichiers n'existe qu'en HTTPS (pas sur http://IP-locale).
    // On essaie plusieurs types : certains navigateurs refusent application/json.
    let file=null;
    if(window.isSecureContext&&navigator.share&&navigator.canShare){
        for(const type of ['application/json','text/plain','']){
            try{ const f=new File([json],fileName,type?{type}:{}); if(navigator.canShare({files:[f]})){ file=f; break; } }catch(e){}
        }
    }
    if(file){
        try{ navigator.clipboard&&navigator.clipboard.writeText(EXPORT_MAIL_TO).catch(()=>{}); }catch(e){}
        navigator.share({files:[file],title:subject,text:EXPORT_MAIL_BODY})
            .catch(err=>{ if(err&&err.name!=='AbortError') mailFallback(json,fileName,subject); });
        return;
    }
    mailFallback(json,fileName,subject);
}
// Télécharge le .json, puis affiche une fenêtre avec le bouton « Ouvrir le mail ».
// On n'ouvre plus le mail automatiquement : sur iPhone ça interrompait le téléchargement.
function mailFallback(json, fileName, subject){
    downloadProgramFile(json,fileName);
    const href=`mailto:${EXPORT_MAIL_TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(EXPORT_MAIL_BODY)}`;
    let ov=document.getElementById('modal-mail-overlay');
    if(!ov){ ov=document.createElement('div'); ov.id='modal-mail-overlay'; ov.className='modal-overlay'; document.body.appendChild(ov); }
    ov.innerHTML=`<div class="modal" style="width:420px;">
        <div class="modal-header"><h3 style="margin:0;font-size:15px;font-weight:700;">Envoyer par mail</h3></div>
        <div class="modal-body" style="padding:18px 20px;font-size:14px;line-height:1.5;color:var(--text-2);">
            1. Le fichier <b></b> se télécharge (confirme si ton téléphone le demande).<br>
            2. Ouvre le mail, puis ajoute le fichier en pièce jointe.
        </div>
        <div class="modal-footer"><button class="btn-cancel-main" data-act="close">Fermer</button><button class="btn-cancel-main" data-act="dl" style="color:var(--text);">Re-télécharger</button><a class="btn-save-main" style="text-decoration:none;display:inline-flex;align-items:center;" href="" target="_top">Ouvrir le mail</a></div>
    </div>`;
    ov.querySelector('.modal-body b').textContent=fileName;
    ov.querySelector('a.btn-save-main').href=href;
    ov.querySelector('[data-act="close"]').onclick=()=>{ov.style.display='none';};
    ov.querySelector('[data-act="dl"]').onclick=()=>downloadProgramFile(json,fileName);
    ov.querySelector('a.btn-save-main').addEventListener('click',()=>setTimeout(()=>{ov.style.display='none';},300));
    ov.style.display='flex';
}

// ======================== POUSSER SUR GITHUB ========================
// Publie le .json dans le dépôt des programmes (mxv-training/plan) via l'API GitHub.
// Marche sur ordinateur et téléphone. Il faut un jeton GitHub (fine-grained) avec
// l'accès « Contents : Read and write » sur ce dépôt ; il est saisi une fois et
// gardé sur l'appareil (localStorage).
const GH_REPO='mxv-training/plan', GH_BRANCH='main', GH_TOKEN_KEY='benchmaster_github_token';
const GH_VIEW_BASE='https://mxv-training.github.io/plan/view.html?file=';

function _ghModal(html){
    let ov=document.getElementById('modal-gh-overlay');
    if(!ov){ov=document.createElement('div');ov.id='modal-gh-overlay';ov.className='modal-overlay';ov.style.zIndex='3100';document.body.appendChild(ov);}
    ov.innerHTML=`<div class="modal" style="width:460px;">${html}</div>`;
    ov.style.display='flex';
    ov.querySelectorAll('[data-act="close"]').forEach(b=>b.onclick=()=>{ov.style.display='none';});
    return ov;
}
function _ghHeader(title,sub){return `<div class="modal-header"><div><h3 style="margin:0;font-size:15px;font-weight:700;">${title}</h3>${sub?`<small style="color:var(--text-dim)">${sub}</small>`:''}</div></div>`;}
function _b64(str){const bytes=new TextEncoder().encode(str);let bin='';for(let i=0;i<bytes.length;i+=0x8000)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));return btoa(bin);}

function pushProgramToGitHub(json,fileName){
    const token=localStorage.getItem(GH_TOKEN_KEY);
    if(!token){_askGitHubToken(()=>pushProgramToGitHub(json,fileName));return;}
    _ghPush(json,fileName,token);
}

function _askGitHubToken(onSaved,errorMsg){
    const ov=_ghModal(`${_ghHeader('Connexion à GitHub','Une seule fois sur cet appareil')}
        <div class="modal-body" style="padding:16px 20px;font-size:13px;line-height:1.55;color:var(--text-2);">
            ${errorMsg?`<div style="color:var(--red);margin-bottom:10px;">${errorMsg}</div>`:''}
            Colle un <b>jeton GitHub</b> qui peut écrire dans <b>${GH_REPO}</b>.<br>
            <span style="color:var(--text-dim)">Pour le créer : GitHub → Settings → Developer settings → Fine-grained tokens → <i>Generate new token</i>. Choisis le propriétaire <b>mxv-training</b>, le dépôt <b>plan</b> uniquement, et la permission <b>Contents : Read and write</b>.</span>
            <input id="gh-token-input" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…" style="width:100%;margin-top:12px;background:var(--card-2);border:1px solid var(--divider-2);border-radius:10px;color:var(--text);padding:11px 12px;font-size:16px;font-family:inherit;outline:none;">
            <div style="color:var(--text-dim);font-size:11px;margin-top:6px;">Le jeton reste uniquement sur cet appareil.</div>
        </div>
        <div class="modal-footer"><button class="btn-cancel-main" data-act="close">Annuler</button><button class="btn-save-main" data-act="save">Enregistrer</button></div>`);
    const inp=ov.querySelector('#gh-token-input');
    setTimeout(()=>inp.focus(),50);
    const save=()=>{const v=inp.value.trim();if(!v){inp.focus();return;}localStorage.setItem(GH_TOKEN_KEY,v);ov.style.display='none';onSaved&&onSaved();};
    ov.querySelector('[data-act="save"]').onclick=save;
    inp.addEventListener('keydown',e=>{if(e.key==='Enter')save();});
}

async function _ghPush(json,fileName,token){
    const ov=_ghModal(`${_ghHeader('Pousser sur GitHub',`${GH_REPO} · ${fileName}`)}
        <div class="modal-body" style="padding:22px 20px;font-size:14px;color:var(--text-2);">Envoi en cours…</div>`);
    const body=ov.querySelector('.modal-body');
    const api=`https://api.github.com/repos/${GH_REPO}/contents/${encodeURIComponent(fileName)}`;
    const headers={'Authorization':`Bearer ${token}`,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};
    // En cas d'erreur : « Changer le jeton » (puis on renvoie le même fichier) ou « Fermer ».
    const fail=(msg,tokenIssue)=>{
        body.innerHTML=`<div style="color:var(--red);">${msg}</div>${tokenIssue?'<div style="font-size:12px;color:var(--text-dim);margin-top:8px;line-height:1.5;">Si tu as créé un nouveau jeton, touche « Changer le jeton » pour le coller.</div>':''}`;
        ov.querySelector('.modal').insertAdjacentHTML('beforeend',`<div class="modal-footer"><button class="btn-cancel-main" data-act="close">Fermer</button><button class="${tokenIssue?'btn-save-main':'btn-cancel-main'}" data-act="retoken" ${tokenIssue?'':'style="color:var(--text);"'}>Changer le jeton</button></div>`);
        ov.querySelector('[data-act="close"]').onclick=()=>{ov.style.display='none';};
        ov.querySelector('[data-act="retoken"]').onclick=()=>{localStorage.removeItem(GH_TOKEN_KEY);ov.style.display='none';_askGitHubToken(()=>pushProgramToGitHub(json,fileName));};
    };
    try{
        // Le fichier existe-t-il déjà ? (il faut son « sha » pour le remplacer)
        let sha=null;
        const g=await fetch(`${api}?ref=${GH_BRANCH}&t=${Date.now()}`,{headers,cache:'no-store'});
        if(g.status===401){localStorage.removeItem(GH_TOKEN_KEY);ov.style.display='none';_askGitHubToken(()=>pushProgramToGitHub(json,fileName),'Jeton refusé par GitHub (expiré ou invalide). Colle un nouveau jeton.');return;}
        if(g.ok){sha=(await g.json()).sha;}
        else if(g.status!==404){fail(g.status===403?'Accès refusé : le jeton n\'a pas le droit d\'écrire dans ce dépôt.':`Erreur GitHub (${g.status}).`,g.status===403);return;}
        if(sha&&!confirm(`« ${fileName} » existe déjà sur GitHub. Le remplacer ?`)){ov.style.display='none';return;}
        const r=await fetch(api,{method:'PUT',headers,body:JSON.stringify({
            message:`${sha?'Mise à jour':'Ajout'} de ${fileName} depuis l'éditeur`,
            content:_b64(json),branch:GH_BRANCH,...(sha?{sha}:{})
        })});
        if(r.status===401){localStorage.removeItem(GH_TOKEN_KEY);ov.style.display='none';_askGitHubToken(()=>pushProgramToGitHub(json,fileName),'Jeton refusé par GitHub (expiré ou invalide). Colle un nouveau jeton.');return;}
        if(r.status===403||r.status===404){fail('Accès refusé : le jeton n\'a pas le droit d\'écrire dans ce dépôt (permission « Contents : Read and write » sur mxv-training/plan).',true);return;}
        if(r.status===409){fail('Le fichier a changé sur GitHub pendant l\'envoi. Réessaie.');return;}
        if(!r.ok){fail(`Erreur GitHub (${r.status}).`);return;}
        const link=GH_VIEW_BASE+encodeURIComponent(fileName);
        body.innerHTML=`<div style="color:var(--green);font-weight:700;margin-bottom:8px;">✓ ${fileName} ${sha?'mis à jour':'ajouté'} sur GitHub</div>
            <div style="font-size:12px;color:var(--text-dim);line-height:1.5;">Le lien client se met à jour d'ici une minute environ :</div>
            <div style="margin-top:8px;font-size:12px;word-break:break-all;background:var(--card-2);border:1px solid var(--divider-2);border-radius:8px;padding:8px 10px;color:var(--text-2);">${link}</div>`;
        ov.querySelector('.modal').insertAdjacentHTML('beforeend',`<div class="modal-footer"><button class="btn-cancel-main" data-act="forget" style="margin-right:auto;font-size:11px;">Changer le jeton</button><button class="btn-cancel-main" data-act="copy" style="color:var(--text);">Copier le lien</button><button class="btn-save-main" data-act="close">OK</button></div>`);
        ov.querySelector('[data-act="close"]').onclick=()=>{ov.style.display='none';};
        ov.querySelector('[data-act="forget"]').onclick=()=>{localStorage.removeItem(GH_TOKEN_KEY);ov.style.display='none';_askGitHubToken(null);};
        ov.querySelector('[data-act="copy"]').onclick=async e=>{
            let ok=false;try{await navigator.clipboard.writeText(link);ok=true;}catch(err){}
            if(!ok){const ta=document.createElement('textarea');ta.value=link;ta.style.cssText='position:fixed;opacity:0;font-size:16px';document.body.appendChild(ta);ta.select();try{ok=document.execCommand('copy');}catch(err){}ta.remove();}
            e.target.textContent=ok?'Copié ✓':'Copie impossible';
        };
        // Intégré au dashboard : on rafraîchit sa liste
        try{if(window.parent!==window&&typeof window.parent.load==='function')setTimeout(()=>window.parent.load(),1500);}catch(err){}
    }catch(err){
        fail('Impossible de joindre GitHub. Vérifie ta connexion.');
    }
}

// ======================== IMPORT ========================
function importProgram(){openImportModal();}
function openImportModal(){document.getElementById('import-error').style.display='none';document.getElementById('import-modal-overlay').style.display='flex';}
function handleImportFile(file){
    if(!file||!file.name.endsWith('.json')){const e=document.getElementById('import-error');e.textContent='Fichier invalide.';e.style.display='block';return;}
    const bn=file.name.replace(/\.json$/i,'');
    const r=new FileReader();
    r.onload=ev=>{try{const p=JSON.parse(ev.target.result);setProgName(bn);document.getElementById('import-modal-overlay').style.display='none';loadProgramIntoTable(p);}catch(err){const e=document.getElementById('import-error');e.textContent='Fichier JSON invalide.';e.style.display='block';}};
    r.readAsText(file);
}
// Appelée par le dashboard (index.html, bouton « Éditer ») : charge un programme déjà lu.
// Attend que la bibliothèque soit chargée (sinon les exercices ne seraient pas recréés).
function loadProgramFromData(program, baseName){
    return new Promise(resolve=>{
        const t0=Date.now();
        const go=()=>{
            if(!exerciseLibrary.length&&Date.now()-t0<10000){setTimeout(go,100);return;}
            const nm=document.getElementById('modal-name-overlay');if(nm)nm.style.display='none';
            loadProgramIntoTable(program);
            // Nom = nom du fichier : le ré-export redonne le même .json (et le même lien client).
            if(baseName)setProgName(baseName);
            if(typeof isMobileView!=='undefined'&&isMobileView&&typeof renderMobileView==='function'){mobileWeekIdx=0;renderMobileView();}
            resolve(true);
        };
        go();
    });
}
function loadProgramIntoTable(program){
    while(tbody.rows.length>0)tbody.deleteRow(0);
    if(program.programName)setProgName(program.programName);
    if(program.programNotes)saveProgramNotes(program.programNotes);
    if(program.maxTargets){Object.assign(maxTargets,program.maxTargets);saveMaxesToStorage();}
    if(program.progressionConfig){Object.assign(progressionConfig,program.progressionConfig);saveProgressionToStorage();}
    if(program.startDate){const d=new Date(program.startDate);document.getElementById('start-date').value=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
    const iPC=program.progressionConfig||{};
    // Convertit un item exporté (sets en tableau…) vers la forme attendue par
    // restoreItemsInCell (données JSON en chaîne). Récursif pour les circuits (box).
    const toRestore = item => {
        if (item.cardType==='box') return {...item, items:(item.items||[]).map(toRestore)};
        if (item.cardType==='muscu'||(!item.cardType&&item.id)) return {...item, cardType:'muscu', setsData:JSON.stringify(item.sets||[]), progressionConfig:JSON.stringify(item.progressionConfig||iPC[item.id]||{type:'none'}), pyramideConfig:item.pyramideConfig?JSON.stringify(item.pyramideConfig):null};
        if (item.cardType==='run') return {...item, runData:JSON.stringify(item.runData)};
        if (item.cardType==='hyrox') return {...item, hyroxData:JSON.stringify(item.hyroxData)};
        if (item.cardType==='cardio') return {...item, cardioData:JSON.stringify(item.cardioData)};
        return item;
    };
    program.weeks.forEach((wd,idx)=>{
        addRow();
        const row=tbody.rows[idx];const wc=row.cells[0];
        wc.setAttribute('data-deload',wd.deload?'true':'false');
        updateWeekDisplay(wc,wd.week,wd.deload);
        DAYS.forEach((dayName,dIdx)=>{
            const cell=row.cells[dIdx+1];const items=wd.days[dayName]||[];
            restoreItemsInCell(cell, items.map(toRestore));
        });
    });
    updateTableAndDeload();
    syncClientProgram(); // Mise à jour après import
}

// ======================== NOM DU PROGRAMME ========================
function setProgName(name){currentProgName=name||'mon_programme';localStorage.setItem('benchmaster_progname',currentProgName);const el=document.getElementById('prog-name-display');if(el)el.textContent=currentProgName; syncClientProgram();}
function openNameModal(){const inp=document.getElementById('prog-name-input');if(inp)inp.value=currentProgName;document.getElementById('modal-name-overlay').style.display='flex';setTimeout(()=>{if(inp)inp.select();},80);}
function saveProgName(){const val=(document.getElementById('prog-name-input')?.value||'').trim();if(val)setProgName(val);document.getElementById('modal-name-overlay').style.display='none'; syncClientProgram();}