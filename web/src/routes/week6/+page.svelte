<script lang="ts">
  type Resource = {
    id: string;
    code: string;
    name: string;
    isActive: boolean;
  };

  let items = $state<Resource[]>([]);
  let loading = $state(false);
  let loaded = $state(false);
  let errorMsg = $state<string | null>(null);
  let errorKind = $state<'http' | 'network' | 'invalid-data' | null>(null);

  function isResource(value: unknown): value is Resource {
    if (typeof value !== 'object' || value === null) return false;
    const row = value as Record<string, unknown>;
    return (
      typeof row.id === 'string' &&
      typeof row.code === 'string' &&
      typeof row.name === 'string' &&
      typeof row.isActive === 'boolean'
    );
  }

  async function loadResources() {
    loading = true;
    loaded = false;
    errorMsg = null;
    errorKind = null;
    items = [];

    try {
      const res = await fetch('/week6/resources.json');
      if (!res.ok) {
        errorKind = 'http';
        errorMsg = `โหลดข้อมูลไม่สำเร็จ (HTTP ${res.status})`;
        return;
      }

      const data: unknown = await res.json();
      if (!Array.isArray(data) || !data.every(isResource)) {
        errorKind = 'invalid-data';
        errorMsg = 'รูปแบบข้อมูลไม่ถูกต้อง';
        return;
      }

      items = data;
      loaded = true;
    } catch {
      errorKind = 'network';
      errorMsg = 'เชื่อมต่อไม่ได้ กรุณาลองใหม่';
    } finally {
      loading = false;
    }
  }
</script>

<h1>รายการทรัพยากร (Week 6)</h1>
<button type="button" onclick={loadResources} disabled={loading}>
  โหลดรายการ
</button>

{#if errorMsg}
  <p role="alert" data-error-kind={errorKind}>{errorMsg}</p>
{:else if loaded && items.length === 0}
  <p>ไม่พบรายการ</p>
{:else if items.length > 0}
  <ul>
    {#each items as item (item.id)}
      <li>{item.name} ({item.code})</li>
    {/each}
  </ul>
{/if}