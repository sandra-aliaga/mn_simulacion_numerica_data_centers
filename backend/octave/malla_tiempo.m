function tiempo = malla_tiempo(nodos, paso, constante_tiempo)
  intervalos = diff(nodos);
  tramos = max(1, ceil(intervalos / paso));
  if sum(tramos) > 20000
    error("termico:entrada", "El paso solicitado supera 20 000 avances. Use un paso mayor.");
  endif
  if max(intervalos ./ tramos) > 2.5 * constante_tiempo
    error("termico:entrada", "El paso es demasiado grande para la constante termica. Reduzcalo.");
  endif

  tiempo = zeros(sum(tramos)+1, 1);
  tiempo(1) = nodos(1);
  indice = 1;
  for i = 1:numel(tramos)
    segmento = linspace(nodos(i), nodos(i+1), tramos(i)+1);
    tiempo(indice+1:indice+tramos(i)) = segmento(2:end);
    indice += tramos(i);
  endfor
  if any(diff(tiempo) <= 0)
    error("termico:entrada", "El paso es menor que la precision de los tiempos de entrada.");
  endif
endfunction
