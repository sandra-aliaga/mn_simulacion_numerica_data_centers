function coef = spline_natural(t, y)
  % Construye el spline cubico natural de una serie de muestras.
  %
  % Entradas: t son los n tiempos estrictamente crecientes (s) e y las
  % observaciones de una variable, como potencia (W) o aire de entrada (C).
  % Salida: coef tiene n-1 filas [a, b, c, d], una por intervalo, con
  % S_i(t_i + x) = a + b*x + c*x^2 + d*x^3.
  % Complejidad: O(n) en tiempo y memoria por la resolucion tridiagonal.

  t = t(:);
  y = y(:);
  h = diff(t);
  if numel(t) < 2 || numel(t) != numel(y) || any(h <= 0)
    error("termico:entrada", "El spline requiere dos o mas tiempos crecientes.");
  endif

  n = numel(t);
  m = zeros(n, 1);
  pendientes = diff(y) ./ h;
  if n > 2
    diagonal = 2 * (h(1:end-1) + h(2:end));
    lateral = h(2:end-1);
    independiente = 6 * diff(pendientes);
    for i = 2:numel(diagonal)
      factor = lateral(i-1) / diagonal(i-1);
      diagonal(i) -= factor * lateral(i-1);
      independiente(i) -= factor * independiente(i-1);
    endfor
    m(n-1) = independiente(end) / diagonal(end);
    for i = n-3:-1:1
      m(i+1) = (independiente(i) - lateral(i) * m(i+2)) / diagonal(i);
    endfor
  endif

  coef = [y(1:end-1), pendientes - h .* (2*m(1:end-1) + m(2:end))/6, ...
          m(1:end-1)/2, diff(m) ./ (6*h)];
endfunction
