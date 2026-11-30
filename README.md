<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/utfpr-tema-escuro.png">
    <img src="public/utfpr.png" width="180" alt="Universidade Tecnológica Federal do Paraná">
  </picture>
</p>

# Terra Noise · Calculus Terraformer

Repositório do projeto **Terra Noise**, desenvolvido por **Gustavo Gabriel André Petry** sob orientação da **professora Dione Ines Christ Milani**, para a disciplina de **Cálculo Diferencial e Integral 3** da **Universidade Tecnológica Federal do Paraná (UTFPR), Campus Toledo**.

O software acompanha o artigo *Geração procedural de terrenos infinitos em jogos digitais: uma aplicação de funções multivariáveis e campos vetoriais no algoritmo Perlin Noise* (2026). O objetivo é explorar uma função de duas variáveis por meio do relevo 3D, das curvas de nível e da variação local da altura.

[**Abrir o laboratório no GitHub Pages**](https://gustavopeetry.github.io/terra-noise/)

## Método

Uma função de altura definida em coordenadas globais alimenta o mapa topográfico, a malha 3D e as colunas de blocos. O algoritmo Perlin interpola produtos escalares calculados nos vértices de uma grade quadrada. O Simplex soma as contribuições dos vértices de uma célula triangular, atenuadas pela distância. Em ambos, os vetores de gradiente usados para gerar o ruído são escolhidos entre 16 direções unitárias a partir da semente em UTF-8 e das coordenadas do vértice.

Com escala horizontal $L$, escala vertical $A$ e $N$ camadas, a elevação é dada por

$$
H(x,y) = A \sum_{k=0}^{N-1} 2^{-k} f\left(\frac{2^k x}{L}, \frac{2^k y}{L}\right).
$$

A função $f$ é o ruído-base selecionado. A cada camada, a frequência dobra e a amplitude cai à metade. A implementação de Simplex usa uma escala fixa de $70 \times 0{,}55$ na soma das contribuições para aproximar visualmente sua amplitude à de Perlin. A escala de amplitude é comum a todas as regiões.

O inspetor estima as derivadas parciais de $H$ por diferenças centrais com passo $h = 1/64$ unidade. Para um vetor unitário $\mathbf{u} = (\cos\theta,\sin\theta)$, a derivada direcional é dada por $D_{\mathbf{u}}H = \nabla H \cdot \mathbf{u}$ onde $H$ é diferenciável. Quando $\nabla H \ne 0$, a direção do gradiente dá a maior taxa local de subida. A direção oposta dá a maior descida e a tangente à curva de nível tem taxa nula. No modo Perlin linear, o inspetor sinaliza a proximidade de junções em que a derivada pode não existir.

### Parâmetros iniciais e discretização

| Elemento | Valor ou convenção |
| --- | --- |
| Semente, algoritmo e suavização | **UTFPR**, **Perlin**, **Quíntica** |
| Camadas e escalas | **3** camadas, $L = 28$ e $A = 23$ |
| Região inicial | $(0,0)$. Cada região mede 64 × 64 unidades. O canto inferior esquerdo do mapa é a origem da região e o norte é $+y$. |
| Superfície suave e curvas de nível | Grade com 128 subdivisões por eixo. As curvas são estimadas a partir de cruzamentos interpolados e espaçadas a cada 2 unidades de altura. |
| Blocos e água | Colunas de base 1 × 1, com altura amostrada no centro e arredondada em passos de 0,9 unidade. Nível nominal da água em −0,9 unidade. |

O termo *terrenos infinitos* no título do artigo descreve a geração sob demanda em coordenadas globais. A interface mantém uma região ativa por vez e aceita índices de −9.999 a 9.999 em cada eixo. As dimensões são unidades do modelo. A comparação de algoritmos é visual e usa parâmetros controlados.

## Executar no Windows

Com Git e Node.js 24 instalados, execute no PowerShell.

```powershell
git clone https://github.com/GustavoPeetry/terra-noise.git
Set-Location terra-noise
npm.cmd ci
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1
```

Abra [a aplicação local](http://127.0.0.1:4173/terra-noise/). Após instalar as dependências e gerar o build, o servidor local funciona sem internet. Com WebGL indisponível, o mapa e o inspetor continuam acessíveis.

Os ícones **?** explicam os termos e controles. Passe o mouse ou use Tab. Em uma tela de toque, toque no ícone para abrir e toque nele novamente ou fora do balão para fechar.

## Roteiro de apresentação

Inicie na região $(0,0)$, com a configuração da tabela acima. Para documentar a demonstração, registre a revisão do código com `git rev-parse --short HEAD` e anote a semente, o algoritmo, a suavização, as escalas, as camadas e as coordenadas do ponto inspecionado.

| Tempo | Ação | Resultado a conferir |
| --- | --- | --- |
| 0:00–0:35 | Abra **Modo apresentação**. Troque **UTFPR** por **CALCULO3** e volte para **UTFPR**. | A mesma semente recupera o relevo quando os demais parâmetros e as coordenadas são mantidos. |
| 0:35–1:10 | Compare **1** e **3** camadas. Alterne entre **Blocos** e **Suave**. | As camadas de peso ½ e ¼ acrescentam detalhes em escalas menores. |
| 1:10–2:15 | Ligue **Gradiente**, selecione uma encosta e pressione **Subida**, **Tangente** e **Descida**. | No mesmo ponto, os valores estimados são próximos de $+\lVert\nabla H\rVert$, $0$ e $-\lVert\nabla H\rVert$, respectivamente. Confira o marcador nas duas vistas. |
| 2:15–3:00 | Alterne entre **Perlin** e **Simplex** e abra a **Célula do artigo**. | Compare as formas com a mesma semente e escalas. No centro da célula, os produtos escalares são 0,5, 0,5, −0,5 e 0,5, e a altura interpolada é 0,25. |

Para demonstrar as junções, use Perlin com uma camada, ative **Grade base** e compare as opções **Linear**, **Cúbica** e **Quíntica** na superfície suave.

## Relação entre o artigo e o código

| Seção | Implementação |
| --- | --- |
| 2.1 · Representação do terreno | [Função de altura](src/math.ts), [amostragem 3D e quantização visual](src/terrain-view.ts) e [curvas de nível](src/topography.ts). |
| 2.2 · Perlin e suavização | [Produtos escalares e interpolação em grade quadrada](src/math.ts). |
| 2.3 · Simplex | [Transformação de coordenadas, seleção do triângulo e atenuação das contribuições](src/math.ts). |
| 2.4 · Gradiente e inclinação | [Diferenças centrais e produto direcional](src/math.ts) exibidos no [inspetor](src/main.ts). |
| 2.5 · Camadas de ruído | [Soma ponderada com frequências dobradas e amplitudes reduzidas à metade](src/math.ts). |
| 2.6 · Proposta de aplicação | [Interface e controles](src/ui.ts) e [sincronização das vistas](src/main.ts). |
| 3.1 · Exemplo numérico | [Célula interativa](src/unit-cell.ts) com os quatro vetores da Tabela 1 do artigo. |
| 3.2 · Demonstrações | [Modo apresentação](src/main.ts) e roteiro de reprodução acima. |

## Validação

Após `npm.cmd ci`, execute as verificações abaixo.

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
```

A [suíte de testes](tests/math.test.ts) verifica a reprodução por semente para Perlin e Simplex, as amostras nas bordas de regiões adjacentes, os pesos e frequências das camadas, as derivadas de um plano de gradiente conhecido, o cálculo de 0,25 na célula do artigo e o efeito da suavização. O [fluxo do GitHub Actions](.github/workflows/pages.yml) roda essas verificações e publica o build da branch `main` no GitHub Pages.

## Referências

- PETRY, Gustavo Gabriel André. **Geração procedural de terrenos infinitos em jogos digitais: uma aplicação de funções multivariáveis e campos vetoriais no algoritmo Perlin Noise**. Artigo da disciplina de Cálculo Diferencial e Integral 3, Universidade Tecnológica Federal do Paraná, Campus Toledo, 2026.
- PERLIN, Ken. An image synthesizer. **ACM SIGGRAPH Computer Graphics**, v. 19, n. 3, p. 287–296, 1985. [DOI 10.1145/325165.325247](https://doi.org/10.1145/325165.325247)
- PERLIN, Ken. Improving noise. **ACM Transactions on Graphics**, v. 21, n. 3, p. 681–682, 2002. [DOI 10.1145/566654.566636](https://doi.org/10.1145/566654.566636)
- GUSTAVSON, Stefan. **Simplex noise demystified**. Linköping University, 2005. [Relatório técnico](https://itn-web.it.liu.se/~stegu76/TNM084-2019/simplexnoise.pdf)

A marca identifica a instituição de vínculo do projeto. [Identidade visual da UTFPR](https://www.utfpr.edu.br/comunicacao/design/marca-da-utfpr/)

## Licença

O código-fonte e a documentação original do Terra Noise são distribuídos sob a [Licença MIT](LICENSE). A licença permite usar, modificar e redistribuir o software, desde que o aviso de direitos autorais e o texto da licença sejam preservados.

As dependências seguem suas respectivas licenças. Os arquivos da marca institucional são regidos pelas [diretrizes de uso da marca UTFPR](https://www.utfpr.edu.br/comunicacao/design/marca-da-utfpr/).
