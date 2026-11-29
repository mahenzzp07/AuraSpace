'use client';

import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { PlanetPosition } from '@/lib/api/birthchart';

const RING_INNER = 0.72;
const PLANET_ORBIT = (RING_INNER + 1) / 2;

// House 1 starts at 9 o'clock and runs clockwise, like a natal chart
function houseMidAngle(house: number): number {
  return -180 + (house - 1) * 30 + 15;
}

export function ChartWheel({ planets }: { planets: PlanetPosition[] }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const containerEl = containerRef.current as HTMLDivElement | null;
    if (!containerEl) return;
    const container: HTMLDivElement = containerEl;

    const chart = echarts.init(container);

    function planetDots() {
      const r = PLANET_ORBIT / 2;
      return planets.map((p) => {
        const rad = ((houseMidAngle(p.house) - 90) * Math.PI) / 180;
        return {
          planet: p.planet,
          sign: p.sign,
          house: p.house,
          x: 0.5 + r * Math.cos(rad),
          y: 0.5 + r * Math.sin(rad),
        };
      });
    }

    type DotData = {
      value: [number, number];
      name: string;
      sign: string;
      house: number;
    };

    function render() {
      chart.setOption({
        backgroundColor: 'transparent',
        tooltip: {
          show: true,
          trigger: 'item',
          backgroundColor: '#12121A',
          borderColor: 'rgba(255,255,255,0.10)',
          borderWidth: 1,
          padding: [8, 12],
          textStyle: {
            color: '#E8E6E3',
            fontFamily: 'var(--font-dm-sans), sans-serif',
            fontSize: 13,
          },
          formatter: (params: { data?: Partial<DotData> }) => {
            const d = params?.data;
            if (!d?.name || !d.sign || !d.house) return '';
            return `${d.name} · ${d.sign} · House ${d.house}`;
          },
        },
        series: [
          {
            type: 'pie',
            radius: [`${RING_INNER * 100}%`, '100%'],
            center: ['50%', '50%'],
            startAngle: 90,
            animationDuration: 500,
            animationEasing: 'cubicOut',
            label: {
              show: true,
              position: 'inside',
              color: '#8A8A95',
              fontFamily: 'var(--font-jetbrains), monospace',
              fontSize: 11,
            },
            labelLine: { show: false },
            data: Array.from({ length: 12 }, (_, i) => ({
              value: 1,
              name: String(i + 1),
              itemStyle: {
                color: 'transparent',
                borderColor: 'rgba(255,255,255,0.10)',
                borderWidth: 1,
              },
            })),
            silent: true,
          },
          {
            type: 'scatter',
            cursor: 'pointer',
            animationDuration: 300,
            animationDelay: (idx: number) => 500 + idx * 50,
            animationEasing: 'cubicOut',
            symbolSize: 10,
            symbol: 'circle',
            data: planetDots().map<DotData>((d) => ({
              value: [d.x, d.y],
              name: d.planet,
              sign: d.sign,
              house: d.house,
              itemStyle: {
                color: '#C9A962',
                borderColor: '#0A0A0F',
                borderWidth: 1,
              },
            })),
          },
        ],
        graphic: [
          {
            type: 'circle',
            left: 'center',
            top: 'middle',
            shape: { cx: 0, cy: 0, r: 0 },
            style: {
              fill: 'none',
              stroke: 'rgba(255,255,255,0.14)',
              lineWidth: 1,
            },
            silent: true,
          },
        ],
      });

      // Outer ring stroke sized to the chart's smaller dimension
      const min = Math.min(chart.getWidth(), chart.getHeight());
      chart.setOption({
        graphic: [
          {
            type: 'circle',
            left: 'center',
            top: 'middle',
            shape: { cx: 0, cy: 0, r: min / 2 - 1 },
            style: {
              fill: 'none',
              stroke: 'rgba(255,255,255,0.14)',
              lineWidth: 1,
            },
            silent: true,
          },
        ],
      });
    }

    render();

    const observer = new ResizeObserver(() => {
      chart.resize();
      render();
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [planets]);

  return (
    <div
      ref={containerRef}
      className="mx-auto aspect-square w-full max-w-[480px]"
      role="img"
      aria-label="Natal chart wheel with five planets in their houses"
    />
  );
}
