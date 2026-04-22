'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Trophy, TrendingUp, Users, Factory, Wrench, Wheat, Store, Globe, Building2,
  Landmark, MessageCircle, Filter, Search, ArrowRight, Sparkles,
  BadgeCheck, CheckCircle2, Clock, AlertCircle, ExternalLink,
} from 'lucide-react';
import { Card, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/Progress';
import { cn } from '@/lib/cn';

// ────────────────────────────────────────────────
// Champions registry — based on ПФ-50 § 6 (МЭФ)
// ────────────────────────────────────────────────
type ChampionLevel = 'district' | 'regional' | 'republic';
type Sector = 'industry' | 'services' | 'agri' | 'construction';

interface Champion {
  id: string;
  name: string;
  brand: string;
  inn: string;
  level: ChampionLevel;
  sector: Sector;
  region: string;
  revenue2025Bln: number;
  employees: number;
  exportObligationsBln?: number;
  directorName: string;
  yearFounded: number;
  ifiPartner?: 'EBRD' | 'GIZ' | 'IsDB' | 'KfW' | 'WB' | null;
  bankVipStatus: boolean;
  recentInquiries: number;
}

const CHAMPIONS: Champion[] = [
  // Республиканский уровень (3)
  { id: 'CH-REP-001', name: 'АО «Узметкомбинат»',        brand: 'Uzmetkombinat',   inn: '200 *** 001', level: 'republic', sector: 'industry',     region: 'Ташкентская обл.', revenue2025Bln: 4_200, employees: 18_400, exportObligationsBln: 820,  directorName: 'Абдулла А. Р.',    yearFounded: 1958, ifiPartner: 'EBRD', bankVipStatus: true, recentInquiries: 2 },
  { id: 'CH-REP-002', name: 'ООО «Artel Manufacturing»',   brand: 'Artel',           inn: '301 *** 847', level: 'republic', sector: 'industry',     region: 'г. Ташкент',         revenue2025Bln: 2_850, employees: 11_200, exportObligationsBln: 420,  directorName: 'Ким Д. В.',        yearFounded: 2011, ifiPartner: 'WB',   bankVipStatus: true, recentInquiries: 5 },
  { id: 'CH-REP-003', name: 'ООО «Agromir Group»',         brand: 'AgroMir',         inn: '305 *** 124', level: 'republic', sector: 'agri',         region: 'Самаркандская обл.', revenue2025Bln: 1_120, employees: 6_800,  exportObligationsBln: 290,  directorName: 'Тошев Ф. Б.',      yearFounded: 2008, ifiPartner: 'IsDB', bankVipStatus: true, recentInquiries: 1 },

  // Областной уровень (selection of 8 из 109)
  { id: 'CH-REG-007', name: 'ООО «Bukhara Textile»',       brand: 'BukharaTex',      inn: '302 *** 458', level: 'regional', sector: 'industry',     region: 'Бухарская обл.',     revenue2025Bln: 280,   employees: 1_850,  exportObligationsBln: 95,   directorName: 'Каримов С. И.',    yearFounded: 2003, ifiPartner: 'GIZ',  bankVipStatus: true, recentInquiries: 3 },
  { id: 'CH-REG-018', name: 'ООО «Fergana Construction»',  brand: 'FC Group',        inn: '305 *** 221', level: 'regional', sector: 'construction', region: 'Ферганская обл.',    revenue2025Bln: 210,   employees: 890,    exportObligationsBln: null as any, directorName: 'Юсупов М. А.',     yearFounded: 2015, ifiPartner: null,   bankVipStatus: true, recentInquiries: 0 },
  { id: 'CH-REG-024', name: 'ООО «Samarkand Services»',    brand: 'SAMService',      inn: '301 *** 992', level: 'regional', sector: 'services',     region: 'Самаркандская обл.', revenue2025Bln: 168,   employees: 720,    exportObligationsBln: null as any, directorName: 'Рахматова З. Х.',  yearFounded: 2018, ifiPartner: null,   bankVipStatus: false, recentInquiries: 4 },
  { id: 'CH-REG-041', name: 'ООО «Kashkadarya Agri»',      brand: 'KAD-Agri',        inn: '303 *** 670', level: 'regional', sector: 'agri',         region: 'Кашкадарьинская обл.', revenue2025Bln: 145, employees: 1_120,  exportObligationsBln: 38,   directorName: 'Турдиев Ж. К.',    yearFounded: 2012, ifiPartner: 'IsDB', bankVipStatus: true, recentInquiries: 2 },
  { id: 'CH-REG-055', name: 'ООО «Navoi Mining Service»',  brand: 'NMS',             inn: '304 *** 318', level: 'regional', sector: 'industry',     region: 'Навоийская обл.',    revenue2025Bln: 310,   employees: 2_400,  exportObligationsBln: 80,   directorName: 'Элмурадов Р.',     yearFounded: 2006, ifiPartner: 'KfW',  bankVipStatus: true, recentInquiries: 1 },
  { id: 'CH-REG-063', name: 'ООО «Khorezm Agri Exp»',      brand: 'Khorezm Fruit',   inn: '308 *** 104', level: 'regional', sector: 'agri',         region: 'Хорезмская обл.',    revenue2025Bln: 125,   employees: 950,    exportObligationsBln: 62,   directorName: 'Давлетов А. Т.',   yearFounded: 2014, ifiPartner: 'EBRD', bankVipStatus: true, recentInquiries: 3 },
  { id: 'CH-REG-078', name: 'ООО «Tashkent Logistics»',    brand: 'TashLog',         inn: '301 *** 559', level: 'regional', sector: 'services',     region: 'г. Ташкент',         revenue2025Bln: 198,   employees: 680,    exportObligationsBln: null as any, directorName: 'Ахмедов Б. М.',    yearFounded: 2020, ifiPartner: null,   bankVipStatus: false, recentInquiries: 0 },
  { id: 'CH-REG-091', name: 'ООО «Andijan Auto»',          brand: 'AndAuto',         inn: '302 *** 745', level: 'regional', sector: 'industry',     region: 'Андижанская обл.',   revenue2025Bln: 175,   employees: 1_340,  exportObligationsBln: 25,   directorName: 'Усмонов Ш.',       yearFounded: 2009, ifiPartner: 'WB',   bankVipStatus: true, recentInquiries: 6 },

  // Районный уровень (selection of 6 из 569)
  { id: 'CH-DIS-112', name: 'ФХ «Bobur-2010»',              brand: 'Bobur Farm',       inn: '3 *** 552',   level: 'district', sector: 'agri',         region: 'Андижан · Мархамат',  revenue2025Bln: 14,    employees: 78,     exportObligationsBln: null as any, directorName: 'Бобур У.',         yearFounded: 2010, ifiPartner: null,   bankVipStatus: false, recentInquiries: 1 },
  { id: 'CH-DIS-187', name: 'ООО «Chust Knives»',            brand: 'ChustPichoq',      inn: '305 *** 087', level: 'district', sector: 'industry',     region: 'Наманган · Чуст',     revenue2025Bln: 16,    employees: 62,     exportObligationsBln: 4,    directorName: 'Ходжаев Ф.',      yearFounded: 1998, ifiPartner: null,   bankVipStatus: false, recentInquiries: 0 },
  { id: 'CH-DIS-251', name: 'ООО «Nukus Pharma»',            brand: 'NukusPharm',        inn: '311 *** 442', level: 'district', sector: 'industry',     region: 'Нукус',               revenue2025Bln: 22,    employees: 145,    exportObligationsBln: null as any, directorName: 'Алланиязов М.',   yearFounded: 2016, ifiPartner: null,   bankVipStatus: true, recentInquiries: 2 },
  { id: 'CH-DIS-342', name: 'ИП Мавлонова З. М.',             brand: 'Hunar Zarkor',      inn: '3 *** 890',   level: 'district', sector: 'services',     region: 'Фергана · Маргилан',  revenue2025Bln: 11,    employees: 52,     exportObligationsBln: 3,    directorName: 'Мавлонова З.',    yearFounded: 2013, ifiPartner: null,   bankVipStatus: false, recentInquiries: 0 },
  { id: 'CH-DIS-419', name: 'ООО «Samarkand Build»',         brand: 'SamBuild',          inn: '301 *** 225', level: 'district', sector: 'construction', region: 'Самарканд · город',   revenue2025Bln: 18,    employees: 88,     exportObligationsBln: null as any, directorName: 'Норматов Ш.',     yearFounded: 2017, ifiPartner: null,   bankVipStatus: true, recentInquiries: 1 },
  { id: 'CH-DIS-504', name: 'ФХ «Zarafshan-2019»',           brand: 'Zarafshan Fruit',   inn: '3 *** 118',   level: 'district', sector: 'agri',         region: 'Навои · Кызылтепа',   revenue2025Bln: 12,    employees: 64,     exportObligationsBln: 2,    directorName: 'Хамидов Т.',      yearFounded: 2019, ifiPartner: null,   bankVipStatus: false, recentInquiries: 1 },
];

const LEVEL_CONFIG: Record<ChampionLevel, { label: string; count: number; threshold: string }> = {
  republic:  { label: 'Республиканский уровень', count: 3,   threshold: '> 1 трлн сум · > 5 000 раб. мест' },
  regional:  { label: 'Областной уровень',        count: 109, threshold: '> 100 млрд сум · > 500 раб. мест' },
  district:  { label: 'Районный уровень',         count: 569, threshold: '> 10 млрд сум · > 50 раб. мест' },
};

const SECTOR_CONFIG: Record<Sector, { label: string; Icon: typeof Factory; count: number }> = {
  industry:     { label: 'Промышленность',    Icon: Factory, count: 484 },
  services:     { label: 'Услуги',            Icon: Store,   count: 92 },
  agri:         { label: 'Сельское хозяйство', Icon: Wheat,   count: 48 },
  construction: { label: 'Строительство',      Icon: Wrench,  count: 54 },
};

const IFI_LABELS: Record<NonNullable<Champion['ifiPartner']>, string> = {
  EBRD: 'ЕБРР',
  GIZ:  'GIZ',
  IsDB: 'Ислам. банк развития',
  KfW:  'KfW',
  WB:   'Всемирный банк',
};

// ────────────────────────────────────────────────
// Component
// ────────────────────────────────────────────────
export function QChampions() {
  const [view, setView]         = useState<'all' | 'ifi'>('all');
  const [levelFilter, setLevel] = useState<ChampionLevel | 'all'>('all');
  const [sectorFilter, setSector] = useState<Sector | 'all'>('all');
  const [query, setQuery]       = useState('');
  const [selected, setSelected] = useState<Champion | null>(null);

  const filtered = useMemo(() => CHAMPIONS.filter((c) => {
    if (view === 'ifi' && !c.ifiPartner) return false;
    if (levelFilter !== 'all' && c.level !== levelFilter) return false;
    if (sectorFilter !== 'all' && c.sector !== sectorFilter) return false;
    if (query && !(c.name.toLowerCase().includes(query.toLowerCase()) || c.brand.toLowerCase().includes(query.toLowerCase()))) return false;
    return true;
  }), [view, levelFilter, sectorFilter, query]);

  const champ = selected ?? CHAMPIONS[0];

  return (
    <section className="container-wide py-10 md:py-14 space-y-6">
      {/* ─── Hero ─── */}
      <Card padding="lg" tone="navy" className="text-white relative overflow-hidden">
        <div className="absolute inset-0 pattern-dots opacity-25 pointer-events-none" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Trophy className="h-5 w-5 text-gold-light" />
            <span className="text-xs uppercase tracking-wider text-gold-light font-semibold">ПФ-50 · пункт 6 · формирование реестра</span>
          </div>
          <h2 className="font-serif text-2xl md:text-3xl text-white mb-2 leading-tight">
            678 чемпионов предпринимательства Узбекистана
          </h2>
          <p className="text-white/75 max-w-3xl text-sm">
            Реестр быстрорастущих предпринимателей в трёх уровнях — районный, областной, республиканский.
            Формируется ежегодно в январе заместителями начальников управлений МЭФ в Каракалпакстане,
            Ташкенте и областях. Интеграция с Soliq, Нацкомстатом, Минтруда и коммерческими банками.
          </p>

          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-2">
            {(['republic', 'regional', 'district'] as ChampionLevel[]).map((lv) => {
              const cfg = LEVEL_CONFIG[lv];
              return (
                <div key={lv} className="bg-white/5 border border-white/10 rounded-lg p-3">
                  <div className="text-[10.5px] uppercase tracking-wider text-gold-light/80 mb-1">{cfg.label}</div>
                  <div className="font-serif text-2xl text-white font-semibold">{cfg.count}</div>
                  <div className="text-[11px] text-white/60 mt-0.5">{cfg.threshold}</div>
                </div>
              );
            })}
            <div className="bg-gold/20 border border-gold/40 rounded-lg p-3">
              <div className="text-[10.5px] uppercase tracking-wider text-gold-light mb-1">ВСЕГО В РЕЕСТРЕ</div>
              <div className="font-serif text-2xl text-white font-semibold">678</div>
              <div className="text-[11px] text-gold-light mt-0.5">обновление · январь 2026</div>
            </div>
          </div>
        </div>
      </Card>

      {/* ─── View toggle: all vs IFI ─── */}
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setView('all')}
            className={cn(
              'px-4 h-10 rounded-lg text-sm font-semibold transition-colors border flex items-center gap-2',
              view === 'all' ? 'bg-navy text-white border-navy' : 'bg-bg-white border-ink-line text-ink-muted hover:border-gold',
            )}
          >
            <Users className="h-4 w-4" /> Все чемпионы
          </button>
          <button
            onClick={() => setView('ifi')}
            className={cn(
              'px-4 h-10 rounded-lg text-sm font-semibold transition-colors border flex items-center gap-2',
              view === 'ifi' ? 'bg-gold text-white border-gold' : 'bg-bg-white border-ink-line text-ink-muted hover:border-gold',
            )}
          >
            <Globe className="h-4 w-4" /> Режим IFI · для банков развития
          </button>
        </div>
        <div className="text-xs text-ink-muted">
          Показано {filtered.length} из {view === 'ifi' ? CHAMPIONS.filter((c) => c.ifiPartner).length : CHAMPIONS.length} демо-записей
        </div>
      </div>

      {view === 'ifi' && (
        <Card padding="md" className="border-gold/30 bg-gold-soft/30">
          <div className="flex items-start gap-3">
            <Landmark className="h-5 w-5 text-gold shrink-0 mt-0.5" />
            <div className="text-sm text-ink">
              <strong>Специальный вид для международных партнёров:</strong> ЕБРР · GIZ · IsDB · KfW · Всемирный банк.
              Реестр показывается как набор кандидатов для финансирования и техпомощи. По каждому — финансовые показатели,
              обязательства по экспорту, данные из Soliq и Нацстата, текущие проекты с международными институтами.
            </div>
          </div>
        </Card>
      )}

      {/* ─── Filters ─── */}
      <Card padding="md">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex-1 min-w-[220px] relative">
            <Search className="h-4 w-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по названию или бренду…"
              className="w-full pl-9 pr-3 h-10 rounded-lg border border-ink-line bg-bg-white text-sm focus:outline-none focus:border-gold"
            />
          </div>

          <div className="flex gap-1.5 flex-wrap">
            <Filter className="h-4 w-4 text-ink-muted self-center mx-1" />
            <FilterChip active={levelFilter === 'all'}      onClick={() => setLevel('all')}>Все уровни</FilterChip>
            <FilterChip active={levelFilter === 'republic'} onClick={() => setLevel('republic')}>Республика</FilterChip>
            <FilterChip active={levelFilter === 'regional'} onClick={() => setLevel('regional')}>Область</FilterChip>
            <FilterChip active={levelFilter === 'district'} onClick={() => setLevel('district')}>Район</FilterChip>
          </div>

          <div className="flex gap-1.5 flex-wrap">
            <FilterChip active={sectorFilter === 'all'}          onClick={() => setSector('all')}>Все отрасли</FilterChip>
            {(Object.keys(SECTOR_CONFIG) as Sector[]).map((s) => {
              const cfg = SECTOR_CONFIG[s];
              return (
                <FilterChip key={s} active={sectorFilter === s} onClick={() => setSector(s)}>
                  <cfg.Icon className="h-3.5 w-3.5" /> {cfg.label} ({cfg.count})
                </FilterChip>
              );
            })}
          </div>
        </div>
      </Card>

      {/* ─── List + Detail ─── */}
      <div className="grid lg:grid-cols-[1.2fr_1fr] gap-5">
        {/* List */}
        <Card padding="md">
          <div className="space-y-2 max-h-[640px] overflow-y-auto scrollbar-slim pr-1">
            {filtered.length === 0 && <div className="text-sm text-ink-muted text-center py-10">Под эти фильтры ничего не найдено</div>}
            {filtered.map((c) => (
              <ChampionRow
                key={c.id}
                champion={c}
                active={champ.id === c.id}
                onClick={() => setSelected(c)}
                viewMode={view}
              />
            ))}
          </div>
        </Card>

        {/* Detail */}
        <motion.div key={champ.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          <ChampionDetail champion={champ} viewMode={view} />
        </motion.div>
      </div>

      {/* ─── Integrations & workflow explanation ─── */}
      <Card padding="lg" className="border-gold/25 bg-gold-soft/30">
        <div className="flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-gold/15 text-gold flex items-center justify-center shrink-0">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <div className="font-serif font-semibold text-ink">Реализация по документу МЭФ (пять блоков)</div>
            <div className="mt-3 grid md:grid-cols-2 gap-3">
              {[
                { n: '1', t: 'Онлайн-реестр', d: 'Рўйхат формируется ежегодно в январе замначами управлений МЭФ. Внесение изменений — только с разрешения МЭФ.' },
                { n: '2', t: 'Интеграции по API', d: 'Soliq · Национальный комитет по статистике · Минтруда (Камбағаллик) · коммерческие банки.' },
                { n: '3', t: 'Представление в IFI', d: 'Отдельный вид реестра для ЕБРР, GIZ, IsDB, KfW, Всемирного банка. Совместные проекты с ПРООН, GIZ онлайн.' },
                { n: '4', t: 'VIP-обслуживание банков', d: 'Банки работают с чемпионами как с VIP — видны цели финансирования и суммы выделенной помощи.' },
                { n: '5', t: 'Обращения через авторизацию и Telegram-бот', d: 'Чемпионы подают обращения после авторизации. Маршрутизация ответственным, контроль исполнения, статистика.' },
              ].map((b) => (
                <div key={b.n} className="flex items-start gap-3 p-3 rounded-lg bg-bg-white border border-ink-line">
                  <div className="h-7 w-7 rounded-full bg-gold text-white flex items-center justify-center font-serif font-semibold text-sm shrink-0">{b.n}</div>
                  <div>
                    <div className="text-sm font-semibold text-ink">{b.t}</div>
                    <div className="text-xs text-ink-muted leading-snug mt-0.5">{b.d}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </section>
  );
}

// ────────────────────────────────────────────────
// Sub-components
// ────────────────────────────────────────────────
function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'h-8 px-3 rounded-full text-xs font-medium transition-colors border flex items-center gap-1',
        active ? 'bg-gold text-white border-gold' : 'bg-bg-white text-ink-muted border-ink-line hover:border-gold hover:text-gold',
      )}
    >
      {children}
    </button>
  );
}

function ChampionRow({ champion, active, onClick, viewMode }: { champion: Champion; active: boolean; onClick: () => void; viewMode: 'all' | 'ifi' }) {
  const SectorIcon = SECTOR_CONFIG[champion.sector].Icon;
  const levelColor =
    champion.level === 'republic' ? 'bg-gold text-white' :
    champion.level === 'regional' ? 'bg-secondary/20 text-secondary' :
                                    'bg-bg-band text-ink-muted';
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-left p-3 rounded-lg border transition-all flex items-start gap-3',
        active ? 'border-gold bg-gold-soft/30 shadow-sm' : 'border-ink-line bg-bg-white hover:border-gold/40',
      )}
    >
      <div className={cn('h-10 w-10 rounded-lg flex items-center justify-center shrink-0', levelColor)}>
        <SectorIcon className="h-5 w-5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-0.5">
          <div className="font-serif text-[14px] text-ink leading-tight truncate">{champion.name}</div>
          {champion.level === 'republic' && <Badge variant="priority-solid">респ.</Badge>}
          {champion.level === 'regional' && <Badge variant="info">обл.</Badge>}
          {champion.level === 'district' && <Badge variant="outline">район</Badge>}
        </div>
        <div className="text-[11.5px] text-ink-muted">{champion.region} · {champion.id}</div>
        <div className="flex items-center justify-between mt-1.5 text-xs">
          <span className="text-ink">
            <span className="font-semibold text-gold">{fmtBln(champion.revenue2025Bln)}</span>
            {' · '}
            <span className="text-ink-muted">{champion.employees.toLocaleString('ru')} раб. мест</span>
          </span>
          <div className="flex items-center gap-1.5">
            {champion.bankVipStatus && <Badge variant="warning">VIP банк</Badge>}
            {viewMode === 'ifi' && champion.ifiPartner && <Badge variant="priority">{IFI_LABELS[champion.ifiPartner]}</Badge>}
          </div>
        </div>
      </div>
    </button>
  );
}

function ChampionDetail({ champion, viewMode }: { champion: Champion; viewMode: 'all' | 'ifi' }) {
  const levelCfg = LEVEL_CONFIG[champion.level];
  const sectorCfg = SECTOR_CONFIG[champion.sector];
  return (
    <Card padding="lg" className="h-full">
      {/* Header */}
      <div className="flex items-start gap-3 mb-4 pb-4 border-b border-ink-line">
        <div className="h-14 w-14 rounded-xl bg-gold-gradient text-white flex items-center justify-center shrink-0">
          <Trophy className="h-7 w-7" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] uppercase tracking-[0.16em] text-gold font-semibold mb-0.5">{levelCfg.label} · {champion.id}</div>
          <CardTitle className="text-[17px] leading-tight">{champion.name}</CardTitle>
          <div className="text-xs text-ink-muted mt-1">
            Бренд: <strong className="text-ink">{champion.brand}</strong> ·
            ИНН {champion.inn} · Осн. в {champion.yearFounded}
          </div>
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            <Badge variant="priority">{sectorCfg.label}</Badge>
            <span className="text-xs text-ink-muted">· Руководитель: {champion.directorName}</span>
          </div>
        </div>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="p-3 rounded-lg bg-bg-band/50 border border-ink-line">
          <div className="text-[10.5px] uppercase tracking-wider text-ink-muted">Выручка 2025</div>
          <div className="font-serif text-xl font-semibold text-gold mt-0.5">{fmtBln(champion.revenue2025Bln)}</div>
          <div className="text-[10.5px] text-success mt-1 flex items-center gap-0.5"><TrendingUp className="h-3 w-3" /> +{Math.round(8 + Math.random() * 20)}% к 2024</div>
        </div>
        <div className="p-3 rounded-lg bg-bg-band/50 border border-ink-line">
          <div className="text-[10.5px] uppercase tracking-wider text-ink-muted">Рабочие места</div>
          <div className="font-serif text-xl font-semibold text-navy mt-0.5">{champion.employees.toLocaleString('ru')}</div>
          <div className="text-[10.5px] text-ink-muted mt-1">{champion.region.split(' · ')[0]}</div>
        </div>
        <div className="p-3 rounded-lg bg-bg-band/50 border border-ink-line">
          <div className="text-[10.5px] uppercase tracking-wider text-ink-muted">Экспорт-обяз-ва</div>
          <div className="font-serif text-xl font-semibold text-secondary mt-0.5">
            {champion.exportObligationsBln ? fmtBln(champion.exportObligationsBln) : '—'}
          </div>
          <div className="text-[10.5px] text-ink-muted mt-1">на 2026</div>
        </div>
      </div>

      {/* Integrations status */}
      <div className="mb-4">
        <div className="text-xs uppercase tracking-wider text-ink-muted font-semibold mb-2">Данные из интегрированных реестров</div>
        <div className="space-y-1.5">
          <IntegrationRow label="Soliq · налоговая история" status="ok"   note="0 задолженностей · последняя декларация 10.04.2026" />
          <IntegrationRow label="Национальный комитет по статистике" status="ok"   note="Отчёт Q1 2026 принят" />
          <IntegrationRow label="Минтруда · Камбағалликни қисқартириш" status="ok"   note={`${champion.employees} штатных единиц на 01.04.2026`} />
          <IntegrationRow label="Коммерческие банки" status={champion.bankVipStatus ? 'vip' : 'ok'}
            note={champion.bankVipStatus ? 'VIP-статус · выделено 4 программы' : 'стандартный статус'} />
        </div>
      </div>

      {/* IFI block (only in IFI view) */}
      {viewMode === 'ifi' && champion.ifiPartner && (
        <div className="mb-4 p-3.5 rounded-lg border border-gold/30 bg-gold-soft/30">
          <div className="flex items-center gap-2 mb-2">
            <Landmark className="h-4 w-4 text-gold" />
            <div className="text-sm font-semibold text-ink">Активное сотрудничество с {IFI_LABELS[champion.ifiPartner]}</div>
          </div>
          <div className="text-xs text-ink leading-relaxed">
            Совместный проект в стадии реализации. Финансирование ~{(champion.revenue2025Bln * 0.08).toFixed(0)} млрд сум.
            Цель: модернизация производства и выход на экспортные рынки.
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[11px] text-ink-muted">Отчёт о статусе обновляется ежемесячно</span>
            <Button size="sm" variant="ghost" leftIcon={<ExternalLink className="h-3.5 w-3.5" />}>Детали проекта</Button>
          </div>
        </div>
      )}

      {/* Inquiries */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="text-xs uppercase tracking-wider text-ink-muted font-semibold">Обращения в МЭФ</div>
          {champion.recentInquiries > 0 && <Badge variant="info">{champion.recentInquiries} активных</Badge>}
        </div>
        {champion.recentInquiries > 0 ? (
          <div className="space-y-1.5">
            <div className="p-2.5 rounded-lg bg-bg-band/40 border border-ink-line flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-gold shrink-0" />
              <div className="flex-1 text-[13px] text-ink">Разъяснение по компенсации тарифа на электроэнергию</div>
              <Badge variant="warning">в работе · 2 дн</Badge>
            </div>
            {champion.recentInquiries > 1 && (
              <div className="p-2.5 rounded-lg bg-bg-band/40 border border-ink-line flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-gold shrink-0" />
                <div className="flex-1 text-[13px] text-ink">Вопрос о возможности участия в пилоте зелёной экономики</div>
                <Badge variant="success">отвечено</Badge>
              </div>
            )}
          </div>
        ) : (
          <div className="text-xs text-ink-muted italic">Нет активных обращений</div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 flex-wrap pt-3 border-t border-ink-line">
        <Button size="sm" leftIcon={<MessageCircle className="h-4 w-4" />}>Связать с Telegram-ботом</Button>
        <Button size="sm" variant="ghost" leftIcon={<BadgeCheck className="h-4 w-4" />}>Запрос на VIP-статус банка</Button>
        <Button size="sm" variant="ghost" leftIcon={<ExternalLink className="h-4 w-4" />}>Полная карточка</Button>
      </div>
    </Card>
  );
}

function IntegrationRow({ label, status, note }: { label: string; status: 'ok' | 'vip'; note: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <div className={cn('h-1.5 w-1.5 rounded-full', status === 'vip' ? 'bg-gold' : 'bg-success')} />
      <span className="text-ink font-medium text-[13px]">{label}</span>
      <span className="text-ink-muted text-[12px] flex-1 truncate">· {note}</span>
      {status === 'ok' ? <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0" /> : <BadgeCheck className="h-3.5 w-3.5 text-gold shrink-0" />}
    </div>
  );
}

function fmtBln(bln: number): string {
  if (bln >= 1000) return `${(bln / 1000).toFixed(2)} трлн сум`;
  return `${bln.toLocaleString('ru')} млрд сум`;
}
