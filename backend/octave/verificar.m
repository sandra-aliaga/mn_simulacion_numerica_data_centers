t = [0; 0.7; 2; 4.3];
y = [2; 1; 4; 3];
coef = spline_natural(t, y);
assert(evaluar_spline(t, coef, t), y, 1e-12);
assert(2*coef(1, 3), 0);
h = t(end)-t(end-1);
assert(2*coef(end, 3)+6*h*coef(end, 4), 0, 1e-12);
for i = 1:rows(coef)-1
  h = t(i+1)-t(i);
  assert(coef(i, 2)+2*h*coef(i, 3)+3*h^2*coef(i, 4), coef(i+1, 2), 1e-12);
  assert(2*coef(i, 3)+6*h*coef(i, 4), 2*coef(i+1, 3), 1e-12);
endfor
assert(evaluar_spline([0; 1], spline_natural([0; 1], [1; 3]), 0.5), 2, 1e-12);

p = struct("resistencia_kw", 0.34, "capacidad_jk", 340, "inicial_c", 42, ...
           "paso_s", 20, "umbral_c", 51, "tolerancia_s", 0.1);
entrada = struct("tiempo_s", [0; 600], "potencia_w", [100; 100], ...
                 "aire_c", [25; 25], "parametros", p, ...
                 "mediciones", struct("tiempo_s", [], "temperatura_c", []));
anterior = Inf;
for paso = [20, 10, 5]
  entrada.parametros.paso_s = paso;
  r = respuesta_termica(entrada);
  assert(abs(r.cruce.tiempo_s - r.error.cruce_analitico_s) < 0.06);
  assert(r.cruce.ancho_s <= p.tolerancia_s);
  assert(anterior / r.error.maximo_analitico_c > 14);
  anterior = r.error.maximo_analitico_c;
  printf("h = %g s  Error maximo = %.9g C  Cruce = %.7f s\n", ...
         paso, anterior, r.cruce.tiempo_s);
endfor
entrada.parametros.umbral_c = 90;
r = respuesta_termica(entrada);
assert(strcmp(r.cruce.estado, "sin_cruce"));
entrada.parametros.umbral_c = 42;
r = respuesta_termica(entrada);
assert(r.cruce.tiempo_s, 0);

ruta = fullfile(fileparts(mfilename("fullpath")), "..", "datos", "ejemplos", "rise_demo.csv");
muestras = dlmread(ruta, ",", 1, 0);
p.resistencia_kw = 0.5162048698572628;
p.paso_s = 10;
p.inicial_c = 86;
p.umbral_c = 79;
entrada = struct("tiempo_s", muestras(:, 1), "potencia_w", muestras(:, 2), ...
                 "aire_c", muestras(:, 3), "parametros", p, "fin_ajuste_s", 1200, ...
                 "mediciones", struct("tiempo_s", muestras(:, 1), "temperatura_c", muestras(:, 4)));
r = respuesta_termica(entrada);
assert(r.cruce_medido.desde_s, 1800);
assert(r.cruce_medido.hasta_s, 2100);
assert(r.cruce.tiempo_s, 2205.8984375, 0.1);
assert(r.error.rmse_c, 2.06084556, 1e-5);
printf("RISE  RMSE fuera del ajuste = %.6f C  Cruce = %.4f s\n", r.error.rmse_c, r.cruce.tiempo_s);
