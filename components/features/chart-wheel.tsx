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

    // Dot positions in normalized 0..1 coordinates; the container is
    // square (aspect-ratio 1/1), so the unit circle maps cleanly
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

    function render() {
      chart.setOption({
        backgroundColor: 'transparent',
        grid: { left: 0, right: 0, top: 0, bottom: 0 },
        xAxis: { type: 'value', min: 0, max: 1, show: false },
        yAxis: { type: 'value', min: 0, max: 1, show: false },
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
            animationDuration: 300,
            animationDelay: (idx: number) => 500 + idx * 50,
            animationEasing: 'cubicOut',
            symbolSize: 10,
            symbol: 'circle',
            data: planetDots().map((d) => ({
              value: [d.x, d.y],
              planet: d.planet,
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
            shape: {
              cx: 0,
              cy: 0,
              r: 0,
            },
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

    function onMove(e: MouseEvent) {
      const rect = container.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const size = Math.min(rect.width, rect.height);
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const r = PLANET_ORBIT * (size / 2);
      const hit = planets.find((p) => {
        const rad = ((houseMidAngle(p.house) - 90) * Math.PI) / 180;
        const dx = mx - (cx + r * Math.cos(rad));
        const dy = my - (cy + r * Math.sin(rad));
        return dx * dx + dy * dy <= 14 * 14;
      });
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
      className="mx-auto aspect-square w-full max-w-[480px]"
      role="img"
      aria-label="Natal chart wheel with five planets in their houses"
    />
  );
}
