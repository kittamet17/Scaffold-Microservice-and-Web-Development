<script lang="ts">
  let cartCount = $state(0);
</script>

<svelte:head>
  <title>Mini Ecommerce</title>
</svelte:head>

<main>
  <h1>Mini Ecommerce</h1>
  <nav>
    <a href="/#catalog">Catalog</a>
  </nav>

  <section id="catalog">
    <h2>สมุดบันทึก</h2>
    <p>฿129.00</p>
    <button type="button" onclick={() => (cartCount += 1)}>
      เพิ่มสินค้าตัวอย่าง
    </button>
    <p>จำนวนในตะกร้า: {cartCount}</p>
  </section>
</main>