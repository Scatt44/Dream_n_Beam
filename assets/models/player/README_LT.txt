ŽMOGAUS MODELIS – BUILD CRUISER (v8)

player.glb – organinis 3D žmogus (be kubų / sferų / cilindrų sulipdymo).
Sugeneruotas su gen_player.py (python3 gen_player.py player.glb; reikia numpy, scikit-image).
- Y aukštyn, veidas į +Z, pėdos ties y=0, ūgis ~1.85 m.
- Dalys: torso, head (statiniai) + arm_L, arm_R, leg_L, leg_R (vertės pivot-lokalios).
- Pivotai (js/player.js): kojos (±0.10, 0.90), rankos (±0.212, 1.36).
- Spalvos (languoti marškiniai, džinsai, batai, veidas, kepurė) įkeptos į viršūnių spalvas – tekstūrų nereikia.
Jei keisi proporcijas gen_player.py, atnaujink ir pivotus js/player.js.
