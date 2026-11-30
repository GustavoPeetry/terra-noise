import { help } from './help';

const term = (label: string, markup: string, description: string) =>
  `<span class="term">${markup}${help(label, description)}</span>`;

export const layout = `
  <header class="site-header">
    <div class="brand">
      <img src="${import.meta.env.BASE_URL}terra-noise.svg" alt="" width="43" height="43">
      <div><strong>Terra Noise</strong><span>Calculus Terraformer</span></div>
    </div>
    <div class="header-course">UTFPR TOLEDO <span></span> CÁLCULO 3</div>
    ${term('o modo apresentação', `<button id="presentation" class="presentation" type="button" aria-expanded="false" aria-controls="guide"><span aria-hidden="true">▷</span> Modo apresentação</button>`, 'Abre um roteiro de quatro etapas para demonstrar o terreno.')}
  </header>
  <main class="shell">
    <section class="intro">
      <div>
        <p class="eyebrow">LABORATÓRIO DE RELEVO PROCEDURAL</p>
        <h1>Explore a matemática do terreno.</h1>
      </div>
      ${term('a célula do artigo', `<button id="article-link" class="text-button" type="button">Célula do artigo <span aria-hidden="true">↗</span></button>`, 'Abre o exemplo de Perlin com quatro vértices e altura calculada.')}
    </section>
    <section id="guide" class="guide" aria-label="Roteiro de apresentação" hidden>
      <div class="guide-top">
        <div id="steps" class="segmented guide-steps" aria-label="Etapas do roteiro">
          ${term('a etapa de semente', `<button type="button" data-step="0">Semente</button>`, 'Troque a semente e depois recupere o relevo inicial.')}
          ${term('a etapa de camadas', `<button type="button" data-step="1">Camadas</button>`, 'Compare os detalhes do terreno com uma e três camadas.')}
          ${term('a etapa de direção', `<button type="button" data-step="2">Direção</button>`, 'Compare a inclinação em três direções no mesmo ponto.')}
          ${term('a etapa de algoritmos', `<button type="button" data-step="3">Algoritmos</button>`, 'Compare Perlin e Simplex com a mesma semente.')}
        </div>
        <button id="guide-next" type="button">Próxima etapa <span aria-hidden="true">→</span></button>
      </div>
      <p id="guide-help" aria-live="polite"></p>
    </section>

    <div class="workspace">
      <aside class="card settings" aria-label="Controles do terreno">
        <div class="card-title"><span class="icon" aria-hidden="true">☷</span><h2>Parâmetros</h2>${help('os parâmetros', 'Controles para gerar e explorar o relevo.')}</div>
        <div class="settings-group" id="seed-group">
          ${term('a semente do mundo', `<label for="seed">Semente do mundo</label>`, 'O mesmo texto recria o relevo com os mesmos parâmetros.')}
          <form id="seed-form" class="seed-form">
            <input id="seed" name="seed" value="UTFPR" maxlength="80" required spellcheck="false">
            <button type="submit" title="Aplicar semente" aria-label="Aplicar semente">↵</button>
          </form>
          <div class="seed-options">
            <button type="button" data-seed="UTFPR">UTFPR</button>
            <button type="button" data-seed="CALCULO3">CALCULO3</button>
          </div>
        </div>
        <div class="settings-group" id="algorithm-group">
          ${term('o algoritmo', `<span class="label">Algoritmo</span>`, 'Escolhe como as alturas são calculadas.')}
          <div class="segmented" aria-label="Algoritmo">
            ${term('Perlin', `<button type="button" data-algorithm="perlin" aria-pressed="true">Perlin</button>`, 'Combina gradientes nos quatro cantos de uma grade quadrada.')}
            ${term('Simplex', `<button type="button" data-algorithm="simplex" aria-pressed="false">Simplex</button>`, 'Combina gradientes em triângulos, com peso menor à distância.')}
          </div>
          <div class="fade-label">${term('a suavização do Perlin', `<label for="fade">Suavização do Perlin</label>`, 'Linear pode marcar as emendas. Cúbica suaviza a inclinação. Quíntica suaviza também a curvatura.')}</div>
          <select id="fade">
            <option value="linear">Linear</option><option value="cubic">Cúbica</option><option value="quintic" selected>Quíntica</option>
          </select>
        </div>
        <div class="settings-group" id="layers-group">
          <div class="label-row">${term('as camadas de ruído', `<label for="layers">Camadas de ruído</label>`, 'Mais camadas acrescentam detalhes menores ao relevo.')}<output id="layers-value" for="layers">3</output></div>
          <input type="range" id="layers" min="1" max="5" value="3">
          <div class="layer-presets">
            ${term('os pesos das camadas', `<output id="weights" for="layers">1 + ½ + ¼</output>`, 'Cada camada tem metade da amplitude e o dobro da frequência da anterior.')}
            <div><button type="button" data-layers="1" aria-label="Uma camada">1</button><button type="button" data-layers="3" aria-label="Três camadas">3</button></div>
          </div>
          <div class="label-row scale-label">${term('a escala horizontal', `<label for="horizontal">Escala horizontal</label>`, 'Valores maiores espaçam colinas e vales.')}<output id="horizontal-value" for="horizontal">28</output></div>
          <input type="range" id="horizontal" min="12" max="64" value="28">
          <div class="label-row scale-label">${term('a escala vertical', `<label for="vertical">Escala vertical</label>`, 'Valores maiores acentuam picos e depressões.')}<output id="vertical-value" for="vertical">23</output></div>
          <input type="range" id="vertical" min="6" max="36" value="23">
        </div>
        <div class="settings-group region-group">
          <div class="label-row">${term('a região', `<span class="label">Região</span>`, 'As setas mudam a área de 64 × 64. A casa volta à origem.')}<output id="region-value">[0, 0]</output></div>
          <div class="region-controls" aria-label="Navegar entre regiões">
            <button type="button" data-region="-1,0" aria-label="Região oeste">←</button>
            <button type="button" data-region="0,1" aria-label="Região norte">↑</button>
            <button type="button" data-region="0,-1" aria-label="Região sul">↓</button>
            <button type="button" data-region="1,0" aria-label="Região leste">→</button>
            <button id="region-home" type="button" title="Voltar à região de origem" aria-label="Voltar à região de origem">⌂</button>
          </div>
        </div>
      </aside>

      <section class="card terrain-card" aria-labelledby="terrain-title">
        <div class="card-title view-title">
          <div><span class="icon" aria-hidden="true">◇</span><h2 id="terrain-title">Terreno 3D</h2>${help('o terreno 3D', 'Arraste para girar, amplie com rolagem ou pinça e selecione com um toque ou clique.')}</div>
          <div class="segmented view-switch" aria-label="Representação do terreno">
            ${term('a vista em blocos', `<button type="button" data-view="blocks" aria-pressed="true">Blocos</button>`, 'Arredonda as alturas em degraus de 0,9 unidade.')}
            ${term('a vista suave', `<button type="button" data-view="smooth" aria-pressed="false">Suave</button>`, 'Mostra uma superfície que une as alturas amostradas.')}
          </div>
        </div>
        <div id="world" class="world">
          <span id="world-region" class="world-chip">REGIÃO (0, 0)</span>
          <button id="reset-view" type="button" title="Restaurar câmera" aria-label="Restaurar câmera">↺</button>
          <p id="webgl-fallback" class="fallback" hidden>O 3D está indisponível neste navegador. Explore o terreno no mapa topográfico.</p>
          <div class="world-scale">64 × 64 u</div>
        </div>
        <div class="view-footer"><span class="mouse-hint">Arraste para girar · Role para ampliar · Clique para selecionar</span><span class="touch-hint">Arraste para girar · Use a pinça para ampliar · Toque para selecionar</span></div>
      </section>

      <section class="card map-card" aria-labelledby="map-title">
        <div class="card-title view-title">
          <div><span class="icon" aria-hidden="true">◎</span><h2 id="map-title">Mapa topográfico</h2>${help('o mapa topográfico', 'Cada curva une pontos da mesma altura. Curvas próximas indicam encostas íngremes.')}</div>
          ${term('o intervalo entre curvas', `<span class="interval">Δh = 2 u</span>`, 'A altura muda 2 unidades de uma curva para a seguinte.')}
        </div>
        <div class="map-wrap">
          <canvas id="topography" tabindex="0" aria-label="Mapa topográfico. Clique ou use as setas para mover o ponto selecionado."></canvas>
          <div class="north" aria-hidden="true">N <span>↑</span></div>
          <span class="map-axis" id="map-axis" aria-hidden="true"></span>
        </div>
        <div class="map-legend" aria-label="Escala de altitude">
          <span>Baixa</span><i></i>${term('a escala de altitude', `<span>Alta</span>`, 'Azul indica áreas baixas. Bege indica áreas altas.')}<span class="pin-legend"><b></b>${term('o marcador do ponto', `<span>Ponto</span>`, 'O marcador e a seta localizam a seleção no mapa.')}</span>
        </div>
        <div class="view-footer map-controls">
          ${term('o gradiente', `<label class="check"><input type="checkbox" id="gradients"> Gradiente</label>`, 'Desenha setas para a direção de maior subida.')}
          ${term('a grade base', `<label class="check"><input type="checkbox" id="grid"> Grade base</label>`, 'Mostra as bordas das células da primeira camada de Perlin.')}
        </div>
      </section>

      <section class="card inspector" id="direction-group" aria-labelledby="inspector-title">
        <div class="point-inspector">
          <div class="card-title"><span class="icon" aria-hidden="true">⊕</span><div class="heading-term"><h2 id="inspector-title">Ponto selecionado</h2>${help('o ponto selecionado', 'Mostra a posição e as medidas do mesmo ponto nas duas vistas.')}</div><span class="point-badge">${term('as coordenadas', `<span id="coordinates"></span>`, 'Posição global (x | y) no plano do mapa.')}</span></div>
          <dl class="metrics">
            <div><dt>${term('a altura H', `<span>Altura H</span>`, 'Elevação do ponto antes do arredondamento em blocos.')}</dt><dd id="height"></dd></div>
            <div><dt>${term('a derivada em x', `<span>∂H/∂x</span>`, 'Variação da altura por unidade na direção +x (leste).')}</dt><dd id="dx"></dd></div>
            <div><dt>${term('a derivada em y', `<span>∂H/∂y</span>`, 'Variação da altura por unidade na direção +y (norte).')}</dt><dd id="dy"></dd></div>
            <div><dt>${term('a norma do gradiente', `<span>‖∇H‖</span>`, 'Inclinação máxima local, sempre maior ou igual a zero.')}</dt><dd id="norm"></dd></div>
          </dl>
          <p class="muted" id="derivative-note">Derivadas aproximadas por ${term('as diferenças centrais', `<span>diferenças centrais</span>`, 'Estima a inclinação usando alturas dos dois lados do ponto.')}.</p>
          <p id="join-note" class="warning" hidden>Junção da grade linear. A derivada pode não estar definida aqui.</p>
        </div>
        <div class="direction-inspector">
          <div class="card-title">
            <span class="icon" aria-hidden="true">↗</span><div class="heading-term"><h2>Derivada direcional</h2>${help('a derivada direcional', 'Mede a taxa de mudança da altura na direção da seta.')}</div><span class="direction-result">${term('o produto ∇H · u', `<span>∇H · u ≈ <strong id="direction-result"></strong></span>`, 'Resultado positivo indica subida. Negativo indica descida.')}</span>
          </div>
          <div class="direction-body">
            <div class="compass" role="img" aria-label="Direção da seta unitária no plano"><span class="compass-y">+y</span><span class="compass-x">+x</span><i id="needle"></i></div>
            <div class="direction-controls">
              <div class="label-row">${term('o ângulo da seta unitária', `<label for="angle">Ângulo da seta unitária</label>`, 'Gira a seta. 0° aponta a leste e 90° aponta a norte.')}<output id="angle-value" for="angle">0°</output></div>
              <input id="angle" type="range" min="0" max="360" step="0.1" value="0">
              <div class="direction-buttons">
                ${term('a maior subida', `<button type="button" data-direction="0">Subida</button>`, 'Alinha a seta com o gradiente e maximiza a subida.')}
                ${term('a direção tangente', `<button type="button" data-direction="90">Tangente</button>`, 'Gira 90° em relação ao gradiente. A variação local fica perto de zero.')}
                ${term('a maior descida', `<button type="button" data-direction="180">Descida</button>`, 'Aponta no sentido oposto ao gradiente, para a maior descida.')}
              </div>
            </div>
          </div>
          <p id="flat-note" class="muted" hidden>O gradiente é nulo nesta aproximação. Todas as direções têm variação próxima de zero.</p>
        </div>
      </section>
    </div>
    <section id="article" class="card article" aria-labelledby="article-toggle">
      <div class="article-heading">
        <span class="icon" aria-hidden="true">⊞</span>
        ${term('a célula unitária', `<button type="button" id="article-toggle" aria-expanded="false" aria-controls="article-body">Célula unitária do artigo</button>`, 'Mostra como os quatro cantos de um quadrado de lado 1 determinam a altura.')}
        <span class="article-summary-note">§ 3.1 · ${term('os produtos escalares e a interpolação', `<span>Produtos escalares e interpolação</span>`, 'Cada produto mede a contribuição de um canto. A interpolação combina os quatro valores.')}</span>
      </div>
      <div class="article-body" id="article-body" hidden>
        <div class="cell-visual">
          <canvas id="cell" width="340" height="340" tabindex="0" aria-label="Célula unitária. Clique, arraste ou use as setas para mover o ponto."></canvas>
        </div>
        <div class="article-data">
          <div class="article-data-head">
            <div>${term('o ponto avaliado', `<span class="label">Ponto avaliado</span>`, 'Posição atual dentro da célula. Toque ou arraste o ponto para alterar.')}<strong id="cell-point"></strong></div>
            ${term('como voltar ao centro', `<button type="button" id="center-cell">Voltar ao centro</button>`, 'Restaura o exemplo em (0,5 | 0,5).')}
          </div>
          <table>
            <thead><tr><th scope="col">${term('o vértice', `<span>Vértice</span>`, 'Cada canto da célula.')}</th><th scope="col">${term('o vetor G', `<span>Vetor G</span>`, 'Vetor de gradiente atribuído ao vértice.')}</th><th scope="col">${term('o deslocamento D', `<span>Deslocamento D</span>`, 'Vetor do vértice ao ponto avaliado.')}</th><th scope="col">${term('o produto G · D', `<span>G · D</span>`, 'Produto escalar que mede a contribuição do vértice.')}</th></tr></thead>
            <tbody id="cell-rows"></tbody>
          </table>
          <p class="muted cell-interpolation">${term('o cálculo da interpolação', `<span id="cell-interpolation"></span>`, 'Os pesos da quíntica determinam como combinar os valores em x e y.')}</p>
          <p class="cell-height">${term('a altura final', `<span>Altura final</span>`, 'Altura resultante da interpolação dos quatro cantos.')} <strong id="cell-height"></strong></p>
        </div>
      </div>
    </section>
    <footer class="site-footer">
      <div class="institution">
        <img src="${import.meta.env.BASE_URL}utfpr.png" width="1024" height="407" alt="Universidade Tecnológica Federal do Paraná">
        <div>
          <strong>UTFPR Campus Toledo</strong>
          <span>Cálculo Diferencial e Integral 3</span>
        </div>
      </div>
      <div class="credits">
        <span><strong>Aluno</strong> Gustavo Gabriel André Petry</span>
        <span><strong>Orientação</strong> Prof.ª Dione Ines Christ Milani</span>
      </div>
    </footer>
  </main>
`;
