# Frais de Notaire France (`fr-frais-notaire`)

An offline-ready static Web App that breaks down French property acquisition notary fees (**Ancien** ~7–8% vs **Neuf / VEFA** ~2–3%) into transfer taxes (*droits de mutation*), regulated notary emoluments (*émoluments*), and estimated disbursements (*débours & formalités*).

- **Region**: France (`FR`)
- **Languages**: French (`fr`) and English (`en`), with automatic fallback to `en` for other browser locales
- **Status**: `v001 · Beta` (local build; awaiting unified GitHub repository creation & Pages deployment)
- **Target URL**: `https://peterkuo.github.io/fr-frais-notaire/`

## Calculation Basis

1. **Transfer Taxes (*Droits & taxes*)**:
   - **Ancien (Existing property)**: Departmental tax (`5.00%` 2025 Finance Act majority rate, `4.50%` standard / *primo-accédant* rate, or `3.80%` reduced rate for Indre 36 / Mayotte 976) + Municipal tax (`1.20%`) + State assessment fee (`2.37%` of departmental tax) + Land Registry Security Contribution (*CSI*, `0.10%`, min €15).
   - **Neuf / VEFA (New-build)**: Reduced land registration tax (`0.715%`) + *CSI* (`0.10%`, min €15).
2. **Regulated Notary Emoluments (*Code de commerce art. A444-91*)**:
   - Progressive brackets (excl. VAT): `3.870%` (≤ €6,500), `1.596%` (€6,500–€17,000), `1.064%` (€17,000–€60,000), `0.799%` (> €60,000), statutory minimum €90 excl. VAT, optional 20% discount on the portion above €100,000, plus `20%` VAT.
3. **Disbursements & Formalities (*Débours*)**:
   - Configurable administrative estimate (default €1,200).

> **Disclaimer**: Local estimate for reference only (zero data uploaded). Not formal legal or tax advice.

## Updates and Offline Use

- **Offline HTML**: Focus the page and press `Ctrl+S` / `⌘S`, or open **? → Download offline HTML** to save a standalone `offline.html` copy.
- **Home Screen**: Use Safari's **Share → Add to Home Screen** on iOS/iPadOS, or Chrome's **Install / Add to Home screen** on Android.
- **Privacy**: 100% local execution; no user inputs are sent to any server. When hosted on the official GitHub Pages origin, [GoatCounter](https://www.goatcounter.com/help/privacy) counts aggregate online page views only under `/fr-frais-notaire/`.

## Development

Run from the project root with Node.js 22.15+ / 24+:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

From `../webapp-kit`:

```sh
node tools/stability-lint.mjs fr-frais-notaire
node tools/stability-smoke.mjs fr-frais-notaire
```

## Author and License

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md) · [Rights](docs/RIGHTS.md)
