function sens = exp3_sensibilidad_ashrae(R_ref, C_ref, T0_ref, P_ref, U_ref)
  % Evalua la sensibilidad del tiempo de cruce en el rango ASHRAE (18 a 27 C).
  Ta_valores = (18:1:27)';
  t_num = zeros(size(Ta_valores));
  t_ana = zeros(size(Ta_valores));
  t_eq = zeros(size(Ta_valores));

  for i = 1:numel(Ta_valores)
    Ta_i = Ta_valores(i);
    p = struct("resistencia_kw", R_ref, "capacidad_jk", C_ref, "inicial_c", T0_ref, ...
               "paso_s", 10, "umbral_c", U_ref, "tolerancia_s", 0.01);
    ent = struct("tiempo_s", [0; 600], "potencia_w", [P_ref; P_ref], ...
                 "aire_c", [Ta_i; Ta_i], "parametros", p, ...
                 "mediciones", struct("tiempo_s", [], "temperatura_c", []));
    r = respuesta_termica(ent);
    t_num(i) = r.cruce.tiempo_s;
    t_ana(i) = r.error.cruce_analitico_s;
    t_eq(i) = Ta_i + R_ref * P_ref;
  endfor

  sens = struct("aire_c", Ta_valores, "t_cruce_num_s", t_num, ...
                "t_cruce_ana_s", t_ana, "t_eq_c", t_eq);
endfunction
