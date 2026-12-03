TEX = xelatex -interaction=nonstopmode -halt-on-error -file-line-error
TEX_DIAPOSITIVAS = pdflatex -interaction=nonstopmode -halt-on-error -file-line-error
COMPILACION := $(abspath articulo/.compilacion)
export TEXFORMATS := $(COMPILACION):
export TEXINPUTS := ./IEEE-conference-template-062824/:

.PHONY: pdf diapositivas

pdf:
	mkdir -p "$(COMPILACION)"
	@if ! kpsewhich -format=fmt xelatex.fmt >/dev/null; then \
		cd "$(COMPILACION)" && xelatex -etex -ini -interaction=nonstopmode -halt-on-error -jobname=xelatex xelatex.ini > formato.log 2>&1 || \
		{ test -s "$(COMPILACION)/xelatex.fmt" || { cat "$(COMPILACION)/formato.log"; exit 1; }; }; \
	fi
	cd articulo && $(TEX) -output-directory=.compilacion articulo.tex
	cd "$(COMPILACION)" && BIBINPUTS=..: BSTINPUTS=..: bibtex articulo
	sed -i "s/\`\`/“/g; s/''/”/g; s/------/———/g; s/--/–/g" "$(COMPILACION)/articulo.bbl"
	cd articulo && $(TEX) -output-directory=.compilacion articulo.tex
	cd articulo && $(TEX) -output-directory=.compilacion articulo.tex
	cp "$(COMPILACION)/articulo.pdf" articulo/articulo.pdf

diapositivas: export TEXMFVAR := $(abspath presentacion/.compilacion)
diapositivas:
	mkdir -p presentacion/.compilacion
	cd presentacion && $(TEX_DIAPOSITIVAS) -output-directory=.compilacion presentacion.tex
	cd presentacion && $(TEX_DIAPOSITIVAS) -output-directory=.compilacion presentacion.tex
	cp presentacion/.compilacion/presentacion.pdf presentacion/presentacion.pdf

PUERTO ?= 8000
HOST ?= 127.0.0.1
PYTHON_BACKEND := $(abspath backend/.venv/bin/python)

.PHONY: instalar frontend api ejecutar verificar formato formato-check experimentos

experimentos:
	octave-cli --quiet --no-history --path backend/octave articulo/experimentos.m
	python3 articulo/generar_figuras.py

instalar:
	uv venv --python 3.13 --allow-existing backend/.venv
	uv pip sync --python "$(PYTHON_BACKEND)" backend/requirements.lock
	npm --prefix frontend ci

frontend:
	npm --prefix frontend run build

api:
	cd backend && "$(PYTHON_BACKEND)" -m uvicorn app.main:app --host "$(HOST)" --port "$(PUERTO)"

ejecutar: frontend
	$(MAKE) api

verificar: formato-check frontend
	octave-cli --quiet --no-history --path backend/octave backend/octave/verificar.m
	cd backend && "$(PYTHON_BACKEND)" -m unittest discover -s pruebas -v
	npm --prefix frontend run check

formato:
	ruff check --fix backend/app backend/pruebas backend/datos articulo/generar_figuras.py articulo/graficos
	ruff format backend/app backend/pruebas backend/datos articulo/generar_figuras.py articulo/graficos
	npm --prefix frontend run format

formato-check:
	ruff check backend/app backend/pruebas backend/datos articulo/generar_figuras.py articulo/graficos
	ruff format --check backend/app backend/pruebas backend/datos articulo/generar_figuras.py articulo/graficos
	npm --prefix frontend run format:check
