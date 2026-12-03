TEX = xelatex -interaction=nonstopmode -halt-on-error -file-line-error
COMPILACION := $(abspath articulo/.compilacion)
export TEXFORMATS := $(COMPILACION):
export TEXINPUTS := ./IEEE-conference-template-062824/:

.PHONY: pdf

pdf:
	mkdir -p "$(COMPILACION)"
	@if ! kpsewhich -format=fmt xelatex.fmt >/dev/null; then \
		cd "$(COMPILACION)" && xelatex -etex -ini -interaction=nonstopmode -halt-on-error -jobname=xelatex xelatex.ini > formato.log 2>&1 || \
		{ test -s "$(COMPILACION)/xelatex.fmt" || { cat "$(COMPILACION)/formato.log"; exit 1; }; }; \
	fi
	cd articulo && $(TEX) -output-directory=.compilacion articulo.tex
	cd "$(COMPILACION)" && BIBINPUTS=..: BSTINPUTS=..: bibtex articulo
	cd articulo && $(TEX) -output-directory=.compilacion articulo.tex
	cd articulo && $(TEX) -output-directory=.compilacion articulo.tex
	cp "$(COMPILACION)/articulo.pdf" articulo/articulo.pdf
