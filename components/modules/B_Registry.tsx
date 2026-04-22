'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Filter, CheckCircle2, XCircle, Sparkles, ArrowRight, Fingerprint,
  Eye, EyeOff, Wallet, GraduationCap, Users2, ShieldCheck, MessageCircle,
  ScrollText, Award, Coins, BookMarked, Building2, Banknote, Network,
  TrendingUp, Briefcase, Handshake, Globe, Factory, Sprout,
} from 'lucide-react';
import { Card, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { ProgressBar } from '@/components/ui/Progress';
import { useStore } from '@/lib/store';
import { MEASURES, MEASURE_TYPES, MEASURE_INDUSTRIES } from '@/lib/data/measures';
import { PERSONAS, type Persona } from '@/lib/data/personas';
import { MEASURE_TYPE_EXPLAIN, INSTRUMENT_EXPLAIN } from '@/lib/data/term_explanations';
import { InfoPopover } from '@/components/ui/InfoPopover';
import { MeasureDetailModal } from './MeasureDetailModal';
import { AssessmentRecommendationBanner } from '@/components/sections/AssessmentRecommendationBanner';
import { RegionRecommendationBanner } from '@/components/sections/RegionRecommendationBanner';
import { cn } from '@/lib/cn';
import type { Measure } from '@/lib/types';

type ViewMode = 'guest' | 'authorised' | 'operators';

// ════════════════════════════════════════════════════════════════════
// Top-level: choose mode by store role
// ════════════════════════════════════════════════════════════════════
export function B_Registry() {
  const role = useStore((s) => s.role);
  const setRole = useStore((s) => s.setRole);
  const [view, setView] = useState<ViewMode>(role === 'guest' ? 'guest' : 'authorised');
  const [openedMeasure, setOpenedMeasure] = useState<Measure | null>(null);

  // Sync view with role changes from outside
  const isGuest = role === 'guest';

  return (
    <section className="container-wide py-10 md:py-14 space-y-6">
      {/* View switcher */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="text-xs uppercase tracking-wider text-ink-muted font-semibold mr-2">
          Режим просмотра реестра:
        </div>
        <ViewButton
          active={view === 'guest'}
          onClick={() => { setView('guest'); setRole('guest'); }}
          Icon={EyeOff}
          label="Гостевой · 885 инструментов"
        />
        <ViewButton
          active={view === 'authorised'}
          onClick={() => { setView('authorised'); setRole('entrepreneur'); }}
          Icon={Fingerprint}
          label="По профилю · точечные меры"
          tone="gold"
        />
        <ViewButton
          active={view === 'operators'}
          onClick={() => setView('operators')}
          Icon={Building2}
          label="По операторам · Банк развития + EDC"
          tone="navy"
        />
      </div>

      {/* Assessment-based recommendations banner (7.1) — shows if user completed any assessment */}
      {(view === 'guest' || view === 'authorised') && (
        <>
          <AssessmentRecommendationBanner onSelectMeasure={setOpenedMeasure} />
          <RegionRecommendationBanner onSelectMeasure={setOpenedMeasure} />
        </>
      )}

      {/* Mode-specific view */}
      {view === 'guest'      && <GuestView       onOpenMeasure={setOpenedMeasure} />}
      {view === 'authorised' && <AuthorisedView  onOpenMeasure={setOpenedMeasure} />}
      {view === 'operators'  && <OperatorsView />}

      {/* Measure detail modal — unified across all modes */}
      {openedMeasure && (
        <MeasureDetailModal
          measure={openedMeasure}
          guestMode={view === 'guest'}
          onClose={() => setOpenedMeasure(null)}
        />
      )}
    </section>
  );
}

function ViewButton({ active, onClick, Icon, label, tone = 'default' }: {
  active: boolean; onClick: () => void; Icon: typeof Fingerprint; label: string; tone?: 'default' | 'gold' | 'navy';
}) {
  const activeClass =
    tone === 'gold' ? 'bg-gold text-white border-gold' :
    tone === 'navy' ? 'bg-navy text-white border-navy' :
                      'bg-ink text-white border-ink';
  return (
    <button
      onClick={onClick}
      className={cn(
        'h-11 px-4 rounded-lg text-sm font-semibold border transition-colors flex items-center gap-2',
        active ? activeClass : 'bg-bg-white text-ink-muted border-ink-line hover:border-gold hover:text-gold',
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}

// ════════════════════════════════════════════════════════════════════
// GUEST VIEW — full catalog with category badges (slide 20)
// ════════════════════════════════════════════════════════════════════
function GuestView({ onOpenMeasure }: { onOpenMeasure: (m: Measure) => void }) {
  const [query, setQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<'all' | 'financial' | 'non-financial'>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterIndustry, setFilterIndustry] = useState<string>('all');

  const filtered = useMemo(() => MEASURES.filter((m) => {
    if (filterCategory !== 'all' && m.category !== filterCategory) return false;
    if (filterType !== 'all' && m.type !== filterType) return false;
    if (filterIndustry !== 'all' && m.industry !== filterIndustry && m.industry !== 'all') return false;
    if (query && !m.titleKey.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  }), [query, filterCategory, filterType, filterIndustry]);

  const finCount    = MEASURES.filter((m) => m.category === 'financial').length;
  const nonFinCount = MEASURES.filter((m) => m.category === 'non-financial').length;

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-6">
      {/* Left: search + filters + list */}
      <div>
        <div className="surface-card p-4 mb-4">
          {/* Search */}
          <div className="relative mb-3">
            <Search className="h-4 w-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Поиск: «субсидия на хлопок», «льготный кредит для кафе», «грант IT»…'
              className="w-full pl-9 pr-3 h-11 rounded-lg border border-ink-line bg-bg-white text-sm focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold/30"
            />
          </div>

          {/* Category pills */}
          <div className="flex gap-2 mb-3">
            <CategoryPill active={filterCategory === 'all'}            onClick={() => setFilterCategory('all')}>
              Все ({MEASURES.length})
            </CategoryPill>
            <CategoryPill active={filterCategory === 'financial'}      onClick={() => setFilterCategory('financial')}      tone="gold">
              Финансовые ({finCount})
            </CategoryPill>
            <CategoryPill active={filterCategory === 'non-financial'}  onClick={() => setFilterCategory('non-financial')}  tone="blue">
              Нефинансовые ({nonFinCount})
            </CategoryPill>
          </div>

          {/* Secondary filters */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            <Select
              label=""
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              options={[
                { value: 'all',          label: 'Тип меры' },
                { value: 'subsidy',      label: 'Субсидии' },
                { value: 'loan',         label: 'Льготные кредиты' },
                { value: 'benefit',      label: 'Налоговые льготы' },
                { value: 'grant',        label: 'Гранты' },
                { value: 'consulting',   label: 'Консультации' },
                { value: 'training',     label: 'Обучение' },
                { value: 'export-help',  label: 'Экспортная помощь' },
                { value: 'partner-matching', label: 'Подбор партнёра' },
                { value: 'certification', label: 'Сертификация' },
                { value: 'legal-help',   label: 'Юр. помощь' },
              ]}
            />
            <Select
              label=""
              value={filterIndustry}
              onChange={(e) => setFilterIndustry(e.target.value)}
              options={Object.entries(MEASURE_INDUSTRIES).map(([v, l]) => ({ value: v, label: l }))}
            />
            <div className="text-xs text-ink-muted self-center text-right">
              Показано <strong className="text-ink">{filtered.length}</strong> из {MEASURES.length}
            </div>
          </div>
        </div>

        {/* Measure cards */}
        <div className="space-y-2.5">
          {filtered.length === 0 && (
            <div className="surface-card p-12 text-center text-ink-muted">
              Под эти фильтры ничего не найдено
            </div>
          )}
          {filtered.map((m, i) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: Math.min(i, 8) * 0.025 }}
            >
              <GuestMeasureCard measure={m} onClick={() => onOpenMeasure(m)} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Right: «what guest sees / doesn't see» panel */}
      <aside>
        <div className="sticky top-32 space-y-4">
          <div>
            <h3 className="font-serif text-lg text-ink mb-3 flex items-center gap-2">
              <Eye className="h-4 w-4 text-gold" /> Что видит гость
            </h3>
            <ul className="space-y-2">
              {[
                'Полный каталог 885 инструментов',
                'Фильтры: тип, отрасль, регион, стадия, сумма',
                'Паспорт каждой меры — все поля',
                'Общие требования и документы',
              ].map((t) => (
                <li key={t} className="flex items-start gap-2 text-sm text-ink">
                  <span className="inline-block h-px w-3 bg-gold mt-2.5 shrink-0" /> {t}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg text-ink mb-3 flex items-center gap-2">
              <EyeOff className="h-4 w-4 text-ink-muted" /> Чего не видит гость
            </h3>
            <ul className="space-y-2 opacity-70">
              {[
                'Персонализацию «подходит именно вам»',
                'Автопроверку критериев по профилю',
                'Остаток лимита применительно к нему',
                'Кнопку «Подать заявку» → редирект на OneID',
              ].map((t) => (
                <li key={t} className="flex items-start gap-2 text-sm text-ink-muted">
                  <span className="inline-block h-px w-3 bg-ink-line mt-2.5 shrink-0" /> {t}
                </li>
              ))}
            </ul>
          </div>

          <Card padding="md" className="border-gold/30 bg-gold-soft/40">
            <div className="text-xs uppercase tracking-wider text-gold font-semibold mb-2">Призыв</div>
            <p className="text-sm text-ink leading-relaxed">
              «Войдите через OneID — покажем точечно применимые меры с автоматической проверкой критериев»
            </p>
          </Card>
        </div>
      </aside>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
// AUTHORISED VIEW — funnel + persona switcher + 2 groups (slide 21)
// ════════════════════════════════════════════════════════════════════
function AuthorisedView({ onOpenMeasure }: { onOpenMeasure: (m: Measure) => void }) {
  const [personaId, setPersonaId] = useState<Persona['id']>('zulfiya');
  const persona = PERSONAS.find((p) => p.id === personaId)!;

  const finMeasures    = useMemo(() => MEASURES.filter((m) => persona.matchedFinancial.includes(m.id)),    [persona]);
  const nonFinMeasures = useMemo(() => MEASURES.filter((m) => persona.matchedNonFinancial.includes(m.id)), [persona]);

  return (
    <div className="space-y-6">
      {/* ─────── Funnel diagram ─────── */}
      <Card padding="lg" tone="navy" className="text-white relative overflow-hidden">
        <div className="absolute inset-0 pattern-dots opacity-25 pointer-events-none" />
        <div className="relative">
          <div className="text-xs uppercase tracking-wider text-gold-light font-semibold mb-2">Воронка персонализации</div>
          <h3 className="font-serif text-xl md:text-2xl text-white mb-5 leading-tight">
            Из 885 инструментов → 5–12 точечных мер за 2 секунды
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-2 md:gap-1">
            <FunnelStep n="01" title="OneID · MyID"      sub="вход в систему"                                        tone="dark"  />
            <FunnelStep n="02" title="МИП → профиль"     sub="Минюст · Soliq · Кадастр · МВД · Таможня"             tone="dark"  />
            <FunnelStep n="03" title="Атрибуты профиля"  sub="форма · ПИНФЛ/ИНН · отрасль · регион · стадия"        tone="med"   />
            <FunnelStep n="04" title="Фильтр применимых" sub="автопроверка каждого критерия меры"                    tone="gold"  />
            <FunnelStep n="05" title={`${finMeasures.length + nonFinMeasures.length} точечных мер`} sub={`${finMeasures.length} фин · ${nonFinMeasures.length} нефин`} tone="result" />
          </div>
        </div>
      </Card>

      {/* ─────── Persona switcher ─────── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-serif text-lg text-ink flex items-center gap-2">
            <Users2 className="h-4 w-4 text-gold" /> Демо-персона
          </h3>
          <span className="text-xs text-ink-muted">переключите — увидите как меняется набор точечных мер</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {PERSONAS.map((p) => (
            <PersonaCard key={p.id} persona={p} active={p.id === personaId} onClick={() => setPersonaId(p.id)} />
          ))}
        </div>
      </div>

      {/* ─────── Result: persona profile + measures ─────── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={persona.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.25 }}
        >
          {/* Profile summary */}
          <Card padding="lg" className="mb-4 border-gold/25 bg-gold-soft/20">
            <div className="grid md:grid-cols-[2fr_3fr] gap-4 items-center">
              <div>
                <div className="text-xs uppercase tracking-wider text-gold font-semibold mb-1">
                  Профиль · {persona.id === 'abror' ? '01' : persona.id === 'jasur' ? '02' : persona.id === 'zulfiya' ? '03' : '04'}
                </div>
                <CardTitle className="text-[18px]">{persona.name} · {persona.age} лет</CardTitle>
                <div className="text-sm text-ink-muted mt-1">{persona.region}</div>
                <div className="mt-3 flex gap-2 flex-wrap">
                  <Badge variant="outline">{persona.legalForm}</Badge>
                  <Badge variant="outline">{persona.industry}</Badge>
                  <Badge variant="outline">{persona.employees > 0 ? `${persona.employees} сотрудн.` : 'без сотрудников'}</Badge>
                  {persona.revenue && <Badge variant="outline">{persona.revenue}</Badge>}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-ink-muted mb-1.5">{persona.business}</div>
                <p className="text-sm text-ink leading-relaxed">{persona.story}</p>
                <div className="mt-3 flex items-center justify-end gap-2">
                  <span className="text-sm text-ink-muted">Из 885 →</span>
                  <span className="text-base font-serif font-semibold text-gold">
                    {finMeasures.length + nonFinMeasures.length} точечных мер
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Two groups: financial + non-financial */}
          <div className="grid lg:grid-cols-2 gap-4">
            {/* Financial */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-[3px] w-6 bg-gold" />
                  <h3 className="text-xs uppercase tracking-[0.18em] text-gold font-semibold">
                    Финансовые · {finMeasures.length}
                  </h3>
                </div>
                <span className="text-xs text-ink-muted">субсидии · гранты · кредиты · льготы</span>
              </div>
              <div className="space-y-2">
                {finMeasures.length === 0 && (
                  <div className="surface-card p-6 text-center text-sm text-ink-muted">
                    Финансовых мер под этот профиль не найдено
                  </div>
                )}
                {finMeasures.map((m) => <MatchedMeasureCard key={m.id} measure={m} category="financial" onClick={() => onOpenMeasure(m)} />)}
              </div>
            </div>

            {/* Non-financial */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-[3px] w-6 bg-secondary" />
                  <h3 className="text-xs uppercase tracking-[0.18em] text-secondary font-semibold">
                    Нефинансовые · {nonFinMeasures.length}
                  </h3>
                </div>
                <span className="text-xs text-ink-muted">консультации · обучение · экспорт · сертификация</span>
              </div>
              <div className="space-y-2">
                {nonFinMeasures.length === 0 && (
                  <div className="surface-card p-6 text-center text-sm text-ink-muted">
                    Нефинансовых мер под этот профиль не найдено
                  </div>
                )}
                {nonFinMeasures.map((m) => <MatchedMeasureCard key={m.id} measure={m} category="non-financial" onClick={() => onOpenMeasure(m)} />)}
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Footer callout */}
      <Card padding="lg" className="border-gold/25 bg-gold-soft/30">
        <div className="flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-gold/15 text-gold flex items-center justify-center shrink-0">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <div className="font-serif font-semibold text-ink">Это реализация слайдов 20–21 концепции</div>
            <CardDescription className="mt-1">
              Принципиальное отличие от существующих ведомственных порталов: каталог объединяет <strong>финансовые и нефинансовые</strong> инструменты в одной витрине, а после авторизации через OneID/МИП показывает только то, что подходит конкретному предпринимателю — с автопроверкой критериев против атрибутов профиля.
            </CardDescription>
            <div className="mt-3 flex gap-2 flex-wrap">
              <Badge variant="priority-solid">Модуль (б) · 01.07.2026</Badge>
              <Badge variant="outline">SSOT через МИП</Badge>
              <Badge variant="outline">Связан с модулями (а), (е)</Badge>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
// Sub-components
// ════════════════════════════════════════════════════════════════════
function CategoryPill({ active, onClick, tone, children }: {
  active: boolean; onClick: () => void; tone?: 'gold' | 'blue'; children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'h-9 px-4 rounded-full text-xs font-semibold transition-colors border',
        active
          ? tone === 'gold'  ? 'bg-gold text-white border-gold' :
            tone === 'blue'  ? 'bg-secondary text-white border-secondary' :
                               'bg-navy text-white border-navy'
          : 'bg-bg-white text-ink-muted border-ink-line hover:border-gold hover:text-gold',
      )}
    >
      {children}
    </button>
  );
}

function GuestMeasureCard({ measure, onClick }: { measure: Measure; onClick: () => void }) {
  const isFin = measure.category === 'financial';
  return (
    <button
      onClick={onClick}
      className="surface-card p-4 hover:border-gold/40 hover:shadow-card transition-all cursor-pointer w-full text-left focus-ring"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="font-serif text-[15px] text-ink leading-snug">{measure.titleKey}</div>
          <div className="mt-1.5 text-xs text-ink-muted flex items-center gap-1.5 flex-wrap">
            <span>{measure.agency}</span>
            <span>·</span>
            <span>{measure.amount}</span>
            <span>·</span>
            <span>{measure.term}</span>
          </div>
        </div>
        <Badge variant={isFin ? 'priority' : 'info'} className={cn(
          'shrink-0 uppercase font-bold tracking-wider',
          !isFin && 'bg-secondary/10 text-secondary border-secondary/20',
        )}>
          {isFin ? 'финансовая' : 'нефинансовая'}
        </Badge>
      </div>
    </button>
  );
}

function MatchedMeasureCard({ measure, category, onClick }: {
  measure: Measure; category: 'financial' | 'non-financial'; onClick: () => void;
}) {
  const accent = category === 'financial' ? 'gold' : 'secondary';
  const eligibilityPct = (measure.okCount / measure.totalCount) * 100;
  const typeExplain = MEASURE_TYPE_EXPLAIN[measure.type];
  return (
    <div className={cn(
      'p-3 rounded-lg border bg-bg-white transition-colors',
      category === 'financial' ? 'border-ink-line hover:border-gold/40' : 'border-ink-line hover:border-secondary/40',
    )}>
      <button onClick={onClick} className="w-full text-left focus-ring rounded">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <div className="flex-1 min-w-0">
            <div className="font-serif text-[14px] text-ink leading-snug">{measure.titleKey}</div>
            <div className="text-[11.5px] text-ink-muted mt-0.5">
              {measure.agency} · {measure.amount}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <span className={cn(
              'text-[10.5px] font-mono px-1.5 py-0.5 rounded',
              accent === 'gold' ? 'bg-gold/10 text-gold-dark' : 'bg-secondary/10 text-secondary',
            )}>
              {MEASURE_TYPES[measure.type].label}
            </span>
            {typeExplain && (
              <InfoPopover
                title={typeExplain.title}
                whatIs={typeExplain.whatIs}
                whenNeeded={typeExplain.whenNeeded}
                example={typeExplain.example}
                size="sm"
              />
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <ProgressBar
            value={eligibilityPct}
            tone={eligibilityPct >= 80 ? 'success' : 'gold'}
            height="sm"
            className="flex-1"
          />
          <span className="text-[11px] text-ink-muted whitespace-nowrap">
            {measure.okCount}/{measure.totalCount} критериев
          </span>
        </div>
      </button>
    </div>
  );
}

function FunnelStep({ n, title, sub, tone }: { n: string; title: string; sub: string; tone: 'dark' | 'med' | 'gold' | 'result' }) {
  const bg =
    tone === 'dark'   ? 'bg-navy text-white' :
    tone === 'med'    ? 'bg-navy-2 text-white' :
    tone === 'gold'   ? 'bg-gold text-white' :
                        'bg-gold-light text-white';
  return (
    <div className="relative">
      <div className={cn('rounded-lg p-3 h-full flex flex-col', bg)}>
        <div className="text-[10px] tracking-[0.2em] opacity-70 mb-1">{n}</div>
        <div className="font-serif text-[13px] leading-tight mb-1">{title}</div>
        <div className="text-[11px] opacity-80 leading-snug">{sub}</div>
      </div>
    </div>
  );
}

function PersonaCard({ persona, active, onClick }: { persona: Persona; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'text-left p-3 rounded-xl border transition-all',
        active
          ? 'border-gold bg-gold-soft/50 shadow-sm'
          : 'border-ink-line bg-bg-white hover:border-gold/50 hover:-translate-y-0.5',
      )}
    >
      <div className="flex items-start gap-2.5">
        <div className={cn(
          'h-9 w-9 rounded-full flex items-center justify-center shrink-0 font-serif font-semibold text-sm',
          active ? 'bg-gold text-white' : 'bg-bg-band text-ink-muted',
        )}>
          {persona.name.split(' ')[0][0]}
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-serif text-[14px] text-ink leading-tight">{persona.name.split(' ')[0]}</div>
          <div className="text-[11px] text-ink-muted leading-snug mt-0.5">{persona.business}</div>
          <div className="mt-1.5 flex gap-1 flex-wrap">
            <span className="text-[10px] text-gold font-semibold">
              {persona.matchedFinancial.length + persona.matchedNonFinancial.length} мер
            </span>
            <span className="text-[10px] text-ink-muted">·</span>
            <span className="text-[10px] text-ink-muted">{persona.region.split(' · ')[1] || persona.region.split(' · ')[0]}</span>
          </div>
        </div>
      </div>
    </button>
  );
}

// ════════════════════════════════════════════════════════════════════
// OPERATORS VIEW — two strategic operators with full product shelves
// ════════════════════════════════════════════════════════════════════

type OperatorId = 'bdb' | 'edc';

interface OperatorProduct {
  id: string;
  name: string;
  Icon: typeof Banknote;
  summary: string;
  conditions: string[];
  amount: string;
  term?: string;
  rate?: string;
}

interface OperatorBrand {
  id: OperatorId;
  name: string;
  tagline: string;
  color: string;
  lightColor: string;
  Icon: typeof Building2;
  mandate: string;
  kpis: { label: string; value: string; sub: string }[];
  products: OperatorProduct[];
}

const BDB_PRODUCTS: OperatorProduct[] = [
  { id: 'bdb-1', name: 'Льготный кредит для МСБ',         Icon: Banknote,  summary: 'Оборотные средства или инвестиции с компенсацией ставки из бюджета.',     conditions: ['Оборот ≥ 200 млн сум', 'Опыт работы ≥ 1 года', 'Без просрочек в 12 мес'],       amount: '200 млн – 30 млрд сум', term: 'до 7 лет',  rate: 'ЦБ + 5%' },
  { id: 'bdb-2', name: 'Гарантия для получения кредита',  Icon: ShieldCheck, summary: 'Госгарантия до 80% при нехватке залога.',                                     conditions: ['Залог покрывает не менее 20%', 'Целевое использование'],                         amount: 'до 24 млрд сум',        term: 'на срок кредита', rate: '2% комиссия' },
  { id: 'bdb-3', name: 'Лизинг оборудования',              Icon: Factory,    summary: 'Финансовый лизинг техники, транспорта, производственных линий.',              conditions: ['Авансовый платёж от 15%', 'Оборудование ≥ 100 млн сум'],                         amount: 'до 18 млрд сум',        term: 'до 5 лет',   rate: 'ЦБ + 6%' },
  { id: 'bdb-4', name: 'Факторинг поставок',               Icon: Handshake,  summary: 'Выкуп дебиторской задолженности — деньги сразу, клиент платит банку.',         conditions: ['Покупатели — крупные контрагенты', 'Поставки на регулярной основе'],              amount: 'до 5 млрд сум/контракт', term: '30–180 дней', rate: '3–5% дисконт' },
  { id: 'bdb-5', name: 'Экспортное финансирование',        Icon: Globe,       summary: 'Финансирование экспортёров: предэкспортное кредитование и страхование.',      conditions: ['Экспортный контракт ≥ $50K', 'Целевой рынок вне СНГ'],                           amount: 'до $3 млн',             term: 'до 2 лет',  rate: 'LIBOR + 3%' },
  { id: 'bdb-6', name: 'Овердрафт для текущих операций',   Icon: TrendingUp, summary: 'Кассовый разрыв на краткосрочные нужды.',                                    conditions: ['Активный счёт в БРБ', 'Обороты ≥ 500 млн сум/квартал'],                          amount: 'до 2 млрд сум',         term: 'до 6 мес',  rate: 'ЦБ + 7%' },
  { id: 'bdb-7', name: 'Рефинансирование кредитов',        Icon: Wallet,      summary: 'Консолидация существующих кредитов на лучших условиях.',                    conditions: ['Общая задолженность от 1 млрд сум', 'Положительная история'],                   amount: 'до 15 млрд сум',        term: 'до 7 лет',  rate: 'ЦБ + 4%' },
  { id: 'bdb-8', name: 'Проектное финансирование',         Icon: Briefcase,   summary: 'Долгосрочные инвестиционные проекты: строительство, запуск производств.',    conditions: ['Бизнес-план с финансовой моделью', 'Собственные средства ≥ 20%'],              amount: '5 – 200 млрд сум',      term: 'до 10 лет', rate: 'индивид.' },
];

const EDC_PRODUCTS: OperatorProduct[] = [
  { id: 'edc-1', name: 'Грант на закупку оборудования',        Icon: Factory,       summary: 'Невозвратная субсидия для производственных МСБ регионов.',                 conditions: ['Обрабатывающая промышленность', 'Регион — не Ташкент', '≥ 5 новых рабочих мест'], amount: 'до 800 млн сум' },
  { id: 'edc-2', name: 'Компенсация обучения персонала',        Icon: GraduationCap, summary: 'Возмещение до 80% стоимости обучения сотрудников в сертифицированных центрах.', conditions: ['≥ 3 сотрудников в программе', 'Программа длительностью ≥ 40 часов'],              amount: 'до 50 млн сум/предпр.' },
  { id: 'edc-3', name: 'Программа «Женщины в бизнесе»',          Icon: Users2,        summary: 'Специальные условия для женщин-учредителей: грант + менторство 6 мес.',    conditions: ['Доля женщин в уставе ≥ 51%', 'Новый бизнес (< 2 лет)'],                            amount: 'до 150 млн сум + менторинг' },
  { id: 'edc-4', name: 'Поддержка молодых фермеров',              Icon: Sprout,        summary: 'Грант + льготный лизинг с/х техники для фермеров до 35 лет.',             conditions: ['Возраст ≤ 35 лет', 'Площадь обработки ≥ 5 га'],                                    amount: 'до 200 млн сум грант + лизинг' },
  { id: 'edc-5', name: 'Субсидия на сертификацию',                Icon: Award,         summary: 'Компенсация до 70% затрат на сертификацию продукции (HACCP, ISO, Halal).', conditions: ['Экспортная ориентация', 'Работающий продукт'],                                     amount: 'до 120 млн сум' },
  { id: 'edc-6', name: 'Грант для IT-компаний (не IT-парк)',      Icon: Globe,         summary: 'Для малых IT-компаний, не подходящих под Digital Startups Program.',       conditions: ['ОКЭД 62.01–62.09', 'Команда ≥ 5 чел', 'Оборот < 2 млрд сум/год'],                   amount: 'до 300 млн сум' },
  { id: 'edc-7', name: 'Менторинг от опытных предпринимателей',   Icon: Network,       summary: '6-месячная программа менторинга от действующих чемпионов предпринимат-ва.', conditions: ['Любой МСБ с 1+ годом работы', 'Участие в событиях EDC'],                           amount: 'бесплатно · 20 часов с ментором' },
  { id: 'edc-8', name: 'Компенсация участия в выставках',         Icon: Briefcase,     summary: 'Возмещение расходов на международные B2B-выставки.',                      conditions: ['Экспортная готовность или экспортёр', 'Одобрение от Enterprise Uzbekistan'],     amount: 'до 80 млн сум/выставка' },
];

const OPERATORS: OperatorBrand[] = [
  {
    id: 'bdb',
    name: 'Банк развития бизнеса',
    tagline: 'Business Development Bank · специализированный госбанк для МСБ',
    color: '#1B2A3D',
    lightColor: '#DCE3EC',
    Icon: Banknote,
    mandate: 'Кредитование и гарантийные инструменты для устойчивых МСБ. Компенсация ставки из бюджета в рамках мер поддержки ПФ-50. Основной проводник льготного финансирования для среднего бизнеса.',
    kpis: [
      { label: 'Портфель кредитов МСБ', value: '12.4 трлн сум',  sub: 'на 01.04.2026' },
      { label: 'Активных заёмщиков',     value: '8 420',          sub: 'предприятий' },
      { label: 'Средн. ставка',          value: '18.5%',          sub: 'с компенсацией от 7%' },
      { label: 'Одобрено в 2026',         value: '2 180',          sub: 'заявок (Q1)' },
    ],
    products: BDB_PRODUCTS,
  },
  {
    id: 'edc',
    name: 'Компания развития предпринимательства',
    tagline: 'Enterprise Development Company (EDC) · грантовые и нефинансовые программы',
    color: '#8B6F3A',
    lightColor: '#F4EBD8',
    Icon: Building2,
    mandate: 'Грантовая и нефинансовая поддержка МСБ: субсидии, обучение, менторство, специальные программы для регионов, женщин и фермеров. Комплементарна Банку развития — даёт то, что не даёт банк.',
    kpis: [
      { label: 'Выплачено грантов',     value: '3.8 трлн сум', sub: 'за 2025 год' },
      { label: 'Получателей поддержки', value: '14 700',       sub: 'МСБ и ИП' },
      { label: 'Обучено бизнесов',      value: '~22 000',      sub: 'за 2025' },
      { label: 'Программ активных',      value: '28',           sub: 'направлений' },
    ],
    products: EDC_PRODUCTS,
  },
];

function OperatorsView() {
  const [active, setActive] = useState<OperatorId>('bdb');
  const op = OPERATORS.find((o) => o.id === active)!;

  return (
    <div className="space-y-6">
      {/* Intro */}
      <Card padding="md" className="border-gold/25 bg-gold-soft/20">
        <div className="flex items-start gap-3">
          <Network className="h-5 w-5 text-gold shrink-0 mt-0.5" />
          <div className="text-sm text-ink">
            <strong>Две стратегические роли государства в поддержке МСБ:</strong>{' '}
            банк развития даёт <em>финансирование</em>, EDC даёт <em>всё остальное</em> — гранты, обучение, менторство,
            специальные программы. Каждый оператор имеет своё меню продуктов с ребрендингом и условиями.
          </div>
        </div>
      </Card>

      {/* Operator switcher */}
      <div className="grid md:grid-cols-2 gap-3">
        {OPERATORS.map((o) => {
          const isActive = active === o.id;
          return (
            <button
              key={o.id}
              onClick={() => setActive(o.id)}
              className={cn(
                'p-4 rounded-xl border-2 text-left transition-all',
                isActive ? 'shadow-card scale-[1.01]' : 'opacity-70 hover:opacity-100',
              )}
              style={{
                background: isActive ? o.lightColor : '#FFF',
                borderColor: isActive ? o.color : '#E5E7EB',
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: o.color, color: '#FFF' }}
                >
                  <o.Icon className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-serif text-[16px] text-ink leading-tight">{o.name}</div>
                  <div className="text-[11.5px] text-ink-muted mt-0.5">{o.tagline}</div>
                </div>
                {isActive && <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: o.color }} />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Operator page */}
      <motion.div
        key={op.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Hero */}
        <Card padding="lg" className="text-white relative overflow-hidden" style={{ background: op.color }}>
          <div className="absolute inset-0 pattern-dots opacity-25 pointer-events-none" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-3">
              <op.Icon className="h-5 w-5 text-white/80" />
              <span className="text-xs uppercase tracking-wider text-white/70 font-semibold">{op.tagline}</span>
            </div>
            <h3 className="font-serif text-2xl md:text-3xl text-white mb-3 leading-tight">{op.name}</h3>
            <p className="text-white/80 max-w-3xl text-sm leading-relaxed">{op.mandate}</p>

            <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-2">
              {op.kpis.map((k) => (
                <div key={k.label} className="bg-white/10 border border-white/15 rounded-lg p-3">
                  <div className="text-[10.5px] uppercase tracking-wider text-white/70 mb-1">{k.label}</div>
                  <div className="font-serif text-xl md:text-2xl text-white font-semibold">{k.value}</div>
                  <div className="text-[11px] text-white/60 mt-0.5">{k.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Products shelf */}
        <div className="mt-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4" style={{ color: op.color }} />
            <h4 className="font-serif text-lg text-ink font-semibold">Продуктовое меню · {op.products.length} инструментов</h4>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            {op.products.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.25, delay: i * 0.03 }}
              >
                <div
                  className="p-4 rounded-xl border bg-bg-white transition-colors hover:shadow-card"
                  style={{ borderColor: '#E5E7EB' }}
                >
                  <div className="flex items-start gap-3 mb-2">
                    <div
                      className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: `${op.color}15`, color: op.color }}
                    >
                      <p.Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <div className="font-serif text-[14px] text-ink leading-tight">{p.name}</div>
                        {INSTRUMENT_EXPLAIN[p.name] && (
                          <InfoPopover
                            title={INSTRUMENT_EXPLAIN[p.name].title}
                            whatIs={INSTRUMENT_EXPLAIN[p.name].whatIs}
                            whenNeeded={INSTRUMENT_EXPLAIN[p.name].whenNeeded}
                            example={INSTRUMENT_EXPLAIN[p.name].example}
                            size="sm"
                            tone="gold"
                          />
                        )}
                      </div>
                      <div className="text-[12.5px] text-ink-muted mt-1 leading-snug">{p.summary}</div>
                    </div>
                  </div>

                  <div className="mt-3 p-2.5 rounded-lg border border-ink-line/60 bg-bg-band/40 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-ink-muted">Сумма</div>
                      <div className="font-semibold text-ink text-[12px] mt-0.5 leading-tight">{p.amount}</div>
                    </div>
                    {p.term && (
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-ink-muted">Срок</div>
                        <div className="font-semibold text-ink text-[12px] mt-0.5">{p.term}</div>
                      </div>
                    )}
                    {p.rate && (
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-ink-muted">Ставка</div>
                        <div className="font-semibold text-[12px] mt-0.5" style={{ color: op.color }}>{p.rate}</div>
                      </div>
                    )}
                  </div>

                  <div className="mt-2.5 text-[11.5px] text-ink-muted">
                    <strong>Условия:</strong> {p.conditions.join(' · ')}
                  </div>

                  <button
                    className="mt-3 text-xs font-semibold flex items-center gap-1 hover:underline"
                    style={{ color: op.color }}
                  >
                    Подробнее и подача заявки <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Footer with cross-references */}
      <Card padding="lg" className="border-gold/25 bg-gold-soft/30">
        <div className="flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-gold/15 text-gold flex items-center justify-center shrink-0">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="text-sm text-ink">
            <strong>Почему это отдельный режим:</strong> в гостевом каталоге все 885 инструментов перемешаны —
            субсидия, кредит, налоговая льгота выглядят одинаково. В режиме «По операторам» видно,{' '}
            <strong>какую роль играет каждый институт</strong> и на что он рассчитан: Банк развития — для тех, кто готов
            к обслуживанию долга; EDC — для тех, кто получает невозвратную поддержку или нефинансовую помощь.
          </div>
        </div>
      </Card>
    </div>
  );
}
