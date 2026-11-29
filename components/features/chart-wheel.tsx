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
    let tooltip = document.createElement('div');
    tooltip.style.cssText = [
      'position:absolute',
      'pointer-events:none',
      'background:#1A1A24',
      'border:1px solid rgba(255,255,255,0.06)',
      'border-radius:8px',
      'padding:8px 12px',
      'color:#E8E6E3',
      'font-family:var(--font-dm-sans), sans-serif',
      'font-size:13px',
      'white-space:nowrap',
      'opacity:0',
      'transition:opacity 120ms',
      'z-index:10',
    ].join(';');
    container.style.position = 'relative';
    container.appendChild(tooltip);

    function planetPixels() {
      const w = chart.getWidth();
      const h = chart.getHeight();
      const r = PLANET_ORBIT * (Math.min(w, h) / 2);
      return planets.map((p, i) => {
        const rad = ((houseMidAngle(p.house) - 90) * Math.PI) / 180;
        return {
          planet: p.planet,
          sign: p.sign,
          house: p.house,
          x: w / 2 + r * Math.cos(rad),
          y: h / 2 + r * Math.sin(rad),
          order: i,
        };
      });
    }

    function render() {
      const dots = planetPixels();

      chart.setOption({
        backgroundColor: 'transparent',
        series: [
          {
            type: 'pie',
            radius: [`${RING_INNER * 100}%`, '100%'],
            center: ['50%', '50%'],
            startAngle: 90,
            animationDuration: 500,
            animationEasing: 'cubicOut',
            label: { show: false },
            data: Array.from({ length: 12 }, (_, i) => ({
              value: 1,
              itemStyle: {
                color: 'transparent',
                borderColor: 'rgba(255,255,255,0.06)',
                borderWidth: 1,
              },
              tooltip: { show: false },
            })),
            silent: true,
          },
          {
            type: 'scatter',
            coordinateSystem: 'none' as never,
            animationDuration: 300,
            animationDelay: (idx: number) => 500 + idx * 50,
            animationEasing: 'cubicOut',
            symbolSize: 8,
            data: dots.map((d) => ({
              value: [d.x, d.y],
              planet: d.planet,
              sign: d.sign,
              house: d.house,
              itemStyle: { color: '#C9A962' },
            })),
          },
        ],
      });
    }

    function onMove(e: MouseEvent) {
      const rect = container.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const hit = planetPixels().find(
        (d) => (mx - d.x) ** 2 + (my - d.y) ** 2 <= 12 ** 2,
      );
      if (hit) {
        tooltip.textContent = `${hit.planet} · ${hit.sign} · House ${hit.house}`;
        tooltip.style.opacity = '1';
        tooltip.style.left = `${mx + 14}px`;
        tooltip.style.top = `${my - 10}px`;
        container.style.cursor = 'pointer';
      } else {
        tooltip.style.opacity = '0';
        container.style.cursor = 'default';
      }
    }

    function onLeave() {
      tooltip.style.opacity = '0';
    }

    render();

    const observer = new ResizeObserver(() => {
      chart.resize();
      render();
    });
    observer.observe(container);
    container.addEventListener('mousemove', onMove);
    container.addEventListener('mouseleave', onLeave);

    return () => {
      observer.disconnect();
      container.removeEventListener('mousemove', onMove);
      container.removeEventListener('mouseleave', onLeave);
      tooltip.remove();
      tooltip = null!;
      chart.dispose();
    };
  }, [planets]);

  return (
    <div
      ref={containerRef}
      className="h-[320px] w-full min-w-[280px] sm:h-[380px]"
      role="img"
      aria-label="Natal chart wheel with five planets in their houses"
    />
  );
}
