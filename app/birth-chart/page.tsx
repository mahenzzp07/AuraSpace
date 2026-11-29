'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { PageHeader } from '@/components/layout/page-header';
import { ChartWheel } from '@/components/features/chart-wheel';
import {
  calculateBirthChart,
  type BirthChart,
} from '@/lib/api/birthchart';

const resultsFade: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

type FieldErrors = { date?: boolean; time?: boolean; place?: boolean };

const cards = [
  { key: 'sun' as const, label: 'Sun', note: 'Your core identity.' },
  { key: 'moon' as const, label: 'Moon', note: 'Your emotional world.' },
  { key: 'rising' as const, label: 'Rising', note: 'How others see you.' },
];

export default function BirthChartPage() {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [place, setPlace] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [chart, setChart] = useState<BirthChart | null>(null);
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: FieldErrors = {
      date: !date,
      time: !time,
      place: !place.trim(),
    };
    setErrors(next);
    if (next.date || next.time || next.place) return;

    setLoading(true);
    calculateBirthChart(date, time, place).then((result) => {
      setChart(result);
      setLoading(false);
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24">
      <PageHeader
        eyebrow="Natal snapshot"
        title="Birth Chart"
        description="Enter your birth details to see your natal snapshot."
      />

      <div className="py-16">
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid max-w-xl gap-6 md:grid-cols-2">
            <div>
              <label
                htmlFor="dob-date"
                className="mb-2 block text-sm text-text-primary"
              >
                Date of birth
              </label>
              <input
                id="dob-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors((p) => ({ ...p, date: false }));
                }}
                className="h-12 w-full rounded-btn border border-line bg-surface px-4 text-sm text-text-primary [color-scheme:dark] focus:border-gold/50 focus:outline-none"
              />
              {errors.date && (
                <p className="mt-2 text-sm text-text-secondary">
                  Please enter your date of birth.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="dob-time"
                className="mb-2 block text-sm text-text-primary"
              >
                Time of birth
              </label>
              <input
                id="dob-time"
                type="time"
                value={time}
                onChange={(e) => {
                  setTime(e.target.value);
                  if (errors.time) setErrors((p) => ({ ...p, time: false }));
                }}
                className="h-12 w-full rounded-btn border border-line bg-surface px-4 text-sm text-text-primary [color-scheme:dark] focus:border-gold/50 focus:outline-none"
              />
              {errors.time && (
                <p className="mt-2 text-sm text-text-secondary">
                  Please enter your time of birth.
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="dob-place"
                className="mb-2 block text-sm text-text-primary"
              >
                Place of birth
              </label>
              <input
                id="dob-place"
                type="text"
                placeholder="City, Country"
                value={place}
                onChange={(e) => {
                  setPlace(e.target.value);
                  if (errors.place) setErrors((p) => ({ ...p, place: false }));
                }}
                className="h-12 w-full rounded-btn border border-line bg-surface px-4 text-sm text-text-primary placeholder:text-text-secondary/60 focus:border-gold/50 focus:outline-none"
              />
              {errors.place && (
                <p className="mt-2 text-sm text-text-secondary">
                  Please enter your place of birth.
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-8 inline-flex h-12 items-center rounded-btn bg-gold px-8 text-sm font-medium text-background transition-all duration-150 hover:scale-[1.02] hover:bg-gold-muted disabled:opacity-60"
          >
            {loading ? 'Calculating…' : 'Calculate My Chart'}
          </button>
        </form>

        <AnimatePresence>
          {chart && (
            <motion.section
              key={`${date}-${time}-${place}`}
              initial="hidden"
              animate="visible"
              variants={resultsFade}
              className="mt-16"
            >
              <h2 className="text-3xl text-text-primary">Your natal wheel</h2>
              <div className="mt-8 rounded-card border border-line bg-surface p-8 sm:p-12">
                <ChartWheel planets={chart.planets} />
                <p className="mt-4 text-center font-mono text-xs text-text-secondary">
                  Hover a gold dot to see the planet, its sign and house.
                </p>
              </div>

              <h2 className="mt-16 text-3xl text-text-primary">
                Your Big Three
              </h2>

              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {cards.map((c) => (
                  <div
                    key={c.key}
                    className="rounded-card border border-line bg-surface p-8"
                  >
                    <p className="font-mono text-xs text-gold">{c.label}</p>
                    <p className="mt-4 font-heading text-2xl text-text-primary">
                      {chart.bigThree[c.key]}
                    </p>
                    <p className="mt-3 text-sm text-text-secondary">{c.note}</p>
                  </div>
                ))}
              </div>

              <p className="mt-8 font-mono text-[13px] text-text-secondary">
                Element: {chart.element} · Modality: {chart.modality} · Ruling
                planet: {chart.rulingPlanet}
              </p>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
