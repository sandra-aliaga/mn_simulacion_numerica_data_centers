function [cruce, traza] = cruce_biseccion(f, tiempo, temperatura, umbral, tolerancia)
  % Localiza el primer cruce del umbral detectable en la malla.
  %
  % Entradas: f es la derivada termica; tiempo y temperatura son la
  % malla (s) y su trayectoria (C); umbral (C) y tolerancia temporal (s).
  % Salidas: cruce informa el estado, tiempo, ancho y numero de iteraciones;
  % traza conserva el intervalo inicial y los pasos de refinamiento.
  % Complejidad: O(m + k) fuera de las 4k evaluaciones de f, con m puntos
  % de la malla y k iteraciones. La busqueda usa O(m) memoria y la traza O(k).

  cruce = struct("estado", "sin_cruce", "tiempo_s", NaN, ...
                 "ancho_s", NaN, "iteraciones", 0);
  traza = struct("indice_paso", 0, "inicio_s", NaN, "fin_s", NaN, ...
                 "iteraciones", {{}});
  g = temperatura - umbral;
  cambio = find(sign(g(1:end-1)) != sign(g(2:end)) | g(1:end-1) == 0, 1);
  if isempty(cambio)
    return;
  endif

  inicio = tiempo(cambio);
  fin = tiempo(cambio+1);
  base = temperatura(cambio);
  traza.indice_paso = cambio;
  traza.inicio_s = inicio;
  traza.fin_s = fin;
  if g(cambio) == 0 || g(cambio+1) == 0
    cruce.estado = "detectado";
    cruce.tiempo_s = inicio;
    if g(cambio) != 0
      cruce.tiempo_s = fin;
    endif
    cruce.ancho_s = 0;
    traza.inicio_s = traza.fin_s = cruce.tiempo_s;
    return;
  endif

  a = inicio;
  b = fin;
  signo_izquierdo = sign(g(cambio));
  filas = {};
  while b-a > tolerancia
    medio = a + (b-a)/2;
    if medio == a || medio == b
      break;
    endif
    g_medio = paso_rk4(f, inicio, base, medio-inicio) - umbral;
    cruce.iteraciones += 1;
    a_prev = a;
    b_prev = b;
    if g_medio == 0
      a = b = medio;
    elseif sign(g_medio) == signo_izquierdo
      a = medio;
    else
      b = medio;
    endif
    filas{end+1} = struct("iteracion", cruce.iteraciones, "a_s", a_prev, ...
                          "b_s", b_prev, "medio_s", medio, ...
                          "g_medio_c", g_medio, "ancho_s", b-a);
  endwhile
  traza.iteraciones = filas;
  cruce.estado = "detectado";
  cruce.tiempo_s = a + (b-a)/2;
  cruce.ancho_s = b-a;
endfunction
