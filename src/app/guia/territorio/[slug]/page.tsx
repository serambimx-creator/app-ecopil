'use client';

// Lectura del territorio de una sede: para leer en los traslados, con la mirada de líder ambiental.
import SoloValidados from '@/components/layout/SoloValidados';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Clock, Mountain, Droplets, TreePine, Sprout, Bird, Landmark, Sparkles, MapPin, Compass, Gamepad2, BookOpen } from 'lucide-react';
import Mixtli from '@/components/brand/Mixtli';
import { GUIA, type Lectura } from '@/data/guia-sedes';

const ESTILOS = `
@keyframes terr-zoom { from { transform: scale(1.12); } to { transform: scale(1); } }
@keyframes terr-gota { 0% { transform: translateY(-20px); opacity: 0; } 15% { opacity: 1; } 70% { transform: translateY(70px); opacity: 1; } 100% { transform: translateY(120px); opacity: 0; } }
@keyframes terr-capa { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes terr-cae { from { stroke-dashoffset: 40; } to { stroke-dashoffset: 0; } }
.terr-hero img { animation: terr-zoom 14s ease-out both; }
.terr-rev { opacity: 0; transform: translateY(28px); transition: opacity .7s ease, transform .7s ease; }
.terr-rev.terr-ok { opacity: 1; transform: none; }
.terr-gota { animation: terr-gota 2.4s linear infinite; }
.terr-capa { transform-origin: left; animation: terr-capa 1.2s ease-out both; }
.terr-cae { stroke-dasharray: 8 6; animation: terr-cae 1s linear infinite; }
@media (prefers-reduced-motion: reduce) { .terr-hero img, .terr-gota, .terr-capa, .terr-cae { animation: none; } .terr-rev { opacity: 1; transform: none; } }
`;

function icono(t: string) {
    const x = t.toLowerCase();
    if (x.includes('agua')) return Droplets;
    if (x.includes('cascada') || x.includes('form')) return Mountain;
    if (x.includes('bosque') || x.includes('planta')) return TreePine;
    if (x.includes('hongo')) return Sprout;
    if (x.includes('fauna')) return Bird;
    if (x.includes('cultura') || x.includes('fiesta') || x.includes('sabor')) return Sparkles;
    if (x.includes('dónde') || x.includes('atractivo')) return MapPin;
    return Landmark;
}

/** Aparece suavemente al entrar en pantalla. */
function Revela({ children, className = '' }: { children: React.ReactNode; className?: string }) {
    const ref = useRef<HTMLDivElement>(null);
    const [ok, setOk] = useState(false);
    useEffect(() => {
        const el = ref.current; if (!el) return;
        if (!('IntersectionObserver' in window)) { setOk(true); return; }
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOk(true); io.disconnect(); } }, { threshold: 0.12 });
        io.observe(el); return () => io.disconnect();
    }, []);
    return <div ref={ref} className={`terr-rev ${ok ? 'terr-ok' : ''} ${className}`}>{children}</div>;
}

/** Lluvia que escurre y se infiltra: el bosque como esponja. */
function AnimAgua() {
    return (
        <svg viewBox="0 0 300 130" className="mb-3 w-full rounded-2xl bg-gradient-to-b from-sky-100 to-amber-50" aria-hidden>
            {[30, 70, 110, 150, 190, 230, 270].map((x, i) => (
                <circle key={x} cx={x} cy={14} r={3} fill="#7FB7D9" className="terr-gota" style={{ animationDelay: `${i * 0.33}s` }} />
            ))}
            {[50, 120, 200, 260].map((x) => (
                <g key={x}><rect x={x - 3} y={58} width={6} height={22} fill="#7a5a3a" /><circle cx={x} cy={52} r={14} fill="#6BB32E" /></g>
            ))}
            <rect x={0} y={80} width={300} height={50} fill="#C9A27A" />
            <rect x={0} y={110} width={300} height={20} fill="#7FB7D9" opacity={0.7} />
            {[60, 140, 220].map((x) => <line key={x} x1={x} y1={84} x2={x} y2={108} stroke="#3d7fb0" strokeWidth={2.5} className="terr-cae" />)}
            <text x={8} y={124} fontSize={10} fontWeight={700} fill="#1d4f73">acuífero</text>
            <text x={8} y={96} fontSize={10} fontWeight={700} fill="#5b3d22">suelo</text>
        </svg>
    );
}

/** Capas de roca volcánica y el agua cortando la barranca. */
function AnimRoca() {
    const capas = ['#5b5048', '#8a7a6a', '#6d625a', '#a39282'];
    return (
        <svg viewBox="0 0 300 120" className="mb-3 w-full rounded-2xl bg-sky-50" aria-hidden>
            {capas.map((c, i) => (
                <rect key={c} x={0} y={30 + i * 22} width={300} height={22} fill={c} className="terr-capa" style={{ animationDelay: `${i * 0.25}s` }} />
            ))}
            <path d="M120 30 L140 118 L160 118 L180 30 Z" fill="#e8f4fb" />
            <line x1={150} y1={30} x2={150} y2={118} stroke="#7FB7D9" strokeWidth={6} className="terr-cae" />
            <text x={6} y={46} fontSize={9} fontWeight={700} fill="#fff">tobas</text>
            <text x={6} y={90} fontSize={9} fontWeight={700} fill="#fff">basaltos</text>
            <text x={190} y={24} fontSize={9} fontWeight={700} fill="#22301B">el agua corta la roca</text>
        </svg>
    );
}

/** Gruta de caliza: gotas que forman estalactitas y estalagmitas. */
function AnimCueva() {
    return (
        <svg viewBox="0 0 300 130" className="mb-3 w-full rounded-2xl bg-[#3b3229]" aria-hidden>
            <path d="M0 0 H300 V28 Q250 40 200 30 T100 34 T0 28 Z" fill="#cdbfa8" />
            <path d="M0 130 H300 V104 Q240 96 180 106 T60 100 T0 106 Z" fill="#cdbfa8" />
            {[50, 120, 190, 250].map((x, i) => (
                <g key={x}>
                    <path d={`M${x - 7} 30 L${x} ${52 + (i % 2) * 10} L${x + 7} 30 Z`} fill="#e8dcc6" />
                    <path d={`M${x - 8} 104 L${x} ${86 - (i % 2) * 6} L${x + 8} 104 Z`} fill="#e8dcc6" />
                    <circle cx={x} cy={56} r={2.5} fill="#7FB7D9" className="terr-gota" style={{ animationDelay: `${i * 0.5}s` }} />
                </g>
            ))}
            <text x={8} y={20} fontSize={10} fontWeight={700} fill="#3b3229">roca caliza</text>
            <text x={210} y={70} fontSize={9} fontWeight={700} fill="#fff">cada gota deja</text>
            <text x={210} y={81} fontSize={9} fontWeight={700} fill="#fff">un poco de calcio</text>
        </svg>
    );
}

function Bloque({ b, n }: { b: Lectura; n: number }) {
    const Icono = icono(b.titulo);
    return (
        <Revela>
            <section className="rounded-3xl border-2 border-[var(--t-border)] bg-[var(--t-surface-2)] p-5">
                <div className="mb-3 flex items-center gap-3">
                    <span className="sticker flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-ecopil-leaf text-ink"><Icono size={20} /></span>
                    <div>
                        <p className="font-futura text-[10px] font-extrabold uppercase tracking-widest text-[var(--t-text-faint)]">Capítulo {n}</p>
                        <h2 className="font-display text-xl font-semibold leading-tight">{b.titulo}</h2>
                    </div>
                </div>
                {b.anim === 'agua' && <AnimAgua />}
                {b.anim === 'roca' && <AnimRoca />}
                {b.anim === 'cueva' && <AnimCueva />}
                <div className="space-y-2 text-[15px] leading-relaxed">
                    {b.texto?.map((p) => <p key={p}>{p}</p>)}
                    {b.lista && (
                        <ul className="space-y-1.5">
                            {b.lista.map((i) => <li key={i} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-green" /><span>{i}</span></li>)}
                        </ul>
                    )}
                </div>
                {b.fotos && b.fotos.length > 0 && (
                    <div className="-mx-5 mt-4 flex snap-x gap-3 overflow-x-auto px-5 pb-1">
                        {b.fotos.map((f) => (
                            <figure key={f.src} className="w-56 shrink-0 snap-start overflow-hidden rounded-2xl bg-[var(--t-surface)]">
                                <div className="relative h-40"><Image src={f.src} alt={f.nombre} fill sizes="224px" className="object-cover" /></div>
                                <figcaption className="px-3 py-2">
                                    <p className="text-sm font-bold">{f.nombre}</p>
                                    <p className="text-[10px] text-[var(--t-text-faint)]">Foto: {f.credito}</p>
                                </figcaption>
                            </figure>
                        ))}
                    </div>
                )}
            </section>
        </Revela>
    );
}

function Contenido() {
    const { slug } = useParams<{ slug: string }>();
    const s = GUIA.find((x) => x.slug === slug);
    const [avance, setAvance] = useState(0);
    useEffect(() => {
        const f = () => { const h = document.documentElement; setAvance(Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight))); };
        window.addEventListener('scroll', f, { passive: true }); f();
        return () => window.removeEventListener('scroll', f);
    }, []);

    if (!s || !s.lectura) {
        return <div className="p-6 text-center"><p className="mb-3">Esta sede todavía no tiene lectura.</p><Link href="/guia" className="font-bold underline">Volver a la guía</Link></div>;
    }
    const palabras = JSON.stringify(s.lectura).split(/\s+/).length;
    const minutos = Math.max(2, Math.round(palabras / 200));

    return (
        <div className="theme-surface min-h-screen bg-[var(--t-bg)] pb-28 text-[var(--t-text)]">
            <style>{ESTILOS}</style>
            <div className="fixed inset-x-0 top-0 z-50 h-1 bg-transparent"><div className="h-full bg-brand-green transition-[width]" style={{ width: `${avance * 100}%` }} /></div>

            <header className="terr-hero relative -mx-4 h-[62vh] min-h-[380px] overflow-hidden bg-ink">
                {(s.portada ?? s.foto) && <Image src={(s.portada ?? s.foto)!} alt={s.nombre} fill priority sizes="100vw" className="object-cover" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />
                <Link href="/guia" className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-black/45 px-3 py-1.5 text-xs font-bold text-white backdrop-blur"><ArrowLeft size={14} /> Guía</Link>
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <p className="font-futura text-[11px] font-extrabold uppercase tracking-widest text-ecopil-sun">Lectura del territorio · día {s.dias.join(' y ')}</p>
                    <h1 className="font-display mt-1 text-4xl font-semibold leading-none">{s.nombre}</h1>
                    <p className="mt-2 max-w-xl text-sm text-white/85">{s.resumen}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-bold">
                        <span className="flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 backdrop-blur"><Clock size={12} /> {minutos} min de lectura</span>
                        <span className="rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">{s.altitud}</span>
                        <span className="rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">{s.clima}</span>
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-2xl space-y-4 pt-5">
                <Revela>
                    <div className="sticker flex items-center gap-3 rounded-3xl bg-ecopil-sun p-5 text-ink">
                        <div className="flex-1">
                            <p className="font-display text-lg font-semibold leading-tight"><Compass size={18} className="mr-1 inline" />Léelo como líder ambiental</p>
                            <p className="mt-1 text-sm">Cada nodo cuida un territorio. Lee este lugar como leerías el tuyo: de dónde viene el agua, qué vive aquí, quién lo habita y qué sabe. Fíjate también en qué está confirmado y qué solo se ha reportado. Eso es empezar una línea base.</p>
                        </div>
                        <Mixtli pose="lupa" height={84} className="shrink-0" />
                    </div>
                </Revela>

                {s.lectura.map((b, i) => <Bloque key={b.titulo} b={b} n={i + 1} />)}

                {s.tiempo && (
                    <Revela>
                        <section className="rounded-3xl border-2 border-[var(--t-border)] bg-[var(--t-surface-2)] p-5">
                            <h2 className="font-display mb-4 text-xl font-semibold">Línea del tiempo</h2>
                            <ol className="relative ml-2 space-y-4 border-l-2 border-brand-green pl-5">
                                {s.tiempo.map((t) => (
                                    <li key={t.año} className="relative">
                                        <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-[var(--t-surface-2)] bg-brand-green" />
                                        <p className="font-futura text-sm font-extrabold text-[var(--t-accent)]">{t.año}</p>
                                        <p className="text-sm">{t.texto}</p>
                                    </li>
                                ))}
                            </ol>
                        </section>
                    </Revela>
                )}

                {s.lider && (
                    <Revela>
                        <section className="sticker rounded-3xl bg-ecopil-leaf p-5 text-ink">
                            <h2 className="font-display text-xl font-semibold">Tu turno: piensa en tu región</h2>
                            <p className="mb-3 text-sm">Platícalo con tu nodo en el camión. Ninguna respuesta es incorrecta.</p>
                            <ol className="space-y-2 text-[15px]">
                                {s.lider.map((q, i) => <li key={q} className="flex gap-2"><span className="font-futura font-extrabold">{i + 1}.</span><span>{q}</span></li>)}
                            </ol>
                        </section>
                    </Revela>
                )}

                <Revela>
                    <Link href={`/guia?reto=${s.slug}`} className="sticker flex items-center justify-center gap-2 rounded-full bg-brand-green px-4 py-3 text-sm font-extrabold text-ink">
                        <Gamepad2 size={18} /> Resolver el reto de Mixtli de esta sede
                    </Link>
                </Revela>

                {s.fuentes && <p className="flex gap-2 px-1 text-xs text-[var(--t-text-faint)]"><BookOpen size={14} className="shrink-0" /> Fuentes: {s.fuentes} Fotos de especies con licencia Creative Commons, con su autor en cada pie.</p>}
            </div>
        </div>
    );
}

export default function TerritorioPage() {
    return <SoloValidados><Contenido /></SoloValidados>;
}
