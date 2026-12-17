'use client';

// Resumen de indicadores del Encuentro y descargas CSV para armar el reporte.
import { useMemo, useState } from 'react';
import { Download, Plus, X } from 'lucide-react';
import { useInfoRegistros } from '@/lib/infoRegistros';
import { nombreIndicador, diaCorto, rango, SEDES, INDICADORES, CATEGORIAS_IND, catIndicador, EDICION, type DatosGestion } from '@/lib/encuentro';

type Fila = Record<string, string | number | boolean | null | undefined>;

function descargar(nombre: string, filas: Fila[]) {
    if (!filas.length) return;
    const cols = Object.keys(filas[0]);
    const esc = (v: unknown) => { const t = v == null ? '' : String(v); return /[",\n;]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
    const csv = '﻿' + [cols.join(','), ...filas.map((f) => cols.map((c) => esc(f[c])).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `encuentro-${nombre}.csv`; a.click(); URL.revokeObjectURL(a.href);
}

const Dato = ({ n, t }: { n: string | number; t: string }) => (
    <div className="rounded-2xl bg-gray-900 border-2 border-gray-800 p-3">
        <p className="font-display text-2xl font-semibold text-white tabular-nums">{n}</p>
        <p className="text-[11px] text-gray-400">{t}</p>
    </div>
);

const inp = 'w-full rounded-xl bg-gray-900 border-2 border-gray-700 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-green';
const horas = (a?: { inicio: string | null; fin: string | null }) => {
    if (!a?.inicio || !a.fin) return 0;
    const m = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
    return Math.max(0, (m(a.fin) - m(a.inicio)) / 60);
};

export default function Reporte({ d, token, guardar, borrar }: {
    d: DatosGestion; token: string;
    guardar: (tabla: string, fila: Record<string, unknown>) => Promise<unknown>;
    borrar: (tabla: string, id: string) => Promise<void>;
}) {
    const [nuevo, setNuevo] = useState({ clave: 'organizaciones_aliadas', otro: '', valor: '', nota: '' });
    const [ocupado, setOcupado] = useState(false);
    const [error, setError] = useState('');
    const { info } = useInfoRegistros(token, d.registros);
    const asis = useMemo(() => d.asistencias ?? [], [d.asistencias]);
    const inds = useMemo(() => d.indicadores ?? [], [d.indicadores]);
    const enc = useMemo(() => d.encuesta ?? [], [d.encuesta]);
    const reg = d.registros;
    const aprobados = reg.filter((r) => r.estado === 'aprobado');
    const actById = useMemo(() => new Map(d.actividades.map((a) => [a.id, a])), [d.actividades]);
    const regById = useMemo(() => new Map(reg.map((r) => [r.id, r])), [reg]);

    const asistieron = new Set(asis.map((a) => a.registro_id)).size;
    const porAct = useMemo(() => {
        const m = new Map<string, number>(); asis.forEach((a) => m.set(a.actividad_id, (m.get(a.actividad_id) ?? 0) + 1));
        return [...m.entries()].map(([id, n]) => ({ a: actById.get(id), n })).filter((x) => x.a).sort((x, y) => (x.a!.dia + x.a!.inicio).localeCompare(y.a!.dia + y.a!.inicio));
    }, [asis, actById]);
    const totales = useMemo(() => {
        const m = new Map<string, { v: number; u: string | null }>();
        inds.forEach((i) => { const t = m.get(i.clave) ?? { v: 0, u: i.unidad }; t.v += Number(i.valor); m.set(i.clave, t); });
        return [...m.entries()];
    }, [inds]);
    const califs = enc.map((e) => e.calificacion).filter((x): x is number => x != null);
    const prom = califs.length ? (califs.reduce((a, b) => a + b, 0) / califs.length).toFixed(1) : '–';
    const volverian = enc.filter((e) => e.volveria).length;
    const bit = d.bitacora;
    const generales = inds.filter((i) => !i.actividad_id);

    // Reporte anual para Ecopil: lo que la app calcula sola + lo capturado, por categoría.
    // Una fila por indicador con año y edición, para pegar debajo de los años anteriores.
    const anual = useMemo(() => {
        const hechas = d.actividades.filter((a) => a.estado !== 'cancelado' && a.tipo !== 'traslado' && a.tipo !== 'preparacion' && a.tipo !== 'logistica' && a.tipo !== 'comida');
        const horasPersona = asis.reduce((t, a) => t + horas(actById.get(a.actividad_id)), 0);
        const auto: [string, string, number | string, string][] = [
            ['personas', 'Agentes registrados', reg.length, 'personas'],
            ['personas', 'Agentes participantes (aprobados)', aprobados.length, 'personas'],
            ['personas', 'Agentes con asistencia registrada', asistieron, 'personas'],
            ['personas', 'Personas del equipo anfitrión (staff)', d.gestores.length, 'personas'],
            ['vinculacion', 'Nodos representados', new Set(aprobados.map((r) => r.nodo)).size, 'nodos'],
            ['vinculacion', 'Ciudades de origen', new Set(aprobados.map((r) => (r.ciudad ?? '').trim().toLowerCase()).filter(Boolean)).size, 'ciudades'],
            ['vinculacion', 'Sedes visitadas', new Set(hechas.map((a) => a.sede).filter((x) => x && x !== 'hotel')).size, 'sedes'],
            ['formacion', 'Actividades del programa', hechas.length, 'actividades'],
            ['formacion', 'Talleres del programa', hechas.filter((a) => a.tipo === 'taller').length, 'talleres'],
            ['formacion', 'Horas-persona de participación', Math.round(horasPersona), 'horas'],
            ['otro', 'Encuestas respondidas', enc.length, 'encuestas'],
            ['otro', 'Satisfacción promedio', prom, 'de 5'],
            ['otro', 'Volvería a participar', enc.length ? Math.round((volverian / enc.length) * 100) : '–', '%'],
            ['otro', 'Incidentes / accidentes', `${bit.filter((b) => b.tipo === 'incidente').length} / ${bit.filter((b) => b.tipo === 'accidente').length}`, ''],
            ['otro', 'Fotos de evidencia', (d.evidencias ?? []).length, 'fotos'],
        ];
        const filas = [
            ...auto.map(([cat, indicador, valor, unidad]) => ({ cat, indicador, valor, unidad, fuente: 'Calculado por la app' })),
            ...totales.map(([k, t]) => ({ cat: catIndicador(k), indicador: nombreIndicador(k), valor: t.v, unidad: t.u ?? '', fuente: 'Capturado por staff' })),
        ];
        const orden = Object.keys(CATEGORIAS_IND);
        return filas.sort((a, b) => orden.indexOf(a.cat) - orden.indexOf(b.cat));
    }, [d, asis, actById, reg, aprobados, asistieron, enc, prom, volverian, bit, totales]);
    const run = async (fn: () => Promise<unknown>) => {
        setOcupado(true); setError('');
        try { await fn(); } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
        setOcupado(false);
    };
    const preset = INDICADORES.find((x) => x.clave === nuevo.clave)!;

    const descargas: [string, () => Fila[]][] = [
        [`reporte-anual-ecopil-${EDICION.anio}`, () => anual.map((f) => ({ anio: EDICION.anio, edicion: EDICION.numero, evento: EDICION.nombre,
            categoria: CATEGORIAS_IND[f.cat], indicador: f.indicador, valor: f.valor, unidad: f.unidad, fuente: f.fuente }))],
        ['registros', () => reg.map((r) => ({ nombre: r.nombre, nodo: r.nodo, ciudad: r.ciudad, estado: r.estado, grupo: r.grupo, confirmo: !!r.confirmado_en,
            actividades_asistidas: asis.filter((a) => a.registro_id === r.id).length, registrado: r.created_at,
            carta_folio: info?.[r.id]?.folio ?? '', temazcal: info?.[r.id]?.extras?.temazcal ?? '', acampada: info?.[r.id]?.extras?.acampada ?? '', pajareada: info?.[r.id]?.extras?.pajareada ?? '' }))],
        ['asistencia', () => asis.map((a) => { const x = actById.get(a.actividad_id); const r = regById.get(a.registro_id);
            return { dia: x?.dia, hora: x ? rango(x) : '', actividad: x?.titulo, sede: x?.sede ? SEDES[x.sede] : '', persona: r?.nombre, nodo: r?.nodo }; })],
        ['indicadores', () => inds.map((i) => { const x = i.actividad_id ? actById.get(i.actividad_id) : undefined;
            return { anio: EDICION.anio, dia: i.dia ?? x?.dia, actividad: x?.titulo ?? 'General del Encuentro', sede: x?.sede ? SEDES[x.sede] : '', categoria: CATEGORIAS_IND[catIndicador(i.clave)],
                indicador: nombreIndicador(i.clave), valor: i.valor, unidad: i.unidad, nota: i.nota, capturo: i.autor }; })],
        ['evidencias', () => (d.evidencias ?? []).map((e) => { const x = e.actividad_id ? actById.get(e.actividad_id) : undefined;
            return { dia: x?.dia, actividad: x?.titulo, foto: e.foto_url, nota: e.nota }; })],
        ['bitacora', () => bit.map((b) => ({ fecha: b.created_at, tipo: b.tipo, gravedad: b.gravedad, texto: b.texto, resuelto: b.resuelto, autor: b.autor,
            actividad: b.actividad_id ? actById.get(b.actividad_id)?.titulo : '' }))],
        ['encuesta', () => enc.map((e) => ({ calificacion: e.calificacion, lo_mejor: e.lo_mejor, mejorar: e.mejorar, compromiso: e.compromiso, volveria: e.volveria, fecha: e.created_at }))],
    ];

    return (
        <section className="space-y-5">
            {!d.asistencias && <p className="rounded-xl bg-ecopil-sun/20 p-3 text-xs text-ecopil-sun">Falta correr indicadores.sql en Supabase para capturar asistencia, indicadores y encuesta.</p>}
            <div className="grid grid-cols-2 gap-2">
                <Dato n={reg.length} t="Registros" />
                <Dato n={aprobados.length} t={`Aprobados · ${reg.filter((r) => r.confirmado_en).length} confirmaron`} />
                <Dato n={new Set(aprobados.map((r) => r.nodo)).size} t="Nodos representados" />
                <Dato n={asistieron} t="Personas con asistencia registrada" />
                {info && <>
                    <Dato n={aprobados.filter((r) => info[r.id]?.folio).length} t="Aprobados con carta compromiso" />
                    <Dato n={aprobados.filter((r) => info[r.id]?.extras?.temazcal).length} t="Aprobados que van al temazcal" />
                    <Dato n={aprobados.filter((r) => info[r.id]?.extras?.acampada).length} t="Aprobados que acampan en Ajolotequio" />
                    <Dato n={aprobados.filter((r) => info[r.id]?.extras?.pajareada).length} t="Aprobados que van a la pajareada" />
                </>}
            </div>

            <div className="space-y-2">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500">Resultados</p>
                {totales.length === 0 && <p className="text-sm text-gray-500">Aún no hay indicadores capturados. Se agregan desde cada actividad del cronograma o abajo como generales.</p>}
                <div className="grid grid-cols-2 gap-2">
                    {totales.map(([k, t]) => <Dato key={k} n={`${t.v.toLocaleString('es-MX')}${t.u ? ` ${t.u}` : ''}`} t={nombreIndicador(k)} />)}
                </div>
            </div>

            <div className="space-y-3 rounded-2xl border-2 border-brand-green/40 p-3">
                <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-brand-green">Reporte anual Ecopil · {EDICION.anio}</p>
                    <p className="text-[11px] text-gray-400">Indicadores del {EDICION.numero}º Encuentro por categoría. Descarga el CSV y pégalo bajo los años anteriores.</p>
                </div>
                {Object.entries(CATEGORIAS_IND).map(([c, n]) => {
                    const filas = anual.filter((f) => f.cat === c);
                    if (!filas.length) return null;
                    return (
                        <div key={c} className="space-y-1">
                            <p className="text-xs font-bold text-white">{n}</p>
                            {filas.map((f) => (
                                <div key={f.indicador} className="flex items-baseline gap-2 text-xs">
                                    <span className="flex-1 text-gray-300">{f.indicador}{f.fuente.startsWith('Capturado') && <span className="text-gray-600"> · capturado</span>}</span>
                                    <span className="font-bold text-white tabular-nums">{typeof f.valor === 'number' ? f.valor.toLocaleString('es-MX') : f.valor} <span className="font-normal text-gray-500">{f.unidad}</span></span>
                                </div>
                            ))}
                        </div>
                    );
                })}

                <div className="space-y-2 border-t-2 border-dashed border-gray-800 pt-3">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500">Indicadores generales (no ligados a una actividad)</p>
                    {generales.map((i) => (
                        <div key={i.id} className="flex items-center gap-2 rounded-xl bg-gray-900 p-2.5 text-sm">
                            <span className="flex-1 text-white">{nombreIndicador(i.clave)}{i.nota && <span className="block text-[11px] text-gray-500">{i.nota}</span>}</span>
                            <span className="font-bold text-white tabular-nums">{Number(i.valor).toLocaleString('es-MX')} {i.unidad}</span>
                            <button disabled={ocupado} onClick={() => run(() => borrar('indicadores', i.id))} className="text-gray-600"><X size={14} /></button>
                        </div>
                    ))}
                    <div className="grid grid-cols-[1fr_90px_auto] gap-2">
                        <select className={inp} value={nuevo.clave} onChange={(e) => setNuevo({ ...nuevo, clave: e.target.value })}>
                            {Object.entries(CATEGORIAS_IND).map(([c, n]) => (
                                <optgroup key={c} label={n}>
                                    {INDICADORES.filter((x) => x.cat === c).map((x) => <option key={x.clave} value={x.clave}>{x.nombre}</option>)}
                                </optgroup>
                            ))}
                        </select>
                        <input type="number" inputMode="decimal" className={inp} placeholder={preset.unidad || 'Cant.'} value={nuevo.valor} onChange={(e) => setNuevo({ ...nuevo, valor: e.target.value })} />
                        <button disabled={!nuevo.valor || ocupado || (nuevo.clave === 'otro' && !nuevo.otro.trim())}
                            onClick={() => run(async () => {
                                await guardar('indicadores', { clave: nuevo.clave === 'otro' ? `otro:${nuevo.otro.trim()}` : nuevo.clave, valor: Number(nuevo.valor), unidad: preset.unidad || null, nota: nuevo.nota.trim() || null });
                                setNuevo({ ...nuevo, valor: '', otro: '', nota: '' });
                            })}
                            className="rounded-xl bg-brand-green px-3 text-ink disabled:opacity-40"><Plus size={16} /></button>
                    </div>
                    {nuevo.clave === 'otro' && <input className={inp} placeholder="¿Qué indicador? (ej. árboles adoptados)" value={nuevo.otro} onChange={(e) => setNuevo({ ...nuevo, otro: e.target.value })} />}
                    <input className={inp} placeholder="Nota o fuente (opcional, ej. lista de aliados)" value={nuevo.nota} onChange={(e) => setNuevo({ ...nuevo, nota: e.target.value })} />
                    {error && <p className="text-xs font-bold text-status-red">{error}</p>}
                </div>
            </div>

            <div className="space-y-2">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500">Asistencia por actividad</p>
                {porAct.length === 0 && <p className="text-sm text-gray-500">Sin listas todavía.</p>}
                {porAct.map(({ a, n }) => (
                    <div key={a!.id} className="flex items-center gap-2 text-sm">
                        <span className="w-14 shrink-0 text-xs text-gray-500">{diaCorto(a!.dia)}</span>
                        <span className="flex-1 truncate text-white">{a!.titulo}</span>
                        <span className="font-bold text-white tabular-nums">{n}</span>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
                <Dato n={bit.filter((b) => b.tipo === 'incidente').length} t="Incidentes" />
                <Dato n={bit.filter((b) => b.tipo === 'accidente').length} t="Accidentes" />
                <Dato n={(d.evidencias ?? []).length} t="Fotos de evidencia" />
            </div>

            <div className="grid grid-cols-3 gap-2">
                <Dato n={enc.length} t="Encuestas" />
                <Dato n={prom} t="Calificación promedio (1–5)" />
                <Dato n={enc.length ? `${Math.round((volverian / enc.length) * 100)}%` : '–'} t="Volvería" />
            </div>

            <div className="space-y-2">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500">Descargar para el reporte (Excel)</p>
                <div className="grid grid-cols-2 gap-2">
                    {descargas.map(([n, f], i) => (
                        <button key={n} onClick={() => descargar(n, f())} className={i === 0
                            ? 'col-span-2 flex items-center justify-center gap-1.5 rounded-full bg-brand-green py-2 text-xs font-extrabold text-ink'
                            : 'flex items-center justify-center gap-1.5 rounded-full border-2 border-gray-700 py-2 text-xs font-bold capitalize text-gray-200'}>
                            <Download size={13} /> {i === 0 ? `Reporte anual Ecopil ${EDICION.anio}` : n}
                        </button>
                    ))}
                </div>
            </div>
        </section>
    );
}
