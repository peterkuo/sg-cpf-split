# SG CPF Split & Ceiling (`sg-cpf-split`)

**Live App**: https://peterkuo.github.io/sg-cpf-split/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable calculator for Singapore (`SG` region only) employees and payroll checks. Calculates Singapore CPF employee/employer contributions across all age bands (`≤35` to `>70`), splits contributions into **OA / SA / MA / RA**, tracks the **2025 ($7,400)** vs **2026 ($8,000)** monthly Ordinary Wage (OW) ceiling, and computes remaining Additional Wage (AW) headroom under the **$102,000** annual salary ceiling.

> **Disclaimer**: For local estimation reference only — not official financial, tax, or CPF Board advice. Rates model Singapore Citizens and 3rd-year+ Singapore Permanent Residents (SPR) earning above S$750/month under official 2025–2026 CPF Board parameters.

## Features

- **Monthly Take-Home & Employee/Employer Split**: Instant readout of net take-home cash, employee deduction, employer contribution, and total monthly CPF with CPF Board dollar-rounding rules.
- **OA / SA / MA / RA Account Allocation**: Exact age-band ratios across all 8 CPF brackets (`≤35`, `36–45`, `46–50`, `51–55`, `56–60`, `61–65`, `66–70`, `>70`), including the post-55 SA closure (Jan 2025) routing retirement slices to **RA** and an optional **FRS already met (RA → OA)** toggle inside Help (`?`).
- **2025 vs 2026 OW Ceiling & $102k Annual Cap**: Switch between **2026 (S$8,000/mo OW cap)** and **2025 (S$7,400/mo OW cap)**, plus an interactive SVG bar visualizing 12-month eligible OW, eligible bonus (AW), and CPF-exempt excess above S$102,000.
- **100% Local & Offline**: All inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero external runtime dependencies.
- **Languages**: Supports English (`en`) and Simplified Chinese (`zh-CN` / `zh-SG`) UI per `(A)`-class Singapore region specification.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/sg-cpf-split/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
