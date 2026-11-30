export const layout = `
  <header class="site-header">
    <div class="brand">
      <img src="${import.meta.env.BASE_URL}terra-noise.svg" alt="" width="43" height="43">
      <div><strong>Terra Noise</strong><span>Calculus Terraformer</span></div>
    </div>
    <div class="header-course">UTFPR TOLEDO <span></span> CÁLCULO 3</div>
    <button id="presentation" class="presentation" type="button" aria-expanded="false"><span aria-hidden="true">▷</span> Modo apresentação</button>
  </header>
  <main class="shell">
    <section class="intro">
      <div>
        <p class="eyebrow">LABORATÓRIO DE RELEVO PROCEDURAL</p>
        <h1>Explore a matemática do terreno.</h1>
      </div>
      <button id="article-link" class="text-button" type="button">Célula do artigo <span aria-hidden="true">↗</span></button>
    </section>
    <section id="guide" class="guide" aria-label="Roteiro de apresentação" hidden>
      <div class="guide-top">
        <div id="steps" class="segmented guide-steps" aria-label="Etapas do roteiro">
          <button type="button" data-step="0">Semente</button>
          <button type="button" data-step="1">Camadas</button>
          <button type="button" data-step="2">Direção</button>
          <button type="button" data-step="3">Algoritmos</button>
        </div>
        <button id="guide-next" type="button">Próxima etapa <span aria-hidden="true">→</span></button>
      </div>
      <p id="guide-help" aria-live="polite"></p>
    </section>

    <div class="workspace">
      <aside class="card settings" aria-label="Controles do terreno">
        <div class="card-title"><span class="icon" aria-hidden="true">☷</span><h2>Parâmetros</h2></div>
        <div class="settings-group" id="seed-group">
          <label for="seed">Semente do mundo</label>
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
          <span class="label">Algoritmo</span>
          <div class="segmented" aria-label="Algoritmo">
            <button type="button" data-algorithm="perlin" aria-pressed="true">Perlin</button>
            <button type="button" data-algorithm="simplex" aria-pressed="false">Simplex</button>
          </div>
          <label class="fade-label" for="fade">Suavização do Perlin</label>
          <select id="fade">
            <option value="linear">Linear</option><option value="cubic">Cúbica</option><option value="quintic" selected>Quíntica</option>
          </select>
        </div>
        <div class="settings-group" id="layers-group">
          <div class="label-row"><label for="layers">Camadas de ruído</label><output id="layers-value" for="layers">3</output></div>
          <input type="range" id="layers" min="1" max="5" value="3">
          <div class="layer-presets">
            <output id="weights" for="layers">1 + ½ + ¼</output>
            <div><button type="button" data-layers="1" aria-label="Uma camada">1</button><button type="button" data-layers="3" aria-label="Três camadas">3</button></div>
          </div>
          <div class="label-row scale-label"><label for="horizontal">Escala horizontal</label><output id="horizontal-value" for="horizontal">28</output></div>
          <input type="range" id="horizontal" min="12" max="64" value="28">
          <div class="label-row scale-label"><label for="vertical">Escala vertical</label><output id="vertical-value" for="vertical">23</output></div>
          <input type="range" id="vertical" min="6" max="36" value="23">
        </div>
        <div class="settings-group region-group">
          <div class="label-row"><span class="label">Região</span><output id="region-value">[0, 0]</output></div>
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
          <div><span class="icon" aria-hidden="true">◇</span><h2 id="terrain-title">Terreno 3D</h2></div>
          <div class="segmented view-switch" aria-label="Representação do terreno">
            <button type="button" data-view="blocks" aria-pressed="true">Blocos</button>
            <button type="button" data-view="smooth" aria-pressed="false">Suave</button>
          </div>
        </div>
        <div id="world" class="world">
          <span id="world-region" class="world-chip">REGIÃO (0, 0)</span>
          <button id="reset-view" type="button" title="Restaurar câmera" aria-label="Restaurar câmera">↺</button>
          <p id="webgl-fallback" class="fallback" hidden>O 3D está indisponível neste navegador. Explore o terreno no mapa topográfico.</p>
          <div class="world-scale">64 × 64 u</div>
        </div>
        <div class="view-footer"><span>Arraste para orbitar · Role para zoom · Clique para selecionar</span></div>
      </section>

      <section class="card map-card" aria-labelledby="map-title">
        <div class="card-title view-title">
          <div><span class="icon" aria-hidden="true">◎</span><h2 id="map-title">Mapa topográfico</h2></div>
          <span class="interval">Δh = 2 u</span>
        </div>
        <div class="map-wrap">
          <canvas id="topography" tabindex="0" aria-label="Mapa topográfico. Clique ou use as setas para mover o ponto selecionado."></canvas>
          <div class="north" aria-hidden="true">N <span>↑</span></div>
          <span class="map-axis" id="map-axis" aria-hidden="true"></span>
        </div>
        <div class="map-legend" aria-label="Escala de altitude">
          <span>Baixa</span><i></i><span>Alta</span><span class="pin-legend"><b></b> Ponto</span>
        </div>
        <div class="view-footer map-controls">
          <label class="check"><input type="checkbox" id="gradients"> Gradiente</label>
          <label class="check"><input type="checkbox" id="grid"> Grade base</label>
        </div>
      </section>

      <section class="card inspector" id="direction-group" aria-labelledby="inspector-title">
        <div class="point-inspector">
          <div class="card-title"><span class="icon" aria-hidden="true">⊕</span><h2 id="inspector-title">Ponto selecionado</h2><span class="point-badge" id="coordinates"></span></div>
          <dl class="metrics">
            <div><dt>Altura H</dt><dd id="height"></dd></div>
            <div><dt>∂H/∂x</dt><dd id="dx"></dd></div>
            <div><dt>∂H/∂y</dt><dd id="dy"></dd></div>
            <div><dt>‖∇H‖</dt><dd id="norm"></dd></div>
          </dl>
          <p class="muted" id="derivative-note">Derivadas aproximadas por diferenças centrais.</p>
          <p id="join-note" class="warning" hidden>Junção da grade linear. A derivada pode não estar definida aqui.</p>
        </div>
        <div class="direction-inspector">
          <div class="card-title">
            <span class="icon" aria-hidden="true">↗</span><h2>Derivada direcional</h2><span class="direction-result">∇H · u ≈ <strong id="direction-result"></strong></span>
          </div>
          <div class="direction-body">
            <div class="compass" role="img" aria-label="Direção da seta unitária no plano"><span class="compass-y">+y</span><span class="compass-x">+x</span><i id="needle"></i></div>
            <div class="direction-controls">
              <div class="label-row"><label for="angle">Ângulo da seta unitária</label><output id="angle-value" for="angle">0°</output></div>
              <input id="angle" type="range" min="0" max="360" step="0.1" value="0">
              <div class="direction-buttons">
                <button type="button" data-direction="0">Subida</button>
                <button type="button" data-direction="90">Tangente</button>
                <button type="button" data-direction="180">Descida</button>
              </div>
            </div>
          </div>
          <p id="flat-note" class="muted" hidden>O gradiente é nulo nesta aproximação. Todas as direções têm variação próxima de zero.</p>
        </div>
      </section>
    </div>
    <details id="article" class="card article">
      <summary><span class="icon" aria-hidden="true">⊞</span><span>Célula unitária do artigo</span><span class="article-summary-note">§ 3.1 · Produtos escalares e interpolação</span></summary>
      <div class="article-body">
        <div class="cell-visual">
          <canvas id="cell" width="340" height="340" tabindex="0" aria-label="Célula unitária. Clique, arraste ou use as setas para mover o ponto."></canvas>
        </div>
        <div class="article-data">
          <div class="article-data-head">
            <div><div class="label">Ponto avaliado</div><strong id="cell-point"></strong></div>
            <button type="button" id="center-cell">Voltar ao centro</button>
          </div>
          <table>
            <thead><tr><th scope="col">Vértice</th><th scope="col">Vetor G</th><th scope="col">Deslocamento D</th><th scope="col">G · D</th></tr></thead>
            <tbody id="cell-rows"></tbody>
          </table>
          <p class="muted" id="cell-interpolation"></p>
          <p class="cell-height">Altura final <strong id="cell-height"></strong></p>
        </div>
      </div>
    </details>
    <footer class="site-footer"><span>UTFPR Campus Toledo · Cálculo Diferencial e Integral 3</span><span>Terra Noise · Gustavo Petry</span></footer>
  </main>
`;
