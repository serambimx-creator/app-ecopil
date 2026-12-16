'use client';

import { useEffect, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { ecopil } from '@/lib/ecopil';
import { diaCorto, SEDES } from '@/lib/encuentro';

interface Tarea { id: string; dia: string; inicio: string | null; titulo: string; sede: string | null; material: string | null; detalle: string | null }

// Actividades donde el staff asignó a este agente como responsable.
export default function MisTareas({ token }: { token: string }) {
    const [tareas, setTareas] = useState<Tarea[]>([]);
    useEffect(() => {
        ecopil.rpc('encuentro_mis_tareas', { p_token: token }).then(({ data }) => setTareas((data as Tarea[]) ?? []));
    }, [token]);
    if (tareas.length === 0) return null;
    return (
        <div className="sticker rounded-3xl bg-[var(--t-surface)] p-4 space-y-2">
            <p className="font-futura flex items-center gap-2 text-sm font-extrabold text-[var(--t-text)]"><ClipboardList size={16} /> Tus responsabilidades</p>
            {tareas.map((t) => (
                <div key={t.id} className="rounded-2xl bg-[var(--t-bg)] p-3">
                    <p className="text-xs text-[var(--t-text-muted)]">{diaCorto(t.dia)}{t.inicio ? ` · ${t.inicio.slice(0, 5)}` : ''}{t.sede ? ` · ${SEDES[t.sede] ?? t.sede}` : ''}</p>
                    <p className="font-bold text-[var(--t-text)]">{t.titulo}{t.detalle ? ` · ${t.detalle}` : ''}</p>
                    {t.material && <p className="text-xs text-[var(--t-text-secondary)]">Llevar: {t.material}</p>}
                </div>
            ))}
        </div>
    );
}
