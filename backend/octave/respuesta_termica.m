function resultado = respuesta_termica(entrada)
  % Ejecuta interpolacion, integracion y busqueda del cruce termico.
  %
  % Entrada: struct validada con tiempo_s, potencia_w, aire_c, parametros y
  % mediciones. fin_ajuste_s, cuando existe, excluye ese tramo del RMSE.
  % Salida: struct con trayectoria, entradas interpoladas, cruce, maximo,
  % constante termica, comparacion con mediciones y trazas de los metodos.
  % Complejidad: O(n + (m + k) log n) en tiempo como cota para n nodos,
  % m puntos de malla y k iteraciones, mas el cotejo de mediciones para el RMSE.
  % Usa O(n + m + k) de memoria mas los auxiliares de ese cotejo.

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
  n_pasos = numel(tiempo) - 1;
  temperatura = zeros(size(tiempo));
  pendientes = zeros(n_pasos, 4);
  temperatura(1) = p.inicial_c;
  for j = 1:n_pasos
    h = tiempo(j+1)-tiempo(j);
    [temperatura(j+1), pendientes(j, :)] = paso_rk4(f, tiempo(j), temperatura(j), h);
  endfor
  if any(!isfinite(temperatura))
    error("termico:entrada", "La trayectoria supera el rango numerico. Revise las entradas.");
  endif

  potencia_malla = evaluar_spline(t, coef_p, tiempo);
  aire_malla = evaluar_spline(t, coef_a, tiempo);
  [cruce, traza_biseccion] = cruce_biseccion(f, tiempo, temperatura, p.umbral_c, p.tolerancia_s);

  resultado = struct("tiempo_s", tiempo, "temperatura_c", temperatura, ...
                     "potencia_w", potencia_malla, ...
                     "aire_c", aire_malla, ...
                     "cruce", cruce, ...
                     "maxima_c", max(temperatura), "constante_tiempo_s", r*c);
  resultado.cruce_medido = intervalo_medido(entrada.mediciones, p.umbral_c);
  resultado.error = calcular_errores(entrada, tiempo, temperatura);
  resultado.detalle = construir_detalle(t, coef_p, coef_a, tiempo, temperatura, ...
                                        potencia_malla, aire_malla, pendientes, ...
                                        cruce, traza_biseccion, p);
endfunction

function detalle = construir_detalle(t, coef_p, coef_a, tiempo, temperatura, ...
                                     potencia_malla, aire_malla, pendientes, ...
                                     cruce, traza_biseccion, p)
  % Recibe nodos, coeficientes, malla, series, pendientes, cruce y parametros.
  % Devuelve tablas seleccionadas y mensajes para explicar la simulacion.
  % Recorre las series de m puntos para obtener extremos y pasos en O(m).
  n_tramos = rows(coef_p);
  indices_tramo = seleccionar_indices(n_tramos, 6, 2, 0);
  tramos = {};
  for k = 1:numel(indices_tramo)
    i = indices_tramo(k);
    tramos{end+1} = struct("tramo", i, "t_inicio_s", t(i), "t_fin_s", t(i+1), ...
                           "p_a", coef_p(i, 1), "p_b", coef_p(i, 2), ...
                           "p_c", coef_p(i, 3), "p_d", coef_p(i, 4), ...
                           "aire_inicio_c", coef_a(i, 1));
  endfor
  detalle_spline = struct("nodos_entrada", numel(t), "tramos_totales", n_tramos, ...
                          "puntos_malla", numel(tiempo), ...
                          "potencia_min_w", min(potencia_malla), ...
                          "potencia_max_w", max(potencia_malla), ...
                          "tramos", {tramos});

  pasos_malla = diff(tiempo);
  n_pasos = numel(pasos_malla);
  indices_paso = seleccionar_indices(n_pasos, 4, 2, traza_biseccion.indice_paso);
  muestras_rk4 = {};
  for k = 1:numel(indices_paso)
    j = indices_paso(k);
    muestras_rk4{end+1} = struct("paso", j, "t_s", tiempo(j), ...
                                 "h_s", pasos_malla(j), ...
                                 "temp_c", temperatura(j), ...
                                 "potencia_w", potencia_malla(j), ...
                                 "aire_c", aire_malla(j), ...
                                 "k1", pendientes(j, 1), "k2", pendientes(j, 2), ...
                                 "k3", pendientes(j, 3), "k4", pendientes(j, 4), ...
                                 "siguiente_c", temperatura(j+1));
  endfor
  detalle_rk4 = struct("pasos_totales", n_pasos, ...
                       "h_min_s", min(pasos_malla), "h_max_s", max(pasos_malla), ...
                       "muestras", {muestras_rk4});

  detalle_biseccion = struct("inicio_s", traza_biseccion.inicio_s, ...
                             "fin_s", traza_biseccion.fin_s, ...
                             "iteraciones", {traza_biseccion.iteraciones});

  consola = {
    sprintf(">> [1/3] spline_natural.m: %d nodos -> %d tramos cubicos evaluados en %d puntos de malla", ...
            numel(t), n_tramos, numel(tiempo)), ...
    sprintf("         P(t) interpolada en [%.2f, %.2f] W; T_a(t) en [%.2f, %.2f] C", ...
            min(potencia_malla), max(potencia_malla), min(aire_malla), max(aire_malla)), ...
    sprintf(">> [2/3] paso_rk4.m: %d pasos (h en [%.3g, %.3g] s), R=%.4g K/W, C=%.4g J/K, tau=%.2f s", ...
            n_pasos, min(pasos_malla), max(pasos_malla), p.resistencia_kw, p.capacidad_jk, ...
            p.resistencia_kw * p.capacidad_jk), ...
    sprintf("         T(0)=%.3f C -> T_max=%.3f C -> T(%.1f s)=%.3f C", ...
            temperatura(1), max(temperatura), tiempo(end), temperatura(end))
  };
  if strcmp(cruce.estado, "detectado") && cruce.ancho_s == 0 && cruce.iteraciones == 0
    consola{end+1} = sprintf(">> [3/3] cruce_biseccion.m: umbral %.2f C alcanzado en un nodo (t=%.4f s)", ...
                             p.umbral_c, cruce.tiempo_s);
  elseif strcmp(cruce.estado, "detectado")
    consola{end+1} = sprintf(">> [3/3] cruce_biseccion.m: cambio de signo en [%.3f, %.3f] s para umbral %.2f C", ...
                             traza_biseccion.inicio_s, traza_biseccion.fin_s, p.umbral_c);
    consola{end+1} = sprintf("         cruce estimado t*=%.4f s (%d iteraciones, ancho final %.6g s <= %.6g s)", ...
                             cruce.tiempo_s, cruce.iteraciones, cruce.ancho_s, p.tolerancia_s);
  else
    consola{end+1} = sprintf(">> [3/3] cruce_biseccion.m: sin cambio de signo para umbral %.2f C en [0, %.1f] s", ...
                             p.umbral_c, tiempo(end));
  endif

  detalle = struct("spline", detalle_spline, "rk4", detalle_rk4, ...
                   "biseccion", detalle_biseccion, "consola", {consola});
endfunction

function idx = seleccionar_indices(total, inicio_n, fin_n, destacado)
  % Recibe el total, los tamanos de ambos extremos y un indice destacado.
  % Devuelve los indices distintos en orden; unique cuesta O(q log q)
  % para q candidatos. Si se conserva toda la serie, cuesta O(total).
  if total <= inicio_n + fin_n + 1
    idx = 1:total;
    return;
  endif
  lista = [1:inicio_n, (total - fin_n + 1):total];
  if destacado >= 1 && destacado <= total
    lista = [lista, destacado];
  endif
  idx = unique(lista);
endfunction

function derivada = balance(instante, temperatura, t, coef_p, coef_a, r, c)
  % Recibe t y sus splines, el estado actual y los parametros R y C.
  % Devuelve dT/dt en C/s. Busca los tramos de ambos splines en O(log n).
  potencia = evaluar_spline(t, coef_p, instante);
  if potencia < -1e-9
    error("termico:entrada", "El spline genera potencia negativa. Revise la transicion de carga.");
  endif
  aire = evaluar_spline(t, coef_a, instante);
  derivada = (max(0, potencia) - (temperatura-aire)/r) / c;
endfunction
