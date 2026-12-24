'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { clsx } from 'clsx';
import { Loader2, Send, Trash2, EyeOff, Eye, MessageCircle, ChevronDown, CalendarDays } from 'lucide-react';
import SoloValidados from '@/components/layout/SoloValidados';
import ProximoEncuentro from '@/components/encuentro/ProximoEncuentro';
import Encuesta from '@/components/encuentro/Encuesta';
import { ecopil, type MiRegistro } from '@/lib/ecopil';
import { tokensAcceso, useAcceso } from '@/context/AccesoContext';
import { DIA_COLOR, diaCorto } from '@/lib/encuentro';
import { CIFRAS, DIAS_RESUMEN, FOTOS_RESUMEN, NODOS_PRESENTES } from '@/data/resumen';

type Comentario = { id: string; texto: string; fecha: string; oculto: boolean; nombre: string; nodo: string | null; foto_url: string | null; mio: boolean };

const fechaCorta = (f: string) => new Date(f).toLocaleString('es-MX', { timeZone: 'America/Mexico_City', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

function Comentarios() {
    const { acceso } = useAcceso();
    const [lista, setLista] = useState<Comentario[] | null>(null);
    const [texto, setTexto] = useState('');
    const [ocupado, setOcupado] = useState(false);
    const [error, setError] = useState('');
    const esGestor = acceso === 'gestor';

    const cargar = useCallback(async () => {
        const { agente, gestor } = tokensAcceso();
        const { data, error } = await ecopil.rpc('encuentro_comentarios_lista', { p_token: agente, p_gestor: gestor });
        if (error) { setError('No se pudieron cargar los comentarios. Revisa tu conexión.'); setLista([]); return; }
        setLista((data as Comentario[] | null) ?? []);
    }, []);
    useEffect(() => { const t = setTimeout(cargar, 0); return () => clearTimeout(t); }, [cargar]);

    const publicar = async (e: React.FormEvent) => {
        e.preventDefault();
        const { agente } = tokensAcceso();
        if (!agente || !texto.trim()) return;
        setOcupado(true); setError('');
        const { data, error } = await ecopil.rpc('encuentro_comentar', { p_token: agente, p_texto: texto });
        setOcupado(false);
        if (error || !data) { setError('No se pudo publicar (máximo 20 comentarios por persona).'); return; }
        setTexto(''); cargar();
    };
    const borrar = async (id: string) => {
        const { agente } = tokensAcceso();
        await ecopil.rpc('encuentro_comentario_borrar', { p_token: agente, p_id: id }); cargar();
    };
    const ocultar = async (c: Comentario) => {
        const { gestor } = tokensAcceso();
        await ecopil.rpc('gestor_comentario_ocultar', { p_token: gestor, p_id: c.id, p_oculto: !c.oculto }); cargar();
    };

    return (
        <div className="space-y-3">
            {acceso === 'aprobado' && (
                <form onSubmit={publicar} className="sticker space-y-2 rounded-3xl bg-[var(--t-surface)] p-4">
                    <label className="block text-sm font-bold" htmlFor="comentario">Deja un comentario para todos</label>
                    <textarea id="comentario" rows={3} maxLength={1000} value={texto} onChange={(e) => setTexto(e.target.value)}
                        placeholder="Un agradecimiento, un recuerdo, una idea para el próximo Encuentro…"
                        className="w-full rounded-2xl border-2 border-[var(--t-border)] bg-[var(--t-bg)] px-3 py-2 text-sm text-[var(--t-text)] focus:border-brand-green focus:outline-none" />
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-[var(--t-text-faint)]">Lo ven los agentes validados con tu nombre y nodo.</span>
                        <button disabled={ocupado || !texto.trim()} className="font-futura sticker inline-flex items-center gap-1.5 rounded-full bg-brand-green px-4 py-2 text-sm font-extrabold text-ink disabled:opacity-50">
                            {ocupado ? <Loader2 size={16} className="animate-spin" /> : <Send size={14} />} Publicar
                        </button>
                    </div>
                </form>
            )}
            {esGestor && <p className="rounded-2xl bg-ecopil-sun/30 p-3 text-xs font-semibold">Como gestor ves todos los comentarios y puedes ocultar los que no correspondan.</p>}
            {error && <p className="text-xs font-bold text-status-red">{error}</p>}
            {lista === null ? (
                <div className="flex justify-center py-6"><Loader2 className="animate-spin text-[var(--t-text-faint)]" /></div>
            ) : lista.length === 0 ? (
                <p className="py-4 text-center text-sm text-[var(--t-text-muted)]">Aún no hay comentarios. ¡Sé la primera persona en escribir!</p>
            ) : (
                <ul className="space-y-2">
                    {lista.map((c) => (
                        <li key={c.id} className={clsx('rounded-3xl border-2 border-[var(--t-border)] bg-[var(--t-surface)] p-3', c.oculto && 'opacity-50')}>
                            <div className="flex items-center gap-2">
                                {c.foto_url
                                    // eslint-disable-next-line @next/next/no-img-element
                                    ? <img src={c.foto_url} alt="" className="h-8 w-8 rounded-full object-cover" />
                                    : <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ecopil-leaf text-xs font-extrabold text-ink">{c.nombre.slice(0, 1)}</span>}
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-bold">{c.nombre}</p>
                                    <p className="truncate text-[11px] text-[var(--t-text-faint)]">{c.nodo ? `Nodo ${c.nodo} · ` : ''}{fechaCorta(c.fecha)}{c.oculto ? ' · oculto' : ''}</p>
                                </div>
                                {c.mio && <button onClick={() => borrar(c.id)} aria-label="Borrar mi comentario" className="p-1 text-[var(--t-text-faint)]"><Trash2 size={16} /></button>}
                                {esGestor && <button onClick={() => ocultar(c)} aria-label={c.oculto ? 'Mostrar' : 'Ocultar'} className="p-1 text-[var(--t-text-faint)]">{c.oculto ? <Eye size={16} /> : <EyeOff size={16} />}</button>}
                            </div>
                            <p className="mt-2 whitespace-pre-wrap text-sm">{c.texto}</p>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function EncuestaAgente() {
    const [token, setToken] = useState<string | null>(null);
    const [previa, setPrevia] = useState<MiRegistro['encuesta'] | undefined>(undefined);
    const [abierta, setAbierta] = useState(false);
    const cargar = useCallback(async (t: string) => {
        const { data } = await ecopil.rpc('encuentro_mi_registro3', { p_token: t });
        setPrevia((data as MiRegistro | null)?.encuesta ?? null);
    }, []);
    useEffect(() => {
        const t = setTimeout(() => { const { agente } = tokensAcceso(); setToken(agente); if (agente) cargar(agente); }, 0);
        return () => clearTimeout(t);
    }, [cargar]);
    if (!token || previa === undefined) return null;
    return (
        <div className="sticker space-y-3 rounded-3xl bg-[var(--t-surface)] p-4">
            <button onClick={() => setAbierta(!abierta)} className="flex w-full items-center justify-between text-left">
                <span>
                    <span className="font-display block text-xl font-semibold">Cuéntanos cómo te fue</span>
                    <span className="text-xs text-[var(--t-text-muted)]">{previa ? 'Ya respondiste, gracias. Puedes corregir.' : '1 minuto. Solo la ve el equipo organizador.'}</span>
                </span>
                <ChevronDown className={clsx('transition-transform', abierta && 'rotate-180')} />
            </button>
            {abierta && <Encuesta token={token} previa={previa} listo={() => { setAbierta(false); cargar(token); }} />}
        </div>
    );
}

function ResumenContenido() {
    return (
        <div className="theme-surface min-h-screen space-y-6 bg-[var(--t-bg)] px-4 pb-28 pt-4 text-[var(--t-text)]">
            <div>
                <p className="font-futura text-xs font-extrabold uppercase tracking-[0.2em] text-[var(--t-accent)]">Resumen · 17–21 dic 2026</p>
                <h1 className="font-display mt-1 text-[28px] font-semibold leading-[1.08]">Lo que vivimos en el 7º Encuentro</h1>
            </div>

            <ProximoEncuentro />

            <div className="grid grid-cols-4 gap-2">
                {CIFRAS.map((c) => (
                    <div key={c.t} className="sticker rounded-2xl bg-[var(--t-surface)] p-2 text-center">
                        <p className="font-display text-2xl font-semibold">{c.n}</p>
                        <p className="text-[10px] uppercase tracking-wider text-[var(--t-text-faint)]">{c.t}</p>
                    </div>
                ))}
            </div>

            <section className="space-y-3">
                <h2 className="font-display text-2xl font-semibold">Día por día</h2>
                {DIAS_RESUMEN.map((d) => (
                    <div key={d.dia} className="flex gap-3">
                        <span className={clsx('sticker flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl text-ink', DIA_COLOR[d.dia] ?? 'bg-ecopil-leaf')}>
                            <span className="text-lg font-extrabold leading-none">{diaCorto(d.dia).split(' ')[0]}</span>
                            <span className="text-[9px] font-bold uppercase">dic</span>
                        </span>
                        <div>
                            <p className="font-bold">{d.titulo}</p>
                            <p className="text-sm text-[var(--t-text-secondary)]">{d.texto}</p>
                        </div>
                    </div>
                ))}
                <Link href="/programa" className="inline-flex items-center gap-1 text-xs font-bold underline text-[var(--t-text-muted)]"><CalendarDays size={14} /> Ver el programa original</Link>
            </section>

            {FOTOS_RESUMEN.length > 0 && (
                <section className="space-y-3">
                    <h2 className="font-display text-2xl font-semibold">Fotos</h2>
                    <div className="grid grid-cols-2 gap-2">
                        {FOTOS_RESUMEN.map((f) => (
                            <figure key={f.src} className="overflow-hidden rounded-2xl border-2 border-[var(--t-border)]">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={f.src} alt={f.pie} loading="lazy" className="aspect-square w-full object-cover" />
                                <figcaption className="p-2 text-[11px] text-[var(--t-text-muted)]">{f.pie}</figcaption>
                            </figure>
                        ))}
                    </div>
                </section>
            )}

            <section className="space-y-2">
                <h2 className="font-display text-2xl font-semibold">Nodos presentes</h2>
                <div className="flex flex-wrap gap-1.5">
                    {NODOS_PRESENTES.map((n) => <span key={n} className="rounded-full border-2 border-[var(--t-border)] px-3 py-1 text-xs font-bold">{n}</span>)}
                </div>
            </section>

            <section id="retroalimentacion" className="scroll-mt-24 space-y-3">
                <h2 className="font-display flex items-center gap-2 text-2xl font-semibold"><MessageCircle size={22} /> Retroalimentación y comentarios</h2>
                <EncuestaAgente />
                <Comentarios />
            </section>
        </div>
    );
}

export default function ResumenPage() {
    return <SoloValidados><ResumenContenido /></SoloValidados>;
}
