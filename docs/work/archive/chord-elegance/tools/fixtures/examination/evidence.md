# A document that quotes, for the tests of evidence.mjs

The yard is at `docs/work/chord-elegance/tools/fixtures/lamp-loft/lamp-loft.story:10-14`, and the line
`docs/work/chord-elegance/tools/fixtures/lamp-loft/lamp-loft.story:13` reads `below a loft ladder`.

```chord docs/work/chord-elegance/tools/fixtures/lamp-loft/lamp-loft.story:26
on the player lighting
  the lamp must be in the Loft: too-windy
end on
```

The probe `probes/lamp-loft` prints `The wind takes the flame.` in the yard.

```play lamp-loft
A cobbled yard below a loft ladder.
> take lamp
Taken
> light lamp
...
The loft fills with yellow light, and Marta laughs.
```
