/* Chart adapter for iztro 2.5.0. Birth times are local civil times. */
(() => {
  'use strict';

  const MIN_DATE = '1901-01-01';
  const MAX_DATE = '2099-12-31';
  const BRANCHES = '子丑寅卯辰巳午未申酉戌亥';
  const STEMS = '甲乙丙丁戊己庚辛壬癸';
  const MONTHS = ['正','二','三','四','五','六','七','八','九','十','十一','十二'];
  const DAYS = ('初一 初二 初三 初四 初五 初六 初七 初八 初九 初十 ' +
    '十一 十二 十三 十四 十五 十六 十七 十八 十九 二十 ' +
    '廿一 廿二 廿三 廿四 廿五 廿六 廿七 廿八 廿九 三十').split(' ');

  function engine() {
    if (!globalThis.iztro?.astro) throw new Error('排盤核心還沒載入，請重新開啟頁面。');
    const astro = globalThis.iztro.astro;
    // Keep the chart year and annual stars on the lunar New Year boundary.
    astro.config({ yearDivide: 'normal', horoscopeDivide: 'normal', algorithm: 'default' });
    return astro;
  }

  function parseDate(value) {
    const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
    if (!match) throw new Error('請完整填寫出生年、月、日。');
    return match.slice(1).map(Number);
  }

  function solarISO(value) {
    const [year, month, day] = parseDate(value);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
      throw new Error('這個國曆日期不存在，請確認出生日期。');
    }
    const iso = date.toISOString().slice(0, 10);
    if (iso < MIN_DATE || iso > MAX_DATE) {
      throw new Error('請輸入換算後落在國曆 1901 至 2099 年的生日。');
    }
    return iso;
  }

  function lunarToSolar(date, isLeap = false) {
    const [year, month, day] = parseDate(date);
    if (year < 1900 || year > 2099 || month < 1 || month > 12 || day < 1 || day > 30) {
      throw new Error('請確認農曆生日，農曆月份為一至十二月，每月最多三十日。');
    }
    const astro = engine();
    let result;
    try {
      result = astro.byLunar(date, 0, '女', isLeap, true, 'zh-TW');
    } catch {
      throw new Error('這個農曆日期不存在，請確認閏月及當月天數。');
    }
    // The upstream converter may quietly interpret a nonexistent leap month as regular.
    const raw = result.rawDates.lunarDate;
    if (raw.isLeap !== isLeap || raw.lunarYear !== year || raw.lunarMonth !== month || raw.lunarDay !== day) {
      throw new Error('這個農曆日期不存在，請確認閏月及當月天數。');
    }
    return solarISO(result.solarDate);
  }

  function normalizeStar(star) {
    return { name: star.name, brightness: star.brightness || '', mutagen: star.mutagen || '' };
  }

  function normalizePalace(palace) {
    const base = palace.name === '僕役' ? '交友' : palace.name;
    return {
      name: base.endsWith('宮') ? base : base + '宮',
      branch: palace.earthlyBranch,
      stem: palace.heavenlyStem,
      major: palace.majorStars.map(normalizeStar),
      minor: palace.minorStars.map(normalizeStar),
      isBody: palace.isBodyPalace,
      ageRange: [...palace.decadal.range],
    };
  }

  function calculate({ date, hour, gender }) {
    const civilDate = solarISO(date);
    if (!Number.isInteger(hour) || hour < 0 || hour > 23) throw new Error('請選擇出生時辰。');
    if (gender !== '男' && gender !== '女') throw new Error('請選擇排盤使用的性別。');
    // Normalize once, before *all* calendar and star calculations. This covers
    // month/year rollover equally for major stars, soul/body palaces and four changes.
    const instant = new Date(civilDate + 'T00:00:00Z');
    if (hour === 23) instant.setUTCDate(instant.getUTCDate() + 1);
    const effectiveDate = instant.toISOString().slice(0, 10);
    const timeIndex = Math.floor((hour + 1) / 2) % 12;
    const chart = engine().bySolar(effectiveDate, timeIndex, gender, true, 'zh-TW');
    const raw = chart.rawDates.lunarDate;
    const cycle = chart.rawDates.chineseDate.yearly.join('');
    const lunar = cycle + '年' + (raw.isLeap ? '閏' : '') + MONTHS[raw.lunarMonth - 1] + '月' + DAYS[raw.lunarDay - 1];
    return {
      date: civilDate, effectiveDate, hour, hourBranch: BRANCHES[timeIndex], gender,
      lunar, lunarYear: raw.lunarYear, lunarMonth: raw.lunarMonth, lunarDay: raw.lunarDay, isLeap: raw.isLeap,
      cycle, polarity: (STEMS.indexOf(cycle[0]) % 2 === 0 ? '陽' : '陰') + gender,
      element: chart.fiveElementsClass, soul: chart.soul, body: chart.body, zodiac: chart.zodiac,
      lifeBranch: chart.earthlyBranchOfSoulPalace, bodyBranch: chart.earthlyBranchOfBodyPalace,
      palaces: chart.palaces.map(normalizePalace),
    };
  }

  globalThis.ZiweiChart = Object.freeze({ calculate, lunarToSolar, minDate: MIN_DATE, maxDate: MAX_DATE });
})();
