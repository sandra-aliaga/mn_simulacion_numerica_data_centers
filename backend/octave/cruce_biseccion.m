function cruce = cruce_biseccion(f, tiempo, temperatura, umbral, tolerancia)
  cruce = struct("estado", "sin_cruce", "tiempo_s", NaN, ...
                 "ancho_s", NaN, "iteraciones", 0);
  g = temperatura - umbral;
  cambio = find(sign(g(1:end-1)) != sign(g(2:end)) | g(1:end-1) == 0, 1);
  if isempty(cambio)
    return;
  endif

  inicio = tiempo(cambio);
  fin = tiempo(cambio+1);
  base = temperatura(cambio);
  if g(cambio) == 0 || g(cambio+1) == 0
    cruce.estado = "detectado";
    cruce.tiempo_s = inicio;
    if g(cambio) != 0
      cruce.tiempo_s = fin;
    endif
    cruce.ancho_s = 0;
    return;
  endif

  a = inicio;
  b = fin;
  signo_izquierdo = sign(g(cambio));
  while b-a > tolerancia
    medio = a + (b-a)/2;
    if medio == a || medio == b
      break;
    endif
    g_medio = paso_rk4(f, inicio, base, medio-inicio) - umbral;
    cruce.iteraciones += 1;
    if g_medio == 0
      a = b = medio;
    elseif sign(g_medio) == signo_izquierdo
      a = medio;
    else
      b = medio;
    endif
  endwhile
  cruce.estado = "detectado";
  cruce.tiempo_s = a + (b-a)/2;
  cruce.ancho_s = b-a;
endfunction
