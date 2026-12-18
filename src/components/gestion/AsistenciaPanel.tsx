'use client';

// Bitácora de asistencia: por actividad, quién vino y quién falta (de los aprobados),
// marcar/desmarcar, y descarga CSV (Excel) de la actividad o de todo el Encuentro.
import { useMemo, useState } from 'react';
import { clsx } from 'clsx';
import { Check, Download, Search, Phone } from 'lucide-react';
import { diaCorto, rango, DIAS, type DatosGestion } from '@/lib/encuentro';

type Rpc = (fn: string, a: Record<string, unknown>) => Promise<unknown>;
type Fila = Record<string, string | number>;

const inp = 'w-full rounded-xl bg-gray-900 border-2 border-gray-700 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-green';
const tel = (t: string) => t.replace(/\D/g, '');

function descargar(nombre: string, filas: Fila[]) {
    if (!filas.length) return;
    const cols = Object.keys(filas[0]);
    const esc = (v: unknown) => { const t = v == null ? '' : String(v); return /[",\n;]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
    const csv = '\uFEFF' + [cols.join(','), ...filas.map((f) => cols.map((c) => esc(f[c])).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `encuentro-${nombre}.csv`; a.click(); URL.revokeObjectURL(a.href);
}
const slug = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

export default function AsistenciaPanel({ datos, rpc, dia: diaInicial }: { datos: DatosGestion; rpc: Rpc; dia: string }) {
    const asis = useMemo(() => datos.asistencias ?? [], [datos]);
    const aprobados = useMemo(() => datos.registros.filter((r) => r.estado === 'aprobado').sort((a, b) => a.nombre.localeCompare(b.nombre)), [datos]);
    const acts = useMemo(() => datos.actividades.filter((a) => a.tipo !== 'traslado'), [datos]);
    const cuenta = useMemo(() => {
        const m: Record<string, number> = {};
        asis.forEach((x) => { m[x.actividad_id] = (m[x.actividad_id] ?? 0) + 1; });
        return m;
    }, [asis]);
    const conLista = acts.filter((a) => cuenta[a.id]);

    const [soloLista, setSoloLista] = useState(conLista.length > 0);
    const [dia, setDia] = useState(DIAS.includes(diaInicial) ? diaInicial : DIAS[1]);
    const delDia = (soloLista ? conLista : acts).filter((a) => soloLista || a.dia === dia);
    const [actId, setActId] = useState<string>('');
    const act = acts.find((a) => a.id === actId) ?? delDia[0];
    const [ver, setVer] = useState<'faltan' | 'vinieron'>('faltan');
    const [q, setQ] = useState('');
    const [ocupado, setOcupado] = useState<string | null>(null);
    const [error, setError] = useState('');

    const presentes = useMemo(() => new Set(asis.filter((x) => x.actividad_id === act?.id).map((x) => x.registro_id)), [asis, act]);
    const vinieron = aprobados.filter((r) => presentes.has(r.id));
    const faltan = aprobados.filter((r) => !presentes.has(r.id));
    const lista = (ver === 'faltan' ? faltan : vinieron).filter((r) => !q || `${r.nombre} ${r.nodo}`.toLowerCase().includes(q.toLowerCase()));

    const marcar = async (rid: string, si: boolean) => {
        if (!act) return;
        setOcupado(rid); setError('');
        try { await rpc('gestor_asistencia', { p_actividad: act.id, p_registro: rid, p_presente: si }); }
        catch (e) { setError(e instanceof Error ? e.message : String(e)); }
        setOcupado(null);
    };

    const bajarActividad = () => act && descargar(`asistencia-${act.dia}-${slug(act.titulo)}`, aprobados.map((r) => ({
        actividad: act.titulo, dia: diaCorto(act.dia), horario: rango(act), nombre: r.nombre, nodo: r.nodo, telefono: r.telefono, correo: r.email,
        asistencia: presentes.has(r.id) ? 'Vino' : 'Falta',
    })));
    // Matriz: una fila por persona, una columna por actividad con lista
    const bajarTodo = () => {
        const cols = conLista;
        if (!cols.length) return;
        descargar('asistencia-completa', aprobados.map((r) => {
            const f: Fila = { nombre: r.nombre, nodo: r.nodo, telefono: r.telefono, correo: r.email };
            let n = 0;
            cols.forEach((a) => {
                const si = asis.some((x) => x.actividad_id === a.id && x.registro_id === r.id);
                if (si) n++;
                f[`${diaCorto(a.dia)} ${a.inicio?.slice(0, 5) ?? ''} ${a.titulo}`] = si ? 'Vino' : 'Falta';
            });
            f.total_asistencias = n; f.total_faltas = cols.length - n;
            return f;
        }));
    };

    return (
        <section className="space-y-3">
            <div className="rounded-2xl border-2 border-gray-800 bg-gray-900 p-3 space-y-2">
                <p className="text-sm text-gray-300">{conLista.length} actividades con lista · {asis.length} asistencias marcadas · {aprobados.length} agentes aprobados</p>
                <button onClick={bajarTodo} disabled={!conLista.length} className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-gray-700 py-2 text-xs font-extrabold text-gray-200 disabled:opacity-40">
                    <Download size={14} /> Descargar todo (Excel)
                </button>
            </div>

            <div className="flex gap-2">
                <button onClick={() => { setSoloLista(true); setActId(''); }} className={clsx('flex-1 rounded-full py-2 text-xs font-extrabold border-2', soloLista ? 'sticker bg-ecopil-sun text-ink' : 'border-gray-700 text-gray-400')}>Con lista ({conLista.length})</button>
                <button onClick={() => { setSoloLista(false); setActId(''); }} className={clsx('flex-1 rounded-full py-2 text-xs font-extrabold border-2', !soloLista ? 'sticker bg-ecopil-sun text-ink' : 'border-gray-700 text-gray-400')}>Elegir actividad</button>
            </div>
            {!soloLista && (
                <div className="flex gap-1.5 overflow-x-auto">
                    {DIAS.map((d) => (
                        <button key={d} onClick={() => { setDia(d); setActId(''); }} className={clsx('shrink-0 rounded-full px-3 py-1.5 text-xs font-bold border-2', dia === d ? 'border-brand-green text-brand-green' : 'border-gray-700 text-gray-400')}>{diaCorto(d)}</button>
                    ))}
                </div>
            )}
            {delDia.length === 0 ? (
                <p className="text-sm text-gray-500">{soloLista ? 'Todavía no se ha pasado lista en ninguna actividad. Usa "Elegir actividad".' : 'No hay actividades ese día.'}</p>
            ) : (
                <select className={inp} value={act?.id ?? ''} onChange={(e) => setActId(e.target.value)}>
                    {delDia.map((a) => <option key={a.id} value={a.id}>{soloLista ? `${diaCorto(a.dia)} · ` : ''}{rango(a)} · {a.titulo} ({cuenta[a.id] ?? 0})</option>)}
                </select>
            )}

            {act && (
                <>
                    <div className="grid grid-cols-2 gap-2">
                        <button onClick={() => setVer('faltan')} className={clsx('rounded-2xl border-2 p-3 text-left', ver === 'faltan' ? 'border-ecopil-red bg-ecopil-red/10' : 'border-gray-800 bg-gray-900')}>
                            <p className="font-display text-2xl font-semibold text-white tabular-nums">{faltan.length}</p>
                            <p className="text-[11px] text-gray-400">Faltan</p>
                        </button>
                        <button onClick={() => setVer('vinieron')} className={clsx('rounded-2xl border-2 p-3 text-left', ver === 'vinieron' ? 'border-brand-green bg-brand-green/10' : 'border-gray-800 bg-gray-900')}>
                            <p className="font-display text-2xl font-semibold text-white tabular-nums">{vinieron.length}</p>
                            <p className="text-[11px] text-gray-400">Vinieron</p>
                        </button>
                    </div>
                    <button onClick={bajarActividad} className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-gray-700 py-2 text-xs font-extrabold text-gray-200">
                        <Download size={14} /> Descargar esta actividad
                    </button>
                    <div className="relative"><Search size={14} className="absolute left-3 top-2.5 text-gray-500" />
                        <input className={clsx(inp, 'pl-8')} placeholder="Buscar nombre o nodo" value={q} onChange={(e) => setQ(e.target.value)} /></div>
                    {error && <p className="text-xs font-bold text-status-red">{error}</p>}
                    <div className="space-y-1.5">
                        {lista.map((r) => {
                            const si = presentes.has(r.id);
                            return (
                                <div key={r.id} className={clsx('flex items-center gap-2 rounded-xl p-2', si ? 'bg-brand-green/15' : 'bg-gray-900')}>
                                    <button disabled={ocupado === r.id} onClick={() => marcar(r.id, !si)} title={si ? 'Quitar asistencia' : 'Marcar asistencia'}
                                        className={clsx('flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2', si ? 'border-brand-green bg-brand-green text-ink' : 'border-gray-600')}>
                                        {si && <Check size={14} />}
                                    </button>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm text-white">{r.nombre}</p>
                                        <p className="truncate text-[11px] text-gray-500">{r.nodo}</p>
                                    </div>
                                    {!si && r.telefono && (
                                        <a href={`tel:${tel(r.telefono)}`} className="rounded-full border-2 border-gray-700 p-1.5 text-gray-300" title="Llamar"><Phone size={13} /></a>
                                    )}
                                </div>
                            );
                        })}
                        {!lista.length && <p className="text-sm text-gray-500">{ver === 'faltan' ? 'No falta nadie 🎉' : 'Nadie marcado todavía.'}</p>}
                    </div>
                </>
            )}
        </section>
    );
}
