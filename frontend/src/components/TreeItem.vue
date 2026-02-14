<script setup lang="ts">
import { ref, watch } from 'vue';
import { ChevronRight, ChevronDown, Folder, FolderOpen } from 'lucide-vue-next';

const props = defineProps<{
  node: any;
  expandedIds: Set<string>; 
}>();

const emit = defineEmits(['select']);
const isOpen = ref(false);


watch(() => props.expandedIds, (newSet) => {
  if (newSet.has(props.node.id)) {
    isOpen.value = true;
  }
}, { deep: true, immediate: true });

const toggle = (e: Event) => {
  e.stopPropagation();
  isOpen.value = !isOpen.value;
};

const selectFolder = () => {
  emit('select', props.node);
};
</script>

<template>
  <div class="select-none">
    <div class="flex items-center py-1.5 px-2 hover:bg-gray-200 cursor-pointer rounded-md text-sm transition-colors"
      :class="{ 'bg-blue-50 text-blue-700': expandedIds.has(node.id) }" @click="selectFolder">
      <span @click="toggle" class="w-5 h-5 flex items-center justify-center mr-1 hover:bg-gray-300 rounded">
        <template v-if="node.children && node.children.length > 0">
          <ChevronDown v-if="isOpen" :size="14" />
          <ChevronRight v-else :size="14" />
        </template>
      </span>
      <component :is="isOpen ? FolderOpen : Folder" :size="18" class="mr-2 text-yellow-500 fill-yellow-500" />

      <span class="truncate">{{ node.name }}</span>
    </div>

    <div v-if="isOpen && node.children" class="ml-4 pl-2 border-l border-gray-300">
      <TreeItem v-for="child in node.children" :key="child.id" :node="child" :expanded-ids="expandedIds"
        @select="(n) => emit('select', n)" />
    </div>
  </div>
</template>