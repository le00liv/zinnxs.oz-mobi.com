// =============================================================================
// BANCO DE DADOS (INDISPENSÁVEL PARA OS MENUS FUNCIONAREM)
// =============================================================================

const DB_ORIGINS = {
    "academico": { name: "Acadêmico", desc: "Gasta 2 PE para +5 em testes de Intelecto." },
    "agente_saude": { name: "Agente de Saúde", desc: "Soma INT na cura." },
    "atleta": { name: "Atleta", desc: "Gasta 2 PE para +5 em testes físicos." },
    "criminoso": { name: "Criminoso", desc: "+1 item de Categoria I." },
    "cultista": { name: "Cultista", desc: "Começa com Poder Paranormal." },
    "lutar": { name: "Lutador", desc: "+2 dano corpo a corpo." },
    "militar": { name: "Militar", desc: "+2 dano armas de fogo." },
    "policial": { name: "Policial", desc: "+2 Defesa." },
    "teorico": { name: "Teórico", desc: "Resistência mental = INT." },
    "ti": { name: "T.I.", desc: "Tecnologia para tudo." },
    "universitario": { name: "Universitário", desc: "+1 PE e Limite." },
    "vitima": { name: "Vítima", desc: "+1 Sanidade/NEX." }
};

const DB_ITEMS = [
    {n:"Faca", cat:"Arma", d:"1d4 C", w:1}, {n:"Pistola", cat:"Arma", d:"1d12 B", w:1},
    {n:"Fuzil", cat:"Arma", d:"2d10 B", w:2}, {n:"Katana", cat:"Arma", d:"1d10 C", w:1},
    {n:"Proteção Leve", cat:"Prot", d:"+5 Def", def:5, w:2},
    {n:"Proteção Pesada", cat:"Prot", d:"+10 Def", def:10, w:5},
    {n:"Kit Médico", cat:"Item", d:"Cura", w:1}, {n:"Munição", cat:"Item", d:"Balas", w:1}
];

const DB_RITUALS = [
    {n:"Cicatrização", c:"1", el:"Morte"}, {n:"Decadência", c:"1", el:"Morte"},
    {n:"Eletrocussão", c:"1", el:"Energia"}, {n:"Ódio", c:"1", el:"Sangue"},
    {n:"Tela de Ruído", c:"2", el:"Energia"}, {n:"Paradoxo", c:"2", el:"Morte"},
    {n:"Purgatório", c:"2", el:"Sangue"}, {n:"Inexistir", c:"2", el:"Conhecimento"}
];

const DB_ABILITIES = [
    {n:"Ataque Especial", t:"Comb"}, {n:"Perito", t:"Esp"}, {n:"Escolhido", t:"Ocu"},
    {n:"Sangue de Ferro", t:"Geral"}, {n:"Afortunado", t:"Geral"}, {n:"Transcender", t:"Geral"}
];

const SKILLS_LIST = [
    {id:"acrobacia", n:"Acrobacia", a:"agi"}, {id:"adestramento", n:"Adestramento", a:"pre"},
    {id:"atletismo", n:"Atletismo", a:"for"}, {id:"atualidades", n:"Atualidades", a:"int"},
    {id:"ciencia", n:"Ciências", a:"int"}, {id:"crime", n:"Crime", a:"agi"},
    {id:"diplomacia", n:"Diplomacia", a:"pre"}, {id:"enganacao", n:"Enganação", a:"pre"},
    {id:"fortitude", n:"Fortitude", a:"vig"}, {id:"furtividade", n:"Furtividade", a:"agi"},
    {id:"iniciativa", n:"Iniciativa", a:"agi"}, {id:"intimidacao", n:"Intimidação", a:"pre"},
    {id:"intuicao", n:"Intuição", a:"pre"}, {id:"investigacao", n:"Investigação", a:"int"},
    {id:"luta", n:"Luta", a:"for"}, {id:"medicina", n:"Medicina", a:"int"},
    {id:"ocultismo", n:"Ocultismo", a:"int"}, {id:"percepcao", n:"Percepção", a:"pre"},
    {id:"pilotagem", n:"Pilotagem", a:"agi"}, {id:"pontaria", n:"Pontaria", a:"agi"},
    {id:"profissao", n:"Profissão", a:"int"}, {id:"reflexos", n:"Reflexos", a:"agi"},
    {id:"religiao", n:"Religião", a:"pre"}, {id:"sobrevivencia", n:"Sobrevivência", a:"int"},
    {id:"tatica", n:"Tática", a:"int"}, {id:"tecnologia", n:"Tecnologia", a:"int"},
    {id:"vontade", n:"Vontade", a:"pre"}
];

// =============================================================================
// APP LOGIC
// =============================================================================

class App {
    constructor() {
        this.data = { inventory: [], rituals: [], abilities: [] };
        // Inicializa ao carregar
        document.addEventListener('DOMContentLoaded', () => this.init());
    }

    init() {
        this.populateDropdowns();
        this.renderSkills();
        
        const saved = localStorage.getItem('oz_mobile_data');
        if(saved) this.loadFromJSON(JSON.parse(saved));
        else this.calcStats();
    }

    populateDropdowns() {
        // Origens
        const orgSel = document.getElementById('char_origin');
        orgSel.innerHTML = ""; // Limpa antes
        for (const [key, val] of Object.entries(DB_ORIGINS)) {
            const opt = document.createElement('option'); opt.value = key; opt.innerText = val.name; orgSel.appendChild(opt);
        }
        // NEX
        const nexSel = document.getElementById('char_nex');
        nexSel.innerHTML = "";
        for(let i=5; i<=99; i+=5) {
            const opt = document.createElement('option'); opt.value = i; opt.innerText = i + "%"; nexSel.appendChild(opt);
        }
        // Items
        const itemSel = document.getElementById('db-item-select');
        DB_ITEMS.forEach((i, idx) => {
            const opt = document.createElement('option'); opt.value = idx; opt.innerText = i.n; itemSel.appendChild(opt);
        });
        // Rituais
        const ritSel = document.getElementById('db-ritual-select');
        DB_RITUALS.forEach((r, idx) => {
            const opt = document.createElement('option'); opt.value = idx; opt.innerText = r.n; ritSel.appendChild(opt);
        });
        // Habilidades
        const abSel = document.getElementById('db-ability-select');
        DB_ABILITIES.forEach((a, idx) => {
            const opt = document.createElement('option'); opt.value = idx; opt.innerText = a.n; abSel.appendChild(opt);
        });
    }

    renderSkills() {
        const c = document.getElementById('skills-container');
        c.innerHTML = "";
        SKILLS_LIST.forEach(s => {
            const div = document.createElement('div');
            div.className = 'skill-item'; 
            div.innerHTML = `
                <div><b>${s.n}</b> <small>(${s.a.toUpperCase()})</small></div>
                <div style="display:flex; align-items:center; gap:5px;">
                    <select id="grade_${s.id}" onchange="app.calcStats()" style="width:60px; background:#000; color:#fff; border:1px solid #333;">
                        <option value="0">-</option><option value="5">TR</option><option value="10">VT</option><option value="15">EX</option>
                    </select>
                    <button onclick="app.rollSkill('${s.n}', '${s.a}', 'grade_${s.id}')" style="background:none; border:none; color:#0f8;"><i class="fas fa-dice-d20"></i></button>
                    <span id="total_${s.id}" style="width:25px; text-align:right;">+0</span>
                </div>
            `;
            c.appendChild(div);
        });
    }

    updateOrigin() {
        const key = document.getElementById('char_origin').value;
        const d = DB_ORIGINS[key];
        document.getElementById('origin-desc').innerText = d ? d.desc : "-";
    }

    calcStats() {
        const agi = parseInt(document.getElementById('attr_agi').value)||0;
        const str = parseInt(document.getElementById('attr_for').value)||0;
        const int = parseInt(document.getElementById('attr_int').value)||0;
        const pre = parseInt(document.getElementById('attr_pre').value)||0;
        const vig = parseInt(document.getElementById('attr_vig').value)||0;
        
        const nex = parseInt(document.getElementById('char_nex').value)||5;
        const cls = document.getElementById('char_class').value;
        const lvl = Math.floor(nex/5) || 1;

        let hpB=20, hpL=4, peB=2, peL=2, sanB=12, sanL=3;
        if(cls==='especialista'){hpB=16;hpL=3;peB=3;peL=3;sanB=16;sanL=4;}
        if(cls==='ocultista'){hpB=12;hpL=2;peB=4;peL=4;sanB=20;sanL=5;}
        
        const lC = lvl>0 ? lvl-1 : 0;
        const maxPV = hpB + vig + (lC*(hpL+vig));
        const maxPE = peB + pre + (lC*(peL+pre));
        const maxSAN = sanB + (lC*sanL);

        document.getElementById('pv-total').innerText = maxPV;
        document.getElementById('pe-total').innerText = maxPE;
        document.getElementById('san-total').innerText = maxSAN;

        // Atualizar visual
        this.updateBar('pv', maxPV);
        this.updateBar('san', maxSAN);
        this.updateBar('pe', maxPE);

        // Defesa
        let equipDef = 0;
        this.data.inventory.forEach(i => { if(i.cat==="Prot") equipDef += (i.def||0); });
        document.getElementById('defesa-val').innerText = 10 + agi + equipDef;
        document.getElementById('esquiva-val').innerText = 10 + agi + equipDef + (parseInt(document.getElementById('grade_reflexos').value)||0);
        document.getElementById('limit-pe').innerText = lvl;
        document.getElementById('dt-rituals').innerText = 10 + pre + lvl;

        // Skills
        SKILLS_LIST.forEach(s => {
            const aV = (s.a==='agi'?agi : s.a==='for'?str : s.a==='int'?int : s.a==='pre'?pre : vig);
            const g = parseInt(document.getElementById(`grade_${s.id}`).value)||0;
            document.getElementById(`total_${s.id}`).innerText = "+"+(aV+g);
        });

        // Carga
        let curW = 0; this.data.inventory.forEach(i=>curW+=i.w);
        document.getElementById('load-val').innerText = curW;
        document.getElementById('load-max').innerText = str*5 || 5;
    }

    updateBar(type, maxVal) {
        const curr = document.getElementById(type+'_curr');
        const max = maxVal || parseInt(document.getElementById(type+'-total').innerText);
        let val = parseInt(curr.value);
        if(isNaN(val)) { val = max; curr.value = max; }
        const pct = Math.min(100, Math.max(0, (val/max)*100));
        document.getElementById('bar-'+type).style.width = pct+'%';
    }

    modStat(type, v) {
        const el = document.getElementById(type+'_curr');
        el.value = (parseInt(el.value)||0) + v;
        this.updateBar(type);
    }

    // --- LISTS ---
    renderInventory() {
        const l = document.getElementById('inventory-list');
        const att = document.getElementById('attacks-list');
        l.innerHTML=""; att.innerHTML="";
        this.data.inventory.forEach((i, idx) => {
            const d = document.createElement('div');
            d.className='item-card';
            d.innerHTML = `<span>${i.n}</span> <button style="background:none;border:none;color:#f55;" onclick="app.remItem(${idx})"><i class="fas fa-trash"></i></button>`;
            l.appendChild(d);

            if(i.cat === "Arma") {
                const w = document.createElement('div');
                w.className='item-card';
                w.innerHTML = `<span>${i.n} (${i.d})</span> <button onclick="app.rollDice('${i.d}')" style="background:#333;color:#fff;border:none;padding:5px;"><i class="fas fa-dice"></i></button>`;
                att.appendChild(w);
            }
        });
        this.calcStats();
    }

    addItemDB() {
        const i = document.getElementById('db-item-select').value;
        if(i==="") return;
        this.data.inventory.push({...DB_ITEMS[i]});
        this.renderInventory();
    }
    
    addCustomItem() {
        const n = prompt("Nome:"); if(!n) return;
        this.data.inventory.push({n:n, cat:"Item", w:1});
        this.renderInventory();
    }
    remItem(i) { this.data.inventory.splice(i,1); this.renderInventory(); }

    renderRituals() {
        const l = document.getElementById('rituals-list'); l.innerHTML="";
        this.data.rituals.forEach((r, idx) => {
            const d = document.createElement('div'); d.className='ritual-card';
            d.innerHTML = `<div><b>${r.n}</b> (${r.el})</div><button onclick="app.remRitual(${idx})" style="background:none;border:none;color:#f55;">X</button>`;
            l.appendChild(d);
        });
    }
    addRitualDB() { const i = document.getElementById('db-ritual-select').value; if(i!=="") {this.data.rituals.push(DB_RITUALS[i]); this.renderRituals();} }
    remRitual(i) { this.data.rituals.splice(i,1); this.renderRituals(); }

    renderAbilities() {
        const l = document.getElementById('abilities-list'); l.innerHTML="";
        this.data.abilities.forEach((a, idx) => {
            const d = document.createElement('div'); d.className='item-card';
            d.innerHTML = `<div>${a.n}</div><button onclick="app.remAbility(${idx})" style="background:none;border:none;color:#f55;">X</button>`;
            l.appendChild(d);
        });
    }
    addAbilityDB() { const i = document.getElementById('db-ability-select').value; if(i!=="") {this.data.abilities.push(DB_ABILITIES[i]); this.renderAbilities();} }
    remAbility(i) { this.data.abilities.splice(i,1); this.renderAbilities(); }

    // --- DICE ---
    rollDice(d) {
        const [n,f] = d.split('d').map(Number);
        let t=0, r=[];
        for(let i=0; i<n; i++) { let v=Math.floor(Math.random()*f)+1; r.push(v); t+=v; }
        let cls = (f===20 && t===20) ? "crit" : (f===20 && t===1) ? "fail" : "";
        this.log(d, `[${r}]`, t, cls);
    }
    rollSkill(n, a, gid) {
        const av = parseInt(document.getElementById('attr_'+a).value)||0;
        const g = parseInt(document.getElementById(gid).value)||0;
        const d20 = Math.floor(Math.random()*20)+1;
        const t = d20 + av + g;
        this.log(n, `d20(${d20}) + ${av+g}`, t, d20===20?"crit":d20===1?"fail":"");
    }
    log(tit, det, res, cls) {
        const l = document.getElementById('dice-log');
        l.innerHTML = `<div class="log-entry"><b>${tit}</b> ${det} = <b class="${cls}">${res}</b></div>` + l.innerHTML;
        document.getElementById('dice-panel').classList.add('active'); // Abre o painel ao rolar
    }
    clearLog() { document.getElementById('dice-log').innerHTML = ""; }

    // --- UTIL ---
    openTab(id) {
        document.querySelectorAll('.tab-pane').forEach(e=>e.classList.remove('active'));
        document.querySelectorAll('.nav-btn').forEach(e=>e.classList.remove('active'));
        document.getElementById('tab-'+id).classList.add('active');
        toggleSidebar(); // Fecha menu
    }

    saveSheet() {
        const inp = {};
        document.querySelectorAll('input, select').forEach(e => { if(e.id) inp[e.id] = e.value; });
        localStorage.setItem('oz_mobile_data', JSON.stringify({inputs: inp, data: this.data}));
        alert("Salvo!");
    }

    loadFromJSON(j) {
        for(const [k,v] of Object.entries(j.inputs)) {
            const el = document.getElementById(k); if(el) el.value = v;
        }
        this.data = j.data;
        this.renderInventory(); this.renderRituals(); this.renderAbilities(); this.updateOrigin(); this.calcStats();
    }

    resetSheet() {
        if(confirm("Apagar tudo?")) { localStorage.removeItem('oz_mobile_data'); location.reload(); }
    }
}

const app = new App();