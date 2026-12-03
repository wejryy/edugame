(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.EduGameLogic = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const BASES = {
    2: {
      base: 2,
      code: 'BIN',
      name: 'Dvojková (binární)',
      shortName: 'Dvojková',
      genitiveName: 'dvojkové',
      digits: '01',
      regex: /^[01]+$/,
      accent: 'bin',
    },
    8: {
      base: 8,
      code: 'OCT',
      name: 'Osmičková (oktalová)',
      shortName: 'Osmičková',
      genitiveName: 'osmičkové',
      digits: '01234567',
      regex: /^[0-7]+$/,
      accent: 'oct',
    },
    10: {
      base: 10,
      code: 'DEC',
      name: 'Desítková (decimální)',
      shortName: 'Desítková',
      genitiveName: 'desítkové',
      digits: '0123456789',
      regex: /^[0-9]+$/,
      accent: 'dec',
    },
    16: {
      base: 16,
      code: 'HEX',
      name: 'Šestnáctková (hexadecimální)',
      shortName: 'Šestnáctková',
      genitiveName: 'šestnáctkové',
      digits: '0123456789ABCDEF',
      regex: /^[0-9A-F]+$/,
      accent: 'hex',
    },
  };

  const CAMPAIGN_LEVELS = [
    {
      id: 1,
      chapter: 'Základy bitů',
      title: 'První bity',
      subtitle: 'BIN → DEC (0–15)',
      description: 'Nauč se číst 4bitová binární čísla pomocí vah 8, 4, 2, 1.',
      tip: 'Každá pozice zprava má dvojnásobnou váhu: 1, 2, 4, 8. Stačí sečíst hodnoty tam, kde svítí jednička.',
      pairs: [[2, 10]],
      minVal: 1,
      maxVal: 15,
      questionCount: 8,
      speedBonusSec: 18,
    },
    {
      id: 2,
      chapter: 'Základy bitů',
      title: 'Zpátky do bináru',
      subtitle: 'DEC → BIN (0–31)',
      description: 'Převáděj desítková čísla do dvojkové soustavy.',
      tip: 'Hledej největší mocninu dvojky (16, 8, 4, 2, 1), která se do čísla vejde, odečti ji a pokračuj se zbytkem.',
      pairs: [[10, 2]],
      minVal: 1,
      maxVal: 31,
      questionCount: 8,
      speedBonusSec: 20,
    },
    {
      id: 3,
      chapter: 'Skupinové triky',
      title: 'Osmičkový trik',
      subtitle: 'BIN ↔ OCT',
      description: 'Seskupuj bity po trojicích a převáděj mezi dvojkovou a osmičkovou soustavou.',
      tip: '1 osmičková cifra = přesně 3 bity (váhy 4, 2, 1). Rozděl binární číslo zprava po trojicích!',
      pairs: [
        [2, 8],
        [8, 2],
      ],
      minVal: 4,
      maxVal: 63,
      questionCount: 8,
      speedBonusSec: 20,
    },
    {
      id: 4,
      chapter: 'Skupinové triky',
      title: 'Šestnáctkový svět',
      subtitle: 'BIN ↔ HEX',
      description: 'Čtveřice bitů (nibble) a písmena A až F v praxi.',
      tip: '1 hexadecimální cifra = přesně 4 bity (0–15). A=10, B=11, C=12, D=13, E=14, F=15.',
      pairs: [
        [2, 16],
        [16, 2],
      ],
      minVal: 8,
      maxVal: 255,
      questionCount: 8,
      speedBonusSec: 22,
    },
    {
      id: 5,
      chapter: 'Klasické převody',
      title: 'Desítková vs. Hexa',
      subtitle: 'DEC ↔ HEX (0–255)',
      description: 'Převody celého bajtu mezi desítkovou a šestnáctkovou soustavou.',
      tip: 'DEC → HEX: vyděl číslo 16. Výsledek dělení je první cifra, zbytek je druhá cifra (např. 42 = 2·16 + 10 = 2A).',
      pairs: [
        [10, 16],
        [16, 10],
      ],
      minVal: 10,
      maxVal: 255,
      questionCount: 8,
      speedBonusSec: 25,
    },
    {
      id: 6,
      chapter: 'Klasické převody',
      title: 'Osm a deset',
      subtitle: 'DEC ↔ OCT',
      description: 'Dělení osmi a mocniny osmičky (1, 8, 64).',
      tip: 'OCT → DEC: násob cifry zprava mocninami osmičky (1, 8, 64). DEC → OCT: děl osmi a čti zbytky od konce.',
      pairs: [
        [10, 8],
        [8, 10],
      ],
      minVal: 8,
      maxVal: 127,
      questionCount: 8,
      speedBonusSec: 25,
    },
    {
      id: 7,
      chapter: 'Mistrovská výzva',
      title: 'Křížová palba',
      subtitle: 'OCT ↔ HEX',
      description: 'Přímý souboj osmičkové a šestnáctkové soustavy.',
      tip: 'Nepřeváděj přes desítkovou! Rozepiš číslo do dvojkové soustavy (po 3 nebo 4 bitech) a pak ho znovu seskup.',
      pairs: [
        [8, 16],
        [16, 8],
      ],
      minVal: 12,
      maxVal: 255,
      questionCount: 8,
      speedBonusSec: 28,
    },
    {
      id: 8,
      chapter: 'Mistrovská výzva',
      title: 'Mistr bajtů',
      subtitle: 'Všechny soustavy (Mix)',
      description: 'Finální zkouška přes všechny čtyři číselné soustavy.',
      tip: 'Dvojková soustava je tvůj nejlepší prostředník. Zachovej klid a kontroluj si váhy bitů.',
      pairs: [
        [2, 10],
        [10, 2],
        [2, 8],
        [8, 2],
        [2, 16],
        [16, 2],
        [10, 16],
        [16, 10],
        [10, 8],
        [8, 10],
        [8, 16],
        [16, 8],
      ],
      minVal: 16,
      maxVal: 255,
      questionCount: 10,
      speedBonusSec: 26,
    },
  ];

  const ARCADE_PRESETS = {
    beginner: {
      id: 'beginner',
      label: 'Začátečník',
      description: 'Menší čísla (0–31), hlavně BIN ↔ DEC / OCT / HEX.',
      minVal: 1,
      maxVal: 31,
      timeLimitSec: 22,
      pairs: [
        [2, 10],
        [10, 2],
        [2, 8],
        [8, 2],
        [2, 16],
        [16, 2],
      ],
    },
    advanced: {
      id: 'advanced',
      label: 'Pokročilý',
      description: 'Celý bajt (0–255), všechny běžné převody.',
      minVal: 8,
      maxVal: 255,
      timeLimitSec: 20,
      pairs: [
        [2, 10],
        [10, 2],
        [2, 8],
        [8, 2],
        [2, 16],
        [16, 2],
        [10, 16],
        [16, 10],
        [10, 8],
        [8, 10],
      ],
    },
    master: {
      id: 'master',
      label: 'Mistr',
      description: 'Větší čísla (16–511) včetně přímých převodů OCT ↔ HEX.',
      minVal: 16,
      maxVal: 511,
      timeLimitSec: 17,
      pairs: [
        [2, 10],
        [10, 2],
        [2, 8],
        [8, 2],
        [2, 16],
        [16, 2],
        [10, 16],
        [16, 10],
        [10, 8],
        [8, 10],
        [8, 16],
        [16, 8],
      ],
    },
  };

  function formatInBase(value, base) {
    if (!Number.isInteger(value) || value < 0) {
      throw new Error('Value must be a non-negative integer');
    }
    if (!BASES[base]) {
      throw new Error('Unsupported base: ' + base);
    }
    return value.toString(base).toUpperCase();
  }

  function padLeft(str, width, ch) {
    const fill = ch || '0';
    let out = String(str);
    while (out.length < width) {
      out = fill + out;
    }
    return out;
  }

  function groupBitsFromRight(binStr, groupSize) {
    const clean = String(binStr);
    const rem = clean.length % groupSize;
    const padded = rem === 0 ? clean : padLeft(clean, clean.length + (groupSize - rem), '0');
    const groups = [];
    for (let i = 0; i < padded.length; i += groupSize) {
      groups.push(padded.slice(i, i + groupSize));
    }
    return groups;
  }

  function formatPromptDisplay(value, fromBase) {
    const raw = formatInBase(value, fromBase);
    if (fromBase === 2) {
      // Group binary visually by 4 bits from the right without adding confusing extra bits unless needed
      const groups = [];
      for (let i = raw.length; i > 0; i -= 4) {
        const start = Math.max(0, i - 4);
        groups.unshift(raw.slice(start, i));
      }
      return groups.join(' ');
    }
    return raw;
  }

  function normalizeInput(rawInput) {
    return String(rawInput || '')
      .trim()
      .replace(/[\s_]+/g, '')
      .toUpperCase();
  }

  function validateAnswer(rawInput, expectedValue, targetBase) {
    const baseInfo = BASES[targetBase];
    if (!baseInfo) {
      return { validFormat: false, isCorrect: false, normalized: '', error: 'Neznámá soustava.' };
    }
    const normalized = normalizeInput(rawInput);
    if (!normalized) {
      return { validFormat: false, isCorrect: false, normalized: '', error: 'Zadej prosím odpověď.' };
    }
    if (!baseInfo.regex.test(normalized)) {
      return {
        validFormat: false,
        isCorrect: false,
        normalized,
        error: `Do ${baseInfo.genitiveName} soustavy patří jen znaky: ${baseInfo.digits}`,
      };
    }
    const parsed = parseInt(normalized, targetBase);
    return {
      validFormat: true,
      isCorrect: parsed === expectedValue,
      parsedValue: parsed,
      normalized,
      expectedFormatted: formatInBase(expectedValue, targetBase),
    };
  }

  function generateQuestion(config, recentValues) {
    const pairs = config.pairs;
    if (!pairs || pairs.length === 0) {
      throw new Error('Config must contain at least one conversion pair');
    }
    const recentSet = new Set(recentValues || []);
    const pair = pairs[Math.floor(Math.random() * pairs.length)];
    const min = config.minVal;
    const max = config.maxVal;
    let value = min;
    const span = max - min + 1;
    for (let attempt = 0; attempt < 25; attempt++) {
      const candidate = min + Math.floor(Math.random() * span);
      value = candidate;
      if (!recentSet.has(candidate) || span <= recentSet.size) {
        break;
      }
    }
    const fromBase = pair[0];
    const toBase = pair[1];
    return {
      value,
      fromBase,
      toBase,
      promptRaw: formatInBase(value, fromBase),
      promptDisplay: formatPromptDisplay(value, fromBase),
      expectedRaw: formatInBase(value, toBase),
    };
  }

  function buildBitWeightsBreakdown(value) {
    const bin = formatInBase(value, 2);
    const len = Math.max(4, bin.length);
    const padded = padLeft(bin, len, '0');
    const items = [];
    for (let i = 0; i < padded.length; i++) {
      const bit = Number(padded[i]);
      const power = padded.length - 1 - i;
      const weight = Math.pow(2, power);
      items.push({ bit, weight, power });
    }
    return items;
  }

  function buildDivisionSteps(value, base) {
    if (value === 0) {
      return [{ dividend: 0, divisor: base, quotient: 0, remainder: 0, remainderDigit: '0' }];
    }
    const steps = [];
    let current = value;
    while (current > 0) {
      const quotient = Math.floor(current / base);
      const remainder = current % base;
      steps.push({
        dividend: current,
        divisor: base,
        quotient,
        remainder,
        remainderDigit: remainder.toString(base).toUpperCase(),
      });
      current = quotient;
    }
    return steps;
  }

  function buildPositionalSteps(value, base) {
    const str = formatInBase(value, base);
    const terms = [];
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      const digitVal = parseInt(ch, base);
      const power = str.length - 1 - i;
      const weight = Math.pow(base, power);
      terms.push({
        digit: ch,
        digitVal,
        power,
        weight,
        product: digitVal * weight,
      });
    }
    return terms;
  }

  function buildMethodGuide(fromBase, toBase) {
    if (fromBase === 2 && toBase === 10) {
      return {
        title: 'Postup: Dvojková → Desítková',
        steps: [
          'Pozicím zprava přiřaď váhy mocnin dvojky: 1, 2, 4, 8, 16, 32, 64, 128…',
          'Podívej se, na kterých pozicích je jednička (1), a jejich váhy sečti.',
          'Pozice s nulou (0) do součtu nepřičítej.',
        ],
      };
    }

    if (fromBase === 10 && toBase === 2) {
      return {
        title: 'Postup: Desítková → Dvojková',
        steps: [
          'Najdi největší mocninu dvojky (128, 64, 32, 16, 8, 4, 2, 1), která se do čísla vejde. Na její místo napiš 1 a odečti ji.',
          'Se zbytkem postupuj po dalších menších mocninách zleva doprava: vejde-li se, napiš 1 a odečti ji; jinak napiš 0.',
          'Alternativně: děl číslo opakovaně dvěma a výsledné zbytky (0 nebo 1) přečti od posledního k prvnímu.',
        ],
      };
    }

    if (fromBase === 2 && toBase === 8) {
      return {
        title: 'Postup: Dvojková → Osmičková',
        steps: [
          'Rozděl binární číslo zprava do skupin po 3 bitech. Pokud na konci vlevo bity chybí, doplň před ně nuly.',
          'Každou trojici bitů převeď samostatně pomocí vah 4 – 2 – 1 na jednu osmičkovou cifru (0 až 7).',
          'Získané cifry zapiš vedle sebe ve stejném pořadí.',
        ],
      };
    }

    if (fromBase === 8 && toBase === 2) {
      return {
        title: 'Postup: Osmičková → Dvojková',
        steps: [
          'Vezmi každou osmičkovou cifru zvlášť a rozepiš ji přesně na 3 bity (váhy 4 – 2 – 1).',
          'Například: 5 = 4 + 1 → 101, 2 = 010 (nezapomeň na nuly uvnitř čísla).',
          'Všechny trojice spoj za sebou (případné úvodní nuly úplně vlevo můžeš vynechat).',
        ],
      };
    }

    if (fromBase === 2 && toBase === 16) {
      return {
        title: 'Postup: Dvojková → Šestnáctková',
        steps: [
          'Rozděl binární číslo zprava do skupin po 4 bitech. Chybějící bity úplně vlevo doplň nulami.',
          'Každou čtveřici převeď pomocí vah 8 – 4 – 2 – 1 na hodnotu 0 až 15.',
          'Hodnoty 10–15 zapiš písmeny: 10=A, 11=B, 12=C, 13=D, 14=E, 15=F.',
        ],
      };
    }

    if (fromBase === 16 && toBase === 2) {
      return {
        title: 'Postup: Šestnáctková → Dvojková',
        steps: [
          'Písmena si nejprve přelož na čísla (A=10, B=11, C=12, D=13, E=14, F=15).',
          'Každou cifru rozepiš samostatně přesně na 4 bity pomocí vah 8 – 4 – 2 – 1.',
          'Všechny čtveřice spoj za sebou (úvodní nuly úplně vlevo můžeš vynechat).',
        ],
      };
    }

    if ((fromBase === 8 && toBase === 16) || (fromBase === 16 && toBase === 8)) {
      const fromSize = fromBase === 8 ? 3 : 4;
      const toSize = toBase === 8 ? 3 : 4;
      return {
        title: `Postup: ${BASES[fromBase].shortName} → ${BASES[toBase].shortName}`,
        steps: [
          `Nepřeváděj přes desítkovou! Nejprve každou cifru rozepiš do dvojkové soustavy (${fromSize} bity na cifru).`,
          `Výsledné bity rozděl zprava do nových skupin po ${toSize} bitech (vlevo případně doplň nuly).`,
          `Každou novou skupinu převeď na výslednou cifru (${toBase === 16 ? '0–9, A–F' : '0–7'}).`,
        ],
      };
    }

    if (fromBase === 10 && (toBase === 8 || toBase === 16)) {
      return {
        title: `Postup: Desítková → ${BASES[toBase].shortName}`,
        steps: [
          `Vyděl číslo celočíselně základem ${toBase} a zapiš si podíl i zbytek po dělení.`,
          `Podíl znovu děl číslem ${toBase}, dokud nedostaneš podíl 0.${toBase === 16 ? ' Zbytky 10–15 přepiš na A–F.' : ''}`,
          'Výsledek poskládej ze zbytků od posledního (nejnovějšího) směrem k prvnímu.',
        ],
      };
    }

    if ((fromBase === 8 || fromBase === 16) && toBase === 10) {
      return {
        title: `Postup: ${BASES[fromBase].shortName} → Desítková`,
        steps: [
          `Pozice zprava mají váhy mocnin základu ${fromBase} (${fromBase === 8 ? '1, 8, 64, 512…' : '1, 16, 256…'}).`,
          `Každou cifru${fromBase === 16 ? ' (A=10 až F=15)' : ''} vynásob váhou její pozice.`,
          'Všechny výsledky nakonec sečti dohromady.',
        ],
      };
    }

    return {
      title: 'Postup převodu',
      steps: ['Převeď zadané číslo do cílové soustavy pomocí vah nebo dělení základem.'],
    };
  }

  function buildExplanation(value, fromBase, toBase) {
    const fromStr = formatInBase(value, fromBase);
    const toStr = formatInBase(value, toBase);
    const steps = [];
    let formula = '';

    if (fromBase === 2 && toBase === 10) {
      const bits = buildBitWeightsBreakdown(value);
      const active = bits.filter((b) => b.bit === 1).map((b) => b.weight);
      steps.push('Pozice s jedničkou mají zprava váhy: ' + (active.length > 0 ? active.join(', ') : 'žádná (hodnota je 0)') + '.');
      steps.push('Tyto váhy jednoduše sečteme a dostaneme desítkový výsledek.');
      formula = active.length > 0 ? `${active.join(' + ')} = ${toStr}` : '0 = 0';
    } else if (fromBase === 10 && toBase === 2) {
      const bits = buildBitWeightsBreakdown(value);
      const active = bits.filter((b) => b.bit === 1).map((b) => b.weight);
      steps.push(`Číslo ${value} rozložíme na součet mocnin dvojky (${active.length > 0 ? active.join(' + ') : '0'}).`);
      steps.push('Na pozice použitých mocnin napíšeme 1, na ostatní 0.');
      formula = active.length > 0 ? `${value} = ${active.join(' + ')} → ${toStr}₂` : '0 = 0₂';
    } else if (fromBase === 2 && (toBase === 8 || toBase === 16)) {
      const size = toBase === 8 ? 3 : 4;
      const groups = groupBitsFromRight(fromStr, size);
      const mapped = groups.map((g) => `${g} → ${parseInt(g, 2).toString(toBase).toUpperCase()}`);
      steps.push(`Rozdělíme binární číslo zprava po ${size} bitech (vlevo doplníme nuly): ${groups.join(' | ')}.`);
      steps.push(`Každou skupinu zvlášť převedeme na cifru: ${mapped.join(', ')}.`);
      formula = `${fromStr}₂ = ${toStr} (${BASES[toBase].code})`;
    } else if ((fromBase === 8 || fromBase === 16) && toBase === 2) {
      const size = fromBase === 8 ? 3 : 4;
      const mapped = fromStr.split('').map((ch) => {
        const val = parseInt(ch, fromBase);
        return `${ch} → ${padLeft(val.toString(2), size, '0')}`;
      });
      steps.push(`Každou cifru rozepíšeme zvlášť na ${size} bity: ${mapped.join(', ')}.`);
      steps.push('Spojíme je za sebou (případné úvodní nuly vlevo můžeme škrtnout).');
      formula = `${fromStr} (${BASES[fromBase].code}) = ${toStr}₂`;
    } else if ((fromBase === 8 && toBase === 16) || (fromBase === 16 && toBase === 8)) {
      const bin = formatInBase(value, 2);
      const fromSize = fromBase === 8 ? 3 : 4;
      const toSize = toBase === 8 ? 3 : 4;
      const groups = groupBitsFromRight(bin, toSize);
      const mapped = groups.map((g) => `${g} → ${parseInt(g, 2).toString(toBase).toUpperCase()}`);
      steps.push(`1. Každou cifru převedeme na ${fromSize} bity: dostaneme ${bin}₂.`);
      steps.push(`2. Bity rozdělíme zprava po ${toSize} a převedeme: ${mapped.join(', ')}.`);
      formula = `${fromStr} (${BASES[fromBase].code}) → ${bin}₂ → ${toStr} (${BASES[toBase].code})`;
    } else if (fromBase === 10 && (toBase === 8 || toBase === 16)) {
      const divSteps = buildDivisionSteps(value, toBase);
      steps.push(`Číslo ${value} dělíme opakovaně ${toBase} a zbytky čteme od posledního nahoru:`);
      divSteps.forEach((s) => {
        steps.push(`${s.dividend} : ${s.divisor} = ${s.quotient}, zbytek ${s.remainder}${s.remainder >= 10 ? ` (písmeno ${s.remainderDigit})` : ''}`);
      });
      formula = `${value}₁₀ = ${toStr} (${BASES[toBase].code})`;
    } else if ((fromBase === 8 || fromBase === 16) && toBase === 10) {
      const terms = buildPositionalSteps(value, fromBase);
      steps.push(`Každou cifru zprava vynásobíme příslušnou mocninou ${fromBase} a vše sečteme:`);
      formula = terms.map((t) => `${t.digitVal}·${t.weight}`).join(' + ') + ` = ${toStr}₁₀`;
    }

    return {
      fromStr,
      toStr,
      steps,
      formula,
    };
  }

  function buildHint(value, fromBase, toBase) {
    const fromStr = formatInBase(value, fromBase);
    const toStr = formatInBase(value, toBase);

    if (fromBase === 2 && toBase === 10) {
      const bits = buildBitWeightsBreakdown(value);
      const weightsLine = bits.map((b) => `${b.bit ? '[' + b.weight + ']' : b.weight}`).join('  ');
      return {
        title: 'Nápověda: Váhy bitů',
        text: 'Sečti čísla v hranatých závorkách (tam, kde je bit 1).',
        detail: weightsLine,
      };
    }

    if (fromBase === 10 && toBase === 2) {
      const bits = buildBitWeightsBreakdown(value);
      const maxWeight = bits[0].weight;
      return {
        title: 'Nápověda: Největší mocnina dvojky',
        text: `Číslo ${value} potřebuje ${toStr.length} ${toStr.length === 1 ? 'bit' : toStr.length < 5 ? 'bity' : 'bitů'}. Začni odečtením váhy ${maxWeight}.`,
        detail: `Váhy: ${bits.map((b) => b.weight).join(' | ')}`,
      };
    }

    if (fromBase === 2 && (toBase === 8 || toBase === 16)) {
      const size = toBase === 8 ? 3 : 4;
      const groups = groupBitsFromRight(fromStr, size);
      return {
        title: `Nápověda: Rozdělení po ${size} bitech`,
        text: `Rozděl číslo zprava na ${groups.length} ${groups.length === 1 ? 'skupinu' : groups.length < 5 ? 'skupiny' : 'skupin'} a každou převeď samostatně.`,
        detail: groups.join('  |  '),
      };
    }

    if ((fromBase === 8 || fromBase === 16) && toBase === 2) {
      const size = fromBase === 8 ? 3 : 4;
      return {
        title: `Nápověda: ${size} bity na každou cifru`,
        text: `Přepiš postupně jednotlivé cifry (${fromStr.split('').join(', ')}) jako ${size}bitová čísla.`,
        detail: `Počet výsledných skupin: ${fromStr.length} × ${size} bitů (úvodní nuly pak můžeš vynechat).`,
      };
    }

    if ((fromBase === 8 && toBase === 16) || (fromBase === 16 && toBase === 8)) {
      const bin = formatInBase(value, 2);
      return {
        title: 'Nápověda: Přechod přes dvojkovou',
        text: `Mezivýsledek ve dvojkové soustavě je ${bin}₂.`,
        detail: `Teď už jen seskup bity zprava po ${toBase === 8 ? 3 : 4} bitech.`,
      };
    }

    if (fromBase === 10 && (toBase === 8 || toBase === 16)) {
      const q = Math.floor(value / toBase);
      const r = value % toBase;
      return {
        title: `Nápověda: Dělení číslem ${toBase}`,
        text: `První krok: ${value} : ${toBase} = ${q} (zbytek ${r} → poslední cifra je ${r.toString(toBase).toUpperCase()}).`,
        detail: `Pokračuj dělením čísla ${q}, dokud nedostaneš 0.`,
      };
    }

    if ((fromBase === 8 || fromBase === 16) && toBase === 10) {
      const terms = buildPositionalSteps(value, fromBase);
      return {
        title: `Nápověda: Mocniny základu ${fromBase}`,
        text: 'Vynásob každou cifru její váhou a sečti.',
        detail: terms.map((t) => `${t.digit}×${t.weight}`).join(' + '),
      };
    }

    return {
      title: 'Nápověda',
      text: `Výsledek má ${toStr.length} znaky/znaků.`,
      detail: `První cifra výsledku je ${toStr[0]}.`,
    };
  }

  function isLessonPassed(correctCount, totalCount) {
    return totalCount > 0 && correctCount / totalCount >= 0.6;
  }

  return {
    BASES,
    CAMPAIGN_LEVELS,
    ARCADE_PRESETS,
    formatInBase,
    formatPromptDisplay,
    groupBitsFromRight,
    normalizeInput,
    validateAnswer,
    generateQuestion,
    buildBitWeightsBreakdown,
    buildMethodGuide,
    buildExplanation,
    buildHint,
    isLessonPassed,
  };
});
