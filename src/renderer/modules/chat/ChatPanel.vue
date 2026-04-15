<template>
  <Transition name="panel-slide">
    <div v-if="true" class="chat-panel panel">
      <div class="chat-header">
        <span class="chat-title">💬 聊天</span>
        <button class="close-btn" @click="$emit('close')">✕</button>
      </div>

      <div ref="messagesContainer" class="chat-messages">
        <div v-if="messages.length === 0" class="empty-hint">
          <span class="empty-icon">🌸</span>
          <p>和我说说话吧……</p>
        </div>
        <div
          v-for="msg in messages"
          :key="msg.id"
          class="message"
          :class="msg.role === 'user' ? 'message-user' : 'message-character'"
        >
          <div class="message-bubble">
            {{ msg.content }}
          </div>
          <div class="message-time">
            {{ formatTime(msg.timestamp) }}
          </div>
        </div>
        <div v-if="isTyping" class="message message-character">
          <div class="message-bubble typing">
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
          </div>
        </div>
      </div>

      <div class="chat-input-area">
        <input
          ref="inputRef"
          v-model="inputText"
          type="text"
          placeholder="说点什么..."
          class="chat-input"
          @keydown.enter="sendMessage"
        />
        <button
          class="send-btn"
          :disabled="!inputText.trim() || isTyping"
          @click="sendMessage"
        >
          发送
        </button>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import type { ChatMessage } from './index'
import { chatService } from './LocalChatService'
import { characterStateMachine } from '../character-state'

defineEmits<{
  close: []
}>()

const messages = ref<ChatMessage[]>([])
const inputText = ref('')
const isTyping = ref(false)
const messagesContainer = ref<HTMLDivElement>()
const inputRef = ref<HTMLInputElement>()

/** 格式化时间 */
function formatTime(timestamp: number): string {
  const date = new Date(timestamp)
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  return `${hours}:${minutes}`
}

/** 滚动到底部 */
async function scrollToBottom() {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

/** 发送消息 */
async function sendMessage() {
  const text = inputText.value.trim()
  if (!text || isTyping.value) return

  // 记录互动
  characterStateMachine.recordInteraction()

  // 添加用户消息到界面
  const userMsg: ChatMessage = {
    id: Date.now().toString(36) + Math.random().toString(36).substring(2, 8),
    role: 'user',
    content: text,
    timestamp: Date.now()
  }
  messages.value.push(userMsg)
  inputText.value = ''
  await scrollToBottom()

  // 显示打字中状态
  isTyping.value = true
  await scrollToBottom()

  try {
    // 获取角色回复
    const reply = await chatService.sendMessage(text)

    isTyping.value = false

    // 添加角色回复到界面
    const characterMsg: ChatMessage = {
      id: Date.now().toString(36) + Math.random().toString(36).substring(2, 8),
      role: 'character',
      content: reply,
      timestamp: Date.now()
    }
    messages.value.push(characterMsg)
    await scrollToBottom()
  } catch {
    isTyping.value = false
    // 错误时显示默认回复
    const errorMsg: ChatMessage = {
      id: Date.now().toString(36),
      role: 'character',
      content: '唔……我好像有点迷糊了。',
      timestamp: Date.now()
    }
    messages.value.push(errorMsg)
    await scrollToBottom()
  }
}

/** 加载聊天历史 */
async function loadHistory() {
  try {
    const history = await chatService.getHistory()
    messages.value = history
    await scrollToBottom()
  } catch {
    // 忽略加载错误
  }
}

onMounted(() => {
  loadHistory()
  // 自动聚焦输入框
  nextTick(() => {
    inputRef.value?.focus()
  })
})
</script>

<style scoped>
.chat-panel {
  position: absolute;
  right: 100%;
  top: 50%;
  transform: translateY(-50%);
  width: 280px;
  height: 420px;
  margin-right: 12px;
  display: flex;
  flex-direction: column;
  z-index: 150;
  overflow: hidden;
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(245, 160, 177, 0.12);
  flex-shrink: 0;
}

.chat-title {
  font-size: 14px;
  font-weight: 500;
  color: #5a4a4a;
}

.close-btn {
  background: none;
  border: none;
  color: #c0b0b0;
  cursor: pointer;
  font-size: 14px;
  padding: 4px 8px;
  border-radius: 8px;
  transition: all 0.15s ease;
}

.close-btn:hover {
  background: rgba(245, 160, 177, 0.1);
  color: #9a8a8a;
}

.chat-messages {
  flex: 1;
  padding: 12px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.empty-hint {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #c0b0b0;
  font-size: 13px;
}

.empty-icon {
  font-size: 28px;
  margin-bottom: 8px;
}

.message {
  display: flex;
  flex-direction: column;
  max-width: 85%;
}

.message-user {
  align-self: flex-end;
  align-items: flex-end;
}

.message-character {
  align-self: flex-start;
  align-items: flex-start;
}

.message-bubble {
  padding: 8px 14px;
  border-radius: 14px;
  font-size: 13px;
  line-height: 1.5;
  word-break: break-word;
}

.message-user .message-bubble {
  background: rgba(245, 160, 177, 0.2);
  color: #5a4a4a;
  border-bottom-right-radius: 4px;
}

.message-character .message-bubble {
  background: rgba(255, 255, 255, 0.8);
  color: #5a4a4a;
  border: 1px solid rgba(245, 160, 177, 0.1);
  border-bottom-left-radius: 4px;
}

.message-time {
  font-size: 10px;
  color: #c0b0b0;
  margin-top: 2px;
  padding: 0 4px;
}

/* 打字中动画 */
.typing {
  display: flex;
  gap: 4px;
  padding: 10px 16px;
}

.typing-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #c0b0b0;
  animation: typingBounce 1.2s ease-in-out infinite;
}

.typing-dot:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-dot:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typingBounce {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
  30% { transform: translateY(-4px); opacity: 1; }
}

.chat-input-area {
  display: flex;
  gap: 8px;
  padding: 12px;
  border-top: 1px solid rgba(245, 160, 177, 0.12);
  flex-shrink: 0;
}

.chat-input {
  flex: 1;
  border: 1px solid rgba(245, 160, 177, 0.2);
  border-radius: 12px;
  padding: 8px 14px;
  font-size: 13px;
  outline: none;
  background: rgba(255, 255, 255, 0.6);
  color: #5a4a4a;
  transition: all 0.2s ease;
  font-family: inherit;
}

.chat-input:focus {
  border-color: rgba(245, 160, 177, 0.4);
  background: rgba(255, 255, 255, 0.8);
  box-shadow: 0 0 0 3px rgba(245, 160, 177, 0.08);
}

.chat-input::placeholder {
  color: #c0b0b0;
}

.send-btn {
  background: linear-gradient(135deg, #f5a0b1, #e8899c);
  color: white;
  border: none;
  border-radius: 12px;
  padding: 8px 16px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
  white-space: nowrap;
}

.send-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(245, 160, 177, 0.3);
}

.send-btn:active:not(:disabled) {
  transform: translateY(0);
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 面板滑入/滑出动画 */
.panel-slide-enter-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.panel-slide-leave-active {
  transition: all 0.2s ease-in;
}

.panel-slide-enter-from {
  opacity: 0;
  transform: translateY(-50%) translateX(20px);
}

.panel-slide-leave-to {
  opacity: 0;
  transform: translateY(-50%) translateX(20px);
}
</style>
