function resultado = respuesta_termica(entrada)
  t = entrada.tiempo_s(:);
  potencia = entrada.potencia_w(:);
  aire = entrada.aire_c(:);
  p = entrada.parametros;
  r = p.resistencia_kw;
  c = p.capacidad_jk;
  tiempo = malla_tiempo(t, p.paso_s, r*c);
  coef_p = spline_natural(t, potencia);
  coef_a = spline_natural(t, aire);
  f = @(instante, temperatura) balance(instante, temperatura, t, coef_p, coef_a, r, c);
  temperatura = zeros(size(tiempo));
  temperatura(1) = p.inicial_c;
  for j = 1:numel(tiempo)-1
    h = tiempo(j+1)-tiempo(j);
    temperatura(j+1) = paso_rk4(f, tiempo(j), temperatura(j), h);
  endfor
  if any(!isfinite(temperatura))
    error("termico:entrada", "La trayectoria supera el rango numerico. Revise las entradas.");
  endif

  resultado = struct("tiempo_s", tiempo, "temperatura_c", temperatura, ...
                     "potencia_w", evaluar_spline(t, coef_p, tiempo), ...
                     "aire_c", evaluar_spline(t, coef_a, tiempo), ...
                     "cruce", cruce_biseccion(f, tiempo, temperatura, p.umbral_c, p.tolerancia_s), ...
                     "maxima_c", max(temperatura), "constante_tiempo_s", r*c);
  resultado.cruce_medido = intervalo_medido(entrada.mediciones, p.umbral_c);
  resultado.error = calcular_errores(entrada, tiempo, temperatura);
endfunction

function derivada = balance(instante, temperatura, t, coef_p, coef_a, r, c)
  potencia = evaluar_spline(t, coef_p, instante);
  if potencia < -1e-9
    error("termico:entrada", "El spline genera potencia negativa. Revise la transicion de carga.");
  endif
  aire = evaluar_spline(t, coef_a, instante);
  derivada = (max(0, potencia) - (temperatura-aire)/r) / c;
endfunction
