'use client';

import SoloValidados from '@/components/layout/SoloValidados';
import { Fragment, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { clsx } from 'clsx';
import { ChevronDown, Navigation, Map as MapIcon, Check, Sparkles, Backpack, BookOpen, Wifi, Lightbulb, Bus, ChevronRight } from 'lucide-react';
import Mixtli from '@/components/brand/Mixtli';
import { ecopil, TOKEN_KEY } from '@/lib/ecopil';
import { PesosPop, sonidoPesos } from '@/lib/pesosFx';
import { GUIA, type SedeGuia } from '@/data/guia-sedes';
import { usePublico, ahoraHidalgo } from '@/lib/encuentro';

const DIAS = [17, 18, 19, 20, 21];
const CHECK_KEY = 'guia_checklist';
const RESP_KEY = 'guia_respuestas';

function leer<T>(k: string, d: T): T { try { return JSON.parse(localStorage.getItem(k) || '') as T; } catch { return d; } }
function guardar(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin storage */ } }

function Seccion({ titulo, icono: Icono, abierta, toggle, extra, children }: {
    titulo: string; icono: typeof Check; abierta: boolean; toggle: () => void; extra?: React.ReactNode; children: React.ReactNode;
}) {
    return (
        <div className="rounded-2xl border-2 border-[var(--t-border)] bg-[var(--t-surface)]">
            <button type="button" onClick={toggle} className="flex w-full items-center gap-2 p-3 text-left">
                <Icono size={16} className="text-[var(--t-accent)]" />
                <span className="font-futura flex-1 text-sm font-extrabold">{titulo}</span>
                {extra}
                <ChevronDown size={16} className={clsx('text-[var(--t-text-faint)] transition-transform', abierta && 'rotate-180')} />
            </button>
            {abierta && <div className="px-3 pb-3 text-sm leading-relaxed text-[var(--t-text-secondary)]">{children}</div>}
        </div>
    );
}

type Respondidas = Record<string, boolean>; // pregunta -> ¿acertó?

function Trivia({ s, resp, responder }: {
    s: SedeGuia; resp: Respondidas; responder: (p: string, ok: boolean) => Promise<number>;
}) {
    // Cada pregunta se contesta una sola vez: acierto +5 E$, error -5 E$ (marcador de Conocimiento). Al terminar, resumen.
    const [actual, setActual] = useState<string | null>(null);
    const [elegida, setElegida] = useState<string | null>(null);
    const [pop, setPop] = useState<{ id: number; delta: number } | null>(null);
    const [delta, setDelta] = useState<number | null>(null);
    const pendientes = s.trivia.filter((q) => !(q.p in resp));
    const q = s.trivia.find((x) => x.p === actual) ?? pendientes[0];
    const ops = useMemo(() => q ? q.o.map((t, i) => ({ t, ok: i === 0 })).sort((a, b) => a.t.localeCompare(b.t)) : [], [q]);
    const okElegida = ops.find((o) => o.t === elegida)?.ok;
    const elegir = async (o: { t: string; ok: boolean }) => {
        if (!q || elegida !== null) return;
        setActual(q.p); setElegida(o.t);
        const d = await responder(q.p, o.ok); setDelta(d);
        if (d) { sonidoPesos(d); setPop({ id: Date.now(), delta: d }); }
    };
    const otra = () => { setActual(null); setElegida(null); setDelta(null); };
    const aciertos = s.trivia.filter((x) => resp[x.p] === true).length;
    const contestadas = s.trivia.filter((x) => x.p in resp).length;
    const ganados = aciertos * 5 - (contestadas - aciertos) * 5;

    if (!q) {
        return (
            <div className="sticker rounded-2xl bg-ecopil-sun p-4 text-ink">
                <p className="font-futura text-[10px] font-extrabold uppercase tracking-wider">Reto de Mixtli · completado</p>
                <p className="font-display mt-1 text-2xl leading-tight">{ganados >= 0 ? '+' : '−'}{Math.abs(ganados)} E$ en esta sede</p>
                <p className="mt-1 text-xs font-semibold">Acertaste {aciertos} de {s.trivia.length}. Ya no hay más preguntas aquí; sigue con las otras sedes.</p>
            </div>
        );
    }
    return (
        <div className="sticker relative rounded-2xl bg-ecopil-sun p-4 text-ink">
            <PesosPop evento={pop} />
            <p className="font-futura text-[10px] font-extrabold uppercase tracking-wider">Reto de Mixtli · pregunta {Math.min(s.trivia.length, contestadas + (elegida === null ? 1 : 0))} de {s.trivia.length}</p>
            <p className="mt-1 font-bold leading-snug">{q.p}</p>
            <div className="mt-2 grid gap-1.5">
                {ops.map((o) => (
                    <button key={o.t} type="button" disabled={elegida !== null} onClick={() => elegir(o)}
                        className={clsx('rounded-xl border-2 border-ink px-3 py-1.5 text-left text-xs font-bold transition-colors',
                            elegida === null ? 'bg-white/70 active:bg-white' : o.ok ? 'bg-brand-green' : elegida === o.t ? 'bg-ecopil-red/40' : 'bg-white/40 opacity-60')}>
                        {o.t}
                    </button>
                ))}
            </div>
            {elegida !== null && (
                <>
                    <p className="mt-2 text-xs font-semibold">{okElegida ? '¡Bien! ' : 'Casi. '}{delta === 0 ? '(Ya la habías contestado en el juego: sin E$.) ' : delta === null ? '' : `${delta > 0 ? '+' : '−'}${Math.abs(delta)} E$. `}{q.dato}</p>
                    <button type="button" onClick={otra} className="font-futura mt-2 rounded-full bg-ink px-3 py-1.5 text-[11px] font-extrabold text-white">
                        {pendientes.filter((x) => x.p !== q.p).length > 0 ? 'Siguiente pregunta' : 'Ver mi resultado'}
                    </button>
                </>
            )}
        </div>
    );
}

function SedeCard({ s, llegar, checks, toggleCheck, resp, responder }: {
    s: SedeGuia; llegar?: string; checks: string[]; toggleCheck: (item: string) => void;
    resp: Respondidas; responder: (p: string, ok: boolean) => Promise<number>;
}) {
    const [abierta, setAbierta] = useState<string | null>('haremos');
    const t = (k: string) => setAbierta(abierta === k ? null : k);
    const listos = s.llevar.filter((i) => checks.includes(`${s.slug}:${i}`)).length;
    const ciencia = [['Historia', s.historia], ['Rocas y agua', s.geologia], ['Plantas y animales', s.biologia]].filter(([, v]) => v) as [string, string][];
    const serv = [['Baños', s.servicios.banos], ['Señal', s.servicios.senal], ['Comida', s.servicios.comida], ['Acceso', s.servicios.acceso]].filter(([, v]) => v) as [string, string][];
    const mapa = llegar ?? `https://www.google.com/maps/dir/?api=1&destination=${s.coords[0]},${s.coords[1]}`;

    return (
        <article className="overflow-hidden rounded-3xl border-2 border-[var(--t-border)] bg-[var(--t-surface-2)]">
            <div className="relative h-48 bg-[var(--t-accent-tint-bg)]">
                {s.foto ? <Image src={s.foto} alt={s.nombre} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
                    : s.logo ? <Image src={s.logo} alt={s.nombre} fill sizes="50vw" className="object-contain p-10" /> : null}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10">
                    <h2 className="font-display text-2xl font-semibold leading-tight text-white">{s.nombre}</h2>
                    <p className="font-futura text-[11px] font-bold text-white/85">{s.altitud} · {s.temp} · {s.clima}</p>
                </div>
            </div>

            <div className="space-y-2.5 p-4">
                <p className="text-sm leading-relaxed text-[var(--t-text)]">{s.resumen}</p>
                {s.lectura && (
                    <Link href={`/guia/territorio/${s.slug}`} className="sticker flex items-center gap-3 rounded-2xl bg-ecopil-sun px-4 py-3 text-ink">
                        <Bus size={22} className="shrink-0" />
                        <span className="flex-1"><span className="block text-sm font-extrabold">Conoce el territorio</span><span className="block text-xs">Lectura para el camino, con fotos</span></span>
                        <ChevronRight size={20} />
                    </Link>
                )}
                <div className="flex gap-2">
                    <a href={mapa} target="_blank" rel="noreferrer" className="sticker inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-brand-green px-3 py-2 text-xs font-extrabold text-ink">
                        <Navigation size={14} /> Cómo llegar
                    </a>
                    <a href="/mapa" className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border-2 border-[var(--t-border)] bg-[var(--t-surface)] px-3 py-2 text-xs font-extrabold">
                        <MapIcon size={14} /> Ver en el mapa
                    </a>
                </div>

                <Seccion titulo="Qué haremos" icono={Sparkles} abierta={abierta === 'haremos'} toggle={() => t('haremos')}>
                    <ul className="space-y-1">{s.haremos.map((h) => <li key={h} className="flex gap-2"><span className="text-[var(--t-accent)]">•</span>{h}</li>)}</ul>
                </Seccion>

                <Seccion titulo="Qué llevar" icono={Backpack} abierta={abierta === 'llevar'} toggle={() => t('llevar')}
                    extra={<span className={clsx('rounded-full px-2 text-[10px] font-extrabold', listos === s.llevar.length ? 'bg-brand-green text-ink' : 'bg-[var(--t-surface-2)]')}>{listos}/{s.llevar.length}</span>}>
                    <p className="mb-2 text-xs text-[var(--t-text-muted)]">Palomea lo que ya tienes en la mochila.</p>
                    <ul className="space-y-1.5">
                        {s.llevar.map((i) => {
                            const ok = checks.includes(`${s.slug}:${i}`);
                            return (
                                <li key={i}>
                                    <button type="button" onClick={() => toggleCheck(`${s.slug}:${i}`)} className="flex w-full items-start gap-2 text-left">
                                        <span className={clsx('mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2', ok ? 'border-brand-green bg-brand-green text-ink' : 'border-[var(--t-border)]')}>
                                            {ok && <Check size={13} strokeWidth={3} />}
                                        </span>
                                        <span className={clsx(ok && 'line-through opacity-60')}>{i}</span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                    {s.ojo && <p className="mt-3 rounded-xl border-2 border-ecopil-orange bg-ecopil-sun/25 p-2 text-xs font-semibold text-[var(--t-text)]">Ojo: {s.ojo}</p>}
                </Seccion>

                {serv.length > 0 && (
                    <Seccion titulo="Servicios" icono={Wifi} abierta={abierta === 'serv'} toggle={() => t('serv')}>
                        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">{serv.map(([k, v]) => <Fragment key={k}><dt className="font-bold">{k}</dt><dd>{v}</dd></Fragment>)}</dl>
                    </Seccion>
                )}

                {ciencia.length > 0 && (
                    <Seccion titulo="Para saber más" icono={BookOpen} abierta={abierta === 'ciencia'} toggle={() => t('ciencia')}>
                        <div className="space-y-2">{ciencia.map(([k, v]) => <p key={k}><b className="text-[var(--t-text)]">{k}.</b> {v}</p>)}</div>
                    </Seccion>
                )}

                <div id={`reto-${s.slug}`} className="scroll-mt-20"><Trivia s={s} resp={resp} responder={responder} /></div>
            </div>
        </article>
    );
}

function GuiaPageContenido() {
    const hoy = Number(ahoraHidalgo().dia.slice(8, 10));
    const enEvento = ahoraHidalgo().dia.startsWith('2026-12') && DIAS.includes(hoy);
    const [dia, setDia] = useState(enEvento ? hoy : 18);
    const [checks, setChecks] = useState<string[]>([]);
    const [resp, setResp] = useState<Respondidas>({});
    const [saldo, setSaldo] = useState(0);
    // Desde "Conoce el territorio": /guia?reto=slug abre el día de esa sede y baja a su reto.
    useEffect(() => {
        const slug = new URLSearchParams(window.location.search).get('reto');
        const sede = GUIA.find((g) => g.slug === slug); if (!sede) return;
        if (!sede.dias.includes(dia)) setDia(sede.dias[0]);
        const t = setTimeout(() => document.getElementById(`reto-${sede.slug}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const { datos } = usePublico();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leer localStorage tras hidratar
    useEffect(() => { setChecks(leer(CHECK_KEY, [])); setResp(leer(RESP_KEY, {})); }, []);

    // "Cómo llegar": el enlace que el staff puso en el cronograma, si hay
    const llegar = useMemo(() => {
        const m: Record<string, string> = {};
        (datos?.actividades ?? []).forEach((a) => { if (a.sede && a.destino_url && !m[a.sede]) m[a.sede] = a.destino_url; });
        return m;
    }, [datos]);

    const toggleCheck = (k: string) => setChecks((c) => { const n = c.includes(k) ? c.filter((x) => x !== k) : [...c, k]; guardar(CHECK_KEY, n); return n; });
    // Saldo de E$ de la guía: vive en Supabase (una vez por pregunta y por agente); aquí solo hay copia local.
    useEffect(() => {
        const t = (() => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } })(); if (!t) return;
        ecopil.rpc('guia_estado', { p_token: t }).then(({ data }) => {
            if (data) { setSaldo(data.saldo ?? 0); setResp(data.respondidas ?? {}); guardar(RESP_KEY, data.respondidas ?? {}); }
        });
    }, []);
    const responder = async (p: string, ok: boolean) => {
        setResp((r) => { const n = { ...r, [p]: ok }; guardar(RESP_KEY, n); return n; });
        const t = (() => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } })();
        const d = ok ? 5 : -5;
        if (!t) { setSaldo((x) => x + d); return d; }
        const { data } = await ecopil.rpc('guia_responder', { p_token: t, p_pregunta: p, p_correcta: ok });
        if (data) { setSaldo(data.saldo ?? 0); return data.delta ?? 0; }
        setSaldo((x) => x + d); return d;
    };
    const totalPreg = GUIA.reduce((n, g) => n + g.trivia.length, 0);
    const sedes = GUIA.filter((s) => s.dias.includes(dia));

    return (
        <div className="theme-surface min-h-screen bg-[var(--t-bg)] pb-28 pt-4 text-[var(--t-text)]">
            <header className="sticker mb-4 flex items-center gap-2 rounded-3xl bg-[var(--t-surface)] p-4 pr-2">
                <div className="flex-1">
                    <h1 className="font-display text-3xl font-semibold leading-none">Guía de sedes</h1>
                    <p className="mt-2 text-sm text-[var(--t-text-muted)]">Qué haremos en cada lugar, qué llevar y cómo llegar. Resuelve los retos de Mixtli.</p>
                    <p className="font-futura mt-2 text-xs font-extrabold text-[var(--t-accent)]">Tu Conocimiento: <span key={saldo} className="pesos-bump">{saldo}</span> E$ · {Object.keys(resp).length}/{totalPreg} preguntas</p>
                    <p className="mt-1 text-xs text-[var(--t-text-muted)]">Cada pregunta cuenta una sola vez: acierto +5 E$, error −5 E$. Suma con las preguntas del juego de Mixtli. Lee "Conoce el territorio" antes de responder.</p>
                </div>
                <Mixtli pose="lupa" height={96} className="shrink-0" />
            </header>

            {GUIA.some((g) => g.lectura) && (
                <section className="mb-4">
                    <p className="font-futura mb-2 text-xs font-extrabold uppercase tracking-wider text-[var(--t-accent)]">Conoce el territorio · para leer en el camino</p>
                    <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
                        {GUIA.filter((g) => g.lectura).map((g) => (
                            <Link key={g.slug} href={`/guia/territorio/${g.slug}`} className="sticker relative h-36 w-60 shrink-0 overflow-hidden rounded-3xl bg-ink">
                                {(g.portada ?? g.foto) && <Image src={(g.portada ?? g.foto)!} alt={g.nombre} fill sizes="240px" className="object-cover" />}
                                <span className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                                <span className="absolute inset-x-0 bottom-0 p-3 text-white">
                                    <span className="font-futura block text-[10px] font-extrabold uppercase tracking-wider text-ecopil-sun">Día {g.dias.join(' y ')}</span>
                                    <span className="font-display block text-lg font-semibold leading-tight">{g.nombre}</span>
                                </span>
                            </Link>
                        ))}
                    </div>
                    <p className="mt-2 text-xs text-[var(--t-text-muted)]">Conocer un lugar antes de pisarlo cambia lo que ves en él. Léelo como leerías tu propia región: así empieza la línea base de un proyecto. Muchas preguntas del juego de Mixtli salen de aquí.</p>
                </section>
            )}

            <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
                {DIAS.map((d) => (
                    <button key={d} type="button" onClick={() => setDia(d)}
                        className={clsx('font-futura shrink-0 rounded-full border-2 px-5 py-2 text-sm font-bold uppercase tracking-wider',
                            dia === d ? 'sticker bg-brand-green text-ink' : 'border-[var(--t-border)] bg-[var(--t-surface)] text-[var(--t-text-faint)]')}>
                        {d} dic
                    </button>
                ))}
            </div>

            {dia === 17 ? (
                <div className="sticker flex items-center gap-3 rounded-3xl bg-ecopil-leaf p-5 text-ink">
                    <div className="flex-1">
                        <p className="font-display text-xl font-semibold leading-tight">Día de llegada</p>
                        <p className="mt-1 text-sm">Bienvenida a las 19:30 en el Hotel City Express Tula, nuestra base hasta el 20. Las sedes de campo empiezan el 18.</p>
                        <a href={`https://www.google.com/maps/dir/?api=1&destination=20.0431598,-99.2609751`} target="_blank" rel="noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-sm font-extrabold underline"><Navigation size={14} /> Cómo llegar al hotel</a>
                    </div>
                    <Mixtli pose="asoma" height={90} className="shrink-0" />
                </div>
            ) : (
                <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
                    {sedes.map((s) => (
                        <SedeCard key={s.slug} s={s} llegar={llegar[s.slug]} checks={checks} toggleCheck={toggleCheck}
                            resp={resp} responder={responder} />
                    ))}
                </div>
            )}

            <p className="mt-6 flex items-start gap-2 text-xs text-[var(--t-text-faint)]"><Lightbulb size={14} className="shrink-0" /> Tu lista y tus retos se guardan en este celular.</p>
        </div>
    );
}

export default function GuiaPage() {
    return <SoloValidados><GuiaPageContenido /></SoloValidados>;
}
