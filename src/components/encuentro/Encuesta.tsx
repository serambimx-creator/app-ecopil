'use client';

import { useState } from 'react';
import { clsx } from 'clsx';
import { Loader2, Star } from 'lucide-react';
import { ecopil, type MiRegistro } from '@/lib/ecopil';

// Encuesta de salida (una respuesta por agente; se puede corregir). Se usa en Mi registro y en Resumen.
export default function Encuesta({ token, previa, listo }: { token: string; previa: MiRegistro['encuesta']; listo: () => void }) {
    const [f, setF] = useState({ calificacion: previa?.calificacion ?? 0, lo_mejor: previa?.lo_mejor ?? '', mejorar: previa?.mejorar ?? '', compromiso: previa?.compromiso ?? '', volveria: previa?.volveria ?? null as boolean | null });
    const [ocupado, setOcupado] = useState(false);
    const ta = 'w-full rounded-2xl border-2 border-[var(--t-border)] bg-[var(--t-bg)] px-3 py-2 text-sm text-[var(--t-text)] focus:outline-none focus:border-brand-green';
    return (
        <form className="space-y-3" onSubmit={async (e) => {
            e.preventDefault(); setOcupado(true);
            await ecopil.rpc('encuentro_encuesta', { p_token: token, p_calificacion: f.calificacion || null, p_lo_mejor: f.lo_mejor, p_mejorar: f.mejorar, p_compromiso: f.compromiso, p_volveria: f.volveria });
            setOcupado(false); listo();
        }}>
            <div>
                <p className="mb-1 text-sm font-bold">¿Cómo calificas el Encuentro?</p>
                <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                        <button type="button" key={n} onClick={() => setF({ ...f, calificacion: n })} aria-label={`${n} estrellas`}>
                            <Star size={30} className={n <= f.calificacion ? 'fill-ecopil-sun text-ink' : 'text-[var(--t-border)]'} />
                        </button>
                    ))}
                </div>
            </div>
            <label className="block text-sm font-bold">¿Qué fue lo mejor?<textarea rows={2} className={ta} value={f.lo_mejor} onChange={(e) => setF({ ...f, lo_mejor: e.target.value })} /></label>
            <label className="block text-sm font-bold">¿Qué mejorarías?<textarea rows={2} className={ta} value={f.mejorar} onChange={(e) => setF({ ...f, mejorar: e.target.value })} /></label>
            <label className="block text-sm font-bold">¿Qué te llevas para aplicar en tu nodo?<textarea rows={2} className={ta} value={f.compromiso} onChange={(e) => setF({ ...f, compromiso: e.target.value })} /></label>
            <div>
                <p className="mb-1 text-sm font-bold">¿Volverías al próximo Encuentro?</p>
                <div className="flex gap-2">
                    {([[true, 'Sí'], [false, 'No']] as const).map(([v, t]) => (
                        <button type="button" key={t} onClick={() => setF({ ...f, volveria: v })}
                            className={clsx('flex-1 rounded-full border-2 py-2 text-sm font-bold', f.volveria === v ? 'sticker bg-ecopil-sun text-ink' : 'border-[var(--t-border)]')}>{t}</button>
                    ))}
                </div>
            </div>
            <button disabled={ocupado || !f.calificacion} className="font-futura sticker w-full rounded-full bg-brand-green py-3 font-extrabold text-ink disabled:opacity-50">
                {ocupado ? <Loader2 className="mx-auto animate-spin" /> : previa ? 'Actualizar respuestas' : 'Enviar'}
            </button>
        </form>
    );
}
