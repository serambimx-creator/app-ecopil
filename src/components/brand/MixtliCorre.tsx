'use client';

// Minijuego "Mixtli cruza Hidalgo": Mixtli corre, salta obstáculos de cada región,
// junta Ecopil pesos y cada cierto tramo responde una pregunta. 4 niveles × 5 preguntas.
import { useEffect, useRef, useState } from 'react';
import Mixtli from './Mixtli';
import { RUTA, dibujarFondo } from './paisajes';
import { NIVELES, type Obstaculo, type Pregunta } from '@/data/juego-mixtli';
import { ecopil, TOKEN_KEY } from '@/lib/ecopil';
import { PesosPop, sonidoPesos } from '@/lib/pesosFx';
import { RetoNivel, type TipoReto } from './RetoNivel';

type Obs = { x: number; w: number; h: number; tipo: Obstaculo; giro: number };
type Moneda = { x: number; y: number; ok: boolean };
type Corazon = { x: number; y: number; vx: number; vy: number; vida: number };
type Mariposa = { x: number; y: number; ok: boolean };
type Fase = 'listo' | 'jugando' | 'pregunta' | 'nivel' | 'reto' | 'fin' | 'gano';
// Misión de cada nivel: si se cumple, +MISION_E$ a la Carrera. Reto al final de cada nivel (minijuego corto).
type TipoMision = 'mariposas' | 'tunas' | 'monedas' | 'giros' | 'intacto';
type Mision = { tipo: TipoMision; meta: number; n: number; hecha: boolean; fallo?: boolean };
const MISIONES: Record<TipoMision, { meta: number; texto: (m: number) => string }> = {
    mariposas: { meta: 2, texto: (m) => `Atrapa ${m} mariposas` },
    tunas: { meta: 2, texto: (m) => `Atrapa ${m} tunas` },
    monedas: { meta: 45, texto: (m) => `Junta ${m} monedas` },
    giros: { meta: 6, texto: (m) => `Gira en el aire ${m} veces` },
    intacto: { meta: 1, texto: () => 'Termina el nivel sin chocar' },
};
const MISION_E = 15;
const RETO_DE: TipoReto[] = ['memorama', 'inclina', 'residuos', 'memorama2'];
const nuevaMision = (): Mision => { const ks = Object.keys(MISIONES) as TipoMision[]; const tipo = ks[Math.floor(Math.random() * ks.length)]; return { tipo, meta: MISIONES[tipo].meta, n: 0, hecha: false }; };

const H = 230, SUELO = 205, GRAV = 0.0022, SALTO = -0.74, MW = 84, MH = 80, MX = 20;
const VEL0 = 0.26, VMAX = 0.6; // velocidad inicial y máxima (px/ms)
const ALAS_MS = 3000; // duración de las alas de mariposa
const INMUNE_MS = 4000; // la tuna da inmunidad
const VIDAS_MAX = 2; // cada tuna da una vida; al chocar se gasta una
const GRACIA_MS = 1500; // inmunidad breve después de perder una vida
const TRAS_PREGUNTA_MS = 3000; // al volver de una pregunta: tiempo para reaccionar sin chocar
const TRAMO_MS = 15_000; // tiempo de juego entre preguntas
const TRAMO_LIBRE_MS = 60_000; // sin preguntas: 5 tramos = cambio de región
const TAM: Record<Obstaculo, [number, number]> = {
    cactus: [26, 46], maguey: [44, 32], paste: [40, 24], pico: [38, 38], roca: [40, 28], pino: [34, 54], atomo: [50, 50], gota: [28, 40], serpiente: [54, 18],
};
const RECORD_KEY = 'mixtli_pesos_record';
const VISTAS_KEY = 'mixtli_preguntas_vistas';
const INK = '#1C2B20';
// Igual que la columna puntos de juego_partidas
// Carrera (ranking del juego): E$ de monedas, mariposas y tunas + 1 por cada 100 m. Igual que juego_partidas.puntos.
// Las preguntas suman al marcador de Conocimiento (guía + juego), no a la carrera.
const puntaje = (pesos: number, metros: number) => pesos + Math.floor(metros / 100);
const MAX_SEGUIR = 3;

const barajar = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// Primero salen preguntas nuevas para el agente; cuando se acaban, se repiten las ya contestadas,
// que no suman ni restan Conocimiento (así nadie gana ventaja memorizando).
const CONTESTADAS_KEY = 'mixtli_contestadas_v2'; // v2: la v1 marcaba preguntas que nunca se guardaron en el servidor
function leerContestadas(): Set<string> {
    try { return new Set(JSON.parse(localStorage.getItem(CONTESTADAS_KEY) || '[]') as string[]); } catch { return new Set(); }
}
function guardarContestadas(c: Set<string>) { try { localStorage.setItem(CONTESTADAS_KEY, JSON.stringify([...c])); } catch { /* */ } }
function preguntasNivel(nivel: number, contestadas: Set<string>): (Pregunta | null)[] {
    // Primero las nuevas; si ya no alcanzan, se repiten contestadas (salen, pero no suman Conocimiento).
    const todas = NIVELES[nivel].preguntas;
    const libres = barajar(todas.filter((q) => !contestadas.has(q.p)));
    const repetidas = barajar(todas.filter((q) => contestadas.has(q.p)));
    return [...libres, ...repetidas].slice(0, 5);
}
function elegirRonda(contestadas: Set<string>): (Pregunta | null)[] {
    return NIVELES.flatMap((_, n) => preguntasNivel(n, contestadas));
}

function marcarVista(q: Pregunta) {
    try {
        const v: string[] = JSON.parse(localStorage.getItem(VISTAS_KEY) || '[]');
        if (!v.includes(q.p)) localStorage.setItem(VISTAS_KEY, JSON.stringify([...v, q.p]));
    } catch { /* */ }
}

function revolver(q: Pregunta) {
    const ops = q.o.map((t, i) => ({ t, ok: i === 0 }));
    for (let i = ops.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ops[i], ops[j]] = [ops[j], ops[i]]; }
    return ops;
}

function dibujar(c: CanvasRenderingContext2D, o: Obs, t: number) {
    const x = o.x, y = SUELO - o.h;
    c.lineWidth = 2.5; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round';
    const rr = (rx: number, ry: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(rx, ry, w, h, r); c.fill(); c.stroke(); };
    switch (o.tipo) {
        case 'cactus':
            c.fillStyle = '#6BB32E';
            rr(x - 2, y + 14, 9, 18, 4); rr(x + o.w - 7, y + 8, 9, 16, 4);
            c.fillRect(x + 2, y + 26, 6, 4); c.fillRect(x + o.w - 8, y + 20, 6, 4);
            rr(x + 7, y, 12, o.h, 6); break;
        case 'maguey':
            c.fillStyle = '#8DB580';
            for (const [dx, tip] of [[-0.5, 0.2], [0.5, 0.2], [-0.25, 0], [0.25, 0], [0, -0.1]] as const) {
                c.beginPath(); c.moveTo(x + o.w / 2 - 6, SUELO); c.lineTo(x + o.w / 2 + dx * o.w, y + tip * o.h); c.lineTo(x + o.w / 2 + 6, SUELO); c.closePath(); c.fill(); c.stroke();
            } break;
        case 'paste':
            c.fillStyle = '#F9BC3A';
            c.beginPath(); c.moveTo(x, SUELO); c.quadraticCurveTo(x + o.w / 2, y - 14, x + o.w, SUELO); c.closePath(); c.fill(); c.stroke();
            c.beginPath(); for (let i = 1; i < 6; i++) { const px = x + (o.w * i) / 6; c.moveTo(px, SUELO - 2); c.lineTo(px, SUELO - 6); } c.stroke(); break;
        case 'pico':
            c.save(); c.translate(x + o.w / 2, y + o.h / 2); c.rotate(-0.5);
            c.fillStyle = '#A68D7B'; rr(-3, -6, 6, o.h * 0.75, 2);
            c.fillStyle = '#9AA3A0'; c.beginPath(); c.moveTo(-o.w / 2, 0); c.quadraticCurveTo(0, -16, o.w / 2, 0); c.quadraticCurveTo(0, -9, -o.w / 2, 0); c.fill(); c.stroke();
            c.restore(); break;
        case 'roca':
            c.fillStyle = '#8A8F86';
            c.beginPath(); c.moveTo(x, SUELO); c.lineTo(x + 6, y + 8); c.lineTo(x + 18, y); c.lineTo(x + 32, y + 6); c.lineTo(x + o.w, SUELO); c.closePath(); c.fill(); c.stroke(); break;
        case 'pino':
            c.fillStyle = '#A68D7B'; rr(x + o.w / 2 - 4, SUELO - 12, 8, 12, 1);
            c.fillStyle = '#2F7D4A';
            for (let k = 0; k < 3; k++) { const ty = y + k * 13; c.beginPath(); c.moveTo(x + o.w / 2, ty); c.lineTo(x + o.w - k, ty + 22); c.lineTo(x + k, ty + 22); c.closePath(); c.fill(); c.stroke(); }
            break;
        case 'serpiente': {
            // cuerpo ondulado
            c.strokeStyle = INK; c.lineWidth = 9; c.beginPath();
            for (let k = 0; k <= 12; k++) { const px = x + (o.w * k) / 12, py = SUELO - 6 - Math.sin(k * 0.9 + t / 120) * 4; if (k) c.lineTo(px, py); else c.moveTo(px, py); }
            c.stroke(); c.strokeStyle = '#7BAE3A'; c.lineWidth = 5; c.stroke();
            c.fillStyle = '#7BAE3A'; c.strokeStyle = INK; c.lineWidth = 2.5;
            c.beginPath(); c.ellipse(x - 2, SUELO - 10, 8, 6, 0, 0, Math.PI * 2); c.fill(); c.stroke();
            c.fillStyle = INK; c.beginPath(); c.arc(x - 5, SUELO - 12, 1.6, 0, Math.PI * 2); c.fill();
            c.strokeStyle = '#E8434F'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 10, SUELO - 9); c.lineTo(x - 15, SUELO - 8); c.stroke();
            break;
        }
        case 'gota':
            c.fillStyle = '#5DADE2';
            c.beginPath(); c.moveTo(x + o.w / 2, y); c.bezierCurveTo(x + o.w + 4, y + o.h * 0.6, x + o.w, SUELO, x + o.w / 2, SUELO);
            c.bezierCurveTo(x, SUELO, x - 4, y + o.h * 0.6, x + o.w / 2, y); c.fill(); c.stroke(); break;
        case 'atomo': {
            const cx = x + o.w / 2, cy = y + o.h / 2, r = o.w / 2;
            c.strokeStyle = '#EE8139'; c.lineWidth = 3;
            for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(cx, cy, r, r * 0.32, o.giro + (k * Math.PI) / 3, 0, Math.PI * 2); c.stroke(); }
            c.fillStyle = '#E8434F'; c.strokeStyle = INK; c.lineWidth = 2.5;
            c.beginPath(); c.arc(cx, cy, 7, 0, Math.PI * 2); c.fill(); c.stroke();
            c.fillStyle = '#F9BC3A';
            for (let k = 0; k < 3; k++) { const a = t / 300 + (k * 2 * Math.PI) / 3; c.beginPath(); c.arc(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.26, 3.5, 0, Math.PI * 2); c.fill(); }
        }
    }
}

function corazon(c: CanvasRenderingContext2D, x: number, y: number, r: number, alfa: number) {
    c.save(); c.globalAlpha = alfa; c.fillStyle = '#E8434F';
    c.beginPath(); c.moveTo(x, y + r * 0.9);
    c.bezierCurveTo(x - r * 1.4, y - r * 0.2, x - r * 0.6, y - r * 1.3, x, y - r * 0.4);
    c.bezierCurveTo(x + r * 0.6, y - r * 1.3, x + r * 1.4, y - r * 0.2, x, y + r * 0.9);
    c.fill(); c.restore();
}

function mariposa(c: CanvasRenderingContext2D, x: number, y: number, t: number, esc: number) {
    const a = Math.abs(Math.sin(t / 90)) * 0.8 + 0.2;
    c.save(); c.translate(x, y); c.scale(esc, esc);
    c.fillStyle = '#EE8139'; c.strokeStyle = INK; c.lineWidth = 1.5;
    for (const s of [-1, 1]) {
        c.beginPath(); c.ellipse(s * 7 * a, -4, 8 * a, 7, s * 0.4, 0, Math.PI * 2); c.fill(); c.stroke();
        c.beginPath(); c.ellipse(s * 5 * a, 5, 5 * a, 5, -s * 0.4, 0, Math.PI * 2); c.fill(); c.stroke();
    }
    c.fillStyle = INK; c.fillRect(-1.2, -8, 2.4, 16);
    c.restore();
}

function tuna(c: CanvasRenderingContext2D, x: number, y: number) {
    c.save(); c.translate(x, y); c.strokeStyle = INK; c.lineWidth = 2;
    c.fillStyle = '#6BB32E'; c.beginPath(); c.ellipse(0, -11, 6, 3, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#C2185B'; c.beginPath(); c.ellipse(0, 0, 9, 12, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#F9BC3A';
    for (const [a, b] of [[-4, -4], [3, -2], [-2, 4], [4, 6], [0, 0]]) { c.beginPath(); c.arc(a, b, 1.2, 0, Math.PI * 2); c.fill(); }
    c.restore();
}

function moneda(c: CanvasRenderingContext2D, m: Moneda, t: number) {
    const s = Math.abs(Math.cos(t / 250 + m.x / 50));
    c.save(); c.translate(m.x, m.y); c.scale(0.35 + 0.65 * s, 1);
    c.fillStyle = '#F9BC3A'; c.strokeStyle = INK; c.lineWidth = 2;
    c.beginPath(); c.arc(0, 0, 10, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = INK; c.font = 'bold 12px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('E', 0, 1);
    c.restore();
}

function Concurso({ jugador, guardado, lugar }: { jugador: { nombre: string; mejor: number } | null; guardado: null | 'ok' | 'no'; lugar: number | null }) {
    if (!jugador) return (
        <a href="/registro" onPointerDown={(e) => e.stopPropagation()} className="text-[11px] font-semibold underline">
            Regístrate para entrar al concurso de regalos
        </a>
    );
    return (
        <p className="text-[11px] font-semibold">
            {guardado === 'no' ? 'No se pudo guardar esta partida' : `${jugador.nombre.split(' ')[0]}, tu mejor carrera: ${jugador.mejor} pts`}
            {guardado === 'ok' && ' · guardado ✓'}{lugar && guardado !== 'no' ? ` · vas en lugar ${lugar}` : ''}
        </p>
    );
}

type Mio = {
    mejor: number; lugar: number | null; jugadores: number; conocimiento: number;
    arriba?: number | null; quedan?: number; top?: { nombre: string; nodo: string | null; puntos: number; yo: boolean }[];
};
const PARTIDAS_DIA = 10;
const PREGUNTA_SEG = 12; // tiempo para contestar; si se acaba, cuenta como error

function MiConcurso({ mio, verTop }: { mio: Mio; verTop?: () => void }) {
    return (
        <div className="rounded-xl bg-[var(--t-surface)]/90 px-2 py-1 text-left font-futura text-[11px] font-bold leading-tight">
            🏆 Tu carrera: {mio.mejor} pts{mio.lugar ? ` · lugar ${mio.lugar} de ${mio.jugadores}` : ' · aún sin partidas'}
            {mio.arriba != null && mio.arriba > 0 && <><br />⬆️ Te faltan {mio.arriba + 1} pts para subir un lugar</>}
            <br />📚 Conocimiento: {mio.conocimiento} E${mio.quedan != null && ` · 🎟️ ${mio.quedan}/${PARTIDAS_DIA} partidas oficiales hoy`}
            {verTop && !!mio.top?.length && (
                <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={verTop} className="ml-1 underline">Ver ranking</button>
            )}
        </div>
    );
}

function TopDiez({ mio, cerrar }: { mio: Mio; cerrar: () => void }) {
    return (
        <div className="sticker absolute inset-x-0 top-0 bottom-0 z-20 overflow-y-auto rounded-2xl bg-[var(--t-surface)] p-3" onPointerDown={(e) => e.stopPropagation()}>
            <div className="mb-1 flex items-center justify-between">
                <p className="font-futura text-xs font-extrabold uppercase tracking-wider">🏆 Ranking de la carrera</p>
                <button type="button" onClick={cerrar} className="font-futura rounded-full border-2 border-current px-2 text-[11px] font-extrabold">Cerrar</button>
            </div>
            <ol className="space-y-0.5 font-futura text-xs">
                {mio.top?.map((f, i) => (
                    <li key={i} className={`flex justify-between rounded-lg px-2 py-0.5 ${f.yo ? 'bg-ecopil-sun text-ink font-extrabold' : ''}`}>
                        <span>{i + 1}. {f.nombre}{f.nodo ? <span className="opacity-60"> · {f.nodo}</span> : null}</span><span className="tabular-nums">{f.puntos} pts</span>
                    </li>
                ))}
            </ol>
            {mio.lugar && mio.lugar > 10 && <p className="mt-1 text-[11px] font-bold">Tú vas en el lugar {mio.lugar} con {mio.mejor} pts.</p>}
            <p className="mt-1 text-[10px] opacity-70">Cuenta la mejor de tus {PARTIDAS_DIA} partidas oficiales de cada día.</p>
        </div>
    );
}

export default function MixtliCorre({ children }: { children?: React.ReactNode }) {
    const ref = useRef<HTMLCanvasElement>(null);
    const [fase, setFase] = useState<Fase>('listo');
    const [pesos, setPesos] = useState(0);
    const [pop, setPop] = useState<{ id: number; delta: number } | null>(null);
    const [nivelMuerte, setNivelMuerte] = useState(0); // nivel (0-3) donde perdió; se sigue desde ahí
    // Checkpoint: E$, distancia y aciertos al empezar cada nivel. Al perder se vuelve a eso, en la misma partida.
    const checkR = useRef({ pes: 0, dist: 0, aciertos: 0, extras: 0 });
    const [saber, setSaber] = useState(0); // E$ de preguntas en esta partida (van a Conocimiento)
    const [seguidas, setSeguidas] = useState(0); // veces que siguió tras perder en esta partida
    const contestadasR = useRef<Set<string>>(new Set()); // preguntas que este agente ya contestó: no vuelven a salir
    const [metros, setMetros] = useState(0);
    const [q, setQ] = useState(0);
    const [ops, setOps] = useState<{ t: string; ok: boolean }[]>([]);
    const [resp, setResp] = useState<null | boolean>(null);
    const [repetida, setRepetida] = useState(false);
    const [bloqueo, setBloqueo] = useState(false); // evita responder con el mismo toque del salto
    const BLOQUEO_MS = 900;
    const [record, setRecord] = useState(0);
    const [mision, setMision] = useState<Mision>(() => nuevaMision());
    const [reto, setReto] = useState<TipoReto>('memorama');
    // Concurso: agentes registrados guardan sus partidas en el servidor
    const [jugador, setJugador] = useState<{ nombre: string; mejor: number } | null>(null);
    const [guardado, setGuardado] = useState<null | 'ok' | 'no'>(null);
    const partidaR = useRef<string | null>(null);
    const aciertosR = useRef(0);
    const faseR = useRef<Fase>('listo');
    const [conPreguntas, setConPreguntas] = useState(true);
    const preguntasR = useRef(true);
    const qR = useRef(0);
    const rondaR = useRef<(Pregunta | null)[]>([]);
    const juego = useRef({ salto: () => {}, reiniciar: () => {}, limpiar: () => {}, estado: () => ({ pes: 0, metros: 0 }), terminar: () => {}, pesos: (d: number) => { void d; }, cerrarMision: () => {} });

    const token = () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } };
    useEffect(() => {
        contestadasR.current = leerContestadas();
        const t = token(); if (!t) return;
        ecopil.rpc('juego_contestadas', { p_token: t }).then(({ data }) => {
            if (Array.isArray(data)) { (data as string[]).forEach((p) => contestadasR.current.add(p)); guardarContestadas(contestadasR.current); }
        });
    }, []);
    // Lo que lleva el agente en el concurso (ronda actual): mejor carrera, lugar y Conocimiento.
    const [mio, setMio] = useState<Mio | null>(null);
    const [verTop, setVerTop] = useState(false);
    const [oficial, setOficial] = useState(true); // false = ya usó sus partidas oficiales de hoy: esta es práctica
    const extrasR = useRef(0); // E$ de retos y misiones en esta partida (se guardan aparte)
    const [extras, setExtras] = useState(0);
    const [quedaSeg, setQuedaSeg] = useState(PREGUNTA_SEG);
    const cargarMio = () => {
        const t = token(); if (!t) return;
        ecopil.rpc('juego_mi_estado', { p_token: t }).then(({ data }) => { if (data) setMio(data); });
    };
    useEffect(cargarMio, []);
    const iniciarPartida = async () => {
        partidaR.current = null; aciertosR.current = 0; setGuardado(null);
        const t = token(); if (!t) return;
        const { data } = await ecopil.rpc('juego_iniciar', { p_token: t });
        if (data?.partida) { partidaR.current = data.partida; setJugador({ nombre: data.nombre, mejor: data.mejor }); setOficial(data.cuenta !== false); }
    };
    juego.current.terminar = () => {
        const t = token(), pid = partidaR.current; if (!t || !pid) return;
        const { pes, metros } = juego.current.estado();
        const base = { p_token: t, p_partida: pid, p_pesos: pes, p_metros: metros, p_aciertos: aciertosR.current, p_con_preguntas: preguntasR.current };
        // juego_terminar2 guarda además los E$ de retos y misiones; si aún no existe en la base, se usa la versión anterior.
        ecopil.rpc('juego_terminar2', { ...base, p_retos: Math.min(extrasR.current, pes) })
            .then((r) => (r.error ? ecopil.rpc('juego_terminar', base) : r))
            .then(({ data }) => {
                if (data && 'mejor' in data) { setJugador((j) => j && { ...j, mejor: data.mejor }); setGuardado(data.valida ? 'ok' : 'no'); cargarMio(); }
                else setGuardado('no');
            });
    };

    const cambiar = (f: Fase) => { faseR.current = f; setFase(f); };
    // Fin de nivel: se cierra la misión y viene el reto; después, el siguiente nivel (o la meta).
    const finNivel = () => {
        juego.current.cerrarMision();
        setReto(RETO_DE[Math.min(3, Math.floor((qR.current - 1) / 5))]); setQ(qR.current); cambiar('reto');
    };
    const finNivelR = useRef(finNivel);
    finNivelR.current = finNivel;
    const sumarExtra = (e: number) => { extrasR.current = Math.max(0, extrasR.current + e); setExtras(extrasR.current); };
    const sumarExtraR = useRef(sumarExtra);
    useEffect(() => { sumarExtraR.current = sumarExtra; });
    const finReto = (e: number) => {
        juego.current.pesos(e); if (e > 0) sumarExtra(e);
        if (faseR.current !== 'reto') return;
        if (qR.current >= 20) {
            const p = juego.current.estado().pes;
            setRecord((r) => { const n = Math.max(r, p); localStorage.setItem(RECORD_KEY, String(n)); return n; });
            cambiar('gano'); juego.current.terminar();
        } else { juego.current.limpiar(); setQ(qR.current); cambiar('nivel'); }
    };

    useEffect(() => { setRecord(Number(localStorage.getItem(RECORD_KEY) || 0)); }, []);

    useEffect(() => {
        const cv = ref.current; if (!cv) return;
        const c = cv.getContext('2d')!;
        const img = new Image(); img.src = '/mixtli/mixtli-pala.webp';
        const dpr = window.devicePixelRatio || 1;
        let W = 0;
        const medir = () => { W = cv.clientWidth; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); };
        medir(); window.addEventListener('resize', medir);

        function ajustarPesos(d: number) { if (!d) return; pes = Math.max(0, pes + d); setPesos(pes); sonidoPesos(d, true); }
        let mis: Mision = nuevaMision();
        const avanzar = (t: TipoMision, d = 1) => {
            if (mis.hecha || mis.tipo !== t) return;
            mis = { ...mis, n: mis.n + d };
            if (mis.n >= mis.meta) { mis.hecha = true; ajustarPesos(MISION_E); sumarExtraR.current(MISION_E); }
            setMision(mis);
        };
        juego.current.cerrarMision = () => { if (mis.tipo === 'intacto' && !mis.hecha && !mis.fallo) { mis = { ...mis, n: 1, hecha: true }; ajustarPesos(MISION_E); sumarExtraR.current(MISION_E); setMision(mis); } };
        let corazones: Corazon[] = [], maris: Mariposa[] = [], tunas: Mariposa[] = [], inmune = 0, vidas = 0, sigT = 5000, alas = 0, giro = 0, giroUsado = false, sigB = 2500;
        let y = SUELO - MH, vy = 0, obs: Obs[] = [], mon: Moneda[] = [], vel = VEL0, dist = 0, sigO = 600, sigM = 300, prev = 0, raf = 0, pes = 0, jugado = 0, paisaje = RUTA[0], paisajeAnt = RUTA[0], fundido = 1;
        juego.current.salto = () => {
            const enSuelo = y >= SUELO - MH - 0.5;
            if (alas > 0) { vy = -0.42; return; } // con alas: cada toque aletea
            if (enSuelo) { vy = SALTO; giroUsado = false; return; }
            if (!giroUsado) { // en el aire: giro con corazones y un pequeño impulso
                giroUsado = true; giro = 1; vy = Math.min(vy, -0.32); avanzar('giros');
                for (let k = 0; k < 7; k++) corazones.push({ x: MX + MW / 2, y: y + MH / 2, vx: (Math.random() - 0.5) * 0.25, vy: -0.08 - Math.random() * 0.15, vida: 1 });
            }
        };
        juego.current.limpiar = () => { obs = []; mon = []; maris = []; tunas = []; sigO = 600; mis = nuevaMision(); setMision(mis); vel = VEL0 + 0.04 * Math.floor(qR.current / 5); checkR.current = { pes, dist, aciertos: aciertosR.current, extras: extrasR.current }; };
        (juego.current as unknown as { restaurar: (nivel: number) => void }).restaurar = (nivel: number) => {
            const cp = checkR.current;
            y = SUELO - MH; vy = 0; alas = 0; inmune = 0; vidas = 0; sigT = 5000; corazones = []; jugado = 0;
            dist = cp.dist; pes = cp.pes; aciertosR.current = cp.aciertos; extrasR.current = cp.extras; setExtras(cp.extras); qR.current = nivel * 5;
            juego.current.limpiar(); setPesos(pes); setMetros(Math.floor(dist / 10)); setQ(qR.current);
        };
        juego.current.reiniciar = () => { y = SUELO - MH; vy = 0; alas = 0; inmune = 0; vidas = 0; sigT = 5000; corazones = []; dist = 0; pes = 0; jugado = 0; qR.current = 0; extrasR.current = 0; setExtras(0); juego.current.limpiar(); setPesos(0); setMetros(0); setQ(0); };
        juego.current.estado = () => ({ pes, metros: Math.floor(dist / 10) });
        juego.current.pesos = ajustarPesos;

        let faseAntes: Fase = faseR.current;
        const frame = (t: number) => {
            const dt = Math.min(32, prev ? t - prev : 16); prev = t;
            const f = faseR.current, nivel = NIVELES[Math.min(3, Math.floor(qR.current / 5))];
            if (f === 'jugando' && faseAntes === 'pregunta') inmune = Math.max(inmune, TRAS_PREGUNTA_MS);
            faseAntes = f;
            if (f === 'jugando') {
                vel = Math.min(VMAX, vel + dt * 0.000006);
                alas = Math.max(0, alas - dt); inmune = Math.max(0, inmune - dt); giro = Math.max(0, giro - dt / 450);
                const antes = Math.floor(dist / 10);
                dist += vel * dt; jugado += dt;
                vy += (alas > 0 ? GRAV * 0.45 : GRAV) * dt; y = Math.max(4, Math.min(SUELO - MH, y + vy * dt));
                if (y >= SUELO - MH) vy = 0;
                sigO -= vel * dt; sigM -= vel * dt;
                if (sigO <= 0) {
                    const tipo = nivel.obstaculos[Math.floor(Math.random() * nivel.obstaculos.length)];
                    const [w, h] = TAM[tipo];
                    obs.push({ x: W + 10, w, h, tipo, giro: Math.random() * 3 });
                    sigO = 340 + Math.random() * 360 + vel * 260;
                }
                if (sigM <= 0) {
                    const alto = Math.random() < 0.5;
                    for (let k = 0; k < 3; k++) mon.push({ x: W + 20 + k * 26, y: alto ? SUELO - 120 : SUELO - 22, ok: false });
                    sigM = 380 + Math.random() * 400;
                }
                sigB -= vel * dt;
                if (sigB <= 0) { maris.push({ x: W + 20, y: SUELO - 100 - Math.random() * 40, ok: false }); sigB = 2600 + Math.random() * 2400; }
                sigT -= vel * dt;
                if (sigT <= 0) { tunas.push({ x: W + 20, y: SUELO - 70 - Math.random() * 60, ok: false }); sigT = 4200 + Math.random() * 3000; }
                tunas.forEach((b) => { b.x -= vel * dt; });
                maris.forEach((b) => { b.x -= vel * dt; });
                obs.forEach((o) => { o.x -= vel * dt; o.giro += dt * 0.002; });
                mon.forEach((m) => { m.x -= vel * dt; });
                obs = obs.filter((o) => o.x + o.w > -10);
                mon = mon.filter((m) => m.x > -20 && !m.ok);
                maris = maris.filter((b) => b.x > -20 && !b.ok);
                tunas = tunas.filter((b) => b.x > -20 && !b.ok);
                const mx = MX + 24, my = y + 18, mw = MW - 48, mh = MH - 26; // caja de choque generosa
                maris.forEach((b) => { if (b.x > mx - 14 && b.x < mx + mw + 14 && b.y > my - 18 && b.y < my + mh + 18) { b.ok = true; alas = ALAS_MS; ajustarPesos(2); avanzar('mariposas'); } });
                tunas.forEach((b) => { if (b.x > mx - 12 && b.x < mx + mw + 12 && b.y > my - 14 && b.y < my + mh + 14) { b.ok = true; inmune = INMUNE_MS; vidas = Math.min(VIDAS_MAX, vidas + 1); ajustarPesos(2); avanzar('tunas'); } });
                mon.forEach((m) => { if (m.x > mx - 8 && m.x < mx + mw + 8 && m.y > my - 8 && m.y < my + mh + 8) { m.ok = true; ajustarPesos(1); avanzar('monedas'); } });
                const m = Math.floor(dist / 10);
                if (m !== antes) setMetros(m);
                const choque = inmune <= 0 ? obs.find((o) => mx < o.x + o.w - 6 && mx + mw > o.x + 6 && my + mh > SUELO - o.h + 6) : undefined;
                if (choque && vidas > 0) { // gasta una vida: quita el obstáculo y da un respiro
                    vidas -= 1; inmune = GRACIA_MS; obs = obs.filter((o) => o !== choque); if (mis.tipo === 'intacto' && !mis.hecha) { mis = { ...mis, fallo: true }; setMision(mis); }
                    for (let k = 0; k < 6; k++) corazones.push({ x: MX + MW / 2, y: y + MH / 2, vx: (Math.random() - 0.5) * 0.3, vy: -0.1 - Math.random() * 0.15, vida: 1 });
                } else if (choque) {
                    setNivelMuerte(Math.min(3, Math.floor(qR.current / 5)));
                    cambiar('fin'); juego.current.terminar();
                    setRecord((r) => { const n = Math.max(r, pes); localStorage.setItem(RECORD_KEY, String(n)); return n; });
                } else if (jugado >= TRAMO_LIBRE_MS && !preguntasR.current) {
                    // Sin preguntas: solo avanza de región cada 5 minutos
                    jugado = 0;
                    if (qR.current < 19) {
                        qR.current += 1; setQ(qR.current);
                        if (qR.current % 5 === 0) finNivelR.current();
                    }
                } else if (jugado >= TRAMO_MS && preguntasR.current) {
                    jugado = 0;
                    const pq = rondaR.current[qR.current];
                    if (!pq) { // el nivel no tiene preguntas: se sigue corriendo
                        qR.current += 1; setQ(qR.current);
                        if (qR.current % 5 === 0) finNivelR.current();
                    } else {
                    marcarVista(pq); setOps(revolver(pq));
                    setResp(null); setQ(qR.current); cambiar('pregunta');
                    setBloqueo(true); setTimeout(() => setBloqueo(false), BLOQUEO_MS);
                    }
                }
            }
            c.clearRect(0, 0, W, H);
            if (f !== 'listo') {
                c.globalAlpha = 0.25; c.fillStyle = nivel.cielo; c.beginPath(); c.arc(W - 50, 70, 34, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
                // Paisaje del tramo, con fundido al cambiar
                const pa = RUTA[Math.min(19, qR.current)];
                if (pa !== paisaje) { paisajeAnt = paisaje; paisaje = pa; fundido = 0; }
                fundido = Math.min(1, fundido + dt / 1200);
                if (fundido < 1) { c.globalAlpha = 1 - fundido; dibujarFondo(c, paisajeAnt, dist, W, SUELO); }
                c.globalAlpha = fundido; dibujarFondo(c, paisaje, dist, W, SUELO); c.globalAlpha = 1;
            }
            c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, SUELO); c.lineTo(W, SUELO); c.stroke();
            c.lineWidth = 2; c.beginPath();
            for (let i = 0; i < W / 40 + 1; i++) { const gx = ((i * 40 - dist) % (W + 40) + W + 40) % (W + 40) - 20; c.moveTo(gx, SUELO + 10); c.lineTo(gx + 10, SUELO + 10); }
            c.stroke();
            mon.forEach((mm) => moneda(c, mm, t));
            obs.forEach((o) => dibujar(c, o, t));
            tunas.forEach((b) => tuna(c, b.x, b.y + Math.sin(t / 180 + b.x / 30) * 4));
            maris.forEach((b) => mariposa(c, b.x, b.y + Math.sin(t / 200 + b.x / 40) * 6, t, 1));
            if (img.complete) {
                const cx = MX + MW / 2, cy = y + MH / 2 + (f === 'jugando' && y >= SUELO - MH - 0.5 ? Math.sin(t / 60) * 1.5 : 0);
                if (alas > 0 && (alas > 1000 || Math.floor(t / 120) % 2)) { // alas (parpadean al acabarse)
                    const a = Math.sin(t / 70) * 0.5;
                    for (const s of [-1, 1]) {
                        c.save(); c.translate(cx - 6, cy - 6); c.rotate(s * (0.5 + a)); c.globalAlpha = 0.9;
                        c.fillStyle = s < 0 ? '#F9BC3A' : '#EE8139'; c.strokeStyle = INK; c.lineWidth = 2;
                        c.beginPath(); c.ellipse(-22, 0, 24, 13, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore();
                    }
                }
                c.save();
                c.translate(cx, cy); c.scale(-1, 1); c.rotate(giro > 0 ? -(1 - giro) * Math.PI * 2 : vy < 0 ? 0.12 : 0);
                if (inmune > 0) { // brillo de inmunidad (parpadea al acabarse)
                    c.globalAlpha = inmune > 1000 || Math.floor(t / 100) % 2 ? 0.85 : 0.35;
                    c.shadowColor = '#C2185B'; c.shadowBlur = 18;
                }
                c.drawImage(img, -MW / 2, -MH / 2 - 4, MW, MH * (763 / 800) + 4);
                c.restore();
            }
            corazones.forEach((h) => { h.x += h.vx * dt; h.y += h.vy * dt; h.vida -= dt / 900; corazon(c, h.x, h.y, 7, Math.max(0, h.vida)); });
            corazones = corazones.filter((h) => h.vida > 0);
            if (alas > 0 && f === 'jugando') {
                c.fillStyle = INK; c.font = 'bold 11px sans-serif'; c.textAlign = 'right'; c.fillText(`Alas ${Math.ceil(alas / 1000)} s`, W - 6, 44);
            }
            if (vidas > 0 && f !== 'listo') for (let k = 0; k < vidas; k++) corazon(c, W - 12 - k * 16, 62 + (alas > 0 ? 14 : 0) + (inmune > 0 ? 14 : 0), 6, 1);
            if (inmune > 0 && f === 'jugando') {
                c.fillStyle = '#C2185B'; c.font = 'bold 11px sans-serif'; c.textAlign = 'right'; c.fillText(`Inmune ${Math.ceil(inmune / 1000)} s`, W - 6, alas > 0 ? 58 : 44);
            }
            raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);
        return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', medir); };
    }, []);


    // Seguir desde un nivel = partida nueva que arranca en ese nivel con E$ 0 y 0 m: el ranking solo cuenta
    // lo que se gana en esa partida, así que nadie acumula puntos de intentos anteriores.
    const empezar = (preguntas = preguntasR.current, desde = 0) => {
        iniciarPartida(); rondaR.current = elegirRonda(contestadasR.current); preguntasR.current = preguntas; setConPreguntas(preguntas);
        juego.current.reiniciar();
        if (desde > 0) { qR.current = desde * 5; setQ(qR.current); juego.current.limpiar(); }
        setSaber(0); setSeguidas(0);
        cambiar('nivel');
    };
    // Seguir tras perder: misma partida, vuelve al inicio del nivel con lo que traía (E$ de preguntas incluidos).
    const seguir = () => {
        if (seguidas >= MAX_SEGUIR || nivelMuerte === 0) { empezar(preguntasR.current, 0); return; }
        setSeguidas((x) => x + 1);
        const n = nivelMuerte;
        rondaR.current.splice(n * 5, 5, ...preguntasNivel(n, contestadasR.current));
        (juego.current as unknown as { restaurar: (nivel: number) => void }).restaurar(n);
        cambiar('nivel');
    };
    const tocar = () => {
        const f = faseR.current;
        if (f === 'jugando') juego.current.salto();
        else if (f === 'nivel') cambiar('jugando');
        else if (f === 'fin') seguir();
        else if (f === 'gano') empezar();
    };

    const responder = (ok: boolean) => {
        if (resp !== null || bloqueo) return;
        const repetida = contestadasR.current.has(preg.p);
        setRepetida(repetida);
        contestadasR.current.add(preg.p); guardarContestadas(contestadasR.current);
        // .then() hace que la llamada se envíe (sin él, supabase-js no la ejecuta)
        const t = token(); if (t && !repetida) ecopil.rpc('juego_contestar', { p_token: t, p_pregunta: preg.p, p_correcta: ok }).then(() => {});
        const d = repetida ? 0 : ok ? 5 : -10;
        setResp(ok); setSaber((x) => x + d); if (d) { sonidoPesos(d); setPop({ id: Date.now(), delta: d }); } if (ok) aciertosR.current += 1;
        setTimeout(() => {
            qR.current += 1;
            if (qR.current % 5 === 0) finNivel();
            else cambiar('jugando');
        }, ok ? 900 : 2200);
    };

    // Cuenta regresiva de la pregunta: al llegar a 0 cuenta como error.
    const responderR = useRef(responder);
    useEffect(() => { responderR.current = responder; });
    useEffect(() => {
        if (fase !== 'pregunta' || resp !== null) return;
        const t0 = Date.now() + BLOQUEO_MS;
        setQuedaSeg(PREGUNTA_SEG);
        const id = setInterval(() => {
            const r = Math.max(0, PREGUNTA_SEG - Math.floor((Date.now() - t0) / 1000));
            setQuedaSeg(r);
            if (r <= 0) { clearInterval(id); responderR.current(false); }
        }, 250);
        return () => clearInterval(id);
    }, [fase, q, resp]);

    useEffect(() => {
        const k = (e: KeyboardEvent) => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); tocar(); } };
        if (fase === 'jugando' || fase === 'nivel') window.addEventListener('keydown', k);
        return () => window.removeEventListener('keydown', k);
    });

    const nivel = NIVELES[Math.min(3, Math.floor(q / 5))];
    const preg = rondaR.current[q] ?? nivel.preguntas[q % 5];

    return (
        <div className="relative h-[230px] select-none" style={{ touchAction: 'manipulation' }}
            onPointerDown={(e) => { if (fase !== 'listo' && fase !== 'pregunta' && fase !== 'reto') { e.preventDefault(); tocar(); } }}>
            <canvas ref={ref} className={`absolute inset-0 block h-[230px] w-full ${fase === 'listo' ? 'invisible' : ''}`}
                aria-label="Juego: Mixtli salta obstáculos y junta Ecopil pesos" />
            {fase === 'listo' ? (
                <>
                    <button type="button" onClick={() => empezar(true)} aria-label="Jugar con Mixtli" className="absolute bottom-6 right-4">
                        <Mixtli pose="pala" height={200} priority animated />
                    </button>
                    {children}
                    {verTop && mio && <TopDiez mio={mio} cerrar={() => setVerTop(false)} />}
                    <div className="absolute bottom-4 left-5 flex flex-col items-start gap-2">
                        {mio && <MiConcurso mio={mio} verTop={() => setVerTop(true)} />}
                        <button type="button" onClick={() => empezar(true)}
                            className="font-futura sticker rounded-full bg-ecopil-sun px-4 py-2 text-xs font-extrabold text-ink">
                            Juega con preguntas
                        </button>
                        <button type="button" onClick={() => empezar(false)}
                            className="font-futura sticker rounded-full bg-[var(--t-surface)] px-4 py-1.5 text-xs font-bold">
                            Solo correr
                        </button>
                    </div>
                </>
            ) : (
                <>
                    <div className="absolute inset-x-0 top-0 flex items-center justify-between font-futura text-xs font-bold tabular-nums">
                        <span>{nivel.nombre} · {nivel.lugar}</span>
                        <span className="flex items-center gap-1">
                            {conPreguntas && <span className="relative"><PesosPop evento={pop} /><span key={saber} className="pesos-bump rounded-full bg-brand-green px-2 py-0.5 text-ink">Saber {saber}</span></span>}
                            <span key={pesos} className="pesos-bump rounded-full bg-ecopil-sun px-2 py-0.5 text-ink">E$ {pesos}</span>
                        </span>
                    </div>
                    <div className="absolute left-0 top-5 font-futura text-[11px] opacity-70 tabular-nums">
                        {metros} m{conPreguntas ? ` · pregunta ${Math.min(20, q + 1)}/20` : ''} · {mio ? `tu mejor: ${mio.mejor} pts${mio.lugar ? ` (lugar ${mio.lugar})` : ''}` : `récord E$ ${record}`}{!oficial && ' · práctica'}
                    </div>
                    {fase === 'jugando' && (
                        <div className={`absolute left-0 top-9 rounded-full px-2 py-0.5 font-futura text-[10px] font-extrabold ${mision.hecha ? 'bg-brand-green text-ink' : mision.fallo ? 'bg-ecopil-red/30' : 'bg-[var(--t-surface)]/80'}`}>
                            🎯 {MISIONES[mision.tipo].texto(mision.meta)}{mision.hecha ? ` ✓ +${MISION_E} E$` : mision.fallo ? ' ✗' : mision.tipo === 'intacto' ? '' : ` ${mision.n}/${mision.meta}`}
                        </div>
                    )}
                    {fase === 'nivel' && (
                        <div className="absolute inset-y-0 left-24 right-0 flex flex-col items-center justify-center gap-1 text-center">
                            <p className="font-futura text-xs font-bold uppercase tracking-wider">{nivel.nombre}</p>
                            <p className="font-display text-3xl">{nivel.lugar}</p>
                            <p className="text-xs opacity-80">Junta Ecopil pesos para ayudar a más nodos. Toca para saltar; en el aire, toca otra vez para girar. Las mariposas te dan alas y las tunas te hacen inmune y te dan una vida.</p>
                            <p className="font-futura text-xs font-extrabold">🎯 Misión: {MISIONES[mision.tipo].texto(mision.meta)} (+{MISION_E} E$) · al final, un reto</p>
                        </div>
                    )}
                    {fase === 'reto' && <RetoNivel key={`${q}-${reto}`} tipo={reto} alTerminar={finReto} />}
                    {fase === 'pregunta' && (
                        <div className="sticker absolute inset-x-0 top-8 rounded-2xl bg-[var(--t-surface)] p-3">
                            <p className="flex justify-between font-futura text-[10px] font-extrabold uppercase tracking-wider text-[var(--t-accent)]"><span>¡Pregunta!</span>{resp === null && <span className={quedaSeg <= 4 ? 'text-ecopil-red' : ''}>⏱ {quedaSeg} s</span>}</p>
                            <p className="mb-2 text-sm font-semibold leading-snug">{preg.p}</p>
                            <div className="grid gap-1.5">
                                {ops.map((op) => (
                                    <button key={op.t} type="button" onClick={() => responder(op.ok)} disabled={bloqueo}
                                        className={`rounded-xl border-2 px-3 py-1.5 text-left text-xs font-semibold transition-all duration-300 ${bloqueo ? 'pointer-events-none opacity-40' : ''} ${
                                            resp === null ? 'border-[var(--t-border)] active:bg-[var(--t-surface-2)]'
                                                : op.ok ? 'border-brand-green bg-brand-green/30' : 'border-[var(--t-border)] opacity-50'}`}>
                                        {op.t}
                                    </button>
                                ))}
                            </div>
                            {resp !== null && (
                                <p className="mt-2 text-xs font-bold">{repetida ? (resp ? '¡Correcto! (ya la habías contestado: no suma)' : 'Uy, no. (ya la habías contestado: no resta)') : resp ? '¡Correcto! +5 E$ de conocimiento' : quedaSeg <= 0 ? 'Se acabó el tiempo. −10 E$ de conocimiento' : 'Uy, no. −10 E$ de conocimiento'}</p>
                            )}
                        </div>
                    )}
                    {fase === 'fin' && (
                        <div className="absolute inset-y-0 left-24 right-0 flex flex-col items-center justify-center gap-1 text-center">
                            <p className="font-display text-2xl">Carrera: {puntaje(pesos, metros)} pts</p>
                            {extras > 0 && <p className="font-futura text-[11px] font-extrabold">🎯 Retos y misiones: +{extras} E$ (incluidos)</p>}
                            {!oficial && <p className="text-[11px] font-bold">Partida de práctica: ya usaste tus {PARTIDAS_DIA} oficiales de hoy.</p>}
                            <p className="font-futura text-xs font-extrabold">E$ {pesos} · {metros} m{conPreguntas ? ` · Conocimiento ${saber >= 0 ? '+' : '−'}${Math.abs(saber)} E$` : ''}</p>
                            <p className="text-xs opacity-80">{nivelMuerte > 0 && seguidas < MAX_SEGUIR
                                ? `Toca para seguir desde ${NIVELES[nivelMuerte].nombre} (te quedan ${MAX_SEGUIR - seguidas})`
                                : 'Toca para empezar desde el Nivel 1'}</p>
                            {nivelMuerte > 0 && seguidas < MAX_SEGUIR && (
                                <button type="button" onPointerDown={(e) => { e.stopPropagation(); e.preventDefault(); empezar(preguntasR.current, 0); }}
                                    className="font-futura rounded-full border-2 border-current px-3 py-1 text-[11px] font-extrabold">
                                    Empezar desde el Nivel 1
                                </button>
                            )}
                            {nivelMuerte > 0 && seguidas < MAX_SEGUIR && <p className="text-[10px] opacity-70">Sigues con los E$ y metros que tenías al empezar el nivel. Las preguntas ya contestadas no vuelven a salir.</p>}
                            <Concurso jugador={jugador} guardado={guardado} lugar={mio?.lugar ?? null} />
                        </div>
                    )}
                    {fase === 'gano' && (
                        <div className="absolute inset-y-0 left-24 right-0 flex flex-col items-center justify-center gap-1 text-center">
                            <p className="font-display text-2xl">¡Cruzaste Hidalgo!</p>
                            <p className="text-sm">Juntaste E$ {pesos} para ayudar a más nodos.</p>
                            {extras > 0 && <p className="font-futura text-[11px] font-extrabold">🎯 Retos y misiones: +{extras} E$</p>}
                            <p className="font-futura text-sm font-extrabold">Carrera: {puntaje(pesos, metros)} pts{conPreguntas ? ` · Conocimiento ${saber >= 0 ? '+' : '−'}${Math.abs(saber)} E$` : ''}</p>
                            <p className="text-xs opacity-80">Toca para jugar de nuevo</p>
                            <Concurso jugador={jugador} guardado={guardado} lugar={mio?.lugar ?? null} />
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
