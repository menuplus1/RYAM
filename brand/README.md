# Al Riam Group — Brand Asset Guide

## Concept

The mark is made from exactly six flat facets, one for each company in the group. Their shared silhouette reads as an architectural gateway. The open counter subtly references both `ر` and `R`, expressing one group that carries a project from its foundations to its finishing details.

The design is original, geometric, and deliberately avoids gradients, shadows, flags, maps, and decorative cultural motifs.

## Core palette

| Role | Color | Hex |
| --- | --- | --- |
| Primary | Midnight navy | `#0B1B24` |
| Accent | Warm copper | `#C78655` |
| Dark-background contrast | Pearl ivory | `#F4F1EB` |
| Supporting copy | Blue gray | `#627A85` |

## Usage

- Use `alriam-lockup-light` on light or ivory backgrounds.
- Use `alriam-lockup-dark` on navy or photographic dark backgrounds.
- Use `alriam-lockup-mono` only where production is limited to one color.
- Keep clear space around the mark equal to at least one half of the top facet height.
- Minimum recommended display sizes: mark `24 px`; bilingual horizontal lockup `220 px` wide.
- Do not rotate, stretch, outline, add effects, change facet colors, or rearrange the six pieces.

## Master files

- `alriam-mark-master.svg`: editable standalone master mark.
- `alriam-master.svg`: bilingual master lockup with the brand promise.
- Website-ready SVG, PNG, WebP, and favicon exports are stored in `../public/brand/`.

The editable SVG lockups use Tahoma/Arial fallbacks for broad Arabic support. Raster exports preserve the approved rendering exactly.

## Brand copy

- Arabic name: `مجموعة الريام`
- English name: `AL RIAM GROUP`
- Arabic promise: `من الأساس إلى التفاصيل`
- English promise: `FROM FOUNDATIONS TO EVERY DETAIL`

## Image-generation exploration

The visual direction was explored with the built-in image-generation workflow using a `logo-brand` prompt: one standalone mark, exactly six interlocking facets, architectural gateway, subtle `ر / R` negative space, midnight navy and warm copper, no text, gradients, shadows, 3D, flags, maps, or watermark. The delivered vectors were then redrawn deterministically as flat geometry; the generated raster is not used as a production asset.
