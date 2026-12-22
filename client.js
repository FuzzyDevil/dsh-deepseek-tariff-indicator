window.__ModuleLoader__.load({
  id: '@local/deepseek-tariff-indicator',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const NS = 'deepseekTariffIndicator';

    // DeepSeek API peak hours, expressed in UTC:
    // Monday-Friday 01:00-04:00 and 06:00-10:00, excluding Chinese public
    // holidays. China bills by Beijing time (UTC+8), so these are
    // 09:00-12:00 and 14:00-18:00 on the same calendar date in Beijing.
    const PEAK_WINDOWS = [[540, 720], [840, 1080]]; // minutes of the Beijing day

    // Official Chinese public holiday periods. Sources: State Council notice
    // for 2026 (4 Nov 2025) and for 2027 (5 Nov 2026). Weekends are off-peak
    // in any case; weekday holidays are what this list changes.
    const HOLIDAY_RANGES = [
      ['2026-01-01', '2026-01-03'],
      ['2026-02-15', '2026-02-23'],
      ['2026-04-04', '2026-04-06'],
      ['2026-05-01', '2026-05-05'],
      ['2026-06-19', '2026-06-21'],
      ['2026-09-25', '2026-09-27'],
      ['2026-10-01', '2026-10-07'],
      ['2027-01-01', '2027-01-03'],
      ['2027-02-05', '2027-02-13'],
      ['2027-04-03', '2027-04-05'],
      ['2027-05-01', '2027-05-05'],
      ['2027-06-09', '2027-06-09'],
      ['2027-09-15', '2027-09-15'],
      ['2027-10-01', '2027-10-07'],
    ];

    function expandRanges(ranges) {
      const set = new Set();
      for (const [start, end] of ranges) {
        const from = new Date(start + 'T00:00:00Z');
        const to = new Date(end + 'T00:00:00Z');
        for (let day = from; day <= to; day = new Date(day.getTime() + 86400000)) {
          set.add(day.toISOString().slice(0, 10));
        }
      }
      return set;
    }

    const HOLIDAYS = expandRanges(HOLIDAY_RANGES);

    function beijing(now) {
      const date = new Date(now + 8 * 3600 * 1000);
      return {
        key: date.toISOString().slice(0, 10),
        weekday: date.getUTCDay(),
        minutes: date.getUTCHours() * 60 + date.getUTCMinutes(),
      };
    }

    function isPeakAt(now) {
      const b = beijing(now);
      if (b.weekday === 0 || b.weekday === 6 || HOLIDAYS.has(b.key)) return false;
      return PEAK_WINDOWS.some(([start, end]) => b.minutes >= start && b.minutes < end);
    }

    function nextChange(now) {
      const current = isPeakAt(now);
      const base = new Date(beijing(now).key + 'T00:00:00Z');
      for (let offset = 0; offset <= 21; offset += 1) {
        const date = new Date(base.getTime() + offset * 86400000);
        const year = date.getUTCFullYear();
        const month = date.getUTCMonth();
        const day = date.getUTCDate();
        for (const hour of [1, 4, 6, 10]) {
          const at = Date.UTC(year, month, day, hour, 0, 0);
          if (at <= now) continue;
          if (isPeakAt(at) !== current) return at;
        }
      }
      return null;
    }

    function formatNextChange(at, now) {
      const target = new Date(at);
      const current = new Date(now);
      const sameDay = target.getFullYear() === current.getFullYear()
        && target.getMonth() === current.getMonth()
        && target.getDate() === current.getDate();
      return target.toLocaleString(undefined, sameDay
        ? { hour: '2-digit', minute: '2-digit', hour12: false }
        : { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
    }

    function formatCountdown(remainingMs, t) {
      const total = Math.max(0, Math.ceil(remainingMs / 1000));
      const days = Math.floor(total / 86400);
      const hours = Math.floor((total % 86400) / 3600);
      const minutes = Math.floor((total % 3600) / 60);
      const seconds = total % 60;
      const clock = [hours, minutes, seconds]
        .map(value => String(value).padStart(2, '0'))
        .join(':');
      return days > 0 ? `${days}${t('daysShort')} ${clock}` : clock;
    }

    const dictionaries = {
      en: {
        peak: 'Tariff: peak',
        offPeak: 'Tariff: off-peak',
        peakShort: 'Peak',
        offPeakShort: 'Off-peak',
        untilChange: 'switches in {time}',
        untilChangeShort: 'in {time}',
        daysShort: 'd',
        peakTooltip: 'Peak tariff: prices are doubled. Until {time} local time.',
        offPeakTooltip: 'Off-peak tariff: half price. Until {time} local time.',
        scheduleNote: 'Peak: Mon–Fri 09:00–12:00 and 14:00–18:00 UTC+8, except Chinese public holidays.',
      },
      ru: {
        peak: 'Тариф: пик',
        offPeak: 'Тариф: вне пика',
        peakShort: 'Пик',
        offPeakShort: 'Вне пика',
        untilChange: 'до смены {time}',
        untilChangeShort: 'до {time}',
        daysShort: ' д',
        peakTooltip: 'Пиковый тариф: цена ×2. Действует до {time} (местное время).',
        offPeakTooltip: 'Дешёвый тариф: половина цены. Действует до {time} (местное время).',
        scheduleNote: 'Пик: пн–пт 09:00–12:00 и 14:00–18:00 (UTC+8), кроме праздников Китая.',
      },
      zh: {
        peak: '费率：高峰',
        offPeak: '费率：低谷',
        peakShort: '高峰',
        offPeakShort: '低谷',
        untilChange: '距切换 {time}',
        untilChangeShort: '还有 {time}',
        daysShort: '天',
        peakTooltip: '高峰时段：价格翻倍。持续到 {time}（本地时间）。',
        offPeakTooltip: '低谷时段：五折。持续到 {time}（本地时间）。',
        scheduleNote: '高峰时段：工作日 09:00–12:00、14:00–18:00（UTC+8），中国法定节假日除外。',
      },
    };

    function TariffIndicator({ t, useMobile, useMediaQuery }) {
      const mobile = useMobile();
      const narrow = useMediaQuery('(max-width: 900px)');
      const compact = mobile || narrow;
      const [now, setNow] = React.useState(() => Date.now());

      React.useEffect(() => {
        let timer;
        const tick = () => {
          const current = Date.now();
          setNow(current);
          timer = setTimeout(tick, 1000 - (current % 1000));
        };
        tick();
        return () => clearTimeout(timer);
      }, []);

      const peak = isPeakAt(now);
      const label = compact
        ? (peak ? t('peakShort') : t('offPeakShort'))
        : (peak ? t('peak') : t('offPeak'));
      const stateColor = peak
        ? 'var(--dsw-alias-state-error-primary)'
        : 'var(--dsw-alias-state-success-primary)';
      const next = nextChange(now);
      let title = t('scheduleNote');
      if (next !== null) {
        const time = formatNextChange(next, now);
        title = (peak ? t('peakTooltip', { time }) : t('offPeakTooltip', { time })) + '\n' + title;
      }
      const countdown = next === null ? null : formatCountdown(next - now, t);
      const countdownLabel = countdown === null
        ? null
        : t(compact ? 'untilChangeShort' : 'untilChange', { time: countdown });

      return h('span', {
        role: 'status',
        'aria-label': title,
        'data-tariff-indicator': peak ? 'peak' : 'off-peak',
        title,
        style: {
          order: 2,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          flex: 'none',
          padding: '1px 8px',
          borderRadius: 'var(--dsw-radius-sm, 6px)',
          color: 'var(--dsw-alias-label-secondary)',
          fontFamily: 'inherit',
          fontSize: 'calc(var(--dsh-content-font-size-secondary, 13px) - 1px)',
          fontWeight: 400,
          fontVariantNumeric: 'tabular-nums',
          lineHeight: 'calc(20px + var(--dsh-content-font-delta-secondary, 0px))',
          whiteSpace: 'nowrap',
        },
      }, h('span', {
        'aria-hidden': true,
        style: {
          width: '8px',
          height: '8px',
          flex: 'none',
          borderRadius: '50%',
          background: stateColor,
        },
      }), label, countdownLabel === null
        ? null
        : h('span', { 'aria-hidden': true }, ` · ${countdownLabel}`));
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, dictionaries), 'tariff indicator: dictionaries');
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'deepseek-tariff',
          order: 10,
          locale: NS,
        }, TariffIndicator));
      },
    };
  },
});
