% Orquestador de experimentos numericos del articulo IEEE.
% Uso desde proyecto_final/:
%   octave-cli --quiet --no-history --path backend/octave articulo/experimentos.m

carpeta_art = fileparts(mfilename("fullpath"));
raiz = fileparts(carpeta_art);
addpath(fullfile(carpeta_art, "experimentos"));

carpeta_figuras = fullfile(carpeta_art, "figuras");
if !exist(carpeta_figuras, "dir")
  mkdir(carpeta_figuras);
endif

ejemplos = fullfile(raiz, "backend", "datos", "ejemplos");
datos_demo = dlmread(fullfile(ejemplos, "rise_demo.csv"), ",", 1, 0);
datos_comp = dlmread(fullfile(ejemplos, "rise_caso_1.csv"), ",", 1, 0);
datos_bmc = dlmread(fullfile(ejemplos, "bmc_estres.csv"), ",", 1, 0);

R_ref = 0.34;
C_ref = 340;
T0_ref = 42;
P_ref = 100;
Ta_ref = 25;
U_ref = 51;

rise_demo = exp4_rise_demo(datos_demo, C_ref);
rise_comp = exp4_rise_completo(datos_comp, rise_demo.R_ajustada_kw, C_ref);
bmc = exp4_bmcdata(datos_bmc, C_ref);
salida = struct( ...
  "exp1_demo", exp1_interpolacion(datos_demo, 3), ...
  "exp1_comp", exp1_interpolacion(datos_comp, 4), ...
  "referencia", exp2_convergencia_rk4(R_ref, C_ref, T0_ref, P_ref, Ta_ref, U_ref), ...
  "sensibilidad", exp3_sensibilidad_ashrae(R_ref, C_ref, T0_ref, P_ref, U_ref), ...
  "rise_demo", rise_demo, ...
  "rise_completo", rise_comp, ...
  "bmc", bmc ...
);

ruta_json = fullfile(carpeta_figuras, "resultados_experimentos.json");
fid = fopen(ruta_json, "w");
fprintf(fid, "%s\n", jsonencode(salida));
fclose(fid);
printf("Resultados escritos en %s\n", ruta_json);
