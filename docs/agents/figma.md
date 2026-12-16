# Editing the Figma design system

> Part of the PeraSure agent guide — entry: [AGENTS.md](../../AGENTS.md). **Read this when** you create or change anything in the
> PeraSure Figma file (components, variants, showcase frames, screens). Skills: `perasure-components`, `perasure-tone-of-voice`.

File: `kYyNV2MgxvH1w9bJ46A3yx` (pages *Component - Rebranding* `10982:15`, *Design - Rebranding*). It is also the token source.

## Every value is bound to a token (owner's rule, 2026-12-10, no reminder needed)

Nothing you add or change in Figma keeps a hard-coded value. Before a Figma change counts as done, every node you touched is bound:

| Property | Bind to |
|---|---|
| Fill, stroke colour (frames, text, icon vectors) | A semantic colour variable: `bg/*`, `fg/*`, `border/*`, `tag/*`… Never a raw hex or a primitive scale step |
| Padding | `Spacing/Padding/*` (e.g. 4 = `Padding/xs`, 8 = `Padding/sm`) — 4 px grid only; `Padding/2xs` (2) is the one exception |
| Gap (item spacing) | `Spacing/Gap/*` (4 = `Gap/xs`, 12 = `Gap/md`, 16 = `Gap/lg`) — 4 px grid only; `Gap/2xs` (2) is the one exception |
| Corner radius (all four corners) | `Radius/*` (pill = `Radius/full`, card = `Radius/xl`) |
| Stroke width | `Stroke/Width/*` |
| Text | A text style (`Caption/sm`, `Label/sm-bold`, `Amount/*`…), whose family, size and line height are variables |
| Shadow / blur | An effect style |

- **Two variable collections share the same names** (e.g. `Radius/full` and `Spacing/Gap/xs` each exist twice). Don't pick a
  variable by name: take its id from a component that already uses the same token (`Tag`, `.InstCoupon`, `PaymentCard`), or
  pick the one in the same collection as that component's variables.
- `clone()` keeps bindings; `figma.createFrame()` / `createComponent()` / `createText()` start with none. Bind them yourself.
- **No token fits:** don't type the number. A value on the 4 px grid (28, 36…) gets a new in-between variable in the Semantic
  collection (`Spacing/Padding/2xl-plus` = 28, `Spacing/Section/xl-plus` = 36: alias the primitive, scope `GAP`, WEB code syntax);
  an off-grid value takes the nearest token (say so) or ask the owner; note it in the component's description.
- Icons keep their fixed 12/16/20/24 size; their vector fills still bind to a colour variable.

**Check before you finish.** Run a read-only audit on what you touched and report the result. It must come back empty:

```js
// in use_figma: list unbound values under a node
const root = await figma.getNodeByIdAsync('<id>');
// (an instance's insides belong to its own component; audit that component separately)
const inInstance = n => { for (let p = n.parent; p && p !== root; p = p.parent) if (p.type === 'INSTANCE') return true; return false; };
const out = [];
for (const n of [root, ...root.findAll(x => !inInstance(x))]) {
  if (n.type === 'COMPONENT_SET') continue; // the set's own dashed frame is not part of the design
  const b = n.boundVariables || {};
  if ('fills' in n && Array.isArray(n.fills) && n.fills.some(f => f.visible !== false && !f.boundVariables?.color)) out.push(n.name + ': fill');
  if ('strokes' in n && Array.isArray(n.strokes) && n.strokes.some(s => !s.boundVariables?.color)) out.push(n.name + ': stroke');
  if (n.type === 'TEXT') { if (!n.textStyleId) out.push(n.name + ': text style'); continue; }
  if (n.layoutMode && n.layoutMode !== 'NONE')
    for (const k of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'itemSpacing']) {
      if (k === 'itemSpacing' && n.primaryAxisAlignItems === 'SPACE_BETWEEN') continue; // gap unused
      if (n[k] && !b[k]) out.push(n.name + ' ' + n.id + ': ' + k);
    }
  if (typeof n.cornerRadius === 'number' && n.cornerRadius && !b.topLeftRadius) out.push(n.name + ': radius');
}
return out; // must be []
```

## Components first, in Figma too

- A new piece is a **component** (or component set) named for what it is (`CouponHint`, not `Frame 12`). Its states are
  variant or boolean properties; its texts are TEXT properties. Write a description on the component: what it is, its states,
  its props and the code name (`shared/ps-ui/<area>.js <Name>`).
- Adding an optional part to an existing component (a badge, a note): add a **boolean property, off by default**, so every
  existing use stays as it was. Expose a nested instance (`isExposedInstance`) when its texts should be editable from outside.
- Show the new state in the component's `<Name> · states` showcase frame in the same change.
- Pieces inside a card **fill the card's width** unless the design says otherwise (`layoutSizingHorizontal = 'FILL'`, the parent
  frames filling too); a pill or row that fills centres its content unless told otherwise.
- Auto layout for anything with children. When a frame grows, move what sits below it so nothing overlaps; check the section
  and page neighbours.
- Copy on the canvas follows `perasure-tone-of-voice`.
- Changing a Figma component doesn't change the code: the matching `PS.<Name>` and its gallery entry are a separate step —
  offer it.
