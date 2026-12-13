<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Tag from '../../../components/aula/Tag.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import FiguraNivelDp from '../figuras/FiguraNivelDp.svelte'
</script>

<p>
  A medição de nível mais comum em refinaria ainda é por <strong>pressão diferencial</strong> (<Tag>LT</Tag> do tipo
  DP). A ideia é simples: a coluna de líquido exerce uma pressão no fundo proporcional à sua altura.
</p>

<p class="formula">ΔP = ρ · g · h &nbsp;&nbsp;⇒&nbsp;&nbsp; h = ΔP / (ρ · g)</p>
<p>
  O transmissor mede pressão, não nível. O nível é calculado com a <strong>densidade (ρ) de calibração</strong>. Se a
  densidade real mudar (outro produto, outra temperatura), o nível indicado erra na mesma proporção.
</p>

<Figura legenda="Mais altura de líquido, mais pressão no fundo. O transmissor mede o ΔP e calcula o nível pela densidade.">
  <div class="fig-anim"><FiguraNivelDp /></div>
</Figura>

<h3>Tanque aberto e vaso pressurizado</h3>
<ul>
  <li><strong>Tanque atmosférico:</strong> basta a tomada de alta no fundo; o lado de baixa fica aberto para a atmosfera.</li>
  <li><strong>Vaso pressurizado:</strong> a pressão do gás age sobre o líquido e somaria ao sinal. Por isso o lado de baixa é ligado ao topo do vaso, e a pressão do gás se cancela.</li>
</ul>

<h3>Perna seca e perna molhada</h3>
<ul>
  <li><strong>Perna seca:</strong> a linha do topo até o transmissor fica cheia de gás. Funciona se o gás não condensar. Se condensar, o líquido acumulado na perna empurra o lado de baixa e o nível lido cai.</li>
  <li><strong>Perna molhada:</strong> a linha é mantida cheia de líquido (o próprio condensado ou um fluido de selagem). A coluna fixa no lado de baixa faz o ΔP ficar negativo com o vaso vazio, e o transmissor é calibrado com <strong>elevação de zero</strong>. Se a perna esvaziar, o nível lido sobe.</li>
  <li><strong>Supressão de zero:</strong> quando o transmissor está abaixo da tomada de alta, a coluna da linha de alta soma uma pressão fixa que precisa ser descontada.</li>
</ul>

<h3>Calibrando: exemplo</h3>
<p>
  Vaso com 2 m de faixa, líquido de densidade 0,8, perna molhada de 2,5 m com selante de densidade 1,0.
  Com o vaso vazio: ΔP = 0 − 1,0 × 9,81 × 2,5 ≈ −24,5 kPa (LRV). Cheio: 0,8 × 9,81 × 2 − 24,5 ≈ −8,8 kPa (URV).
  O transmissor é calibrado de −24,5 a −8,8 kPa.
</p>

<Destaque tipo="campo">
  <p>
    Selos diafragma com capilares longos (comuns em nível de vasos com produtos sujos ou quentes) também criam uma
    coluna fixa e são sensíveis à temperatura ambiente. Capilares iguais e protegidos do sol reduzem o erro.
  </p>
</Destaque>

<style>
  .formula { font: 700 1.1rem var(--fonte-mono); text-align: center; padding: 0.6rem; border-radius: 10px; background: var(--superficie-2); }
</style>
