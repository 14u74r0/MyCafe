// ============================================
// script.js — lógica del coordinador de salón
// Lee la configuración desde window.APP_CONFIG,
// que define config.js (ver config.example.js).
// ============================================

const CONFIG = window.APP_CONFIG || {};
const SUPABASE_URL = CONFIG.SUPABASE_URL;
const SUPABASE_ANON_KEY = CONFIG.SUPABASE_ANON_KEY;
const N8N_WEBHOOK_URL = CONFIG.N8N_WEBHOOK_URL;

let pedidosCache = [];

// ---- Carga la grilla de mesas + pedidos activos desde Supabase ----
async function cargarMesas() {
  const cont = document.getElementById('mesas');
  try {
    const [resMesas, resPedidos] = await Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/mesas?select=*`, {
        headers: { "apikey": SUPABASE_ANON_KEY, "Authorization": `Bearer ${SUPABASE_ANON_KEY}` }
      }),
      fetch(`${SUPABASE_URL}/rest/v1/pedidos?select=*&estado=neq.entregado`, {
        headers: { "apikey": SUPABASE_ANON_KEY, "Authorization": `Bearer ${SUPABASE_ANON_KEY}` }
      })
    ]);
    const mesas = await resMesas.json();
    pedidosCache = await resPedidos.json();

    cont.innerHTML = "";
    mesas.forEach(m => {
      const div = document.createElement('div');
      div.className = `mesa ${m.estado}`;
      div.tabIndex = 0;
      div.setAttribute('role', 'button');
      div.innerHTML = `
        <div class="numero">${m.numero}</div>
        <div class="capacidad">${m.capacidad} personas</div>
        <div class="estado">${m.estado}</div>
        <div class="mozo">${m.mozo_asignado || 'sin asignar'}</div>
        <div class="ver-mas">ver pedido</div>
      `;
      div.addEventListener('click', () => abrirTicket(m));
      div.addEventListener('keypress', e => { if (e.key === 'Enter') abrirTicket(m); });
      cont.appendChild(div);
    });
  } catch (err) {
    cont.innerHTML = `<div class="subtitle">Error cargando mesas: ${err.message}</div>`;
  }
}

// ---- Abre el modal tipo ticket con el detalle de pedido de una mesa ----
function abrirTicket(mesa) {
  document.getElementById('ticket-titulo').textContent = `Mesa ${mesa.numero}`;
  const itemsCont = document.getElementById('ticket-items');
  const pedidosMesa = pedidosCache.filter(p => p.mesa_id === mesa.id);

  if (pedidosMesa.length === 0) {
    itemsCont.innerHTML = `<div class="ticket-empty">Sin pedidos activos.</div>`;
  } else {
    itemsCont.innerHTML = pedidosMesa.map(p => {
      const minutos = Math.floor((Date.now() - new Date(p.timestamp_pedido)) / 60000);
      const demorado = minutos > 20;
      return `
        <div class="ticket-item ${demorado ? 'demorado' : ''}">
          <span>${p.cantidad}x ${p.item}</span>
          <span class="estado-item">${p.estado} · ${minutos}m</span>
        </div>
      `;
    }).join('');
  }
  document.getElementById('overlay').classList.add('open');
}

function cerrarTicket() {
  document.getElementById('overlay').classList.remove('open');
}

// ---- Chat con el asistente (vía webhook de n8n) ----
async function preguntar() {
  const input = document.getElementById('pregunta');
  const respuestaDiv = document.getElementById('respuesta');
  const btn = document.getElementById('btnEnviar');
  const pregunta = input.value.trim();
  if (!pregunta) return;

  btn.disabled = true;
  respuestaDiv.innerHTML = '<span class="loading">Consultando al asistente...</span>';

  try {
    const res = await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pregunta })
    });
    const data = await res.json();

    let texto = "No se pudo interpretar la respuesta.";
    if (Array.isArray(data) && data[0]?.choices?.[0]?.message?.content) {
      texto = data[0].choices[0].message.content;
    } else if (data?.choices?.[0]?.message?.content) {
      texto = data.choices[0].message.content;
    }
    respuestaDiv.textContent = texto;
    cargarMesas(); // refresca la grilla por si cambió algo
  } catch (err) {
    respuestaDiv.textContent = `Error: ${err.message}`;
  } finally {
    btn.disabled = false;
  }
}

// ---- Listeners ----
document.getElementById('btnEnviar').addEventListener('click', preguntar);
document.getElementById('pregunta').addEventListener('keypress', e => {
  if (e.key === 'Enter') preguntar();
});
document.getElementById('btnCerrarTicket').addEventListener('click', cerrarTicket);
document.getElementById('overlay').addEventListener('click', e => {
  if (e.target.id === 'overlay') cerrarTicket();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') cerrarTicket();
});

cargarMesas();
