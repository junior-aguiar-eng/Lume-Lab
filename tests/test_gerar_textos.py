"""A geração offline deve preservar a data de consulta de cada texto."""
import json
from pathlib import Path
from unittest import TestCase
from unittest.mock import patch

from tools import gerar_textos as gerador


def ler_textos(js):
    return json.JSONDecoder().raw_decode(js.split('  L.textos = ', 1)[1])[0]


class Geracao(TestCase):
    def test_datas_e_acervo(self):
        arquivo = Path(__file__).resolve().parents[1] / 'js/data/textos.js'
        js = arquivo.read_text(encoding='utf-8')
        textos = ler_textos(js)
        for dia in ('2026-12-12', '2027-01-01'):
            with self.subTest(dia=dia):
                saida = gerador.gerar(textos.copy(), dia)
                self.assertIn('em ' + dia, saida.splitlines()[0])
                self.assertEqual(ler_textos(saida), textos)
                self.assertEqual(saida.splitlines()[1:], js.splitlines()[1:])

    def test_fonte_manual_sem_data_bloqueia_geracao(self):
        with patch.dict(gerador.TEXTO_MANUAL, {'exemplo': {}}):
            with self.assertRaisesRegex(ValueError, 'pendente para exemplo'):
                gerador.gerar({}, '2027-01-01')
