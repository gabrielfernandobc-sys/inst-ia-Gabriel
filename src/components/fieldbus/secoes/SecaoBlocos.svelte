<script lang="ts">
  import Destaque from '../../aula/Destaque.svelte'
  import Figura from '../../aula/Figura.svelte'
  import ChecagemRapida from '../../modulo/ChecagemRapida.svelte'
  import { BLOCOS, CATEGORIAS, MODOS, QUALIDADES, type Categoria, type Modo } from '../../../lib/fieldbus/blocos'
  import { geometria } from '../../../lib/fieldbus/desenho'
  import { PERGUNTAS } from '../../../lib/fieldbus/perguntas'
  import { GERADORES } from '../../../lib/fieldbus/geradores'
  import { link } from '../../../lib/rota.svelte'
  import BlocoFF from '../BlocoFF.svelte'
  import CenaCaminhoBlocos from '../CenaCaminhoBlocos.svelte'
  import ExploradorModos from '../ExploradorModos.svelte'
  import LigueBlocos from '../LigueBlocos.svelte'

  const categorias = Object.keys(CATEGORIAS) as Categoria[]
  const modos = Object.keys(MODOS) as Modo[]
  // miniatura: no máximo 3 conectores de cada lado
  const mini = (id: string) => {
    const b = BLOCOS.find((x) => x.id === id)!
    const ent = b.entradas.slice(0, 3)
    const sai = b.saidas.slice(0, 3)
    return { ent, sai, g: geometria(b, 10, 4, 92, ent, sai) }
  }
</script>

<div class="prosa">
  <p>
    Dentro de cada equipamento FF a configuração é organizada em <strong>blocos</strong>. Os blocos de função são
    padronizados pela Fieldbus Foundation: um AI de um fabricante tem os mesmos parâmetros de um AI de outro. Por isso
    um PID pode rodar num posicionador e receber a medição de um transmissor de outra marca.
  </p>
  <ul>
    <li><strong>Resource Block (RB)</strong>: um por equipamento. Identificação, estado geral e reinício.</li>
    <li><strong>Transducer Block (TB)</strong>: fala com o hardware (sensor ou atuador) e guarda a calibração.</li>
    <li><strong>Blocos de função</strong> (AI, AO, PID…): o algoritmo. São eles que você liga uns aos outros.</li>
  </ul>
  <p>
    O host entende os parâmetros de cada modelo pela <strong>DD</strong> (Device Description) e pelo arquivo de
    capacidades (CFF). Sem a DD na revisão certa, o host não configura o equipamento.
  </p>
</div>

<Figura legenda="O caminho do valor, do sensor até a válvula, passando pelos blocos dos dois equipamentos.">
  <CenaCaminhoBlocos />
</Figura>

<div class="prosa"><h2>Biblioteca de blocos</h2><p>Toque num bloco para ver função, parâmetros, modos e erros comuns.</p></div>
{#each categorias as cat (cat)}
  {@const lista = BLOCOS.filter((b) => b.categoria === cat)}
  {#if lista.length}
    <h3 class="cat" style:--cor={CATEGORIAS[cat].cor}>{CATEGORIAS[cat].nome}</h3>
    <div class="biblioteca">
      {#each lista as b (b.id)}
        {@const m = mini(b.id)}
        <a class="cartao bloco-card" href={link(`fieldbus/blocos/${b.id}`)}>
          <svg viewBox="0 0 112 {m.g.altura + 10}" aria-hidden="true">
            <BlocoFF id={b.id} x={10} y={4} largura={92} entradas={m.ent} saidas={m.sai} />
          </svg>
          <span class="nome"><strong>{b.sigla}</strong> {b.nome}</span>
          <span class="resumo">{b.resumo}</span>
        </a>
      {/each}
    </div>
  {/if}
{/each}

<div class="prosa">
  <h2>Ligando os blocos</h2>
  <p>
    Uma <strong>ligação</strong> (link) leva uma saída para uma entrada. Se os dois blocos estão no mesmo
    equipamento, a ligação é interna. Se estão em equipamentos diferentes, ela vira uma <strong>publicação</strong>
    agendada no macrociclo. A malha de controle básica tem três ligações; a terceira, o
    <strong>BKCAL</strong>, é a que mais se esquece.
  </p>
</div>

<Figura legenda="Exercício: ligue a malha de vazão. Toque numa saída e depois numa entrada.">
  <LigueBlocos />
</Figura>

<div class="prosa">
  <h2>Modos: Target, Actual, Permitted, Normal</h2>
  <p>
    Todo bloco tem o parâmetro <code>MODE_BLK</code> com quatro partes. <strong>Target</strong> é o modo que você
    pede; <strong>Actual</strong> é o modo em que o bloco realmente está; <strong>Permitted</strong> lista os modos
    aceitos; <strong>Normal</strong> é o modo de operação esperado. Quando o Actual é diferente do Target, o bloco
    está dizendo que algo o impede: é a primeira pista do diagnóstico.
  </p>
</div>
<div class="tabela-rolagem">
  <table class="tabela">
    <thead><tr><th>Modo</th><th>Nome</th><th>O que significa</th></tr></thead>
    <tbody>
      {#each modos as m (m)}
        <tr><td><strong>{m}</strong></td><td>{MODOS[m].nome}</td><td>{MODOS[m].descricao}</td></tr>
      {/each}
    </tbody>
  </table>
</div>

<div class="prosa">
  <h2>Status: o valor diz se é confiável</h2>
  <p>
    Cada valor publicado leva um byte de <strong>status</strong>: qualidade, subestado e limites. Os blocos reagem
    sozinhos: o PID não controla com IN Bad, a AO entra em fault state se o CAS_IN fica Bad por tempo demais.
  </p>
</div>
<div class="qualidades">
  {#each QUALIDADES as q (q.id)}
    <div class="qualidade {q.id}">
      <strong>{q.nome}</strong>
      <span>{q.descricao}</span>
    </div>
  {/each}
</div>

<Figura legenda="Mude os targets e provoque falhas: veja o modo atual de cada bloco, o status em cada ligação e o que a válvula faz.">
  <ExploradorModos />
</Figura>

<Destaque tipo="campo" titulo="Parâmetros que todo bloco tem">
  <p>
    <code>TAG_DESC</code> (descrição), <code>MODE_BLK</code>, <code>BLOCK_ERR</code> (erros do bloco, como Block
    Configuration Error, Out of Service, Simulate Active), <code>ST_REV</code> (sobe a cada alteração estática: útil
    para saber se alguém mexeu) e <code>ALERT_KEY</code> (agrupa alarmes por área no host).
  </p>
</Destaque>

<Destaque tipo="atencao" titulo="Simulação esquecida">
  <p>
    Blocos AI, AO, DI e DO têm o parâmetro <code>SIMULATE</code>, liberado por jumper ou chave no equipamento. Com a
    simulação ativa o bloco ignora o sensor real. O <code>BLOCK_ERR</code> mostra “Simulate Active”: confira antes de
    devolver a malha para a operação.
  </p>
</Destaque>

<ChecagemRapida perguntas={PERGUNTAS.blocos} geradores={GERADORES.blocos} grupo="fieldbus" id="blocos" />

<style>
  .cat {
    margin: 1.2rem 0 0.5rem;
    padding-left: 0.6rem;
    border-left: 4px solid var(--cor);
    font-size: 0.85rem !important;
    color: var(--texto-2);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .biblioteca {
    display: grid;
    gap: 0.6rem;
    grid-template-columns: repeat(auto-fill, minmax(155px, 1fr));
  }
  .bloco-card {
    display: grid;
    align-content: start;
    gap: 0.3rem;
    padding: 0.7rem;
    color: var(--texto);
    text-decoration: none;
  }
  .bloco-card:hover {
    border-color: var(--destaque);
  }
  .bloco-card svg {
    width: 100%;
    max-width: 150px;
    height: auto;
  }
  .nome {
    font-size: 0.9rem;
    line-height: 1.3;
  }
  .resumo {
    color: var(--texto-2);
    font-size: 0.8rem;
    line-height: 1.35;
  }
  .qualidades {
    display: grid;
    gap: 0.5rem;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    margin: 0.75rem 0;
  }
  .qualidade {
    display: grid;
    gap: 0.2rem;
    padding: 0.6rem 0.8rem;
    border-radius: 10px;
    border-left: 4px solid var(--ok);
    background: var(--superficie);
    font-size: 0.88rem;
    line-height: 1.4;
  }
  .qualidade.uncertain {
    border-color: var(--destaque);
  }
  .qualidade.bad {
    border-color: var(--perigo);
  }
  .qualidade span {
    color: var(--texto-2);
  }
</style>
