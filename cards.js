// ======================== CIRCUIT (BOX) ========================
// Conteneur d'exercices = circuit. Paramètres : nom, nb de tours, repos entre tours.
function createBox(parent, cfg) {
    cfg = cfg || {};
    const box = document.createElement('div');
    box.className = 'circuit-box';
    box.dataset.cardType = 'box';
    box.dataset.boxName = cfg.name || 'Circuit';
    box.dataset.rounds = cfg.rounds || 3;
    box.dataset.restSec = (cfg.restSec != null ? cfg.restSec : 60);
    box.innerHTML = `<div class="box-head">
        <input class="box-name" placeholder="Circuit" maxlength="40">
        <label class="box-param" title="Nombre de tours">×<input type="text" class="box-rounds" min="1" max="30"></label>
        <label class="box-param" title="Repos entre les tours (secondes)"><input type="text" class="box-rest" min="0" step="5">s</label>
        <button class="box-del" title="Supprimer le circuit">×</button>
      </div><div class="box-drop"></div>`;
    box.querySelector('.box-name').value = box.dataset.boxName;
    box.querySelector('.box-rounds').value = box.dataset.rounds;
    box.querySelector('.box-rest').value = box.dataset.restSec;
    attachBoxHandlers(box);
    parent.appendChild(box);
    return box;
}
function attachBoxHandlers(box) {
    setupDropZone(box.querySelector('.box-drop'));
    box.querySelector('.box-name').addEventListener('input', e => { box.dataset.boxName = e.target.value; syncClientProgram(); });
    box.querySelector('.box-rounds').addEventListener('input', e => { box.dataset.rounds = parseInt(e.target.value) || 1; syncClientProgram(); });
    box.querySelector('.box-rest').addEventListener('input', e => { box.dataset.restSec = parseInt(e.target.value) || 0; syncClientProgram(); });
    box.querySelector('.box-del').addEventListener('click', e => { e.stopPropagation(); box.remove(); syncClientProgram(); });
    // Empêche le clic sur l'entête d'ouvrir la recherche flottante de la cellule.
    box.querySelector('.box-head').addEventListener('click', e => e.stopPropagation());

    // Poignée de déplacement = le badge 🔁 : déplace TOUT le circuit (avec ses exos).
    const head = box.querySelector('.box-head');
    let handle = box.querySelector('.box-grip');
    if (!handle) {
        handle = document.createElement('span');
        handle.className = 'box-grip';
        handle.textContent = '⠿';
        handle.title = 'Déplacer le circuit';
        head.insertBefore(handle, head.firstChild);
    }
    handle.draggable = true;
    handle.addEventListener('dragstart', e => {
        e.stopPropagation();
        e.dataTransfer.setData('text/plain', 'box:');
        e.dataTransfer.effectAllowed = 'move';
        draggedExo = box; // draggedExo peut être un exercice OU un circuit
        setTimeout(() => box.classList.add('dragging'), 0);
    });
    handle.addEventListener('dragend', () => { box.classList.remove('dragging'); draggedExo = null; syncClientProgram(); });

    // Clic droit sur le circuit → menu copier / coller / dupliquer / supprimer.
    box.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); showBoxContextMenu(e, box); });
}

// ======================== CARTES ========================
function createPlacedExercise(parent, exoId) {
    const data=exerciseLibrary.find(e=>e.id===exoId); if(!data) return;
    const el=document.createElement('div'); el.className='placed-exo';
    el.dataset.id=exoId; el.dataset.name=data.name; el.dataset.emoji=data.emoji; el.dataset.color=data.color;
    el.dataset.trainingMode='normal'; el.dataset.cardType='muscu';
    if (data.unit) el.dataset.unit=data.unit; // ex. 'sec' pour gainage/planche
    el.style.backgroundColor=data.color+"22";
    el.dataset.setsData=JSON.stringify(Array.from({length:data.defaultSets},()=>({reps:data.defaultReps,weight:data.defaultWeight,tech:data.techniques[0]})));
    updateExoDisplay(el); attachMuscuHandlers(el); el.draggable=true;
    parent.appendChild(el);
}
const MODE_BADGES={
    force:     {label:'FORCE', bg:'rgba(255,159,10,0.25)',color:'#ff9f0a'},
    pyramide:  {label:'PYRA',  bg:'rgba(142,166,240,0.2)', color:'var(--accent)'},
    progressif:{label:'PROG',  bg:'rgba(50,215,75,0.2)',  color:'var(--green)'},
    degressif: {label:'DEG',   bg:'rgba(255,69,58,0.2)',  color:'var(--red)'},
};
function updateExoDisplay(el) {
    const sets=JSON.parse(el.dataset.setsData); const mode=el.dataset.trainingMode||'normal';
    const b=MODE_BADGES[mode];
    const badge=b?` <span style="font-size:8px;background:${b.bg};color:${b.color};padding:1px 4px;border-radius:4px;font-weight:700">${b.label}</span>`:'';
    let summary='';
    if (sets.length>0) {
        const u=el.dataset.unit==='sec'?'s':'';
        const sr=sets.every(s=>s.reps===sets[0].reps), sk=sets.every(s=>s.weight===sets[0].weight);
        if (sr&&sk&&sets[0].weight>0) summary=`${sets.length}×${sets[0].reps}${u} · ${sets[0].weight}kg`;
        else if (sr) summary=`${sets.length}×${sets[0].reps}${u}`;
        else summary=`${sets.length} série${sets.length>1?'s':''}`;
    }
    el.innerHTML=`<span><span class="exo-dot" style="background:${el.dataset.color||'var(--text-dim)'}"></span>${el.dataset.name}${badge}</span><span class="card-summary">${summary}</span><span class="delete-btn">×</span>`;
}

function createPlacedRun(parent, runId) {
    const data=runLibrary.find(r=>r.id===runId); if(!data) return;
    const el=document.createElement('div'); el.className='placed-exo placed-run';
    el.dataset.runId=runId; el.dataset.cardType='run'; el.dataset.name=data.name; el.dataset.emoji=data.emoji; el.dataset.color=data.color;
    el.style.backgroundColor=data.color+"22";
    if (data.type==='course')
        el.dataset.runData=JSON.stringify({type:'course',duration:data.defaultDuration,distance:data.defaultDistance,paceMin:data.defaultPaceMin,paceSec:data.defaultPaceSec,rpe:data.defaultRPE,zone:data.zones[0],notes:''});
    else
        el.dataset.runData=JSON.stringify({type:'fractionne',blocs:data.defaultBlocs,distMode:data.defaultDistMode||'time',effortSec:data.defaultEffortSec,effortDist:data.defaultEffortDist||0,recupSec:data.defaultRecupSec,effortPaceMin:data.defaultEffortPaceMin,effortPaceSec:data.defaultEffortPaceSec,recupPaceMin:data.defaultRecupPaceMin,recupPaceSec:data.defaultRecupPaceSec,warmupMin:data.defaultWarmupMin,cooldownMin:data.defaultCooldownMin,zone:data.zones[0],notes:''});
    updateRunDisplay(el); attachRunHandlers(el); el.draggable=true;
    parent.appendChild(el);
}
function updateRunDisplay(el) {
    const d=JSON.parse(el.dataset.runData); let info='';
    if (d.type==='course') { info=`${fmtDuration(d.duration)} · ${fmtPace(d.paceMin,d.paceSec)}`; if(d.distance) info+=` · ${d.distance}km`; }
    else { const es=d.distMode==='distance'?`${d.effortDist}m`:fmtTime(d.effortSec); info=`${d.blocs}×${es} @ ${fmtPace(d.effortPaceMin,d.effortPaceSec)}`; }
    const nh=d.notes?` <span style="font-size:8px;background:rgba(255,255,255,0.1);padding:1px 4px;border-radius:4px;">📝</span>`:'';
    el.innerHTML=`<span><span class="exo-dot" style="background:${el.dataset.color||'var(--text-dim)'}"></span>${el.dataset.name}${nh}</span><span class="card-summary">${info}</span><span class="delete-btn">×</span>`;
}

function createPlacedHyrox(parent, hyroxId) {
    const data=hyroxLibrary.find(h=>h.id===hyroxId); if(!data) return;
    const el=document.createElement('div'); el.className='placed-exo placed-hyrox';
    el.dataset.hyroxId=hyroxId; el.dataset.cardType='hyrox'; el.dataset.name=data.name; el.dataset.emoji=data.emoji; el.dataset.color=data.color;
    el.style.backgroundColor=data.color+"22";
    el.dataset.hyroxData=JSON.stringify({distance:data.defaultDistance,weight:data.defaultWeight||0,targetMin:data.defaultTargetMin,targetSec:data.defaultTargetSec||0,resistance:data.defaultResistance||0,reps:data.defaultReps||0,paceMin:data.defaultPaceMin||5,paceSec:data.defaultPaceSec||0,notes:''});
    updateHyroxDisplay(el); attachHyroxHandlers(el); el.draggable=true;
    parent.appendChild(el);
}
function updateHyroxDisplay(el) {
    const d=JSON.parse(el.dataset.hyroxData); const hd=hyroxLibrary.find(h=>h.id===el.dataset.hyroxId); let info='';
    if (hd?.type==='course_hyrox') info=`${d.distance}m · ${fmtPace(d.paceMin,d.paceSec)}`;
    else if (hd?.type==='reps') { info=d.reps?`${d.reps} reps`:`${d.distance}m`; if(d.weight) info+=` · ${d.weight}kg`; }
    else { info=`${d.distance}m`; if(d.weight) info+=` · ${d.weight}kg`; }
    if (d.targetMin) info+=` (cible ${d.targetMin}:${String(d.targetSec||0).padStart(2,'0')})`;
    el.innerHTML=`<span><span class="exo-dot" style="background:${el.dataset.color||'var(--text-dim)'}"></span>${el.dataset.name}</span><span class="card-summary">${info}</span><span class="delete-btn">×</span>`;
}

function createPlacedCardio(parent, cardioId) {
    const data=cardioLibrary.find(c=>c.id===cardioId); if(!data) return;
    const el=document.createElement('div'); el.className='placed-exo placed-cardio';
    el.dataset.cardioId=cardioId; el.dataset.cardType='cardio'; el.dataset.name=data.name; el.dataset.emoji=data.emoji; el.dataset.color=data.color;
    el.style.backgroundColor=data.color+"22";
    el.dataset.cardioData=JSON.stringify({duration:data.defaultDuration||0,distance:data.defaultDistance||0,reps:data.defaultReps||0,weight:data.defaultWeight||0,resistance:data.defaultResistance||0,notes:''});
    updateCardioDisplay(el); attachCardioHandlers(el); el.draggable=true;
    parent.appendChild(el);
}
function updateCardioDisplay(el) {
    const d=JSON.parse(el.dataset.cardioData); const cd=cardioLibrary.find(c=>c.id===el.dataset.cardioId); let info='';
    if (d.duration) info+=`${d.duration}min`;
    if (d.distance) info+=(info?' · ':'')+`${d.distance}m`;
    if (d.reps) info+=(info?' · ':'')+`${d.reps} reps`;
    if (d.weight&&cd?.type!=='machine') info+=` · ${d.weight}kg`;
    el.innerHTML=`<span><span class="exo-dot" style="background:${el.dataset.color||'var(--text-dim)'}"></span>${el.dataset.name}</span><span class="card-summary">${info||'—'}</span><span class="delete-btn">×</span>`;
}