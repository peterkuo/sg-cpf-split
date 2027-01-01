'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "sg-cpf-split",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "SG",
    "jurisdiction": "SG",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Central Provident Fund Board (CPF)",
    "officialUrl": "https://www.cpf.gov.sg/employer/employer-obligations/how-much-cpf-contributions-to-pay",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Singapore",
    "sources": [
      "Central Provident Fund Act 1953 — CPF Contribution Rates from 1 January 2026 (SC & 3rd+ Year SPR)",
      "CPF Ordinary Wage (OW) Ceiling Increase to S$8,000 Effective 1 January 2026 (up from S$7,400 in 2025)",
      "CPF Allocation Rates (OA/SA/MA/RA) & Jan 2025 SA closure at age 55"
    ],
    "exclusions": [
      "1st-year and 2nd-year Singapore Permanent Resident (SPR) graduated contribution rates are excluded"
    ],
    "assumptions": [
      "Singapore Citizen or 3rd-year+ SPR private-sector employee; total CPF rounded HALF_UP to nearest SGD, employee share floored, employer = total - employee; MA then SA/RA rounded HALF_UP to nearest cent, remainder to OA"
    ]
  },
  "ruleSets": [
    {
      "id": "sg-cpf-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "sg2025"
    },
    {
      "id": "sg-cpf-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "sg2026"
    }
  ],
  "format": {
    "currency": "SGD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "year",
      "type": "enum",
      "options": [
        "2026",
        "2025"
      ],
      "default": "2026",
      "privacy": "public",
      "required": true
    },
    {
      "id": "ageBand",
      "type": "enum",
      "options": [
        "le35",
        "36to45",
        "46to50",
        "51to55",
        "56to60",
        "61to65",
        "66to70",
        "gt70"
      ],
      "default": "le35",
      "privacy": "public",
      "required": true
    },
    {
      "id": "monthlyOW",
      "type": "integer",
      "min": "0",
      "max": "50000",
      "default": "7500",
      "allowGrouping": true,
      "privacy": "private",
      "required": true,
      "slider": true
    },
    {
      "id": "annualBonus",
      "type": "integer",
      "min": "0",
      "max": "300000",
      "default": "15000",
      "allowGrouping": true,
      "privacy": "private",
      "required": true,
      "slider": true
    },
    {
      "id": "frsMet",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    }
  ],
  "params": {
    "sg2026": {
      "annualCeiling": "102000",
      "owCeiling2026": "8000",
      "owCeiling2025": "7400",
      "maxMonthlyOw": "50000",
      "maxAnnualBonus": "300000",
      "lowThreshold50": "50",
      "lowThreshold500": "500",
      "lowThreshold750": "750",
      "tables2026": {
        "le35": {
          "eeMilli": "200",
          "erMilli": "170",
          "totalMilli": "370",
          "eePhaseMilli": "600",
          "oaBps": "6217",
          "saBps": "1621",
          "maBps": "2162",
          "isRa": false
        },
        "36to45": {
          "eeMilli": "200",
          "erMilli": "170",
          "totalMilli": "370",
          "eePhaseMilli": "600",
          "oaBps": "5677",
          "saBps": "1891",
          "maBps": "2432",
          "isRa": false
        },
        "46to50": {
          "eeMilli": "200",
          "erMilli": "170",
          "totalMilli": "370",
          "eePhaseMilli": "600",
          "oaBps": "5136",
          "saBps": "2162",
          "maBps": "2702",
          "isRa": false
        },
        "51to55": {
          "eeMilli": "200",
          "erMilli": "170",
          "totalMilli": "370",
          "eePhaseMilli": "600",
          "oaBps": "4055",
          "saBps": "3108",
          "maBps": "2837",
          "isRa": false
        },
        "56to60": {
          "eeMilli": "180",
          "erMilli": "160",
          "totalMilli": "340",
          "eePhaseMilli": "540",
          "oaBps": "3530",
          "saBps": "3382",
          "maBps": "3088",
          "isRa": true
        },
        "61to65": {
          "eeMilli": "125",
          "erMilli": "125",
          "totalMilli": "250",
          "eePhaseMilli": "375",
          "oaBps": "1400",
          "saBps": "4400",
          "maBps": "4200",
          "isRa": true
        },
        "66to70": {
          "eeMilli": "75",
          "erMilli": "90",
          "totalMilli": "165",
          "eePhaseMilli": "225",
          "oaBps": "607",
          "saBps": "3030",
          "maBps": "6363",
          "isRa": true
        },
        "gt70": {
          "eeMilli": "50",
          "erMilli": "75",
          "totalMilli": "125",
          "eePhaseMilli": "150",
          "oaBps": "800",
          "saBps": "800",
          "maBps": "8400",
          "isRa": true
        }
      },
      "tables2025": {
        "le35": {
          "eeMilli": "200",
          "erMilli": "170",
          "totalMilli": "370",
          "eePhaseMilli": "600",
          "oaBps": "6217",
          "saBps": "1621",
          "maBps": "2162",
          "isRa": false
        },
        "36to45": {
          "eeMilli": "200",
          "erMilli": "170",
          "totalMilli": "370",
          "eePhaseMilli": "600",
          "oaBps": "5677",
          "saBps": "1891",
          "maBps": "2432",
          "isRa": false
        },
        "46to50": {
          "eeMilli": "200",
          "erMilli": "170",
          "totalMilli": "370",
          "eePhaseMilli": "600",
          "oaBps": "5136",
          "saBps": "2162",
          "maBps": "2702",
          "isRa": false
        },
        "51to55": {
          "eeMilli": "200",
          "erMilli": "170",
          "totalMilli": "370",
          "eePhaseMilli": "600",
          "oaBps": "4055",
          "saBps": "3108",
          "maBps": "2837",
          "isRa": false
        },
        "56to60": {
          "eeMilli": "170",
          "erMilli": "155",
          "totalMilli": "325",
          "eePhaseMilli": "510",
          "oaBps": "3694",
          "saBps": "3076",
          "maBps": "3230",
          "isRa": true
        },
        "61to65": {
          "eeMilli": "115",
          "erMilli": "120",
          "totalMilli": "235",
          "eePhaseMilli": "345",
          "oaBps": "1490",
          "saBps": "4042",
          "maBps": "4468",
          "isRa": true
        },
        "66to70": {
          "eeMilli": "75",
          "erMilli": "90",
          "totalMilli": "165",
          "eePhaseMilli": "225",
          "oaBps": "607",
          "saBps": "3030",
          "maBps": "6363",
          "isRa": true
        },
        "gt70": {
          "eeMilli": "50",
          "erMilli": "75",
          "totalMilli": "125",
          "eePhaseMilli": "150",
          "oaBps": "800",
          "saBps": "800",
          "maBps": "8400",
          "isRa": true
        }
      }
    },
    "sg2025": {
      "annualCeiling": "102000",
      "owCeiling2026": "8000",
      "owCeiling2025": "7400",
      "maxMonthlyOw": "50000",
      "maxAnnualBonus": "300000",
      "lowThreshold50": "50",
      "lowThreshold500": "500",
      "lowThreshold750": "750",
      "tables2026": {
        "le35": {
          "eeMilli": "200",
          "erMilli": "170",
          "totalMilli": "370",
          "eePhaseMilli": "600",
          "oaBps": "6217",
          "saBps": "1621",
          "maBps": "2162",
          "isRa": false
        },
        "36to45": {
          "eeMilli": "200",
          "erMilli": "170",
          "totalMilli": "370",
          "eePhaseMilli": "600",
          "oaBps": "5677",
          "saBps": "1891",
          "maBps": "2432",
          "isRa": false
        },
        "46to50": {
          "eeMilli": "200",
          "erMilli": "170",
          "totalMilli": "370",
          "eePhaseMilli": "600",
          "oaBps": "5136",
          "saBps": "2162",
          "maBps": "2702",
          "isRa": false
        },
        "51to55": {
          "eeMilli": "200",
          "erMilli": "170",
          "totalMilli": "370",
          "eePhaseMilli": "600",
          "oaBps": "4055",
          "saBps": "3108",
          "maBps": "2837",
          "isRa": false
        },
        "56to60": {
          "eeMilli": "180",
          "erMilli": "160",
          "totalMilli": "340",
          "eePhaseMilli": "540",
          "oaBps": "3530",
          "saBps": "3382",
          "maBps": "3088",
          "isRa": true
        },
        "61to65": {
          "eeMilli": "125",
          "erMilli": "125",
          "totalMilli": "250",
          "eePhaseMilli": "375",
          "oaBps": "1400",
          "saBps": "4400",
          "maBps": "4200",
          "isRa": true
        },
        "66to70": {
          "eeMilli": "75",
          "erMilli": "90",
          "totalMilli": "165",
          "eePhaseMilli": "225",
          "oaBps": "607",
          "saBps": "3030",
          "maBps": "6363",
          "isRa": true
        },
        "gt70": {
          "eeMilli": "50",
          "erMilli": "75",
          "totalMilli": "125",
          "eePhaseMilli": "150",
          "oaBps": "800",
          "saBps": "800",
          "maBps": "8400",
          "isRa": true
        }
      },
      "tables2025": {
        "le35": {
          "eeMilli": "200",
          "erMilli": "170",
          "totalMilli": "370",
          "eePhaseMilli": "600",
          "oaBps": "6217",
          "saBps": "1621",
          "maBps": "2162",
          "isRa": false
        },
        "36to45": {
          "eeMilli": "200",
          "erMilli": "170",
          "totalMilli": "370",
          "eePhaseMilli": "600",
          "oaBps": "5677",
          "saBps": "1891",
          "maBps": "2432",
          "isRa": false
        },
        "46to50": {
          "eeMilli": "200",
          "erMilli": "170",
          "totalMilli": "370",
          "eePhaseMilli": "600",
          "oaBps": "5136",
          "saBps": "2162",
          "maBps": "2702",
          "isRa": false
        },
        "51to55": {
          "eeMilli": "200",
          "erMilli": "170",
          "totalMilli": "370",
          "eePhaseMilli": "600",
          "oaBps": "4055",
          "saBps": "3108",
          "maBps": "2837",
          "isRa": false
        },
        "56to60": {
          "eeMilli": "170",
          "erMilli": "155",
          "totalMilli": "325",
          "eePhaseMilli": "510",
          "oaBps": "3694",
          "saBps": "3076",
          "maBps": "3230",
          "isRa": true
        },
        "61to65": {
          "eeMilli": "115",
          "erMilli": "120",
          "totalMilli": "235",
          "eePhaseMilli": "345",
          "oaBps": "1490",
          "saBps": "4042",
          "maBps": "4468",
          "isRa": true
        },
        "66to70": {
          "eeMilli": "75",
          "erMilli": "90",
          "totalMilli": "165",
          "eePhaseMilli": "225",
          "oaBps": "607",
          "saBps": "3030",
          "maBps": "6363",
          "isRa": true
        },
        "gt70": {
          "eeMilli": "50",
          "erMilli": "75",
          "totalMilli": "125",
          "eePhaseMilli": "150",
          "oaBps": "800",
          "saBps": "800",
          "maBps": "8400",
          "isRa": true
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedOw",
      "op": "round.clamp",
      "args": [
        "$in.monthlyOW"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMonthlyOw",
      "errorField": "monthlyOW"
    },
    {
      "id": "checkedAw",
      "op": "round.clamp",
      "args": [
        "$in.annualBonus"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAnnualBonus",
      "errorField": "annualBonus"
    },
    {
      "id": "isYear2025",
      "op": "logic.eq",
      "args": [
        "$in.year",
        {
          "literal": "2025"
        }
      ]
    },
    {
      "id": "owCeiling",
      "op": "logic.if",
      "args": [
        "$n.isYear2025",
        "$p.owCeiling2025",
        "$p.owCeiling2026"
      ]
    },
    {
      "id": "r26Ee",
      "op": "lookup.exact",
      "args": [
        "$p.tables2026",
        "$in.ageBand"
      ],
      "field": "eeMilli"
    },
    {
      "id": "r25Ee",
      "op": "lookup.exact",
      "args": [
        "$p.tables2025",
        "$in.ageBand"
      ],
      "field": "eeMilli"
    },
    {
      "id": "eeMilli",
      "op": "logic.if",
      "args": [
        "$n.isYear2025",
        "$n.r25Ee",
        "$n.r26Ee"
      ]
    },
    {
      "id": "r26Er",
      "op": "lookup.exact",
      "args": [
        "$p.tables2026",
        "$in.ageBand"
      ],
      "field": "erMilli"
    },
    {
      "id": "r25Er",
      "op": "lookup.exact",
      "args": [
        "$p.tables2025",
        "$in.ageBand"
      ],
      "field": "erMilli"
    },
    {
      "id": "erMilli",
      "op": "logic.if",
      "args": [
        "$n.isYear2025",
        "$n.r25Er",
        "$n.r26Er"
      ]
    },
    {
      "id": "r26Tot",
      "op": "lookup.exact",
      "args": [
        "$p.tables2026",
        "$in.ageBand"
      ],
      "field": "totalMilli"
    },
    {
      "id": "r25Tot",
      "op": "lookup.exact",
      "args": [
        "$p.tables2025",
        "$in.ageBand"
      ],
      "field": "totalMilli"
    },
    {
      "id": "totalMilli",
      "op": "logic.if",
      "args": [
        "$n.isYear2025",
        "$n.r25Tot",
        "$n.r26Tot"
      ]
    },
    {
      "id": "r26Phase",
      "op": "lookup.exact",
      "args": [
        "$p.tables2026",
        "$in.ageBand"
      ],
      "field": "eePhaseMilli"
    },
    {
      "id": "r25Phase",
      "op": "lookup.exact",
      "args": [
        "$p.tables2025",
        "$in.ageBand"
      ],
      "field": "eePhaseMilli"
    },
    {
      "id": "eePhaseMilli",
      "op": "logic.if",
      "args": [
        "$n.isYear2025",
        "$n.r25Phase",
        "$n.r26Phase"
      ]
    },
    {
      "id": "r26Sa",
      "op": "lookup.exact",
      "args": [
        "$p.tables2026",
        "$in.ageBand"
      ],
      "field": "saBps"
    },
    {
      "id": "r25Sa",
      "op": "lookup.exact",
      "args": [
        "$p.tables2025",
        "$in.ageBand"
      ],
      "field": "saBps"
    },
    {
      "id": "saBps",
      "op": "logic.if",
      "args": [
        "$n.isYear2025",
        "$n.r25Sa",
        "$n.r26Sa"
      ]
    },
    {
      "id": "r26Ma",
      "op": "lookup.exact",
      "args": [
        "$p.tables2026",
        "$in.ageBand"
      ],
      "field": "maBps"
    },
    {
      "id": "r25Ma",
      "op": "lookup.exact",
      "args": [
        "$p.tables2025",
        "$in.ageBand"
      ],
      "field": "maBps"
    },
    {
      "id": "maBps",
      "op": "logic.if",
      "args": [
        "$n.isYear2025",
        "$n.r25Ma",
        "$n.r26Ma"
      ]
    },
    {
      "id": "r26IsRa",
      "op": "lookup.exact",
      "args": [
        "$p.tables2026",
        "$in.ageBand"
      ],
      "field": "isRa"
    },
    {
      "id": "r25IsRa",
      "op": "lookup.exact",
      "args": [
        "$p.tables2025",
        "$in.ageBand"
      ],
      "field": "isRa"
    },
    {
      "id": "isRa",
      "op": "logic.if",
      "args": [
        "$n.isYear2025",
        "$n.r25IsRa",
        "$n.r26IsRa"
      ]
    },
    {
      "id": "redirectRa",
      "op": "logic.and",
      "args": [
        "$n.isRa",
        "$in.frsMet"
      ]
    },
    {
      "id": "eligibleOW",
      "op": "math.min",
      "args": [
        "$n.checkedOw",
        "$n.owCeiling"
      ]
    },
    {
      "id": "rawExcessOW",
      "op": "math.sub",
      "args": [
        "$n.checkedOw",
        "$n.owCeiling"
      ]
    },
    {
      "id": "excessOW",
      "op": "math.max",
      "args": [
        "$n.rawExcessOW",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isLe50",
      "op": "logic.lte",
      "args": [
        "$n.eligibleOW",
        "$p.lowThreshold50"
      ]
    },
    {
      "id": "isLe500",
      "op": "logic.lte",
      "args": [
        "$n.eligibleOW",
        "$p.lowThreshold500"
      ]
    },
    {
      "id": "isLe750",
      "op": "logic.lte",
      "args": [
        "$n.eligibleOW",
        "$p.lowThreshold750"
      ]
    },
    {
      "id": "rawOwOver500",
      "op": "math.sub",
      "args": [
        "$n.eligibleOW",
        "$p.lowThreshold500"
      ]
    },
    {
      "id": "owOver500",
      "op": "math.max",
      "args": [
        "$n.rawOwOver500",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "mErOnlyTotal",
      "op": "math.mulDivRound",
      "args": [
        "$n.eligibleOW",
        "$n.erMilli",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "mPhaseEe",
      "op": "math.mulDivRound",
      "args": [
        "$n.owOver500",
        "$n.eePhaseMilli",
        {
          "int": "1000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "mPhaseTotal",
      "op": "math.add",
      "args": [
        "$n.mErOnlyTotal",
        "$n.mPhaseEe"
      ]
    },
    {
      "id": "mStdTotal",
      "op": "math.mulDivRound",
      "args": [
        "$n.eligibleOW",
        "$n.totalMilli",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "mStdEe",
      "op": "math.mulDivRound",
      "args": [
        "$n.eligibleOW",
        "$n.eeMilli",
        {
          "int": "1000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "mTotGe750",
      "op": "logic.if",
      "args": [
        "$n.isLe750",
        "$n.mPhaseTotal",
        "$n.mStdTotal"
      ]
    },
    {
      "id": "mTotGe500",
      "op": "logic.if",
      "args": [
        "$n.isLe500",
        "$n.mErOnlyTotal",
        "$n.mTotGe750"
      ]
    },
    {
      "id": "monthlyTotalCpf",
      "op": "logic.if",
      "args": [
        "$n.isLe50",
        {
          "int": "0"
        },
        "$n.mTotGe500"
      ]
    },
    {
      "id": "mEeGe750",
      "op": "logic.if",
      "args": [
        "$n.isLe750",
        "$n.mPhaseEe",
        "$n.mStdEe"
      ]
    },
    {
      "id": "monthlyEmployeeCpf",
      "op": "logic.if",
      "args": [
        "$n.isLe500",
        {
          "int": "0"
        },
        "$n.mEeGe750"
      ]
    },
    {
      "id": "mErRaw",
      "op": "math.sub",
      "args": [
        "$n.monthlyTotalCpf",
        "$n.monthlyEmployeeCpf"
      ]
    },
    {
      "id": "monthlyEmployerCpf",
      "op": "math.max",
      "args": [
        "$n.mErRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "takeHomeRaw",
      "op": "math.sub",
      "args": [
        "$n.checkedOw",
        "$n.monthlyEmployeeCpf"
      ]
    },
    {
      "id": "takeHomeMonthly",
      "op": "math.max",
      "args": [
        "$n.takeHomeRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "monthlyMaCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.monthlyTotalCpf",
        "$n.maBps",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "mSaBaseCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.monthlyTotalCpf",
        "$n.saBps",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlySaRaCents",
      "op": "logic.if",
      "args": [
        "$n.redirectRa",
        {
          "int": "0"
        },
        "$n.mSaBaseCents"
      ]
    },
    {
      "id": "monthlyRaRedirectedCents",
      "op": "logic.if",
      "args": [
        "$n.redirectRa",
        "$n.mSaBaseCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "mTotalCents",
      "op": "math.mul",
      "args": [
        "$n.monthlyTotalCpf",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "mOaAfterMa",
      "op": "math.sub",
      "args": [
        "$n.mTotalCents",
        "$n.monthlyMaCents"
      ]
    },
    {
      "id": "mOaRaw",
      "op": "math.sub",
      "args": [
        "$n.mOaAfterMa",
        "$n.monthlySaRaCents"
      ]
    },
    {
      "id": "monthlyOaCents",
      "op": "math.max",
      "args": [
        "$n.mOaRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "annualOwRaw",
      "op": "math.mul",
      "args": [
        "$n.checkedOw",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "annualGross",
      "op": "math.add",
      "args": [
        "$n.annualOwRaw",
        "$n.checkedAw"
      ]
    },
    {
      "id": "annualEligibleOW",
      "op": "math.mul",
      "args": [
        "$n.eligibleOW",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "awCeilingRaw",
      "op": "math.sub",
      "args": [
        "$p.annualCeiling",
        "$n.annualEligibleOW"
      ]
    },
    {
      "id": "awCeiling",
      "op": "math.max",
      "args": [
        "$n.awCeilingRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "eligibleAW",
      "op": "math.min",
      "args": [
        "$n.checkedAw",
        "$n.awCeiling"
      ]
    },
    {
      "id": "excessAWRaw",
      "op": "math.sub",
      "args": [
        "$n.checkedAw",
        "$n.awCeiling"
      ]
    },
    {
      "id": "excessAW",
      "op": "math.max",
      "args": [
        "$n.excessAWRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "annualExcessOW",
      "op": "math.mul",
      "args": [
        "$n.excessOW",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "annualExemptWage",
      "op": "math.add",
      "args": [
        "$n.annualExcessOW",
        "$n.excessAW"
      ]
    },
    {
      "id": "annualEligibleTotal",
      "op": "math.add",
      "args": [
        "$n.annualEligibleOW",
        "$n.eligibleAW"
      ]
    },
    {
      "id": "awTotalCpf",
      "op": "math.mulDivRound",
      "args": [
        "$n.eligibleAW",
        "$n.totalMilli",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "awEmployeeCpf",
      "op": "math.mulDivRound",
      "args": [
        "$n.eligibleAW",
        "$n.eeMilli",
        {
          "int": "1000"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "awErRaw",
      "op": "math.sub",
      "args": [
        "$n.awTotalCpf",
        "$n.awEmployeeCpf"
      ]
    },
    {
      "id": "awEmployerCpf",
      "op": "math.max",
      "args": [
        "$n.awErRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "awMaCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.awTotalCpf",
        "$n.maBps",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "awSaBaseCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.awTotalCpf",
        "$n.saBps",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "awSaRaCents",
      "op": "logic.if",
      "args": [
        "$n.redirectRa",
        {
          "int": "0"
        },
        "$n.awSaBaseCents"
      ]
    },
    {
      "id": "awRaRedirectedCents",
      "op": "logic.if",
      "args": [
        "$n.redirectRa",
        "$n.awSaBaseCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "awTotalCents",
      "op": "math.mul",
      "args": [
        "$n.awTotalCpf",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "awOaAfterMa",
      "op": "math.sub",
      "args": [
        "$n.awTotalCents",
        "$n.awMaCents"
      ]
    },
    {
      "id": "awOaRaw",
      "op": "math.sub",
      "args": [
        "$n.awOaAfterMa",
        "$n.awSaRaCents"
      ]
    },
    {
      "id": "awOaCents",
      "op": "math.max",
      "args": [
        "$n.awOaRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "mTot12",
      "op": "math.mul",
      "args": [
        "$n.monthlyTotalCpf",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "annualTotalCpf",
      "op": "math.add",
      "args": [
        "$n.mTot12",
        "$n.awTotalCpf"
      ]
    },
    {
      "id": "mEe12",
      "op": "math.mul",
      "args": [
        "$n.monthlyEmployeeCpf",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "annualEmployeeCpf",
      "op": "math.add",
      "args": [
        "$n.mEe12",
        "$n.awEmployeeCpf"
      ]
    },
    {
      "id": "mEr12",
      "op": "math.mul",
      "args": [
        "$n.monthlyEmployerCpf",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "annualEmployerCpf",
      "op": "math.add",
      "args": [
        "$n.mEr12",
        "$n.awEmployerCpf"
      ]
    },
    {
      "id": "mOa12",
      "op": "math.mul",
      "args": [
        "$n.monthlyOaCents",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "annualOaCents",
      "op": "math.add",
      "args": [
        "$n.mOa12",
        "$n.awOaCents"
      ]
    },
    {
      "id": "mSa12",
      "op": "math.mul",
      "args": [
        "$n.monthlySaRaCents",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "annualSaRaCents",
      "op": "math.add",
      "args": [
        "$n.mSa12",
        "$n.awSaRaCents"
      ]
    },
    {
      "id": "mMa12",
      "op": "math.mul",
      "args": [
        "$n.monthlyMaCents",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "annualMaCents",
      "op": "math.add",
      "args": [
        "$n.mMa12",
        "$n.awMaCents"
      ]
    },
    {
      "id": "annualTakeHomeRaw",
      "op": "math.sub",
      "args": [
        "$n.annualGross",
        "$n.annualEmployeeCpf"
      ]
    },
    {
      "id": "annualTakeHome",
      "op": "math.max",
      "args": [
        "$n.annualTakeHomeRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "owPos",
      "op": "logic.gt",
      "args": [
        "$n.checkedOw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "owLe750",
      "op": "logic.lte",
      "args": [
        "$n.checkedOw",
        "$p.lowThreshold750"
      ]
    },
    {
      "id": "isLowWageStatus",
      "op": "logic.and",
      "args": [
        "$n.owPos",
        "$n.owLe750"
      ]
    },
    {
      "id": "hasExcessOw",
      "op": "logic.gt",
      "args": [
        "$n.excessOW",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "hasExcessAw",
      "op": "logic.gt",
      "args": [
        "$n.excessAW",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "hasBothCaps",
      "op": "logic.and",
      "args": [
        "$n.hasExcessOw",
        "$n.hasExcessAw"
      ]
    },
    {
      "id": "stOw",
      "op": "logic.if",
      "args": [
        "$n.hasExcessOw",
        {
          "literal": "owCapped"
        },
        {
          "literal": "within"
        }
      ]
    },
    {
      "id": "stAw",
      "op": "logic.if",
      "args": [
        "$n.hasExcessAw",
        {
          "literal": "awCapped"
        },
        "$n.stOw"
      ]
    },
    {
      "id": "stBoth",
      "op": "logic.if",
      "args": [
        "$n.hasBothCaps",
        {
          "literal": "bothCapped"
        },
        "$n.stAw"
      ]
    },
    {
      "id": "status",
      "op": "logic.if",
      "args": [
        "$n.isLowWageStatus",
        {
          "literal": "lowWage"
        },
        "$n.stBoth"
      ]
    }
  ],
  "outputs": [
    {
      "id": "owCeiling",
      "ref": "$n.owCeiling",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "annualCeiling",
      "ref": "$p.annualCeiling",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "eligibleOW",
      "ref": "$n.eligibleOW",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "excessOW",
      "ref": "$n.excessOW",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "monthlyTotalCpf",
      "ref": "$n.monthlyTotalCpf",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "monthlyEmployeeCpf",
      "ref": "$n.monthlyEmployeeCpf",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "monthlyEmployerCpf",
      "ref": "$n.monthlyEmployerCpf",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "takeHomeMonthly",
      "ref": "$n.takeHomeMonthly",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "monthlyOaCents",
      "ref": "$n.monthlyOaCents",
      "type": "money"
    },
    {
      "id": "monthlySaRaCents",
      "ref": "$n.monthlySaRaCents",
      "type": "money"
    },
    {
      "id": "monthlyMaCents",
      "ref": "$n.monthlyMaCents",
      "type": "money"
    },
    {
      "id": "monthlyRaRedirectedCents",
      "ref": "$n.monthlyRaRedirectedCents",
      "type": "money"
    },
    {
      "id": "annualGross",
      "ref": "$n.annualGross",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "annualEligibleOW",
      "ref": "$n.annualEligibleOW",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "awCeiling",
      "ref": "$n.awCeiling",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "eligibleAW",
      "ref": "$n.eligibleAW",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "excessAW",
      "ref": "$n.excessAW",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "annualEligibleTotal",
      "ref": "$n.annualEligibleTotal",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "annualExemptWage",
      "ref": "$n.annualExemptWage",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "awTotalCpf",
      "ref": "$n.awTotalCpf",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "awEmployeeCpf",
      "ref": "$n.awEmployeeCpf",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "awEmployerCpf",
      "ref": "$n.awEmployerCpf",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "awOaCents",
      "ref": "$n.awOaCents",
      "type": "money"
    },
    {
      "id": "awSaRaCents",
      "ref": "$n.awSaRaCents",
      "type": "money"
    },
    {
      "id": "awMaCents",
      "ref": "$n.awMaCents",
      "type": "money"
    },
    {
      "id": "awRaRedirectedCents",
      "ref": "$n.awRaRedirectedCents",
      "type": "money"
    },
    {
      "id": "annualTotalCpf",
      "ref": "$n.annualTotalCpf",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "annualEmployeeCpf",
      "ref": "$n.annualEmployeeCpf",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "annualEmployerCpf",
      "ref": "$n.annualEmployerCpf",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "annualOaCents",
      "ref": "$n.annualOaCents",
      "type": "money"
    },
    {
      "id": "annualSaRaCents",
      "ref": "$n.annualSaRaCents",
      "type": "money"
    },
    {
      "id": "annualMaCents",
      "ref": "$n.annualMaCents",
      "type": "money"
    },
    {
      "id": "annualTakeHome",
      "ref": "$n.annualTakeHome",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "isRa",
      "ref": "$n.isRa",
      "type": "boolean"
    },
    {
      "id": "status",
      "ref": "$n.status",
      "type": "string"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi",
        "refs": [
          "takeHomeMonthly",
          "monthlyTotalCpf",
          "monthlyOaCents",
          "monthlyMaCents"
        ]
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "chart"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "privacy": {
    "storage": "local",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "SG-CPF-2026-LAW-CASE1",
      "SG-CPF-2026-LAW-CASE2",
      "SG-CPF-2026-LAW-CASE3",
      "SG-CPF-2026-LAW-CASE4",
      "SG-CPF-2026-LAW-CASE5",
      "SG-CPF-2026-DEFAULT-AW-CAP",
      "SG-CPF-2025-OW-CAP-7400",
      "SG-CPF-2025-EXACT-HALF-DOLLAR-61TO65-4300",
      "SG-CPF-2026-LOWWAGE-EXACT-66TO70-620",
      "SG-CPF-2026-EXACT-HALF-CENT-LE35-1215"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field",
      "slider"
    ],
    "deferredUiCapabilities": {
      "slider": "owRange/awRange sliders verified via anchored syncAmountRange (SG-CPF-SPLIT-P1-001) and browser smoke"
    },
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
