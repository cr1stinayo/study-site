<script setup>
defineProps({
  src: { type: String, default: '' }
})
defineEmits(['close'])
</script>

<template>
  <Teleport to="body">
    <div v-if="src" class="lightbox-backdrop" @click="$emit('close')" role="dialog" aria-modal="true" aria-label="图片放大查看">
      <button class="lightbox-close" type="button" @click.stop="$emit('close')" aria-label="关闭">✕</button>
      <div class="lightbox-stage" @click.stop>
        <img :src="src" alt="放大配图" class="lightbox-img" />
      </div>
      <div class="lightbox-tip">点击空白处关闭</div>
    </div>
  </Teleport>
</template>

<style scoped>
.lightbox-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(10, 16, 23, 0.86);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.lightbox-close {
  position: fixed;
  top: 14px;
  right: 16px;
  width: 44px;
  height: 44px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  color: #FFFFFF;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lightbox-stage {
  width: min(94vw, 820px);
  max-height: 82dvh;
  overflow: auto;
  background: #FFFFFF;
  border-radius: var(--radius-md);
  padding: 10px;
}

.lightbox-img {
  display: block;
  width: 100%;
  height: auto;
}

.lightbox-tip {
  margin-top: 10px;
  color: rgba(255, 255, 255, 0.72);
  font-size: 13px;
}
</style>
