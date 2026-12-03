function metricas = calcular_errores(entrada, tiempo, temperatura)
  % Compara la trayectoria numerica con mediciones y una solucion exacta.
  %
  % Entradas: entrada incluye parametros, series y mediciones; tiempo y
  % temperatura contienen la malla (s) y la solucion de RK4 (C).
  % Salida: metricas incluye RMSE, error maximo analitico y cruce exacto.
  % Cada metrica no aplicable se representa con NaN.
  % Complejidad: O(n + m + q) fuera del cotejo ismember de q mediciones
  % con m puntos de malla; n es el numero de nodos de entrada.

  p = entrada.parametros;
  metricas = struct("rmse_c", NaN, "maximo_analitico_c", NaN, "cruce_analitico_s", NaN);
  muestras = entrada.mediciones;
  if !isempty(muestras.tiempo_s)
    t_medido = muestras.tiempo_s(:);
    y_medido = muestras.temperatura_c(:);
    [presentes, posiciones] = ismember(t_medido, tiempo);
    fin_ajuste = tiempo(1);
    if isfield(entrada, "fin_ajuste_s")
      fin_ajuste = max(fin_ajuste, entrada.fin_ajuste_s);
    endif
    evaluar = presentes & t_medido > fin_ajuste;
    if any(evaluar)
      residuos = temperatura(posiciones(evaluar)) - y_medido(evaluar);
      metricas.rmse_c = sqrt(mean(residuos .^ 2));
    endif
  endif

  if !all(entrada.potencia_w == entrada.potencia_w(1)) || ...
     !all(entrada.aire_c == entrada.aire_c(1))
    return;
  endif
  equilibrio = entrada.aire_c(1) + p.resistencia_kw * entrada.potencia_w(1);
  tau = p.resistencia_kw * p.capacidad_jk;
  exacta = equilibrio + (p.inicial_c-equilibrio)*exp(-(tiempo-tiempo(1))/tau);
  metricas.maximo_analitico_c = max(abs(temperatura-exacta));

  if p.umbral_c == p.inicial_c
    metricas.cruce_analitico_s = tiempo(1);
  elseif (equilibrio-p.umbral_c)*(p.inicial_c-p.umbral_c) < 0
    cruce = tiempo(1) - tau * log((p.umbral_c-equilibrio)/(p.inicial_c-equilibrio));
    if cruce <= tiempo(end)
      metricas.cruce_analitico_s = cruce;
    endif
  endif
endfunction
