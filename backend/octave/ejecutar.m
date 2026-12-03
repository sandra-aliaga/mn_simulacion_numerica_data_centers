try
  entrada = jsondecode(fgetl(stdin));
  resultado = respuesta_termica(entrada);
  printf("%s\n", jsonencode(resultado));
catch fallo
  if strcmp(fallo.identifier, "termico:entrada")
    printf("%s\n", jsonencode(struct("entrada_invalida", fallo.message)));
  else
    fprintf(stderr, "%s\n", fallo.message);
    exit(1);
  endif
end_try_catch
