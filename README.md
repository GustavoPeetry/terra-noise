# Terra Noise · Calculus Terraformer

Laboratório interativo do artigo de Gustavo Gabriel André Petry para Cálculo Diferencial e Integral 3, UTFPR Campus Toledo. O mesmo campo de alturas alimenta o terreno 3D, as curvas de nível e a leitura do gradiente.

[**Abrir no GitHub Pages**](https://gustavopeetry.github.io/terra-noise/)

## Executar no Windows

Com Git e Node.js 24 instalados, execute no PowerShell:

```powershell
git clone https://github.com/GustavoPeetry/terra-noise.git
Set-Location terra-noise
npm.cmd ci
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1
```

Abra [http://127.0.0.1:4173/terra-noise/](http://127.0.0.1:4173/terra-noise/). Depois do clone, da instalação e do build, a apresentação funciona offline com o servidor local. Scripts, estilos e ícones são servidos pelo próprio projeto. O mapa e o inspetor continuam disponíveis sem WebGL.

Os ícones **?** explicam os termos e controles. Passe o mouse ou use Tab para ler. Em uma tela de toque, toque no ícone para abrir e toque de novo ou fora do balão para fechar.

Para desenvolvimento e validação:

```powershell
npm.cmd run dev
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
```

## Roteiro de três minutos

| Tempo | Ação | Observe |
| --- | --- | --- |
| 0:00–0:35 | Abra **Modo apresentação**. Troque **UTFPR** por **CALCULO3** e volte para **UTFPR**. | A mesma semente recupera o relevo quando as coordenadas e os parâmetros são mantidos. |
| 0:35–1:10 | Compare **1** e **3** camadas. Alterne de **Blocos** para **Suave**. | As camadas de peso ½ e ¼ acrescentam detalhes em escalas menores. |
| 1:10–2:15 | Ligue **Gradiente**, selecione uma encosta e pressione **Subida**, **Tangente** e **Descida**. | O produto escalar fica próximo de +‖∇H‖, 0 e −‖∇H‖, respectivamente. Compare as duas vistas. |
| 2:15–3:00 | Alterne entre **Perlin** e **Simplex**. Abra a **Célula do artigo**. | Compare os contornos com os mesmos parâmetros e confira a altura 0,25 no centro da célula. |

Para demonstrar as junções, use Perlin com uma camada, habilite **Grade base** e compare Linear, Cúbica e Quíntica na superfície suave.

## Do artigo ao código

| Seção | Implementação |
| --- | --- |
| 2.1 · Representação do terreno | [`math.ts`](src/math.ts) define a função de altura e a quantização. [`terrain-view.ts`](src/terrain-view.ts) amostra a superfície e as colunas. [`topography.ts`](src/topography.ts) interpola os cruzamentos das curvas em uma grade. |
| 2.2 · Perlin | [`math.ts`](src/math.ts) associa gradientes aos vértices globais, calcula produtos escalares e interpola as linhas e colunas da célula. |
| 2.3 · Simplex | [`math.ts`](src/math.ts) aplica a transformação de coordenadas, escolhe o triângulo e soma as três contribuições atenuadas pela distância. |
| 2.4 · Inclinação | [`math.ts`](src/math.ts) reúne as diferenças centrais em um gradiente aproximado. [`main.ts`](src/main.ts) liga o gradiente e o produto direcional ao ponto selecionado. |
| 2.5 · Camadas | [`math.ts`](src/math.ts) soma frequências de razão 2 e amplitudes de razão ½. |
| 2.6 · Aplicação | [`ui.ts`](src/ui.ts) e [`main.ts`](src/main.ts) ligam os controles e as duas vistas. |
| 3.1 · Exemplo | [`unit-cell.ts`](src/unit-cell.ts) chama o avaliador de Perlin com os quatro vetores da Tabela 1. |
| 3.2 · Demonstrações | O modo apresentação organiza semente, camadas, gradiente e comparação dos algoritmos. |

### Convenções

- As coordenadas globais são `x` e `y`. O norte do mapa é `+y` e sua borda inferior esquerda indica a origem da região. Uma região de 64 × 64 unidades é mantida de cada vez. Navegar preserva a posição relativa da seleção. As amostras nas bordas da superfície e do mapa usam as mesmas coordenadas globais. As colunas representam amostras nos centros de quadrados de 1 × 1.
- Com escala horizontal `L`, escala vertical `A` e `N` camadas, a altura é `H(x,y) = A × Σ[2⁻ᵏ × f(2ᵏx/L, 2ᵏy/L)]`, de `k = 0` a `N − 1`. Os valores iniciais são `L = 28`, `A = 23` e `N = 3`. As direções vêm de 16 vetores unitários e dependem da semente em UTF-8 e das coordenadas do vértice.
- Para Perlin, a base usa os produtos escalares interpolados diretamente, com pesos lineares, cúbicos ou quínticos. Para Simplex, cada contribuição usa `max(0, 0,5 − r²)⁴` e a soma recebe um fator fixo de `70 × 0,55`. Esse fator é uma escolha visual da V1 para aproximar as amplitudes. A escala de altura é global e independe dos extremos de cada região.
- Os blocos arredondam a elevação em passos de 0,9 unidade. A água aparece a partir de −0,9. As curvas têm intervalo de 2 unidades e as diferenças centrais usam passo 1/64. A grade opcional marca a primeira camada de Perlin. O inspetor sinaliza qualquer camada em que a amostra usada para estimar a derivada alcance uma junção linear.
- O ângulo de direção começa em `+x` e cresce no sentido anti-horário em direção a `+y`. O terreno 3D representa `+y` horizontal no sentido de `−z` do Three.js.

## Referências dos algoritmos

- Ken Perlin. [An Image Synthesizer](https://doi.org/10.1145/325165.325247), 1985.
- Ken Perlin. [Improving Noise](https://doi.org/10.1145/566654.566636), 2002.
- Stefan Gustavson. [Simplex Noise Demystified](https://itn-web.it.liu.se/~stegu76/TNM084-2019/simplexnoise.pdf), 2005.

## Publicação e licença

O [fluxo do GitHub Actions](.github/workflows/pages.yml) instala pelo lockfile, roda as verificações e publica `dist` no GitHub Pages a partir de `main`.

A escolha da licença deste projeto fica a cargo do autor. As dependências seguem suas respectivas licenças.
