# Spec: The Code Connect placeholders say how to set the Figma file key

The comment above each `figma.connect` call names `init --figma-file <key>`, a command that does not exist. It should say what to do by hand.

## Success criteria

- [x] The comment in the five `components/*/*.figma.tsx` files, and in the file `scripts/scaffold-component.mjs` writes, says what to do by hand once there is a Figma file.
- [x] Only comments change.
- [x] **Runnable:** `! grep -rn "figma-file" components scripts` prints nothing and exits 0 (it prints six lines and exits 1 on develop).
