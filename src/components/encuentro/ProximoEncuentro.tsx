import Link from 'next/link';
import { Trophy, ArrowRight } from 'lucide-react';
import Mixtli from '@/components/brand/Mixtli';
import { PROXIMA_SEDE } from '@/data/resumen';

// Tarjeta estelar: el nodo que organiza el siguiente Encuentro. Va en la portada y en /resumen.
export default function ProximoEncuentro({ conEnlace }: { conEnlace?: boolean }) {
    return (
        <div className="sticker relative overflow-hidden rounded-[28px] bg-ecopil-sun p-5 text-ink">
            <p className="font-futura inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-ecopil-sun">
                <Trophy size={12} /> Sede del {PROXIMA_SEDE.edicion}
            </p>
            <p className="font-display mt-2 max-w-[72%] text-[30px] font-semibold leading-[1.05]">Nodo {PROXIMA_SEDE.nodo}</p>
            <p className="mt-1 max-w-[70%] text-sm font-semibold">{PROXIMA_SEDE.texto}</p>
            <p className="mt-2 text-[11px] font-extrabold uppercase tracking-wider opacity-70">{PROXIMA_SEDE.fecha}</p>
            {conEnlace && (
                <Link href="/resumen" className="mt-3 inline-flex items-center gap-1 text-sm font-extrabold underline">
                    Ver el resumen del 7º Encuentro <ArrowRight size={14} />
                </Link>
            )}
            <Mixtli pose="sembrando" height={96} className="absolute -bottom-1 -right-2" />
        </div>
    );
}
