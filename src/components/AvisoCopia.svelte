<script lang="ts">
  import { avisoCopiaAgora } from '../lib/oficial'
  import { SITE } from '../lib/site'

  const motivo = avisoCopiaAgora()
</script>

{#if motivo}
  <div class="aviso-copia" role="note">
    <strong>{motivo === 'outro-endereco' ? 'Cópia não oficial.' : 'App aberto dentro de outro site.'}</strong>
    O {SITE.nome} oficial, atualizado e sem alterações, fica em
    <a href={SITE.url} target="_top" rel="noopener">{SITE.url.replace(/^https:\/\//, '').replace(/\/$/, '')}</a>.
  </div>
{/if}

<style>
  .aviso-copia {
    margin-bottom: 1rem;
    padding: 0.6rem 1rem;
    border-radius: var(--raio);
    background: #b91c1c;
    color: #fff;
    font-size: 0.9rem;
    text-align: center;
  }
  .aviso-copia a {
    color: #fff;
    font-weight: 650;
    word-break: break-all;
  }
</style>
