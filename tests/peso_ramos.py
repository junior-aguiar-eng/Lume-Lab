"""ARQ-6B. Diagnóstico estático sobre o build atual, sem gerar uma nova distribuição.

Execute npm run build e python tests/peso_ramos.py. As remoções para estimar
volumes ocorrem só em memória. Os trechos isolados não são aplicações executáveis.
"""
import gzip
import json
import subprocess
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'dist/site'
BOOT = b'LUME.ui.boot();'
REGISTRO = b'LUME.registry.register('


def peso(bloco):
    return len(gzip.compress(bloco, compresslevel=9, mtime=0))


def retirar(bloco, trechos):
    for trecho in trechos:
        if bloco.count(trecho) != 1:
            raise ValueError('Regerar o site e conferir a composição do JS')
        bloco = bloco.replace(trecho, b'')
    return bloco


def medir(total):
    script, = SITE.glob('*.js')
    base = script.read_bytes()
    if base.count(BOOT) != 1:
        raise ValueError('Rever o ponto de inicialização do site')
    fixo = sum(peso(p.read_bytes()) for p in SITE.iterdir() if p != script)
    grupos = defaultdict(list)
    modulos = []
    for caminho in sorted((ROOT / 'js/modules').glob('*/*.js')):
        codigo = caminho.read_bytes()
        grupos[caminho.parent.name].append(codigo)
        modulos.append(codigo)
    fontes = [(ROOT / 'js/data' / nome).read_bytes() for nome in ('normas.js', 'textos.js')]
    fontes_extras = []
    extra = subprocess.check_output(['node', str(ROOT / 'tests/carga_acervo.js'), str(total)])
    for linha in extra.splitlines(keepends=True):
        if linha.startswith(REGISTRO) and linha.endswith(b');\n'):
            modulo = json.loads(linha[len(REGISTRO):-3])
            grupos[modulo['area']].append(linha)
        elif linha.startswith(b'Object.assign(LUME.'):
            fontes_extras.append(linha)
        else:
            raise ValueError('Rever o formato do gerador da ARQ-6A')
    if sum(map(len, grupos.values())) != total:
        raise ValueError('Total de módulos divergente')

    # Comprimir de novo após cada recorte. O gzip não é aditivo.
    sem_modulos = retirar(base, modulos)
    return {
        'laboratorios': total,
        'siteGzip': fixo + peso(base.replace(BOOT, extra + BOOT)),
        'siteSemModulosGzip': fixo + peso(sem_modulos.replace(BOOT, b''.join(fontes_extras) + BOOT)),
        'fontesIsoladasGzip': peso(b'\n;\n'.join(fontes + fontes_extras)),
        'modulosPorArea': {
            area: {'quantidade': len(blocos), 'gzip': peso(b'\n;\n'.join(blocos))}
            for area, blocos in grupos.items()
        }
    }


if __name__ == '__main__':
    print(json.dumps([medir(n) for n in (14, 100, 500)], indent=2))
