<script lang="ts">
  import { isValidQuantity, products, type OrderSummary } from '../../lib/week8/mockCatalog';

  let productId = $state('');
  let quantity = $state('');
  let isSubmitting = $state(false);
  let errorMessage = $state('');
  let summary = $state<OrderSummary | null>(null);

  async function submitOrder(event: SubmitEvent) {
    event.preventDefault();
    if (isSubmitting) return;

    errorMessage = '';
    summary = null;

    // ชั้นที่ 1: ตรวจใน browser ถ้าไม่ผ่านจะไม่ส่ง request
    if (productId === '') {
      errorMessage = 'กรุณาเลือกสินค้า';
      return;
    }

    const amount = quantity.trim() === '' ? NaN : Number(quantity);
    if (!isValidQuantity(amount)) {
      errorMessage = 'กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99 เป็นจำนวนเต็ม';
      return;
    }

    isSubmitting = true;

    try {
      const response = await fetch('/api/week8/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ productId, quantity: amount })
      });

      if (response.status === 422) {
        const result = (await response.json()) as { message: string };
        errorMessage = `ข้อมูลไม่ผ่านการตรวจ: ${result.message}`;
      } else if (!response.ok) {
        errorMessage = `ระบบขัดข้อง (HTTP ${response.status}) กรุณาลองใหม่`;
      } else {
        summary = (await response.json()) as OrderSummary;
      }
    } catch {
      errorMessage = 'เชื่อมต่อไม่ได้ กรุณาตรวจอินเทอร์เน็ตแล้วลองใหม่';
    } finally {
      // เปิดปุ่มอีกครั้งทั้งกรณีสำเร็จและผิดพลาด
      isSubmitting = false;
    }
  }
</script>

<svelte:head>
  <title>Week 8 — Order form</title>
</svelte:head>

<main>
  <h1>สั่งซื้อสินค้าจำลอง</h1>
  <p>หน้านี้ใช้ Web mock ไม่ได้เรียก Microservice และไม่บันทึกข้อมูล</p>

  <form onsubmit={submitOrder} novalidate>
    <p>
      <label for="product">สินค้า</label>
      <select id="product" bind:value={productId}>
        <option value="">-- เลือกสินค้า --</option>
        {#each products as product (product.id)}
          <option value={product.id}>{product.name} ({product.price} บาท)</option>
        {/each}
      </select>
    </p>
    <p>
      <label for="quantity">จำนวน (1-99)</label>
      <input id="quantity" type="text" inputmode="numeric" bind:value={quantity} />
    </p>
    <button type="submit" disabled={isSubmitting}>ส่งคำสั่งซื้อ</button>
  </form>

  {#if isSubmitting}
    <p role="status">กำลังส่งคำสั่งซื้อ...</p>
  {:else if errorMessage}
    <p role="alert">{errorMessage}</p>
  {:else if summary}
    <section aria-label="สรุปคำสั่งซื้อ">
      <h2>สรุปคำสั่งซื้อ</h2>
      <p>{summary.productName} {summary.quantity} {summary.unit}</p>
      <p>ยอดรวม {summary.total} บาท</p>
    </section>
  {/if}
</main>