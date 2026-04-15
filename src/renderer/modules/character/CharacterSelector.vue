<template>
  <Transition name="selector-slide">
    <div v-if="visible" class="character-selector">
      <div class="selector-header">
        <span class="selector-title">切换角色</span>
        <button class="selector-close" @click="$emit('close')">✕</button>
      </div>
      <div class="selector-list">
        <div
          v-for="character in characters"
          :key="character.id"
          class="character-card"
          :class="{ active: character.id === currentCharacterId }"
          @click="selectCharacter(character.id)"
        >
          <div class="card-avatar">{{ character.avatar }}</div>
          <div class="card-info">
            <div class="card-name">{{ character.name }}</div>
            <div class="card-desc">{{ character.description }}</div>
            <div class="card-tags" v-if="character.tags?.length">
              <span
                v-for="tag in character.tags"
                :key="tag"
                class="card-tag"
              >{{ tag }}</span>
            </div>
          </div>
          <div v-if="character.id === currentCharacterId" class="card-check">✓</div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { CHARACTER_LIST } from '../character/characters'
import { useConfigStore } from '../store/configStore'

defineProps<{
  visible: boolean
}>()

defineEmits<{
  (e: 'close'): void
}>()

const configStore = useConfigStore()
const characters = CHARACTER_LIST

const currentCharacterId = computed(() => configStore.config.currentCharacterId)

const isLoading = ref(false)

async function selectCharacter(id: string) {
  if (id === currentCharacterId.value || isLoading.value) return
  isLoading.value = true
  try {
    await configStore.switchCharacter(id)
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.character-selector {
  position: absolute;
  bottom: 10px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 150;
  background: rgba(255, 252, 250, 0.96);
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(180, 140, 150, 0.25);
  backdrop-filter: blur(24px);
  border: 1px solid rgba(245, 160, 177, 0.15);
  padding: 10px;
  width: 310px;
  max-height: 380px;
  overflow-y: auto;
}

.selector-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 6px 8px;
  border-bottom: 1px solid rgba(245, 160, 177, 0.12);
  margin-bottom: 8px;
}

.selector-title {
  font-size: 13px;
  font-weight: 600;
  color: #5a4a4a;
}

.selector-close {
  width: 22px;
  height: 22px;
  border: none;
  background: rgba(245, 160, 177, 0.1);
  border-radius: 50%;
  color: #9a8a8a;
  font-size: 11px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}

.selector-close:hover {
  background: rgba(245, 160, 177, 0.2);
  color: #5a4a4a;
}

.selector-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.character-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid transparent;
  position: relative;
}

.character-card:hover {
  background: rgba(245, 160, 177, 0.06);
}

.character-card.active {
  background: rgba(245, 160, 177, 0.1);
  border-color: rgba(245, 160, 177, 0.4);
}

.card-avatar {
  font-size: 28px;
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(245, 160, 177, 0.08);
  border-radius: 12px;
  flex-shrink: 0;
}

.card-info {
  flex: 1;
  min-width: 0;
}

.card-name {
  font-size: 13px;
  font-weight: 600;
  color: #5a4a4a;
  margin-bottom: 2px;
}

.card-desc {
  font-size: 11px;
  color: #9a8a8a;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-tags {
  display: flex;
  gap: 4px;
  margin-top: 4px;
  flex-wrap: wrap;
}

.card-tag {
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 8px;
  background: rgba(245, 160, 177, 0.1);
  color: #c08090;
}

.card-check {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: rgba(245, 160, 177, 0.8);
  color: white;
  font-size: 12px;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* 面板出现动画 */
.selector-slide-enter-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.selector-slide-leave-active {
  transition: all 0.2s ease-in;
}

.selector-slide-enter-from {
  opacity: 0;
  transform: translateX(-50%) translateY(20px);
}

.selector-slide-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(20px);
}
</style>
