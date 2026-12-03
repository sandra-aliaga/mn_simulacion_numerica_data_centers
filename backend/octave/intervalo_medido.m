function intervalo = intervalo_medido(muestras, umbral)
  % Identifica el primer intervalo que acota el cruce en las mediciones.
  %
  % Entradas: muestras contiene tiempo_s y temperatura_c ordenados por
  % tiempo; umbral es la temperatura de cruce (C).
  % Salida: intervalo contiene desde_s y hasta_s, ambos NaN si no hay cruce.
  % Complejidad: O(q) en tiempo y memoria auxiliar para q mediciones.

  intervalo = struct("desde_s", NaN, "hasta_s", NaN);
  g = muestras.temperatura_c(:) - umbral;
  tiempos = muestras.tiempo_s(:);
  if isempty(g)
    return;
  endif
  if g(1) == 0
    intervalo.desde_s = intervalo.hasta_s = tiempos(1);
    return;
  endif
  i = find(sign(g(1:end-1)) != sign(g(2:end)), 1);
  if !isempty(i)
    intervalo.desde_s = tiempos(i);
    intervalo.hasta_s = tiempos(i+1);
    if g(i+1) == 0
      intervalo.desde_s = intervalo.hasta_s;
    endif
  endif
endfunction
