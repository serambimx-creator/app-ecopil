'use client';

// Efectos al ganar o perder Ecopil pesos (E$): sonido leve y un "+5 E$" que flota.
// Se usa en la trivia de la guía y en el juego de Mixtli.
import { useEffect, useState } from 'react';

let ctx: AudioContext | null = null;
let ultimo = 0;

/** Sonido corto y bajito: subida para ganar, bajada para perder. `suave` = moneda del juego. */
export function sonidoPesos(delta: number, suave = false) {
    if (typeof window === 'undefined' || delta === 0) return;
    const ahora = performance.now();
    if (suave && ahora - ultimo < 120) return; // no saturar con monedas seguidas
    ultimo = ahora;
    try {
        const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        ctx ??= new AC();
        if (ctx.state === 'suspended') void ctx.resume();
        const t = ctx.currentTime;
        const notas = delta > 0 ? (suave ? [1320] : [660, 990]) : [330, 220];
        notas.forEach((f, i) => {
            const o = ctx!.createOscillator(), g = ctx!.createGain();
            o.type = delta > 0 ? 'sine' : 'triangle';
            o.frequency.value = f;
            const ini = t + i * 0.09, dur = suave ? 0.06 : 0.16;
            g.gain.setValueAtTime(0.0001, ini);
            g.gain.exponentialRampToValueAtTime(suave ? 0.025 : 0.07, ini + 0.015);
            g.gain.exponentialRampToValueAtTime(0.0001, ini + dur);
            o.connect(g).connect(ctx!.destination);
            o.start(ini); o.stop(ini + dur + 0.02);
        });
    } catch { /* sin audio */ }
}

const ESTILOS = `
@keyframes pesos-sube { 0% { opacity: 0; transform: translate(-50%, 6px) scale(.7); } 20% { opacity: 1; transform: translate(-50%, -4px) scale(1.15); } 100% { opacity: 0; transform: translate(-50%, -46px) scale(1); } }
@keyframes pesos-baja { 0% { opacity: 0; transform: translate(-50%, -6px) scale(.7); } 20% { opacity: 1; transform: translate(-50%, 0) scale(1.15) rotate(-4deg); } 40% { transform: translate(calc(-50% + 5px), 2px) rotate(4deg); } 100% { opacity: 0; transform: translate(-50%, 34px) scale(1); } }
@keyframes pesos-bump { 0% { transform: scale(1); } 40% { transform: scale(1.25); } 100% { transform: scale(1); } }
.pesos-pop { position: absolute; left: 50%; top: 0; pointer-events: none; z-index: 30; white-space: nowrap; }
.pesos-pop.gana { animation: pesos-sube 1.3s ease-out forwards; }
.pesos-pop.pierde { animation: pesos-baja 1.3s ease-in forwards; }
.pesos-bump { display: inline-block; animation: pesos-bump .35s ease-out; }
@media (prefers-reduced-motion: reduce) { .pesos-pop.gana, .pesos-pop.pierde, .pesos-bump { animation-duration: .01s; } }
`;

/** Pon `<PesosPop evento={...} />` dentro de un contenedor `relative`. Cambia `evento.id` para disparar otra vez. */
export function PesosPop({ evento }: { evento: { id: number; delta: number } | null }) {
    const [vivo, setVivo] = useState<{ id: number; delta: number } | null>(null);
    useEffect(() => {
        if (!evento || evento.delta === 0) return;
        setVivo(evento);
        const t = setTimeout(() => setVivo(null), 1300);
        return () => clearTimeout(t);
    }, [evento]);
    return (
        <>
            <style>{ESTILOS}</style>
            {vivo && (
                <span key={vivo.id} className={`pesos-pop font-futura rounded-full px-3 py-1 text-sm font-extrabold shadow-lg ${vivo.delta > 0 ? 'gana bg-brand-green text-ink' : 'pierde bg-ecopil-red text-white'}`}>
                    {vivo.delta > 0 ? '+' : '−'}{Math.abs(vivo.delta)} E$
                </span>
            )}
        </>
    );
}
