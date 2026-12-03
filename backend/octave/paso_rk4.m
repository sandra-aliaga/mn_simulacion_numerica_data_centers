function [siguiente, pendientes] = paso_rk4(f, t, y, h)
  % Avanza un paso del metodo de Runge-Kutta de cuarto orden.
  %
  % Entradas: f(t, y) devuelve dT/dt (C/s); t es el instante (s),
  % y la temperatura actual (C) y h el paso (s).
  % Salidas: siguiente es T(t+h) (C) y pendientes contiene [k1, k2, k3, k4].
  % Complejidad: cuatro evaluaciones de f y O(1) trabajo y espacio adicionales.

  k1 = f(t, y);
  k2 = f(t + h/2, y + h*k1/2);
  k3 = f(t + h/2, y + h*k2/2);
  k4 = f(t + h, y + h*k3);
  siguiente = y + h*(k1 + 2*k2 + 2*k3 + k4)/6;
  if nargout > 1
    pendientes = [k1, k2, k3, k4];
  endif
endfunction
