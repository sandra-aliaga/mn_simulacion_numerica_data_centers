function valor = evaluar_spline(t, coef, consulta)
  % Evalua los polinomios del spline en tiempos de consulta.
  %
  % Entradas: t contiene n nodos (s), coef las filas [a, b, c, d] y
  % consulta uno o varios tiempos del dominio [t(1), t(end)] (s).
  % Salida: valor tiene la forma de consulta y la unidad de la serie original.
  % Complejidad: como cota, O(q log n) en tiempo y O(q) de memoria adicional
  % para q consultas. Cada evaluacion del polinomio usa el esquema de Horner.

  i = min(lookup(t, consulta), rows(coef));
  x = consulta - t(i);
  valor = ((coef(i, 4) .* x + coef(i, 3)) .* x + coef(i, 2)) .* x + coef(i, 1);
endfunction
