'use client';

// Retos al final de cada nivel del juego de Mixtli. Cada uno dura poco (15–35 s), empieza solo
// cuando el jugador toca "¡Va!" y devuelve los E$ ganados, que suman a la Carrera.
import { useEffect, useRef, useState } from 'react';

export type TipoReto = 'memorama' | 'inclina' | 'residuos' | 'memorama2';

export const RETOS: Record<TipoReto, { titulo: string; instruccion: string; seg: number }> = {
    memorama: { titulo: 'Memorama de la sierra', instruccion: 'Encuentra las 6 parejas. +4 E$ por pareja y +1 E$ por segundo que te sobre.', seg: 30 },
    inclina: { titulo: 'Siembra inclinando', instruccion: 'Inclina el celular (o arrastra el dedo) para atrapar semillas 🌱 +2 y esquivar basura 🥤 −3.', seg: 20 },
    residuos: { titulo: 'Separa los residuos', instruccion: 'Toca el bote correcto para cada residuo. +3 E$ si aciertas, −2 si no.', seg: 20 },
    memorama2: { titulo: 'Memorama experto', instruccion: 'Ahora son 8 parejas. +4 E$ por pareja y +1 E$ por segundo que te sobre.', seg: 40 },
};

export function RetoNivel({ tipo, alTerminar }: { tipo: TipoReto; alTerminar: (e: number) => void }) {
    const [jugando, setJugando] = useState(false);
    const [resultado, setResultado] = useState<number | null>(null);
    const r = RETOS[tipo];
    const fin = (e: number) => { setResultado(e); setTimeout(() => alTerminar(e), 1600); };

    const empezar = async () => {
        // iPhone pide permiso para leer la inclinación; tiene que ser con un toque
        if (tipo === 'inclina') {
            const DOE = (globalThis as unknown as { DeviceOrientationEvent?: { requestPermission?: () => Promise<string> } }).DeviceOrientationEvent;
            try { await DOE?.requestPermission?.(); } catch { /* sin permiso: se juega arrastrando */ }
        }
        setJugando(true);
    };

    return (
        <div className="sticker absolute inset-x-0 top-6 bottom-0 overflow-hidden rounded-2xl bg-[var(--t-surface)] p-2" onPointerDown={(e) => e.stopPropagation()}>
            {resultado !== null ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                    <p className="font-futura text-[10px] font-extrabold uppercase tracking-wider text-[var(--t-accent)]">Reto terminado</p>
                    <p className="font-display text-3xl">{resultado >= 0 ? '+' : '−'}{Math.abs(resultado)} E$</p>
                </div>
            ) : !jugando ? (
                <div className="flex h-full flex-col items-center justify-center gap-2 px-3 text-center">
                    <p className="font-futura text-[10px] font-extrabold uppercase tracking-wider text-[var(--t-accent)]">¡Reto de fin de nivel!</p>
                    <p className="font-display text-2xl leading-none">{r.titulo}</p>
                    <p className="text-xs opacity-80">{r.instruccion} Tienes {r.seg} s.</p>
                    <button type="button" onClick={empezar} className="font-futura sticker rounded-full bg-ecopil-sun px-5 py-1.5 text-sm font-extrabold text-ink">¡Va!</button>
                </div>
            ) : tipo === 'inclina' ? <Inclina seg={r.seg} fin={fin} />
                : tipo === 'residuos' ? <Residuos seg={r.seg} fin={fin} />
                : <Memorama seg={r.seg} pares={tipo === 'memorama2' ? 8 : 6} fin={fin} />}
        </div>
    );
}

function useCuenta(seg: number, alAcabar: () => void) {
    const [quedan, setQuedan] = useState(seg);
    const acabar = useRef(alAcabar);
    useEffect(() => { acabar.current = alAcabar; });
    useEffect(() => {
        const t0 = Date.now();
        const id = setInterval(() => {
            const q = Math.max(0, seg - Math.floor((Date.now() - t0) / 1000));
            setQuedan(q);
            if (q === 0) { clearInterval(id); acabar.current(); }
        }, 200);
        return () => clearInterval(id);
    }, [seg]);
    return quedan;
}

const Barra = ({ quedan, seg, e }: { quedan: number; seg: number; e: number }) => (
    <div className="mb-1 flex items-center gap-2 font-futura text-[11px] font-bold tabular-nums">
        <div className="h-1.5 flex-1 rounded-full bg-[var(--t-surface-2)]"><div className="h-full rounded-full bg-ecopil-sun transition-all" style={{ width: `${(quedan / seg) * 100}%` }} /></div>
        <span>{quedan} s</span><span className="rounded-full bg-ecopil-sun px-2 text-ink">E$ {e}</span>
    </div>
);

const FICHAS = ['🌵', '🦎', '🦋', '🌲', '💧', '🐝', '🌽', '🦉', '🍄', '🌻'];
const barajar = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

function Memorama({ seg, pares, fin }: { seg: number; pares: number; fin: (e: number) => void }) {
    const [cartas] = useState(() => barajar(barajar(FICHAS).slice(0, pares).flatMap((f) => [f, f])));
    const [abiertas, setAbiertas] = useState<number[]>([]);
    const [hechas, setHechas] = useState<Set<number>>(new Set());
    const listo = useRef(false);
    const e = (hechas.size / 2) * 4;
    const quedan = useCuenta(seg, () => { if (!listo.current) { listo.current = true; fin(e); } });
    const tocar = (i: number) => {
        if (listo.current || abiertas.length === 2 || abiertas.includes(i) || hechas.has(i)) return;
        const a = [...abiertas, i]; setAbiertas(a);
        if (a.length === 2) {
            const par = cartas[a[0]] === cartas[a[1]];
            setTimeout(() => {
                setAbiertas([]);
                if (!par) return;
                const h = new Set(hechas); h.add(a[0]); h.add(a[1]); setHechas(h);
                if (h.size === cartas.length && !listo.current) { listo.current = true; fin((h.size / 2) * 4 + quedan); }
            }, par ? 250 : 650);
        }
    };
    const cols = pares === 8 ? 'grid-cols-8' : 'grid-cols-6';
    return (
        <div className="flex h-full flex-col">
            <Barra quedan={quedan} seg={seg} e={e} />
            <div className={`grid flex-1 ${cols} gap-1`}>
                {cartas.map((f, i) => {
                    const ver = abiertas.includes(i) || hechas.has(i);
                    return (
                        <button key={i} type="button" onClick={() => tocar(i)}
                            className={`flex items-center justify-center rounded-lg text-2xl transition-all ${hechas.has(i) ? 'bg-brand-green/30' : ver ? 'bg-[var(--t-surface-2)]' : 'bg-ecopil-leaf'}`}>
                            {ver ? f : ''}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

type Cae = { id: number; x: number; y: number; bueno: boolean; ok?: boolean };
function Inclina({ seg, fin }: { seg: number; fin: (e: number) => void }) {
    const caja = useRef<HTMLDivElement>(null);
    const [pos, setPos] = useState(0.5); // 0–1
    const posR = useRef(0.5);
    const [items, setItems] = useState<Cae[]>([]);
    const [e, setE] = useState(0);
    const eR = useRef(0);
    const listo = useRef(false);
    const quedan = useCuenta(seg, () => { if (!listo.current) { listo.current = true; fin(eR.current); } });

    useEffect(() => {
        const mover = (ev: DeviceOrientationEvent) => {
            if (ev.gamma == null) return;
            const p = Math.min(1, Math.max(0, 0.5 + ev.gamma / 50)); posR.current = p; setPos(p);
        };
        window.addEventListener('deviceorientation', mover);
        let id = 0, sig = 0, prev = 0;
        const paso = (t: number) => {
            const dt = prev ? Math.min(40, t - prev) : 16; prev = t;
            sig -= dt;
            setItems((arr) => {
                let a = arr.map((it) => ({ ...it, y: it.y + dt * 0.00045 * (it.bueno ? 1 : 1.25) }));
                if (sig <= 0) { sig = 550 + Math.random() * 350; a.push({ id: t, x: 0.05 + Math.random() * 0.9, y: 0, bueno: Math.random() < 0.65 }); }
                a = a.map((it) => {
                    if (it.ok === undefined && it.y > 0.78 && it.y < 0.95 && Math.abs(it.x - posR.current) < 0.1) {
                        const d = it.bueno ? 2 : -3; eR.current += d; setE(eR.current);
                        return { ...it, ok: true };
                    }
                    return it;
                });
                return a.filter((it) => it.y < 1.05 && !it.ok);
            });
            id = requestAnimationFrame(paso);
        };
        id = requestAnimationFrame(paso);
        return () => { window.removeEventListener('deviceorientation', mover); cancelAnimationFrame(id); };
    }, []);

    const arrastrar = (ev: React.PointerEvent) => {
        const b = caja.current?.getBoundingClientRect(); if (!b) return;
        const p = Math.min(1, Math.max(0, (ev.clientX - b.left) / b.width)); posR.current = p; setPos(p);
    };
    return (
        <div className="flex h-full flex-col">
            <Barra quedan={quedan} seg={seg} e={e} />
            <div ref={caja} className="relative flex-1 touch-none overflow-hidden rounded-xl bg-[var(--t-surface-2)]" onPointerMove={arrastrar} onPointerDown={arrastrar}>
                {items.map((it) => (
                    <span key={it.id} className="absolute -translate-x-1/2 text-xl" style={{ left: `${it.x * 100}%`, top: `${it.y * 100}%` }}>{it.bueno ? '🌱' : '🥤'}</span>
                ))}
                <span className="absolute bottom-0 -translate-x-1/2 text-3xl" style={{ left: `${pos * 100}%` }}>🧺</span>
            </div>
        </div>
    );
}

const RESIDUOS: [string, 0 | 1 | 2][] = [
    ['🍌', 0], ['🍎', 0], ['🥚', 0], ['🍂', 0], ['☕', 0], ['🌽', 0],
    ['🥫', 1], ['📦', 1], ['🍾', 1], ['📰', 1], ['🧴', 1], ['🥛', 1],
    ['🔋', 2], ['🧻', 2], ['🩹', 2], ['🚬', 2], ['💊', 2],
];
const BOTES = [{ t: 'Orgánico', c: 'bg-brand-green' }, { t: 'Reciclable', c: 'bg-ecopil-sun' }, { t: 'Sanitario / especial', c: 'bg-gray-400' }];
function Residuos({ seg, fin }: { seg: number; fin: (e: number) => void }) {
    const [actual, setActual] = useState(() => RESIDUOS[Math.floor(Math.random() * RESIDUOS.length)]);
    const [e, setE] = useState(0);
    const eR = useRef(0);
    const [marca, setMarca] = useState<null | boolean>(null);
    const listo = useRef(false);
    const quedan = useCuenta(seg, () => { if (!listo.current) { listo.current = true; fin(eR.current); } });
    const elegir = (b: number) => {
        if (listo.current || marca !== null) return;
        const ok = actual[1] === b; eR.current += ok ? 3 : -2; setE(eR.current); setMarca(ok);
        setTimeout(() => { setMarca(null); let n = actual; while (n === actual) n = RESIDUOS[Math.floor(Math.random() * RESIDUOS.length)]; setActual(n); }, ok ? 180 : 500);
    };
    return (
        <div className="flex h-full flex-col">
            <Barra quedan={quedan} seg={seg} e={e} />
            <div className="flex flex-1 items-center justify-center text-5xl">{actual[0]}{marca !== null && <span className="ml-2 text-2xl">{marca ? '✅' : '❌'}</span>}</div>
            <div className="grid grid-cols-3 gap-1.5">
                {BOTES.map((b, i) => (
                    <button key={b.t} type="button" onClick={() => elegir(i)} className={`rounded-xl py-3 text-xs font-extrabold text-ink ${b.c}`}>🗑️ {b.t}</button>
                ))}
            </div>
        </div>
    );
}
