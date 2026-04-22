'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plug, Zap, Droplets, Flame, Wifi, MapPin, Clock, CheckCircle2, Loader2,
  Sparkles, Calculator, FileCheck, Building, Factory, Coins,
} from 'lucide-react';
import { Card, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

type UtilityId = 'electricity' | 'water' | 'gas' | 'telecom' | 'land';
type StageStatus = 'pending' | 'in-progress' | 'approved' | 'completed';

const UTILITIES: { id: UtilityId; label: string; Icon: typeof Zap; provider: string; timeDays: number; estCost: number }[] = [
  { id: 'electricity', label: 'Электричество · 50 кВт',   Icon: Zap,      provider: 'Uzenergosotish · Яшнабадское РЭС', timeDays: 30, estCost: 8_500_000 },
  { id: 'water',       label: 'Вода · 4.5 м³/сут',          Icon: Droplets, provider: 'Тошканал',                            timeDays: 21, estCost: 3_200_000 },
  { id: 'gas',         label: 'Газ · 12 м³/час',            Icon: Flame,    provider: 'Худудгазтаъминот',                    timeDays: 45, estCost: 5_800_000 },
  { id: 'telecom',     label: 'Оптоволокно · 200 Мбит/с',   Icon: Wifi,     provider: 'Uzbektelecom · провайдер на выбор',  timeDays: 7,  estCost: 1_200_000 },
  { id: 'land',        label: 'Земельный участок · аренда',  Icon: MapPin,   provider: 'Кадастр · Давактив',                  timeDays: 60, estCost: 14_000_000 },
];

const STAGES = [
  { id: 'submitted',  label: 'Заявка принята',            icon: FileCheck       },
  { id: 'technical',  label: 'Техусловия',                 icon: Calculator      },
  { id: 'monitor',    label: 'Подготовка документов',       icon: Loader2         },
  { id: 'installation', label: 'Монтаж и подключение',        icon: Plug          },
  { id: 'active',     label: 'Активно',                   icon: CheckCircle2    },
];

const DEMO_STAGES: Record<UtilityId, number> = {
  electricity: 3,
  water:       2,
  gas:         1,
  telecom:     4,
  land:        2,
};

export function QInfrastructure() {
  const [selected, setSelected] = useState<UtilityId[]>(['electricity', 'water', 'gas', 'telecom']);
  const [address, setAddress] = useState('г. Ташкент, Яшнабадский р-н, ул. Навои, 15');
  const [submitted, setSubmitted] = useState(true); // show example already submitted

  const total = selected.reduce((acc, u) => {
    const util = UTILITIES.find((x) => x.id === u)!;
    return { cost: acc.cost + util.estCost, days: Math.max(acc.days, util.timeDays) };
  }, { cost: 0, days: 0 });

  return (
    <section className="container-wide py-10 md:py-14 space-y-6">
      {/* Hero */}
      <Card padding="lg" tone="navy" className="text-white relative overflow-hidden">
        <div className="absolute inset-0 pattern-dots opacity-25 pointer-events-none" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Plug className="h-5 w-5 text-gold-light" />
            <span className="text-xs uppercase tracking-wider text-gold-light font-semibold">Адаптация Singapore SP Services · one-call, one-click, one-stop</span>
          </div>
          <h2 className="font-serif text-2xl md:text-3xl text-white mb-2 leading-tight">
            Подключение инфраструктуры — одной заявкой ко всем ресурсоснабжающим
          </h2>
          <p className="text-white/75 max-w-3xl text-sm">
            Свет · газ · вода · связь · земельный участок. Введите адрес — Кадастр подтянет мощности
            и близость сетей. Параллельное рассмотрение всеми ведомствами вместо обхода 5 организаций.
          </p>
        </div>
      </Card>

      {/* Object form */}
      <Card padding="lg">
        <CardTitle className="mb-1">Объект подключения</CardTitle>
        <CardDescription className="mb-4">Адрес автоматически проверяется в Кадастре.</CardDescription>

        <div className="grid md:grid-cols-[2fr_1fr] gap-4">
          <div>
            <label className="text-xs text-ink-muted uppercase tracking-wider font-semibold">Адрес объекта</label>
            <div className="relative mt-1.5">
              <MapPin className="h-4 w-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full pl-9 pr-3 h-12 rounded-lg border border-ink-line bg-bg-white text-sm focus:outline-none focus:border-gold"
              />
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-success">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Кадастровый №: 10:01:0504001:2847 · Собственность: Karimov Tekstil · Площадь: 1 240 м²
            </div>
          </div>
          <div>
            <label className="text-xs text-ink-muted uppercase tracking-wider font-semibold">Тип объекта</label>
            <div className="mt-1.5 p-3 rounded-lg bg-bg-band/50 border border-ink-line flex items-center gap-2">
              <Factory className="h-5 w-5 text-gold" />
              <div>
                <div className="text-sm text-ink font-medium">Производственный цех</div>
                <div className="text-xs text-ink-muted">50 сотрудников · 3 смены</div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Services selector */}
      <Card padding="lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <CardTitle>Выберите услуги для подключения</CardTitle>
            <CardDescription>Параллельное рассмотрение всеми ведомствами</CardDescription>
          </div>
          <Badge variant="priority-solid">{selected.length} услуг выбрано</Badge>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {UTILITIES.map((u) => {
            const active = selected.includes(u.id);
            return (
              <button
                key={u.id}
                onClick={() => setSelected((s) => active ? s.filter((x) => x !== u.id) : [...s, u.id])}
                className={cn(
                  'text-left p-3.5 rounded-xl border transition-all',
                  active ? 'border-gold bg-gold-soft/40 shadow-sm' : 'border-ink-line bg-bg-white hover:border-gold/50',
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={cn('h-10 w-10 rounded-lg flex items-center justify-center shrink-0', active ? 'bg-gold text-white' : 'bg-gold/10 text-gold')}>
                    <u.Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-serif text-[14px] text-ink leading-tight">{u.label}</div>
                    <div className="text-[11px] text-ink-muted mt-0.5 truncate">{u.provider}</div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px]">
                      <span className="text-ink-muted"><Clock className="inline h-3 w-3 -mt-0.5" /> {u.timeDays} дн</span>
                      <span className="text-gold font-semibold">~{(u.estCost / 1_000_000).toFixed(1)} млн сум</span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Calculator summary */}
        <div className="mt-5 p-4 rounded-xl bg-gold-soft/40 border border-gold/30 grid md:grid-cols-3 gap-3">
          <div>
            <div className="text-xs uppercase tracking-wider text-gold font-semibold mb-0.5">Общая стоимость</div>
            <div className="font-serif text-2xl font-semibold text-ink">{(total.cost / 1_000_000).toFixed(1)} млн сум</div>
            <div className="text-[11px] text-ink-muted">оплата — один раз</div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-gold font-semibold mb-0.5">Срок (макс.)</div>
            <div className="font-serif text-2xl font-semibold text-ink">{total.days} дн</div>
            <div className="text-[11px] text-ink-muted">параллельное рассмотрение</div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-gold font-semibold mb-0.5">Без Платформы</div>
            <div className="font-serif text-2xl font-semibold text-ink">~180 дн</div>
            <div className="text-[11px] text-success">+ 3.5× быстрее</div>
          </div>
        </div>

        {!submitted && (
          <div className="mt-5 flex justify-end">
            <Button size="lg" onClick={() => setSubmitted(true)}>Подать единую заявку</Button>
          </div>
        )}
      </Card>

      {/* Tracking */}
      {submitted && (
        <Card padding="lg">
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-ink-line">
            <div>
              <div className="text-xs uppercase tracking-wider text-gold font-semibold">Заявка YRP-INF-2026-00428</div>
              <CardTitle className="mt-0.5">Отслеживание подключений в реальном времени</CardTitle>
              <CardDescription>Обновляется автоматически по API от каждого поставщика услуг</CardDescription>
            </div>
            <Badge variant="priority-solid">{selected.length} заявок в работе</Badge>
          </div>

          <div className="space-y-4">
            {selected.map((id) => {
              const util = UTILITIES.find((u) => u.id === id)!;
              const stage = DEMO_STAGES[id];
              return <UtilityProgress key={id} util={util} currentStage={stage} />;
            })}
          </div>
        </Card>
      )}

      {/* Footer */}
      <Card padding="lg" className="border-gold/25 bg-gold-soft/30">
        <div className="flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-gold/15 text-gold flex items-center justify-center shrink-0">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="text-sm text-ink">
            <strong>Референс:</strong> Singapore <strong>SP Services</strong> — «one call, one click, one stop» для
            электричества, воды и газа. Одна заявка, один счёт, один портал. В Узбекистане производственный
            бизнес сейчас ходит по 5 организациям отдельно — это модуль убирает эту боль.
          </div>
        </div>
      </Card>
    </section>
  );
}

function UtilityProgress({ util, currentStage }: { util: typeof UTILITIES[number]; currentStage: number }) {
  return (
    <div className="p-4 rounded-xl border border-ink-line bg-bg-white">
      <div className="flex items-start gap-3 mb-3">
        <div className="h-10 w-10 rounded-lg bg-gold/10 text-gold flex items-center justify-center shrink-0">
          <util.Icon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-serif text-[15px] text-ink">{util.label}</div>
          <div className="text-xs text-ink-muted">{util.provider}</div>
        </div>
        {currentStage >= 4 ? (
          <Badge variant="success">подключено</Badge>
        ) : (
          <Badge variant="info">этап {currentStage + 1} из 5</Badge>
        )}
      </div>

      {/* Stages */}
      <div className="flex items-center gap-1">
        {STAGES.map((s, i) => {
          const done = currentStage > i;
          const active = currentStage === i;
          return (
            <div key={s.id} className="flex-1 flex flex-col items-center gap-1.5">
              <div className="flex items-center w-full">
                <div className={cn(
                  'h-6 w-6 rounded-full flex items-center justify-center shrink-0 transition-colors',
                  done ? 'bg-success text-white' : active ? 'bg-gold text-white' : 'bg-bg-band text-ink-muted',
                )}>
                  {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <s.icon className={cn('h-3.5 w-3.5', active && 'animate-pulse')} />}
                </div>
                {i < STAGES.length - 1 && <div className={cn('flex-1 h-px mx-1', done ? 'bg-success' : 'bg-ink-line')} />}
              </div>
              <div className={cn('text-[10.5px] text-center leading-tight', done || active ? 'text-ink' : 'text-ink-muted')}>
                {s.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
