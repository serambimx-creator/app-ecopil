'use client';

// Fotos de las actividades para los reportes: subir varias a la vez (con nota),
// ver la galería por día y actividad, y descargar todo en un ZIP ordenado en carpetas.
import { useMemo, useState } from 'react';
import { Camera, Download, Loader2, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { comprimirFoto, FOTO_EVIDENCIA } from '@/lib/comprimir';
import { crearZip } from '@/lib/zip';
import { ahoraHidalgo, diaCorto, hora, DIAS, type DatosGestion, type Evidencia } from '@/lib/encuentro';

type Guardar = (tabla: string, fila: Record<string, unknown>) => Promise<unknown>;
type Borrar = (tabla: string, id: string) => Promise<void>;

const inp = 'w-full rounded-xl bg-gray-900 border-2 border-gray-700 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-green';
const lbl = 'block text-[10px] font-extrabold uppercase tracking-wider text-gray-500 mb-1';
const limpio = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w -]+/g, '').trim().slice(0, 60) || 'actividad';

export async function subirEvidencia(original: File, actividadId: string | null, nota: string | null, guardar: Guardar) {
    const file = await comprimirFoto(original, FOTO_EVIDENCIA); // ~1600 px, unos 300 KB
    const ext = file.type === 'image/jpeg' ? 'jpg' : file.name.split('.').pop() || 'jpg';
    const ruta = `evidencias/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from('encuentro-fotos').upload(ruta, file, { contentType: file.type });
    if (error) throw new Error(error.message);
    const url = supabase.storage.from('encuentro-fotos').getPublicUrl(ruta).data.publicUrl;
    await guardar('evidencias', { actividad_id: actividadId, foto_url: url, nota: nota || null });
}

export default function FotosPanel({ datos, guardar, borrar }: { datos: DatosGestion; guardar: Guardar; borrar: Borrar }) {
    const ahora = ahoraHidalgo();
    const acts = useMemo(() => [...datos.actividades].sort((a, b) => (a.dia + (a.inicio ?? '')).localeCompare(b.dia + (b.inicio ?? ''))), [datos.actividades]);
    const actual = acts.filter((a) => a.dia === ahora.dia && (a.inicio ?? '') <= ahora.hm).pop() ?? acts.find((a) => a.dia === ahora.dia);
    const [actId, setActId] = useState<string>(actual?.id ?? '');
    const [nota, setNota] = useState('');
    const [progreso, setProgreso] = useState<string | null>(null);
    const [error, setError] = useState('');
    const fotos = useMemo(() => datos.evidencias ?? [], [datos.evidencias]);
    const actById = useMemo(() => new Map(acts.map((a) => [a.id, a])), [acts]);

    const subir = async (files: File[]) => {
        setError('');
        let ok = 0;
        for (const [i, f] of files.entries()) {
            setProgreso(`Subiendo ${i + 1} de ${files.length}…`);
            try { await subirEvidencia(f, actId || null, nota.trim(), guardar); ok++; }
            catch (e) { setError(`Foto ${i + 1}: ${e instanceof Error ? e.message : String(e)}`); }
        }
        setProgreso(null);
        if (ok) setNota('');
    };

    const zip = async () => {
        setError('');
        const usados = new Set<string>();
        const archivos: { nombre: string; datos: Uint8Array }[] = [];
        for (const [i, e] of fotos.entries()) {
            setProgreso(`Preparando ZIP ${i + 1} de ${fotos.length}…`);
            try {
                const r = await fetch(e.foto_url);
                if (!r.ok) continue;
                const a = e.actividad_id ? actById.get(e.actividad_id) : undefined;
                const carpeta = a ? `${a.dia.slice(8)} dic/${hora(a.inicio).replace(':', '')} ${limpio(a.titulo)}` : 'General';
                let nombre = `${carpeta}/${e.created_at.slice(0, 16).replace(/[-:T]/g, '')}${e.nota ? ' ' + limpio(e.nota) : ''}`;
                while (usados.has(nombre)) nombre += '_';
                usados.add(nombre);
                archivos.push({ nombre: `${nombre}.${e.foto_url.split('.').pop()?.slice(0, 4) || 'jpg'}`, datos: new Uint8Array(await r.arrayBuffer()) });
            } catch { /* foto inaccesible: se omite */ }
        }
        // Índice para el reporte
        const csv = ['dia,hora,actividad,sede,nota,url', ...fotos.map((e) => {
            const a = e.actividad_id ? actById.get(e.actividad_id) : undefined;
            return [a?.dia ?? '', hora(a?.inicio ?? null), a?.titulo ?? 'General', a?.sede ?? '', e.nota ?? '', e.foto_url].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',');
        })].join('\n');
        archivos.push({ nombre: 'indice-fotos.csv', datos: new TextEncoder().encode('\ufeff' + csv) });
        const url = URL.createObjectURL(crearZip(archivos));
        const link = document.createElement('a');
        link.href = url; link.download = `fotos-encuentro-${ahora.dia}.zip`; link.click();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        setProgreso(null);
    };

    // Galería agrupada: día → actividad
    const grupos = useMemo(() => {
        const m = new Map<string, { titulo: string; fotos: Evidencia[] }>();
        for (const e of fotos) {
            const a = e.actividad_id ? actById.get(e.actividad_id) : undefined;
            const k = a ? `${a.dia}|${a.inicio ?? ''}|${a.id}` : '9999|General';
            if (!m.has(k)) m.set(k, { titulo: a ? `${diaCorto(a.dia)} · ${hora(a.inicio)} · ${a.titulo}` : 'General (sin actividad)', fotos: [] });
            m.get(k)!.fotos.push(e);
        }
        return [...m.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);
    }, [fotos, actById]);

    return (
        <div className="space-y-5">
            <div className="space-y-3 rounded-2xl border-2 border-gray-800 p-4">
                <p className="font-display text-lg font-semibold text-white">Subir fotos</p>
                <div>
                    <label className={lbl}>Actividad</label>
                    <select className={inp} value={actId} onChange={(e) => setActId(e.target.value)}>
                        <option value="">General (sin actividad)</option>
                        {DIAS.map((d) => (
                            <optgroup key={d} label={diaCorto(d)}>
                                {acts.filter((a) => a.dia === d).map((a) => <option key={a.id} value={a.id}>{hora(a.inicio)} {a.titulo}</option>)}
                            </optgroup>
                        ))}
                    </select>
                </div>
                <div>
                    <label className={lbl}>Nota (opcional, se aplica a las fotos que subas)</label>
                    <input className={inp} placeholder="Ej. plantación con niñas y niños de la escuela" value={nota} onChange={(e) => setNota(e.target.value)} />
                </div>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-green py-3 text-sm font-extrabold text-ink">
                    {progreso ? <><Loader2 size={16} className="animate-spin" /> {progreso}</> : <><Camera size={16} /> Tomar o elegir fotos</>}
                    <input type="file" accept="image/*" multiple disabled={!!progreso} className="hidden"
                        onChange={(e) => { const fs = Array.from(e.target.files ?? []); e.target.value = ''; if (fs.length) subir(fs); }} />
                </label>
                <p className="text-[11px] text-gray-500">Puedes elegir varias a la vez. Se reducen a 1600 px antes de subir para ahorrar datos.</p>
            </div>

            <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-white">{fotos.length} foto{fotos.length === 1 ? '' : 's'}</p>
                <button disabled={!fotos.length || !!progreso} onClick={zip} className="flex items-center gap-1.5 rounded-full border-2 border-gray-700 px-3 py-2 text-xs font-extrabold text-gray-200 disabled:opacity-40">
                    <Download size={14} /> Descargar todas (ZIP)
                </button>
            </div>
            {error && <p className="text-xs font-bold text-status-red">{error}</p>}

            {grupos.map((g) => (
                <div key={g.titulo} className="space-y-2">
                    <p className={lbl}>{g.titulo} · {g.fotos.length}</p>
                    <div className="grid grid-cols-3 gap-2">
                        {g.fotos.map((e) => (
                            <div key={e.id} className="relative">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <a href={e.foto_url} target="_blank" rel="noreferrer"><img src={e.foto_url} alt={e.nota ?? ''} loading="lazy" className="aspect-square w-full rounded-xl object-cover" /></a>
                                <button onClick={() => { if (confirm('¿Borrar esta foto?')) borrar('evidencias', e.id).catch((x) => setError(String(x))); }}
                                    className="absolute right-1 top-1 rounded-full bg-black/70 p-0.5 text-white"><X size={12} /></button>
                                {e.nota && <p className="mt-0.5 line-clamp-2 text-[10px] text-gray-400">{e.nota}</p>}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
            {!fotos.length && <p className="text-center text-sm text-gray-500">Aún no hay fotos. Súbelas durante cada actividad.</p>}
        </div>
    );
}
