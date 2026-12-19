'use client';

// Dos marcadores para el regalo del cierre: Carrera (mejor partida del juego) y Conocimiento (preguntas de guía + juego).
import { useCallback, useEffect, useState } from 'react';
import { Loader2, RefreshCw, Trophy } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Fila = {
    registro_id: string; nombre: string; nodo: string; estado: string; puntos: number; pesos: number; metros: number; aciertos: number;
    con_preguntas: boolean; retos?: number; segundos: number; fin: string; partidas: number; sospechosas: number;
};
type Saber = { registro_id: string; nombre: string; nodo: string; estado: string; saldo: number; contestadas: number; aciertos: number };
const min = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function RankingJuego({ token }: { token: string }) {
    const [filas, setFilas] = useState<Fila[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [vista, setVista] = useState<'carrera' | 'saber'>('carrera');
    const [saber, setSaber] = useState<Saber[] | null>(null);
    const cargar = useCallback(() => supabase.rpc('gestor_juego', { p_token: token }).then(({ data, error }) => {
        if (error) setError(/gestor_juego/.test(error.message) ? 'Falta correr juego_partidas.sql en Supabase.' : error.message);
        else { setError(null); setFilas((data as Fila[]) ?? []); }
        supabase.rpc('gestor_conocimiento', { p_token: token }).then(({ data: d }) => setSaber((d as Saber[]) ?? []));
    }), [token]);
    useEffect(() => { cargar(); }, [cargar]);

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-lg text-white"><Trophy size={18} className="text-ecopil-sun" /> Juego de Mixtli</h2>
                <button type="button" onClick={cargar} className="rounded-full border-2 border-gray-700 p-1.5 text-gray-300" aria-label="Actualizar"><RefreshCw size={14} /></button>
            </div>
            <div className="flex gap-2">
                {(['carrera', 'saber'] as const).map((v) => (
                    <button key={v} type="button" onClick={() => setVista(v)}
                        className={`rounded-full px-3 py-1 text-xs font-bold ${vista === v ? 'bg-ecopil-sun text-ink' : 'border-2 border-gray-700 text-gray-300'}`}>
                        {v === 'carrera' ? 'Carrera' : 'Conocimiento'}
                    </button>
                ))}
            </div>
            <p className="text-xs text-gray-400">{vista === 'carrera'
                ? 'Mejor partida oficial de cada agente (solo cuentan las primeras 10 partidas de cada día; las demás son práctica). Puntos = E$ de monedas, mariposas, tunas, retos y misiones + 1 por cada 100 m (las preguntas no cuentan aquí). Al perder pueden seguir desde su nivel hasta 3 veces por partida. El servidor descarta puntajes imposibles; quien tenga partidas descartadas aparece marcado.'
                : 'E$ de las preguntas contestadas en la guía de sedes y en el juego: +5 por acierto, −10 por error o por no contestar a tiempo (12 s en el juego). Cada pregunta suma una sola vez por agente.'}</p>
            {vista === 'saber' && saber?.map((f, i) => (
                <div key={f.registro_id} className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${i === 0 ? 'border-brand-green bg-brand-green/10' : 'border-gray-800 bg-gray-900'}`}>
                    <span className="w-7 text-center font-display text-xl text-white tabular-nums">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">{f.nombre} <span className="font-normal text-gray-400">· {f.nodo}</span></p>
                        <p className="text-[11px] text-gray-400">{f.aciertos} de {f.contestadas} correctas{f.estado !== 'aprobado' && <span className="text-ecopil-sun"> · registro {f.estado}</span>}</p>
                    </div>
                    <span className="font-display text-xl text-brand-green tabular-nums">{f.saldo} E$</span>
                </div>
            ))}
            {vista === 'saber' && saber && !saber.length && <p className="text-sm text-gray-400">Todavía nadie ha contestado preguntas.</p>}
            {error && <p className="rounded-xl bg-ecopil-red/20 p-3 text-sm text-ecopil-red">{error}</p>}
            {!filas && !error && <Loader2 className="mx-auto animate-spin text-gray-400" />}
            {vista === 'carrera' && filas && !filas.length && <p className="text-sm text-gray-400">Todavía nadie registrado ha jugado.</p>}
            {vista === 'carrera' && filas?.map((f, i) => (
                <div key={f.registro_id} className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${i === 0 ? 'border-ecopil-sun bg-ecopil-sun/10' : 'border-gray-800 bg-gray-900'}`}>
                    <span className="w-7 text-center font-display text-xl text-white tabular-nums">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">{f.nombre} <span className="font-normal text-gray-400">· {f.nodo}</span></p>
                        <p className="text-[11px] text-gray-400">
                            E$ {f.pesos}{f.retos ? ` (retos y misiones ${f.retos})` : ''} · {f.metros} m · {f.con_preguntas ? `${f.aciertos} aciertos` : 'sin preguntas'} · duró {min(f.segundos)} · {f.partidas} partidas
                            {f.estado !== 'aprobado' && <span className="text-ecopil-sun"> · registro {f.estado}</span>}
                            {f.sospechosas > 0 && <span className="text-ecopil-red"> · {f.sospechosas} descartadas</span>}
                        </p>
                    </div>
                    <span className="font-display text-xl text-ecopil-sun tabular-nums">{f.puntos} pts</span>
                </div>
            ))}
        </div>
    );
}
