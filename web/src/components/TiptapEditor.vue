<template>
  <div class="tiptap-editor">
    <editor-content :editor="editor" class="editor-content" />
  </div>
</template>

<script setup lang="ts">
import { watch, onUnmounted } from 'vue'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const editor = useEditor({
  extensions: [StarterKit],
  content: props.modelValue,
  onUpdate: ({ editor: ed }) => {
    emit('update:modelValue', ed.getHTML())
  },
})

watch(() => props.modelValue, (newValue) => {
  const currentHtml = editor.value?.getHTML()
  if (newValue !== currentHtml && newValue) {
    editor.value?.commands.setContent(newValue)
  }
})

onUnmounted(() => {
  editor.value?.destroy()
})
</script>

<style lang="scss" scoped>
.tiptap-editor {
  width: 100%;
  min-height: 300px;
  border: 1px solid #E5E7EB;
  border-radius: 12px;
  overflow: hidden;

  .editor-content {
    min-height: 300px;
    padding: 16px;
    outline: none;
    font-size: 15px;
    line-height: 1.8;
    color: #1F2937;

    :deep(p) {
      margin: 0 0 8px 0;
    }

    :deep(h1) {
      font-size: 24px;
      font-weight: 700;
      margin: 16px 0 8px 0;
      color: #1F2937;
    }

    :deep(h2) {
      font-size: 20px;
      font-weight: 600;
      margin: 12px 0 8px 0;
      color: #374151;
    }

    :deep(h3) {
      font-size: 16px;
      font-weight: 600;
      margin: 10px 0 8px 0;
      color: #4B5563;
    }

    :deep(ul), :deep(ol) {
      padding-left: 24px;
      margin: 8px 0;
    }

    :deep(blockquote) {
      border-left: 3px solid #8B5CF6;
      padding-left: 12px;
      margin: 8px 0;
      color: #6B7280;
      font-style: italic;
    }

    :deep(strong) {
      font-weight: 700;
    }

    :deep(em) {
      font-style: italic;
    }

    :deep(s) {
      text-decoration: line-through;
    }
  }
}
</style>