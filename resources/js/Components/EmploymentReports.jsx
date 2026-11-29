import React, { useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';
import { BarController, BarElement, CategoryScale, Chart, Legend, LinearScale, Tooltip } from 'chart.js';

Chart.register(BarController, BarElement, CategoryScale, Legend, LinearScale, Tooltip);

const numbers = new Intl.NumberFormat('es-BO');
const ratios = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 1 });

export default function EmploymentReports({ report, tab }) {
    if (!report) return null;

    const { dias, recibidas, conEntrevista, contratadas, areas } = report;
    const stages = [
        { label: 'Recibidas', total: recibidas, color: '#2563eb' },
        { label: 'Entrevista', total: conEntrevista, color: '#7c3aed' },
        { label: 'Contratación', total: contratadas, color: '#059669' },
    ];
    const stageChart = {
        labels: stages.map(({ label }) => label),
        datasets: [{
            data: stages.map(({ total }) => total),
            backgroundColor: stages.map(({ color }) => color),
        }],
    };
    const areaChart = {
        labels: areas.map(({ area }) => area),
        datasets: [
            { label: 'Ofertas', data: areas.map(({ ofertas }) => ofertas), backgroundColor: '#2563eb' },
            { label: 'Cupos', data: areas.map(({ cupos }) => cupos), backgroundColor: '#059669' },
            { label: 'Postulaciones', data: areas.map(({ postulaciones }) => postulaciones), backgroundColor: '#7c3aed' },
        ],
    };

    function changePeriod(event) {
        router.get(route('dashboard'), { tab, periodo: event.target.value }, {
            only: ['reportesEmpleabilidad'],
            preserveScroll: true,
            preserveState: true,
        });
    }

    return (
        <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-black text-theme-text">Reportes de empleabilidad</h2>
                <label className="flex items-center gap-2 text-xs font-bold text-theme-text">
                    Período
                    <select value={dias} onChange={changePeriod} className="rounded-xl border-theme-border bg-theme-card text-xs text-theme-text">
                        <option value="0">Todo el historial</option>
                        <option value="30">Últimos 30 días</option>
                        <option value="90">Últimos 90 días</option>
                        <option value="365">Últimos 365 días</option>
                    </select>
                </label>
            </div>

            <div className="grid gap-5 xl:grid-cols-5">
                <section className="space-y-5 rounded-3xl border border-theme-border bg-theme-card p-5 shadow-sm xl:col-span-2">
                    <div>
                        <h3 className="font-extrabold text-theme-text">De postulación a contratación</h3>
                        <p className="mt-1 text-xs text-theme-text/70">
                            Seguimiento de las postulaciones recibidas en el período, incluidas las etapas registradas después.
                        </p>
                    </div>
                    {recibidas > 0 ? (
                        <>
                            <ReportChart data={stageChart} horizontal label="Postulaciones recibidas, con entrevista y contratadas" />
                            <dl className="space-y-2">
                                {stages.map(({ label, total, color }) => (
                                    <div key={label} className="flex flex-wrap items-baseline justify-between gap-1 text-sm text-theme-text">
                                        <dt className="flex items-center gap-2">
                                            <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                                            {label}
                                        </dt>
                                        <dd className="font-bold tabular-nums">
                                            {numbers.format(total)} de {numbers.format(recibidas)} · {Math.round(total / recibidas * 100)}%
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </>
                    ) : <p className="text-sm text-theme-text/70">No se recibieron postulaciones en este período.</p>}
                </section>

                <section className="min-w-0 space-y-4 rounded-3xl border border-theme-border bg-theme-card p-5 shadow-sm xl:col-span-3">
                    <div>
                        <h3 className="font-extrabold text-theme-text">Demanda y competencia por área</h3>
                        <p className="mt-1 text-xs text-theme-text/70">
                            Ofertas publicadas en el período y las postulaciones que recibieron durante ese mismo período.
                        </p>
                    </div>
                    {areas.length > 0 && <ReportChart data={areaChart} label="Ofertas, cupos y postulaciones por área" />}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-theme-text">
                            <thead className="bg-theme-bg">
                                <tr>
                                    <th scope="col" className="p-2.5">Área</th>
                                    <th scope="col" className="p-2.5 text-right">Ofertas</th>
                                    <th scope="col" className="p-2.5 text-right">Cupos</th>
                                    <th scope="col" className="p-2.5 text-right">Postulaciones</th>
                                    <th scope="col" className="p-2.5 text-right">Por cupo</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-theme-border">
                                {areas.map((area) => (
                                    <tr key={area.area}>
                                        <th scope="row" className="p-2.5 font-semibold">{area.area}</th>
                                        <td className="p-2.5 text-right tabular-nums">{numbers.format(area.ofertas)}</td>
                                        <td className="p-2.5 text-right tabular-nums">{numbers.format(area.cupos)}</td>
                                        <td className="p-2.5 text-right tabular-nums">{numbers.format(area.postulaciones)}</td>
                                        <td className="p-2.5 text-right tabular-nums">{area.cupos > 0 ? ratios.format(area.postulaciones / area.cupos) : '—'}</td>
                                    </tr>
                                ))}
                                {areas.length === 0 && <tr><td colSpan={5} className="p-3">No se publicaron ofertas en este período.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </section>
    );
}

function ReportChart({ data, horizontal = false, label }) {
    const canvas = useRef(null);

    useEffect(() => {
        const root = document.documentElement;
        const values = { beginAtZero: true, ticks: { precision: 0 } };
        const categories = {
            grid: { display: false },
            ticks: {
                autoSkip: true,
                callback(value) {
                    const name = this.getLabelForValue(value);
                    return name.length > 18 ? `${name.slice(0, 17)}…` : name;
                },
            },
        };
        const chart = new Chart(canvas.current, {
            type: 'bar',
            data,
            options: {
                indexAxis: horizontal ? 'y' : 'x',
                responsive: true,
                maintainAspectRatio: false,
                datasets: { bar: { borderRadius: 5, maxBarThickness: 26 } },
                scales: horizontal ? { x: values, y: categories } : { x: categories, y: values },
                plugins: { legend: { display: !horizontal, labels: { boxWidth: 12 } } },
            },
        });

        function updateColors() {
            const theme = getComputedStyle(root);
            const text = theme.getPropertyValue('--color-theme-text').trim();
            const border = theme.getPropertyValue('--color-theme-border').trim();
            for (const scale of Object.values(chart.options.scales)) {
                scale.ticks.color = text;
                scale.grid.color = border;
            }
            chart.options.plugins.legend.labels.color = text;
            chart.update('none');
        }

        updateColors();
        const observer = new MutationObserver(updateColors);
        observer.observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] });
        return () => {
            observer.disconnect();
            chart.destroy();
        };
    }, [data, horizontal]);

    return (
        <div className={horizontal ? 'relative h-44' : 'relative h-56'}>
            <canvas ref={canvas} role="img" aria-label={label} />
        </div>
    );
}
