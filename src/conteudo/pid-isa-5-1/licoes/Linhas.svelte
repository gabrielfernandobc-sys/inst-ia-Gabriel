<script lang="ts">
  import Destaque from '../../../components/aula/Destaque.svelte'
  import Figura from '../../../components/aula/Figura.svelte'
  import Tag from '../../../components/aula/Tag.svelte'
  import FiguraSinal from '../../../components/isa/FiguraSinal.svelte'
  import { ROTULO_SINAL, type TipoSinal } from '../../../components/isa/tipos'

  const tipos: TipoSinal[] = ['processo', 'eletrico', 'pneumatico', 'dados', 'capilar', 'hidraulico']
  import FiguraLinhasVivas from '../figuras/FiguraLinhasVivas.svelte'
</script>

<p>
  Os balões ficam ligados entre si e ao processo por linhas. O traço da linha diz <strong>por onde</strong> a
  informação ou o fluido passa. Confundir uma linha de sinal com uma tubulação é um erro clássico de quem está
  começando a ler P&amp;ID.
</p>

<Figura legenda="Os traços de linha mais encontrados num P&ID de refinaria.">
  <div class="lista">
    {#each tipos as t (t)}
      <FiguraSinal tipo={t} legenda={ROTULO_SINAL[t]} />
    {/each}
  </div>
</Figura>

<h3>Como cada uma aparece na unidade</h3>
<ul>
  <li><strong>Processo:</strong> traço cheio e mais grosso. É a tubulação por onde passa petróleo, produto, vapor, gás.</li>
  <li><strong>Sinal elétrico:</strong> tracejado. É o 4–20 mA (com ou sem HART) que vai do transmissor ao SDCD e do SDCD ao posicionador da válvula. É a linha que você mais vai ver.</li>
  <li><strong>Pneumático:</strong> traço com pares de risquinhos inclinados. Ar de instrumento, normalmente entre o conversor I/P (ou posicionador) e o atuador da válvula.</li>
  <li><strong>Link de dados:</strong> traço com pequenos círculos. Comunicação digital entre sistemas, como entre o SDCD e o SIS, ou redes de campo (Foundation Fieldbus, Profibus).</li>
  <li><strong>Capilar:</strong> traço com xis. Tubo capilar cheio de fluido, como nos transmissores com selo diafragma remoto, muito usados em fundo de torre e fluidos viscosos.</li>
</ul>

<Figura legenda="Uma malha completa: processo na tubulação, 4–20 mA até o SDCD e o I/P, ar até a válvula e dados até outros sistemas.">
  <div class="fig-anim"><FiguraLinhasVivas /></div>
</Figura>

<Destaque tipo="dica" titulo="Tomada de impulso">
  <p>
    A ligação do instrumento ao processo (a tomada de impulso de um transmissor de pressão, por exemplo) é desenhada
    como uma linha fina cheia entre a tubulação e o balão. Ela é tubulação de verdade, só que de pequeno diâmetro.
  </p>
</Destaque>

<Destaque tipo="campo" titulo="Por que isso importa na manutenção">
  <p>
    Se o P&amp;ID mostra linha pneumática entre <Tag>FY-101</Tag> e <Tag>FV-101</Tag>, quem vai intervir sabe que
    precisa bloquear e despressurizar o ar de instrumento, não só isolar o sinal elétrico. A simbologia orienta o
    planejamento do serviço e a liberação da permissão de trabalho.
  </p>
</Destaque>

<style>
  .lista {
    display: grid;
    gap: 1rem;
    width: 100%;
    max-width: 420px;
  }
</style>
