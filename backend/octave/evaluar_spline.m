function valor = evaluar_spline(t, coef, consulta)
  i = min(lookup(t, consulta), rows(coef));
  x = consulta - t(i);
  valor = ((coef(i, 4) .* x + coef(i, 3)) .* x + coef(i, 2)) .* x + coef(i, 1);
endfunction
